const fs = require('fs');
const path = require('path');
const config = require('../config');

const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const currentLevel = LEVELS[config.log.level] ?? LEVELS.debug;

const logDir = path.resolve(process.cwd(), config.log.dir);
const logFile = path.join(logDir, config.log.file);
fs.mkdirSync(logDir, { recursive: true });

// Campos que nunca devem aparecer nos logs.
const SENSITIVE_KEYS = ['password', 'senha', 'token', 'authorization'];

function sanitize(meta) {
  if (!meta || typeof meta !== 'object') return meta;
  if (meta instanceof Error) {
    return { name: meta.name, message: meta.message, stack: meta.stack };
  }
  const clean = Array.isArray(meta) ? [] : {};
  for (const [key, value] of Object.entries(meta)) {
    if (SENSITIVE_KEYS.includes(key.toLowerCase())) {
      clean[key] = '[REDACTED]';
    } else if (value && typeof value === 'object') {
      clean[key] = sanitize(value);
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

function write(level, layer, message, meta) {
  if (LEVELS[level] > currentLevel) return;

  const entry = {
    timestamp: new Date().toISOString(),
    level: level.toUpperCase(),
    layer,
    message,
    ...(meta !== undefined ? { meta: sanitize(meta) } : {}),
  };

  const metaText = entry.meta !== undefined ? ` ${JSON.stringify(entry.meta)}` : '';
  const line = `[${entry.timestamp}] [${entry.level}] [${layer}] ${message}${metaText}`;

  const out = level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
  out(line);

  // Arquivo em formato JSON Lines, fácil de filtrar por camada/nível.
  fs.appendFile(logFile, `${JSON.stringify(entry)}\n`, (err) => {
    if (err) console.error(`[LOGGER] Falha ao gravar log em arquivo: ${err.message}`);
  });
}

/**
 * Cria um logger associado a uma camada da aplicação.
 * Ex.: createLogger('SERVICE:PurchaseService')
 */
function createLogger(layer) {
  return {
    error: (message, meta) => write('error', layer, message, meta),
    warn: (message, meta) => write('warn', layer, message, meta),
    info: (message, meta) => write('info', layer, message, meta),
    debug: (message, meta) => write('debug', layer, message, meta),
  };
}

module.exports = { createLogger, logFile };
