import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { TaskService } from '../services/task.service';

/**
 * Guard de la page de détail : la route /taches/:id n'est accessible
 * que si la tâche existe vraiment. Sinon, retour au tableau.
 */
export const taskExistsGuard: CanActivateFn = (route) => {
  const taskService = inject(TaskService);
  const router = inject(Router);
  const id = Number(route.paramMap.get('id'));

  if (!Number.isInteger(id) || id <= 0) {
    return router.createUrlTree(['/tableau']);
  }
  return taskService.getTache(id).pipe(
    map((tache) => (tache ? true : router.createUrlTree(['/tableau']))),
    catchError(() => of(router.createUrlTree(['/tableau']))),
  );
};
