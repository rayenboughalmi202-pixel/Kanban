import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { Tache } from '../models/tache.model';
import { Utilisateur } from '../models/utilisateur.model';
import { UserService } from './user.service';

/** Clé localStorage de la session (l'utilisateur reste connecté après un rechargement). */
const CLE_SESSION = 'kanban-utilisateur';

/**
 * AuthService : session de l'utilisateur connecté.
 * - login(login, mot de passe) vérifie les identifiants auprès du
 *   UserService (collection « users » de json-server) ;
 * - l'utilisateur courant est un signal, persisté en localStorage ;
 * - tachesVisibles() applique la règle de visibilité : l'admin voit
 *   toutes les tâches, un membre voit uniquement les siennes
 *   (responsable = son nom affiché).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly userService = inject(UserService);

  /** L'utilisateur connecté, ou null si personne n'est connecté. */
  readonly utilisateurCourant = signal<Utilisateur | null>(null);

  /** Vrai quand quelqu'un est connecté. */
  readonly connecte = computed(() => this.utilisateurCourant() !== null);

  /** Vrai quand l'utilisateur connecté est administrateur. */
  readonly estAdmin = computed(() => this.utilisateurCourant()?.role === 'admin');

  constructor() {
    this.restaurerSession();
  }

  /**
   * Connexion : vrai si le login existe et que le mot de passe correspond.
   * En cas d'échec (login inconnu, mauvais mot de passe, API arrêtée),
   * renvoie faux sans rien mémoriser.
   */
  login(login: string, motDePasse: string): Observable<boolean> {
    return this.userService.getUtilisateurParLogin(login.trim()).pipe(
      map((utilisateur) => {
        if (utilisateur && utilisateur.motDePasse === motDePasse) {
          this.definirUtilisateur(utilisateur);
          return true;
        }
        return false;
      }),
      catchError(() => of(false)),
    );
  }

  /** Déconnexion : oublie l'utilisateur et efface la session enregistrée. */
  logout(): void {
    this.utilisateurCourant.set(null);
    localStorage.removeItem(CLE_SESSION);
  }

  /**
   * Tâches visibles par l'utilisateur courant : toutes pour l'admin,
   * seulement celles dont il est responsable pour un membre,
   * aucune si personne n'est connecté.
   */
  tachesVisibles(taches: Tache[]): Tache[] {
    const utilisateur = this.utilisateurCourant();
    if (!utilisateur) {
      return [];
    }
    if (utilisateur.role === 'admin') {
      return taches;
    }
    return taches.filter((t) => t.responsable === utilisateur.nom);
  }

  /** Vrai si l'utilisateur courant peut voir cette tâche. */
  peutVoirTache(tache: Tache): boolean {
    const utilisateur = this.utilisateurCourant();
    if (!utilisateur) {
      return false;
    }
    return utilisateur.role === 'admin' || tache.responsable === utilisateur.nom;
  }

  private definirUtilisateur(utilisateur: Utilisateur): void {
    this.utilisateurCourant.set(utilisateur);
    localStorage.setItem(CLE_SESSION, JSON.stringify(utilisateur));
  }

  /** Reprend la session enregistrée, si elle est encore valable. */
  private restaurerSession(): void {
    try {
      const brut = localStorage.getItem(CLE_SESSION);
      if (!brut) {
        return;
      }
      const utilisateur = JSON.parse(brut) as Utilisateur;
      if (utilisateur && utilisateur.login && utilisateur.nom && utilisateur.role) {
        this.utilisateurCourant.set(utilisateur);
      }
    } catch {
      localStorage.removeItem(CLE_SESSION);
    }
  }
}
