const fs = require('fs');
const path = require('path');
const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const { expect } = require('chai');

// Os JSON Schemas esperados vêm do próprio Swagger da API.
const swaggerPath = path.resolve(process.env.SWAGGER_PATH || 'resources/swagger.json');
const swagger = JSON.parse(fs.readFileSync(swaggerPath, 'utf8'));

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
// Formatos do OpenAPI que não restringem o valor.
ajv.addFormat('password', true);
ajv.addFormat('double', true);
ajv.addFormat('float', true);
ajv.addSchema(swagger, 'swagger');

const cache = new Map();

/** Escapa um trecho de JSON Pointer (RFC 6901). */
const pointer = (s) => s.replace(/~/g, '~0').replace(/\//g, '~1');

/** Valida um schema já compilado para a resposta (método + caminho do Swagger + status). */
function getValidator(method, swaggerPathKey, status) {
  const key = `${method} ${swaggerPathKey} ${status}`;
  if (cache.has(key)) return cache.get(key);

  const operation = swagger.paths[swaggerPathKey] && swagger.paths[swaggerPathKey][method.toLowerCase()];
  if (!operation) throw new Error(`Operação ${method.toUpperCase()} ${swaggerPathKey} não existe no Swagger`);
  if (!operation.responses[String(status)]) {
    throw new Error(`Status ${status} não documentado para ${method.toUpperCase()} ${swaggerPathKey}`);
  }

  // A resposta pode ser um $ref para components/responses: aponta direto para ela.
  const response = operation.responses[String(status)];
  const ref = response.$ref || `#/paths/${pointer(swaggerPathKey)}/${method.toLowerCase()}/responses/${status}`;
  const validate = ajv.compile({ $ref: `swagger${ref}/content/application~1json/schema` });
  cache.set(key, validate);
  return validate;
}

/**
 * Asserção principal: status esperado, Content-Type JSON e corpo
 * em conformidade com o JSON Schema documentado no Swagger.
 */
function expectResponseToMatchSchema(res, { method, path: swaggerPathKey, status }) {
  expect(res.status, `status HTTP (corpo: ${JSON.stringify(res.body)})`).to.equal(status);
  expect(res.headers['content-type'], 'Content-Type').to.match(/application\/json/);

  const validate = getValidator(method, swaggerPathKey, status);
  const valid = validate(res.body);
  const erros = (validate.errors || []).map((e) => `${e.instancePath || '$'} ${e.message}`).join('; ');
  expect(valid, `corpo fora do JSON Schema de ${method.toUpperCase()} ${swaggerPathKey} ${status}: ${erros}`).to.be.true;
}

module.exports = { expectResponseToMatchSchema, getValidator };
