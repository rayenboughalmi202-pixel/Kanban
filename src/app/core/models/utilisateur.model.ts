/** Rôle d'un utilisateur : administrateur ou simple membre de l'équipe. */
export type Role = 'admin' | 'membre';

/**
 * Un utilisateur de l'application (collection « users » de db.json).
 * Le nom affiché sert aussi à attribuer les tâches : le champ
 * « responsable » d'une tâche contient exactement ce nom.
 */
export interface Utilisateur {
  id: number;
  /** Nom complet affiché dans l'interface (ex. « Rayen Boughalmi »). */
  nom: string;
  /** Identifiant de connexion, unique (ex. « rayen »). */
  login: string;
  /**
   * Mot de passe en clair : démo scolaire avec json-server,
   * sans vraie sécurité. Ne jamais utiliser de vrai mot de passe ici.
   */
  motDePasse: string;
  role: Role;
}
