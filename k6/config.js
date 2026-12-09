// Configuração central dos testes de performance.
// Valores podem ser sobrescritos por variáveis de ambiente: k6 run -e BASE_URL=... -e VUS=...

export const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

const VUS = Number(__ENV.VUS || 50); // usuários virtuais simultâneos (pedido do cliente)
const RAMP_UP = __ENV.RAMP_UP || '5s'; // tempo para chegar aos 50 VUs (pedido do cliente)
const DURACAO = __ENV.DURACAO || '30s'; // tempo sustentando a carga máxima

export const P95_MAXIMO_MS = Number(__ENV.P95_MAXIMO_MS || 200); // threshold do cliente

// Operações do fluxo principal (respostas 2XX). O nome vira a tag "operacao" de cada requisição.
export const OPERACOES = [
  'GET /health',
  'POST /users/register',
  'POST /users/login',
  'GET /users/me',
  'GET /products',
  'GET /products/:id',
  'POST /purchases',
  'GET /purchases',
  'GET /purchases/:id',
];

// Threshold p(95) < 200 ms no geral e em cada operação, para saber qual delas reprova.
const thresholds = {
  http_req_duration: [`p(95)<${P95_MAXIMO_MS}`],
  http_req_failed: ['rate<0.01'],
  checks: ['rate>0.99'],
};
for (const operacao of OPERACOES) {
  thresholds[`http_req_duration{operacao:${operacao}}`] = [`p(95)<${P95_MAXIMO_MS}`];
}

export const options = {
  scenarios: {
    fluxo_principal: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: RAMP_UP, target: VUS },
        { duration: DURACAO, target: VUS },
      ],
      gracefulRampDown: '5s',
    },
  },
  thresholds,
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)'],
};
