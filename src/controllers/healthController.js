const { Router } = require('express');
const { db } = require('../database/inMemoryDb');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER:HealthController');
const router = Router();

// GET /health — indica se a API está de pé e saudável
router.get('/health', (req, res) => {
  const database = Array.isArray(db.users) && Array.isArray(db.products) && Array.isArray(db.purchases);
  const status = database ? 'ok' : 'degraded';
  const memory = process.memoryUsage();

  if (!database) logger.error('Health check: banco em memória indisponível');
  else logger.debug('Health check executado');

  res.status(database ? 200 : 503).json({
    status,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    checks: {
      database: database ? 'ok' : 'fail',
    },
    memory: {
      rssMB: Math.round((memory.rss / 1024 / 1024) * 100) / 100,
      heapUsedMB: Math.round((memory.heapUsed / 1024 / 1024) * 100) / 100,
    },
  });
});

module.exports = router;
