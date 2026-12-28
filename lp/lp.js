/* Lista de espera no Supabase (tabela e função em banco/001_lista_de_espera.sql).
   A chave é a publicável, feita para ficar no site: ela só permite entrar na lista, nunca ler.
   Endereço vazio = modo de demonstração: nada é enviado nem guardado. */
const FORM_ENDPOINT = 'https://jsppbzovidufqgjeznwm.supabase.co/rest/v1/rpc/entrar_na_lista';
const FORM_CHAVE = 'sb_publishable_qf6FjeRNLB11n5Clfajtcw_VsbIt3dv';
const POLITICA = '2026-12-28'; // versão da política de privacidade aceita no formulário

(function () {
  'use strict';
  var N = window.Novera;
  var $ = function (id) { return document.getElementById(id); };

  /* Calculadora */
  var calc = $('calc-form'), ruler = $('c-ruler'), range = $('c-range');
  var fields = { saldo: $('c-saldo'), juros: $('c-juros'), meses: $('c-meses'), extra: $('c-extra') };
  var rules = {
    saldo: { min: 1000, max: 100000000, msg: 'Informe um saldo devedor entre R$ 1.000 e R$ 100.000.000.' },
    juros: { min: 0, max: 100, msg: 'Informe juros ao ano entre 0 e 100%.' },
    meses: { min: 1, max: 420, int: true, msg: 'Informe os meses restantes, de 1 a 420.' },
    extra: { min: 0, max: 10000000, msg: 'Informe o valor extra por mês (use 0 se não houver).' }
  };
  var liveTimer;

  // Aceita "200.000", "200000,50" e "10.5".
  function parse(text) {
    var t = text.replace(/R\$|%|\s/g, '');
    if (t.indexOf(',') > -1) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
    return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
  }

  function update() {
    var v = {}, error = '';
    Object.keys(fields).forEach(function (k) {
      var r = rules[k], n = parse(fields[k].value);
      var bad = !(n >= r.min && n <= r.max) || (r.int && n % 1 !== 0);
      fields[k].setAttribute('aria-invalid', String(!!bad));
      if (bad && !error) error = r.msg;
      v[k] = n;
    });
    $('c-erro').textContent = error;
    $('c-result').hidden = !!error;
    if (error) return;

    var e = N.economia({ valor: v.saldo, taxa: N.taxaMensal(v.juros), prazo: v.meses, extraMensal: v.extra });
    var meses = N.duracao(e.meses), juros = N.brl0(Math.max(0, e.juros));
    $('r-meses').textContent = meses;
    $('r-juros').textContent = juros;

    var total = e.base.prazo;
    while (ruler.children.length < total) ruler.appendChild(document.createElement('i'));
    while (ruler.children.length > total) ruler.removeChild(ruler.lastChild);
    for (var i = 0; i < total; i++) ruler.children[i].className = i < e.novo.prazo ? '' : 'saved';

    clearTimeout(liveTimer);
    liveTimer = setTimeout(function () {
      $('c-live').textContent = meses + ' a menos e ' + juros + ' em juros que deixam de ser pagos.';
    }, 600);
  }

  // Valor vindo do cartão do site principal: #saldo=200.000 (não chega ao servidor)
  var vindo = parse((location.hash.match(/^#saldo=([\d.]+)$/) || [])[1] || '');
  if (vindo) { history.replaceState(null, '', '#calc'); $('calc').scrollIntoView(); }
  if (vindo >= rules.saldo.min && vindo <= rules.saldo.max) fields.saldo.value = vindo.toLocaleString('pt-BR');

  calc.addEventListener('input', function (ev) {
    if (ev.target === range) fields.extra.value = Number(range.value).toLocaleString('pt-BR');
    else if (ev.target === fields.extra) range.value = parse(fields.extra.value) || 0;
    update();
  });
  calc.addEventListener('submit', function (ev) { ev.preventDefault(); });
  update();

  /* Formulário */
  var form = $('lead-form'), submit = $('f-submit');
  var checks = [
    ['f-nome', 'e-nome', function (el) { return el.value.trim().length >= 2 ? '' : 'Escreva seu nome.'; }],
    ['f-email', 'e-email', function (el) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim()) ? '' : 'Escreva um e-mail válido, como nome@exemplo.com.'; }],
    ['f-tipo', 'e-tipo', function (el) { return el.value ? '' : 'Escolha o tipo de financiamento.'; }],
    ['f-consent', 'e-consent', function (el) { return el.checked ? '' : 'Marque a autorização para podermos entrar em contato.'; }]
  ];

  function check(c) {
    var el = $(c[0]), msg = c[2](el);
    $(c[1]).textContent = msg;
    el.setAttribute('aria-invalid', String(!!msg));
    return !msg;
  }

  // Depois que um erro aparece, revalida enquanto a pessoa corrige.
  checks.forEach(function (c) {
    var el = $(c[0]);
    var again = function () { if (el.getAttribute('aria-invalid') === 'true') check(c); };
    el.addEventListener('input', again);
    el.addEventListener('change', again);
  });

  function done(title, text) {
    form.hidden = true;
    form.reset();
    $('f-done-title').textContent = title;
    $('f-done-text').textContent = text;
    $('f-done').hidden = false;
    $('f-done').focus();
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (submit.disabled) return;
    var invalid = checks.filter(function (c) { return !check(c); });
    if (invalid.length) { $(invalid[0][0]).focus(); return; }
    $('f-falha').textContent = '';

    if (!FORM_ENDPOINT) {
      done('Modo de demonstração: seus dados não foram enviados',
           'O formulário está preenchido corretamente, mas ainda não há um servidor para recebê-lo. Nada foi guardado.');
      return;
    }

    submit.disabled = true;
    submit.textContent = 'Enviando…';
    var abort = new AbortController();
    var timeout = setTimeout(function () { abort.abort(); }, 15000);
    fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: FORM_CHAVE },
      signal: abort.signal,
      body: JSON.stringify({ nome: $('f-nome').value.trim(), email: $('f-email').value.trim(),
                             tipo: $('f-tipo').value, consentimento: true, politica: POLITICA, site: $('f-site').value })
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      done('Você está na lista de acesso antecipado', 'Vamos escrever para o e-mail informado quando houver novidade.');
    }).catch(function () {
      $('f-falha').textContent = 'Não foi possível enviar seus dados. Tente de novo ou escreva para novera.app.contato@gmail.com.';
    }).finally(function () {
      clearTimeout(timeout);
      submit.disabled = false;
      submit.textContent = 'Quero acesso antecipado';
    });
  });
  submit.disabled = false;
})();
