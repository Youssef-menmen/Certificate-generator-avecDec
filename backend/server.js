/**
 * server.js — EMSI Certificate Generator Backend
 * Production-ready : sert aussi le frontend React buildé
 */

require('dotenv').config();
const express = require('express');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const cors    = require('cors');
const path    = require('path');

const app  = express();
const PORT = process.env.PORT || 5000;

/* ── CORS : autorise Netlify + localhost ── */
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:3000',
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) callback(null, true);
    else callback(new Error('CORS non autorisé'));
  },
  credentials: true,
}));

app.use(express.json());

/* ── Admins depuis .env ── */
const ADMINS = [
  { username: process.env.ADMIN1_USERNAME, name: process.env.ADMIN1_NAME, hash: process.env.ADMIN1_PASSWORD_HASH, role: 'Administrateur' },
  { username: process.env.ADMIN2_USERNAME, name: process.env.ADMIN2_NAME, hash: process.env.ADMIN2_PASSWORD_HASH, role: 'Administrateur' },
  { username: process.env.ADMIN3_USERNAME, name: process.env.ADMIN3_NAME, hash: process.env.ADMIN3_PASSWORD_HASH, role: 'Administrateur' },
].filter(a => a.username && a.hash);

/* ══════════════════════════════════════════
   API ROUTES
══════════════════════════════════════════ */

/* POST /api/login */
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ message: 'Champs requis.' });

    const admin = ADMINS.find(a => a.username === username.trim());
    if (!admin) {
      await new Promise(r => setTimeout(r, 800));
      return res.status(401).json({ message: 'Identifiants incorrects.' });
    }

    const valid = await bcrypt.compare(password, admin.hash);
    if (!valid) {
      await new Promise(r => setTimeout(r, 800));
      return res.status(401).json({ message: 'Identifiants incorrects.' });
    }

    const token = jwt.sign(
      { username: admin.username, name: admin.name, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    console.log(`[${new Date().toLocaleString('fr-FR')}] ✅ Connexion : ${admin.name}`);
    return res.status(200).json({
      token,
      user: { username: admin.username, name: admin.name, role: admin.role },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Erreur serveur.' });
  }
});

/* POST /api/verify */
app.post('/api/verify', (req, res) => {
  try {
    const token = (req.headers['authorization'] || '').split(' ')[1];
    if (!token) return res.status(401).json({ valid: false });
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) return res.status(401).json({ valid: false, message: 'Token expiré.' });
      return res.status(200).json({ valid: true, user: { username: decoded.username, name: decoded.name, role: decoded.role } });
    });
  } catch { return res.status(500).json({ valid: false }); }
});

/* GET /api/health */
app.get('/api/health', (_, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

/* ══════════════════════════════════════════
   SERT LE FRONTEND REACT (build/)
   Utilisé en production sur Render
══════════════════════════════════════════ */
const buildPath = path.join(__dirname, '../build');
app.use(express.static(buildPath));
app.get('*', (req, res) => {
  res.sendFile(path.join(buildPath, 'index.html'));
});

/* ── Démarrage ── */
app.listen(PORT, () => {
  console.log('');
  console.log('═══════════════════════════════════════════════════');
  console.log('   EMSI Certificate Generator — API');
  console.log(`   ✅ Port : ${PORT}`);
  console.log(`   👥 ${ADMINS.length} admin(s) : ${ADMINS.map(a => a.username).join(', ')}`);
  console.log('═══════════════════════════════════════════════════');
});
