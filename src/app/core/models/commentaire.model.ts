/** Un commentaire laissé sur une tâche. */
export interface Commentaire {
  id: number;
  tacheId: number;
  texte: string;
  /** Date du commentaire au format ISO (AAAA-MM-JJ). */
  date: string;
}
