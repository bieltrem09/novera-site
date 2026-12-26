/* Novera — movimento da landing e da demonstração.
   Entrada única no topo, revelações ao rolar e a barra de juros que cresce uma vez.
   O resultado da calculadora não pisca a cada tecla: quem digita vê o valor mudar, sem animação extra.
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

  // 1. Entrada do topo, uma vez só, curta e com pouco deslocamento
  var hero = pageLanding
    ? ['.hero h1', '.hero-copy > p', '.hero-actions', '.calc']
    : ['.page-head h1', '.overview', '.sim'];
  var tl = gsap.timeline({ defaults: { ease: EASE } });
  hero.forEach(function (sel, i) {
    var els = $$(sel);
    if (!els.length) return;
    tl.fromTo(els, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.07, clearProps: 'transform,opacity' }, 0.1 + i * 0.1);
  });

  // 2. Revelações ao rolar, em lotes para ficar em cascata
  if (ST) {
    var lotes = pageLanding
      ? ['.section > h2', '.about-head', '.about-col', '.not-list li', '.steps li', '.answers > *', '.faq summary', '.signup-box', '.problem-end', '.scene', '.kind', '.vs-col']
      : ['.card', '.totals', '.parc', '.stats', '.closing'];
    lotes.forEach(function (sel) {
      var els = $$(sel).filter(function (el) { return !el.closest('.hero'); });
      if (!els.length) return;
      ST.batch(els, {
        start: 'top 88%',
        once: true,
        onEnter: function (batch) {
          gsap.fromTo(batch, { opacity: 0, y: 18 }, {
            opacity: 1, y: 0, duration: 0.7, ease: EASE, stagger: 0.06, overwrite: true,
            clearProps: 'transform,opacity'
          });
        }
      });
    });

    // 2b. Barra de juros e amortização cresce da esquerda, uma única vez
    if (pageLanding && $$('.split').length) {
      gsap.fromTo('.split span', { scaleX: 0 }, {
        scaleX: 1, duration: 0.9, ease: EASE, stagger: 0.08, clearProps: 'transform',
        scrollTrigger: { trigger: '.split', start: 'top 85%', once: true }
      });
    }
  }

  // 3. Pulso nos resultados: só na demonstração. Na landing, a pessoa digita e o valor muda sem animação extra.
  var alvos = pageLanding ? [] : ['.totals .big', '.gain', '.sim-result', '.stats'];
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
