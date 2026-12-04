import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ProjectService } from './project.service';
import { Tache } from '../models/tache.model';

// Tests des services — Phase 3 du sujet Projet 02 (§3.1, §2.3).
// On ne parle pas au vrai serveur : HttpTestingController simule les réponses.
describe('ProjectService', () => {
  let service: ProjectService;
  let httpMock: HttpTestingController;

  const projet = { id: 1, nom: 'Kanban', description: 'Tableau Kanban en équipe - Angular 19' };
  const tacheActive: Tache = { id: 2, projetId: 1, titre: 'Créer TaskService', description: 'CRUD', priorite: 'haute', statut: 'en-cours' };
  const tacheTerminee: Tache = { id: 1, projetId: 1, titre: 'Créer les modèles', description: 'Modèles', priorite: 'haute', statut: 'termine', echeance: '2026-11-25' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProjectService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProjectService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // aucune requête en attente : chaque test a bien répondu à tout
  });

  it('getProjets : retourne la liste des projets', () => {
    service.getProjets().subscribe(projets => {
      expect(projets.length).toBe(1);
      expect(projets[0].nom).toBe('Kanban');
    });
    const req = httpMock.expectOne('http://localhost:3000/projects');
    expect(req.request.method).toBe('GET');
    req.flush([projet]);
  });

  it('ajouterProjet : envoie un POST avec le nouveau projet', () => {
    service.ajouterProjet({ nom: 'Nouveau', description: 'Test' }).subscribe(p => expect(p.id).toBe(2));
    const req = httpMock.expectOne('http://localhost:3000/projects');
    expect(req.request.method).toBe('POST');
    req.flush({ id: 2, nom: 'Nouveau', description: 'Test' });
  });

  it('supprimerProjet : refuse si le projet contient une tâche active (règle §2.3 n°3)', () => {
    service.supprimerProjet(1)
      .subscribe({ next: () => fail('aurait dû être refusé'), error: err => expect(err.message).toContain('tâches actives') });
    const get = httpMock.expectOne('http://localhost:3000/tasks');
    get.flush([tacheTerminee, tacheActive]); // la tâche 2 est en cours : projet non supprimable
    httpMock.expectNone('http://localhost:3000/projects/1'); // aucun DELETE envoyé
  });

  it('supprimerProjet : accepte si toutes les tâches du projet sont terminées', () => {
    service.supprimerProjet(1).subscribe(() => expect(true).toBe(true));
    const get = httpMock.expectOne('http://localhost:3000/tasks');
    get.flush([tacheTerminee]);
    const del = httpMock.expectOne('http://localhost:3000/projects/1');
    expect(del.request.method).toBe('DELETE');
    del.flush(null);
  });
});
