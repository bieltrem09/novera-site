(function () {
  'use strict';
  var N = window.Novera;
  var KEY = 'novera-demo-v1';
  var PER = window.matchMedia('(max-width: 860px)').matches ? 4 : 12;
  var $ = function (id) { return document.getElementById(id); };
  var SVG = 'http://www.w3.org/2000/svg';

  /* ---------- datas (ISO local, sem fuso) ---------- */
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function parseIso(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function addMonths(s, k) {
    var d = parseIso(s), t = new Date(d.getFullYear(), d.getMonth() + k, 1);
    var last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
    t.setDate(Math.min(d.getDate(), last));
    return iso(t);
  }
  function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function daysTo(s) { return Math.round((parseIso(s) - today()) / 864e5); }
  function fmtDate(s) { return parseIso(s).toLocaleDateString('pt-BR'); }
  function fmtMonth(s) { return parseIso(s).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }).replace('.', '').replace(' de ', ' '); }
  function pct(v) { return v.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%'; }

  /* ---------- dados ---------- */
  function sample() {
    function mk(id, nome, tipo, valor, taxa, prazo, sistema, pagas, emDias) {
      var d = today(); d.setDate(d.getDate() + emDias);
      var prox = iso(d);
      // vencimento de cada parcela é calculado a partir da primeira (âncora)
      return { id: id, nome: nome, tipo: tipo, valor: valor, taxa: taxa, prazo: prazo, sistema: sistema, pagas: pagas, anchor: prox, anchorN: pagas };
    }
    return [
      mk('apto', 'Apartamento Vila Mariana', 'Imóvel', 320000, 10.5, 360, 'sac', 38, 6),
      mk('carro', 'Carro hatch 1.0', 'Veículo', 68000, 22, 48, 'price', 17, -3),
      mk('pessoal', 'Empréstimo pessoal', 'Empréstimo', 18000, 42, 24, 'price', 9, 19)
    ];
  }
  function valid(c) {
    return c && typeof c.id === 'string' && typeof c.nome === 'string' && typeof c.tipo === 'string' &&
      c.valor > 0 && c.valor <= 5e7 && c.taxa >= 0 && c.taxa <= 200 &&
      c.prazo % 1 === 0 && c.prazo >= 1 && c.prazo <= 420 && c.pagas % 1 === 0 && c.pagas >= 0 && c.pagas <= c.prazo &&
      c.anchorN % 1 === 0 && /^\d{4}-\d{2}-\d{2}$/.test(c.anchor) && (c.sistema === 'sac' || c.sistema === 'price');
  }
  function load() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(v) && v.every(valid)) return v;
    } catch (e) { /* armazenamento indisponível ou corrompido: usa o exemplo */ }
    return sample();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* segue só em memória */ } }

  var list = load();
  var sel = list[0] ? list[0].id : null;
  var EXTRA_INICIAL = 500, extra = EXTRA_INICIAL, page = 0, undoFn = null, chartData = null, cursor = null;

  function current() { return list.filter(function (c) { return c.id === sel; })[0]; }
  function dueDate(c, n) { return addMonths(c.anchor, n - 1 - c.anchorN); }
  function calc(c) {
    var i = N.taxaMensal(c.taxa);
    var full = N.simular({ valor: c.valor, taxa: i, prazo: c.prazo, sistema: c.sistema });
    var saldo = c.pagas ? (full.linhas[c.pagas - 1] ? full.linhas[c.pagas - 1].saldo : 0) : c.valor;
    var rest = full.linhas.slice(c.pagas);
    return { i: i, full: full, saldo: saldo, rest: rest, rem: rest.length,
      juros: rest.reduce(function (s, l) { return s + l.juros; }, 0) };
  }
  function simulate(c, k) {
    return N.economia({ valor: k.saldo, taxa: k.i, prazo: k.rem, sistema: c.sistema, extraMensal: extra });
  }

  /* ---------- DOM ---------- */
  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var a in attrs) e.setAttribute(a, attrs[a]);
    if (text != null) e.textContent = text;
    return e;
  }
  function svg(tag, attrs, text) {
    var e = document.createElementNS(SVG, tag);
    for (var a in attrs) e.setAttribute(a, attrs[a]);
    if (text != null) e.textContent = text;
    return e;
  }
  var ICONS = {
    late: 'M7 1 13.5 13H.5zM7 5.5v3.2M7 10.8v.2',
    soon: 'M7 1.2a5.8 5.8 0 1 0 0 11.6A5.8 5.8 0 0 0 7 1.2zM7 4v3.3l2.2 1.4',
    later: 'M2 3h10v9.5H2zM2 6h10M5 1.5v3M9 1.5v3',
    done: 'M2 7.5 5.5 11 12 3.5'
  };
  function status(date) {
    var d = daysTo(date), kind, text;
    if (d < 0) { kind = 'late'; text = 'Atrasada há ' + (-d) + (d === -1 ? ' dia' : ' dias'); }
    else if (d === 0) { kind = 'soon'; text = 'Vence hoje'; }
    else if (d <= 10) { kind = 'soon'; text = 'Vence em ' + d + (d === 1 ? ' dia' : ' dias'); }
    else { kind = 'later'; text = 'A vencer'; }
    return badge(kind, text);
  }
  function badge(kind, text) {
    var s = el('span', { class: 'status ' + kind });
    var i = svg('svg', { viewBox: '0 0 14 14', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'aria-hidden': 'true' });
    i.appendChild(svg('path', { d: ICONS[kind] }));
    s.appendChild(i); s.appendChild(document.createTextNode(text));
    return s;
  }

  /* ---------- visão geral e lista ---------- */
  function renderOverview() {
    var saldo = 0, juros = 0, valor = 0, next = [];
    list.forEach(function (c) {
      var k = calc(c);
      saldo += k.saldo; juros += k.juros; valor += c.valor;
      if (k.rem) next.push({ c: c, l: k.rest[0], date: dueDate(c, c.pagas + 1) });
    });
    var q = valor ? (valor - saldo) / valor * 100 : 0;
    $('ov-saldo').textContent = N.brl(saldo);
    $('ov-juros').textContent = N.brl(juros);
    $('ov-pct').textContent = pct(q);
    $('ov-prog').value = q;
    var ul = $('ov-next'); ul.textContent = '';
    next.sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, 4).forEach(function (x) {
      var li = el('li'), b = el('button', { type: 'button', 'data-id': x.c.id });
      b.appendChild(el('span', { class: 'n' }, x.c.nome));
      b.appendChild(el('span', { class: 'v num' }, N.brl(x.l.parcela)));
      b.appendChild(el('span', { class: 'd num' }, 'Parcela ' + x.l.n + ' · ' + fmtDate(x.date)));
      b.appendChild(status(x.date));
      b.addEventListener('click', function () { select(x.c.id); $('d-h').scrollIntoView(); });
      li.appendChild(b); ul.appendChild(li);
    });
    if (!next.length) ul.appendChild(el('li', { class: 'muted' }, 'Nenhuma parcela em aberto.'));
  }
  function renderContracts() {
    var box = $('contracts'); box.textContent = '';
    list.forEach(function (c) {
      var k = calc(c);
      var b = el('button', { type: 'button', class: 'contract-btn', 'aria-pressed': String(c.id === sel), 'data-id': c.id });
      b.appendChild(el('strong', {}, c.nome));
      b.appendChild(el('span', {}, c.tipo + ' · ' + (c.sistema === 'sac' ? 'SAC' : 'Price') + ' · ' + c.pagas + ' de ' + c.prazo + ' pagas'));
      b.appendChild(el('span', { class: 's num' }, k.rem ? 'Saldo ' + N.brl(k.saldo) : 'Quitado'));
      b.addEventListener('click', function () { select(c.id); });
      box.appendChild(b);
    });
    $('empty').hidden = !!list.length;
  }

  /* ---------- detalhe ---------- */
  function renderDetail() {
    var c = current();
    $('detail').hidden = !c;
    if (!c) return;
    var k = calc(c);
    $('d-h').textContent = c.nome;
    $('d-sub').textContent = c.tipo + ' · ' + N.brl(c.valor) + ' financiados · ' + pct(c.taxa) + ' ao ano · ' + (c.sistema === 'sac' ? 'SAC' : 'Price');
    var st = $('d-stats'); st.textContent = '';
    [['Saldo devedor', N.brl(k.saldo)],
     ['Próxima parcela', k.rem ? N.brl(k.rest[0].parcela) : 'Quitado'],
     ['Juros ainda a pagar', N.brl(k.juros)],
     ['Parcelas pagas', c.pagas + ' de ' + c.prazo],
     ['Última parcela', fmtMonth(dueDate(c, c.prazo))]].forEach(function (p) {
      var d = el('div'); d.appendChild(el('dt', {}, p[0])); d.appendChild(el('dd', { class: 'num' }, p[1])); st.appendChild(d);
    });
    var max = k.rem ? Math.max(500, Math.ceil(k.rest[0].parcela * 2 / 500) * 500) : 0;
    $('ex-range').max = max;
    $('ex-range').disabled = $('ex-num').disabled = !k.rem;
    $('ex-num').max = Math.ceil(k.saldo);
    var r = $('ruler'); r.textContent = '';
    for (var n = 0; n < c.prazo; n++) r.appendChild(el('i'));
    renderSim(false);
    renderTable();
  }
  function renderSim(fromInput) {
    var c = current(); if (!c) return;
    var k = calc(c), r = k.rem ? simulate(c, k) : null;
    extra = Math.min(extra, Math.ceil(k.saldo));
    if (!fromInput) $('ex-num').value = extra;
    $('ex-range').value = extra;
    $('ex-range').setAttribute('aria-valuetext', N.brl(extra) + ' por mês');
    var meses = r ? r.meses : 0, juros = r ? Math.max(0, r.juros) : 0;
    var keep = c.pagas + (r ? r.novo.prazo : 0);
    var marks = $('ruler').children;
    for (var n = 0; n < marks.length; n++) marks[n].className = n < c.pagas ? 'paid' : n >= keep ? 'saved' : '';
    $('s-juros').textContent = N.brl(juros);
    $('s-meses').textContent = N.duracao(meses);
    $('s-note').textContent = !r ? 'Este contrato já está quitado.' :
      'Calculado sobre o saldo de ' + N.brl(k.saldo) + ' e as ' + k.rem + ' parcelas restantes. Término previsto em ' + fmtMonth(dueDate(c, keep)) + '. Simulação sem tarifas, seguros ou correção.';
    var text = c.pagas + ' parcelas pagas, ' + (keep - c.pagas) + ' em aberto e ' + meses + ' eliminadas pela amortização, de um total de ' + c.prazo + '.';
    $('ruler-text').textContent = text;
    $('s-live').textContent = fromInput ? 'Economia de ' + N.brl(juros) + ' em juros; prazo reduzido em ' + N.duracao(meses) + '.' : '';
    var base = r ? [k.saldo].concat(r.base.linhas.map(function (l) { return l.saldo; })) : [0];
    var novo = r && extra > 0 ? [k.saldo].concat(r.novo.linhas.map(function (l) { return l.saldo; })) : null;
    chartData = { base: base, novo: novo, c: c };
    cursor = null;
    $('leg-extra').hidden = !novo;
    renderChart();
    renderChartTable();
  }

  /* ---------- gráfico ---------- */
  function monthAt(x) { return fmtMonth(dueDate(chartData.c, chartData.c.pagas + Math.max(x, 1))); }
  function valAt(a, x) { return x < a.length ? a[x] : 0; }
  function compact(v) { return v >= 1000 ? 'R$ ' + (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : 'R$ ' + Math.round(v); }
  function niceStep(v) { var p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
  var geo = null;
  function renderChart() {
    var box = $('plot'), W = box.clientWidth, H = 280;
    $('tip').hidden = true;
    if (!W || !chartData) return;
    box.textContent = '';
    var d = chartData, n = d.base.length - 1;
    if (!n) { box.appendChild(el('p', { class: 'muted' }, 'Sem saldo devedor: contrato quitado.')); box.setAttribute('aria-label', 'Contrato quitado, sem saldo devedor.'); return; }
    var L = 70, R = 12, T = 12, B = 30, step = niceStep(d.base[0] / 4), top = Math.ceil(d.base[0] / step) * step;
    var X = function (x) { return L + x / n * (W - L - R); };
    var Y = function (v) { return T + (1 - v / top) * (H - T - B); };
    var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, height: H, 'aria-hidden': 'true' });
    for (var v = 0; v <= top + 1e-6; v += step) {
      s.appendChild(svg('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: '#dce1ee' }));
      s.appendChild(svg('text', { x: L - 8, y: Y(v) + 4, 'text-anchor': 'end' }, compact(v)));
    }
    var ticks = W < 500 ? 2 : 4, last = -1;
    for (var t = 0; t <= ticks; t++) {
      var x = Math.round(n * t / ticks); if (x === last) continue; last = x;
      s.appendChild(svg('text', { x: X(x), y: H - 8, 'text-anchor': t === 0 ? 'start' : t === ticks ? 'end' : 'middle' }, monthAt(x)));
    }
    function path(a, color, dash) {
      var p = a.map(function (val, x) { return (x ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(val).toFixed(1); }).join('');
      var at = { d: p, fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-linejoin': 'round' };
      if (dash) at['stroke-dasharray'] = '7 4';
      s.appendChild(svg('path', at));
    }
    path(d.base, '#2447e0');
    if (d.novo) path(d.novo, '#0c7a55', true);
    var cross = svg('g', { visibility: 'hidden' });
    cross.appendChild(svg('line', { y1: T, y2: H - B, stroke: '#4a5470' }));
    cross.appendChild(svg('circle', { r: 4.5, fill: '#2447e0', stroke: '#fff', 'stroke-width': 2 }));
    cross.appendChild(svg('circle', { r: 4.5, fill: '#0c7a55', stroke: '#fff', 'stroke-width': 2 }));
    s.appendChild(cross);
    box.appendChild(s);
    geo = { X: X, Y: Y, L: L, R: R, W: W, n: n, cross: cross };
    box.setAttribute('aria-label', 'Gráfico de linhas do saldo devedor, de ' + N.brl(d.base[0]) + ' até zero em ' + monthAt(n) +
      (d.novo ? '. Com amortização extra, o saldo zera em ' + monthAt(d.novo.length - 1) + '.' : '.') + ' Use as setas para percorrer os meses.');
  }
  function point(x) {
    if (!geo || !chartData || chartData.base.length < 2) return;
    x = Math.max(0, Math.min(geo.n, x)); cursor = x;
    var d = chartData, ch = geo.cross.childNodes, px = geo.X(x);
    geo.cross.setAttribute('visibility', 'visible');
    ch[0].setAttribute('x1', px); ch[0].setAttribute('x2', px);
    ch[1].setAttribute('cx', px); ch[1].setAttribute('cy', geo.Y(d.base[x]));
    ch[2].setAttribute('visibility', d.novo ? 'inherit' : 'hidden');
    if (d.novo) { ch[2].setAttribute('cx', px); ch[2].setAttribute('cy', geo.Y(valAt(d.novo, x))); }
    var tip = $('tip'); tip.textContent = ''; tip.hidden = false;
    tip.appendChild(el('strong', {}, x ? monthAt(x) : 'Hoje'));
    tip.appendChild(el('div', { class: 'num' }, 'Sem extra: ' + N.brl(d.base[x])));
    if (d.novo) tip.appendChild(el('div', { class: 'num' }, 'Com extra: ' + N.brl(valAt(d.novo, x))));
    var left = px + 12; if (left + 230 > geo.W) left = px - 242;
    tip.style.left = Math.max(0, left) + 'px';
  }
  function unpoint() { $('tip').hidden = true; if (geo) geo.cross.setAttribute('visibility', 'hidden'); }
  function renderChartTable() {
    var d = chartData, t = el('table'), head = el('tr'), body = el('tbody');
    t.appendChild(el('caption', { class: 'sr-only' }, 'Saldo devedor a cada 12 meses'));
    ['Quando', 'Sem extra'].concat(d.novo ? ['Com extra'] : []).forEach(function (h) { head.appendChild(el('th', { scope: 'col' }, h)); });
    var th = el('thead'); th.appendChild(head); t.appendChild(th);
    var n = d.base.length - 1, xs = [];
    for (var x = 0; x < n; x += 12) xs.push(x);
    xs.push(n);
    if (d.novo && xs.indexOf(d.novo.length - 1) < 0) xs.push(d.novo.length - 1);
    xs.sort(function (a, b) { return a - b; }).forEach(function (x) {
      var tr = el('tr');
      tr.appendChild(el('td', {}, x ? monthAt(x) : 'Hoje'));
      tr.appendChild(el('td', {}, N.brl(d.base[x])));
      if (d.novo) tr.appendChild(el('td', {}, N.brl(valAt(d.novo, x))));
      body.appendChild(tr);
    });
    t.appendChild(body);
    $('chart-table').textContent = ''; $('chart-table').appendChild(t);
  }

  /* ---------- tabela de parcelas ---------- */
  function renderTable() {
    var c = current(), k = calc(c), lines = k.full.linhas, pages = Math.ceil(lines.length / PER);
    page = Math.max(0, Math.min(page, pages - 1));
    var body = $('t-body'); body.textContent = '';
    $('t-cap').textContent = 'Parcelas de ' + c.nome;
    lines.slice(page * PER, page * PER + PER).forEach(function (l) {
      var paid = l.n <= c.pagas, date = dueDate(c, l.n), tr = el('tr', l.n === c.pagas + 1 ? { class: 'is-next' } : {});
      [['Parcela nº', l.n], ['Vencimento', fmtDate(date)], ['Valor', N.brl(l.parcela)], ['Juros', N.brl(l.juros)],
       ['Amortização', N.brl(l.amortizacao)], ['Saldo depois', N.brl(l.saldo)]].forEach(function (p) {
        tr.appendChild(el('td', { 'data-label': p[0] }, p[1]));
      });
      var s = el('td', { 'data-label': 'Situação' });
      s.appendChild(paid ? badge('done', 'Paga') : status(date));
      tr.appendChild(s);
      var a = el('td', { 'data-label': 'Ação' });
      if (l.n === c.pagas + 1) {
        var b = el('button', { type: 'button', class: 'btn btn-primary btn-sm', id: 'act-pay', 'aria-label': 'Marcar como paga a parcela ' + l.n }, 'Marcar como paga');
        b.addEventListener('click', pay); a.appendChild(b);
      } else if (l.n === c.pagas) {
        var u = el('button', { type: 'button', class: 'btn btn-ghost btn-sm', id: 'act-unpay', 'aria-label': 'Desfazer pagamento da parcela ' + l.n }, 'Desfazer');
        u.addEventListener('click', unpay); a.appendChild(u);
      }
      tr.appendChild(a); body.appendChild(tr);
    });
    $('pg-info').textContent = 'Parcelas ' + (page * PER + 1) + ' a ' + Math.min(lines.length, (page + 1) * PER) + ' de ' + lines.length;
    $('pg-prev').disabled = page === 0;
    $('pg-next').disabled = page >= pages - 1;
  }

  /* ---------- ações ---------- */
  function render() { renderOverview(); renderContracts(); renderDetail(); }
  function goToNext() { var c = current(); page = c ? Math.floor(Math.min(c.pagas, c.prazo - 1) / PER) : 0; }
  function select(id) {
    if (id !== sel) { sel = id; extra = EXTRA_INICIAL; }
    goToNext(); render();
    var b = document.querySelector('.contract-btn[aria-pressed="true"]');
    if (b) b.focus({ preventScroll: true });
  }
  function toast(msg, undo) {
    undoFn = undo;
    $('toast').hidden = false; $('toast-msg').textContent = msg;
    $('toast-undo').hidden = !undo;
    document.body.classList.add('has-toast');
  }
  function closeToast() { $('toast').hidden = true; undoFn = null; document.body.classList.remove('has-toast'); }
  function setPaid(id, value) {
    var c = list.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    c.pagas = Math.max(0, Math.min(c.prazo, value));
    sel = id; goToNext(); save(); render();
  }
  function focusAct(first, second) {
    var b = $(first) || $(second);
    if (b) b.focus({ preventScroll: true });
  }
  function pay() {
    var c = current(), id = c.id, before = c.pagas;
    setPaid(id, before + 1);
    focusAct('act-pay', 'act-unpay');
    toast('Parcela ' + (before + 1) + ' de ' + c.nome + ' marcada como paga.', function () { setPaid(id, before); focusAct('act-pay'); });
  }
  function unpay() {
    var c = current(), id = c.id, before = c.pagas;
    setPaid(id, before - 1);
    focusAct('act-pay');
    toast('Pagamento da parcela ' + before + ' desfeito.', function () { setPaid(id, before); focusAct('act-pay', 'act-unpay'); });
  }
  function replaceList(next, id, msg) {
    var old = list.slice(), oldSel = sel;
    list = next; sel = id; extra = EXTRA_INICIAL; goToNext(); save(); render();
    toast(msg, function () { list = old; sel = oldSel; goToNext(); save(); render(); $('btn-add').focus(); });
  }

  $('toast-undo').addEventListener('click', function () { var f = undoFn; closeToast(); if (f) f(); });
  $('toast-close').addEventListener('click', closeToast);
  $('btn-restore').addEventListener('click', function () {
    var s = sample();
    replaceList(s, s[0].id, 'Exemplo restaurado.');
  });
  $('btn-remove').addEventListener('click', function () {
    var c = current();
    var next = list.filter(function (x) { return x !== c; });
    replaceList(next, next[0] ? next[0].id : null, 'Contrato ' + c.nome + ' removido.');
    $('toast-undo').focus();
  });
  $('pg-prev').addEventListener('click', function () { page--; renderTable(); if ($('pg-prev').disabled) $('pg-next').focus(); });
  $('pg-next').addEventListener('click', function () { page++; renderTable(); if ($('pg-next').disabled) $('pg-prev').focus(); });

  $('ex-range').addEventListener('input', function () { extra = +this.value; $('ex-num').value = extra; renderSim(true); });
  $('ex-num').addEventListener('input', function () { extra = Math.max(0, +this.value || 0); renderSim(true); });
  $('ex-num').addEventListener('change', function () { this.value = extra; });

  var plot = $('plot');
  function fromPointer(e) {
    if (!geo) return;
    var r = plot.getBoundingClientRect();
    point(Math.round((e.clientX - r.left - geo.L) / (geo.W - geo.L - geo.R) * geo.n));
  }
  plot.addEventListener('pointermove', fromPointer);
  plot.addEventListener('pointerdown', fromPointer);
  plot.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') unpoint(); });
  plot.addEventListener('blur', unpoint);
  plot.addEventListener('keydown', function (e) {
    var step = e.shiftKey ? 12 : 1, x = cursor == null ? 0 : cursor;
    if (e.key === 'ArrowRight') point(x + step);
    else if (e.key === 'ArrowLeft') point(x - step);
    else if (e.key === 'Home') point(0);
    else if (e.key === 'End') point(1e9);
    else if (e.key === 'Escape') unpoint();
    else return;
    e.preventDefault();
    if (!$('tip').hidden) $('s-live').textContent = $('tip').innerText.replace(/\n/g, '. ');
  });
  var lastW = 0;
  new ResizeObserver(function () { if (plot.clientWidth !== lastW) { lastW = plot.clientWidth; renderChart(); } }).observe(plot);

  document.addEventListener('keydown', function () { document.body.classList.add('kbd'); }, true);
  document.addEventListener('pointerdown', function () { document.body.classList.remove('kbd'); }, true);

  /* ---------- formulário ---------- */
  var dlg = $('dlg'), form = $('form'), tried = false;
  var FIELDS = ['nome', 'valor', 'taxa', 'prazo', 'pagas', 'venc'];
  function num(s) {
    s = String(s).replace(/R\$|%|\s/g, '');
    if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    return /^\d+(\.\d+)?$/.test(s) ? +s : NaN;
  }
  function errors() {
    var v = {}, e = {};
    FIELDS.forEach(function (f) { v[f] = $('f-' + f).value.trim(); });
    var valor = num(v.valor), taxa = num(v.taxa), prazo = num(v.prazo), pagas = num(v.pagas);
    if (!v.nome) e.nome = 'Informe um nome para identificar o contrato.';
    if (!(valor >= 100 && valor <= 5e7)) e.valor = 'Digite um valor entre R$ 100 e R$ 50 milhões.';
    if (!(taxa >= 0 && taxa <= 200)) e.taxa = 'Digite uma taxa anual de 0 a 200.';
    if (!(prazo >= 1 && prazo <= 420 && prazo % 1 === 0)) e.prazo = 'Digite de 1 a 420 meses.';
    if (!(pagas >= 0 && pagas % 1 === 0 && (e.prazo || pagas <= prazo))) e.pagas = 'Digite um número inteiro, de 0 até o prazo total.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v.venc) || +v.venc.slice(0, 4) < 2000 || +v.venc.slice(0, 4) > 2100) e.venc = 'Escolha a data do próximo vencimento.';
    return { e: e, data: { nome: v.nome, tipo: $('f-tipo').value, sistema: $('f-sistema').value, valor: valor, taxa: taxa, prazo: prazo, pagas: pagas, anchor: v.venc, anchorN: pagas } };
  }
  function show(field, msg) {
    var i = $('f-' + field);
    $('e-' + field).textContent = msg || '';
    if (msg) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', 'e-' + field); }
    else { i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); }
  }
  FIELDS.forEach(function (f) {
    $('f-' + f).addEventListener('blur', function () { if (this.value.trim() || tried) show(f, errors().e[f]); });
    $('f-' + f).addEventListener('input', function () { if (this.hasAttribute('aria-invalid')) show(f, errors().e[f]); });
  });
  $('btn-add').addEventListener('click', function () {
    form.reset(); tried = false;
    FIELDS.forEach(function (f) { show(f, ''); });
    var d = today(); d.setDate(d.getDate() + 30); $('f-venc').value = iso(d);
    dlg.showModal(); $('f-nome').focus();
  });
  $('f-cancel').addEventListener('click', function () { dlg.close(); });
  form.addEventListener('submit', function (ev) {
    ev.preventDefault(); tried = true;
    var r = errors(), first = null;
    FIELDS.forEach(function (f) { show(f, r.e[f]); if (r.e[f] && !first) first = f; });
    if (first) { $('f-' + first).focus(); return; }
    r.data.id = 'c' + Date.now().toString(36);
    dlg.close();
    replaceList(list.concat([r.data]), r.data.id, 'Contrato ' + r.data.nome + ' adicionado.');
    var b = document.querySelector('.contract-btn[aria-pressed="true"]');
    if (b) b.focus();
  });

  goToNext();
  render();
})();
