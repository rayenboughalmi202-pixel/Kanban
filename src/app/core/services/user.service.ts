import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of, throwError } from 'rxjs';
import { Utilisateur } from '../models/utilisateur.model';

/**
 * UserService : seul point d'accès aux utilisateurs.
 * Aucun composant n'appelle HttpClient directement.
 * Les mots de passe sont en clair dans db.json : c'est une démo
 * scolaire avec json-server, sans vraie sécurité.
 */
@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly usersUrl = 'http://localhost:3000/users';
  private readonly http = inject(HttpClient);

  /** Tous les utilisateurs (membres de l'équipe). */
  getUtilisateurs(): Observable<Utilisateur[]> {
    return this.http.get<Utilisateur[]>(this.usersUrl).pipe(
      catchError((err: unknown) => {
        console.error('getUtilisateurs a échoué :', err);
        return of([]);
      }),
    );
  }

  /** L'utilisateur dont le login correspond, ou undefined s'il n'existe pas. */
  getUtilisateurParLogin(login: string): Observable<Utilisateur | undefined> {
    return this.http
      .get<Utilisateur[]>(`${this.usersUrl}?login=${encodeURIComponent(login)}`)
      .pipe(
        map((utilisateurs) => utilisateurs[0]),
        catchError((err: unknown) => {
          console.error(`getUtilisateurParLogin(${login}) a échoué :`, err);
          return of(undefined);
        }),
      );
  }

  /** Crée un utilisateur (l'admin ajoute un membre à l'équipe). */
  ajouterUtilisateur(utilisateur: Omit<Utilisateur, 'id'>): Observable<Utilisateur> {
    return this.http.post<Utilisateur>(this.usersUrl, utilisateur).pipe(
      catchError((err: unknown) => {
        console.error('ajouterUtilisateur a échoué :', err);
        return throwError(() => new Error("Impossible d'ajouter le membre. Vérifiez que json-server est lancé."));
      }),
    );
  }
}
