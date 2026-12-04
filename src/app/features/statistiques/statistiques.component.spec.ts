import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { StatistiquesComponent } from './statistiques.component';
import { TaskService } from '../../core/services/task.service';
import { Tache } from '../../core/models/tache.model';

describe('StatistiquesComponent', () => {
  let component: StatistiquesComponent;
  let fixture: ComponentFixture<StatistiquesComponent>;

  const tachesMock: Tache[] = [
    { id: 1, projetId: 1, titre: 'Tâche A', description: '', priorite: 'moyenne', statut: 'a-faire', echeance: '2020-01-01' },
    { id: 2, projetId: 1, titre: 'Tâche B', description: '', priorite: 'haute', statut: 'a-faire' },
    { id: 3, projetId: 1, titre: 'Tâche C', description: '', priorite: 'critique', statut: 'en-cours' },
    { id: 4, projetId: 1, titre: 'Tâche D', description: '', priorite: 'basse', statut: 'termine' },
  ];
  const taskServiceMock = { getTaches: () => of(tachesMock) };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatistiquesComponent],
      providers: [provideRouter([]), { provide: TaskService, useValue: taskServiceMock }],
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
});
