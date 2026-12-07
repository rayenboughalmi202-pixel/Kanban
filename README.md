# Kanban — Gestionnaire de tâches

Application Angular 19 : un tableau Kanban pour gérer des tâches entre 3 colonnes
(À faire, En cours, Terminées). Projet 2 du module Framework côté client,
ISET Béja, 2e année DSI.

## Ce que fait l'application

- **Connexion** (`/login`) : chaque membre se connecte avec son propre
  login et mot de passe. Un membre ne voit que **ses propres tâches**
  (son interface privée) ; seul l'**admin** voit le travail de tout le
  monde. Sans connexion, on arrive sur la page de connexion.
- **Tableau** (`/tableau`) : 3 colonnes, glisser-déposer pour changer le statut
  d'une tâche, filtres par texte et par priorité, formulaire rapide pour créer
  une tâche (elle est attribuée automatiquement à celui qui la crée).
- **Détail tâche** (`/taches/:id`) : modifier une tâche, ajouter des
  commentaires, voir un historique simple. Un membre ne peut pas ouvrir
  la tâche de quelqu'un d'autre.
- **Statistiques** (`/statistiques`) : nombre de tâches par statut et par
  priorité (barres en CSS), et la liste des tâches en retard — calculées
  sur les tâches visibles par l'utilisateur connecté.
- **Admin** (`/admin`, réservé à l'administrateur) : tableau de bord —
  chiffres clés (total, % terminées, en cours, en retard), pourcentages par
  statut et par priorité, tableau de **toutes les tâches** (avec responsable
  et suppression), formulaire pour créer une tâche et l'attribuer à
  quelqu'un, **liste des membres de l'équipe et formulaire « Ajouter un
  membre »** (nom, login, mot de passe, rôle) : le nouveau membre peut se
  connecter dès sa création.

La navigation se fait par la barre latérale sombre (Tableau, Statistiques)
avec le nom, le rôle de l'utilisateur connecté et un bouton de
déconnexion en bas. La page Admin n'a **aucun lien dans l'interface** :
l'admin y accède en tapant directement `http://localhost:4200/admin`
dans la barre d'adresse (l'admin reste masqué).

## Comptes démo

L'application est une démo scolaire : les mots de passe sont **en clair
dans `db.json`** (collection `users`), sans vraie sécurité. Ne jamais y
mettre un vrai mot de passe.

| Nom | Rôle | Login | Mot de passe |
|---|---|---|---|
| Rayen Boughalmi | admin | `rayen` | `admin123` |
| Rayen Achouri | membre | `achouri` | `membre123` |
| Yahya Chebbi | membre | `yahya` | `membre123` |

- Connecté en **admin** (`rayen`), on voit les 5 tâches et la page Admin.
- Connecté en **membre** (`achouri`), on voit uniquement sa tâche
  « Implémenter le drag-and-drop » ; la page Admin est bloquée (retour
  au tableau). Idem pour `yahya` avec « Rédiger le README du projet ».
- La session est mémorisée (localStorage) : recharger la page ne
  déconnecte pas.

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

Puis ouvrir **http://localhost:4200** dans le navigateur : la page de
connexion s'affiche (voir « Comptes démo » ci-dessus pour les logins).
L'API est disponible sur **http://localhost:3000** (collections `tasks`,
`projects`, `commentaires`, `users`, dans `db.json`).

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
│   ├── models/        Tache, Projet, Commentaire, Utilisateur (interfaces TypeScript)
│   ├── services/      TaskService, ProjectService, UserService, AuthService (HttpClient + RxJS)
│   ├── guards/        authGuard + adminGuard, taskExistsGuard, tacheVisibleGuard
│   └── validators/    echeanceRequiseSiCritique (validateur personnalisé)
├── shared/
│   ├── directives/    appPriorite (pastille de couleur selon la priorité)
│   └── pipes/         statut (affiche « À faire », « En cours », « Terminée »)
├── features/
│   ├── login/         page de connexion (login + mot de passe, comptes démo)
│   ├── tableau/       le board Kanban (drag-and-drop CDK, filtres, ajout rapide)
│   ├── tache-detail/  édition, commentaires, historique
│   ├── statistiques/  compteurs et barres en CSS
│   └── admin/         tableau de bord : chiffres clés, tableau des tâches, création + attribution, membres
├── app.component.*    barre latérale de navigation + zone de contenu
├── app.routes.ts      routes en chargement différé (lazy loading)
└── app.config.ts      routeur + HttpClient
```

- Composants **standalone**, TypeScript en mode strict, RxJS avec des
  Observables typés.
- **HttpClient est utilisé uniquement dans les services**, jamais dans les
  composants.
- Les 5 routes sont chargées en différé (`loadComponent`).
- État local avec des **signals** et des `computed` (filtres, compteurs,
  utilisateur connecté).
- **Authentification démo** : `AuthService` (signal de l'utilisateur courant,
  session en localStorage) + `UserService` (collection `users` de json-server).
  La visibilité des tâches se fait sur le champ `responsable` (nom affiché
  exact de l'utilisateur) : l'admin voit tout, un membre voit uniquement
  ses tâches. Les guards protègent les routes (`authGuard` pour les pages,
  `adminGuard` pour /admin, `tacheVisibleGuard` pour /taches/:id).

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
