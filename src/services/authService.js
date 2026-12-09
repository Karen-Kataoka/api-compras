const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('SERVICE:AuthService');

async function register({ name, email, password }) {
  logger.info('Solicitação de cadastro de usuário', { email });
  User.validateRegistration({ name, email, password });

  const normalizedEmail = email.trim().toLowerCase();
  if (userRepository.findByEmail(normalizedEmail)) {
    logger.warn('Cadastro recusado: email já utilizado', { email: normalizedEmail });
    throw new AppError('Email já cadastrado', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = userRepository.create({ name: name.trim(), email: normalizedEmail, passwordHash });

  logger.info('Usuário cadastrado com sucesso', { userId: user.id });
  return user;
}

async function login({ email, password }) {
  logger.info('Tentativa de login', { email });
  User.validateLogin({ email, password });

  const user = userRepository.findByEmail(email);
  const valid = user ? await bcrypt.compare(String(password), user.passwordHash) : false;

  if (!valid) {
    logger.warn('Login recusado: credenciais inválidas', { email });
    throw new AppError('Email ou senha inválidos', 401);
  }

  const token = jwt.sign({ sub: user.id, email: user.email }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });

  logger.info('Login realizado com sucesso', { userId: user.id });
  return { token, tokenType: 'Bearer', expiresIn: config.jwt.expiresIn, user };
}

/** Valida o token e devolve o usuário dono dele. */
function verifyToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, config.jwt.secret);
  } catch (err) {
    logger.warn('Token rejeitado', { reason: err.name });
    const message = err.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido';
    throw new AppError(message, 401);
  }

  const user = userRepository.findById(payload.sub);
  if (!user) {
    logger.warn('Token válido, mas usuário não existe mais', { userId: payload.sub });
    throw new AppError('Token inválido', 401);
  }

  logger.debug('Token validado', { userId: user.id });
  return user;
}

module.exports = { register, login, verifyToken };
