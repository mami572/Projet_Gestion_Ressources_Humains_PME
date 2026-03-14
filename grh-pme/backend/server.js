// backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const os = require('os');
const path = require('path');

const app = express();

// ─── Middlewares ──────────────────────────────────────────
app.use(cors({
  origin: function (origin, callback) {
    const allowed = [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      process.env.FRONTEND_URL,
    ].filter(Boolean);
    if (
      !origin ||
      allowed.includes(origin) ||
      /^http:\/\/192\.168\./.test(origin) ||
      /^http:\/\/10\./.test(origin) ||
      /^http:\/\/172\.(1[6-9]|2\d|3[01])\./.test(origin)
    ) {
      callback(null, true);
    } else {
      callback(new Error('CORS bloqué : ' + origin));
    }
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Routes API ───────────────────────────────────────────
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/employes',     require('./routes/employes'));
app.use('/api/departements', require('./routes/departements'));
app.use('/api/grades',       require('./routes/grades'));
app.use('/api/conges',       require('./routes/conges'));
app.use('/api/paie',         require('./routes/paie'));

// ─── Health check ─────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'GRH PME API opérationnelle', timestamp: new Date() });
});

// ─── Frontend React ✅ (AVANT le 404) ─────────────────────
app.use(express.static(path.join(__dirname, '../frontend/build')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
});

// ─── Error handler ────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Erreur serveur interne.', error: err.message });
});

// ─── IP locale ────────────────────────────────────────────
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (let iface of Object.values(interfaces)) {
    for (let alias of iface) {
      if (alias.family === 'IPv4' && !alias.internal) return alias.address;
    }
  }
  return 'localhost';
}

// ─── Démarrage ────────────────────────────────────────────
const PORT    = process.env.PORT || 5000;
const HOST    = process.env.HOST || '0.0.0.0';
const localIP = getLocalIP();

app.listen(PORT, HOST, () => {
  console.log('\n╔══════════════════════════════════════════════════╗');
  console.log('║          🚀  GRH PME — Serveur démarré           ║');
  console.log('╠══════════════════════════════════════════════════╣');
  console.log(`║  📍 Local   : http://localhost:${PORT}              ║`);
  console.log(`║  🌐 Réseau  : http://${localIP}:${PORT}          ║`);
  console.log(`║  🔗 Health  : http://${localIP}:${PORT}/api/health  ║`);
  console.log('╚══════════════════════════════════════════════════╝\n');
  console.log(`  📱 Téléphone/tablette : http://${localIP}:${PORT}\n`);
});

module.exports = app;

