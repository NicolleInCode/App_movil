const NodeCache = require('node-cache');

// Configuración del cache
const cache = new NodeCache({
  stdTTL: 300, // 5 minutos por defecto
  checkperiod: 60, // Verificar expiración cada 60 segundos
  maxKeys: 1000
});

class CacheService {
  constructor() {
    this.cache = cache;
  }

  // Métodos básicos de cache
  set(key, value, ttl) {
    return this.cache.set(key, value, ttl);
  }

  get(key) {
    return this.cache.get(key);
  }

  del(key) {
    return this.cache.del(key);
  }

  flushAll() {
    return this.cache.flushAll();
  }

  getStats() {
    return this.cache.getStats();
  }
}

module.exports = new CacheService();