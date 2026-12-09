const { request } = require('../helpers/api');
const { expectResponseToMatchSchema } = require('../helpers/schema');

describe('Health - GET /health', () => {
  it('CT01 - 200: resposta segue o schema Health', async () => {
    const res = await request().get('/health');
    expectResponseToMatchSchema(res, { method: 'get', path: '/health', status: 200 });
  });

  // Só ocorre com falha do banco em memória; não é possível provocar por requisição.
  it.skip('CT02 - 503: resposta segue o schema Health (não provocável sem alterar a aplicação)');
});
