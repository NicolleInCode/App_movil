const express = require('express');
const router = express.Router();
const { login, register, verifyToken, getProfile } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

// Rutas públicas
router.post('/login', login);
router.post('/register', register);

// Rutas protegidas
router.get('/verify', authenticateToken, verifyToken);
router.get('/profile', authenticateToken, getProfile);

module.exports = router;