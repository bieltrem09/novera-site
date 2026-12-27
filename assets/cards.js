/* Marca cada card com .is-in quando ele entra na tela, uma vez. */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var cards = document.querySelectorAll('.kind, .vs-col, .evo-row, .fan, .etapas');
  if (!cards.length) return;
  document.documentElement.classList.add('cards-on');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.25 });
  cards.forEach(function (c) { io.observe(c); });
})();
