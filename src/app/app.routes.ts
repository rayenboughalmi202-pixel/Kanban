import { Routes } from '@angular/router';
import { taskExistsGuard } from './core/guards/task-exists.guard';

/**
 * Routes de l'application.
 * Les 4 pages sont chargées en différé (lazy loading) avec loadComponent.
 * La page de détail est protégée par le guard taskExistsGuard :
 * une tâche inexistante renvoie vers le tableau.
 */
export const routes: Routes = [
  { path: '', redirectTo: '/tableau', pathMatch: 'full' },
  {
    path: 'tableau',
    loadComponent: () =>
      import('./features/tableau/tableau.component').then((m) => m.TableauComponent),
  },
  {
    path: 'taches/:id',
    loadComponent: () =>
      import('./features/tache-detail/tache-detail.component').then((m) => m.TacheDetailComponent),
    canActivate: [taskExistsGuard],
  },
  {
    path: 'statistiques',
    loadComponent: () =>
      import('./features/statistiques/statistiques.component').then((m) => m.StatistiquesComponent),
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./features/admin/admin.component').then((m) => m.AdminComponent),
  },
  { path: '**', redirectTo: '/tableau' },
];
