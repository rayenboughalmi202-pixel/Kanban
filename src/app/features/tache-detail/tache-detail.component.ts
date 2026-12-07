import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Commentaire } from '../../core/models/commentaire.model';
import { Priorite, Statut, Tache } from '../../core/models/tache.model';
import { Projet } from '../../core/models/projet.model';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { echeanceRequiseSiCritique } from '../../core/validators/echeance.validator';
import { PrioriteDirective } from '../../shared/directives/priorite.directive';
import { StatutPipe } from '../../shared/pipes/statut.pipe';

interface HistoriqueEntree {
  date: string;
  texte: string;
}

/**
 * Page Détail tâche (/taches/:id) : voir et modifier une tâche,
 * ajouter des commentaires et voir un historique simple.
 * L'accès est protégé par le guard taskExistsGuard (tâche inexistante
 * = retour au tableau).
 */
@Component({
  selector: 'app-tache-detail',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, DatePipe, PrioriteDirective, StatutPipe],
  templateUrl: './tache-detail.component.html',
  styleUrl: './tache-detail.component.css',
})
export class TacheDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskService = inject(TaskService);
  private readonly projectService = inject(ProjectService);
  private readonly fb = inject(FormBuilder);

  readonly tache = signal<Tache | null>(null);
  readonly projets = signal<Projet[]>([]);
  readonly commentaires = signal<Commentaire[]>([]);
  readonly historique = signal<HistoriqueEntree[]>([]);
  readonly chargement = signal(true);
  readonly erreurMessage = signal('');
  readonly succesMessage = signal('');

  /** Formulaire de modification de la tâche. */
  readonly editForm = this.fb.nonNullable.group(
    {
      titre: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      projetId: [1, Validators.required],
      priorite: ['moyenne' as Priorite, Validators.required],
      statut: ['a-faire' as Statut, Validators.required],
      echeance: [''],
    },
    { validators: echeanceRequiseSiCritique() },
  );

  /** Formulaire d'ajout d'un commentaire. */
  readonly commentaireForm = this.fb.nonNullable.group({
    texte: ['', [Validators.required, Validators.minLength(2)]],
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.projectService.getProjets().subscribe((projets) => this.projets.set(projets));
    this.taskService.getTache(id).subscribe({
      next: (tache) => {
        if (!tache) {
          void this.router.navigate(['/tableau']);
          return;
        }
        this.tache.set(tache);
        this.editForm.setValue({
          titre: tache.titre,
          description: tache.description,
          projetId: tache.projetId,
          priorite: tache.priorite,
          statut: tache.statut,
          echeance: tache.echeance ?? '',
        });
        this.chargement.set(false);
      },
      error: () => {
        this.chargement.set(false);
        this.erreurMessage.set('Impossible de charger la tâche.');
      },
    });
    this.taskService.getCommentaires(id).subscribe((commentaires) => {
      this.commentaires.set(commentaires);
      // L'historique démarre avec les commentaires déjà enregistrés.
      this.historique.set(
        commentaires.map((c) => ({ date: c.date, texte: `Commentaire ajouté : « ${c.texte} »` })),
      );
    });
  }

  /** Enregistre les modifications du formulaire. */
  enregistrer(): void {
    const tache = this.tache();
    if (!tache || this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    const v = this.editForm.getRawValue();
    const modifiee: Tache = {
      id: tache.id,
      projetId: v.projetId,
      titre: v.titre.trim(),
      description: v.description.trim(),
      priorite: v.priorite,
      statut: v.statut,
      echeance: v.echeance || undefined,
      // On garde le responsable : sans lui, la tâche deviendrait
      // invisible à son membre (la visibilité se fait sur ce champ).
      responsable: tache.responsable,
    };
    this.taskService.modifierTache(modifiee).subscribe({
      next: (sauvee) => {
        this.tache.set(sauvee);
        this.erreurMessage.set('');
        this.succesMessage.set('Tâche enregistrée.');
        this.ajouterHistorique('Tâche modifiée.');
      },
      error: (err: Error) => this.erreurMessage.set(err.message),
    });
  }

  /** Supprime la tâche puis retourne au tableau. */
  supprimer(): void {
    const tache = this.tache();
    if (!tache) {
      return;
    }
    if (!window.confirm(`Supprimer la tâche « ${tache.titre} » ?`)) {
      return;
    }
    this.taskService.supprimerTache(tache.id).subscribe({
      next: () => void this.router.navigate(['/tableau']),
      error: (err: Error) => this.erreurMessage.set(err.message),
    });
  }

  /** Ajoute un commentaire à la tâche. */
  ajouterCommentaire(): void {
    const tache = this.tache();
    if (!tache || this.commentaireForm.invalid) {
      this.commentaireForm.markAllAsTouched();
      return;
    }
    const texte = this.commentaireForm.getRawValue().texte.trim();
    const nouveau: Omit<Commentaire, 'id'> = {
      tacheId: tache.id,
      texte,
      date: new Date().toISOString().slice(0, 10),
    };
    this.taskService.ajouterCommentaire(nouveau).subscribe({
      next: (cree) => {
        this.commentaires.update((liste) => [...liste, cree]);
        this.ajouterHistorique(`Commentaire ajouté : « ${texte} »`);
        this.commentaireForm.reset();
      },
      error: (err: Error) => this.erreurMessage.set(err.message),
    });
  }

  /** Ajoute une entrée à l'historique affiché sur la page. */
  private ajouterHistorique(texte: string): void {
    const entree: HistoriqueEntree = { date: new Date().toISOString().slice(0, 10), texte };
    this.historique.update((liste) => [entree, ...liste]);
  }

  /** Nom du projet d'une tâche, pour l'affichage. */
  nomProjet(projetId: number): string {
    return this.projets().find((p) => p.id === projetId)?.nom ?? 'Projet';
  }
}
