const { request } = require('../helpers/api');
const { expectResponseToMatchSchema } = require('../helpers/schema');
const { loadData, uniqueEmail } = require('../helpers/data');

const users = loadData('users');
const op = { method: 'post', path: '/users/register' };

describe('Usuários - POST /users/register', () => {
  it('CT03 - 201: usuário cadastrado segue o schema User', async () => {
    const { name, emailPrefix, password } = users.register.valid;
    const res = await request().post(op.path).send({ name, email: uniqueEmail(emailPrefix), password });
    expectResponseToMatchSchema(res, { ...op, status: 201 });
  });

  it('CT04 - 400: dados inválidos seguem o schema Error', async () => {
    const res = await request().post(op.path).send(users.register.invalid);
    expectResponseToMatchSchema(res, { ...op, status: 400 });
  });

  it('CT05 - 409: e-mail já cadastrado segue o schema Error', async () => {
    const res = await request().post(op.path).send(users.register.duplicated);
    expectResponseToMatchSchema(res, { ...op, status: 409 });
  });
});
