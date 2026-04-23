# 🚀 Guide de Déploiement — EMSI Certificate Generator

## PHASE 1 — GitHub (5 minutes)

### 1.1 Créer un compte GitHub
→ https://github.com/signup

### 1.2 Créer un nouveau repository
1. Cliquer sur **"New repository"** (bouton vert)
2. Nom : `emsi-certificate-generator`
3. Visibilité : **Private** (important pour la sécurité !)
4. Cliquer **"Create repository"**

### 1.3 Pousser le code
Ouvrir un terminal dans le dossier du projet :
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/TON_USERNAME/emsi-certificate-generator.git
git push -u origin main
```

---

## PHASE 2 — Backend sur Render (10 minutes)

### 2.1 Créer un compte Render
→ https://render.com → "Get Started for Free"
→ Se connecter avec GitHub (plus simple)

### 2.2 Créer un Web Service
1. Dashboard → **"New +"** → **"Web Service"**
2. Connecter ton repository GitHub `emsi-certificate-generator`
3. Remplir les paramètres :

| Champ | Valeur |
|---|---|
| **Name** | emsi-certificate-generator |
| **Region** | Frankfurt (EU) |
| **Branch** | main |
| **Runtime** | Node |
| **Build Command** | `npm install && cd backend && npm install && cd .. && npm run build` |
| **Start Command** | `node backend/server.js` |
| **Plan** | Free |

### 2.3 Ajouter les variables d'environnement
Dans l'onglet **"Environment"** → **"Add Environment Variable"** :

| Key | Value |
|---|---|
| `NODE_ENV` | production |
| `PORT` | 5000 |
| `ADMIN1_USERNAME` | youssef.assid |
| `ADMIN1_NAME` | Youssef ASSID |
| `ADMIN1_PASSWORD_HASH` | (copier depuis backend/.env) |
| `ADMIN2_USERNAME` | admin2 |
| `ADMIN2_NAME` | Administrateur 2 |
| `ADMIN2_PASSWORD_HASH` | (copier depuis backend/.env) |
| `ADMIN3_USERNAME` | admin3 |
| `ADMIN3_NAME` | Administrateur 3 |
| `ADMIN3_PASSWORD_HASH` | (copier depuis backend/.env) |
| `JWT_SECRET` | (copier depuis backend/.env) |
| `JWT_EXPIRES_IN` | 8h |
| `FRONTEND_URL` | (l'URL Netlify — voir Phase 3) |

### 2.4 Déployer
→ Cliquer **"Create Web Service"**
→ Attendre 3-5 minutes
→ Noter l'URL : `https://emsi-certificate-generator.onrender.com`

---

## PHASE 3 — Frontend sur Netlify (5 minutes)

### 3.1 Créer un compte Netlify
→ https://netlify.com → "Sign up"
→ Se connecter avec GitHub

### 3.2 Nouveau site
1. Dashboard → **"Add new site"** → **"Import an existing project"**
2. Choisir **GitHub** → Sélectionner `emsi-certificate-generator`
3. Paramètres de build :

| Champ | Valeur |
|---|---|
| **Branch** | main |
| **Build command** | `npm run build` |
| **Publish directory** | `build` |

### 3.3 Variable d'environnement React
Dans **"Site settings"** → **"Environment variables"** → **"Add variable"** :

| Key | Value |
|---|---|
| `REACT_APP_API_URL` | `https://emsi-certificate-generator.onrender.com/api` |

### 3.4 Déployer
→ Cliquer **"Deploy site"**
→ Attendre 2-3 minutes
→ Ton URL : `https://nom-aleatoire.netlify.app`

### 3.5 Optionnel — Personnaliser l'URL
Dans **"Domain settings"** → **"Options"** → **"Edit site name"**
→ Changer en : `emsi-certificates.netlify.app`

---

## PHASE 4 — Relier les deux (2 minutes)

### 4.1 Mettre à jour FRONTEND_URL sur Render
1. Render Dashboard → ton service
2. **"Environment"** → Modifier `FRONTEND_URL`
3. Mettre l'URL Netlify : `https://emsi-certificates.netlify.app`
4. **"Save Changes"** → Render redémarre automatiquement

### 4.2 Mettre à jour REACT_APP_API_URL sur Netlify
Si l'URL Render a changé :
1. Netlify → Site settings → Environment variables
2. Modifier `REACT_APP_API_URL`
3. **"Deploys"** → **"Trigger deploy"** → **"Deploy site"**

---

## ✅ Résultat final

```
Tes utilisateurs accèdent à :
https://emsi-certificates.netlify.app

→ Page de login sécurisée
→ Entrent username + password
→ Backend Render vérifie (https://emsi-certificate-generator.onrender.com)
→ Token JWT généré
→ App certificate generator débloquée ✅
```

---

## ⚠️ Points importants

### Le backend "s'endort" (plan gratuit Render)
Après 15 minutes sans activité, le backend se met en veille.
Au prochain login, il faut ~30 secondes pour se réveiller.
**Solution** : Utiliser UptimeRobot (gratuit) pour le maintenir actif :
1. → https://uptimerobot.com
2. Ajouter un moniteur HTTP : `https://emsi-certificate-generator.onrender.com/api/health`
3. Intervalle : 14 minutes → le backend ne dort jamais !

### Mettre à jour le code
```bash
git add .
git commit -m "Description des changements"
git push
# → Render et Netlify redéploient automatiquement !
```

---

## 🔑 Identifiants par défaut
| Username | Mot de passe |
|---|---|
| youssef.assid | Admin1@EMSI2024 |
| admin2 | Admin2@EMSI2024 |
| admin3 | Admin3@EMSI2024 |

**Changer un mot de passe :**
```bash
cd backend
node -e "const b=require('bcryptjs'); console.log(b.hashSync('NOUVEAU_MDP',12));"
# Copier le hash dans Render → Environment variables → ADMIN1_PASSWORD_HASH
```
