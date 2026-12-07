import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { AppComponent } from './app.component';
import { AuthService } from './core/services/auth.service';
import { Utilisateur } from './core/models/utilisateur.model';

describe('AppComponent', () => {
  const admin: Utilisateur = { id: 1, nom: 'Rayen Boughalmi', login: 'rayen', motDePasse: 'admin123', role: 'admin' };
  const membre: Utilisateur = { id: 2, nom: 'Rayen Achouri', login: 'achouri', motDePasse: 'membre123', role: 'membre' };

  const utilisateurCourant = signal<Utilisateur | null>(admin);
  const authMock = {
    utilisateurCourant,
    connecte: computed(() => utilisateurCourant() !== null),
    estAdmin: computed(() => utilisateurCourant()?.role === 'admin'),
    logout: jasmine.createSpy('logout'),
  };

  async function configurer(): Promise<ComponentFixture<AppComponent>> {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: authMock }],
    }).compileComponents();
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    return fixture;
  }

  beforeEach(() => {
    utilisateurCourant.set(admin);
    authMock.logout.calls.reset();
  });

  it('should create the app', async () => {
    const fixture = await configurer();
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have the 'Kanban' title`, async () => {
    const fixture = await configurer();
    const app = fixture.componentInstance;
    expect(app.title).toEqual('Kanban');
  });

  it('should render the sidebar navigation with Tableau and Statistiques links, without any Admin link, even for an admin', async () => {
    const fixture = await configurer();
    const compiled = fixture.nativeElement as HTMLElement;
    const links = Array.from(compiled.querySelectorAll('nav a')).map((a) => a.textContent?.trim() ?? '');
    expect(links.some((t) => t.includes('Tableau'))).toBeTrue();
    expect(links.some((t) => t.includes('Statistiques'))).toBeTrue();
    expect(links.some((t) => t.includes('Admin'))).toBeFalse();
    expect(compiled.querySelector('.user-info strong')?.textContent).toContain('Rayen Boughalmi');
    expect(compiled.querySelector('.user-info small')?.textContent).toContain('Administrateur');
  });

  it('should hide the Admin link for a simple membre', async () => {
    utilisateurCourant.set(membre);
    const fixture = await configurer();
    const compiled = fixture.nativeElement as HTMLElement;
    const links = Array.from(compiled.querySelectorAll('nav a')).map((a) => a.textContent?.trim() ?? '');
    expect(links.some((t) => t.includes('Admin'))).toBeFalse();
    expect(links.some((t) => t.includes('Tableau'))).toBeTrue();
    expect(compiled.querySelector('.user-info small')?.textContent).toContain('Membre');
  });

  it('should hide the sidebar when nobody is logged in', async () => {
    utilisateurCourant.set(null);
    const fixture = await configurer();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('aside.sidebar')).toBeNull();
  });

  it('le bouton Déconnexion appelle logout puis redirige vers /login', async () => {
    const fixture = await configurer();
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    const compiled = fixture.nativeElement as HTMLElement;
    (compiled.querySelector('.logout-btn') as HTMLButtonElement).click();
    expect(authMock.logout).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});
