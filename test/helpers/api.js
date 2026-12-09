const supertest = require('supertest');

/** Cliente HTTP apontando para a API definida em BASE_URL (.env). */
function request() {
  return supertest(process.env.BASE_URL);
}

/** Header de autenticação Bearer. */
function bearer(token) {
  return { Authorization: `Bearer ${token}` };
}

module.exports = { request, bearer };
