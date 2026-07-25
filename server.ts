import cors from 'cors';
import express from 'express';
import path from 'path';
import fs from 'fs';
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

// Get Site Content
app.get('/api/content', (req, res) => {
  try {
    const contentData = JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf-8'));
    res.json(contentData);
  } catch (err) {
    res.status(500).json({ error: 'Impossible de lire les données du site' });
  }
});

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

// --- PROTECTED ADMIN API ROUTES ---

// Update Site Content
app.put('/api/content', authMiddleware, (req, res) => {
  try {
    const updatedContent = req.body;
    fs.writeFileSync(CONTENT_FILE, JSON.stringify(updatedContent, null, 2), 'utf-8');
    res.json({ success: true, message: 'Contenu mis à jour avec succès' });
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la sauvegarde du contenu' });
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
