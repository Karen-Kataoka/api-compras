const { db, nextId } = require('../database/inMemoryDb');
const Purchase = require('../models/Purchase');
const { createLogger } = require('../utils/logger');

const logger = createLogger('REPOSITORY:PurchaseRepository');

function create(data) {
  const purchase = new Purchase({ ...data, id: nextId('purchases') });
  db.purchases.push(purchase);
  logger.debug('Compra inserida', { id: purchase.id, userId: purchase.userId, total: purchase.total });
  return purchase;
}

function findByUserId(userId) {
  const purchases = db.purchases.filter((p) => p.userId === userId);
  logger.debug('Listagem de compras do usuário', { userId, total: purchases.length });
  return purchases;
}

function findById(id) {
  const purchase = db.purchases.find((p) => p.id === id) || null;
  logger.debug('Busca de compra por id', { id, found: Boolean(purchase) });
  return purchase;
}

module.exports = { create, findByUserId, findById };
