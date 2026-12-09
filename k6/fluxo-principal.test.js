// Teste de performance do fluxo principal (respostas 2XX) de todas as operações da API.
// Carga: 50 VUs simultâneos, ramp-up de 5 s. Threshold: p(95) < 200 ms (geral e por operação).
//
// Execução: k6 run k6/fluxo-principal.test.js   (ou: npm.cmd run perf)
import { sleep, fail } from 'k6';
import { options as configuracao } from './config.js';
import * as api from './helpers/api.js';
import { novoUsuario, produtoComEstoque, novaCompra } from './helpers/dados.js';
import { gerarRelatorio } from './helpers/relatorio.js';

export const options = configuracao;

// Antes da carga: garante que a API está de pé.
export function setup() {
  const { res } = api.health();
  if (res.status !== 200) fail(`API indisponível (GET /health → ${res.status}). Suba-a com "npm.cmd start".`);
}

// Cada iteração de cada VU percorre o fluxo principal completo de um cliente.
export default function () {
  api.health();

  const usuario = novoUsuario();
  const token = api.cadastrarELogar(usuario);
  if (!token) return; // falha já registrada nos checks

  api.usuarioLogado(token);

  const { json: produtos } = api.listarProdutos();
  const produto = produtoComEstoque(produtos);
  if (!produto) fail('Sem produtos com estoque para comprar. Reinicie a API para restaurar o estoque.');
  api.buscarProduto(produto.id);

  const { json: compra } = api.criarCompra(token, novaCompra(produto.id));
  api.listarCompras(token);
  if (compra && compra.id) api.buscarCompra(token, compra.id);

  sleep(1); // pausa entre iterações, simulando o tempo do usuário
}

export function handleSummary(data) {
  return gerarRelatorio(data);
}
