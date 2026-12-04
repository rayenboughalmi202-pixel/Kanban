import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TaskService } from './task.service';
import { Tache } from '../models/tache.model';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;

  const tache1: Tache = {
    id: 1,
    projetId: 1,
    titre: 'Tâche 1',
    description: 'Première tâche',
    priorite: 'moyenne',
    statut: 'a-faire',
    echeance: '2026-12-10',
  };
  const tache2: Tache = {
    id: 2,
    projetId: 1,
    titre: 'Tâche 2',
    description: 'Deuxième tâche',
    priorite: 'haute',
    statut: 'en-cours',
    echeance: '2026-12-12',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TaskService],
    });
    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('getTaches doit retourner la liste des tâches', () => {
    service.getTaches().subscribe((taches) => {
      expect(taches.length).toBe(2);
      expect(taches[0].titre).toBe('Tâche 1');
    });
    const req = httpMock.expectOne('http://localhost:3000/tasks');
    expect(req.request.method).toBe('GET');
    req.flush([tache1, tache2]);
  });

  it('ajouterTache doit refuser une tâche critique sans échéance', () => {
    service
      .ajouterTache({ projetId: 1, titre: 'Urgente', description: '', priorite: 'critique', statut: 'a-faire' })
      .subscribe({
        next: () => fail('La création aurait dû échouer.'),
        error: (err: Error) => expect(err.message).toBe('Une tâche critique doit avoir une échéance.'),
      });
  });

  it('ajouterTache doit accepter une tâche critique avec échéance', () => {
    service
      .ajouterTache({
        projetId: 1,
        titre: 'Urgente',
        description: '',
        priorite: 'critique',
        statut: 'a-faire',
        echeance: '2026-12-08',
      })
      .subscribe((creee) => {
        expect(creee.id).toBe(3);
        expect(creee.priorite).toBe('critique');
      });
    const req = httpMock.expectOne('http://localhost:3000/tasks');
    expect(req.request.method).toBe('POST');
    req.flush({ id: 3, projetId: 1, titre: 'Urgente', description: '', priorite: 'critique', statut: 'a-faire', echeance: '2026-12-08' });
  });

  it('modifierTache doit refuser de changer la priorité d’une tâche terminée', () => {
    const terminee: Tache = { ...tache1, statut: 'termine' };
    const modifiee: Tache = { ...terminee, priorite: 'haute' };
    service.modifierTache(modifiee).subscribe({
      next: () => fail('La modification aurait dû échouer.'),
      error: (err: Error) => expect(err.message).toBe('Une tâche terminée ne peut plus changer de priorité.'),
    });
    const req = httpMock.expectOne('http://localhost:3000/tasks/1');
    expect(req.request.method).toBe('GET');
    req.flush(terminee);
  });

  it('getTache doit retourner undefined quand la tâche n’existe pas', () => {
    service.getTache(99).subscribe((tache) => expect(tache).toBeUndefined());
    const req = httpMock.expectOne('http://localhost:3000/tasks/99');
    req.flush('Not found', { status: 404, statusText: 'Not Found' });
  });
});
