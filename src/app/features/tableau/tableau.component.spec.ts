import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { TableauComponent } from './tableau.component';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { Tache } from '../../core/models/tache.model';

describe('TableauComponent', () => {
  let component: TableauComponent;
  let fixture: ComponentFixture<TableauComponent>;

  const tachesMock: Tache[] = [
    { id: 1, projetId: 1, titre: 'Préparer la maquette', description: '', priorite: 'moyenne', statut: 'a-faire' },
    { id: 2, projetId: 1, titre: 'Implémenter le drag-drop', description: '', priorite: 'haute', statut: 'en-cours', echeance: '2026-12-12' },
    { id: 3, projetId: 1, titre: 'Écrire les tests', description: '', priorite: 'critique', statut: 'en-cours', echeance: '2026-12-08' },
  ];
  const taskServiceMock = {
    getTaches: () => of(tachesMock),
    ajouterTache: (t: Omit<Tache, 'id'>) => of({ ...t, id: 99 }),
    modifierTache: (t: Tache) => of(t),
  };
  const projectServiceMock = {
    getProjets: () => of([{ id: 1, nom: 'Projet Kanban', description: '' }]),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableauComponent],
      providers: [
        provideRouter([]),
        { provide: TaskService, useValue: taskServiceMock },
        { provide: ProjectService, useValue: projectServiceMock },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(TableauComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('doit créer le composant et charger les tâches', () => {
    expect(component).toBeTruthy();
    expect(component.taches().length).toBe(3);
    expect(component.aFaire().length).toBe(1);
    expect(component.enCours().length).toBe(2);
    expect(component.terminees().length).toBe(0);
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
