import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Priorite, Statut, Tache } from '../../core/models/tache.model';
import { AuthService } from '../../core/services/auth.service';
import { TaskService } from '../../core/services/task.service';
import { PrioriteDirective } from '../../shared/directives/priorite.directive';
import { StatutPipe } from '../../shared/pipes/statut.pipe';

interface Repartition {
  cle: string;
  label: string;
  nombre: number;
  pourcentage: number;
}

/**
 * Page Statistiques (/statistiques) : répartition des tâches par statut
 * et par priorité, avec des barres en CSS pur (aucune librairie),
 * plus la liste des tâches en retard.
 * Visibilité par utilisateur : l'admin voit les statistiques de toutes
 * les tâches, un membre voit uniquement celles de ses propres tâches.
 */
@Component({
  selector: 'app-statistiques',
  standalone: true,
  imports: [RouterLink, PrioriteDirective, StatutPipe],
  templateUrl: './statistiques.component.html',
  styleUrl: './statistiques.component.css',
})
export class StatistiquesComponent implements OnInit {
  private readonly taskService = inject(TaskService);
  private readonly auth = inject(AuthService);

  readonly taches = signal<Tache[]>([]);
  readonly chargement = signal(true);
  readonly erreurMessage = signal('');

  readonly total = computed(() => this.taches().length);

  readonly terminees = computed(() => this.taches().filter((t) => t.statut === 'termine').length);

  readonly parStatut = computed<Repartition[]>(() => {
    const statuts: Statut[] = ['a-faire', 'en-cours', 'termine'];
    const labels: Record<Statut, string> = { 'a-faire': 'À faire', 'en-cours': 'En cours', termine: 'Terminées' };
    return statuts.map((s) => {
      const nombre = this.taches().filter((t) => t.statut === s).length;
      return { cle: s, label: labels[s], nombre, pourcentage: this.pourcentage(nombre) };
    });
  });

  readonly parPriorite = computed<Repartition[]>(() => {
    const priorites: Priorite[] = ['critique', 'haute', 'moyenne', 'basse'];
    const labels: Record<Priorite, string> = {
      critique: 'Critique',
      haute: 'Haute',
      moyenne: 'Moyenne',
      basse: 'Basse',
    };
    return priorites.map((p) => {
      const nombre = this.taches().filter((t) => t.priorite === p).length;
      return { cle: p, label: labels[p], nombre, pourcentage: this.pourcentage(nombre) };
    });
  });

  /** Tâches en retard : échéance passée et tâche non terminée. */
  readonly enRetard = computed(() => {
    const aujourdHui = new Date().toISOString().slice(0, 10);
    return this.taches().filter((t) => t.echeance && t.echeance < aujourdHui && t.statut !== 'termine');
  });

  ngOnInit(): void {
    this.taskService.getTaches().subscribe({
      next: (taches) => {
        // Un membre ne voit que ses propres tâches ; l'admin voit tout.
        this.taches.set(this.auth.tachesVisibles(taches));
        this.chargement.set(false);
      },
      error: () => {
        this.chargement.set(false);
        this.erreurMessage.set('Impossible de charger les tâches. Vérifiez que json-server est lancé (npm run api).');
      },
    });
  }

  private pourcentage(nombre: number): number {
    const total = this.total();
    return total === 0 ? 0 : Math.round((nombre / total) * 100);
  }
}
