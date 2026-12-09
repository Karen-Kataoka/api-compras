// Carregado pelo Mocha antes de todos os testes (ver .mocharc.json).
require('dotenv').config({ quiet: true });

const { request } = require('./helpers/api');

const obrigatorias = ['BASE_URL', 'TEST_USER_EMAIL', 'TEST_USER_PASSWORD'];
const faltando = obrigatorias.filter((nome) => !process.env[nome]);
if (faltando.length) {
  throw new Error(`Variáveis ausentes no .env: ${faltando.join(', ')}. Use o .env.example como modelo.`);
}

exports.mochaHooks = {
  // Falha cedo, com mensagem clara, se a API não estiver de pé.
  async beforeAll() {
    try {
      await request().get('/health');
    } catch (err) {
      throw new Error(`A API não respondeu em ${process.env.BASE_URL}. Inicie-a com "npm start" antes de rodar os testes. (${err.code || err.message})`);
    }
  },
};
