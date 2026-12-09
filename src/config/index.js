module.exports = {
  port: Number(process.env.PORT) || 3000,
  jwt: {
    // Em produção, defina JWT_SECRET como variável de ambiente.
    secret: process.env.JWT_SECRET || 'api-compras-segredo-de-desenvolvimento',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  },
  log: {
    level: process.env.LOG_LEVEL || 'debug',
    dir: process.env.LOG_DIR || 'logs',
    file: 'app.log',
  },
};
