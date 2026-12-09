const { request, bearer } = require('../helpers/api');
const { expectResponseToMatchSchema } = require('../helpers/schema');
const { loginTestUser } = require('../helpers/login');
const { getOwnPurchaseId } = require('../helpers/purchases');
const { loadData } = require('../helpers/data');

const purchases = loadData('purchases');

describe('Compras', () => {
  let token;

  before(async () => {
    token = await loginTestUser();
  });

  describe('POST /purchases', () => {
    const op = { method: 'post', path: '/purchases' };

    it('CT15 - 201: compra realizada segue o schema Purchase', async () => {
      const res = await request().post(op.path).set(bearer(token)).send(purchases.create.valid);
      expectResponseToMatchSchema(res, { ...op, status: 201 });
    });

    it('CT16 - 400: dados inválidos seguem o schema Error', async () => {
      const res = await request().post(op.path).set(bearer(token)).send(purchases.create.invalid);
      expectResponseToMatchSchema(res, { ...op, status: 400 });
    });

    it('CT17 - 401: sem token segue o schema Error', async () => {
      const res = await request().post(op.path).send(purchases.create.valid);
      expectResponseToMatchSchema(res, { ...op, status: 401 });
    });

    it('CT18 - 404: produto inexistente segue o schema Error', async () => {
      const res = await request().post(op.path).set(bearer(token)).send(purchases.create.nonExistentProduct);
      expectResponseToMatchSchema(res, { ...op, status: 404 });
    });

    it('CT19 - 422: produto sem estoque segue o schema Error', async () => {
      const res = await request().post(op.path).set(bearer(token)).send(purchases.create.outOfStock);
      expectResponseToMatchSchema(res, { ...op, status: 422 });
    });
  });

  describe('GET /purchases', () => {
    const op = { method: 'get', path: '/purchases' };

    it('CT20 - 200: lista segue o schema array de Purchase', async () => {
      const res = await request().get(op.path).set(bearer(token));
      expectResponseToMatchSchema(res, { ...op, status: 200 });
    });

    it('CT21 - 401: sem token segue o schema Error', async () => {
      const res = await request().get(op.path);
      expectResponseToMatchSchema(res, { ...op, status: 401 });
    });
  });

  describe('GET /purchases/{id}', () => {
    const op = { method: 'get', path: '/purchases/{id}' };
    let ownPurchaseId;

    before(async () => {
      ownPurchaseId = await getOwnPurchaseId(token);
    });

    it('CT22 - 200: compra do usuário segue o schema Purchase', async () => {
      const res = await request().get(`/purchases/${ownPurchaseId}`).set(bearer(token));
      expectResponseToMatchSchema(res, { ...op, status: 200 });
    });

    it('CT23 - 400: id inválido segue o schema Error', async () => {
      const res = await request().get(`/purchases/${purchases.invalidId}`).set(bearer(token));
      expectResponseToMatchSchema(res, { ...op, status: 400 });
    });

    it('CT24 - 401: sem token segue o schema Error', async () => {
      const res = await request().get(`/purchases/${ownPurchaseId}`);
      expectResponseToMatchSchema(res, { ...op, status: 401 });
    });

    it('CT25 - 404: compra inexistente segue o schema Error', async () => {
      const res = await request().get(`/purchases/${purchases.nonExistentId}`).set(bearer(token));
      expectResponseToMatchSchema(res, { ...op, status: 404 });
    });
  });
});
