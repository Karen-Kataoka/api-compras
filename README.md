# API de Compras

## Descrição

API REST em JavaScript (Node.js + Express) para controlar compras. Uma compra é uma lista de produtos e suas quantidades, paga com uma forma de pagamento escolhida.

- Autenticação com tokens **JWT** (header `Authorization: Bearer <token>`).
- Banco de dados **em memória**: nada para instalar. Os dados são recriados a cada inicialização (perdidos ao reiniciar).
- Documentação **Swagger** (OpenAPI 3) servida pela própria API.
- **Logs** por camada no console e em arquivo, para investigar erros.

### Arquitetura em camadas

```
src/
├── server.js            # Server: cria o app Express, liga middlewares e controllers
├── config/              # Configurações (porta, JWT, logs)
├── controllers/         # Controllers: registram rotas + verbos e chamam os services
├── middlewares/         # Autenticação JWT, log de requisições, tratamento de erros
├── services/            # Regras de negócio (cadastro, login, compra, estoque)
├── models/              # Entidades (User, Product, Purchase) e validações
├── repositories/        # Acesso ao banco em memória
├── database/            # Banco em memória e carga de dados de teste (seed)
└── utils/               # Logger, AppError e helpers
resources/
└── swagger.json         # Especificação OpenAPI da API
```

Fluxo de uma requisição: `Server → Middlewares → Controller → Service → Repository → banco em memória`.
As rotas e verbos são registrados diretamente em cada controller (`router.get(...)`, `router.post(...)`).

## Como instalar

Pré-requisito: [Node.js](https://nodejs.org/) 18 ou superior.

```bash
cd api-compras
npm install
npm start
```

> **Windows / PowerShell:** se aparecer o erro *"a execução de scripts foi desabilitada neste sistema"*, use `npm.cmd` no lugar de `npm` (ex.: `npm.cmd install` e `npm.cmd start`).
>
> A API precisa ficar rodando no terminal para o Swagger e os endpoints responderem. Se o navegador mostrar `ERR_CONNECTION_REFUSED`, a API não está no ar.

Para desenvolvimento, com reinício automático ao salvar arquivos:

```bash
npm run dev
```

### Variáveis de ambiente (opcionais)

| Variável         | Padrão                                     | Descrição                                   |
|------------------|--------------------------------------------|---------------------------------------------|
| `PORT`           | `3000`                                     | Porta HTTP                                  |
| `JWT_SECRET`     | `api-compras-segredo-de-desenvolvimento`   | Segredo de assinatura do JWT (troque em produção) |
| `JWT_EXPIRES_IN` | `1h`                                       | Validade do token                           |
| `LOG_LEVEL`      | `debug`                                    | `error`, `warn`, `info` ou `debug`          |
| `LOG_DIR`        | `logs`                                     | Pasta do arquivo de log                     |

## Endpoints

| Método | Rota                | Autenticação | Descrição                                   |
|--------|---------------------|:------------:|---------------------------------------------|
| GET    | `/health`           | —            | Indica se a API está de pé e saudável       |
| POST   | `/users/register`   | —            | Cadastro de usuário                         |
| POST   | `/users/login`      | —            | Login; devolve o token JWT                  |
| GET    | `/users/me`         | JWT          | Dados do usuário autenticado                |
| GET    | `/products`         | —            | Lista os produtos                           |
| GET    | `/products/:id`     | —            | Detalha um produto                          |
| POST   | `/purchases`        | JWT          | Realiza uma compra                          |
| GET    | `/purchases`        | JWT          | Lista as compras do usuário autenticado     |
| GET    | `/purchases/:id`    | JWT          | Detalha uma compra do usuário autenticado   |
| GET    | `/api-docs`         | —            | Swagger UI                                  |
| GET    | `/api-docs.json`    | —            | Especificação OpenAPI em JSON               |

### Cadastro

```http
POST /users/register
Content-Type: application/json

{ "name": "Seu Nome", "email": "voce@exemplo.com", "password": "minimo6" }
```

Respostas: `201` usuário criado, `400` dados inválidos, `409` email já cadastrado.

### Login

```http
POST /users/login
Content-Type: application/json

{ "email": "voce@exemplo.com", "password": "minimo6" }
```

Resposta `200`:

```json
{ "token": "eyJhbGciOi...", "tokenType": "Bearer", "expiresIn": "1h", "user": { "id": 4, "name": "Seu Nome", "email": "voce@exemplo.com", "createdAt": "..." } }
```

### Realizar uma compra

```http
POST /purchases
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 3, "quantity": 1 }
  ],
  "paymentMethod": "pix"
}
```

Regras:

- `items` precisa ter ao menos um item; `productId` e `quantity` são inteiros positivos; o mesmo `productId` não pode se repetir.
- `paymentMethod`: `pix`, `cartao_credito`, `cartao_debito` ou `boleto`.
- Todos os itens são validados (produto existe e há estoque) **antes** de baixar o estoque. Se algum falhar, nada é alterado.
- O preço é congelado no item da compra (`unitPrice`) e o total é calculado pela API.

Respostas: `201` compra criada, `400` dados inválidos, `401` sem token/token inválido, `404` produto inexistente, `422` estoque insuficiente.

### Formato de erro

```json
{ "error": "Dados da compra inválidos", "details": ["items[0].quantity deve ser um inteiro positivo"] }
```

Erros `500` trazem também `requestId`, para localizar o erro nos logs.

## Dados de teste

Carregados automaticamente a cada inicialização (`src/database/seed.js`).

### Usuários

| ID | Nome         | Email             | Senha      |
|----|--------------|-------------------|------------|
| 1  | Ana Souza    | `ana@teste.com`   | `senha123` |
| 2  | Bruno Lima   | `bruno@teste.com` | `senha123` |
| 3  | Carla Mendes | `carla@teste.com` | `senha123` |

### Produtos

Estoque já descontado das compras de teste.

| ID | Nome                       | Preço (R$) | Estoque |
|----|----------------------------|-----------:|--------:|
| 1  | Arroz Integral 1kg         |       8,90 |      98 |
| 2  | Feijão Carioca 1kg         |       7,50 |      79 |
| 3  | Café Torrado 500g          |      18,90 |      49 |
| 4  | Leite Integral 1L          |       4,99 |     114 |
| 5  | Azeite Extra Virgem 500ml  |      32,50 |      29 |
| 6  | Detergente 500ml           |       2,79 |     197 |
| 7  | Papel Higiênico 12 rolos   |      21,90 |      39 |
| 8  | Chocolate ao Leite 90g     |       6,49 |       0 |

O produto 8 está sem estoque, útil para testar o erro `422`.

### Compras

| ID | Usuário    | Itens                                         | Pagamento        | Total (R$) |
|----|------------|-----------------------------------------------|------------------|-----------:|
| 1  | Ana (1)    | 2× Arroz, 1× Feijão, 6× Leite                 | `pix`            |      55,24 |
| 2  | Ana (1)    | 1× Café, 1× Azeite                            | `cartao_credito` |      51,40 |
| 3  | Bruno (2)  | 3× Detergente, 1× Papel Higiênico             | `boleto`         |      30,27 |

A usuária Carla (3) não tem compras, útil para testar a listagem vazia. Cada usuário só enxerga as próprias compras: pedir a compra de outro usuário retorna `404`.

## URLs importantes

Com a API rodando na porta padrão:

- API: http://localhost:3000
- Health check: http://localhost:3000/health
- Swagger UI: http://localhost:3000/api-docs
- OpenAPI (JSON): http://localhost:3000/api-docs.json

## Logs

Cada camada tem seu próprio logger, identificado no campo `layer`:

| Camada                | Exemplo de `layer`                    |
|-----------------------|---------------------------------------|
| Server                | `SERVER`                              |
| Middlewares           | `MIDDLEWARE:Auth`, `MIDDLEWARE:RequestLogger`, `MIDDLEWARE:ErrorHandler` |
| Controllers           | `CONTROLLER:PurchaseController`       |
| Services              | `SERVICE:PurchaseService`             |
| Repositories          | `REPOSITORY:ProductRepository`        |
| Banco / seed          | `DATABASE`, `DATABASE:Seed`           |

- Console: linhas legíveis, `[timestamp] [NÍVEL] [CAMADA] mensagem {meta}`.
- Arquivo: `logs/app.log`, uma entrada JSON por linha (JSON Lines).
- Toda requisição recebe um `requestId`, devolvido no header `X-Request-Id`; use-o para seguir a requisição por todas as camadas.
- Senhas, tokens e o header `Authorization` são mascarados como `[REDACTED]`.

Exemplos de consulta no PowerShell:

```powershell
Select-String -Path logs\app.log -Pattern '"level":"ERROR"'
Select-String -Path logs\app.log -Pattern '"layer":"SERVICE:PurchaseService"'
```

## Testes automatizados

Testes de API que verificam se o corpo de cada resposta está em conformidade com o JSON Schema do Swagger (`resources/swagger.json`), para cada operação e cada status code documentado.

**Ferramentas:** Mocha (escrita e execução), Chai (asserções), Supertest (requisições), Ajv (validação do JSON Schema) e Mochawesome (relatório HTML).

### Como rodar

1. Copie `.env.example` para `.env` e preencha (o `.env` não deve ser versionado):

   | Variável | Descrição |
   |---|---|
   | `BASE_URL` | URL da API testada |
   | `TEST_USER_EMAIL` / `TEST_USER_PASSWORD` | Usuário de teste usado no login |
   | `SWAGGER_PATH` | Swagger de onde vêm os schemas |

2. Em um terminal, suba a API: `npm.cmd start`.
3. Em outro terminal, rode os testes:

| Comando | O que roda |
|---|---|
| `npm.cmd test` | Todos os testes, gera o relatório Mochawesome |
| `npm.cmd run test:health` | Só o módulo health |
| `npm.cmd run test:users` | Só o módulo de usuários |
| `npm.cmd run test:products` | Só o módulo de produtos |
| `npm.cmd run test:purchases` | Só o módulo de compras |
| `npm.cmd run test:spec` | Todos, com saída detalhada no terminal (sem relatório HTML) |

**Relatório HTML:** `reports/mochawesome/relatorio-testes-api.html`.

### Estrutura

```
test/
├── setup.js                 # Carrega o .env e checa se a API está de pé
├── helpers/                 # Funções reutilizáveis
│   ├── api.js               # Cliente HTTP (BASE_URL) e header Bearer
│   ├── login.js             # login() e loginTestUser()
│   ├── schema.js            # expectResponseToMatchSchema(): status + Content-Type + JSON Schema
│   ├── data.js              # loadData() e uniqueEmail()
│   └── purchases.js         # getOwnPurchaseId()
├── data/                    # Dados de teste em JSON
│   ├── users.json
│   ├── products.json
│   └── purchases.json
├── health/health.test.js
├── users/                   # register, login e me
├── products/products.test.js
└── purchases/purchases.test.js
```

Os casos seguem os IDs `CT01`…`CT25` da verificação de JSON Schema. O `CT02` (`GET /health` → 503) fica como *pending*, porque só ocorre com falha do banco em memória.

> Os testes de cadastro e compra criam dados na API em execução (um usuário com e-mail único e uma compra de 1× produto 1 a cada rodada). Reiniciar a API volta tudo ao estado inicial.

## Testes de performance (K6)

Scripts em [`k6/`](k6/) avaliam o fluxo principal (respostas 2XX) das 9 operações da API: `GET /health`, `POST /users/register`, `POST /users/login`, `GET /users/me`, `GET /products`, `GET /products/:id`, `POST /purchases`, `GET /purchases` e `GET /purchases/:id`.

**Carga:** 50 usuários virtuais simultâneos, ramp-up de 5 s e mais 30 s de carga sustentada. Cada iteração de cada VU percorre o fluxo inteiro de um cliente: cadastro, login, consulta de produtos e compra, seguido de 1 s de pausa.

**Threshold:** `p(95) < 200 ms` no geral e em cada operação (tag `operacao`). Também valem: falhas HTTP < 1% e checks > 99%.

### Como rodar

1. Instale o [K6](https://grafana.com/docs/k6/latest/set-up/install-k6/).
2. Suba a API: `npm.cmd start`. Para ter o estoque cheio, reinicie a API antes de cada rodada.
3. Em outro terminal, rode `npm.cmd run test:perf`.

Os parâmetros podem ser trocados por variável, por exemplo `k6 run -e VUS=10 -e DURACAO=1m k6/fluxo-principal.test.js`. Disponíveis: `BASE_URL`, `VUS`, `RAMP_UP`, `DURACAO`, `P95_MAXIMO_MS` e `PASTA_RELATORIO`.

**Relatório HTML:** `reports/k6/relatorio-performance.html`, com o p(95) de cada operação comparado ao limite. Na mesma pasta fica `resumo.json`, com os dados brutos do K6.

### Estrutura

```
k6/
├── fluxo-principal.test.js  # Script: setup (checa /health), fluxo do VU e handleSummary
├── config.js                # VUs, ramp-up, duração, thresholds e lista de operações
├── data/massa.json          # Dados de teste (usuário, compra, formas de pagamento)
└── helpers/
    ├── http.js              # requisicao(): envia, marca a tag "operacao" e faz o check de status
    ├── api.js               # Uma função por operação + cadastrarELogar()
    ├── dados.js             # novoUsuario(), produtoComEstoque(), novaCompra()
    └── relatorio.js         # Gera o relatório HTML e o resumo no terminal
```

## Integração contínua (GitHub Actions)

A pipeline [`.github/workflows/testes-api.yml`](.github/workflows/testes-api.yml) roda sempre que um pull request é aberto para a `main` e a cada novo push nesse PR. Os passos são:

1. Clona o projeto.
2. Instala as dependências (`npm ci`).
3. Inicia a API em segundo plano (`npm start`).
4. Consulta `GET /health` a cada 1 segundo, por até 60 tentativas, até a API responder.
5. Executa os testes (`npm test`).

Se algum teste falhar, a pipeline falha. A `main` tem uma regra de proteção que exige o check **Testes da API** aprovado, então o merge fica bloqueado até os testes passarem.

O relatório Mochawesome e o log da API ficam disponíveis como *artifacts* na página da execução.

**Secrets necessários** (Settings › Secrets and variables › Actions): `TEST_USER_EMAIL` e `TEST_USER_PASSWORD`. `BASE_URL` e `SWAGGER_PATH` ficam no próprio workflow.

## Notas finais

- Os dados ficam apenas em memória: reiniciar a API desfaz cadastros e compras feitos durante a execução.
- O segredo JWT padrão serve só para desenvolvimento; defina `JWT_SECRET` em qualquer outro ambiente.
- Os dados de teste estão documentados apenas neste README, não no Swagger.
