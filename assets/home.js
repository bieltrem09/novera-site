(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Movimento só quando permitido e com GSAP carregado
  if (!reduce && window.gsap && window.ScrollTrigger) {
    var gsap = window.gsap;
    if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

    // Entrada do topo, uma vez só
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .fromTo('.reveal-hero', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, root.classList.contains('abrindo') ? 1.7 : 0.1); // espera a abertura

    // Revelações ao rolar, uma vez, com pouco deslocamento
    // Em lotes: cards da mesma fileira entram um depois do outro
    window.ScrollTrigger.batch('.reveal', {
      start: 'top 88%', once: true,
      onEnter: function (lote) {
        gsap.fromTo(lote, { opacity: 0, y: 20 }, {
          opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, clearProps: 'transform'
        });
      }
    });

    // Palavras grandes: uma acende por vez enquanto a seção passa
    var palavras = gsap.utils.toArray('.word');
    var bloco = document.querySelector('.big');
    bloco.classList.add('is-seq');
    window.ScrollTrigger.create({
      trigger: bloco, start: 'top 80%', end: 'bottom 35%',
      onUpdate: function (st) {
        var ativa = Math.min(palavras.length - 1, Math.floor(st.progress * palavras.length));
        palavras.forEach(function (p, i) { p.classList.toggle('is-on', i === ativa); });
      }
    });
    palavras[0].classList.add('is-on');
  }

  // Fotos: a imagem assenta no quadro quando entra na tela
  if (!reduce && window.gsap && window.ScrollTrigger) {
    window.gsap.utils.toArray('main .photo img').forEach(function (img) {
      window.gsap.fromTo(img, { scale: 1.12 }, { scale: 1, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: img.parentNode, start: 'top 85%', once: true } });
    });
    window.gsap.fromTo('.nums li', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.12, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.nums', start: 'top 75%', once: true } });
  }

  // Cartão do topo: separa os milhares enquanto a pessoa digita
  var saldo = document.getElementById('h-saldo');
  // O valor vai depois do #, que o navegador não envia ao servidor.
  saldo.form.addEventListener('submit', function (ev) {
    if (!saldo.value) return;
    ev.preventDefault();
    location.href = 'lp/index.html#saldo=' + saldo.value;
  });
  saldo.addEventListener('input', function () {
    var d = saldo.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9);
    saldo.value = d ? Number(d).toLocaleString('pt-BR') : '';
  });

  // Tipos de contrato: abas com setas, Home e End
  var abas = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function ativar(aba, focar) {
    abas.forEach(function (a) {
      var on = a === aba;
      a.setAttribute('aria-selected', String(on));
      a.tabIndex = on ? 0 : -1;
      document.getElementById(a.getAttribute('aria-controls')).hidden = !on;
    });
    if (focar) aba.focus();
  }
  // Links do menu para um tipo de contrato já abrem a aba certa
  function abrirDoLink(hash) {
    var aba = /^#tab-/.test(hash) && document.getElementById(hash.slice(1));
    if (aba) ativar(aba, false);
  }
  abrirDoLink(location.hash);
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#tab-"]');
    if (a) abrirDoLink(a.getAttribute('href'));
  });

  abas.forEach(function (a, i) {
    a.addEventListener('click', function () { ativar(a, false); });
    a.addEventListener('keydown', function (e) {
      var j = -1;
      if (e.key === 'ArrowRight') j = (i + 1) % abas.length;
      else if (e.key === 'ArrowLeft') j = (i - 1 + abas.length) % abas.length;
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = abas.length - 1;
      if (j < 0) return;
      e.preventDefault();
      ativar(abas[j], true);
    });
  });

  // Sem movimento ou sem GSAP: tudo visível, no estado final
  if (reduce || !window.gsap || !window.ScrollTrigger) {
    document.querySelectorAll('.reveal, .reveal-hero').forEach(function (el) { el.style.opacity = 1; });
    root.classList.remove('js');
  }
})();
