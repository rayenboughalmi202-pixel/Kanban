import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Utilisateur } from '../models/utilisateur.model';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  const utilisateursMock: Utilisateur[] = [
    { id: 1, nom: 'Rayen Boughalmi', login: 'rayen', motDePasse: 'admin123', role: 'admin' },
    { id: 2, nom: 'Rayen Achouri', login: 'achouri', motDePasse: 'membre123', role: 'membre' },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UserService],
    });
    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('getUtilisateurs renvoie la liste des utilisateurs', () => {
    service.getUtilisateurs().subscribe((utilisateurs) => {
      expect(utilisateurs.length).toBe(2);
      expect(utilisateurs[0].login).toBe('rayen');
    });
    const req = httpMock.expectOne('http://localhost:3000/users');
    expect(req.request.method).toBe('GET');
    req.flush(utilisateursMock);
  });

  it('getUtilisateurParLogin renvoie l’utilisateur du login demandé', () => {
    service.getUtilisateurParLogin('achouri').subscribe((utilisateur) => {
      expect(utilisateur?.nom).toBe('Rayen Achouri');
    });
    const req = httpMock.expectOne('http://localhost:3000/users?login=achouri');
    expect(req.request.method).toBe('GET');
    req.flush([utilisateursMock[1]]);
  });

  it('getUtilisateurParLogin renvoie undefined pour un login inconnu', () => {
    service.getUtilisateurParLogin('inconnu').subscribe((utilisateur) => {
      expect(utilisateur).toBeUndefined();
    });
    const req = httpMock.expectOne('http://localhost:3000/users?login=inconnu');
    req.flush([]);
  });

  it('ajouterUtilisateur envoie un POST et renvoie l’utilisateur créé', () => {
    const nouveau = { nom: 'Nouveau Membre', login: 'nouveau', motDePasse: 'membre123', role: 'membre' as const };
    service.ajouterUtilisateur(nouveau).subscribe((cree) => {
      expect(cree.id).toBe(4);
      expect(cree.login).toBe('nouveau');
    });
    const req = httpMock.expectOne('http://localhost:3000/users');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(nouveau);
    req.flush({ ...nouveau, id: 4 });
  });
});
