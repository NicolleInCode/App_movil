class DashboardRealTimeService {
  constructor(realTimeService) {
    this.realTimeService = realTimeService;
  }

  // Métodos para dashboard en tiempo real
  emitToAll(event, data) {
    if (this.realTimeService && this.realTimeService.io) {
      this.realTimeService.io.emit(event, data);
    }
  }

  emitToUser(userId, event, data) {
    if (this.realTimeService && this.realTimeService.connections) {
      const socket = this.realTimeService.connections.get(userId);
      if (socket) {
        socket.emit(event, data);
      }
    }
  }
}

module.exports = DashboardRealTimeService;