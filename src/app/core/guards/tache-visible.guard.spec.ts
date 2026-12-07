import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, of } from 'rxjs';
import { tacheVisibleGuard } from './tache-visible.guard';
import { Tache } from '../models/tache.model';
import { AuthService } from '../services/auth.service';
import { TaskService } from '../services/task.service';

describe('tacheVisibleGuard', () => {
  let tacheCourante: Tache | undefined;
  let peutVoir = true;

  const authMock = { peutVoirTache: (_tache: Tache) => peutVoir };
  const taskServiceMock = { getTache: (_id: number) => of(tacheCourante) };

  beforeEach(() => {
    tacheCourante = {
      id: 2,
      projetId: 1,
      titre: 'Tâche Achouri',
      description: '',
      priorite: 'moyenne',
      statut: 'a-faire',
      responsable: 'Rayen Achouri',
    };
    peutVoir = true;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authMock },
        { provide: TaskService, useValue: taskServiceMock },
      ],
    });
  });

  function lancer(id: number): Observable<unknown> {
    const route = { paramMap: { get: (_cle: string) => String(id) } } as never;
    return TestBed.runInInjectionContext(() => tacheVisibleGuard(route, {} as never)) as Observable<unknown>;
  }

  it('laisse passer quand la tâche est visible', (done) => {
    lancer(2).subscribe((resultat) => {
      expect(resultat).toBeTrue();
      done();
    });
  });

  it('renvoie vers /tableau quand la tâche appartient à quelqu’un d’autre', (done) => {
    peutVoir = false;
    lancer(2).subscribe((resultat) => {
      expect(String(resultat)).toBe('/tableau');
      done();
    });
  });

  it('renvoie vers /tableau quand la tâche n’existe pas', (done) => {
    tacheCourante = undefined;
    lancer(99).subscribe((resultat) => {
      expect(String(resultat)).toBe('/tableau');
      done();
    });
  });
});
