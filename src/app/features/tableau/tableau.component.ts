import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Priorite, Statut, Tache } from '../../core/models/tache.model';
import { Projet } from '../../core/models/projet.model';
import { AuthService } from '../../core/services/auth.service';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { echeanceRequiseSiCritique } from '../../core/validators/echeance.validator';
import { PrioriteDirective } from '../../shared/directives/priorite.directive';
import { StatutPipe } from '../../shared/pipes/statut.pipe';

/**
 * Page Tableau (/tableau) : le board Kanban.
 * - 3 colonnes (À faire, En cours, Terminées) avec compteurs ;
 * - glisser-déposer CDK : déposer une carte dans une autre colonne
 *   change son statut (et l'enregistre via le TaskService) ;
 * - filtres par texte et par priorité (signals + computed) ;
 * - formulaire rapide pour créer une tâche (formulaire réactif avec
 *   validateur personnalisé : une tâche critique doit avoir une échéance) ;
 * - visibilité par utilisateur : l'admin voit toutes les tâches, un
 *   membre voit uniquement les siennes (responsable = son nom).
 */
@Component({
  selector: 'app-tableau',
  standalone: true,
  imports: [DragDropModule, ReactiveFormsModule, RouterLink, DatePipe, PrioriteDirective, StatutPipe],
  templateUrl: './tableau.component.html',
  styleUrl: './tableau.component.css',
})
export class TableauComponent implements OnInit {
  private readonly taskService = inject(TaskService);
  private readonly projectService = inject(ProjectService);
  private readonly fb = inject(FormBuilder);
  /** Session de l'utilisateur connecté (rôle, nom, visibilité). */
  protected readonly auth = inject(AuthService);

  /** Toutes les tâches, chargées depuis l'API. */
  readonly taches = signal<Tache[]>([]);
  /** Tous les projets, pour le formulaire et l'affichage. */
  readonly projets = signal<Projet[]>([]);
  /** Texte recherché dans le titre et la description. */
  readonly filtreTexte = signal('');
  /** Priorité filtrée, ou 'toutes'. */
  readonly filtrePriorite = signal<'toutes' | Priorite>('toutes');
  readonly chargement = signal(true);
  readonly erreurMessage = signal('');

  /** Formulaire rapide d'ajout d'une tâche. */
  readonly ajoutForm = this.fb.nonNullable.group(
    {
      titre: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      projetId: [1, Validators.required],
      priorite: ['moyenne' as Priorite, Validators.required],
      echeance: [''],
    },
    { validators: echeanceRequiseSiCritique() },
  );

  /** Tâches après application des deux filtres. */
  readonly tachesFiltrees = computed(() => {
    const texte = this.filtreTexte().trim().toLowerCase();
    const priorite = this.filtrePriorite();
    return this.taches().filter((t) => {
      const okTexte =
        !texte || t.titre.toLowerCase().includes(texte) || t.description.toLowerCase().includes(texte);
      const okPriorite = priorite === 'toutes' || t.priorite === priorite;
      return okTexte && okPriorite;
    });
  });

  readonly aFaire = computed(() => this.tachesFiltrees().filter((t) => t.statut === 'a-faire'));
  readonly enCours = computed(() => this.tachesFiltrees().filter((t) => t.statut === 'en-cours'));
  readonly terminees = computed(() => this.tachesFiltrees().filter((t) => t.statut === 'termine'));

  ngOnInit(): void {
    this.chargerTaches();
    this.projectService.getProjets().subscribe((projets) => this.projets.set(projets));
  }

  private chargerTaches(): void {
    this.chargement.set(true);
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

  /** Glisser-déposer : changer de colonne change le statut de la tâche. */
  onDrop(event: CdkDragDrop<Tache[]>, nouveauStatut: Statut): void {
    const tache = event.item.data as Tache;
    if (event.previousContainer === event.container || tache.statut === nouveauStatut) {
      return;
    }
    const modifiee: Tache = { ...tache, statut: nouveauStatut };
    this.taches.update((liste) => liste.map((t) => (t.id === tache.id ? modifiee : t)));
    this.taskService.modifierTache(modifiee).subscribe({
      error: (err: Error) => {
        this.erreurMessage.set(err.message);
        this.chargerTaches(); // on remet les vraies données en cas d'échec
      },
    });
  }

  /** Crée la tâche du formulaire rapide, toujours avec le statut « à faire ». */
  ajouterTache(): void {
    if (this.ajoutForm.invalid) {
      this.ajoutForm.markAllAsTouched();
      return;
    }
    const v = this.ajoutForm.getRawValue();
    const nouvelle: Omit<Tache, 'id'> = {
      projetId: v.projetId,
      titre: v.titre.trim(),
      description: v.description.trim(),
      priorite: v.priorite,
      statut: 'a-faire',
      echeance: v.echeance || undefined,
      // La tâche créée est attribuée à celui qui la crée.
      responsable: this.auth.utilisateurCourant()?.nom,
    };
    this.taskService.ajouterTache(nouvelle).subscribe({
      next: (creee) => {
        this.taches.update((liste) => [...liste, creee]);
        this.erreurMessage.set('');
        this.ajoutForm.reset({
          titre: '',
          description: '',
          projetId: this.projets()[0]?.id ?? 1,
          priorite: 'moyenne',
          echeance: '',
        });
      },
      error: (err: Error) => this.erreurMessage.set(err.message),
    });
  }

  /** Vrai si la tâche est en retard : échéance passée et tâche non terminée. */
  estEnRetard(tache: Tache): boolean {
    if (!tache.echeance || tache.statut === 'termine') {
      return false;
    }
    const aujourdHui = new Date().toISOString().slice(0, 10);
    return tache.echeance < aujourdHui;
  }

  /** Nom du projet d'une tâche, pour l'affichage sur la carte. */
  nomProjet(projetId: number): string {
    return this.projets().find((p) => p.id === projetId)?.nom ?? 'Projet';
  }
}
