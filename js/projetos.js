/* =============================================================================
   projetos.js — listagem de filmes.

   O markup dos seis cards está escrito em projetos.html (não é gerado aqui),
   para que a página continue legível e importável no Figma. Este arquivo cuida
   só do comportamento:

   · marca como ativo o card que está na frente, para ampliar a imagem
   · liga as duas setas

   A rolagem em si é do navegador: o trilho é um flex com overflow-x e
   scroll-snap no css. Daqui só sai o scrollTo das setas.

   Saiu em dezembro o amostrador de paleta, que lia cinco faixas de cada still
   num canvas de 40x24, saturava a média e pintava com isso a barra de acento
   sob o nome do filme. A barra saiu; o amostrador existia só para ela.
   ============================================================================= */
window.INF = window.INF || {};

(function () {
  'use strict';

  var FLOW_SPEED = 1;

  var trilho = null, cards = [];

  /* qual card ocupa o meio da tela na horizontal */
  function indiceAtual() {
    var mid = window.innerWidth / 2;
    for (var i = 0; i < cards.length; i++) {
      var r = cards[i].getBoundingClientRect();
      if (r.left < mid && r.right > mid) return i;
    }
    return 0;
  }

  function updateActive() {
    var atual = indiceAtual();
    for (var i = 0; i < cards.length; i++) {
      cards[i].classList.toggle('is-active', i === atual);
    }
    /* a seta que não tem para onde ir se apaga em vez de sumir: o par fica
       no lugar e a barra não dança a cada filme */
    var setas = document.querySelectorAll('.setas__btn');
    for (var k = 0; k < setas.length; k++) {
      var d = +setas[k].dataset.dir;
      setas[k].disabled = (d < 0 && atual === 0) || (d > 0 && atual === cards.length - 1);
    }
  }

  function irPara(n) {
    if (!trilho || !cards.length) return;
    n = Math.max(0, Math.min(cards.length - 1, n));
    trilho.scrollTo({ left: cards[n].offsetLeft, behavior: 'smooth' });
  }

  function initSetas() {
    var setas = document.querySelectorAll('.setas__btn');
    for (var i = 0; i < setas.length; i++) {
      (function (b) {
        b.addEventListener('click', function () { irPara(indiceAtual() + (+b.dataset.dir)); });
      })(setas[i]);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.INF.initNav();
    window.INF.initChrome(FLOW_SPEED);

    trilho = document.querySelector('.films');
    cards = [].slice.call(document.querySelectorAll('.film'));

    initSetas();
    window.INF.initSetas('.films');
    updateActive();
    setTimeout(updateActive, 200);

    /* o scroll agora é do trilho, não da janela */
    if (trilho) trilho.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive);

    /* As setas acompanham o scroll da janela e não se apagam mais ao chegar no
       rodapé. Elas são fixas: ficar no lugar é justamente o que se pediu. */

    /* seta do teclado anda um filme; o Tab já anda sozinho, porque cada card
       é um link e o navegador rola o foco para dentro da vista */
    window.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') irPara(indiceAtual() + 1);
      else if (e.key === 'ArrowLeft') irPara(indiceAtual() - 1);
    });
  });
})();
