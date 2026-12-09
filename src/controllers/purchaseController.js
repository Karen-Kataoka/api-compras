const { Router } = require('express');
const purchaseService = require('../services/purchaseService');
const { authenticate } = require('../middlewares/authMiddleware');
const parseId = require('../utils/parseId');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER:PurchaseController');
const router = Router();

// POST /purchases — realiza uma compra para o usuário autenticado
router.post('/purchases', authenticate, (req, res) => {
  logger.debug('POST /purchases', { requestId: req.requestId, userId: req.user.id });
  const { items, paymentMethod } = req.body || {};
  const purchase = purchaseService.createPurchase(req.user.id, { items, paymentMethod });
  res.status(201).json(purchase);
});

// GET /purchases — lista as compras do usuário autenticado
router.get('/purchases', authenticate, (req, res) => {
  logger.debug('GET /purchases', { requestId: req.requestId, userId: req.user.id });
  res.status(200).json(purchaseService.listUserPurchases(req.user.id));
});

// GET /purchases/:id — detalhe de uma compra do usuário autenticado
router.get('/purchases/:id', authenticate, (req, res) => {
  logger.debug('GET /purchases/:id', { requestId: req.requestId, userId: req.user.id, params: req.params });
  const id = parseId(req.params.id);
  res.status(200).json(purchaseService.getUserPurchaseById(req.user.id, id));
});

module.exports = router;
