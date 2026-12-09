const path = require('path');

/** Carrega um arquivo de dados de teste de test/data/<nome>.json. */
function loadData(name) {
  return require(path.join(__dirname, '..', 'data', `${name}.json`));
}

/** E-mail único a cada execução, para cadastros que não podem repetir. */
function uniqueEmail(prefix) {
  return `${prefix}.${Date.now()}.${Math.floor(Math.random() * 1e4)}@exemplo.com`;
}

module.exports = { loadData, uniqueEmail };
