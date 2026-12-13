# TaskFlow : gestion de tickets (UAZ)

Examen mi-semestre : Conception et administration des bases de données, L3 Informatique 2026-2027.

Technologies : MongoDB (driver officiel `mongodb`), Node.js + Express, JWT, bcrypt, React (Vite).

## Prérequis

Node.js 20 ou plus, MongoDB Community Server 7 ou plus, `mongosh`, MongoDB Database Tools (`mongodump`, `mongorestore`).
Sous Windows, lancer `06_sauvegarde.sh` depuis Git Bash ou WSL.

## Installation en 5 étapes

1. Créer la base de départ, puis les scripts dans l'ordre (depuis le dossier du projet) :

```
mongosh examen_taches.js
cd mongo
mongosh 01_creation.js
mongosh 02_donnees.js
mongosh 03_migration.js
mongosh 04_index.js
mongosh 05_admin.js
```

`05_admin.js` demande deux mots de passe : celui de `app_tickets` (utilisé par l'application) et celui de `tableau_de_bord`.

2. Configurer le backend : copier `backend/.env.example` en `backend/.env` et remplacer `motdepasse_exemple` par le mot de passe choisi pour `app_tickets`.

3. Lancer le backend :

```
cd backend
npm install
npm start
```

4. Lancer le frontend dans un autre terminal :

```
cd frontend
npm install
npm run dev
```

5. Ouvrir http://localhost:5173 et se connecter avec un compte de test.

## Comptes de test (mot de passe : `Passw0rd!`)

| Rôle                                  | Email          |
| ------------------------------------- | -------------- |
| Propriétaire (Site web, Archives)     | alice@uaz.mg   |
| Administrateur (Site web)             | bob@uaz.mg     |
| Membre (Site web)                     | chloe@uaz.mg   |
| Hors projet (aucun projet)            | gaby@uaz.mg    |

## Sauvegarde et preuves

- Sauvegarde : `./mongo/06_sauvegarde.sh` (dump dans `sauvegarde/dump`, restauration dans `uaz_tickets_verif`, comparaison des comptes).
- Preuves des 6 refus et du test d'injection NoSQL, backend démarré : `node preuves/preuves.js`.
- Vérification du TTL : `04_index.js` insère un jeton vieux de 2 heures ; une à deux minutes plus tard, `db.jetons_mdp.countDocuments({ jeton: /^verification_ttl_/ })` doit afficher 0.

## Transactions (bonus)

La suppression d'un projet utilise une transaction quand MongoDB tourne en replica set (`mongod --replSet rs0`, puis `rs.initiate()` dans mongosh). Sans replica set, la suppression en cascade s'exécute sans transaction. Si la connexion échoue avec un replica set, ajouter `&directConnection=true` à `MONGODB_URI`.

## Organisation du code

- `mongo/` : scripts de la base (validation `$jsonSchema`, données, migration, index, utilisateurs, sauvegarde).
- `backend/src/repositories/regles.js` et `projets.js`, `tickets.js`, `commentaires.js` : toutes les règles de gestion sont dans les filtres des requêtes MongoDB.
- `backend/src/repositories/tableauDeBord.js` : les indicateurs D1 à D6 sont calculés par des pipelines d'agrégation.
- `backend/src/controllers`, `routes`, `middleware`, `utils` : couche HTTP.
- `frontend/src` : application React.

## Hypothèses

- La date d'estimation peut être le jour même de la création ; elle ne peut pas être d'un jour antérieur.
- Le projet « Reprise de l'ancienne application » a pour propriétaire `alice@uaz.mg`.
- Le téléphone accepte les préfixes 032, 033, 034, 037 et 038, au format `034 12 345 67`.
- Retirer une personne d'un projet la retire aussi des tickets auxquels elle était assignée.
- Un projet n'a qu'un seul propriétaire, sans transfert possible.
- Le lien de réinitialisation est affiché à l'écran ; le jeton est stocké haché (SHA-256) et expire par index TTL après 1 heure.
