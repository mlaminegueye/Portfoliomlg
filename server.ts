import admin from 'firebase-admin';

// Initialisation de Firebase avec la variable d'environnement définie sur Render
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();
const CONTENT_DOC = db.collection('portfolio').doc('content');

import cors from 'cors';
import express from 'express';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { defaultSiteContent } from './src/data/defaultContent.js';

const app = express();
const PORT = 3000;

app.use(cors({
  origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : ['https://portfoliomlg.vercel.app', 'http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// Ensure data directory exists
const DATA_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const CONTENT_FILE = path.join(DATA_DIR, 'content.json');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');
const AUTH_FILE = path.join(DATA_DIR, 'auth.json');

// Initialize content file if missing
if (!fs.existsSync(CONTENT_FILE)) {
  fs.writeFileSync(CONTENT_FILE, JSON.stringify(defaultSiteContent, null, 2), 'utf-8');
}

// Initialize messages file if missing
if (!fs.existsSync(MESSAGES_FILE)) {
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify([], null, 2), 'utf-8');
}

// Initialize auth file if missing (Default password: admin)
if (!fs.existsSync(AUTH_FILE)) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync('admin', salt, 1000, 64, 'sha512').toString('hex');
  fs.writeFileSync(AUTH_FILE, JSON.stringify({ salt, hash, tokens: [] }, null, 2), 'utf-8');
}

// Helper functions for auth
function verifyPassword(password: string): boolean {
  try {
    const authData = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8'));
    const hash = crypto.pbkdf2Sync(password, authData.salt, 1000, 64, 'sha512').toString('hex');
    return hash === authData.hash;
  } catch (err) {
    return false;
  }
}

function createToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  try {
    const authData = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8'));
    authData.tokens = authData.tokens || [];
    authData.tokens.push(token);
    // Keep last 10 tokens max
    if (authData.tokens.length > 10) {
      authData.tokens = authData.tokens.slice(-10);
    }
    fs.writeFileSync(AUTH_FILE, JSON.stringify(authData, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving token', err);
  }
  return token;
}

function isValidToken(token: string | undefined): boolean {
  if (!token) return false;
  try {
    const authData = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8'));
    return Array.isArray(authData.tokens) && authData.tokens.includes(token);
  } catch (err) {
    return false;
  }
}

function authMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.replace('Bearer ', '');
  if (!token || !isValidToken(token)) {
    return res.status(401).json({ error: 'Accès non autorisé' });
  }
  next();
}

// --- PUBLIC API ROUTES ---


// Send Contact Message
app.post('/api/contact', (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Tous les champs sont requis' });
    }

    const messages = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf-8'));
    const newMessage = {
      id: Date.now().toString(),
      name,
      email,
      message,
      createdAt: new Date().toISOString(),
      read: false,
    };
    messages.unshift(newMessage);
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf-8');

    res.json({ success: true, message: 'Message enregistré avec succès' });
  } catch (err) {
    res.status(500).json({ error: "Erreur lors de l'enregistrement du message" });
  }
});

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (!password) {
    return res.status(400).json({ error: 'Mot de passe requis' });
  }

  if (verifyPassword(password)) {
    const token = createToken();
    return res.json({ success: true, token });
  } else {
    return res.status(401).json({ error: 'Mot de passe incorrect' });
  }
});

// Verify Admin Token
app.get('/api/admin/verify', (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.replace('Bearer ', '');
  if (isValidToken(token)) {
    res.json({ valid: true });
  } else {
    res.status(401).json({ valid: false });
  }
});

// GET : Récupérer les données depuis Firestore
app.get('/api/content', async (req, res) => {
  try {
    const doc = await CONTENT_DOC.get();
    if (!doc.exists) {
      return res.status(404).json({ error: 'Contenu non trouvé dans Firestore' });
    }
    res.json(doc.data());
  } catch (error) {
    console.error('Erreur de lecture Firestore:', error);
    res.status(500).json({ error: 'Erreur serveur lors de la récupération des données' });
  }
});

// Reset Site Content
app.post('/api/admin/reset-content', authMiddleware, (req, res) => {
  try {
    fs.writeFileSync(CONTENT_FILE, JSON.stringify(defaultSiteContent, null, 2), 'utf-8');
    res.json({ success: true, message: 'Contenu réinitialisé au modèle par défaut' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la réinitialisation' });
  }
});

// PUT : Sauvegarder les modifications dans Firestore
app.put('/api/content', async (req, res) => {
  try {
    const newContent = req.body;
    await CONTENT_DOC.set(newContent, { merge: true });
    res.json({ success: true, message: 'Contenu mis à jour sur Firestore' });
  } catch (error) {
    console.error('Erreur d\'écriture Firestore:', error);
    res.status(500).json({ error: 'Erreur serveur lors de la sauvegarde' });
  }
});

// Get Received Messages
app.get('/api/admin/messages', authMiddleware, (req, res) => {
  try {
    const messages = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf-8'));
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'Impossible de lire les messages' });
  }
});

// Delete Message
app.delete('/api/admin/messages/:id', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    let messages = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf-8'));
    messages = messages.filter((m: { id: string }) => m.id !== id);
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf-8');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la suppression du message' });
  }
});

// Change Password
app.post('/api/admin/change-password', authMiddleware, (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Veuillez remplir tous les champs' });
    }

    if (!verifyPassword(currentPassword)) {
      return res.status(400).json({ error: 'Mot de passe actuel incorrect' });
    }

    if (newPassword.length < 4) {
      return res.status(400).json({ error: 'Le nouveau mot de passe doit comporter au moins 4 caractères' });
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.pbkdf2Sync(newPassword, salt, 1000, 64, 'sha512').toString('hex');
    const token = crypto.randomBytes(32).toString('hex');

    fs.writeFileSync(AUTH_FILE, JSON.stringify({ salt, hash, tokens: [token] }, null, 2), 'utf-8');

    res.json({ success: true, token, message: 'Mot de passe modifié avec succès' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors du changement de mot de passe' });
  }
});

// --- VITE / EXPRESS INTEGRATION ---

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
