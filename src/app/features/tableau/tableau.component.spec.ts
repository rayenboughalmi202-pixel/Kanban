import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { TableauComponent } from './tableau.component';
import { AuthService } from '../../core/services/auth.service';
import { Utilisateur } from '../../core/models/utilisateur.model';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { Tache } from '../../core/models/tache.model';

describe('TableauComponent', () => {
  let component: TableauComponent;
  let fixture: ComponentFixture<TableauComponent>;

  // L'utilisateur connecté pour ces tests : Rayen Achouri (membre).
  const membre: Utilisateur = { id: 2, nom: 'Rayen Achouri', login: 'achouri', motDePasse: 'membre123', role: 'membre' };

  const tachesMock: Tache[] = [
    { id: 1, projetId: 1, titre: 'Préparer la maquette', description: '', priorite: 'moyenne', statut: 'a-faire', responsable: 'Rayen Boughalmi' },
    { id: 2, projetId: 1, titre: 'Implémenter le drag-drop', description: '', priorite: 'haute', statut: 'en-cours', echeance: '2026-12-12', responsable: 'Rayen Achouri' },
    { id: 3, projetId: 1, titre: 'Écrire les tests', description: '', priorite: 'critique', statut: 'en-cours', echeance: '2026-12-08', responsable: 'Rayen Achouri' },
  ];
  const taskServiceMock = {
    getTaches: () => of(tachesMock),
    ajouterTache: (t: Omit<Tache, 'id'>) => of({ ...t, id: 99 }),
    modifierTache: (t: Tache) => of(t),
  };
  const projectServiceMock = {
    getProjets: () => of([{ id: 1, nom: 'Projet Kanban', description: '' }]),
  };
  // Même règle que le vrai AuthService : un membre ne voit que ses tâches.
  const authServiceMock = {
    utilisateurCourant: signal<Utilisateur | null>(membre),
    estAdmin: computed(() => false),
    tachesVisibles: (taches: Tache[]) => taches.filter((t) => t.responsable === membre.nom),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableauComponent],
      providers: [
        provideRouter([]),
        { provide: TaskService, useValue: taskServiceMock },
        { provide: ProjectService, useValue: projectServiceMock },
        { provide: AuthService, useValue: authServiceMock },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(TableauComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('doit créer le composant et charger uniquement les tâches du membre connecté', () => {
    expect(component).toBeTruthy();
    expect(component.taches().length).toBe(2);
    expect(component.aFaire().length).toBe(0);
    expect(component.enCours().length).toBe(2);
    expect(component.terminees().length).toBe(0);
  });

  it('un membre ne voit pas les tâches des autres', () => {
    expect(component.taches().some((t) => t.titre === 'Préparer la maquette')).toBeFalse();
    const note = (fixture.nativeElement as HTMLElement).querySelector('.alert-info')?.textContent ?? '';
    expect(note).toContain('uniquement vos tâches');
  });

  it('le filtre texte ne garde que les tâches qui correspondent', () => {
    component.filtreTexte.set('drag');
    expect(component.tachesFiltrees().length).toBe(1);
    expect(component.tachesFiltrees()[0].titre).toBe('Implémenter le drag-drop');
  });

  it('le filtre priorité ne garde que les tâches critiques', () => {
    component.filtrePriorite.set('critique');
    expect(component.tachesFiltrees().length).toBe(1);
    expect(component.tachesFiltrees()[0].titre).toBe('Écrire les tests');
  });
});
