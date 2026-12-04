import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, Observable, of, switchMap, throwError } from 'rxjs';
import { Projet } from '../models/projet.model';
import { Tache } from '../models/tache.model';

/**
 * ProjectService : seul point d'accès aux projets.
 * Il applique la règle de gestion : un projet ne peut être supprimé
 * que s'il ne contient aucune tâche active (non terminée).
 */
@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly projetsUrl = 'http://localhost:3000/projects';
  private readonly tachesUrl = 'http://localhost:3000/tasks';
  private readonly http = inject(HttpClient);

  /** Tous les projets. En cas d'erreur (API arrêtée), renvoie une liste vide. */
  getProjets(): Observable<Projet[]> {
    return this.http.get<Projet[]>(this.projetsUrl).pipe(
      catchError((err: unknown) => {
        console.error('getProjets a échoué :', err);
        return of([]);
      }),
    );
  }

  /** Un projet par son id, ou undefined s'il n'existe pas. */
  getProjet(id: number): Observable<Projet | undefined> {
    return this.http.get<Projet>(`${this.projetsUrl}/${id}`).pipe(
      catchError((err: unknown) => {
        console.error(`getProjet(${id}) a échoué :`, err);
        return of(undefined);
      }),
    );
  }

  /** Crée un projet. */
  ajouterProjet(projet: Omit<Projet, 'id'>): Observable<Projet> {
    return this.http.post<Projet>(this.projetsUrl, projet).pipe(
      catchError((err: unknown) => {
        console.error('ajouterProjet a échoué :', err);
        return throwError(() => new Error('Impossible de créer le projet. Vérifiez que json-server est lancé.'));
      }),
    );
  }

  /** Modifie un projet. */
  modifierProjet(projet: Projet): Observable<Projet> {
    return this.http.put<Projet>(`${this.projetsUrl}/${projet.id}`, projet).pipe(
      catchError((err: unknown) => {
        console.error('modifierProjet a échoué :', err);
        return throwError(() => new Error('Impossible de modifier le projet. Vérifiez que json-server est lancé.'));
      }),
    );
  }

  /**
   * Supprime un projet, seulement s'il ne contient aucune tâche active.
   * Une tâche active = une tâche dont le statut n'est pas « terminée ».
   */
  supprimerProjet(id: number): Observable<void> {
    return this.http.get<Tache[]>(`${this.tachesUrl}?projetId=${id}`).pipe(
      switchMap((taches) => {
        const actives = taches.filter((t) => t.statut !== 'termine');
        if (actives.length > 0) {
          return throwError(
            () => new Error('Ce projet contient encore des tâches actives et ne peut pas être supprimé.'),
          );
        }
        return this.http.delete<void>(`${this.projetsUrl}/${id}`);
      }),
      catchError((err: unknown) => {
        if (err instanceof Error && err.message.startsWith('Ce projet')) {
          return throwError(() => err);
        }
        console.error('supprimerProjet a échoué :', err);
        return throwError(() => new Error('Impossible de supprimer le projet. Vérifiez que json-server est lancé.'));
      }),
    );
  }
}
