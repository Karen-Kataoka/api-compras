const crypto = require('crypto');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MIDDLEWARE:RequestLogger');

/**
 * Registra início e fim de cada requisição, com um id de correlação
 * devolvido no header X-Request-Id para facilitar a investigação nos logs.
 */
function requestLogger(req, res, next) {
  const requestId = req.headers['x-request-id'] || crypto.randomUUID();
  const start = process.hrtime.bigint();

  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  logger.info('Requisição recebida', { requestId, method: req.method, path: req.originalUrl, ip: req.ip });

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    const meta = {
      requestId,
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs: Math.round(durationMs * 100) / 100,
      userId: req.user?.id,
    };
    if (res.statusCode >= 500) logger.error('Requisição finalizada com erro', meta);
    else if (res.statusCode >= 400) logger.warn('Requisição finalizada com falha do cliente', meta);
    else logger.info('Requisição finalizada', meta);
  });

  next();
}

module.exports = { requestLogger };
