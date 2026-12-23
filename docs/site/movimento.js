(() => {
  'use strict';

  const raiz = document.documentElement;
  const links = [...document.querySelectorAll('.lk[href^="#"]')];

  function acompanharLeitura() {
    const linha = innerHeight * .35;
    for (const link of links) {
      const { top, bottom } = document.querySelector(link.hash).getBoundingClientRect();
      if (top <= linha && bottom > linha) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  addEventListener('scroll', acompanharLeitura, { passive: true });
  addEventListener('resize', acompanharLeitura);
  acompanharLeitura();

  // A ampliação usa a própria imagem local. Escape e retorno de foco são nativos.
  function botao(nome, classe, desenho) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = classe;
    el.setAttribute('aria-label', nome);
    el.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">' + desenho + '</svg>';
    return el;
  }

  if (window.HTMLDialogElement) {
    const dialogo = document.createElement('dialog');
    const fechar = botao('Fechar ampliação', 'fechar', '<path d="M5 5l14 14M5 19L19 5"/>');
    fechar.addEventListener('click', () => dialogo.close());
    dialogo.addEventListener('click', e => { if (e.target === dialogo) dialogo.close(); });
    const passos = { ArrowLeft: [-72, 0], ArrowRight: [72, 0], ArrowUp: [0, -72], ArrowDown: [0, 72] };
    dialogo.addEventListener('keydown', e => {
      if (!Object.hasOwn(passos, e.key) || e.altKey || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      dialogo.scrollBy(...passos[e.key]);
    });
    document.body.append(dialogo);
    document.querySelectorAll('.janela img, .figura img').forEach(img => {
      const abrir = botao('Ampliar imagem. ' + img.alt, 'ampliar',
        '<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M10 7v6M7 10h6"/>');
      abrir.addEventListener('click', () => {
        dialogo.setAttribute('aria-label', img.alt);
        dialogo.replaceChildren(fechar, img.cloneNode());
        dialogo.showModal();
        // Na tela estreita, começa pelo painel de leitura ou pela margem do texto.
        const inicio = img.closest('#leitura') ? .49 : .095;
        dialogo.scrollTo(dialogo.clientWidth < 900 ? dialogo.scrollWidth * inicio : 0, 0);
      });
      if (img.closest('#leitura')) {
        abrir.setAttribute('aria-describedby', 'aviso-leitura');
        img.closest('.figura').after(abrir);
      } else img.after(abrir);
    });
  }

  if (!window.gsap || !window.ScrollTrigger || !Element.prototype.animate) return;
  gsap.registerPlugin(ScrollTrigger);

  const movimento = gsap.matchMedia();
  movimento.add({
    permitido: '(prefers-reduced-motion: no-preference)',
    estreita: '(max-width: 960px)'
  }, ({ conditions }) => {
    if (!conditions.permitido) return;
    raiz.classList.add('mov');
    const { estreita } = conditions;
    // O GSAP controla o relógio das animações nativas sem gerar estilos inline.
    const animacoes = [];
    function pausar(elemento, quadros) {
      const animacao = elemento.animate(quadros, { duration: 1000, fill: 'both' });
      animacao.pause();
      animacao.currentTime = 0;
      animacoes.push(animacao);
      return animacao;
    }

    const retrato = document.querySelector('.retrato');
    const paralaxe = pausar(retrato, { transform: ['translateY(16px)', 'translateY(-16px)'] });
    gsap.to(paralaxe, {
      currentTime: 1000, ease: 'none',
      scrollTrigger: { trigger: retrato, start: 'top bottom', end: 'bottom top', scrub: .35 }
    });

    const entradas = document.querySelectorAll(
      '.numeros > div, .regra span, .recursos > div, .fundador-titulo, .fundador-numero, .fundador-trajetoria > div'
    );
    entradas.forEach(elemento => {
      ScrollTrigger.create({
        trigger: elemento, start: 'top bottom', once: true,
        onEnter: () => elemento.classList.add('revelada')
      });
    });

    // No celular a captura vem depois da lista. O percurso passa a ser o da própria imagem.
    const linhas = document.querySelectorAll('.anatomia > div');
    const figura = document.querySelector('#leitura .figura');
    const zoom = pausar(figura.querySelector('.painel'), { transform: ['scale(1)', 'scale(1.895)'] });
    const marca = figura.querySelector('.marcacao');
    const leitura = gsap.timeline({
      scrollTrigger: {
        trigger: estreita ? figura : linhas[0],
        start: estreita ? 'top 90%' : 'top 78%',
        endTrigger: estreita ? figura : linhas[3],
        end: estreita ? 'bottom 36%' : 'center 56%',
        scrub: .22
      }
    });
    leitura.to(zoom, { currentTime: 1000, duration: 1.2, ease: 'power2.inOut' });
    leitura.fromTo(marca, { attr: { opacity: 0 } }, { attr: { opacity: 1 }, duration: .35 }, .8);
    // Limites da ementa, relatório, voto e dispositivo no viewBox de detalhe.webp.
    const limites = [296, 406, 497, 568, 639];
    linhas.forEach((linha, i) => {
      ScrollTrigger.create({
        trigger: linha, start: 'top 72%', end: 'max', toggleClass: 'lida'
      });
      if (i === 0) return;
      const inicio = limites[i];
      const altura = limites[i + 1] - inicio - 2;
      const tempo = .65 + i;
      leitura.to(marca.querySelector('rect'), {
        attr: { y: inicio, height: altura }, duration: .45
      }, tempo);
      leitura.to(marca.querySelector('path'), {
        attr: { d: 'M532 ' + inicio + 'v' + altura }, duration: .45
      }, tempo);
    });
    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => {
      raiz.classList.remove('mov');
      animacoes.forEach(animacao => animacao.cancel());
      entradas.forEach(elemento => elemento.classList.remove('revelada'));
      document.querySelectorAll('.lida').forEach(el => el.classList.remove('lida'));
    };
  });
})();
