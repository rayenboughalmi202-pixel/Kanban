import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

/**
 * Coquille de l'application : barre de navigation + pied de page.
 * La barre latérale n'apparaît que quand quelqu'un est connecté
 * (la page de connexion s'affiche seule, en plein écran).
 * Elle montre le nom et le rôle de l'utilisateur connecté et propose
 * un bouton de déconnexion. La page Admin n'a aucun lien dans
 * l'interface : on y accède en tapant directement /admin dans la
 * barre d'adresse (l'admin reste masqué).
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'Kanban';

  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** Initiales pour l'avatar (ex. « Rayen Boughalmi » → « RB »). */
  readonly initiales = computed(() => {
    const nom = this.auth.utilisateurCourant()?.nom ?? '';
    return nom
      .split(' ')
      .filter(Boolean)
      .map((mot) => mot[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  });

  /** Libellé du rôle affiché sous le nom. */
  readonly roleLabel = computed(() => (this.auth.estAdmin() ? 'Administrateur' : 'Membre'));

  /** Déconnexion puis retour à la page de connexion. */
  seDeconnecter(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
