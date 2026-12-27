/* Textos animados: títulos palavra por palavra, troca de palavra no topo e contagem do saldo.
   Sem movimento (preferência do sistema), nada é alterado. */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('texto-on');

  function aoVer(els, fazer, limite) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        fazer(e.target);
      });
    }, { threshold: limite, rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(els, function (el) { io.observe(el); });
  }

  // Títulos de seção. O título em si não se move, só as palavras dentro dele.
  var titulos = Array.prototype.filter.call(document.querySelectorAll('main h2'), function (h) {
    return !h.closest('.hero, dialog, .signup-box') && !h.classList.contains('big') && !h.children.length;
  });
  titulos.forEach(function (h) {
    var palavras = h.textContent.trim().split(/\s+/);
    h.classList.remove('reveal');
    h.textContent = '';
    palavras.forEach(function (p, i) {
      var fora = document.createElement('span'), dentro = document.createElement('span');
      fora.className = 'pal'; dentro.textContent = p;
      dentro.style.setProperty('--i', i);
      fora.appendChild(dentro);
      if (i) h.appendChild(document.createTextNode(' '));
      h.appendChild(fora);
    });
  });
  aoVer(titulos, function (h) { h.classList.add('is-dito'); }, 0.2);

  // Topo: uma volta pelos tipos de contrato, e para na palavra inicial
  var gira = document.querySelector('.gira');
  if (gira) {
    var opcoes = gira.children, atual = 0;
    var passo = function () {
      var antes = opcoes[atual];
      atual = (atual + 1) % opcoes.length;
      Array.prototype.forEach.call(opcoes, function (o) { o.classList.remove('saiu'); });
      antes.classList.remove('is-on'); antes.classList.add('saiu');
      opcoes[atual].classList.add('is-on');
      if (atual) setTimeout(passo, 1500);
    };
    setTimeout(passo, document.documentElement.classList.contains('abrindo') ? 3600 : 1900);
  }

  // Saldo do celular: conta até o valor quando aparece
  aoVer(document.querySelectorAll('[data-conta]'), function (el) {
    var fim = Number(el.getAttribute('data-conta')), inicio;
    requestAnimationFrame(function quadro(t) {
      if (inicio === undefined) inicio = t;
      var p = Math.min(1, (t - inicio) / 1400);
      el.textContent = 'R$ ' + Math.round(fim * (1 - Math.pow(1 - p, 4))).toLocaleString('pt-BR');
      if (p < 1) requestAnimationFrame(quadro);
    });
  }, 0.5);
})();
