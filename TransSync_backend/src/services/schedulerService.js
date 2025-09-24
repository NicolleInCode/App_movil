// Servicio básico de programador para compatibilidad
class SchedulerService {
  constructor() {
    this.jobs = [];
  }

  // Método básico para compatibilidad
  schedule(jobName, cronExpression, callback) {
    console.log(`Job scheduled: ${jobName} with cron: ${cronExpression}`);
    // Aquí iría la lógica real de scheduling
  }
}

module.exports = new SchedulerService();