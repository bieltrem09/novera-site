/* Rodapé da Novera: monta a palavra, sorteia as letras uma vez quando o rodapé aparece,
   com um brilho ao passar o ponteiro. Sem movimento (preferência do sistema) ou sem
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

  // Sem movimento: a palavra já está no lugar
  if (!podeAnimar) return;

  // Com movimento: as letras sobem uma vez, quando a palavra chega à tela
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
  }

  var observador = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      if (e.isIntersecting && e.intersectionRatio >= 0.4) {
        tocar();
        observador.disconnect();
      }
    });
  }, { threshold: [0, 0.4, 1] });
  observador.observe(word);
})();
