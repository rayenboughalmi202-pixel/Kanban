import { Pipe, PipeTransform } from '@angular/core';
import { Tache } from '../../core/models/tache.model';

/**
 * Indique si une tâche est en retard : son échéance est dépassée
 * et elle n'est pas terminée.
 *
 * Usage dans un template :
 *   <span *ngIf="tache | enRetard" class="badge-retard">En retard</span>
 */
@Pipe({
  name: 'enRetard',
  standalone: true,
})
export class EnRetardPipe implements PipeTransform {
  transform(tache: Tache, aujourdHui: Date = new Date()): boolean {
    if (!tache.echeance || tache.statut === 'termine') {
      return false;
    }
    const echeance = new Date(tache.echeance);
    if (isNaN(echeance.getTime())) {
      return false;
    }
    const debutAujourdHui = new Date(
      aujourdHui.getFullYear(),
      aujourdHui.getMonth(),
      aujourdHui.getDate(),
    );
    return echeance < debutAujourdHui;
  }
}
