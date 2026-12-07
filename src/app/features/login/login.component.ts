import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

/**
 * Page de connexion (/login) : formulaire réactif login + mot de passe.
 * En cas d'identifiants incorrects, un message d'erreur s'affiche
 * (sans dire si c'est le login ou le mot de passe qui est faux).
 * Après une connexion réussie, l'utilisateur arrive sur le tableau.
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly loginForm = this.fb.nonNullable.group({
    login: ['', Validators.required],
    motDePasse: ['', Validators.required],
  });

  readonly erreurMessage = signal('');
  readonly envoiEnCours = signal(false);

  /** Vérifie les identifiants et redirige vers le tableau si c'est bon. */
  seConnecter(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    const v = this.loginForm.getRawValue();
    this.envoiEnCours.set(true);
    this.erreurMessage.set('');
    this.auth.login(v.login, v.motDePasse).subscribe({
      next: (ok) => {
        this.envoiEnCours.set(false);
        if (ok) {
          void this.router.navigate(['/tableau']);
        } else {
          this.erreurMessage.set('Identifiants incorrects. Vérifiez le login et le mot de passe.');
        }
      },
      error: () => {
        this.envoiEnCours.set(false);
        this.erreurMessage.set("Impossible de se connecter. Vérifiez que json-server est lancé (npm run api).");
      },
    });
  }
}
