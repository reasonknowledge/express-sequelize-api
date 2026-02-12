# API Express + MySQL + Sequelize + JWT

API RESTful sécurisée avec Express.js, MySQL via Sequelize ORM et authentification JWT via cookies HttpOnly.

---

## Prérequis

- **Node.js** (v18+) : [https://nodejs.org](https://nodejs.org)
- **MySQL** : [https://dev.mysql.com/downloads](https://dev.mysql.com/downloads)
- **Git** : [https://git-scm.com](https://git-scm.com)
- **Postman** (optionnel) : [https://www.postman.com](https://www.postman.com)

---

## Installation

### 1. Cloner le projet

```bash
git clone <url-du-repo>
cd express-mysql-sequelize-jwt-api/express-mysql-sequelize-jwt-api
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configuration de la base de données MySQL

#### Option A : MySQL local

Créez une base de données :

```sql
CREATE DATABASE school_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Créez un utilisateur (optionnel) :

```sql
CREATE USER 'school_user'@'localhost' IDENTIFIED BY 'password';
GRANT ALL PRIVILEGES ON school_db.* TO 'school_user'@'localhost';
FLUSH PRIVILEGES;
```

#### Option B : Docker (recommandé)

```bash
docker run -d \
  --name mysql-school \
  -e MYSQL_ROOT_PASSWORD=password \
  -e MYSQL_DATABASE=school_db \
  -p 3306:3306 \
  mysql:8.0
```

### 4. Configuration des variables d'environnement

Créez un fichier `.env` à la racine du projet :

```env
PORT=3001
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=password
MYSQL_DATABASE=school_db
JWT_SECRET=votre_cle_secrete_super_longue_et_aleatoire
JWT_EXPIRES_IN=24h
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

**⚠️ Important** :
- Remplacez `JWT_SECRET` par une chaîne aléatoire longue (minimum 32 caractères)
- En production, utilisez des valeurs sécurisées et uniques

---

## Démarrage

### Mode développement (avec auto-reload)

```bash
npm run dev
```

### Mode production

```bash
node app.js
```

Le serveur démarre sur `http://localhost:3001`

---

## Fonctionnement de l'authentification JWT

Cette API utilise **JSON Web Tokens (JWT)** pour l'authentification :

1. **Connexion** : L'administrateur envoie son email et mot de passe
2. **Token généré** : Le serveur crée un JWT signé avec une clé secrète
3. **Stockage** : Le JWT est stocké dans un **cookie HttpOnly** (non accessible par JavaScript)
4. **Requêtes protégées** : Le navigateur envoie automatiquement le cookie
5. **Vérification** : Le middleware vérifie la validité du JWT
6. **Déconnexion** : Le serveur supprime le cookie

**Avantages des cookies HttpOnly** :
- Protection XSS (JavaScript ne peut pas lire le cookie)
- Protection CSRF avec SameSite
- Envoyé automatiquement par le navigateur

---

## Comment utiliser l'API

### Premier administrateur

La création du premier admin ne nécessite pas d'authentification :

```bash
curl -X POST http://localhost:3001/api/admins/signup \
  -H "Content-Type: application/json" \
  -d '{"nom": "Admin Principal", "email": "admin@example.com", "pass": "password123"}'
```

### Connexion

```bash
curl -X POST http://localhost:3001/api/admins/signin \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "pass": "password123"}' \
  -c cookies.txt
```

Le cookie JWT est automatiquement stocké.

### Requêtes protégées

Utilisez le cookie pour les requêtes authentifiées :

```bash
curl -X GET http://localhost:3001/api/students \
  -b cookies.txt
```

---

## Routes et Endpoints

### Routes publiques

| Méthode | Endpoint | Description | URL complète |
|---------|----------|-------------|--------------|
| GET | `/` | Message de bienvenue | `http://localhost:3001/` |
| POST | `/api/admins/signin` | Connexion admin | `http://localhost:3001/api/admins/signin` |
| POST | `/api/admins/signup` | Créer premier admin | `http://localhost:3001/api/admins/signup` |

### Routes protégées (nécessitent authentification)

#### Admins

| Méthode | Endpoint | Description | URL complète |
|---------|----------|-------------|--------------|
| POST | `/api/admins/logout` | Déconnexion | `http://localhost:3001/api/admins/logout` |
| GET | `/api/admins` | Liste tous les admins | `http://localhost:3001/api/admins` |
| GET | `/api/admins/:id` | Récupère un admin par ID | `http://localhost:3001/api/admins/123` |
| PUT | `/api/admins/:id` | Met à jour un admin | `http://localhost:3001/api/admins/123` |
| DELETE | `/api/admins/:id` | Supprime un admin | `http://localhost:3001/api/admins/123` |
| POST | `/api/admins/signup` | Créer un nouvel admin (si déjà authentifié) | `http://localhost:3001/api/admins/signup` |

#### Étudiants

| Méthode | Endpoint | Description | URL complète |
|---------|----------|-------------|--------------|
| GET | `/api/students` | Liste tous les étudiants | `http://localhost:3001/api/students` |
| POST | `/api/students/add` | Ajoute un étudiant | `http://localhost:3001/api/students/add` |
| GET | `/api/students/:id` | Récupère un étudiant par ID | `http://localhost:3001/api/students/123` |
| PUT | `/api/students/:id` | Met à jour un étudiant | `http://localhost:3001/api/students/123` |
| DELETE | `/api/students/:id` | Supprime un étudiant | `http://localhost:3001/api/students/123` |

---

## Instructions de test

### Test 1 : Vérifier que l'API fonctionne

**Objectif** : Vérifier que le serveur répond.

```bash
curl http://localhost:3001/
```

**Résultat attendu** :
```json
{
  "message": "Bienvenue sur l'API de gestion des admins et étudiants (JWT + MySQL via Sequelize)!"
}
```
**Code HTTP** : `200 OK`

---

### Test 2 : Créer le premier administrateur

**Objectif** : Créer un compte admin sans authentification.

```bash
curl -X POST http://localhost:3001/api/admins/signup \
  -H "Content-Type: application/json" \
  -d '{"nom": "Super Admin", "email": "admin@school.com", "pass": "password123"}'
```

**Résultat attendu** :
```json
{
  "message": "Admin créé avec succès",
  "adminId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```
**Code HTTP** : `201 Created`

---

### Test 3 : Tentative de création avec email dupliqué

**Objectif** : Vérifier la protection contre les doublons.

```bash
curl -X POST http://localhost:3001/api/admins/signup \
  -H "Content-Type: application/json" \
  -d '{"nom": "Autre Admin", "email": "admin@school.com", "pass": "password123"}'
```

**Résultat attendu** :
```json
{
  "error": "Cet email est déjà utilisé."
}
```
**Code HTTP** : `400 Bad Request`

---

### Test 4 : Connexion avec identifiants valides

**Objectif** : Se connecter et recevoir un cookie JWT.

```bash
curl -X POST http://localhost:3001/api/admins/signin \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@school.com", "pass": "password123"}' \
  -c cookies.txt -v
```

**Résultat attendu** :
```json
{
  "message": "Connexion réussie !",
  "admin": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "nom": "Super Admin",
    "email": "admin@school.com",
    "role": "admin"
  }
}
```
**Code HTTP** : `200 OK`

**Vérification** : Un cookie `token` est présent dans la réponse.

---

### Test 5 : Connexion avec mot de passe invalide

**Objectif** : Vérifier la sécurité du login.

```bash
curl -X POST http://localhost:3001/api/admins/signin \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@school.com", "pass": "wrongpassword"}'
```

**Résultat attendu** :
```json
{
  "error": "Mot de passe invalide"
}
```
**Code HTTP** : `401 Unauthorized`

---

### Test 6 : Créer un étudiant (authentifié)

**Objectif** : Ajouter un étudiant avec authentification JWT.

```bash
curl -X POST http://localhost:3001/api/students/add \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"nom": "Dupont", "prenom": "Jean", "email": "jean.dupont@example.com", "annee": 2024}'
```

**Résultat attendu** :
```json
{
  "message": "Étudiant créé avec succès",
  "id": "b2c3d4e5-f6a7-8901-bcde-f23456789012"
}
```
**Code HTTP** : `201 Created`

---

### Test 7 : Liste des étudiants

**Objectif** : Récupérer tous les étudiants.

```bash
curl http://localhost:3001/api/students \
  -b cookies.txt
```

**Résultat attendu** :
```json
[
  {
    "id": "b2c3d4e5-f6a7-8901-bcde-f23456789012",
    "nom": "Dupont",
    "prenom": "Jean",
    "email": "jean.dupont@example.com",
    "annee": 2024
  }
]
```
**Code HTTP** : `200 OK`

---

### Test 8 : Accès sans authentification

**Objectif** : Vérifier que les routes protégées sont inaccessibles.

```bash
curl http://localhost:3001/api/students
```

**Résultat attendu** :
```json
{
  "message": "Non autorisé : Token JWT manquant"
}
```
**Code HTTP** : `401 Unauthorized`

---

### Test 9 : Mettre à jour un étudiant

**Objectif** : Modifier les données d'un étudiant.

```bash
curl -X PUT http://localhost:3001/api/students/b2c3d4e5-f6a7-8901-bcde-f23456789012 \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"annee": 2025}'
```

**Résultat attendu** :
```json
{
  "message": "Étudiant mis à jour avec succès"
}
```
**Code HTTP** : `200 OK`

---

### Test 10 : Supprimer un étudiant

**Objectif** : Supprimer un étudiant.

```bash
curl -X DELETE http://localhost:3001/api/students/b2c3d4e5-f6a7-8901-bcde-f23456789012 \
  -b cookies.txt
```

**Résultat attendu** :
```json
{
  "message": "Étudiant supprimé avec succès"
}
```
**Code HTTP** : `200 OK`

---

### Test 11 : Déconnexion

**Objectif** : Se déconnecter et supprimer le cookie.

```bash
curl -X POST http://localhost:3001/api/admins/logout \
  -b cookies.txt -c cookies.txt
```

**Résultat attendu** :
```json
{
  "message": "Déconnexion réussie. Cookie supprimé."
}
```
**Code HTTP** : `200 OK`

---

## Tests avec cURL

### Séquence complète de test

```bash
# 1. Vérifier l'API
curl http://localhost:3001/

# 2. Créer le premier admin
curl -X POST http://localhost:3001/api/admins/signup \
  -H "Content-Type: application/json" \
  -d '{"nom": "Admin Test", "email": "test@example.com", "pass": "password123"}'

# 3. Se connecter et sauvegarder le cookie
curl -X POST http://localhost:3001/api/admins/signin \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "pass": "password123"}' \
  -c cookies.txt

# 4. Créer un étudiant
curl -X POST http://localhost:3001/api/students/add \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"nom": "Martin", "prenom": "Sophie", "email": "sophie.martin@example.com", "annee": 2024}'

# 5. Liste des étudiants
curl http://localhost:3001/api/students -b cookies.txt

# 6. Se déconnecter
curl -X POST http://localhost:3001/api/admins/logout \
  -b cookies.txt -c cookies.txt
```

---

## Structure du projet

```
express-mysql-sequelize-jwt-api/
├── app.js                 # Point d'entrée Express
├── config/
│   └── database.js        # Configuration Sequelize
├── controllers/
│   ├── adminController.js # Logique métier admin
│   └── studentController.js # Logique métier étudiants
├── middleware/
│   └── jwt.js             # Middleware d'authentification JWT
├── models/
│   ├── adminModel.js      # Modèle Sequelize Admin
│   └── studentModel.js    # Modèle Sequelize Student
├── routes/
│   ├── adminRoutes.js     # Routes admin
│   └── studentRoutes.js   # Routes étudiants
├── schemas/
│   ├── adminSchema.js     # Schéma Sequelize Admin
│   └── studentSchema.js   # Schéma Sequelize Student
├── .env                   # Variables d'environnement (non versionné)
├── .gitignore             # Fichiers ignorés par Git
├── package.json           # Dépendances
└── README.md              # Documentation
```

---

## Technologies utilisées

| Technologie | Version | Usage |
|-------------|---------|-------|
| Express.js | ^5.1.0 | Framework web |
| Sequelize | ^6.37.7 | ORM MySQL |
| MySQL2 | ^3.11.5 | Driver MySQL |
| jsonwebtoken | ^9.0.2 | Authentification JWT |
| bcrypt | ^6.0.0 | Hash des mots de passe |
| cookie-parser | ^1.4.7 | Gestion des cookies |
| cors | ^2.8.5 | Cross-Origin Resource Sharing |
| zod | ^4.1.12 | Validation des données |
| moment | ^2.30.1 | Manipulation des dates |
| dotenv | ^17.1.0 | Variables d'environnement |

---

## Notes de sécurité

### 1. JWT (JSON Web Tokens)

- Les tokens sont signés avec une clé secrète (`JWT_SECRET`)
- Durée de validité configurable (défaut : 24h)
- Stockés dans des cookies HttpOnly (inaccessibles via JavaScript)

### 2. Cookies HttpOnly

```javascript
res.cookie('token', token, {
  httpOnly: true,        // Non accessible par JavaScript
  secure: true,          // HTTPS uniquement en production
  sameSite: 'lax'        // Protection CSRF
})
```

### 3. bcrypt

- Les mots de passe sont hashés avec bcrypt (10 rounds)
- Hash automatique via hooks Sequelize (`beforeCreate`, `beforeUpdate`)

### 4. Validation Zod

- Schémas de validation stricts pour les entrées utilisateur
- Protection contre les injections et données malformées

### 5. En production

- Utilisez HTTPS obligatoirement
- Définissez `NODE_ENV=production`
- Utilisez des variables d'environnement sécurisées
- Changez régulièrement le `JWT_SECRET`
- Limitez le nombre de requêtes (rate limiting)

---

## Dépannage

### Problème : "Cannot connect to MySQL"

**Solution** :
```bash
# Vérifier que MySQL est démarré
docker ps

# Vérifier les variables d'environnement
cat .env

# Tester la connexion MySQL
mysql -u root -p -e "SHOW DATABASES;"
```

### Problème : "JWT_SECRET is not defined"

**Solution** : Vérifiez que le fichier `.env` existe et contient :
```env
JWT_SECRET=votre_cle_secrete_longue_et_aleatoire
```

### Problème : "Non autorisé : Token JWT manquant"

**Solution** :
- Vérifiez que vous envoyez le cookie avec `-b cookies.txt` (cURL)
- Vérifiez que le cookie n'a pas expiré
- Reconnectez-vous pour générer un nouveau token

### Problème : "Cet email est déjà utilisé"

**Solution** : Utilisez un email unique ou supprimez l'admin existant :
```bash
curl -X DELETE http://localhost:3001/api/admins/<id> -b cookies.txt
```

### Problème : Port déjà utilisé

**Solution** : Changez le port dans `.env` :
```env
PORT=3002
```

---

## Licence

ISC

---

## Auteur

Développé pour la gestion d'école avec Express, Sequelize et JWT.
