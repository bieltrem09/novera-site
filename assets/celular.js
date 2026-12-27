/* Só no celular: títulos que abrem e fecham e listas com "Ver todas".
   Ao passar para uma tela maior, tudo volta ao que era. */
(function () {
  'use strict';
  var tela = window.matchMedia('(max-width: 640px)');
  var desfazer = [];
  function cada(sel, f, raiz) { Array.prototype.forEach.call((raiz || document).querySelectorAll(sel), f); }
  function mediu() { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); }

  // item: bloco inteiro; titulo: o que recebe o toque; aberto: o primeiro já vem aberto
  function abreFecha(sel, titulo, primeiroAberto) {
    cada(sel, function (item) {
      var t = item.querySelector(titulo);
      if (!t || t.parentNode !== item) return;
      var irmaos = Array.prototype.filter.call(item.parentNode.children, function (x) { return x.matches(sel); });
      var aberto = primeiroAberto && irmaos[0] === item;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'cel-b';
      while (t.firstChild) b.appendChild(t.firstChild);
      t.appendChild(b); t.classList.add('cel-titulo');
      item.classList.add('cel-item');
      function por(on) { b.setAttribute('aria-expanded', String(on)); item.classList.toggle('is-fechado', !on); }
      por(aberto);
      b.addEventListener('click', function () {
        item.classList.add('is-mexido');
        por(b.getAttribute('aria-expanded') !== 'true');
        mediu();
      });
      desfazer.push(function () {
        while (b.firstChild) t.appendChild(b.firstChild);
        b.remove(); t.classList.remove('cel-titulo');
        item.classList.remove('cel-item', 'is-fechado', 'is-mexido');
      });
    });
  }

  // Mostra só parte da lista e um botão para o resto
  function verTodas(lista, itens, fica, rotulo) {
    lista = document.querySelector(lista);
    if (!lista) return;
    var extras = Array.prototype.filter.call(lista.querySelectorAll(itens), function (_, i) { return fica.indexOf(i) < 0; });
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'cel-mais';
    function por(on) {
      extras.forEach(function (x) { x.classList.toggle('is-fora', !on); });
      b.setAttribute('aria-expanded', String(on));
      b.textContent = on ? 'Ver menos' : rotulo;
    }
    extras.forEach(function (x) { x.classList.add('cel-extra'); });
    por(false);
    lista.parentNode.insertBefore(b, lista.nextSibling);
    b.addEventListener('click', function () {
      var antes = b.getBoundingClientRect().top, on = b.getAttribute('aria-expanded') !== 'true';
      extras.forEach(function (x) { x.classList.add('is-mexido'); });
      por(on);
      // Ao recolher, o botão continua debaixo do dedo
      if (!on) window.scrollBy({ top: b.getBoundingClientRect().top - antes, behavior: 'instant' });
      mediu();
    });
    desfazer.push(function () {
      b.remove();
      extras.forEach(function (x) { x.classList.remove('cel-extra', 'is-fora', 'is-mexido'); });
    });
  }

  // Demonstração: a tabela é refeita a cada ação, então os detalhes são montados de novo
  function demonstracao() {
    var corpo = document.getElementById('t-body'), contratos = document.getElementById('contracts');
    if (!corpo || !contratos) return;
    function linhas() {
      Array.prototype.forEach.call(corpo.children, function (tr) {
        if (tr.querySelector('.cel-ver')) return;
        var tds = tr.children, juros = tds[3];
        [tds[3], tds[4], tds[5]].forEach(function (td) { td.classList.add('cel-det'); });
        var td = document.createElement('td'), b = document.createElement('button');
        td.className = 'cel-ver';
        b.type = 'button'; b.className = 'cel-b'; b.textContent = 'Juros e saldo';
        b.setAttribute('aria-label', 'Juros e saldo da parcela ' + tds[0].textContent);
        b.setAttribute('aria-expanded', 'false');
        b.addEventListener('click', function () { b.setAttribute('aria-expanded', String(tr.classList.toggle('is-aberta'))); });
        td.appendChild(b); tr.insertBefore(td, juros);
      });
    }
    function mostrarEscolhido() {
      var on = contratos.querySelector('[aria-pressed="true"]');
      if (on) contratos.scrollLeft = on.offsetLeft - contratos.offsetLeft - 12;
    }
    var o1 = new MutationObserver(linhas), o2 = new MutationObserver(mostrarEscolhido);
    linhas(); mostrarEscolhido();
    o1.observe(corpo, { childList: true }); o2.observe(contratos, { childList: true });
    desfazer.push(function () {
      o1.disconnect(); o2.disconnect();
      cada('.cel-ver', function (x) { x.remove(); }, corpo);
      cada('.cel-det', function (x) { x.classList.remove('cel-det'); }, corpo);
      cada('.is-aberta', function (x) { x.classList.remove('is-aberta'); }, corpo);
    });
  }

  function montar() {
    // site
    verTodas('#o-que-e .acc', 'details', [0, 1, 2, 3], 'Ver tudo o que ela faz');
    abreFecha('.nums > li', 'h3', true);
    abreFecha('.compare > .sys', 'h3', true);
    verTodas('.evo-list', '.evo-row', [0, 2, 4], 'Ver mais parcelas');
    verTodas('#perguntas .acc', 'details', [0, 1, 2, 3, 4], 'Ver todas as perguntas');
    // landing
    abreFecha('.about-cols > .about-col', 'h3', true);
    abreFecha('.steps > li', 'h3', true);
    abreFecha('.not-list > li', 'h3', true);
    abreFecha('.answers > div', 'dt', true);
    verTodas('#faq > div', 'details', [0, 1, 2, 3, 4], 'Ver todas as perguntas');
    demonstracao();
    // rodapé
    abreFecha('.foot-cols > nav', 'h3', false);
  }
  function ajustar() {
    if (tela.matches) { if (!desfazer.length) montar(); }
    else { desfazer.forEach(function (f) { f(); }); desfazer = []; }
    mediu();
  }
  ajustar();
  tela.addEventListener('change', ajustar);
})();
