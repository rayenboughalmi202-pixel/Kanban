# Kanban — Gestionnaire de tâches

Application Angular 19 : un tableau Kanban pour gérer des tâches entre 3 colonnes
(À faire, En cours, Terminées). Projet 2 du module Framework côté client,
ISET Béja, 2e année DSI.

## Ce que fait l'application

- **Tableau** (`/tableau`) : 3 colonnes, glisser-déposer pour changer le statut
  d'une tâche, filtres par texte et par priorité, formulaire rapide pour créer
  une tâche.
- **Détail tâche** (`/taches/:id`) : modifier une tâche, ajouter des
  commentaires, voir un historique simple.
- **Statistiques** (`/statistiques`) : nombre de tâches par statut et par
  priorité (barres en CSS), et la liste des tâches en retard.
- **Admin** (`/admin`) : tableau de bord — chiffres clés (total, % terminées,
  en cours, en retard), pourcentages par statut et par priorité, tableau de
  toutes les tâches (avec responsable et suppression) et formulaire pour
  créer une tâche et l'attribuer à quelqu'un.

La navigation se fait par la barre latérale sombre (Tableau, Statistiques,
Admin) avec le nom de l'étudiant en bas.

## Règles de gestion (appliquées dans les services)

1. Une tâche **critique** doit avoir une **échéance**.
2. Une tâche **terminée** ne peut plus changer de **priorité**.
3. Un projet ne peut être supprimé que s'il ne contient **aucune tâche active**.

## Comment lancer le projet

Il faut **Node.js 20 ou 22** et npm. Deux terminaux sont nécessaires.

```bash
# 1. Installer les dépendances (une seule fois)
npm install

# 2. Terminal 1 : lancer la fausse API (json-server, port 3000)
npm run api

# 3. Terminal 2 : lancer l'application Angular
npm start
```

Puis ouvrir **http://localhost:4200** dans le navigateur.
L'API est disponible sur **http://localhost:3000** (collections `tasks`,
`projects`, `commentaires`, dans `db.json`).

## Tests

```bash
npm test
```

Les tests unitaires (services, pipe, directive, validateur, composants)
sont lancés en mode headless. Au moins 8 tests, tous doivent passer.

## Architecture

```
src/app/
├── core/
│   ├── models/        Tache, Projet, Commentaire (interfaces TypeScript)
│   ├── services/      TaskService, ProjectService (HttpClient + RxJS)
│   ├── guards/        taskExistsGuard (protège /taches/:id)
│   └── validators/    echeanceRequiseSiCritique (validateur personnalisé)
├── shared/
│   ├── directives/    appPriorite (pastille de couleur selon la priorité)
│   └── pipes/         statut (affiche « À faire », « En cours », « Terminée »)
├── features/
│   ├── tableau/       le board Kanban (drag-and-drop CDK, filtres, ajout rapide)
│   ├── tache-detail/  édition, commentaires, historique
│   ├── statistiques/  compteurs et barres en CSS
│   └── admin/         tableau de bord : chiffres clés, tableau des tâches, création + attribution
├── app.component.*    barre latérale de navigation + zone de contenu
├── app.routes.ts      routes en chargement différé (lazy loading)
└── app.config.ts      routeur + HttpClient
```

- Composants **standalone**, TypeScript en mode strict, RxJS avec des
  Observables typés.
- **HttpClient est utilisé uniquement dans les services**, jamais dans les
  composants.
- Les 3 routes sont chargées en différé (`loadComponent`).
- État local avec des **signals** et des `computed` (filtres, compteurs).

## Répartition du travail (3 parties)

| Partie | Contenu | Fichiers principaux |
|---|---|---|
| 1 — Données | Modèles, services, json-server, règles de gestion | `core/models`, `core/services`, `db.json` |
| 2 — Tableau | Board, drag-and-drop, directive, pipe, filtres, ajout rapide | `features/tableau`, `shared/` |
| 3 — Détail + Stats | Page détail, commentaires, historique, statistiques | `features/tache-detail`, `features/statistiques` |
| Admin (bonus) | Tableau de bord, attribution des tâches, suppression | `features/admin`, champ `responsable` sur `Tache` |

## Technologies

Angular 19 (standalone, strict), TypeScript, RxJS, Angular CDK (drag-and-drop),
json-server, CSS pur (aucune librairie de graphiques).
