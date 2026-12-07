import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { StatistiquesComponent } from './statistiques.component';
import { AuthService } from '../../core/services/auth.service';
import { Utilisateur } from '../../core/models/utilisateur.model';
import { TaskService } from '../../core/services/task.service';
import { Tache } from '../../core/models/tache.model';

describe('StatistiquesComponent', () => {
  let component: StatistiquesComponent;
  let fixture: ComponentFixture<StatistiquesComponent>;

  const admin: Utilisateur = { id: 1, nom: 'Rayen Boughalmi', login: 'rayen', motDePasse: 'admin123', role: 'admin' };
  const membre: Utilisateur = { id: 2, nom: 'Rayen Achouri', login: 'achouri', motDePasse: 'membre123', role: 'membre' };

  const tachesMock: Tache[] = [
    { id: 1, projetId: 1, titre: 'Tâche A', description: '', priorite: 'moyenne', statut: 'a-faire', echeance: '2020-01-01', responsable: 'Rayen Boughalmi' },
    { id: 2, projetId: 1, titre: 'Tâche B', description: '', priorite: 'haute', statut: 'a-faire', responsable: 'Rayen Achouri' },
    { id: 3, projetId: 1, titre: 'Tâche C', description: '', priorite: 'critique', statut: 'en-cours', responsable: 'Rayen Boughalmi' },
    { id: 4, projetId: 1, titre: 'Tâche D', description: '', priorite: 'basse', statut: 'termine', responsable: 'Yahya Chebbi' },
  ];
  const taskServiceMock = { getTaches: () => of(tachesMock) };

  // Même règle que le vrai AuthService : l'admin voit tout, un membre
  // voit uniquement ses propres tâches.
  const utilisateurCourant = signal<Utilisateur | null>(admin);
  const authServiceMock = {
    utilisateurCourant,
    estAdmin: computed(() => utilisateurCourant()?.role === 'admin'),
    tachesVisibles: (taches: Tache[]) => {
      const utilisateur = utilisateurCourant();
      if (!utilisateur) {
        return [];
      }
      if (utilisateur.role === 'admin') {
        return taches;
      }
      return taches.filter((t) => t.responsable === utilisateur.nom);
    },
  };

  beforeEach(async () => {
    utilisateurCourant.set(admin);
    await TestBed.configureTestingModule({
      imports: [StatistiquesComponent],
      providers: [
        provideRouter([]),
        { provide: TaskService, useValue: taskServiceMock },
        { provide: AuthService, useValue: authServiceMock },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(StatistiquesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('doit compter les tâches par statut', () => {
    expect(component.total()).toBe(4);
    expect(component.terminees()).toBe(1);
    const aFaire = component.parStatut().find((l) => l.cle === 'a-faire');
    expect(aFaire?.nombre).toBe(2);
    expect(aFaire?.pourcentage).toBe(50);
  });

  it('doit détecter la tâche en retard (échéance passée, non terminée)', () => {
    expect(component.enRetard().length).toBe(1);
    expect(component.enRetard()[0].titre).toBe('Tâche A');
  });

  it('un membre ne voit les statistiques que de ses propres tâches', () => {
    utilisateurCourant.set(membre);
    component.ngOnInit();
    expect(component.total()).toBe(1);
    expect(component.terminees()).toBe(0);
    expect(component.enRetard().length).toBe(0);
  });
});
