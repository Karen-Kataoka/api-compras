const { db, nextId } = require('../database/inMemoryDb');
const Product = require('../models/Product');
const { createLogger } = require('../utils/logger');

const logger = createLogger('REPOSITORY:ProductRepository');

function create(data) {
  const product = new Product({ ...data, id: nextId('products') });
  db.products.push(product);
  logger.debug('Produto inserido', { id: product.id, name: product.name });
  return product;
}

function findAll() {
  logger.debug('Listagem de produtos', { total: db.products.length });
  return [...db.products];
}

function findById(id) {
  const product = db.products.find((p) => p.id === id) || null;
  logger.debug('Busca de produto por id', { id, found: Boolean(product) });
  return product;
}

function updateStock(id, newStock) {
  const product = db.products.find((p) => p.id === id);
  if (!product) return null;
  const previous = product.stock;
  product.stock = newStock;
  logger.debug('Estoque atualizado', { id, previous, current: newStock });
  return product;
}

module.exports = { create, findAll, findById, updateStock };
