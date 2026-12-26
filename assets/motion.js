/* Novera — movimento da landing e da demonstração.
   Entrada única no topo, revelações ao rolar e um pulso sutil quando um resultado muda.
   Sem movimento (preferência do sistema) ou sem GSAP: a página fica no estado final. */
(function () {
  'use strict';
  var gsap = window.gsap;
  if (!gsap) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var ST = window.ScrollTrigger;
  if (ST) gsap.registerPlugin(ST);

  var EASE = 'power3.out';
  var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  var pageLanding = !!document.querySelector('.hero');

  // 1. Entrada do topo, uma vez só
  var hero = pageLanding
    ? ['.hero h1', '.hero-copy > p', '.hero-actions', '.calc']
    : ['.page-head h1', '.overview', '.sim'];
  var tl = gsap.timeline({ defaults: { ease: EASE } });
  hero.forEach(function (sel, i) {
    var els = $$(sel);
    if (!els.length) return;
    tl.fromTo(els, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, clearProps: 'transform,opacity' }, 0.1 + i * 0.12);
  });

  // 2. Revelações ao rolar, em lotes para ficar em cascata
  if (ST) {
    var lotes = pageLanding
      ? ['.section > h2', '.steps li', '.answers > *', '.faq summary', '.signup-box', '.problem-end', '.split', '.get']
      : ['.card', '.totals', '.parc', '.stats', '.closing'];
    lotes.forEach(function (sel) {
      var els = $$(sel).filter(function (el) { return !el.closest('.hero'); });
      if (!els.length) return;
      ST.batch(els, {
        start: 'top 88%',
        once: true,
        onEnter: function (batch) {
          gsap.fromTo(batch, { opacity: 0, y: 34 }, {
            opacity: 1, y: 0, duration: 0.9, ease: EASE, stagger: 0.09, overwrite: true,
            clearProps: 'transform,opacity'
          });
        }
      });
    });
  }

  // 3. Pulso sutil quando um resultado muda (simulador, saldo, juros)
  var alvos = pageLanding ? ['.results'] : ['.totals .big', '.gain', '.sim-result', '.stats'];
  var ultimo = new WeakMap();
  alvos.forEach(function (sel) {
    $$(sel).forEach(function (el) {
      if (typeof MutationObserver === 'undefined') return;
      new MutationObserver(function () {
        var agora = el.textContent;
        if (ultimo.get(el) === agora) return;
        ultimo.set(el, agora);
        gsap.fromTo(el, { y: 6, opacity: 0.55 }, { y: 0, opacity: 1, duration: 0.42, ease: 'power2.out', clearProps: 'transform,opacity' });
      }).observe(el, { childList: true, subtree: true, characterData: true });
    });
  });
})();
