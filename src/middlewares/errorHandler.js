const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MIDDLEWARE:ErrorHandler');

function notFoundHandler(req, res, next) {
  next(new AppError(`Rota não encontrada: ${req.method} ${req.originalUrl}`, 404));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // JSON malformado no corpo da requisição.
  if (err.type === 'entity.parse.failed') {
    logger.warn('Corpo JSON inválido', { requestId: req.requestId });
    return res.status(400).json({ error: 'Corpo da requisição não é um JSON válido' });
  }

  if (err instanceof AppError) {
    logger.warn('Erro de negócio', {
      requestId: req.requestId,
      status: err.statusCode,
      message: err.message,
      details: err.details,
    });
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  logger.error('Erro inesperado', { requestId: req.requestId, error: err });
  return res.status(500).json({ error: 'Erro interno do servidor', requestId: req.requestId });
}

module.exports = { notFoundHandler, errorHandler };
