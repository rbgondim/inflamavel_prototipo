/* =============================================================================
   nav.js — comportamento do cabeçalho, comum a todas as páginas.

   · esconde o header ao rolar para baixo, revela ao rolar para cima
   · abre/fecha o menu em tela cheia
   · alterna o par PT / EN

   Nota sobre o menu: no bundle original o overlay existia mas nenhum botão o
   abria — era código morto. Aqui o botão hambúrguer está no header e funciona,
   o que também dá navegação no mobile (onde a nav horizontal é escondida).

   Nota sobre PT / ENG / GER: por enquanto é só estado visual — o conteúdo não
   é traduzido, o texto final ainda será escrito. O que já funciona é o gancho:
   o botão troca o atributo lang do documento (pt-BR / en / de) e dispara o
   evento 'inf:lang'. Quando os textos existirem, é nesse evento que a troca
   entra, sem mexer no header.
   ============================================================================= */
window.INF = window.INF || {};

(function () {
  'use strict';

  function initHeaderScroll() {
    var header = document.querySelector('.site-header');
    if (!header || header.classList.contains('site-header--static')) return;

    var lastY = 0;
    window.addEventListener('scroll', function () {
      var y = window.scrollY || 0;
      var menuOpen = document.body.classList.contains('menu-is-open');
      var hide = y > lastY && y > 90 && !menuOpen;
      header.classList.toggle('is-hidden', hide);
      lastY = y;
    }, { passive: true });
  }

  function initMenu() {
    var menu = document.querySelector('.menu');
    var toggles = document.querySelectorAll('[data-menu-toggle]');
    if (!menu || !toggles.length) return;

    function setOpen(open) {
      menu.hidden = !open;
      document.body.classList.toggle('menu-is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      for (var i = 0; i < toggles.length; i++) {
        toggles[i].classList.toggle('is-open', open);
        toggles[i].setAttribute('aria-expanded', open ? 'true' : 'false');
        var label = toggles[i].querySelector('[data-menu-label]');
        if (label) label.textContent = open ? 'Fechar' : 'Menu';
      }
      if (open) document.querySelector('.site-header').classList.remove('is-hidden');
    }

    for (var i = 0; i < toggles.length; i++) {
      toggles[i].addEventListener('click', function () {
        setOpen(menu.hidden);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) setOpen(false);
    });

    setOpen(false);
  }

  function initLang() {
    var groups = document.querySelectorAll('.lang');
    for (var g = 0; g < groups.length; g++) {
      (function (group) {
        var btns = group.querySelectorAll('[data-lang]');
        for (var i = 0; i < btns.length; i++) {
          btns[i].addEventListener('click', function (e) {
            var lang = e.currentTarget.getAttribute('data-lang');
            for (var j = 0; j < btns.length; j++) {
              btns[j].classList.toggle('is-on', btns[j].getAttribute('data-lang') === lang);
            }
            var tags = { PT: 'pt-BR', ENG: 'en', GER: 'de' };
            document.documentElement.setAttribute('lang', tags[lang] || 'pt-BR');
            document.dispatchEvent(new CustomEvent('inf:lang', { detail: { lang: lang } }));
          });
        }
      })(groups[g]);
    }
  }

  /* O par de setas é fixo e acompanha o scroll — é o que se pediu, e é o que
     faz sentido: na listagem o trilho rola na horizontal, na página do filme o
     hero sai da tela, e nos dois casos a seta precisa continuar ao alcance
     enquanto houver o que percorrer.

     Duas coisas a dispensam, e as duas são observadas em vez de calculadas.

     A primeira é o alvo: o trilho de filmes numa página, o hero na outra.
     Quando ele sai de vista as setas comandam algo que ninguém está vendo, e
     no celular ainda pousam em cima da sinopse. Some a um quarto de alvo
     visível, não antes.

     A segunda é o rodapé, por um motivo puramente físico: ele ocupa o mesmo
     canto de baixo que elas. Na listagem o trilho tem a altura da tela e
     continua mais da metade visível quando o rodapé já subiu — só o alvo não
     bastaria ali.

     A conta anterior era por altura rolada (40% da tela) e apagava as setas
     cedo demais, com tudo ainda à vista.

     Sem IntersectionObserver as setas simplesmente ficam, que é o pior caso
     aceitável — nunca o contrário, setas que somem sem motivo. */
  window.INF.initSetas = function (seletorAlvo) {
    var setas = document.querySelector('.setas');
    if (!setas || !window.IntersectionObserver) return;

    var alvo = document.querySelector(seletorAlvo);
    var rodape = document.querySelector('.site-footer');
    var alvoFora = false, rodapeAVista = false;

    function aplicar() {
      setas.classList.toggle('is-off', alvoFora || rodapeAVista);
    }

    if (alvo) {
      new IntersectionObserver(function (e) {
        alvoFora = e[0].intersectionRatio < 0.25;
        aplicar();
      }, { threshold: [0, 0.25, 0.5] }).observe(alvo);
    }

    /* A margem negativa não é folga de gosto: na listagem o trilho tem a
       altura exata da tela, então no topo da página o topo do rodapé coincide
       com a borda de baixo do viewport, e um retângulo de interseção de altura
       zero já conta como visível. Sem ela as setas nasciam apagadas. 120px é
       pouco mais do que a altura que o próprio par ocupa. */
    if (rodape) {
      new IntersectionObserver(function (e) {
        rodapeAVista = e[0].isIntersecting;
        aplicar();
      }, { threshold: 0, rootMargin: '0px 0px -120px 0px' }).observe(rodape);
    }
  };

  /* Mantém a variável --heat viva, que é o que os hovers do menu e da navegação
     consomem. Cada página chama isto com a própria velocidade de fluxo. */
  window.INF.initChrome = function (flowSpeed) {
    var chrome = new window.INF.HeatChrome({
      field: window.INF.field || (window.INF.field = new window.INF.HeatField()),
      flowSpeed: flowSpeed == null ? 1 : flowSpeed
    });
    chrome.start();
    return chrome;
  };

  window.INF.initNav = function () {
    initHeaderScroll();
    initMenu();
    initLang();
  };
})();
