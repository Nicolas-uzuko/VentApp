# 🛒 VentesApp — Gestion des Ventes

Application web full-stack de gestion des ventes avec dashboard analytique.

---

## 🔧 Stack Technique

| Couche | Technologies |
|--------|-------------|
| **Frontend** | Next.js 15, TypeScript, Tailwind CSS, Recharts, React Hook Form, Axios |
| **Backend** | Node.js, Express.js, bcryptjs, jsonwebtoken, pg |
| **Base de données** | PostgreSQL |

---

## 🚀 Démarrage Rapide

### 1️⃣ Base de données PostgreSQL

```bash
# Créer la base de données
psql -U postgres -c "CREATE DATABASE ventes_db;"

# Exécuter le script SQL
psql -U postgres -d ventes_db -f back/database.sql
```

### 2️⃣ Backend (`back/`)

```bash
cd back

# Configurer l'environnement
# Copier .env.example vers .env et remplir les valeurs
copy .env.example .env

# Créer l'admin (si besoin)
node scripts/create-admin.js

# Démarrer le serveur
npm run dev        # mode développement (nodemon)
npm start          # mode production
```

Le serveur démarre sur **http://localhost:5000**

### 3️⃣ Frontend (`front/`)

```bash
cd front

# Le fichier .env.local est déjà configuré
# NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Démarrer l'application
npm run dev
```

L'application est disponible sur **http://localhost:3000**

---

## 🔑 Identifiants de Connexion

| Champ | Valeur |
|-------|--------|
| Email | `admin@ventes.com` |
| Mot de passe | `admin123` |

---

## 📡 Routes API

### Authentification
| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/api/login` | Connexion utilisateur |

### Ventes (requiert Bearer token)
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/ventes` | Liste toutes les ventes |
| GET | `/api/ventes/bilan` | Statistiques globales |
| POST | `/api/ventes` | Créer une vente |
| PUT | `/api/ventes/:id` | Modifier une vente |
| DELETE | `/api/ventes/:id` | Supprimer une vente |

---

## 📁 Structure des Fichiers

```
mon-projet/
├── back/
│   ├── server.js               ← Point d'entrée Express
│   ├── db.js                   ← Connexion PostgreSQL
│   ├── .env                    ← Variables d'environnement
│   ├── database.sql            ← Script SQL (tables + données démo)
│   ├── controllers/
│   │   ├── authController.js   ← Login avec bcrypt + JWT
│   │   └── venteController.js  ← CRUD ventes + bilan
│   ├── middleware/
│   │   └── verifyToken.js      ← Protection JWT
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── venteRoutes.js
│   └── scripts/
│       └── create-admin.js     ← Créer l'admin manuellement
│
└── front/
    ├── app/
    │   ├── layout.tsx           ← Layout racine + ToastProvider
    │   ├── page.tsx             ← Redirection auto
    │   ├── globals.css          ← Design system dark premium
    │   ├── login/page.tsx       ← Page de connexion
    │   └── dashboard/
    │       ├── layout.tsx       ← Sidebar + Navbar + Guard auth
    │       ├── add-sale/page.tsx
    │       ├── sales-list/page.tsx
    │       └── analytics/page.tsx
    ├── components/
    │   ├── sidebar.tsx
    │   ├── navbar.tsx
    │   ├── sale-form.tsx        ← Formulaire + calcul auto
    │   ├── sales-table.tsx      ← Table + modals edit/delete
    │   ├── charts.tsx           ← BarChart + PieChart Recharts
    │   └── toast-provider.tsx   ← Notifications toast
    └── lib/
        ├── api.ts               ← Axios + intercepteurs JWT
        ├── auth.ts              ← Gestion token
        └── utils.ts             ← Helpers
```

---

## ⚙️ Variables d'Environnement

### Backend (`back/.env`)
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe
DB_NAME=ventes_db
JWT_SECRET=votre_secret_jwt_tres_securise
```

### Frontend (`front/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```
