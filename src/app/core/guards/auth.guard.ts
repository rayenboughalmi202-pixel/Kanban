import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guard d'authentification : une page protégée n'est accessible que
 * si quelqu'un est connecté. Sinon, retour à la page de connexion.
 */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.connecte() ? true : router.createUrlTree(['/login']);
};

/**
 * Guard admin : la page /admin est réservée à l'administrateur.
 * Un visiteur non connecté va vers /login, un membre vers /tableau.
 */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.connecte()) {
    return router.createUrlTree(['/login']);
  }
  return auth.estAdmin() ? true : router.createUrlTree(['/tableau']);
};
