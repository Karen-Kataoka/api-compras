const { request } = require('../helpers/api');
const { expectResponseToMatchSchema } = require('../helpers/schema');
const { loadData } = require('../helpers/data');

const products = loadData('products');

describe('Produtos - GET /products', () => {
  it('CT11 - 200: lista segue o schema array de Product', async () => {
    const res = await request().get('/products');
    expectResponseToMatchSchema(res, { method: 'get', path: '/products', status: 200 });
  });
});

describe('Produtos - GET /products/{id}', () => {
  const op = { method: 'get', path: '/products/{id}' };

  it('CT12 - 200: produto existente segue o schema Product', async () => {
    const res = await request().get(`/products/${products.existingId}`);
    expectResponseToMatchSchema(res, { ...op, status: 200 });
  });

  it('CT13 - 400: id inválido segue o schema Error', async () => {
    const res = await request().get(`/products/${products.invalidId}`);
    expectResponseToMatchSchema(res, { ...op, status: 400 });
  });

  it('CT14 - 404: produto inexistente segue o schema Error', async () => {
    const res = await request().get(`/products/${products.nonExistentId}`);
    expectResponseToMatchSchema(res, { ...op, status: 404 });
  });
});
