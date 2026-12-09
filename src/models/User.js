const AppError = require('../utils/AppError');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class User {
  constructor({ id, name, email, passwordHash, createdAt }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.passwordHash = passwordHash;
    this.createdAt = createdAt || new Date().toISOString();
  }

  /** Valida os dados de entrada do cadastro (antes do hash da senha). */
  static validateRegistration({ name, email, password }) {
    const errors = [];
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      errors.push('name é obrigatório e deve ter ao menos 2 caracteres');
    }
    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
      errors.push('email é obrigatório e deve ser válido');
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      errors.push('password é obrigatório e deve ter ao menos 6 caracteres');
    }
    if (errors.length) throw new AppError('Dados de cadastro inválidos', 400, errors);
  }

  static validateLogin({ email, password }) {
    if (!email || !password) {
      throw new AppError('email e password são obrigatórios', 400);
    }
  }

  /** Representação pública: nunca expõe o hash da senha. */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      createdAt: this.createdAt,
    };
  }
}

module.exports = User;
