const { expect } = require('chai');
const { request, bearer } = require('./api');

/** Id de uma compra que pertence ao usuário do token. */
async function getOwnPurchaseId(token) {
  const res = await request().get('/purchases').set(bearer(token));
  expect(res.status).to.equal(200);
  expect(res.body, 'o usuário de teste deveria ter ao menos uma compra').to.be.an('array').that.is.not.empty;
  return res.body[0].id;
}

module.exports = { getOwnPurchaseId };
