const { Server } = require('socket.io');

class RealTimeService {
  constructor(server) {
    this.io = new Server(server, {
      cors: {
        origin: ["http://localhost:3000", "http://localhost:8081", "http://10.0.2.2:8081", "exp://192.168.1.100:19000"],
        methods: ["GET", "POST"],
        credentials: true
      }
    });

    this.connections = new Map(); // idUsuario -> socket
    this.setupSocketHandlers();
  }

  setupSocketHandlers() {
    this.io.on('connection', (socket) => {
      console.log('Usuario conectado:', socket.id);

      // Autenticar usuario
      socket.on('authenticate', (data) => {
        const { token } = data;
        // Aquí iría la verificación del token JWT
        // Por simplicidad, asumimos que el token es válido
        const userId = data.userId || 'anonymous';
        this.connections.set(userId, socket);
        socket.userId = userId;

        console.log(`Usuario ${userId} autenticado`);
      });

      // Recibir ubicación del conductor
      socket.on('location_update', (data) => {
        const { latitude, longitude, userId } = data;
        console.log(`Ubicación recibida de ${userId}: ${latitude}, ${longitude}`);

        // Reenviar a todos los clientes conectados (administradores)
        socket.broadcast.emit('driver_location', {
          userId,
          latitude,
          longitude,
          timestamp: new Date()
        });
      });

      socket.on('disconnect', () => {
        if (socket.userId) {
          this.connections.delete(socket.userId);
          console.log(`Usuario ${socket.userId} desconectado`);
        }
      });
    });
  }

  getConnectionStats() {
    const connectionsByEmpresa = {};
    const connectionsByRol = {};

    for (const [userId, socket] of this.connections) {
      // Aquí iría lógica para agrupar por empresa y rol
      // Por simplicidad, retornamos datos básicos
    }

    return {
      totalConnections: this.connections.size,
      connectionsByEmpresa,
      connectionsByRol,
      uptime: process.uptime()
    };
  }

  getClientCount() {
    return this.connections.size;
  }
}

module.exports = RealTimeService;