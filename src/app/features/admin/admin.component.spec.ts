import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AdminComponent } from './admin.component';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { Tache } from '../../core/models/tache.model';

describe('AdminComponent', () => {
  let component: AdminComponent;
  let fixture: ComponentFixture<AdminComponent>;

  const tachesMock: Tache[] = [
    { id: 1, projetId: 1, titre: 'Tâche A', description: '', priorite: 'moyenne', statut: 'a-faire', echeance: '2020-01-01', responsable: 'Rayen' },
    { id: 2, projetId: 1, titre: 'Tâche B', description: '', priorite: 'haute', statut: 'en-cours', responsable: 'Achouri' },
    { id: 3, projetId: 1, titre: 'Tâche C', description: '', priorite: 'critique', statut: 'termine', echeance: '2026-12-08' },
  ];
  const taskServiceMock = {
    getTaches: () => of(tachesMock),
    ajouterTache: (t: Omit<Tache, 'id'>) => of({ ...t, id: 99 }),
    supprimerTache: (id: number) => of(void 0),
  };
  const projectServiceMock = {
    getProjets: () => of([{ id: 1, nom: 'Projet Kanban', description: '' }]),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminComponent],
      providers: [
        provideRouter([]),
        { provide: TaskService, useValue: taskServiceMock },
        { provide: ProjectService, useValue: projectServiceMock },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(AdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('doit charger les tâches et calculer le pourcentage de tâches terminées', () => {
    expect(component).toBeTruthy();
    expect(component.total()).toBe(3);
    expect(component.terminees()).toBe(1);
    expect(component.pourcentageTermine()).toBe(33);
    expect(component.enCours()).toBe(1);
    expect(component.enRetard().length).toBe(1);
  });

  it('le formulaire refuse une tâche critique sans échéance, puis l’accepte avec une échéance', () => {
    const form = component.creationForm;
    form.setValue({
      titre: 'Tâche urgente',
      description: '',
      projetId: 1,
      priorite: 'critique',
      statut: 'a-faire',
      echeance: '',
      responsable: 'Rayen',
    });
    expect(form.hasError('echeanceRequise')).toBeTrue();
    expect(form.invalid).toBeTrue();
    form.get('echeance')?.setValue('2026-12-20');
    expect(form.hasError('echeanceRequise')).toBeFalse();
    expect(form.valid).toBeTrue();
  });

  it('créer une tâche l’ajoute à la liste avec son responsable', () => {
    component.creationForm.setValue({
      titre: 'Nouvelle tâche admin',
      description: 'Test',
      projetId: 1,
      priorite: 'haute',
      statut: 'en-cours',
      echeance: '2026-12-20',
      responsable: 'Yahya',
    });
    component.creerTache();
    expect(component.taches().length).toBe(4);
    const creee = component.taches().find((t) => t.titre === 'Nouvelle tâche admin');
    expect(creee?.responsable).toBe('Yahya');
    expect(component.succesMessage()).toContain('Yahya');
  });

  it('supprimer une tâche la retire de la liste', () => {
    spyOn(window, 'confirm').and.returnValue(true);
    const tache = component.taches()[0];
    component.supprimerTache(tache);
    expect(component.taches().length).toBe(2);
    expect(component.taches().some((t) => t.id === tache.id)).toBeFalse();
  });
});
