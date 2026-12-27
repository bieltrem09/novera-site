/* CONTATOS DA NOVERA: preencha aqui e o rodapé das três páginas se atualiza sozinho.
   Campo vazio não aparece no site. */
window.NOVERA_CONTATO = {
  email: 'novera.app.contato@gmail.com',
  telefone: '5519982088364', // só números, com 55 e DDD
  whatsapp: '',   // só números, com 55 e DDD: '5511999999999'
  // Redes sociais: nome do perfil sem @, por exemplo 'novera'. Vazio, o logo aparece com "Em breve"; preenchido, vira link.
  // Instagram e TikTok já estão escritos como link nas quatro páginas (para o Google ler); se mudar o nome, troque lá também.
  instagram: 'meunovera',
  tiktok: 'novera_controle',
  youtube: ''
};

(function () {
  'use strict';
  var c = window.NOVERA_CONTATO, lista = document.querySelector('[data-contato]');
  var base = { instagram: 'https://www.instagram.com/', tiktok: 'https://www.tiktok.com/@', youtube: 'https://www.youtube.com/@' };
  Array.prototype.forEach.call(document.querySelectorAll('[data-rede]'), function (el) {
    var rede = el.getAttribute('data-rede'), perfil = c[rede];
    if (!perfil) return;
    var a = document.createElement('a');
    a.className = el.className;
    a.href = base[rede] + encodeURIComponent(perfil); a.target = '_blank'; a.rel = 'noopener';
    while (el.firstChild) a.appendChild(el.firstChild);
    a.lastElementChild.textContent = '@' + perfil;
    el.parentNode.replaceChild(a, el);
  });
  if (!lista) return;

  function link(texto, href, externo) {
    var a = document.createElement('a');
    a.textContent = texto; a.href = href;
    if (externo) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  function item(rotulo, el) {
    var li = document.createElement('li'), s = document.createElement('span');
    s.textContent = rotulo;
    li.appendChild(s); li.appendChild(el);
    return li;
  }

  var itens = [];
  if (c.email) {
    var li = item('E-mail', link(c.email, 'mailto:' + c.email));
    if (navigator.clipboard) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'foot-copy'; b.textContent = 'Copiar e-mail';
      b.setAttribute('aria-live', 'polite');
      b.addEventListener('click', function () {
        navigator.clipboard.writeText(c.email).then(function () {
          b.textContent = 'E-mail copiado';
          setTimeout(function () { b.textContent = 'Copiar e-mail'; }, 2000);
        }, function () {});
      });
      li.appendChild(b);
    }
    itens.push(li);
  }
  function formatar(n) { return n.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3'); }
  if (c.telefone) {
    var t = c.telefone.replace(/\D/g, '');
    itens.push(item('Telefone', link(formatar(t), 'tel:+' + t)));
  }
  if (c.whatsapp) {
    var n = c.whatsapp.replace(/\D/g, '');
    itens.push(item('WhatsApp', link(formatar(n), 'https://wa.me/' + n, true)));
  }

  if (!itens.length) return; // sem dados: fica o texto que já está na página
  lista.textContent = '';
  itens.forEach(function (i) { lista.appendChild(i); });
})();
