const express = require('express');
const cors = require('cors');
const app = express();
const allowed = (process.env.FRONTEND_URL || 'http://localhost:3000').split(',').map(s => s.trim()).filter(Boolean);
app.use(cors({ origin(origin, callback) { callback(null, !origin || allowed.includes(origin)); } }));
app.use(express.json({ limit: '100kb' }));
app.get('/', (_req, res) => res.json({ message: 'API Marketplace funcionando' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use((_req, res) => res.status(404).json({ success: false, message: 'Ruta no encontrada' }));
app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ success: false, message: 'Error interno del servidor' });
});
module.exports = app;
