// Rutas WebSocket básicas para compatibilidad
const setupWebSocketRoutes = (io) => {
  if (!io) {
    console.log('WebSocket IO no disponible, omitiendo configuración de rutas WebSocket');
    return;
  }

  // Configuración básica de WebSocket
  io.on('connection', (socket) => {
    console.log('Cliente conectado a WebSocket:', socket.id);

    socket.on('disconnect', () => {
      console.log('Cliente desconectado:', socket.id);
    });
  });
};

module.exports = setupWebSocketRoutes;