import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { TaskService } from '../services/task.service';

/**
 * Guard de visibilité d'une tâche : un membre ne peut ouvrir que
 * ses propres tâches (responsable = son nom). Une tâche invisible
 * — ou inexistante — renvoie vers le tableau.
 * L'admin voit toutes les tâches.
 */
export const tacheVisibleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const taskService = inject(TaskService);
  const router = inject(Router);
  const id = Number(route.paramMap.get('id'));

  if (!Number.isInteger(id) || id <= 0) {
    return router.createUrlTree(['/tableau']);
  }
  return taskService.getTache(id).pipe(
    map((tache) => (tache && auth.peutVoirTache(tache) ? true : router.createUrlTree(['/tableau']))),
    catchError(() => of(router.createUrlTree(['/tableau']))),
  );
};
