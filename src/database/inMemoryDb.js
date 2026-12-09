const { createLogger } = require('../utils/logger');

const logger = createLogger('DATABASE');

/**
 * Banco de dados em memória.
 * Os dados vivem apenas enquanto o processo estiver rodando:
 * ao reiniciar a API, tudo volta ao estado da carga inicial (seed).
 */
const db = {
  users: [],
  products: [],
  purchases: [],
  sequences: { users: 0, products: 0, purchases: 0 },
};

function nextId(collection) {
  db.sequences[collection] += 1;
  return db.sequences[collection];
}

function reset() {
  db.users.length = 0;
  db.products.length = 0;
  db.purchases.length = 0;
  db.sequences = { users: 0, products: 0, purchases: 0 };
  logger.warn('Banco de dados em memória reiniciado');
}

module.exports = { db, nextId, reset };
