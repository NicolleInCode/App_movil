const express = require('express');
const router = express.Router();

// Importar rutas
const authRoutes = require('./auth');

// Usar rutas
router.use('/auth', authRoutes);

// Ruta de prueba
router.get('/test', (req, res) => {
  res.json({ message: 'API funcionando correctamente' });
});

module.exports = router;