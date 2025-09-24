class DashboardEventService {
  constructor() {
    this.events = [];
  }

  // Método básico para compatibilidad
  emit(event, data) {
    console.log(`Event emitted: ${event}`, data);
    this.events.push({ event, data, timestamp: new Date() });
  }
}

module.exports = {};