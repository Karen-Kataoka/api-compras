const { request } = require('../helpers/api');
const { expectResponseToMatchSchema } = require('../helpers/schema');
const { loadData } = require('../helpers/data');

const users = loadData('users');
const op = { method: 'post', path: '/users/login' };

describe('Usuários - POST /users/login', () => {
  it('CT06 - 200: login válido segue o schema LoginResponse', async () => {
    const res = await request()
      .post(op.path)
      .send({ email: process.env.TEST_USER_EMAIL, password: process.env.TEST_USER_PASSWORD });
    expectResponseToMatchSchema(res, { ...op, status: 200 });
  });

  it('CT07 - 400: campos ausentes seguem o schema Error', async () => {
    const res = await request().post(op.path).send(users.login.missingFields);
    expectResponseToMatchSchema(res, { ...op, status: 400 });
  });

  it('CT08 - 401: senha incorreta segue o schema Error', async () => {
    const res = await request().post(op.path).send(users.login.wrongPassword);
    expectResponseToMatchSchema(res, { ...op, status: 401 });
  });
});
