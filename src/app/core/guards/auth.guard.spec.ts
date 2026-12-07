import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { adminGuard, authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

describe('authGuard et adminGuard', () => {
  let connecte = false;
  let estAdmin = false;

  const authMock = {
    connecte: () => connecte,
    estAdmin: () => estAdmin,
  };

  beforeEach(() => {
    connecte = false;
    estAdmin = false;
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: authMock }],
    });
  });

  function lancer(guard: typeof authGuard): unknown {
    return TestBed.runInInjectionContext(() => guard({} as never, {} as never));
  }

  it('authGuard laisse passer un utilisateur connecté', () => {
    connecte = true;
    expect(lancer(authGuard)).toBeTrue();
  });

  it('authGuard renvoie vers /login quand personne n’est connecté', () => {
    expect(String(lancer(authGuard))).toBe('/login');
  });

  it('adminGuard laisse passer l’admin', () => {
    connecte = true;
    estAdmin = true;
    expect(lancer(adminGuard)).toBeTrue();
  });

  it('adminGuard renvoie un membre vers /tableau', () => {
    connecte = true;
    estAdmin = false;
    expect(String(lancer(adminGuard))).toBe('/tableau');
  });

  it('adminGuard renvoie un visiteur non connecté vers /login', () => {
    expect(String(lancer(adminGuard))).toBe('/login');
  });
});
