const { Router } = require('express');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER:RootController');
const router = Router();

// GET / — quem abre a raiz no navegador é levado à documentação
router.get('/', (req, res) => {
  logger.debug('GET / redirecionado para /api-docs', { requestId: req.requestId });
  res.redirect('/api-docs');
});

// GET /favicon.ico — o navegador pede automaticamente; a API não tem ícone
router.get('/favicon.ico', (req, res) => {
  res.status(204).end();
});

module.exports = router;
