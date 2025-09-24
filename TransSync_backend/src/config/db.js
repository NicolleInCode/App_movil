const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'vIOLETTA_16066',
  database: process.env.DB_DATABASE || 'transync',
  port: process.env.DB_PORT || 3306,
  connectionLimit: process.env.DB_CONNECTION_LIMIT || 10,
  acquireTimeout: process.env.DB_ACQUIRE_TIMEOUT || 60000,
  timeout: process.env.DB_CONNECTION_TIMEOUT || 60000,
  reconnect: true,
});

// Test de conexión
pool.getConnection()
  .then(connection => {
    console.log('✅ Conexión a MySQL exitosa');
    connection.release();
  })
  .catch(err => {
    console.error('❌ Error conectando a MySQL:', err.message);
  });

module.exports = pool;