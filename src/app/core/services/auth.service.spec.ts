import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Tache } from '../models/tache.model';
import { Utilisateur } from '../models/utilisateur.model';
import { AuthService } from './auth.service';
import { UserService } from './user.service';

describe('AuthService', () => {
  let service: AuthService;

  const admin: Utilisateur = { id: 1, nom: 'Rayen Boughalmi', login: 'rayen', motDePasse: 'admin123', role: 'admin' };
  const membre: Utilisateur = { id: 2, nom: 'Rayen Achouri', login: 'achouri', motDePasse: 'membre123', role: 'membre' };

  const taches: Tache[] = [
    { id: 1, projetId: 1, titre: 'Tâche Rayen', description: '', priorite: 'moyenne', statut: 'a-faire', responsable: 'Rayen Boughalmi' },
    { id: 2, projetId: 1, titre: 'Tâche Achouri', description: '', priorite: 'haute', statut: 'en-cours', responsable: 'Rayen Achouri' },
    { id: 3, projetId: 1, titre: 'Tâche sans responsable', description: '', priorite: 'basse', statut: 'termine' },
  ];

  const userServiceMock = {
    getUtilisateurParLogin: (login: string) => of([admin, membre].find((u) => u.login === login)),
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [AuthService, { provide: UserService, useValue: userServiceMock }],
    });
    service = TestBed.inject(AuthService);
  });

  afterEach(() => localStorage.clear());

  it('login réussit avec le bon mot de passe et mémorise l’utilisateur', () => {
    service.login('rayen', 'admin123').subscribe((ok) => expect(ok).toBeTrue());
    expect(service.utilisateurCourant()).toEqual(admin);
    expect(service.connecte()).toBeTrue();
    expect(service.estAdmin()).toBeTrue();
    expect(localStorage.getItem('kanban-utilisateur')).toContain('rayen');
  });

  it('login échoue avec un mauvais mot de passe', () => {
    service.login('rayen', 'faux').subscribe((ok) => expect(ok).toBeFalse());
    expect(service.utilisateurCourant()).toBeNull();
    expect(service.connecte()).toBeFalse();
  });

  it('login échoue avec un login inconnu', () => {
    service.login('inconnu', 'admin123').subscribe((ok) => expect(ok).toBeFalse());
    expect(service.utilisateurCourant()).toBeNull();
  });

  it('logout efface l’utilisateur et la session enregistrée', () => {
    service.login('achouri', 'membre123').subscribe();
    expect(service.connecte()).toBeTrue();
    service.logout();
    expect(service.utilisateurCourant()).toBeNull();
    expect(service.connecte()).toBeFalse();
    expect(localStorage.getItem('kanban-utilisateur')).toBeNull();
  });

  it('la session enregistrée est reprise à la construction du service', () => {
    localStorage.setItem('kanban-utilisateur', JSON.stringify(membre));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [AuthService, { provide: UserService, useValue: userServiceMock }],
    });
    const restaure = TestBed.inject(AuthService);
    expect(restaure.utilisateurCourant()).toEqual(membre);
    expect(restaure.estAdmin()).toBeFalse();
  });

  it('l’admin voit toutes les tâches', () => {
    service.login('rayen', 'admin123').subscribe();
    expect(service.tachesVisibles(taches).length).toBe(3);
  });

  it('un membre voit uniquement ses propres tâches', () => {
    service.login('achouri', 'membre123').subscribe();
    const visibles = service.tachesVisibles(taches);
    expect(visibles.length).toBe(1);
    expect(visibles[0].titre).toBe('Tâche Achouri');
  });

  it('sans connexion, aucune tâche n’est visible', () => {
    expect(service.tachesVisibles(taches).length).toBe(0);
  });

  it('peutVoirTache : admin oui partout, membre seulement les siennes', () => {
    expect(service.peutVoirTache(taches[0])).toBeFalse();
    service.login('achouri', 'membre123').subscribe();
    expect(service.peutVoirTache(taches[1])).toBeTrue();
    expect(service.peutVoirTache(taches[0])).toBeFalse();
    expect(service.peutVoirTache(taches[2])).toBeFalse();
    service.logout();
    service.login('rayen', 'admin123').subscribe();
    expect(service.peutVoirTache(taches[2])).toBeTrue();
  });
});
