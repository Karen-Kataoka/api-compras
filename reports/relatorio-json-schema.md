# Relatório de conformidade de JSON Schema — API de Compras

- **Data da execução:** 2026-12-03T20:15:22.159Z
- **API testada:** http://localhost:3000
- **Fonte dos schemas:** `resources/swagger.json` (OpenAPI 3.0.3)
- **Escopo:** apenas verificação do corpo da resposta contra o JSON Schema documentado para cada operação (verbo + endpoint) e cada status code.

## Resumo

| Total de variações documentadas | Executadas | Passaram | Falharam | Não executadas |
|---:|---:|---:|---:|---:|
| 25 | 24 | 24 | 0 | 1 |

## Casos de teste registrados

| ID | Operação | Status esperado | Status recebido | Resultado | Erros | Avisos |
|---|---|---:|---:|---|---:|---:|
| [CT01](#ct01) | `GET /health` | 200 | 200 | PASSOU | 0 | 0 |
| [CT02](#ct02) | `GET /health` | 503 | — | NÃO EXECUTADO | — | — |
| [CT03](#ct03) | `POST /users/register` | 201 | 201 | PASSOU | 0 | 0 |
| [CT04](#ct04) | `POST /users/register` | 400 | 400 | PASSOU | 0 | 1 |
| [CT05](#ct05) | `POST /users/register` | 409 | 409 | PASSOU | 0 | 2 |
| [CT06](#ct06) | `POST /users/login` | 200 | 200 | PASSOU | 0 | 0 |
| [CT07](#ct07) | `POST /users/login` | 400 | 400 | PASSOU | 0 | 2 |
| [CT08](#ct08) | `POST /users/login` | 401 | 401 | PASSOU | 0 | 2 |
| [CT09](#ct09) | `GET /users/me` | 200 | 200 | PASSOU | 0 | 0 |
| [CT10](#ct10) | `GET /users/me` | 401 | 401 | PASSOU | 0 | 2 |
| [CT11](#ct11) | `GET /products` | 200 | 200 | PASSOU | 0 | 0 |
| [CT12](#ct12) | `GET /products/{id}` | 200 | 200 | PASSOU | 0 | 0 |
| [CT13](#ct13) | `GET /products/{id}` | 400 | 400 | PASSOU | 0 | 2 |
| [CT14](#ct14) | `GET /products/{id}` | 404 | 404 | PASSOU | 0 | 2 |
| [CT15](#ct15) | `POST /purchases` | 201 | 201 | PASSOU | 0 | 0 |
| [CT16](#ct16) | `POST /purchases` | 400 | 400 | PASSOU | 0 | 1 |
| [CT17](#ct17) | `POST /purchases` | 401 | 401 | PASSOU | 0 | 2 |
| [CT18](#ct18) | `POST /purchases` | 404 | 404 | PASSOU | 0 | 1 |
| [CT19](#ct19) | `POST /purchases` | 422 | 422 | PASSOU | 0 | 1 |
| [CT20](#ct20) | `GET /purchases` | 200 | 200 | PASSOU | 0 | 0 |
| [CT21](#ct21) | `GET /purchases` | 401 | 401 | PASSOU | 0 | 2 |
| [CT22](#ct22) | `GET /purchases/{id}` | 200 | 200 | PASSOU | 0 | 0 |
| [CT23](#ct23) | `GET /purchases/{id}` | 400 | 400 | PASSOU | 0 | 2 |
| [CT24](#ct24) | `GET /purchases/{id}` | 401 | 401 | PASSOU | 0 | 2 |
| [CT25](#ct25) | `GET /purchases/{id}` | 404 | 404 | PASSOU | 0 | 2 |

## Critérios de verificação

Para cada caso, o corpo da resposta foi validado contra o schema da resposta correspondente no Swagger (com `$ref` resolvidos), verificando:
`type`, `required`, `properties` (recursivo), `items`, `enum`, `format` (`date-time`, `email`), `minLength`, `minimum`, `minItems` e o `Content-Type` da resposta.

- **Erro:** a resposta viola o schema (ou o status não é o da variação pretendida).
- **Aviso:** não viola o schema, mas há divergência entre documentação e resposta (propriedade não documentada, ou propriedade documentada que não veio). O Swagger não declara `required` nem `additionalProperties: false` nas respostas, então essas divergências não reprovam o caso.

## Possíveis erros identificados (consolidado)

Nenhuma resposta violou o schema documentado. Os pontos abaixo são divergências entre a documentação e o comportamento, ou fragilidades do próprio schema.

1. **Os schemas de resposta não têm `required` (fragilidade do Swagger, afeta todos os casos).** Nenhum schema de resposta (`User`, `Product`, `Purchase`, `LoginResponse`, `Health`, `Error`...) declara campos obrigatórios. Na prática, uma resposta vazia `{}` seria considerada conforme em qualquer operação. Isso foi confirmado ao rodar o validador contra `{}` com o schema de `Purchase`. Por isso o resultado "PASSOU" garante tipos, formatos e enums dos campos que vieram, mas **não garante que os campos venham**. Sugestão: declarar `required` em todos os schemas de resposta (ex.: `Error.required: ["error"]`, `Purchase.required: ["id","userId","items","total","paymentMethod","status","createdAt"]`).
2. **`Error.requestId` documentado, mas nunca devolvido nos status testados** (avisos em CT04, CT05, CT07, CT08, CT10, CT13, CT14, CT16–CT19, CT21, CT23–CT25). A API só inclui `requestId` em erros 500, e o status 500 não está documentado em nenhuma operação. Sugestão: documentar a resposta 500 com esse campo, ou remover `requestId` do schema `Error` usado nos 4xx.
3. **`Error.details` é opcional e aparece só em parte dos erros.** Vem nos erros de validação de dados (CT04, CT16) e de compra (CT18, CT19), mas não nos demais 4xx. Isso está correto pelo schema atual, mas a documentação não deixa claro em quais casos ele vem.
4. **`GET /health` 503 não foi verificado (CT02).** Esse status só ocorre se o banco em memória falhar, e não há como provocá-lo por requisição sem alterar a aplicação. O schema dessa variação continua sem verificação.

### Observações sobre a execução

- O Swagger está em `resources/swagger.json`, não em `src/docs/swagger.json` como indicado no pedido.
- Os casos CT03 (cadastro) e CT15 (compra) alteraram a base em memória: criaram um usuário `schema.<timestamp>@exemplo.com` e uma compra de 1× produto 1 para a usuária `ana@teste.com`. Tudo volta ao estado inicial quando a API reiniciar.
- Os tokens JWT foram truncados neste relatório.

## Detalhamento

### CT01

**Operação:** `GET /health` — **status 200** (API saudável)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
GET http://localhost:3000/health
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "ok",
        "degraded"
      ]
    },
    "timestamp": {
      "type": "string",
      "format": "date-time"
    },
    "uptimeSeconds": {
      "type": "integer"
    },
    "checks": {
      "type": "object",
      "properties": {
        "database": {
          "type": "string",
          "enum": [
            "ok",
            "fail"
          ]
        }
      }
    },
    "memory": {
      "type": "object",
      "properties": {
        "rssMB": {
          "type": "number"
        },
        "heapUsedMB": {
          "type": "number"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 200, `application/json; charset=utf-8`)

```json
{
  "status": "ok",
  "timestamp": "2026-12-03T20:15:20.854Z",
  "uptimeSeconds": 6906,
  "checks": {
    "database": "ok"
  },
  "memory": {
    "rssMB": 43.39,
    "heapUsedMB": 10.45
  }
}
```

**4) Possíveis erros identificados**

Nenhum. A resposta está em conformidade com o schema.

### CT02

**Operação:** `GET /health` — **status 503** (API com problemas)  
**Resultado:** NÃO EXECUTADO

**Motivo:** Exige derrubar o banco em memória da API em execução; não há como provocar 503 por requisição sem alterar a aplicação.

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "ok",
        "degraded"
      ]
    },
    "timestamp": {
      "type": "string",
      "format": "date-time"
    },
    "uptimeSeconds": {
      "type": "integer"
    },
    "checks": {
      "type": "object",
      "properties": {
        "database": {
          "type": "string",
          "enum": [
            "ok",
            "fail"
          ]
        }
      }
    },
    "memory": {
      "type": "object",
      "properties": {
        "rssMB": {
          "type": "number"
        },
        "heapUsedMB": {
          "type": "number"
        }
      }
    }
  }
}
```

### CT03

**Operação:** `POST /users/register` — **status 201** (Usuário cadastrado)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
POST http://localhost:3000/users/register
Content-Type: application/json

{
  "name": "Usuario Schema",
  "email": "schema.1796328920191@exemplo.com",
  "password": "abc123"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "name": {
      "type": "string"
    },
    "email": {
      "type": "string",
      "format": "email"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 201, `application/json; charset=utf-8`)

```json
{
  "id": 5,
  "name": "Usuario Schema",
  "email": "schema.1796328920191@exemplo.com",
  "createdAt": "2026-12-03T20:15:21.155Z"
}
```

**4) Possíveis erros identificados**

Nenhum. A resposta está em conformidade com o schema.

### CT04

**Operação:** `POST /users/register` — **status 400** (Requisição inválida)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
POST http://localhost:3000/users/register
Content-Type: application/json

{
  "name": "X",
  "email": "invalido",
  "password": "1"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 400, `application/json; charset=utf-8`)

```json
{
  "error": "Dados de cadastro inválidos",
  "details": [
    "name é obrigatório e deve ter ao menos 2 caracteres",
    "email é obrigatório e deve ser válido",
    "password é obrigatório e deve ter ao menos 6 caracteres"
  ]
}
```

**4) Possíveis erros identificados**

- ⚠️ $.requestId: documentada no schema, mas ausente na resposta

### CT05

**Operação:** `POST /users/register` — **status 409** (Email já cadastrado)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
POST http://localhost:3000/users/register
Content-Type: application/json

{
  "name": "Ana Souza",
  "email": "ana@teste.com",
  "password": "senha123"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 409, `application/json; charset=utf-8`)

```json
{
  "error": "Email já cadastrado"
}
```

**4) Possíveis erros identificados**

- ⚠️ $.details: documentada no schema, mas ausente na resposta
- ⚠️ $.requestId: documentada no schema, mas ausente na resposta

### CT06

**Operação:** `POST /users/login` — **status 200** (Login realizado)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
POST http://localhost:3000/users/login
Content-Type: application/json

{
  "email": "ana@teste.com",
  "password": "senha123"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "token": {
      "type": "string"
    },
    "tokenType": {
      "type": "string",
      "enum": [
        "Bearer"
      ]
    },
    "expiresIn": {
      "type": "string"
    },
    "user": {
      "type": "object",
      "properties": {
        "id": {
          "type": "integer"
        },
        "name": {
          "type": "string"
        },
        "email": {
          "type": "string",
          "format": "email"
        },
        "createdAt": {
          "type": "string",
          "format": "date-time"
        }
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 200, `application/json; charset=utf-8`)

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...<truncado>",
  "tokenType": "Bearer",
  "expiresIn": "1h",
  "user": {
    "id": 1,
    "name": "Ana Souza",
    "email": "ana@teste.com",
    "createdAt": "2026-12-03T18:20:15.428Z"
  }
}
```

**4) Possíveis erros identificados**

Nenhum. A resposta está em conformidade com o schema.

### CT07

**Operação:** `POST /users/login` — **status 400** (Requisição inválida)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
POST http://localhost:3000/users/login
Content-Type: application/json

{}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 400, `application/json; charset=utf-8`)

```json
{
  "error": "email e password são obrigatórios"
}
```

**4) Possíveis erros identificados**

- ⚠️ $.details: documentada no schema, mas ausente na resposta
- ⚠️ $.requestId: documentada no schema, mas ausente na resposta

### CT08

**Operação:** `POST /users/login` — **status 401** (Email ou senha inválidos)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
POST http://localhost:3000/users/login
Content-Type: application/json

{
  "email": "ana@teste.com",
  "password": "senhaerrada"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 401, `application/json; charset=utf-8`)

```json
{
  "error": "Email ou senha inválidos"
}
```

**4) Possíveis erros identificados**

- ⚠️ $.details: documentada no schema, mas ausente na resposta
- ⚠️ $.requestId: documentada no schema, mas ausente na resposta

### CT09

**Operação:** `GET /users/me` — **status 200** (Usuário autenticado)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
GET http://localhost:3000/users/me
Authorization: Bearer <token da usuária ana@teste.com>
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "name": {
      "type": "string"
    },
    "email": {
      "type": "string",
      "format": "email"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 200, `application/json; charset=utf-8`)

```json
{
  "id": 1,
  "name": "Ana Souza",
  "email": "ana@teste.com",
  "createdAt": "2026-12-03T18:20:15.428Z"
}
```

**4) Possíveis erros identificados**

Nenhum. A resposta está em conformidade com o schema.

### CT10

**Operação:** `GET /users/me` — **status 401** (Token ausente, inválido ou expirado)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
GET http://localhost:3000/users/me
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 401, `application/json; charset=utf-8`)

```json
{
  "error": "Token de autenticação não informado"
}
```

**4) Possíveis erros identificados**

- ⚠️ $.details: documentada no schema, mas ausente na resposta
- ⚠️ $.requestId: documentada no schema, mas ausente na resposta

### CT11

**Operação:** `GET /products` — **status 200** (Lista de produtos)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
GET http://localhost:3000/products
```

**2) JSON Schema esperado**

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer"
      },
      "name": {
        "type": "string"
      },
      "description": {
        "type": "string"
      },
      "price": {
        "type": "number",
        "format": "double"
      },
      "stock": {
        "type": "integer"
      },
      "createdAt": {
        "type": "string",
        "format": "date-time"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 200, `application/json; charset=utf-8`)

```json
[
  {
    "id": 1,
    "name": "Arroz Integral 1kg",
    "description": "Pacote de arroz integral tipo 1",
    "price": 8.9,
    "stock": 98,
    "createdAt": "2026-12-03T18:20:15.737Z"
  },
  {
    "id": 2,
    "name": "Feijão Carioca 1kg",
    "description": "Pacote de feijão carioca tipo 1",
    "price": 7.5,
    "stock": 79,
    "createdAt": "2026-12-03T18:20:15.738Z"
  },
  {
    "id": 3,
    "name": "Café Torrado 500g",
    "description": "Café torrado e moído",
    "price": 18.9,
    "stock": 49,
    "createdAt": "2026-12-03T18:20:15.739Z"
  },
  {
    "id": 4,
    "name": "Leite Integral 1L",
    "description": "Caixa de leite integral UHT",
    "price": 4.99,
    "stock": 114,
    "createdAt": "2026-12-03T18:20:15.740Z"
  },
  {
    "id": 5,
    "name": "Azeite Extra Virgem 500ml",
    "description": "Azeite de oliva extra virgem",
    "price": 32.5,
    "stock": 29,
    "createdAt": "2026-12-03T18:20:15.741Z"
  },
  {
    "id": 6,
    "name": "Detergente 500ml",
    "description": "Detergente líquido neutro",
    "price": 2.79,
    "stock": 197,
    "createdAt": "2026-12-03T18:20:15.742Z"
  },
  {
    "id": 7,
    "name": "Papel Higiênico 12 rolos",
    "description": "Folha dupla, 30m por rolo",
    "price": 21.9,
    "stock": 39,
    "createdAt": "2026-12-03T18:20:15.743Z"
  },
  {
    "id": 8,
    "name": "Chocolate ao Leite 90g",
    "description": "Barra de chocolate ao leite",
    "price": 6.49,
    "stock": 0,
    "createdAt": "2026-12-03T18:20:15.744Z"
  }
]
```

**4) Possíveis erros identificados**

Nenhum. A resposta está em conformidade com o schema.

### CT12

**Operação:** `GET /products/{id}` — **status 200** (Produto)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
GET http://localhost:3000/products/1
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "name": {
      "type": "string"
    },
    "description": {
      "type": "string"
    },
    "price": {
      "type": "number",
      "format": "double"
    },
    "stock": {
      "type": "integer"
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 200, `application/json; charset=utf-8`)

```json
{
  "id": 1,
  "name": "Arroz Integral 1kg",
  "description": "Pacote de arroz integral tipo 1",
  "price": 8.9,
  "stock": 98,
  "createdAt": "2026-12-03T18:20:15.737Z"
}
```

**4) Possíveis erros identificados**

Nenhum. A resposta está em conformidade com o schema.

### CT13

**Operação:** `GET /products/{id}` — **status 400** (Requisição inválida)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
GET http://localhost:3000/products/abc
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 400, `application/json; charset=utf-8`)

```json
{
  "error": "id deve ser um inteiro positivo"
}
```

**4) Possíveis erros identificados**

- ⚠️ $.details: documentada no schema, mas ausente na resposta
- ⚠️ $.requestId: documentada no schema, mas ausente na resposta

### CT14

**Operação:** `GET /products/{id}` — **status 404** (Recurso não encontrado)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
GET http://localhost:3000/products/99999
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 404, `application/json; charset=utf-8`)

```json
{
  "error": "Produto não encontrado"
}
```

**4) Possíveis erros identificados**

- ⚠️ $.details: documentada no schema, mas ausente na resposta
- ⚠️ $.requestId: documentada no schema, mas ausente na resposta

### CT15

**Operação:** `POST /purchases` — **status 201** (Compra realizada)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Authorization: Bearer <token da usuária ana@teste.com>
Content-Type: application/json

{
  "items": [
    {
      "productId": 1,
      "quantity": 1
    }
  ],
  "paymentMethod": "pix"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "userId": {
      "type": "integer"
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer"
          },
          "productName": {
            "type": "string"
          },
          "unitPrice": {
            "type": "number",
            "format": "double"
          },
          "quantity": {
            "type": "integer"
          },
          "subtotal": {
            "type": "number",
            "format": "double"
          }
        }
      }
    },
    "total": {
      "type": "number",
      "format": "double"
    },
    "paymentMethod": {
      "type": "string",
      "enum": [
        "pix",
        "cartao_credito",
        "cartao_debito",
        "boleto"
      ]
    },
    "status": {
      "type": "string",
      "enum": [
        "concluida"
      ]
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 201, `application/json; charset=utf-8`)

```json
{
  "id": 4,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "productName": "Arroz Integral 1kg",
      "unitPrice": 8.9,
      "quantity": 1,
      "subtotal": 8.9
    }
  ],
  "total": 8.9,
  "paymentMethod": "pix",
  "status": "concluida",
  "createdAt": "2026-12-03T20:15:21.875Z"
}
```

**4) Possíveis erros identificados**

Nenhum. A resposta está em conformidade com o schema.

### CT16

**Operação:** `POST /purchases` — **status 400** (Requisição inválida)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Authorization: Bearer <token da usuária ana@teste.com>
Content-Type: application/json

{
  "items": [],
  "paymentMethod": "dinheiro"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 400, `application/json; charset=utf-8`)

```json
{
  "error": "Dados da compra inválidos",
  "details": [
    "items deve ser uma lista com ao menos um produto",
    "paymentMethod deve ser um de: pix, cartao_credito, cartao_debito, boleto"
  ]
}
```

**4) Possíveis erros identificados**

- ⚠️ $.requestId: documentada no schema, mas ausente na resposta

### CT17

**Operação:** `POST /purchases` — **status 401** (Token ausente, inválido ou expirado)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Content-Type: application/json

{
  "items": [
    {
      "productId": 1,
      "quantity": 1
    }
  ],
  "paymentMethod": "pix"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 401, `application/json; charset=utf-8`)

```json
{
  "error": "Token de autenticação não informado"
}
```

**4) Possíveis erros identificados**

- ⚠️ $.details: documentada no schema, mas ausente na resposta
- ⚠️ $.requestId: documentada no schema, mas ausente na resposta

### CT18

**Operação:** `POST /purchases` — **status 404** (Recurso não encontrado)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Authorization: Bearer <token da usuária ana@teste.com>
Content-Type: application/json

{
  "items": [
    {
      "productId": 99999,
      "quantity": 1
    }
  ],
  "paymentMethod": "pix"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 404, `application/json; charset=utf-8`)

```json
{
  "error": "Não foi possível realizar a compra",
  "details": [
    "Produto 99999 não encontrado"
  ]
}
```

**4) Possíveis erros identificados**

- ⚠️ $.requestId: documentada no schema, mas ausente na resposta

### CT19

**Operação:** `POST /purchases` — **status 422** (Estoque insuficiente)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
POST http://localhost:3000/purchases
Authorization: Bearer <token da usuária ana@teste.com>
Content-Type: application/json

{
  "items": [
    {
      "productId": 8,
      "quantity": 1
    }
  ],
  "paymentMethod": "pix"
}
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 422, `application/json; charset=utf-8`)

```json
{
  "error": "Não foi possível realizar a compra",
  "details": [
    "Estoque insuficiente para \"Chocolate ao Leite 90g\" (disponível: 0, solicitado: 1)"
  ]
}
```

**4) Possíveis erros identificados**

- ⚠️ $.requestId: documentada no schema, mas ausente na resposta

### CT20

**Operação:** `GET /purchases` — **status 200** (Lista de compras)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases
Authorization: Bearer <token da usuária ana@teste.com>
```

**2) JSON Schema esperado**

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer"
      },
      "userId": {
        "type": "integer"
      },
      "items": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "productId": {
              "type": "integer"
            },
            "productName": {
              "type": "string"
            },
            "unitPrice": {
              "type": "number",
              "format": "double"
            },
            "quantity": {
              "type": "integer"
            },
            "subtotal": {
              "type": "number",
              "format": "double"
            }
          }
        }
      },
      "total": {
        "type": "number",
        "format": "double"
      },
      "paymentMethod": {
        "type": "string",
        "enum": [
          "pix",
          "cartao_credito",
          "cartao_debito",
          "boleto"
        ]
      },
      "status": {
        "type": "string",
        "enum": [
          "concluida"
        ]
      },
      "createdAt": {
        "type": "string",
        "format": "date-time"
      }
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 200, `application/json; charset=utf-8`)

```json
[
  {
    "id": 1,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "productName": "Arroz Integral 1kg",
        "unitPrice": 8.9,
        "quantity": 2,
        "subtotal": 17.8
      },
      {
        "productId": 2,
        "productName": "Feijão Carioca 1kg",
        "unitPrice": 7.5,
        "quantity": 1,
        "subtotal": 7.5
      },
      {
        "productId": 4,
        "productName": "Leite Integral 1L",
        "unitPrice": 4.99,
        "quantity": 6,
        "subtotal": 29.94
      }
    ],
    "total": 55.24,
    "paymentMethod": "pix",
    "status": "concluida",
    "createdAt": "2026-12-03T18:20:15.749Z"
  },
  {
    "id": 2,
    "userId": 1,
    "items": [
      {
        "productId": 3,
        "productName": "Café Torrado 500g",
        "unitPrice": 18.9,
        "quantity": 1,
        "subtotal": 18.9
      },
      {
        "productId": 5,
        "productName": "Azeite Extra Virgem 500ml",
        "unitPrice": 32.5,
        "quantity": 1,
        "subtotal": 32.5
      }
    ],
    "total": 51.4,
    "paymentMethod": "cartao_credito",
    "status": "concluida",
    "createdAt": "2026-12-03T18:20:15.752Z"
  },
  {
    "id": 4,
    "userId": 1,
    "items": [
      {
        "productId": 1,
        "productName": "Arroz Integral 1kg",
        "unitPrice": 8.9,
        "quantity": 1,
        "subtotal": 8.9
      }
    ],
    "total": 8.9,
    "paymentMethod": "pix",
    "status": "concluida",
    "createdAt": "2026-12-03T20:15:21.875Z"
  }
]
```

**4) Possíveis erros identificados**

Nenhum. A resposta está em conformidade com o schema.

### CT21

**Operação:** `GET /purchases` — **status 401** (Token ausente, inválido ou expirado)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 401, `application/json; charset=utf-8`)

```json
{
  "error": "Token de autenticação não informado"
}
```

**4) Possíveis erros identificados**

- ⚠️ $.details: documentada no schema, mas ausente na resposta
- ⚠️ $.requestId: documentada no schema, mas ausente na resposta

### CT22

**Operação:** `GET /purchases/{id}` — **status 200** (Compra)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/1
Authorization: Bearer <token da usuária ana@teste.com>
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "userId": {
      "type": "integer"
    },
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "productId": {
            "type": "integer"
          },
          "productName": {
            "type": "string"
          },
          "unitPrice": {
            "type": "number",
            "format": "double"
          },
          "quantity": {
            "type": "integer"
          },
          "subtotal": {
            "type": "number",
            "format": "double"
          }
        }
      }
    },
    "total": {
      "type": "number",
      "format": "double"
    },
    "paymentMethod": {
      "type": "string",
      "enum": [
        "pix",
        "cartao_credito",
        "cartao_debito",
        "boleto"
      ]
    },
    "status": {
      "type": "string",
      "enum": [
        "concluida"
      ]
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 200, `application/json; charset=utf-8`)

```json
{
  "id": 1,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "productName": "Arroz Integral 1kg",
      "unitPrice": 8.9,
      "quantity": 2,
      "subtotal": 17.8
    },
    {
      "productId": 2,
      "productName": "Feijão Carioca 1kg",
      "unitPrice": 7.5,
      "quantity": 1,
      "subtotal": 7.5
    },
    {
      "productId": 4,
      "productName": "Leite Integral 1L",
      "unitPrice": 4.99,
      "quantity": 6,
      "subtotal": 29.94
    }
  ],
  "total": 55.24,
  "paymentMethod": "pix",
  "status": "concluida",
  "createdAt": "2026-12-03T18:20:15.749Z"
}
```

**4) Possíveis erros identificados**

Nenhum. A resposta está em conformidade com o schema.

### CT23

**Operação:** `GET /purchases/{id}` — **status 400** (Requisição inválida)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/abc
Authorization: Bearer <token da usuária ana@teste.com>
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 400, `application/json; charset=utf-8`)

```json
{
  "error": "id deve ser um inteiro positivo"
}
```

**4) Possíveis erros identificados**

- ⚠️ $.details: documentada no schema, mas ausente na resposta
- ⚠️ $.requestId: documentada no schema, mas ausente na resposta

### CT24

**Operação:** `GET /purchases/{id}` — **status 401** (Token ausente, inválido ou expirado)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/1
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 401, `application/json; charset=utf-8`)

```json
{
  "error": "Token de autenticação não informado"
}
```

**4) Possíveis erros identificados**

- ⚠️ $.details: documentada no schema, mas ausente na resposta
- ⚠️ $.requestId: documentada no schema, mas ausente na resposta

### CT25

**Operação:** `GET /purchases/{id}` — **status 404** (Recurso não encontrado)  
**Resultado:** PASSOU

**1) Requisição enviada**

```http
GET http://localhost:3000/purchases/99999
Authorization: Bearer <token da usuária ana@teste.com>
```

**2) JSON Schema esperado**

```json
{
  "type": "object",
  "properties": {
    "error": {
      "type": "string"
    },
    "details": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "requestId": {
      "type": "string"
    }
  }
}
```

**3) JSON recebido no corpo da resposta** (status 404, `application/json; charset=utf-8`)

```json
{
  "error": "Compra não encontrada"
}
```

**4) Possíveis erros identificados**

- ⚠️ $.details: documentada no schema, mas ausente na resposta
- ⚠️ $.requestId: documentada no schema, mas ausente na resposta
