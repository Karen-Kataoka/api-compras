const { Router } = require('express');
const productService = require('../services/productService');
const parseId = require('../utils/parseId');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER:ProductController');
const router = Router();

// Consulta de produtos é pública: qualquer pessoa pode ver o catálogo.
// Comprar exige autenticação (ver purchaseController).

// GET /products — lista os produtos
router.get('/products', (req, res) => {
  logger.debug('GET /products', { requestId: req.requestId });
  res.status(200).json(productService.listProducts());
});

// GET /products/:id — detalhe de um produto
router.get('/products/:id', (req, res) => {
  logger.debug('GET /products/:id', { requestId: req.requestId, params: req.params });
  const id = parseId(req.params.id);
  res.status(200).json(productService.getProductById(id));
});

module.exports = router;
