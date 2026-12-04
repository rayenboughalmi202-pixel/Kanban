/** Priorité d'une tâche : basse, moyenne, haute ou critique. */
export type Priorite = 'basse' | 'moyenne' | 'haute' | 'critique';

/** Statut d'une tâche : à faire, en cours ou terminée. */
export type Statut = 'a-faire' | 'en-cours' | 'termine';

/** Une tâche du tableau Kanban. */
export interface Tache {
  id: number;
  projetId: number;
  titre: string;
  description: string;
  priorite: Priorite;
  statut: Statut;
  /** Date limite au format AAAA-MM-JJ. Obligatoire si la tâche est critique. */
  echeance?: string;
  /** Personne à qui la tâche est attribuée (défini depuis la page Admin). */
  responsable?: string;
}
