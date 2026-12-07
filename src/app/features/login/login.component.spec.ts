import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { LoginComponent } from './login.component';
import { AuthService } from '../../core/services/auth.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let loginOk = true;

  const authMock = {
    login: jasmine.createSpy('login').and.callFake(() => of(loginOk)),
  };
  const routerMock = { navigate: jasmine.createSpy('navigate') };

  beforeEach(async () => {
    loginOk = true;
    authMock.login.calls.reset();
    routerMock.navigate.calls.reset();
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        { provide: AuthService, useValue: authMock },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('doit créer le composant', () => {
    expect(component).toBeTruthy();
  });

  it('le formulaire invalide n’appelle pas login', () => {
    component.seConnecter();
    expect(authMock.login).not.toHaveBeenCalled();
    expect(component.erreurMessage()).toBe('');
  });

  it('une connexion réussie redirige vers le tableau', () => {
    component.loginForm.setValue({ login: 'rayen', motDePasse: 'admin123' });
    component.seConnecter();
    expect(authMock.login).toHaveBeenCalledWith('rayen', 'admin123');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/tableau']);
    expect(component.erreurMessage()).toBe('');
  });

  it('des identifiants incorrects affichent une erreur sans rediriger', () => {
    loginOk = false;
    component.loginForm.setValue({ login: 'rayen', motDePasse: 'faux' });
    component.seConnecter();
    expect(component.erreurMessage()).toContain('Identifiants incorrects');
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });
});
