/* Rodapé da Novera: monta a palavra, sorteia as letras uma vez quando o rodapé aparece,
   acende o status e mantém o horário de Brasília. Sem movimento (preferência do sistema) ou sem
   Web Animations API, tudo fica no estado final. */
(function () {
  'use strict';
  var foot = document.querySelector('.site-foot');
  if (!foot) return;

  var EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var podeAnimar = !reduce && typeof Element !== 'undefined' && typeof Element.prototype.animate === 'function' && 'IntersectionObserver' in window;

  // Ano atual no texto legal
  var ano = foot.querySelector('[data-year]');
  if (ano) ano.textContent = String(new Date().getFullYear());

  // Palavra gigante: uma letra por <span>, para subir uma a uma
  var word = foot.querySelector('.foot-wordmark');
  var row = word.querySelector('.wm-row');
  var texto = word.getAttribute('data-word') || '';
  var letras = [];
  Array.prototype.forEach.call(texto, function (ch) {
    var g = document.createElement('span');
    g.className = 'wm-g';
    g.setAttribute('aria-hidden', 'true');
    var s = document.createElement('span');
    s.className = 'wm-glyph';
    s.textContent = ch;
    g.appendChild(s);
    row.appendChild(g);
    letras.push(g);
  });

  // Glint: um brilho verde-limão passa pela letra sob o ponteiro (só com ponteiro fino)
  if (podeAnimar) {
    letras.forEach(function (g) {
      g.addEventListener('pointerenter', function () {
        var glyph = g.firstChild;
        if (glyph.getAnimations && glyph.getAnimations().length) return;
        glyph.animate(
          [{ backgroundPosition: '0% 0%' }, { backgroundPosition: '100% 0%' }],
          { duration: 640, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' }
        );
      });
    });
  }

  // Horário de Brasília, atualizado a cada minuto
  var relogio = foot.querySelector('[data-clock]');
  var fmt = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'America/Sao_Paulo' });
  function atualizarHora() {
    if (relogio) relogio.textContent = fmt.format(new Date());
  }
  atualizarHora();
  setInterval(atualizarHora, 30000);

  var status = foot.querySelector('.foot-status');

  function acender() {
    status.classList.add('is-lit');
    if (relogio && podeAnimar) {
      relogio.animate(
        [{ transform: 'translateY(100%)' }, { transform: 'translateY(0%)' }],
        { duration: 380, easing: EASE, fill: 'backwards' }
      );
    }
  }

  // Sem movimento: tudo aparece de uma vez
  if (!podeAnimar) {
    status.classList.add('is-lit');
    return;
  }

  // Com movimento: as letras sobem uma vez, quando metade do rodapé está na tela
  word.classList.add('wm-pending');
  var tocou = false;
  function tocar() {
    if (tocou) return;
    tocou = true;
    word.classList.remove('wm-pending');
    letras.forEach(function (g, i) {
      g.animate(
        [{ transform: 'translateY(110%)' }, { transform: 'translateY(0%)' }],
        { duration: 620, delay: 300 + i * 70, easing: EASE, fill: 'backwards' }
      );
    });
    var fim = 300 + (letras.length - 1) * 70 + 620;
    setTimeout(acender, fim + 500);
  }

  var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (e.isIntersecting && e.intersectionRatio >= 0.5) {
        tocar();
        observador.disconnect();
      }
    });
  }, { threshold: [0, 0.5, 1] });
  observador.observe(foot);
})();
