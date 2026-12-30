/* =============================================================================
   projeto.js — página de detalhe de um filme.

   Esta é a única página realmente parametrizada: um template servido para os
   seis filmes, escolhido pelo parâmetro ?f=<slug>. Sem parâmetro, mostra
   motel-destino.

   O HTML já vem preenchido com motel-destino, então a página faz sentido
   mesmo antes do JS rodar (e o Figma importa uma página cheia, não vazia).
   Este arquivo substitui esse conteúdo quando o slug é outro.
   ============================================================================= */
window.INF = window.INF || {};

(function () {
  'use strict';

  var FLOW_SPEED = 1;
  var DEFAULT_SLUG = 'motel-destino';

  function currentSlug() {
    var slug = DEFAULT_SLUG;
    try {
      var q = new URLSearchParams(window.location.search).get('f');
      if (q) slug = q;
    } catch (e) {}
    return slug;
  }

  function setText(sel, value) {
    var els = document.querySelectorAll(sel);
    for (var i = 0; i < els.length; i++) els[i].textContent = value;
  }

  /* ------------------------------------------------------------- render */

  function render(film) {
    document.title = film.title + ' — Inflamável';

    setText('[data-f="title"]', film.title);
    setText('[data-f="format"]', film.format);
    setText('[data-f="year"]', film.year);
    setText('[data-f="country"]', film.country);
    setText('[data-f="duration"]', film.duration);
    setText('[data-f="director"]', film.director);
    setText('[data-f="roteiro"]', film.roteiro);
    setText('[data-f="elenco"]', film.elenco.join(', '));
    setText('[data-f="synopsis"]', film.synopsis);
    setText('[data-f="destaque"]', film.destaque);

    var stills = (film.stills && film.stills.length) ? film.stills : [film.img];
    var track = document.querySelector('.hero__track');
    if (!track) return stills;

    track.innerHTML = '';
    for (var i = 0; i < stills.length; i++) {
      var slide = document.createElement('div');
      slide.className = 'hero__slide';
      var img = document.createElement('img');
      img.src = stills[i];
      img.alt = film.title;
      slide.appendChild(img);
      track.appendChild(slide);
    }

    /* as setas só fazem sentido com mais de uma imagem */
    var multi = stills.length > 1;
    var setas = document.querySelectorAll('.setas__btn');
    for (var c = 0; c < setas.length; c++) setas[c].hidden = !multi;

    return stills;
  }

  /* ------------------------------------------------------------- hero */

  function Hero(count) {
    this.count = count || 1;
    this.i = 0;
    this.track = document.querySelector('.hero__track');
  }

  Hero.prototype.apply = function () {
    if (this.track) this.track.style.transform = 'translateX(-' + (this.i * 100) + '%)';
  };

  Hero.prototype.go = function (n) {
    var c = this.count;
    this.i = ((n % c) + c) % c;
    this.apply();
  };

  /* As setas são o mesmo par da listagem e se identificam por data-dir, e não
     mais por uma classe de lado: elas moram juntas num canto, não mais uma em
     cada borda da imagem. */
  Hero.prototype.bind = function () {
    var self = this;
    var setas = document.querySelectorAll('.setas__btn');
    for (var i = 0; i < setas.length; i++) {
      (function (b) {
        b.addEventListener('click', function () { self.go(self.i + (+b.dataset.dir)); });
      })(setas[i]);
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    window.INF.initNav();
    window.INF.initChrome(FLOW_SPEED);

    var film = window.INF.filmBySlug(currentSlug()) || window.INF.filmBySlug(DEFAULT_SLUG);
    var stills = render(film);
    /* Sem INF.initSetas aqui: nesta página o par mora dentro do hero e some
       recortado junto com a foto. Observar o hero chegaria a apagá-lo quando
       ainda estivesse à vista — ao rolar, quem sai primeiro é o topo da
       imagem, e as setas moram embaixo. */
    new Hero(stills.length).bind();
  });
})();
