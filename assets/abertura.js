/* Abertura do site: um toque, uma tecla ou a roda do mouse encerra na hora. */
(function () {
  'use strict';
  var r = document.documentElement;
  if (!r.classList.contains('abrindo')) return;
  function fim() { r.classList.remove('abrindo'); }
  ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(function (e) { window.addEventListener(e, fim, { once: true, passive: true }); });
})();
