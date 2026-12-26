/* Novera — motor de cálculo de financiamentos (Price e SAC).
   Funciona no navegador (window.Novera) e no Node (require). Valores em reais. */
(function (root) {
  'use strict';

  // Converte taxa anual efetiva (%) em taxa mensal (fração).
  function taxaMensal(anualPct) {
    return Math.pow(1 + anualPct / 100, 1 / 12) - 1;
  }

  /* opts: { valor, taxa (fração a.m.), prazo (meses), sistema: 'price'|'sac',
             extraMensal (R$ amortizado a mais todo mês, reduz o prazo) } */
  function simular(opts) {
    var valor = +opts.valor, i = +opts.taxa, n = Math.round(+opts.prazo);
    var sistema = opts.sistema === 'sac' ? 'sac' : 'price';
    var extra = Math.max(0, +opts.extraMensal || 0);
    if (!(valor > 0) || !(n > 0) || !(i >= 0)) throw new RangeError('valor, taxa ou prazo inválido');

    var parcelaPrice = i === 0 ? valor / n : valor * i / (1 - Math.pow(1 + i, -n));
    var amortSac = valor / n;
    var saldo = valor, linhas = [], totalPago = 0, totalJuros = 0;

    for (var k = 1; k <= n && saldo > 0.005; k++) {
      var juros = saldo * i;
      var amort = sistema === 'sac' ? amortSac : parcelaPrice - juros;
      amort = Math.min(amort, saldo);
      if (k === n) amort = saldo;
      var parcela = amort + juros;
      var antecipado = Math.min(extra, saldo - amort);
      saldo = saldo - amort - antecipado;
      if (saldo < 0.005) saldo = 0;
      totalPago += parcela + antecipado;
      totalJuros += juros;
      linhas.push({ n: k, parcela: parcela, juros: juros, amortizacao: amort, extra: antecipado, saldo: saldo });
    }

    return { linhas: linhas, prazo: linhas.length, totalPago: totalPago, totalJuros: totalJuros,
             primeiraParcela: linhas[0].parcela, ultimaParcela: linhas[linhas.length - 1].parcela };
  }

  // Compara o contrato sem e com amortização extra mensal.
  function economia(opts) {
    var base = simular(Object.assign({}, opts, { extraMensal: 0 }));
    var novo = simular(opts);
    return { base: base, novo: novo,
             juros: base.totalJuros - novo.totalJuros,
             meses: base.prazo - novo.prazo };
  }

  var brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  var brl0 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

  // "2 anos e 3 meses"
  function duracao(meses) {
    var a = Math.floor(meses / 12), m = meses % 12, p = [];
    if (a) p.push(a + (a === 1 ? ' ano' : ' anos'));
    if (m) p.push(m + (m === 1 ? ' mês' : ' meses'));
    return p.join(' e ') || '0 meses';
  }

  var api = { taxaMensal: taxaMensal, simular: simular, economia: economia, duracao: duracao,
              brl: function (v) { return brl.format(v); }, brl0: function (v) { return brl0.format(v); } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Novera = api;
})(typeof window !== 'undefined' ? window : this);
