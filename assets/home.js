(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menu do celular
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('menu');
  function fechar(devolverFoco) {
    nav.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = 'Menu';
    if (devolverFoco) btn.focus();
  }
  btn.addEventListener('click', function () {
    var aberto = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(aberto));
    btn.textContent = aberto ? 'Fechar' : 'Menu';
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) fechar(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) fechar(true);
  });

  // Régua de parcelas: 36 traços
  var ruler = document.getElementById('ruler');
  var total = 36;
  var frag = document.createDocumentFragment();
  for (var i = 0; i < total; i++) frag.appendChild(document.createElement('i'));
  ruler.appendChild(frag);
  var traços = ruler.children;

  // Estados do passo a passo: quantas parcelas já pagas e quantas saíram do fim
  // Cada traço são 10 parcelas (360 no total). Os verdes já foram pagos.
  var estados = [
    { paid: 4, gone: 0, texto: 'Cada traço são 10 parcelas. Os verdes já foram pagos.' },
    { paid: 4, gone: 0, texto: '38 de 360 parcelas pagas. Saldo devedor de R$ 286.222,22.' },
    { paid: 4, gone: 3, texto: 'Com um valor extra por mês, as parcelas do fim deixam de existir.' }
  ];
  var steps = Array.prototype.slice.call(document.querySelectorAll('.step'));
  var big = document.getElementById('ruler-big');
  var legendTxt = document.getElementById('ruler-note');

  function aplicar(idx) {
    var e = estados[idx];
    for (var k = 0; k < total; k++) {
      var t = traços[k];
      t.classList.toggle('paid', k < e.paid);
      t.classList.toggle('gone', k >= total - e.gone);
    }
    steps.forEach(function (s, j) { s.classList.toggle('is-on', j === idx); });
    if (legendTxt) legendTxt.textContent = e.texto;
  }
  aplicar(0);

  // Animações só quando o movimento é permitido
  if (!reduce && window.gsap) {
    var gsap = window.gsap;
    if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

    // Entrada única do hero
    var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.fromTo('.hero h1 .line > span', { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.09 }, 0.1)
      .fromTo('.hero-sub, .hero-cta, .hero-meta', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .9, stagger: .08 }, .45)
      .fromTo('.stage-img', { opacity: 0, scale: 1.04, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 1.4, ease: 'expo.out' }, .15)
      .fromTo('.chip', { opacity: 0, y: 28, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: .9, stagger: .14 }, .7)
      .fromTo('.chip-tag', { opacity: 0 }, { opacity: 1, duration: .6 }, 1.1)
      .fromTo('.marquee', { opacity: 0 }, { opacity: 1, duration: .6 }, .9);

    // Flutuação suave dos cartões (decorativa, sem pressa)
    gsap.to('.chip-a', { y: -10, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.6 });
    gsap.to('.chip-b', { y: 12, duration: 4.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.6 });

    // Parallax leve da imagem do hero
    gsap.to('.stage-img', {
      yPercent: -6, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    // Revelações ao rolar (uma vez, com pouco deslocamento)
    gsap.utils.toArray('.reveal').forEach(function (el) {
      gsap.fromTo(el, { opacity: 0, y: 40 }, {
        opacity: 1, y: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true }
      });
    });

    // Barras de juros e amortização
    gsap.utils.toArray('.bar i').forEach(function (bar) {
      gsap.fromTo(bar, { scaleX: 0 }, {
        scaleX: 1, duration: 1.4, ease: 'expo.out',
        scrollTrigger: { trigger: bar, start: 'top 88%', once: true }
      });
    });

    // Passo a passo: a régua fixa muda quando cada passo chega ao centro da tela
    if (window.ScrollTrigger) {
      steps.forEach(function (s, i) {
        ScrollTrigger.create({
          trigger: s, start: 'top 55%', end: 'bottom 55%',
          onEnter: function () { aplicar(i); },
          onEnterBack: function () { aplicar(i); }
        });
      });
    }
  }

  // Sem movimento ou sem GSAP: tudo visível, no estado final
  if (reduce || !window.gsap) {
    document.querySelectorAll('.reveal').forEach(function (el) { el.style.opacity = 1; });
    root.classList.remove('js');
  }
})();
