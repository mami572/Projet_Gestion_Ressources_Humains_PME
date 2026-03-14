# 🏢 GRH PME — Système de Gestion des Ressources Humaines

Application complète 3 couches : **React** (Frontend) + **Node.js/Express** (Backend) + **MySQL** (Base de données)

---

## 📁 Structure du projet

```
grh-pme/
├── frontend/              ← React (port 3000)
│   ├── public/
│   └── src/
│       ├── components/    ← Layout, composants réutilisables
│       ├── context/       ← AuthContext (JWT)
│       ├── pages/         ← Dashboard, Employés, Congés, Paie...
│       └── services/      ← api.js (appels Axios vers backend)
│
├── backend/               ← Node.js/Express (port 5000)
│   ├── config/            ← db.js (connexion MySQL)
│   ├── controllers/       ← logique métier
│   ├── middleware/        ← auth JWT, rôles
│   ├── routes/            ← endpoints API REST
│   └── server.js          ← point d'entrée
│
└── database/
    └── schema.sql         ← schéma + données de démo
```

---

## 🚀 Installation

### 1. Base de données MySQL

```bash
mysql -u root -p < database/schema.sql
```

### 2. Backend

```bash
cd backend
npm install

# Copier et configurer les variables d'environnement
cp .env.example .env
# → Éditez .env avec vos credentials MySQL et votre JWT_SECRET

npm run dev   # développement (nodemon)
# ou
npm start     # production
```

Le serveur démarre sur **http://localhost:5000**

### 3. Frontend

```bash
cd frontend
npm install
npm start
```

L'application démarre sur **http://localhost:3000**

---

## 🔌 API REST — Endpoints

| Méthode | Route | Description | Auth requis |
|---------|-------|-------------|-------------|
| POST | `/api/auth/login` | Connexion | Non |
| GET | `/api/auth/me` | Profil courant | Oui |
| GET | `/api/employes` | Liste employés | Oui |
| POST | `/api/employes` | Créer employé | Admin/RH |
| PUT | `/api/employes/:id` | Modifier employé | Admin/RH |
| DELETE | `/api/employes/:id` | Supprimer employé | Admin/RH |
| GET | `/api/departements` | Liste départements | Oui |
| POST | `/api/departements` | Créer département | Admin/RH |
| GET | `/api/conges` | Liste congés | Oui |
| POST | `/api/conges` | Demander un congé | Oui |
| PATCH | `/api/conges/:id/statut` | Approuver/Refuser | Admin/RH |
| GET | `/api/paie` | Liste fiches de paie | Oui |
| POST | `/api/paie/generer` | Générer bulletins en masse | Admin/RH |
| PATCH | `/api/paie/:id/payer` | Marquer comme payé | Admin/RH |

---

## 👤 Comptes de démonstration

| Email | Mot de passe | Rôle |
|-------|-------------|------|
| admin@grh-pme.com | password | Admin |
| marie.dupont@grh-pme.com | password | RH |
| jean.martin@grh-pme.com | password | Employé |

> ⚠️ Les mots de passe en base sont hashés avec bcrypt. Pour la démo, regénérez-les :
> ```js
> const bcrypt = require('bcryptjs');
> const hash = await bcrypt.hash('password', 10);
> ```

---

## 🧩 Technologies

| Couche | Technologie |
|--------|-------------|
| Frontend | React 18, React Router v6, Axios |
| Backend | Node.js, Express 4, JWT, bcryptjs |
| Base de données | MySQL 8, mysql2/promise |
| Styling | CSS-in-JS (inline styles) |

---

## 🔐 Sécurité

- Authentification par **JWT** (Bearer token)
- Mots de passe hashés avec **bcrypt** (salt rounds: 10)
- **Soft delete** pour les employés (jamais de suppression physique)
- Validation des rôles sur chaque route sensible
- CORS configuré pour le domaine frontend uniquement
