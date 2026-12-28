/* Aviso de cookies. A escolha fica no navegador da pessoa e pode ser revista pelo rodapé.
   A medição de uso (Google Analytics) só é carregada neste site e só depois do sim. Enquanto GA
   estiver vazio, nada é carregado. Ao preencher, atualize também as páginas de cookies e privacidade. */
(function () {
  'use strict';
  var CHAVE = 'novera-cookies';
  var GA = ''; // código do Google Analytics (G-...)
  var VERSAO = 2; // aumente se a finalidade da medição mudar: quem aceitou antes é perguntado de novo
  var escolha = null, aviso = null, dialogo = null, carregado = false;
  function ler() {
    escolha = null;
    try { escolha = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { /* sem armazenamento: o aviso volta na próxima visita */ }
    if (GA && escolha && escolha.medicao && escolha.v !== VERSAO) escolha = null;
  }
  ler();

  window.noveraCookies = { permite: function (tipo) { return !!(escolha && escolha[tipo] === true); } };

  function medir() {
    if (!GA || location.hostname !== 'meunovera.com.br') return;
    var sim = window.noveraCookies.permite('medicao');
    window['ga-disable-' + GA] = !sim;
    if (!sim) { apagarGa(); return; }
    if (carregado) return;
    carregado = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    window.gtag('config', GA, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: 'none', // o cookie não chega ao app.meunovera.com.br
      cookie_expires: 15552000, // 180 dias
      cookie_update: false,
      page_location: endereco(),
      page_referrer: document.referrer.split(/[?#]/)[0]
    });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA);
    document.head.appendChild(s);
  }
  // Endereço sem # e sem parâmetros, a não ser os de campanha: nada do que a pessoa digita vai junto
  function endereco() {
    var p = new URLSearchParams(location.search), q = new URLSearchParams();
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { if (p.get(k)) q.set(k, p.get(k)); });
    return location.origin + location.pathname + (q.toString() ? '?' + q : '');
  }
  function apagarGa() {
    document.cookie.split(';').forEach(function (c) {
      var nome = c.split('=')[0].trim();
      if (!/^_ga(_|$)/.test(nome)) return;
      document.cookie = nome + '=; Max-Age=0; path=/';
      document.cookie = nome + '=; Max-Age=0; path=/; domain=' + location.hostname;
    });
  }

  function salvar(medicao) {
    escolha = { medicao: medicao, v: GA ? VERSAO : undefined };
    try { localStorage.setItem(CHAVE, JSON.stringify(escolha)); } catch (e) { /* vale só para esta página */ }
    document.dispatchEvent(new CustomEvent('novera:cookies', { detail: escolha }));
    medir();
    if (dialogo && dialogo.open) dialogo.close();
    if (!aviso) return;
    var a = aviso; aviso = null;
    a.classList.add('is-fora');
    setTimeout(function () { a.remove(); }, 300);
  }

  function preferencias() {
    if (!dialogo) {
      dialogo = document.createElement('dialog');
      dialogo.className = 'ck-dialogo';
      dialogo.setAttribute('aria-labelledby', 'ck-titulo');
      dialogo.innerHTML =
        '<h2 id="ck-titulo">Preferências de cookies</h2>' +
        '<p>Escolha o que a Novera pode guardar neste navegador.</p>' +
        '<div class="ck-op"><strong>Necessários</strong><em>Sempre ativos</em><p>Lembram esta escolha e os contratos que você digitou na demonstração.</p></div>' +
        '<div class="ck-op"><strong id="ck-m">Medição de uso</strong><p id="ck-md">' + (GA ? 'Mostra quais páginas são mais visitadas, com o Google Analytics. Só funciona se você permitir.' : 'Mostraria quais páginas são mais visitadas. Hoje não usamos nenhum.') + '</p><input class="ck-chave" type="checkbox" role="switch" aria-labelledby="ck-m" aria-describedby="ck-md"></div>' +
        '<div class="ck-acoes"><button class="ck-b" type="button" data-fechar>Cancelar</button><button class="ck-b is-verde" type="button" data-salvar>Salvar escolha</button></div>';
      document.body.appendChild(dialogo);
      dialogo.querySelector('[data-fechar]').addEventListener('click', function () { dialogo.close(); });
      dialogo.querySelector('[data-salvar]').addEventListener('click', function () { salvar(dialogo.querySelector('.ck-chave').checked); });
      dialogo.addEventListener('click', function (e) { if (e.target === dialogo) dialogo.close(); });
    }
    dialogo.querySelector('.ck-chave').checked = window.noveraCookies.permite('medicao');
    dialogo.showModal();
  }

  function avisar() {
    aviso = document.createElement('section');
    aviso.className = 'ck is-fora';
    aviso.setAttribute('aria-label', 'Aviso de cookies');
    aviso.innerHTML =
      '<p>' + (GA ? 'Com a sua permissão, usamos o Google Analytics para saber quais páginas são mais visitadas. O que você digita não é enviado para ele. Você pode aceitar, rejeitar ou mudar de ideia depois.' : 'Utilizamos cookies para auxiliar a navegação e melhorar nossos serviços. Você pode optar por aceitar, rejeitar os cookies não necessários ou escolher quais quer autorizar.') + ' <a href="/cookies/">Saiba mais</a></p>' +
      '<div class="ck-acoes"><button class="ck-b is-texto" type="button" data-g>Gerenciar</button><button class="ck-b" type="button" data-r>Rejeitar</button><button class="ck-b is-verde" type="button" data-a>Aceitar</button></div>';
    aviso.querySelector('[data-g]').addEventListener('click', preferencias);
    aviso.querySelector('[data-r]').addEventListener('click', function () { salvar(false); });
    aviso.querySelector('[data-a]').addEventListener('click', function () { salvar(true); });
    // Logo no começo da página, para quem navega por teclado ou leitor de tela
    var pular = document.querySelector('.skip');
    document.body.insertBefore(aviso, pular ? pular.nextSibling : document.body.firstChild);
    aviso.getBoundingClientRect();
    aviso.classList.remove('is-fora');
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cookies]');
    if (b && window.HTMLDialogElement) { e.preventDefault(); preferencias(); }
  });
  // Escolha mudada em outra aba, ou página que volta pelo botão Voltar
  window.addEventListener('storage', function (e) { if (e.key === CHAVE || e.key === null) { ler(); medir(); } });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { ler(); medir(); } });
  medir();
  if (!escolha) avisar();
})();
