const { Router } = require('express');
const authService = require('../services/authService');
const { authenticate } = require('../middlewares/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER:UserController');
const router = Router();

// POST /users/register — cadastro de usuário
router.post(
  '/users/register',
  asyncHandler(async (req, res) => {
    logger.debug('POST /users/register', { requestId: req.requestId });
    const { name, email, password } = req.body || {};
    const user = await authService.register({ name, email, password });
    res.status(201).json(user);
  })
);

// POST /users/login — login, devolve token JWT
router.post(
  '/users/login',
  asyncHandler(async (req, res) => {
    logger.debug('POST /users/login', { requestId: req.requestId });
    const { email, password } = req.body || {};
    const result = await authService.login({ email, password });
    res.status(200).json(result);
  })
);

// GET /users/me — dados do usuário autenticado
router.get('/users/me', authenticate, (req, res) => {
  logger.debug('GET /users/me', { requestId: req.requestId, userId: req.user.id });
  res.status(200).json(req.user);
});

module.exports = router;
