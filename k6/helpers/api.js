// Uma função por operação da API, reutilizáveis entre scripts de performance.
import { requisicao } from './http.js';

export const health = () => requisicao('GET', 'GET /health', '/health');

export const registrarUsuario = (usuario) =>
  requisicao('POST', 'POST /users/register', '/users/register', { body: usuario, statusEsperado: 201 });

export const login = (email, password) =>
  requisicao('POST', 'POST /users/login', '/users/login', { body: { email, password } });

export const usuarioLogado = (token) => requisicao('GET', 'GET /users/me', '/users/me', { token });

export const listarProdutos = () => requisicao('GET', 'GET /products', '/products');

export const buscarProduto = (id) => requisicao('GET', 'GET /products/:id', `/products/${id}`);

export const criarCompra = (token, compra) =>
  requisicao('POST', 'POST /purchases', '/purchases', { body: compra, token, statusEsperado: 201 });

export const listarCompras = (token) => requisicao('GET', 'GET /purchases', '/purchases', { token });

export const buscarCompra = (token, id) => requisicao('GET', 'GET /purchases/:id', `/purchases/${id}`, { token });

/** Cadastra um usuário novo e faz login com ele. Devolve o token JWT. */
export function cadastrarELogar(usuario) {
  registrarUsuario(usuario);
  const { json } = login(usuario.email, usuario.password);
  return json && json.token;
}
