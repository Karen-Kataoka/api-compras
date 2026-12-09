const { expect } = require('chai');
const { request } = require('./api');

/** Faz login e devolve o token JWT. Falha o teste se o login não der certo. */
async function login(email, password) {
  const res = await request().post('/users/login').send({ email, password });
  expect(res.status, `login de ${email} deveria retornar 200`).to.equal(200);
  expect(res.body.token, 'login deveria devolver um token').to.be.a('string').and.not.be.empty;
  return res.body.token;
}

/** Login com a usuária de teste configurada no .env. */
function loginTestUser() {
  return login(process.env.TEST_USER_EMAIL, process.env.TEST_USER_PASSWORD);
}

module.exports = { login, loginTestUser };
