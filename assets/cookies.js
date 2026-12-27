/* Aviso de cookies. A escolha fica no navegador da pessoa e pode ser revista pelo rodapé.
   Hoje o site não carrega nenhum recurso opcional. Quando houver medição de uso, só carregue se:
     window.noveraCookies.permite('medicao')
   e escute o evento 'novera:cookies' para mudanças de escolha. */
(function () {
  'use strict';
  var CHAVE = 'novera-cookies';
  var base = document.currentScript.getAttribute('src').replace(/assets\/cookies\.js.*$/, '');
  var escolha = null, aviso = null, dialogo = null;
  try { escolha = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { /* sem armazenamento: o aviso volta na próxima visita */ }

  window.noveraCookies = { permite: function (tipo) { return !!(escolha && escolha[tipo] === true); } };

  function salvar(medicao) {
    escolha = { medicao: medicao };
    try { localStorage.setItem(CHAVE, JSON.stringify(escolha)); } catch (e) { /* vale só para esta página */ }
    document.dispatchEvent(new CustomEvent('novera:cookies', { detail: escolha }));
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
        '<div class="ck-op"><strong id="ck-m">Medição de uso</strong><p id="ck-md">Mostraria quais páginas são mais visitadas. Hoje não usamos nenhum.</p><input class="ck-chave" type="checkbox" role="switch" aria-labelledby="ck-m" aria-describedby="ck-md"></div>' +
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
      '<p>Utilizamos cookies para auxiliar a navegação e melhorar nossos serviços. Você pode optar por aceitar, rejeitar os cookies não necessários ou escolher quais quer autorizar. <a href="' + base + 'cookies/index.html">Saiba mais</a></p>' +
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
  if (!escolha) avisar();
})();
