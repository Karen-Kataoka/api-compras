const authService = require('../services/authService');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MIDDLEWARE:Auth');

/** Exige o header "Authorization: Bearer <token>" e popula req.user. */
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    logger.warn('Requisição sem token Bearer', { method: req.method, path: req.originalUrl });
    return next(new AppError('Token de autenticação não informado', 401));
  }

  try {
    req.user = authService.verifyToken(token);
    logger.debug('Requisição autenticada', { userId: req.user.id, path: req.originalUrl });
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { authenticate };
