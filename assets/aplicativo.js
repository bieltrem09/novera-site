/* Aplicativo em breve: mostra o aparelho quando a seção aparece. */
(function () {
  'use strict';
  var foto = document.querySelector('.app-foto');
  if (!foto || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('app-on');
  var io = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return;
    io.disconnect(); foto.classList.add('is-in');
  }, { threshold: 0.2 });
  io.observe(foto);
})();
