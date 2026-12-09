const { request, bearer } = require('../helpers/api');
const { expectResponseToMatchSchema } = require('../helpers/schema');
const { loginTestUser } = require('../helpers/login');

const op = { method: 'get', path: '/users/me' };

describe('Usuários - GET /users/me', () => {
  let token;

  before(async () => {
    token = await loginTestUser();
  });

  it('CT09 - 200: usuário autenticado segue o schema User', async () => {
    const res = await request().get(op.path).set(bearer(token));
    expectResponseToMatchSchema(res, { ...op, status: 200 });
  });

  it('CT10 - 401: sem token segue o schema Error', async () => {
    const res = await request().get(op.path);
    expectResponseToMatchSchema(res, { ...op, status: 401 });
  });
});
