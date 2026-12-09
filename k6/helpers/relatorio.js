// Gera o relatório HTML (e um resumo no terminal) a partir do handleSummary do K6.
import { OPERACOES, P95_MAXIMO_MS } from '../config.js';

const PASTA = __ENV.PASTA_RELATORIO || 'reports/k6';

const ms = (v) => (typeof v === 'number' ? `${v.toFixed(2)} ms` : '-');
const pct = (v) => (typeof v === 'number' ? `${(v * 100).toFixed(2)}%` : '-');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function passou(metrica) {
  const t = metrica && metrica.thresholds;
  if (!t) return null;
  return Object.values(t).every((r) => r.ok);
}

/** Linhas por operação: p95, demais estatísticas, nº de requisições e checks. */
function linhasPorOperacao(data) {
  return OPERACOES.map((operacao) => {
    const duracao = data.metrics[`http_req_duration{operacao:${operacao}}`];
    const checks = Object.values(data.root_group.checks || {})
      .concat(...(data.root_group.groups || []).map((g) => Object.values(g.checks || {})))
      .filter((c) => c.name.startsWith(`${operacao} →`));
    const ok = checks.reduce((s, c) => s + c.passes, 0);
    const falhas = checks.reduce((s, c) => s + c.fails, 0);
    const v = (duracao && duracao.values) || {};
    return { operacao, v, ok, falhas, passou: passou(duracao) };
  });
}

function html(data, linhas) {
  const m = data.metrics;
  const geral = m.http_req_duration.values;
  const tudoOk = Object.values(m).every((x) => !x.thresholds || Object.values(x.thresholds).every((r) => r.ok));
  const selo = (ok) => (ok === null ? '' : ok ? '<span class="ok">PASSOU</span>' : '<span class="nok">FALHOU</span>');
  const thresholds = Object.entries(m)
    .filter(([, x]) => x.thresholds)
    .flatMap(([nome, x]) => Object.entries(x.thresholds).map(([regra, r]) => `<tr><td>${esc(nome)}</td><td>${esc(regra)}</td><td>${selo(r.ok)}</td></tr>`))
    .join('');
  const maxP95 = Math.max(P95_MAXIMO_MS, ...linhas.map((l) => l.v['p(95)'] || 0));

  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Relatório K6 – API de Compras</title>
<style>
body{font-family:system-ui,Segoe UI,Arial,sans-serif;margin:32px;color:#1f2328;background:#f6f8fa}
h1{margin:0 0 4px}h2{margin-top:32px}.sub{color:#57606a;margin-bottom:24px}
.cards{display:flex;gap:16px;flex-wrap:wrap}.card{background:#fff;border:1px solid #d0d7de;border-radius:8px;padding:16px 20px;min-width:160px}
.card b{display:block;font-size:22px;margin-top:4px}
table{border-collapse:collapse;width:100%;background:#fff;border:1px solid #d0d7de}
th,td{padding:8px 12px;border-bottom:1px solid #d0d7de;text-align:left;font-size:14px}th{background:#eaeef2}
td.n{text-align:right;font-variant-numeric:tabular-nums}
.ok{background:#dafbe1;color:#1a7f37;padding:2px 8px;border-radius:12px;font-weight:600;font-size:12px}
.nok{background:#ffebe9;color:#cf222e;padding:2px 8px;border-radius:12px;font-weight:600;font-size:12px}
.bar{position:relative;height:14px;background:#eaeef2;border-radius:3px;min-width:220px}
.bar i{position:absolute;left:0;top:0;bottom:0;border-radius:3px}
.bar s{position:absolute;top:-3px;bottom:-3px;width:2px;background:#1f2328}
</style></head><body>
<h1>Relatório de performance – API de Compras ${selo(tudoOk)}</h1>
<div class="sub">K6 · ${OPERACOES.length} operações do fluxo principal (2XX) · threshold p(95) &lt; ${P95_MAXIMO_MS} ms · gerado em ${new Date().toLocaleString('pt-BR')}</div>
<div class="cards">
<div class="card">VUs máximos<b>${m.vus_max ? m.vus_max.values.max : '-'}</b></div>
<div class="card">Iterações<b>${m.iterations ? m.iterations.values.count : '-'}</b></div>
<div class="card">Requisições<b>${m.http_reqs.values.count}</b></div>
<div class="card">Req/s<b>${m.http_reqs.values.rate.toFixed(1)}</b></div>
<div class="card">p(95) geral<b>${ms(geral['p(95)'])}</b></div>
<div class="card">Falhas HTTP<b>${pct(m.http_req_failed.values.rate)}</b></div>
<div class="card">Checks OK<b>${pct(m.checks.values.rate)}</b></div>
</div>
<h2>p(95) por operação</h2>
<table><tr><th>Operação</th><th>p(95)</th><th>p(95) × limite de ${P95_MAXIMO_MS} ms</th><th>Média</th><th>Mediana</th><th>p(90)</th><th>Máx.</th><th>Checks OK / falhas</th><th>Threshold</th></tr>
${linhas
  .map((l) => {
    const p95 = l.v['p(95)'] || 0;
    const cor = p95 < P95_MAXIMO_MS ? '#2da44e' : '#cf222e';
    return `<tr><td><code>${esc(l.operacao)}</code></td><td class="n"><b>${ms(l.v['p(95)'])}</b></td>
<td><div class="bar"><i style="width:${(p95 / maxP95) * 100}%;background:${cor}"></i><s style="left:${(P95_MAXIMO_MS / maxP95) * 100}%"></s></div></td>
<td class="n">${ms(l.v.avg)}</td><td class="n">${ms(l.v.med)}</td><td class="n">${ms(l.v['p(90)'])}</td><td class="n">${ms(l.v.max)}</td>
<td class="n">${l.ok} / ${l.falhas}</td><td>${selo(l.passou)}</td></tr>`;
  })
  .join('')}
<tr><td><b>Todas</b></td><td class="n"><b>${ms(geral['p(95)'])}</b></td><td></td><td class="n">${ms(geral.avg)}</td><td class="n">${ms(geral.med)}</td><td class="n">${ms(geral['p(90)'])}</td><td class="n">${ms(geral.max)}</td><td></td><td>${selo(passou(m.http_req_duration))}</td></tr>
</table>
<h2>Thresholds</h2>
<table><tr><th>Métrica</th><th>Regra</th><th>Resultado</th></tr>${thresholds}</table>
</body></html>`;
}

function texto(data, linhas) {
  const pad = (s, n) => String(s).padEnd(n);
  const out = ['', `  p(95) por operação (limite ${P95_MAXIMO_MS} ms)`, ''];
  for (const l of linhas) {
    out.push(`  ${l.passou ? '✓' : '✗'} ${pad(l.operacao, 22)} p95=${pad(ms(l.v['p(95)']), 12)} avg=${pad(ms(l.v.avg), 12)} req=${l.ok + l.falhas} falhas=${l.falhas}`);
  }
  const g = data.metrics.http_req_duration.values;
  out.push('', `  ${passou(data.metrics.http_req_duration) ? '✓' : '✗'} ${pad('TODAS', 22)} p95=${ms(g['p(95)'])}`);
  out.push(`  req/s=${data.metrics.http_reqs.values.rate.toFixed(1)}  falhas HTTP=${pct(data.metrics.http_req_failed.values.rate)}  checks=${pct(data.metrics.checks.values.rate)}`);
  out.push('', `  Relatório HTML: ${PASTA}/relatorio-performance.html`, '');
  return out.join('\n');
}

/** Use como handleSummary do script: grava HTML, JSON e imprime o resumo. */
export function gerarRelatorio(data) {
  const linhas = linhasPorOperacao(data);
  return {
    stdout: texto(data, linhas),
    [`${PASTA}/relatorio-performance.html`]: html(data, linhas),
    [`${PASTA}/resumo.json`]: JSON.stringify(data, null, 2),
  };
}
