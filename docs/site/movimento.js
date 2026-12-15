/*
 * JurisBusca: movimento da página de apresentação.
 * Depende de GSAP e ScrollTrigger (site/vendor). Sem JS, ou com prefers-reduced-motion,
 * a página é estática e completa: estados iniciais ocultos só existem sob html.mov.
 */
(function () {
  'use strict';

  var d = document;
  var h = d.documentElement;
  h.classList.add('js');

  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduzido = function () { return !!(mq && mq.matches); };
  var temGsap = function () { return !!(window.gsap && window.ScrollTrigger); };

  function $(sel, ctx) { return (ctx || d).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(sel)); }

  /* ---------- Cabeçalho e seção atual (não é animação, vale sempre) ---------- */
  function iniciarBarra() {
    var topo = $('#topo');
    if (!topo) return;
    var links = $$('#topo nav a.lk[href^="#"]');
    var secoes = [];
    $$('main > section[id]').forEach(function (el) {
      var link = links.filter(function (a) { return a.getAttribute('href') === '#' + el.id; })[0];
      if (link) secoes.push({ el: el, link: link });
    });
    var agendado = false;
    function atualizar() {
      agendado = false;
      topo.classList.toggle('rolou', window.scrollY > 8);
      var linha = window.innerHeight * 0.35;
      var atual = null;
      secoes.forEach(function (s) {
        var r = s.el.getBoundingClientRect();
        if (r.top <= linha && r.bottom > linha) atual = s.link;
      });
      links.forEach(function (a) {
        if (a === atual) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }
    function pedir() { if (!agendado) { agendado = true; window.requestAnimationFrame(atualizar); } }
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    atualizar();
  }

  /* ---------- Movimento ---------- */
  var ctx = null;
  var restaurar = [];
  var introFeita = false;
  var fila = [];
  var vivo = false;

  function apos(fn) { if (introFeita) fn(); else fila.push(fn); }

  function aoEntrar(gatilho, inicio, fn) {
    if (!gatilho) return;
    ScrollTrigger.create({
      trigger: gatilho, start: inicio || 'top 85%', once: true,
      onEnter: function () { apos(fn); }
    });
  }

  /* Contador: o valor final já está no HTML; o JS troca por zero e anima até ele. */
  function contador(el) {
    var final = el.textContent;
    var m = final.match(/\d[\d.,]*/);
    if (!m) return null;
    var alvo = parseFloat(m[0].replace(',', '.'));
    if (isNaN(alvo)) return null;
    var pre = final.slice(0, m.index);
    var pos = final.slice(m.index + m[0].length);
    var obj = { v: 0 };
    function pintar() { el.textContent = pre + Math.round(obj.v) + pos; }
    pintar();
    restaurar.push(function () { el.textContent = final; });
    return function (duracao) {
      return gsap.to(obj, {
        v: alvo, duration: duracao || 1.2, ease: 'power2.out',
        onUpdate: pintar,
        onComplete: function () { el.textContent = final; }
      });
    };
  }

  /* Divide o texto em palavras sem perder elementos internos (como o <em>). */
  function dividirPalavras(el) {
    var original = el.innerHTML;
    var spans = [];
    (function andar(no) {
      Array.prototype.slice.call(no.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = d.createDocumentFragment();
          c.nodeValue.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(p)); return; }
            var s = d.createElement('span');
            s.className = 'pal';
            s.textContent = p;
            frag.appendChild(s);
            spans.push(s);
          });
          no.replaceChild(frag, c);
        } else if (c.nodeType === 1) {
          andar(c);
        }
      });
    })(el);
    restaurar.push(function () { el.innerHTML = original; });
    return { spans: spans, original: original };
  }

  /* ----- Abertura ----- */
  function abertura() {
    var tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: function () { introFeita = true; fila.splice(0).forEach(function (fn) { fn(); }); }
    });
    var topo = $('#topo');
    var fundo = $('.abertura-fundo');
    var rot = $('.hero .rot');
    var h1 = $('.hero h1');
    var lead = $('.hero .lead');
    var acoes = $('.hero .acoes');
    var fatos = $('.hero .fatos');
    var palco = $('.palco');

    if (fundo) tl.to(fundo, { opacity: 1, duration: 1.4, ease: 'power1.out' }, 0);
    if (topo) tl.from(topo, { opacity: 0, y: -10, duration: 0.6 }, 0);
    if (rot) tl.fromTo(rot, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, 0.05);
    if (h1) {
      var div = dividirPalavras(h1);
      gsap.set(h1, { opacity: 1 });
      tl.from(div.spans, { opacity: 0, y: 34, duration: 0.7, stagger: 0.07 }, 0.15);
      tl.add(function () {
        h1.innerHTML = div.original;
        var em = $('em', h1);
        if (em) em.classList.add('grifado');
      }, '>0.05');
    }
    if (lead) tl.fromTo(lead, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.55 }, 0.6);
    if (acoes) tl.fromTo(acoes, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, 0.8);
    if (fatos) tl.fromTo(fatos, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5 }, 0.95);
    if (palco) tl.fromTo(palco, { opacity: 0, y: 56, scale: 0.98, transformOrigin: '50% 0%' }, { opacity: 1, y: 0, scale: 1, duration: 1.0 }, 0.7);
    return tl;
  }

  /* ----- Abertura: malha em SVG (decorativa, pausa fora da tela) ----- */
  function malha() {
    var fundo = $('.abertura-fundo');
    if (!fundo) return;
    var fios = $$('.fio', fundo);
    if (!fios.length) return;
    gsap.to(fios, { strokeDashoffset: 0, duration: 4.5, ease: 'power1.inOut', stagger: 0.35, delay: 0.3 });

    var grupo = $('.pulsos', fundo);
    var ns = 'http://www.w3.org/2000/svg';
    var ciclos = [];
    if (grupo) {
      fios.forEach(function (fio, i) {
        if (i % 2 === 1) return;
        var c = d.createElementNS(ns, 'circle');
        c.setAttribute('class', 'pulso');
        c.setAttribute('r', '3');
        grupo.appendChild(c);
        gsap.set(c, { opacity: 0 });
        var comp = fio.getTotalLength();
        var prog = { t: 0 };
        ciclos.push(gsap.to(prog, {
          t: 1, duration: 10 + (i % 4) * 2, ease: 'none', repeat: -1, delay: 2.5 + i * 0.9, repeatDelay: 1.5 + (i % 3),
          onUpdate: function () {
            var pt = fio.getPointAtLength(prog.t * comp);
            gsap.set(c, { x: pt.x, y: pt.y, opacity: Math.sin(Math.PI * prog.t) });
          }
        }));
      });
      restaurar.push(function () { $$('.pulso', fundo).forEach(function (c) { c.parentNode.removeChild(c); }); });
    }
    $$('.no', fundo).forEach(function (n, i) {
      ciclos.push(gsap.fromTo(n, { opacity: 0.35 }, { opacity: 1, duration: 2.2 + (i % 3) * 0.7, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.4 }));
    });
    ScrollTrigger.create({
      trigger: $('.hero'), start: 'top bottom', end: 'bottom top',
      onToggle: function (self) { ciclos.forEach(function (t) { if (self.isActive) t.resume(); else t.pause(); }); }
    });
  }

  /* ----- Trilho de progresso nas sequências ----- */
  function trilhos() {
    $$('.anatomia, .passos').forEach(function (lista) {
      var trilho = d.createElement('span');
      trilho.className = 'trilho';
      trilho.setAttribute('aria-hidden', 'true');
      var i = d.createElement('i');
      trilho.appendChild(i);
      lista.insertBefore(trilho, lista.firstChild);
      restaurar.push(function () { if (trilho.parentNode) trilho.parentNode.removeChild(trilho); });
      gsap.to(i, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: lista, start: 'top 65%', end: 'bottom 65%', scrub: 0.4 }
      });
      $$('li, :scope > div', lista).filter(function (e) { return e !== trilho; }).forEach(function (e) {
        ScrollTrigger.create({ trigger: e, start: 'top 65%', toggleClass: { targets: e, className: 'ativa' } });
      });
    });
  }

  /* ----- Regra da IA: linhas entram em sequência ----- */
  function regra() {
    var bloco = $('#regra');
    if (!bloco) return;
    var linhas = $$('span', bloco);
    gsap.set(linhas, { opacity: 0, x: -8 });
    aoEntrar(bloco, 'top 85%', function () {
      gsap.to(linhas, { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out', stagger: 0.32 });
    });
  }

  /* ----- Figuras: entrada e leve deslocamento da imagem ----- */
  function figuras() {
    $$('.figura').forEach(function (fig) {
      gsap.set(fig, { opacity: 0, y: 32, scale: 0.97 });
      aoEntrar(fig, 'top 85%', function () {
        gsap.to(fig, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'power2.out' });
      });
      var img = $('img', fig);
      if (img) {
        gsap.fromTo(img, { scale: 1.06 }, {
          scale: 1, ease: 'none', transformOrigin: '50% 50%',
          scrollTrigger: { trigger: fig, start: 'top 90%', end: 'bottom 30%', scrub: 0.5 }
        });
      }
    });
  }

  /* ----- Contadores em números já escritos ----- */
  function contadores() {
    $$('[data-conta]').forEach(function (el) {
      var c = contador(el);
      if (c) aoEntrar(el, 'top 92%', function () { c(1.4); });
    });
  }

  /* ----- Revelação ao rolar, com stagger ----- */
  function revelar() {
    var vistos = [];
    var itens = $$('.rev, .hero .legenda').filter(function (el) {
      if (vistos.indexOf(el) >= 0) return false;
      vistos.push(el);
      return !el.classList.contains('figura') && !el.closest('.regra');
    });
    gsap.set(itens, { opacity: 0, y: 20 });
    ScrollTrigger.batch(itens, {
      start: 'top 90%', once: true,
      onEnter: function (lote) { gsap.to(lote, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', stagger: 0.08, overwrite: true }); }
    });
  }

  function desligar() {
    vivo = false;
    h.classList.remove('mov');
    if (ctx) { ctx.revert(); ctx = null; }
    restaurar.splice(0).reverse().forEach(function (fn) { try { fn(); } catch (e) { /* nada */ } });
    if (window.ScrollTrigger) ScrollTrigger.getAll().forEach(function (t) { t.kill(); });
    fila.length = 0;
    introFeita = false;
    $$('.ativa, .grifado').forEach(function (el) { el.classList.remove('ativa', 'grifado'); });
    $$('.hero .ent, .palco, .abertura-fundo, .rev, .figura, .figura img, .regra span, .hero .legenda, #topo').forEach(function (el) {
      el.style.removeProperty('opacity'); el.style.removeProperty('transform'); el.style.removeProperty('translate'); el.style.removeProperty('scale');
    });
  }

  function ligar() {
    if (vivo || reduzido() || !temGsap()) return;
    vivo = true;
    gsap.registerPlugin(ScrollTrigger);
    h.classList.add('mov');
    var pronto = function () {
      if (!vivo) return;
      try {
        ctx = gsap.context(function () {
          malha();
          trilhos();
          regra();
          figuras();
          contadores();
          revelar();
          abertura();
        });
        ScrollTrigger.refresh();
      } catch (e) {
        if (window.console) console.warn('movimento desligado:', e);
        desligar();
      }
    };
    var fontes = d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve();
    Promise.race([fontes, new Promise(function (r) { setTimeout(r, 700); })]).then(pronto);
  }

  function iniciar() {
    iniciarBarra();
    ligar();
    var mudou = function () { if (reduzido()) desligar(); else ligar(); };
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', mudou); else if (mq.addListener) mq.addListener(mudou); }
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
