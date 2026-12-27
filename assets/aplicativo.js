/* Aplicativo em breve: a rolagem traz o aparelho girando de baixo, segura no centro e leva embora por cima.
   Sem movimento (preferência do sistema) ou sem GSAP, tudo fica parado e visível. */
(function () {
  'use strict';
  var secao = document.getElementById('aplicativo'), gsap = window.gsap, ST = window.ScrollTrigger;
  if (!secao || !gsap || !ST || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ST);
  document.documentElement.classList.add('app-on');

  var palco = secao.querySelector('.app-palco'), foto = secao.querySelector('.app-foto');
  var texto = secao.querySelector('.app-texto'), fala = secao.querySelector('.app-fala'), titulo = secao.querySelector('.app-h');
  function pecas(on) { foto.classList.toggle('is-in', on); }
  function linhas(on) { titulo.classList.toggle('is-in', on); }
  var parado = { x: 0, y: 0, rotationX: 0, rotationY: 0, rotationZ: 0, scale: 1 };
  function altura(k) { return function () { return window.innerHeight * k; }; }

  var mm = gsap.matchMedia();
  // Computador: a seção fica presa na tela enquanto o aparelho chega, para e vai embora
  mm.add('(min-width: 861px) and (min-height: 620px)', function () {
    secao.classList.add('is-presa');
    gsap.timeline({
      scrollTrigger: {
        trigger: secao, start: 'top 75%', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true,
        onUpdate: function (st) { pecas(st.progress > 0.19 && st.progress < 0.93); linhas(st.progress > 0.16 && st.progress < 0.95); }
      }
    })
      .fromTo(foto, { x: 0, y: altura(0.42), rotationX: 38, rotationY: -46, rotationZ: 14, scale: 0.72, transformPerspective: 1300 },
        Object.assign({ duration: 0.36, ease: 'power1.out' }, parado), 0)
      .fromTo(foto, { opacity: 0 }, { opacity: 1, duration: 0.08, ease: 'none' }, 0.03)
      .to(foto, { y: altura(-0.72), x: -40, rotationX: -30, rotationY: 48, rotationZ: -13, scale: 0.74, duration: 0.31, ease: 'power1.in' }, 0.65)
      .to(foto, { opacity: 0, duration: 0.09, ease: 'none' }, 0.87)
      .to(fala, { x: 140, opacity: 0, duration: 0.2, ease: 'power1.in' }, 0.65)
      .to({}, { duration: 0.04 }, 0.96);
    return function () { secao.classList.remove('is-presa'); };
  });
  // Celular: sem prender a rolagem
  mm.add('(max-width: 860px), (max-height: 619px)', function () {
    gsap.timeline({
      scrollTrigger: {
        trigger: palco, start: 'top bottom', end: 'bottom top', scrub: 0.6,
        onUpdate: function (st) { pecas(st.progress > 0.24 && st.progress < 0.97); }
      }
    })
      .fromTo(foto, { x: 0, y: 90, rotationX: 34, rotationY: -40, rotationZ: 10, scale: 0.76, transformPerspective: 1100 },
        Object.assign({ duration: 0.42, ease: 'sine.out' }, parado), 0)
      .fromTo(foto, { opacity: 0 }, { opacity: 1, duration: 0.1, ease: 'none' }, 0.01)
      .to(foto, { y: -40, rotationX: -26, rotationY: 44, rotationZ: -10, scale: 0.78, duration: 0.4, ease: 'sine.in' }, 0.54)
      .to(foto, { opacity: 0, duration: 0.14, ease: 'none' }, 0.8)
      .to({}, { duration: 0.06 }, 0.94);
    gsap.to(fala, { y: -40, opacity: 0, ease: 'power1.in', scrollTrigger: { trigger: texto, start: 'bottom 32%', end: 'bottom 4%', scrub: 0.5 } });
    ST.create({ trigger: titulo, start: 'top 86%', end: 'bottom top', onToggle: function (st) { linhas(st.isActive); } });
  });

  // Foto do topo desce mais devagar enquanto a seção sobe por cima dela
  gsap.to('.hero-bg', { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
})();
