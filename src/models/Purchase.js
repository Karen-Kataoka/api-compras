const AppError = require('../utils/AppError');

const PAYMENT_METHODS = ['pix', 'cartao_credito', 'cartao_debito', 'boleto'];
const STATUS = { COMPLETED: 'concluida' };

class Purchase {
  constructor({ id, userId, items, total, paymentMethod, status, createdAt }) {
    this.id = id;
    this.userId = userId;
    // items: [{ productId, productName, unitPrice, quantity, subtotal }]
    this.items = items;
    this.total = total;
    this.paymentMethod = paymentMethod;
    this.status = status || STATUS.COMPLETED;
    this.createdAt = createdAt || new Date().toISOString();
  }

  /** Valida o corpo da requisição de compra. */
  static validateRequest({ items, paymentMethod }) {
    const errors = [];

    if (!Array.isArray(items) || items.length === 0) {
      errors.push('items deve ser uma lista com ao menos um produto');
    } else {
      items.forEach((item, index) => {
        if (!Number.isInteger(item?.productId) || item.productId <= 0) {
          errors.push(`items[${index}].productId deve ser um inteiro positivo`);
        }
        if (!Number.isInteger(item?.quantity) || item.quantity <= 0) {
          errors.push(`items[${index}].quantity deve ser um inteiro positivo`);
        }
      });

      const ids = items.map((i) => i?.productId);
      if (new Set(ids).size !== ids.length) {
        errors.push('items não deve repetir o mesmo productId; some as quantidades em um único item');
      }
    }

    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      errors.push(`paymentMethod deve ser um de: ${PAYMENT_METHODS.join(', ')}`);
    }

    if (errors.length) throw new AppError('Dados da compra inválidos', 400, errors);
  }

  /** Soma os subtotais com arredondamento em centavos. */
  static calculateTotal(items) {
    const cents = items.reduce((acc, item) => acc + Math.round(item.subtotal * 100), 0);
    return cents / 100;
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      items: this.items,
      total: this.total,
      paymentMethod: this.paymentMethod,
      status: this.status,
      createdAt: this.createdAt,
    };
  }
}

Purchase.PAYMENT_METHODS = PAYMENT_METHODS;
Purchase.STATUS = STATUS;

module.exports = Purchase;
