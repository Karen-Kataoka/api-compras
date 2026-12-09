const path = require('path');
const express = require('express');
const swaggerUi = require('swagger-ui-express');

const config = require('./config');
const { seed } = require('./database/seed');
const { requestLogger } = require('./middlewares/requestLogger');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');
const rootController = require('./controllers/rootController');
const healthController = require('./controllers/healthController');
const userController = require('./controllers/userController');
const productController = require('./controllers/productController');
const purchaseController = require('./controllers/purchaseController');
const { createLogger, logFile } = require('./utils/logger');

const logger = createLogger('SERVER');
const swaggerDocument = require(path.join(__dirname, '..', 'resources', 'swagger.json'));

function createApp() {
  const app = express();

  app.use(express.json());
  app.use(requestLogger);

  // Documentação
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  app.get('/api-docs.json', (req, res) => res.json(swaggerDocument));

  // Controllers (cada um registra as próprias rotas e verbos)
  app.use(rootController);
  app.use(healthController);
  app.use(userController);
  app.use(productController);
  app.use(purchaseController);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

function start() {
  seed();
  const app = createApp();

  const server = app.listen(config.port, () => {
    logger.info('API de Compras iniciada', {
      url: `http://localhost:${config.port}`,
      swagger: `http://localhost:${config.port}/api-docs`,
      health: `http://localhost:${config.port}/health`,
      logFile,
    });
  });

  const shutdown = (signal) => {
    logger.info('Encerrando servidor', { signal });
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  process.on('unhandledRejection', (reason) => logger.error('Promise rejeitada sem tratamento', { reason }));
  process.on('uncaughtException', (err) => {
    logger.error('Exceção não capturada', { error: err });
    process.exit(1);
  });

  return server;
}

if (require.main === module) {
  start();
}

module.exports = { createApp, start };
