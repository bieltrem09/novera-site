/* Navegação: menus com clique, ponteiro e teclado; lista do celular; linha inferior ao rolar. */
(function () {
  'use strict';
  var nv = document.querySelector('.nv');
  if (!nv) return;
  var toggle = nv.querySelector('.nv-toggle');
  var itens = Array.prototype.slice.call(nv.querySelectorAll('.nv-item')).filter(function (i) { return i.querySelector('.nv-panel'); });
  var largo = window.matchMedia('(min-width: 1081px)');
  var ponteiro = window.matchMedia('(hover: hover) and (pointer: fine)');
  var espera;
  nv.classList.add('is-ready');

  function botao(item) { return item.querySelector('.nv-link'); }
  function abrir(alvo) {
    clearTimeout(espera);
    itens.forEach(function (i) {
      var on = i === alvo;
      i.classList.toggle('is-open', on);
      botao(i).setAttribute('aria-expanded', String(on));
    });
  }
  function lista(on) {
    nv.classList.toggle('is-open', on);
    toggle.setAttribute('aria-expanded', String(on));
    toggle.setAttribute('aria-label', on ? 'Fechar menu' : 'Abrir menu');
    document.documentElement.style.overflow = on ? 'hidden' : '';
    if (!on) abrir(null);
  }

  itens.forEach(function (item) {
    var porPonteiro = false;
    botao(item).addEventListener('click', function () {
      // O ponteiro já abriu o menu: o primeiro clique não deve fechá-lo.
      if (porPonteiro) { porPonteiro = false; return; }
      abrir(item.classList.contains('is-open') ? null : item);
    });
    item.addEventListener('pointerenter', function (e) {
      if (!largo.matches || !ponteiro.matches || e.pointerType !== 'mouse') return;
      if (!item.classList.contains('is-open')) porPonteiro = true;
      abrir(item);
    });
    item.addEventListener('pointerleave', function (e) {
      if (!largo.matches || e.pointerType !== 'mouse') return;
      porPonteiro = false;
      clearTimeout(espera);
      espera = setTimeout(function () { abrir(null); }, 140);
    });
    item.addEventListener('focusout', function (e) {
      if (largo.matches && item.classList.contains('is-open') && e.relatedTarget && !item.contains(e.relatedTarget)) abrir(null);
    });
  });

  toggle.addEventListener('click', function () { lista(!nv.classList.contains('is-open')); });
  nv.addEventListener('click', function (e) { if (e.target.closest('a')) lista(false); });
  document.addEventListener('click', function (e) { if (largo.matches && !nv.contains(e.target)) abrir(null); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (nv.classList.contains('is-open')) { lista(false); toggle.focus(); return; }
    var aberto = nv.querySelector('.nv-item.is-open');
    if (aberto) { if (aberto.contains(document.activeElement)) botao(aberto).focus(); abrir(null); }
  });
  largo.addEventListener('change', function () { lista(false); });

  function rolou() { nv.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', rolou, { passive: true });
  rolou();
})();
