import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, Observable, of, switchMap, throwError } from 'rxjs';
import { Commentaire } from '../models/commentaire.model';
import { Tache } from '../models/tache.model';

/**
 * TaskService : seul point d'accès aux tâches et aux commentaires.
 * Aucun composant n'appelle HttpClient directement.
 * Il applique aussi les règles de gestion du cahier des charges :
 *  - une tâche critique doit avoir une échéance ;
 *  - une tâche terminée ne peut plus changer de priorité.
 */
@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly tachesUrl = 'http://localhost:3000/tasks';
  private readonly commentairesUrl = 'http://localhost:3000/commentaires';
  private readonly http = inject(HttpClient);

  /** Toutes les tâches. En cas d'erreur (API arrêtée), renvoie une liste vide. */
  getTaches(): Observable<Tache[]> {
    return this.http.get<Tache[]>(this.tachesUrl).pipe(
      catchError((err: unknown) => {
        console.error('getTaches a échoué :', err);
        return of([]);
      }),
    );
  }

  /** Une tâche par son id, ou undefined si elle n'existe pas. */
  getTache(id: number): Observable<Tache | undefined> {
    return this.http.get<Tache>(`${this.tachesUrl}/${id}`).pipe(
      catchError((err: unknown) => {
        console.error(`getTache(${id}) a échoué :`, err);
        return of(undefined);
      }),
    );
  }

  /** Les tâches d'un projet. */
  getTachesParProjet(projetId: number): Observable<Tache[]> {
    return this.http.get<Tache[]>(`${this.tachesUrl}?projetId=${projetId}`).pipe(
      catchError((err: unknown) => {
        console.error('getTachesParProjet a échoué :', err);
        return of([]);
      }),
    );
  }

  /** Crée une tâche. Refuse une tâche critique sans échéance. */
  ajouterTache(tache: Omit<Tache, 'id'>): Observable<Tache> {
    if (tache.priorite === 'critique' && !tache.echeance) {
      return throwError(() => new Error('Une tâche critique doit avoir une échéance.'));
    }
    return this.http.post<Tache>(this.tachesUrl, tache).pipe(
      catchError((err: unknown) => {
        console.error('ajouterTache a échoué :', err);
        return throwError(() => new Error("Impossible d'ajouter la tâche. Vérifiez que json-server est lancé."));
      }),
    );
  }

  /**
   * Modifie une tâche. Refuse de changer la priorité d'une tâche terminée
   * et refuse une tâche critique sans échéance.
   */
  modifierTache(tache: Tache): Observable<Tache> {
    return this.getTache(tache.id).pipe(
      switchMap((actuelle) => {
        if (actuelle && actuelle.statut === 'termine' && tache.priorite !== actuelle.priorite) {
          return throwError(() => new Error('Une tâche terminée ne peut plus changer de priorité.'));
        }
        if (tache.priorite === 'critique' && !tache.echeance) {
          return throwError(() => new Error('Une tâche critique doit avoir une échéance.'));
        }
        return this.http.put<Tache>(`${this.tachesUrl}/${tache.id}`, tache);
      }),
      catchError((err: unknown) => {
        // Les erreurs de règle de gestion passent telles quelles.
        if (err instanceof Error && err.message.startsWith('Une tâche')) {
          return throwError(() => err);
        }
        console.error('modifierTache a échoué :', err);
        return throwError(() => new Error('Impossible de modifier la tâche. Vérifiez que json-server est lancé.'));
      }),
    );
  }

  /** Supprime une tâche. */
  supprimerTache(id: number): Observable<void> {
    return this.http.delete<void>(`${this.tachesUrl}/${id}`).pipe(
      catchError((err: unknown) => {
        console.error('supprimerTache a échoué :', err);
        return throwError(() => new Error('Impossible de supprimer la tâche. Vérifiez que json-server est lancé.'));
      }),
    );
  }

  /** Les commentaires d'une tâche, du plus ancien au plus récent. */
  getCommentaires(tacheId: number): Observable<Commentaire[]> {
    return this.http.get<Commentaire[]>(`${this.commentairesUrl}?tacheId=${tacheId}`).pipe(
      catchError((err: unknown) => {
        console.error('getCommentaires a échoué :', err);
        return of([]);
      }),
    );
  }

  /** Ajoute un commentaire à une tâche. */
  ajouterCommentaire(commentaire: Omit<Commentaire, 'id'>): Observable<Commentaire> {
    return this.http.post<Commentaire>(this.commentairesUrl, commentaire).pipe(
      catchError((err: unknown) => {
        console.error('ajouterCommentaire a échoué :', err);
        return throwError(() => new Error("Impossible d'ajouter le commentaire. Vérifiez que json-server est lancé."));
      }),
    );
  }
}
