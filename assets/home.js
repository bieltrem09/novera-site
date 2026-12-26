(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Régua de parcelas: 36 traços, cada um vale 10 parcelas (360 no total)
  var ruler = document.getElementById('ruler');
  var total = 36;
  var frag = document.createDocumentFragment();
  for (var i = 0; i < total; i++) frag.appendChild(document.createElement('i'));
  ruler.appendChild(frag);
  var tracos = ruler.children;

  // Estados do passo a passo: traços pagos (pretos) e eliminados pela antecipação (verdes)
  var estados = [
    { paid: 4, gone: 0, texto: 'Cada traço são 10 parcelas. Os pretos já foram pagos.' },
    { paid: 4, gone: 0, texto: '38 de 360 parcelas pagas. Saldo devedor de R$ 286.222,22.' },
    { paid: 4, gone: 8, juros: 'R$ 289.062', prazo: '241 parcelas', texto: 'Com R$ 300 a mais por mês, 81 parcelas do fim deixam de existir.' }
  ];
  var steps = Array.prototype.slice.call(document.querySelectorAll('.step'));
  var legenda = document.getElementById('ruler-note');

  function aplicar(idx) {
    var e = estados[idx];
    for (var k = 0; k < total; k++) {
      tracos[k].classList.toggle('paid', k < e.paid);
      tracos[k].classList.toggle('gone', k >= total - e.gone);
    }
    steps.forEach(function (s, j) { s.classList.toggle('is-on', j === idx); });
    if (legenda) legenda.textContent = e.texto;
    document.getElementById('ruler-juros').textContent = e.juros || 'R$ 386.216';
    document.getElementById('ruler-prazo').textContent = e.prazo || '322 parcelas';
  }
  aplicar(0);

  // Movimento só quando permitido e com GSAP carregado
  if (!reduce && window.gsap && window.ScrollTrigger) {
    var gsap = window.gsap;
    if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

    // Entrada do topo, uma vez só
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .fromTo('.reveal-hero', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.1);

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

    // Passo a passo: a régua muda quando cada passo chega ao centro da tela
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
