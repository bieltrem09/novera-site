/* Perfis: abre o card com o ponteiro, clique, teclado ou link do menu (#perfil-...). */
(function () {
  'use strict';
  var itens = Array.prototype.slice.call(document.querySelectorAll('.pf'));
  if (!itens.length) return;
  var ponteiro = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 861px)');
  var espera;

  function abrir(alvo) {
    clearTimeout(espera);
    itens.forEach(function (i) {
      var on = i === alvo;
      i.classList.toggle('is-on', on);
      i.querySelector('.pf-foto').setAttribute('aria-expanded', String(on));
    });
  }
  itens.forEach(function (item) {
    var foto = item.querySelector('.pf-foto');
    foto.addEventListener('click', function () {
      // No celular, fechar o card de cima encurta a página: o card tocado continua no mesmo lugar da tela
      var antes = foto.getBoundingClientRect().top;
      abrir(item);
      var desvio = foto.getBoundingClientRect().top - antes;
      if (Math.abs(desvio) > 1) window.scrollBy({ top: desvio, behavior: 'instant' });
    });
    foto.addEventListener('pointerenter', function (e) {
      if (!ponteiro.matches || e.pointerType !== 'mouse') return;
      clearTimeout(espera);
      // Pequena espera: passar o mouse por cima, sem parar, não abre tudo no caminho
      espera = setTimeout(function () { abrir(item); }, 120);
    });
    foto.addEventListener('pointerleave', function () { clearTimeout(espera); });
  });

  function doLink(hash) {
    var item = /^#perfil-/.test(hash) && document.getElementById(hash.slice(1));
    if (item) abrir(item);
  }
  doLink(location.hash);
  window.addEventListener('hashchange', function () { doLink(location.hash); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#perfil-"]');
    if (a) doLink(a.getAttribute('href'));
  });
})();
