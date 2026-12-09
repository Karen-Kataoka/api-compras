const Purchase = require('../models/Purchase');
const productRepository = require('../repositories/productRepository');
const purchaseRepository = require('../repositories/purchaseRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('SERVICE:PurchaseService');

/**
 * Realiza uma compra para o usuário autenticado.
 * Primeiro valida tudo (produtos existentes e estoque suficiente) e só então
 * baixa o estoque, para que uma compra inválida não altere nada.
 */
function createPurchase(userId, { items, paymentMethod }) {
  logger.info('Solicitação de compra recebida', { userId, items, paymentMethod });
  Purchase.validateRequest({ items, paymentMethod });

  const errors = [];
  const resolved = items.map(({ productId, quantity }) => {
    const product = productRepository.findById(productId);
    if (!product) {
      errors.push(`Produto ${productId} não encontrado`);
    } else if (!product.hasStock(quantity)) {
      errors.push(`Estoque insuficiente para "${product.name}" (disponível: ${product.stock}, solicitado: ${quantity})`);
    }
    return { product, quantity };
  });

  if (errors.length) {
    logger.warn('Compra recusada', { userId, errors });
    const notFound = errors.every((e) => e.includes('não encontrado'));
    throw new AppError('Não foi possível realizar a compra', notFound ? 404 : 422, errors);
  }

  const purchaseItems = resolved.map(({ product, quantity }) => {
    productRepository.updateStock(product.id, product.stock - quantity);
    return {
      productId: product.id,
      productName: product.name,
      unitPrice: product.price,
      quantity,
      subtotal: Math.round(product.price * quantity * 100) / 100,
    };
  });

  const purchase = purchaseRepository.create({
    userId,
    items: purchaseItems,
    total: Purchase.calculateTotal(purchaseItems),
    paymentMethod,
  });

  logger.info('Compra realizada com sucesso', { purchaseId: purchase.id, userId, total: purchase.total });
  return purchase;
}

function listUserPurchases(userId) {
  const purchases = purchaseRepository.findByUserId(userId);
  logger.info('Compras do usuário listadas', { userId, total: purchases.length });
  return purchases;
}

function getUserPurchaseById(userId, purchaseId) {
  const purchase = purchaseRepository.findById(purchaseId);
  // Compras de outros usuários respondem 404 para não revelar que existem.
  if (!purchase || purchase.userId !== userId) {
    logger.warn('Compra não encontrada para o usuário', { userId, purchaseId });
    throw new AppError('Compra não encontrada', 404);
  }
  logger.info('Compra consultada', { userId, purchaseId });
  return purchase;
}

module.exports = { createPurchase, listUserPurchases, getUserPurchaseById };
