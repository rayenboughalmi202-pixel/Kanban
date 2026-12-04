import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TaskService } from './task.service';
import { Tache } from '../models/tache.model';

// Tests des services — Phase 3 du sujet Projet 02 (§3.1, §2.3).
// On ne parle pas au vrai serveur : HttpTestingController simule les réponses.
describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;

  const tache1: Tache = { id: 1, projetId: 1, titre: 'Créer les modèles', description: 'Modèles', priorite: 'haute', statut: 'termine', echeance: '2026-11-25' };
  const tache2: Tache = { id: 2, projetId: 1, titre: 'Créer TaskService', description: 'CRUD', priorite: 'haute', statut: 'en-cours' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TaskService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // aucune requête en attente : chaque test a bien répondu à tout
  });

  it('getTaches : retourne la liste des tâches', () => {
    service.getTaches().subscribe(taches => {
      expect(taches.length).toBe(2);
      expect(taches[0].titre).toBe('Créer les modèles');
    });
    const req = httpMock.expectOne('http://localhost:3000/tasks');
    expect(req.request.method).toBe('GET');
    req.flush([tache1, tache2]);
  });

  it('ajouterTache : refuse une tâche critique sans échéance (règle §2.3 n°1)', () => {
    service.ajouterTache({ projetId: 1, titre: 'Urgent', description: 'Sans date', priorite: 'critique', statut: 'a-faire' })
      .subscribe({ next: () => fail('aurait dû être refusée'), error: err => expect(err.message).toContain('échéance') });
    httpMock.expectNone('http://localhost:3000/tasks'); // rien n\'est envoyé au serveur
  });

  it('ajouterTache : accepte une tâche critique avec échéance', () => {
    const nouvelle = { projetId: 1, titre: 'Urgent', description: 'Avec date', priorite: 'critique' as const, statut: 'a-faire' as const, echeance: '2026-11-26' };
    service.ajouterTache(nouvelle).subscribe(tache => expect(tache.id).toBe(6));
    const req = httpMock.expectOne('http://localhost:3000/tasks');
    expect(req.request.method).toBe('POST');
    req.flush({ ...nouvelle, id: 6 });
  });

  it('modifierTache : refuse de changer la priorité d\'une tâche terminée (règle §2.3 n°2)', () => {
    service.modifierTache(1, { priorite: 'basse' })
      .subscribe({ next: () => fail('aurait dû être refusée'), error: err => expect(err.message).toContain('terminée') });
    const get = httpMock.expectOne('http://localhost:3000/tasks/1');
    get.flush(tache1); // le service lit d'abord la tâche pour vérifier son statut
    httpMock.expectNone('http://localhost:3000/tasks/1'); // aucun PATCH envoyé
  });

  it('modifierTache : accepte de changer la priorité d\'une tâche en cours', () => {
    service.modifierTache(2, { priorite: 'moyenne' }).subscribe(tache => expect(tache.priorite).toBe('moyenne'));
    const get = httpMock.expectOne('http://localhost:3000/tasks/2');
    get.flush(tache2);
    const patch = httpMock.expectOne('http://localhost:3000/tasks/2');
    expect(patch.request.method).toBe('PATCH');
    patch.flush({ ...tache2, priorite: 'moyenne' });
  });

  it('changerStatut : envoie un PATCH avec le nouveau statut', () => {
    service.changerStatut(3, 'en-cours').subscribe(tache => expect(tache.statut).toBe('en-cours'));
    const req = httpMock.expectOne('http://localhost:3000/tasks/3');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ statut: 'en-cours' });
    req.flush({ id: 3, projetId: 1, titre: 'Créer ProjectService', description: 'Lecture, ajout et suppression', priorite: 'moyenne', statut: 'en-cours' });
  });
});
