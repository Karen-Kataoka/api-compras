// Geração de dados de teste a partir da massa em k6/data/massa.json.
const massa = JSON.parse(open('../data/massa.json'));

/** Usuário com e-mail único por VU e iteração (o cadastro não aceita e-mail repetido). */
export function novoUsuario() {
  const { nome, prefixoEmail, dominioEmail, senha } = massa.usuario;
  const sufixo = `${__VU}-${__ITER}-${Date.now()}`;
  return { name: nome, email: `${prefixoEmail}-${sufixo}@${dominioEmail}`, password: senha };
}

/**
 * Escolhe o produto com mais estoque, para a compra não falhar por falta de estoque
 * (as compras dos testes baixam o estoque do banco em memória).
 */
export function produtoComEstoque(produtos) {
  const disponiveis = (produtos || []).filter((p) => p.stock >= massa.compra.quantidade);
  if (!disponiveis.length) return null;
  return disponiveis.reduce((maior, p) => (p.stock > maior.stock ? p : maior));
}

/** Corpo de uma compra de 1 unidade do produto, com forma de pagamento variada. */
export function novaCompra(produtoId) {
  const formas = massa.compra.formasPagamento;
  return {
    items: [{ productId: produtoId, quantity: massa.compra.quantidade }],
    paymentMethod: formas[(__VU + __ITER) % formas.length],
  };
}
