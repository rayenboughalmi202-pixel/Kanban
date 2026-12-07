import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/guards/auth.guard';
import { tacheVisibleGuard } from './core/guards/tache-visible.guard';
import { taskExistsGuard } from './core/guards/task-exists.guard';

/**
 * Routes de l'application.
 * Les pages sont chargées en différé (lazy loading) avec loadComponent.
 * - /login est la porte d'entrée : un visiteur non connecté y est
 *   renvoyé par authGuard depuis n'importe quelle page protégée ;
 * - /admin est réservé à l'administrateur (adminGuard) ;
 * - /taches/:id est protégée par taskExistsGuard (la tâche doit
 *   exister) et tacheVisibleGuard (un membre ne voit que ses tâches).
 */
export const routes: Routes = [
  { path: '', redirectTo: '/tableau', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'tableau',
    loadComponent: () =>
      import('./features/tableau/tableau.component').then((m) => m.TableauComponent),
    canActivate: [authGuard],
  },
  {
    path: 'taches/:id',
    loadComponent: () =>
      import('./features/tache-detail/tache-detail.component').then((m) => m.TacheDetailComponent),
    canActivate: [authGuard, taskExistsGuard, tacheVisibleGuard],
  },
  {
    path: 'statistiques',
    loadComponent: () =>
      import('./features/statistiques/statistiques.component').then((m) => m.StatistiquesComponent),
    canActivate: [authGuard],
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./features/admin/admin.component').then((m) => m.AdminComponent),
    canActivate: [authGuard, adminGuard],
  },
  { path: '**', redirectTo: '/tableau' },
];
