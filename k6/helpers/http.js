import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from '../config.js';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

/** Monta os parâmetros da requisição: headers, token Bearer e a tag "operacao". */
function params(operacao, token) {
  const headers = { ...JSON_HEADERS };
  if (token) headers.Authorization = `Bearer ${token}`;
  return { headers, tags: { operacao } };
}

/**
 * Envia a requisição e confere o status esperado.
 * Devolve a resposta e o corpo já convertido de JSON (ou null).
 */
export function requisicao(metodo, operacao, caminho, { body, token, statusEsperado = 200 } = {}) {
  const res = http.request(metodo, `${BASE_URL}${caminho}`, body ? JSON.stringify(body) : null, params(operacao, token));

  check(res, { [`${operacao} → ${statusEsperado}`]: (r) => r.status === statusEsperado }, { operacao });

  let json = null;
  try {
    json = res.json();
  } catch (_) {
    // corpo vazio ou não-JSON: json fica null
  }
  return { res, json };
}
