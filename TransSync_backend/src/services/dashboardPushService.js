class DashboardPushService {
  constructor(realTimeService) {
    this.realTimeService = realTimeService;
  }

  // Método básico para compatibilidad
  sendNotification(userId, notification) {
    if (this.realTimeService && this.realTimeService.io) {
      this.realTimeService.io.to(userId).emit('notification', notification);
    }
  }
}

module.exports = DashboardPushService;