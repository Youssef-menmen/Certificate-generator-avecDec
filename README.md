# 🎓 Certificate Generator App

Application React.js pour générer automatiquement des certificats PDF personnalisés depuis un fichier CSV.

---

## 📦 Technologies utilisées

| Bibliothèque | Rôle |
|---|---|
| **React 18** | Framework UI |
| **jsPDF** | Génération de fichiers PDF |
| **PapaParse** | Lecture et parsing de fichiers CSV |
| **JSZip** | Création d'archives .zip pour le téléchargement batch |

---

## 🚀 Installation et démarrage

### 1. Prérequis
- Node.js ≥ 16 installé ([télécharger ici](https://nodejs.org))
- npm (inclus avec Node.js)

### 2. Installer les dépendances

```bash
cd certificate-generator
npm install
```

### 3. Lancer l'application

```bash
npm start
```

L'application s'ouvre automatiquement sur **http://localhost:3000**

---

## 🧪 Tester avec le CSV exemple

Un fichier `exemple_etudiants.csv` est fourni à la racine du projet.

Il contient 10 étudiants fictifs avec les colonnes :
- `nom`
- `prenom`
- `email`

**Étapes de test :**
1. Lancez l'app (`npm start`)
2. À l'étape 1, uploadez `exemple_etudiants.csv`
3. À l'étape 2, uploadez une image PNG/JPG comme template (optionnel)
4. Naviguez dans l'aperçu à l'étape 3
5. Cliquez **"Générer tous les certificats"** → téléchargement d'un `.zip`

---

## 📁 Structure du projet

```
certificate-generator/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── UploadCSV.jsx        ← Upload et parsing du CSV
│   │   ├── UploadCSV.css
│   │   ├── CertificatePreview.jsx ← Aperçu canvas du certificat
│   │   ├── CertificatePreview.css
│   │   ├── GenerateButton.jsx   ← Bouton génération batch + ZIP
│   │   ├── GenerateButton.css
│   │   ├── StatusMessage.jsx    ← Messages succès/erreur
│   │   └── StatusMessage.css
│   ├── utils/
│   │   └── pdfGenerator.js      ← Logique jsPDF + JSZip
│   ├── App.js                   ← Composant principal
│   ├── App.css
│   ├── index.js
│   └── index.css
├── exemple_etudiants.csv        ← CSV de test
├── package.json
└── README.md
```

---

## 📋 Format CSV accepté

Le fichier CSV doit contenir les colonnes suivantes :

```csv
nom,prenom,email
Dupont,Marie,marie@example.com
Martin,Jean,jean@example.com
```

- `nom` (**obligatoire**) — Nom de famille
- `prenom` (**obligatoire**) — Prénom
- `email` (*optionnel*) — Adresse email

> Les noms de colonnes sont insensibles à la casse et aux accents.

---

## 🎨 Template de certificat

- Format : **PNG** ou **JPG**
- Recommandé : résolution **1123×794 px** (A4 paysage à 96 dpi)
- Le nom + prénom sera centré automatiquement sur le certificat

Si aucun template n'est fourni, un certificat avec fond ivoire et bordure dorée est généré automatiquement.

---

## 📥 Résultats générés

- **Individuel** : `Prenom_Nom.pdf` (téléchargement direct)
- **Batch** : `certificats.zip` contenant tous les PDFs

---

## 🔧 Build production

```bash
npm run build
```

Les fichiers optimisés seront dans le dossier `/build`.
