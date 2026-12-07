import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Priorite, Statut, Tache } from '../../core/models/tache.model';
import { Projet } from '../../core/models/projet.model';
import { Role, Utilisateur } from '../../core/models/utilisateur.model';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { UserService } from '../../core/services/user.service';
import { echeanceRequiseSiCritique } from '../../core/validators/echeance.validator';
import { PrioriteDirective } from '../../shared/directives/priorite.directive';
import { StatutPipe } from '../../shared/pipes/statut.pipe';

interface Repartition {
  cle: string;
  label: string;
  nombre: number;
  pourcentage: number;
}

/**
 * Page Admin (/admin) : tableau de bord de gestion.
 * - cartes de chiffres clés (total, % terminées, en cours, en retard) ;
 * - pourcentages par statut et par priorité, avec barres de progression ;
 * - tableau de toutes les tâches (projet, statut, priorité, échéance,
 *   responsable, suppression) ;
 * - formulaire « Nouvelle tâche » pour créer une tâche et l'attribuer
 *   à quelqu'un (champ Responsable). La création passe par le
 *   TaskService : les règles de gestion s'appliquent (une tâche
 *   critique doit avoir une échéance) et la tâche apparaît aussitôt
 *   sur le tableau ;
 * - membres de l'équipe : liste des utilisateurs et formulaire
 *   « Ajouter un membre » (nom, login, mot de passe, rôle). Le nouveau
 *   membre peut se connecter dès sa création.
 */
@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, DatePipe, PrioriteDirective, StatutPipe],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
})
export class AdminComponent implements OnInit {
  private readonly taskService = inject(TaskService);
  private readonly projectService = inject(ProjectService);
  private readonly userService = inject(UserService);
  private readonly fb = inject(FormBuilder);

  /** Toutes les tâches, chargées depuis l'API. */
  readonly taches = signal<Tache[]>([]);
  /** Tous les projets, pour le formulaire et l'affichage. */
  readonly projets = signal<Projet[]>([]);
  /** Tous les utilisateurs (membres de l'équipe). */
  readonly utilisateurs = signal<Utilisateur[]>([]);
  readonly chargement = signal(true);
  readonly erreurMessage = signal('');
  readonly succesMessage = signal('');
  readonly erreurMembre = signal('');
  readonly succesMembre = signal('');

  /** Formulaire de création d'une tâche (avec attribution). */
  readonly creationForm = this.fb.nonNullable.group(
    {
      titre: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      projetId: [1, Validators.required],
      priorite: ['moyenne' as Priorite, Validators.required],
      statut: ['a-faire' as Statut, Validators.required],
      echeance: [''],
      responsable: [''],
    },
    { validators: echeanceRequiseSiCritique() },
  );

  readonly total = computed(() => this.taches().length);

  readonly terminees = computed(() => this.taches().filter((t) => t.statut === 'termine').length);

  readonly enCours = computed(() => this.taches().filter((t) => t.statut === 'en-cours').length);

  /** Pourcentage de tâches terminées (0 si aucune tâche). */
  readonly pourcentageTermine = computed(() => this.pourcentage(this.terminees()));

  /** Tâches en retard : échéance passée et tâche non terminée. */
  readonly enRetard = computed(() => {
    const aujourdHui = new Date().toISOString().slice(0, 10);
    return this.taches().filter((t) => t.echeance && t.echeance < aujourdHui && t.statut !== 'termine');
  });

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

  /** Formulaire d'ajout d'un membre à l'équipe (rôle par défaut : membre). */
  readonly membreForm = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.minLength(3)]],
    login: ['', [Validators.required, Validators.minLength(3)]],
    motDePasse: ['', [Validators.required, Validators.minLength(6)]],
    role: ['membre' as Role, Validators.required],
  });

  ngOnInit(): void {
    this.chargerTaches();
    this.projectService.getProjets().subscribe((projets) => this.projets.set(projets));
    this.userService.getUtilisateurs().subscribe((utilisateurs) => this.utilisateurs.set(utilisateurs));
  }

  private chargerTaches(): void {
    this.chargement.set(true);
    this.taskService.getTaches().subscribe({
      next: (taches) => {
        this.taches.set(taches);
        this.chargement.set(false);
      },
      error: () => {
        this.chargement.set(false);
        this.erreurMessage.set('Impossible de charger les tâches. Vérifiez que json-server est lancé (npm run api).');
      },
    });
  }

  /** Crée la tâche du formulaire et l'ajoute à la liste. */
  creerTache(): void {
    if (this.creationForm.invalid) {
      this.creationForm.markAllAsTouched();
      return;
    }
    const v = this.creationForm.getRawValue();
    const nouvelle: Omit<Tache, 'id'> = {
      projetId: v.projetId,
      titre: v.titre.trim(),
      description: v.description.trim(),
      priorite: v.priorite,
      statut: v.statut,
      echeance: v.echeance || undefined,
      responsable: v.responsable.trim() || undefined,
    };
    this.taskService.ajouterTache(nouvelle).subscribe({
      next: (creee) => {
        this.taches.update((liste) => [...liste, creee]);
        this.erreurMessage.set('');
        this.succesMessage.set(`Tâche « ${creee.titre} » créée${creee.responsable ? ` et attribuée à ${creee.responsable}` : ''}.`);
        this.creationForm.reset({
          titre: '',
          description: '',
          projetId: this.projets()[0]?.id ?? 1,
          priorite: 'moyenne',
          statut: 'a-faire',
          echeance: '',
          responsable: '',
        });
      },
      error: (err: Error) => this.erreurMessage.set(err.message),
    });
  }

  /** Ajoute un membre à l'équipe : il peut se connecter dès sa création. */
  ajouterMembre(): void {
    if (this.membreForm.invalid) {
      this.membreForm.markAllAsTouched();
      return;
    }
    const v = this.membreForm.getRawValue();
    const login = v.login.trim();
    if (this.utilisateurs().some((u) => u.login === login)) {
      this.erreurMembre.set(`Le login « ${login} » existe déjà. Choisissez un autre login.`);
      return;
    }
    const nouveau: Omit<Utilisateur, 'id'> = {
      nom: v.nom.trim(),
      login,
      motDePasse: v.motDePasse,
      role: v.role,
    };
    this.userService.ajouterUtilisateur(nouveau).subscribe({
      next: (cree) => {
        this.utilisateurs.update((liste) => [...liste, cree]);
        this.erreurMembre.set('');
        this.succesMembre.set(`Membre « ${cree.nom} » ajouté (login ${cree.login}). Il peut se connecter dès maintenant.`);
        this.membreForm.reset({ nom: '', login: '', motDePasse: '', role: 'membre' });
      },
      error: (err: Error) => this.erreurMembre.set(err.message),
    });
  }

  /** Supprime une tâche après confirmation, puis la retire de la liste. */
  supprimerTache(tache: Tache): void {
    if (!window.confirm(`Supprimer la tâche « ${tache.titre} » ?`)) {
      return;
    }
    this.taskService.supprimerTache(tache.id).subscribe({
      next: () => {
        this.taches.update((liste) => liste.filter((t) => t.id !== tache.id));
        this.succesMessage.set(`Tâche « ${tache.titre} » supprimée.`);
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

  /** Nom du projet d'une tâche, pour l'affichage dans le tableau. */
  nomProjet(projetId: number): string {
    return this.projets().find((p) => p.id === projetId)?.nom ?? 'Projet';
  }

  private pourcentage(nombre: number): number {
    const total = this.total();
    return total === 0 ? 0 : Math.round((nombre / total) * 100);
  }
}
