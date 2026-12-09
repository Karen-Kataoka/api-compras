const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/userRepository');
const productRepository = require('../repositories/productRepository');
const purchaseRepository = require('../repositories/purchaseRepository');
const Purchase = require('../models/Purchase');
const { createLogger } = require('../utils/logger');

const logger = createLogger('DATABASE:Seed');

// Dados de teste. Documentados apenas no README (não no Swagger).
const USERS = [
  { name: 'Ana Souza', email: 'ana@teste.com', password: 'senha123' },
  { name: 'Bruno Lima', email: 'bruno@teste.com', password: 'senha123' },
  { name: 'Carla Mendes', email: 'carla@teste.com', password: 'senha123' },
];

const PRODUCTS = [
  { name: 'Arroz Integral 1kg', description: 'Pacote de arroz integral tipo 1', price: 8.9, stock: 100 },
  { name: 'Feijão Carioca 1kg', description: 'Pacote de feijão carioca tipo 1', price: 7.5, stock: 80 },
  { name: 'Café Torrado 500g', description: 'Café torrado e moído', price: 18.9, stock: 50 },
  { name: 'Leite Integral 1L', description: 'Caixa de leite integral UHT', price: 4.99, stock: 120 },
  { name: 'Azeite Extra Virgem 500ml', description: 'Azeite de oliva extra virgem', price: 32.5, stock: 30 },
  { name: 'Detergente 500ml', description: 'Detergente líquido neutro', price: 2.79, stock: 200 },
  { name: 'Papel Higiênico 12 rolos', description: 'Folha dupla, 30m por rolo', price: 21.9, stock: 40 },
  { name: 'Chocolate ao Leite 90g', description: 'Barra de chocolate ao leite', price: 6.49, stock: 0 },
];

// Compras de teste: [índice do usuário, [[índice do produto, quantidade], ...], forma de pagamento]
const PURCHASES = [
  [0, [[0, 2], [1, 1], [3, 6]], 'pix'],
  [0, [[2, 1], [4, 1]], 'cartao_credito'],
  [1, [[5, 3], [6, 1]], 'boleto'],
];

function seed() {
  logger.info('Iniciando carga de dados de teste');

  const users = USERS.map(({ name, email, password }) =>
    userRepository.create({ name, email, passwordHash: bcrypt.hashSync(password, 10) })
  );

  const products = PRODUCTS.map((p) => productRepository.create(p));

  PURCHASES.forEach(([userIndex, itemsDef, paymentMethod]) => {
    const items = itemsDef.map(([productIndex, quantity]) => {
      const product = products[productIndex];
      productRepository.updateStock(product.id, product.stock - quantity);
      return {
        productId: product.id,
        productName: product.name,
        unitPrice: product.price,
        quantity,
        subtotal: Math.round(product.price * quantity * 100) / 100,
      };
    });
    purchaseRepository.create({
      userId: users[userIndex].id,
      items,
      total: Purchase.calculateTotal(items),
      paymentMethod,
    });
  });

  logger.info('Carga de dados de teste concluída', {
    users: USERS.length,
    products: PRODUCTS.length,
    purchases: PURCHASES.length,
  });
}

module.exports = { seed };
