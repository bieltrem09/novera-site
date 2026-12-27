/* Vera: conversa de exemplo com respostas prontas. Também liga as bordas em barras e a abertura no celular. */
(function () {
  'use strict';
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raiz = document.documentElement;

  function aoVer(el, limite, fazer) {
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect(); fazer(el);
    }, { threshold: limite });
    io.observe(el);
  }
  function marcar(el) { el.classList.add('is-in'); }

  var tela = document.querySelector('.tela'), denovo = document.querySelector('.mao-de-novo');
  if (reduz || !('IntersectionObserver' in window)) {
    denovo.hidden = true;
  } else {
    raiz.classList.add('borda-on', 'vera-on', 'tela-on');
    Array.prototype.forEach.call(document.querySelectorAll('.borda'), function (b) { aoVer(b, 0.4, marcar); });
    aoVer(document.querySelector('.vr-nome'), 0.6, marcar);
    aoVer(tela, 0.45, function () { tela.classList.add('is-aberta'); });
    denovo.addEventListener('click', function () {
      tela.classList.remove('is-aberta');
      tela.getBoundingClientRect(); // reinicia a animação
      tela.classList.add('is-aberta');
    });
  }

  var chat = document.querySelector('.vr-chat'), fala = chat.querySelector('.vr-fala');
  var botoes = Array.prototype.slice.call(chat.querySelectorAll('[data-p]'));
  var ocupada = false;

  function rolar(alvo) {
    // Mostra a pergunta no alto, para a resposta ser lida do começo
    fala.scrollTo({ top: alvo.offsetTop - fala.offsetTop - 16, behavior: reduz ? 'auto' : 'smooth' });
  }
  function msg(classe) {
    var d = document.createElement('div');
    d.className = 'vr-msg is-nova' + (classe ? ' ' + classe : '');
    return d;
  }
  function travar(on) {
    ocupada = on;
    chat.classList.toggle('is-pensando', on);
    botoes.forEach(function (b) { b.setAttribute('aria-disabled', String(on)); });
  }
  function perguntar(b) {
    if (ocupada) return;
    travar(true);
    var eu = msg('vr-eu');
    eu.textContent = b.textContent;
    fala.appendChild(eu);
    var espera = msg('vr-pontos');
    espera.setAttribute('aria-hidden', 'true');
    espera.innerHTML = '<i></i><i></i><i></i>';
    fala.appendChild(espera);
    rolar(eu);
    setTimeout(function () {
      var r = msg();
      r.appendChild(document.querySelector('template[data-r="' + b.getAttribute('data-p') + '"]').content.cloneNode(true));
      fala.replaceChild(r, espera);
      rolar(eu);
      travar(false);
    }, reduz ? 0 : 1100);
  }
  botoes.forEach(function (b) { b.addEventListener('click', function () { perguntar(b); }); });
  fala.scrollTop = 0;
})();
