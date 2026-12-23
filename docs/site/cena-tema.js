/* JurisBusca: acervo em arco, precedentes sem prova, acórdão aberto em quatro partes e pasta fechada. */
(function () {
  'use strict';
  var sem = 17; function s(a, b) { sem = sem * 16807 % 2147483647; return a + (b - a) * sem / 2147483647; }
  var objetos = [], i;
  for (i = 0; i < 52; i++) {
    var c = i % 13, l = Math.floor(i / 13), a = (c - 6) * .2, n = [32, 33, 45, 46].indexOf(i), suspeito = n < 0 && i % 5 === 2;
    var longe = { p: [Math.sin(a) * 30, (1.5 - l) * 5.4, -32 + (1 - Math.cos(a)) * 12], r: [0, -a, 0], x: .68 };
    objetos.push({
      tipo: n >= 0 ? 'maco' : i % 3 === 0 ? 'pasta' : i % 3 === 1 ? 'maco' : 'folha', cor: ['#7a2433', '#5a3040', '#8c5a2b'][i % 3], folha: n >= 0 ? n : suspeito ? 4 : 5 + i % 3, curva: .12, atraso: n >= 0 ? .2 + n * .2 : null,
      poses: [
        { p: [Math.sin(a) * 13, (1.5 - l) * 4 - .2, -13 + (1 - Math.cos(a)) * 13], r: [0, -a, 0] },
        { p: suspeito ? [s(-5, 6.5), s(-4.6, 4.6), s(-3, 2.5)] : [s(-15, 15), s(-9, 9), s(-20, -8)], r: [s(-.45, .45), s(-.6, .6), s(-.4, .4)], x: suspeito ? 0 : .3 },
        n >= 0 ? { p: [(n - 1.5) * 1.5, (1.5 - n) * .62, (n - 1.5) * 2.5], r: [0, -.62, 0], e: 1.42 } : longe,
        n >= 0 ? { p: [.05, .25, -.35 + n * .08], r: [-.1, -.4, .05], e: 1.2 } : { p: longe.p, r: longe.r, x: .86 }
      ]
    });
  }
  [-1, 1].forEach(function (f) {
    objetos.push({ tipo: 'capa', cor: '#8a2a3c', folha: f > 0 ? 8 : null, tam: [2.9, 3.9, .12], atraso: .75, salto: 0, poses: [0, 0, 0, 1].map(function (v) { return v ? { p: [f > 0 ? .55 : .12, f > 0 ? -.35 : .25, f > 0 ? .95 : -.62], r: [-.1, -.4, f > 0 ? -.03 : .05], e: 1.32 } : { p: [f * 24, -9, -8], r: [0, 1.5 * f, 0], e: 1.32 }; }) });
  });
  window.LSTema = {
    entradas: '.bloco h2, .bloco .lead, .catalogo .int > *',
    fundo: '#1f0c12', brilho: '#6d2434', nevoa: [15, 42], poses: 4, deriva: [.08, .9, .18, .2], raio: 12, objetos: objetos,
    camera: [
      { o: [-2.5, 1, 11], a: [1, 0, -8], lado: .45 }, { o: [.8, -.6, 13], a: [.3, 0, -2], lado: .5 },
      { o: [-1.5, 1.6, 12.6], a: [.2, -.1, 0], lado: .62 }, { o: [1.2, .8, 9.6], a: [.3, .1, 0], lado: .6 }
    ],
    folhas: [
      { titulo: 'Ementa', sub: 'Exemplo fictício', cor: '#7a2433', marca: '#f7e08e' }, { titulo: 'Relatório', sub: 'Exemplo fictício', cor: '#7a2433' }, { titulo: 'Voto', sub: 'Exemplo fictício', cor: '#7a2433', marca: '#f7e08e' }, { titulo: 'Dispositivo', sub: 'Exemplo fictício', cor: '#7a2433' },
      { titulo: 'Precedente', sub: 'Citado pela IA, sem fonte', cor: '#9a4a1f', selo: 'A CONFERIR', corSelo: '#b3401f' }, { titulo: 'Acórdão', sub: 'Exemplo fictício', cor: '#7a2433' }, { titulo: 'Acórdão', sub: 'Exemplo fictício', cor: '#7a2433', marca: '#f7e08e' }, { titulo: 'Petição', sub: 'Rascunho', cor: '#5a3040' },
      { titulo: 'Peça do\ncliente', sub: 'Fica no servidor', cor: '#f0b9a8', fundo: '#7a2433', tinta: '#ffffff', traco: '#b46a77', regua: '#b46a77' }
    ]
  };
})();
