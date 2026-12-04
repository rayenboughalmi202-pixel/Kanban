import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ProjectService } from './project.service';
import { Tache } from '../models/tache.model';

describe('ProjectService', () => {
  let service: ProjectService;
  let httpMock: HttpTestingController;

  const tacheActive: Tache = {
    id: 1,
    projetId: 1,
    titre: 'En cours',
    description: '',
    priorite: 'moyenne',
    statut: 'en-cours',
  };
  const tacheTerminee: Tache = {
    id: 2,
    projetId: 1,
    titre: 'Finie',
    description: '',
    priorite: 'basse',
    statut: 'termine',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProjectService],
    });
    service = TestBed.inject(ProjectService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('getProjets doit retourner la liste des projets', () => {
    service.getProjets().subscribe((projets) => {
      expect(projets.length).toBe(1);
      expect(projets[0].nom).toBe('Projet Kanban');
    });
    const req = httpMock.expectOne('http://localhost:3000/projects');
    expect(req.request.method).toBe('GET');
    req.flush([{ id: 1, nom: 'Projet Kanban', description: 'Test' }]);
  });

  it('supprimerProjet doit refuser quand le projet a des tâches actives', () => {
    service.supprimerProjet(1).subscribe({
      next: () => fail('La suppression aurait dû échouer.'),
      error: (err: Error) => expect(err.message).toContain('tâches actives'),
    });
    const req = httpMock.expectOne('http://localhost:3000/tasks?projetId=1');
    expect(req.request.method).toBe('GET');
    req.flush([tacheActive, tacheTerminee]);
  });

  it('supprimerProjet doit accepter quand le projet n’a que des tâches terminées', () => {
    service.supprimerProjet(1).subscribe({
      next: () => expect(true).toBeTrue(),
      error: () => fail('La suppression ne devait pas échouer.'),
    });
    const reqGet = httpMock.expectOne('http://localhost:3000/tasks?projetId=1');
    reqGet.flush([tacheTerminee]);
    const reqDelete = httpMock.expectOne('http://localhost:3000/projects/1');
    expect(reqDelete.request.method).toBe('DELETE');
    reqDelete.flush(null);
  });
});
