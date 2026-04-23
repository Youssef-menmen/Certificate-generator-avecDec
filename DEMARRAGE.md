# 🚀 EMSI Certificate Generator — Guide de démarrage

## 📋 Prérequis
- Node.js v16+ installé (https://nodejs.org)
- Deux terminaux ouverts

## ⚙️ Installation (une seule fois)

### Terminal 1 — Installer les dépendances React
```bash
npm install
```

### Terminal 2 — Installer les dépendances Backend
```bash
cd backend
npm install
```

## 🟢 Lancement

### Terminal 1 — Backend (à lancer EN PREMIER)
```bash
node backend/server.js
```
✅ Vous devez voir : `Serveur démarré sur http://localhost:5000`

### Terminal 2 — Frontend React
```bash
npm start
```
✅ Le navigateur s'ouvre sur `http://localhost:3000`

## 🔐 Identifiants de connexion
- **Nom d'utilisateur** : `youssef.assid`
- **Mot de passe** : `Admin@EMSI2024`

## 🔑 Changer le mot de passe
1. Générer un nouveau hash :
```bash
cd backend
node -e "const b=require('bcryptjs'); console.log(b.hashSync('NOUVEAU_MDP', 12));"
```
2. Copier le hash dans `backend/.env` → `ADMIN_PASSWORD_HASH`
3. Redémarrer le backend
