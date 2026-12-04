import { Pipe, PipeTransform } from '@angular/core';
import { Statut } from '../../core/models/tache.model';

/**
 * Pipe « statut » : transforme le code du statut en libellé lisible.
 * Exemple : 'a-faire' devient 'À faire'.
 * Usage : {{ tache.statut | statut }}
 */
@Pipe({
  name: 'statut',
  standalone: true,
})
export class StatutPipe implements PipeTransform {
  transform(statut: Statut): string {
    const labels: Record<Statut, string> = {
      'a-faire': 'À faire',
      'en-cours': 'En cours',
      termine: 'Terminée',
    };
    return labels[statut] ?? statut;
  }
}
