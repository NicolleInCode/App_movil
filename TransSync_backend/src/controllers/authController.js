const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email y contraseña son requeridos' });
    }

    // Buscar usuario por email
    const [users] = await pool.query(
      'SELECT idUsuario, email, nomUsuario, apeUsuario, numDocUsuario, telUsuario, passwordHash, idRol, idEmpresa, estActivo FROM Usuarios WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: 'Credenciales incorrectas' });
    }

    const user = users[0];

    // Verificar si el usuario está activo
    if (!user.estActivo) {
      return res.status(401).json({ message: 'Usuario inactivo' });
    }

    // Verificar contraseña
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Credenciales incorrectas' });
    }

    // Generar token JWT
    const token = jwt.sign(
      {
        idUsuario: user.idUsuario,
        email: user.email,
        idRol: user.idRol,
        idEmpresa: user.idEmpresa
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Remover passwordHash de la respuesta
    const { passwordHash, ...userWithoutPassword } = user;

    res.json({
      message: 'Login exitoso',
      token,
      user: userWithoutPassword
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const register = async (req, res) => {
  try {
    const {
      email,
      nomUsuario,
      apeUsuario,
      numDocUsuario,
      telUsuario,
      password,
      rol,
      tipLicConductor,
      fecVenLicConductor
    } = req.body;

    // Validaciones básicas
    if (!email || !nomUsuario || !apeUsuario || !numDocUsuario || !telUsuario || !password || !rol) {
      return res.status(400).json({ message: 'Todos los campos son requeridos' });
    }

    // Validar rol
    if (!['SUPERADMIN', 'CONDUCTOR'].includes(rol)) {
      return res.status(400).json({ message: 'Rol inválido. Solo se permiten SUPERADMIN o CONDUCTOR' });
    }

    // Validar campos específicos para conductor
    if (rol === 'CONDUCTOR' && (!tipLicConductor || !fecVenLicConductor)) {
      return res.status(400).json({ message: 'Para conductores, tipo de licencia y fecha de vencimiento son requeridos' });
    }

    // Verificar si el email ya existe
    const [existingUsers] = await pool.query(
      'SELECT idUsuario FROM Usuarios WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'El email ya está registrado' });
    }

    // Verificar si el documento ya existe
    const [existingDocs] = await pool.query(
      'SELECT idUsuario FROM Usuarios WHERE numDocUsuario = ?',
      [numDocUsuario]
    );

    if (existingDocs.length > 0) {
      return res.status(400).json({ message: 'El número de documento ya está registrado' });
    }

    // Hashear contraseña
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Obtener ID de rol
    const [roles] = await pool.query(
      'SELECT idRol FROM Roles WHERE nomRol = ?',
      [rol]
    );

    if (roles.length === 0) {
      return res.status(400).json({ message: 'Rol no encontrado' });
    }

    const idRol = roles[0].idRol;

    // Obtener empresa por defecto (la primera)
    const [empresas] = await pool.query(
      'SELECT idEmpresa FROM Empresas LIMIT 1'
    );

    if (empresas.length === 0) {
      return res.status(400).json({ message: 'No hay empresas configuradas' });
    }

    const idEmpresa = empresas[0].idEmpresa;

    // Insertar usuario
    const [result] = await pool.query(
      'INSERT INTO Usuarios (email, nomUsuario, apeUsuario, numDocUsuario, telUsuario, passwordHash, idRol, idEmpresa, estActivo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [email, nomUsuario, apeUsuario, numDocUsuario, telUsuario, hashedPassword, idRol, idEmpresa, true]
    );

    const userId = result.insertId;

    // Si es conductor, insertar en tabla Conductores
    if (rol === 'CONDUCTOR') {
      await pool.query(
        'INSERT INTO Conductores (idUsuario, tipLicConductor, fecVenLicConductor, idEmpresa) VALUES (?, ?, ?, ?)',
        [userId, tipLicConductor, fecVenLicConductor, idEmpresa]
      );
    }

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      userId
    });

  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const verifyToken = async (req, res) => {
  // El middleware authenticateToken ya verificó el token
  res.json({
    message: 'Token válido',
    user: req.user
  });
};

const getProfile = async (req, res) => {
  try {
    res.json({
      message: 'Perfil obtenido exitosamente',
      user: req.user
    });
  } catch (error) {
    console.error('Error obteniendo perfil:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = {
  login,
  register,
  verifyToken,
  getProfile
};