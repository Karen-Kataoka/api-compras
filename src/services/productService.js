const productRepository = require('../repositories/productRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('SERVICE:ProductService');

function listProducts() {
  const products = productRepository.findAll();
  logger.info('Produtos listados', { total: products.length });
  return products;
}

function getProductById(id) {
  const product = productRepository.findById(id);
  if (!product) {
    logger.warn('Produto não encontrado', { id });
    throw new AppError('Produto não encontrado', 404);
  }
  logger.info('Produto consultado', { id });
  return product;
}

module.exports = { listProducts, getProductById };
