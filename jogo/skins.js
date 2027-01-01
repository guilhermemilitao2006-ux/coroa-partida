// SKINS DA LOJINHA: duas por classe, só para os olhos: uma simples e uma cheia de efeito. O ícone da lojinha fica ao lado das moedas, durante o jogo, e mostra as skins da classe que está jogando.
// Nome, preço e a regra de compra estão em passe.js, que o servidor também usa. Aqui ficam as cores, a peça das costas, o enfeite da cabeça, as partículas e a tela.
const SKINS = (() => {
  // c: roupa, sombra, peito, detalhe, capa, bota, chapéu | a: lâmina, cabo, haste, orbe | ar: partículas (cores e jeito: sobe, cai ou gira)
  const S = (golpe, [r, r2, p, d, k, b, h], [l, g, t, o], ar, jeito, mais) => ({ golpe, ar, jeito, cor: { roupa: r, roupa2: r2, peito: p, detalhe: d, det2: k, bota: b, calca: r2, ombro: h, capa: k, capa2: r2, elmo: h, elmo2: r2, chapeu: h, chapeu2: r2, capuz: h, capuz2: r2, gorro: h, gorro2: r2, mascara: d, avental: k, pelo: p, lamina: l, guarda: g, haste: t, orbe: o, ...mais } });
  const caras = {
    cavaleiro: S('#ff6a2a', ['#5a1822', '#34101a', '#e8502a', '#ffb43a', '#a02430', '#2a1218', '#7a1f2c'], ['#ffb43a', '#a02430', '#5a1822', '#ff6a2a'], ['#ff6a2a', '#ffc83a', '#e0341e'], 'sobe'),
    mago: S('#9fc4ff', ['#1f2a6a', '#131a48', '#ffe27a', '#ffe27a', '#3a4aa8', '#131a48', '#26337c'], ['#ffe27a', '#ffe27a', '#c8d4ff', '#fff3a0'], ['#fff3a0', '#9fc4ff', '#fff'], 'gira'),
    arqueira: S('#ff9ac4', ['#f7c4d8', '#d888ac', '#fff', '#e8508a', '#fff0f6', '#a85a78', '#f7c4d8'], ['#e87aa8', '#fff', '#e87aa8', '#fff'], ['#ffb8d4', '#ff8ab8', '#fff0f6'], 'cai'),
    ladino: S('#b03aff', ['#1c1a28', '#100e18', '#3a3450', '#e8415a', '#2a2438', '#100e18', '#262236'], ['#c8a8ff', '#e8415a', '#262236', '#e8415a'], ['#2a2438', '#5a3a8a', '#141020'], 'cai'),
    barbaro: S('#8fe4ff', ['#6fa8dc', '#3f6ea8', '#dff6ff', '#8fe4ff', '#3f6ea8', '#dff6ff', '#c4ecff'], ['#c4f4ff', '#3f6ea8', '#6fa8dc', '#fff'], ['#fff', '#c4f4ff', '#8fe4ff'], 'cai'),
    domador: S('#c8d8ff', ['#3a4678', '#252e54', '#dfe7ff', '#fff3c0', '#252e54', '#1d2440', '#5a6aa8'], ['#fff3c0', '#8f9fd8', '#5a6aa8', '#fff'], ['#fff3c0', '#c8d8ff', '#fff'], 'sobe'),
    druida: S('#ff9a3a', ['#a8401e', '#702814', '#ffc83a', '#ffc83a', '#d8702a', '#4a2414', '#c8501e'], ['#ffc83a', '#d8702a', '#6b3a1c', '#ff8a2a'], ['#ff8a2a', '#e0502a', '#ffc83a'], 'cai'),
    bardo: S('#ff4ad8', ['#2a1a4a', '#180e30', '#22e4ff', '#22e4ff', '#ff4ad8', '#180e30', '#3a2468'], ['#22e4ff', '#ff4ad8', '#ff4ad8', '#22e4ff'], ['#22e4ff', '#ff4ad8', '#fff05a'], 'sobe'),
    lanceira: S('#ffe27a', ['#f4f0ff', '#c4bce0', '#ffc83a', '#ffc83a', '#fff6e0', '#c8902a', '#ffc83a'], ['#fff3c0', '#ffc83a', '#ffc83a', '#fff'], ['#fff', '#fff3c0', '#e4e0ff'], 'cai'),
    inventora: S('#4af0ff', ['#e4ecf6', '#a4b4cc', '#4af0ff', '#4af0ff', '#4a5a78', '#34405a', '#e4ecf6'], ['#4af0ff', '#34405a', '#a4b4cc', '#4af0ff'], ['#4af0ff', '#fff', '#8ff8ff'], 'sobe'),
    pirata: S('#5affb0', ['#2a6a5e', '#174238', '#c4ffe4', '#5affb0', '#1f5248', '#123028', '#1f5248'], ['#a4ffd8', '#5affb0', '#2a6a5e', '#5affb0'], ['#5affb0', '#c4ffe4', '#2ad88a'], 'sobe', { pele: '#a4e8cc', pele2: '#68b498', rosa: '#68b498' }),
    sacerdote: S('#fff0a0', ['#fffaf0', '#e4cf9a', '#ffc83a', '#ffb01e', '#ffe9b0', '#d89a2a', '#fffaf0'], ['#fff3a0', '#ffc83a', '#ffc83a', '#fff'], ['#fff3a0', '#ffc83a', '#fff'], 'sobe'),
    samurai: S('#ff3a4a', ['#2a1f2c', '#17111a', '#c8202e', '#ff3a4a', '#c8202e', '#17111a', '#c8202e'], ['#ff6a7a', '#ffc83a', '#17111a', '#ff3a4a'], ['#ff3a4a', '#8a2ae0', '#ff8a3a'], 'sobe'),
    necromante: S('#8aff5a', ['#24302a', '#141c18', '#efe9d6', '#8aff5a', '#3a4a3a', '#141c18', '#2e3c34'], ['#efe9d6', '#8aff5a', '#efe9d6', '#8aff5a'], ['#8aff5a', '#d4ffb8', '#3ad84a'], 'sobe'),
    monge: S('#4ae0a0', ['#1f7a5a', '#125040', '#ffc83a', '#ffc83a', '#ffe9b0', '#125040', '#2a9a72'], ['#ffc83a', '#ffc83a', '#1f7a5a', '#4ae0a0'], ['#4ae0a0', '#ffc83a', '#c4ffe4'], 'gira'),
  }, simples = {
    // as simples: só cores; as raras têm também um enfeite na cabeça (cab) e um rastro leve
    cavaleiro: S('#8fb8ff', ['#2c4a9a', '#1c2f68', '#e4ecf6', '#ffc83a', '#b8283a', '#2a3350', '#c4d0e4'], ['#e4ecf6', '#ffc83a', '#2c4a9a', '#8fb8ff'], ['#8fb8ff', '#fff'], '', { cab: ['pluma', '#d8344a', '#ff8a9a'] }),
    mago: S('#ff7a6a', ['#a02434', '#6a1424', '#ffc83a', '#ffc83a', '#7a1a2a', '#4a1018', '#b42c3c'], ['#ffc83a', '#ffc83a', '#6b3a1c', '#ff6a5a'], ['#ff7a6a', '#ffc83a'], ''),
    arqueira: S('#a8d86a', ['#4a7a34', '#2f5222', '#c8a068', '#e8d8a0', '#6b4a2c', '#4a3020', '#3f6a2c'], ['#6b4a2c', '#e8d8a0', '#6b4a2c', '#e8d8a0'], ['#a8d86a', '#e8d8a0'], ''),
    ladino: S('#ffd88a', ['#d8b880', '#a88850', '#f4e4bc', '#c8602a', '#b89058', '#6b4a2c', '#e4cc98'], ['#f4f0e4', '#c8602a', '#6b4a2c', '#c8602a'], ['#ffd88a', '#f4e4bc'], ''),
    barbaro: S('#ff5a4a', ['#b8302a', '#7a1c1a', '#e8a868', '#ffc83a', '#6a2018', '#4a2018', '#8a2a20'], ['#d8dce4', '#b8302a', '#4a2018', '#ff5a4a'], ['#ff5a4a', '#ffb08a'], '', { cab: ['faixa', '#d8242a', '#8a1418'] }),
    domador: S('#ffb06a', ['#2f5a44', '#1c3a2c', '#e88a3a', '#e8c88a', '#3a4a2a', '#3a2818', '#4a7a5a'], ['#e8c88a', '#e88a3a', '#6b4a2c', '#ffb06a'], ['#ffb06a', '#8ac8a0'], ''),
    druida: S('#c4f08a', ['#7ab84a', '#4f8a30', '#fff0f6', '#ff9ac4', '#a8d86a', '#6b4a2c', '#8fcc5a'], ['#c4f08a', '#ff9ac4', '#8a6a3c', '#ffb8d4'], ['#ffb8d4', '#c4f08a'], '', { cab: ['flor', '#ff9ac4', '#fff'] }),
    bardo: S('#ffe06a', ['#e8a020', '#b06a14', '#d8344a', '#fff0c0', '#b8283a', '#6a2a1c', '#d8344a'], ['#fff0c0', '#d8344a', '#8a4a20', '#ffe06a'], ['#ffe06a', '#ff7a7a'], ''),
    lanceira: S('#6ad8ff', ['#2a78b8', '#1a4a80', '#c4f0ff', '#6ad8ff', '#1f5a94', '#17365c', '#4a9ad8'], ['#c4f0ff', '#6ad8ff', '#2a78b8', '#fff'], ['#6ad8ff', '#c4f0ff'], '', { cab: ['joia', '#e4f8ff', '#2ab8ff'] }),
    inventora: S('#ffa86a', ['#b8683a', '#7c4022', '#f0c890', '#e8a040', '#6b3a20', '#4a2a18', '#c87a48'], ['#f0c890', '#7c4022', '#b8683a', '#ffc83a'], ['#ffa86a', '#f0c890'], ''),
    pirata: S('#ff8a7a', ['#a82a34', '#701820', '#fff0d8', '#ffc83a', '#8a1c28', '#2a1c1c', '#701820'], ['#e4e8f0', '#ffc83a', '#6b3a1c', '#ffc83a'], ['#ff8a7a', '#ffc83a'], ''),
    sacerdote: S('#a8dcff', ['#a8cce8', '#7098c0', '#fff', '#4a8ac8', '#d8ecff', '#4a6a90', '#c4e0f4'], ['#e4f4ff', '#4a8ac8', '#d8dce4', '#a8dcff'], ['#a8dcff', '#fff'], ''),
    samurai: S('#b8e86a', ['#3f6a3a', '#28482a', '#c8d88a', '#e8e0a0', '#2f5230', '#1f2f1c', '#4f8244'], ['#e4f0d8', '#e8e0a0', '#28482a', '#b8e86a'], ['#b8e86a', '#e8e0a0'], '', { cab: ['faixa', '#e8e0a0', '#a8a060'] }),
    necromante: S('#c08aff', ['#4a2a6a', '#2f1848', '#c8c4d8', '#c08aff', '#3a2058', '#1f1230', '#5a3480'], ['#d8d4e8', '#c08aff', '#c8c4d8', '#c08aff'], ['#c08aff', '#e4d8ff'], ''),
    monge: S('#ffb46a', ['#e8802a', '#b05a1c', '#ffe0ec', '#ff8ab8', '#ffc4d8', '#8a4418', '#f09a4a'], ['#ffe0ec', '#ff8ab8', '#b05a1c', '#ffb46a'], ['#ffb8d4', '#ffb46a'], '', { cab: ['flor', '#ffb8d4', '#ffe27a'] }),
  }, T = {}; for (const cls in caras) { const [a, b] = PASSE.skinsDe(cls), nv = k => Object.keys(PASSE.RARIDADE).indexOf(LUXO[k].r) + 1; const { cab, ...cor } = simples[cls].cor; T[a] = { ...simples[cls], cor, cab, cls, nv: nv(a) }; T[b] = { ...caras[cls], cls, nv: nv(b) }; } return T; // nv: 1 comum, 2 rara, 3 épica, 4 lendária
})();
// a skin que está vestida, ou nada
const skinDos = (ks, cls) => PASSE.skinsDe(cls).find(k => ks.includes(k)) || '';
function visualSkin(k, cls, ap) { if (LUXO[k].cls !== cls) return {}; const o = { ...SKINS[k].cor, skin: k }; if (cls === 'barbaro' && !APAR.de(cls, ap)[0]) delete o.roupa, delete o.roupa2; return o; }

// ---------- enfeite da cabeça, por cima do chapéu da classe. L: de lado, C: de costas
const SKIN_CABECA = (() => {
  const chifre = (R, L, Y, k, k2) => { for (const [x, s] of L ? [[9, -1], [14, 1]] : [[7, -1], [18, 1]]) { R(x, Y - 2, 2, 3, k); R(x + s, Y - 4, 2, 3, k); R(x + s * 2, Y - 5, 1, 2, k2); } }, olhos = (R, L, C, Y, k) => { if (!C) for (const x of L ? [15] : [9, 15]) { R(x, Y + 8, 2, 2, k); R(x, Y + 8, 1, 1, '#fff'); } };
  return {
    cavaleiro(R, { L, Y }) { chifre(R, L, Y + 1, '#ffb43a', '#fff3a0'); }, mago(R, { L, Y }) { const x = L ? 9 : 12; R(x - 1, Y - 2, 5, 1, '#fff3a0'); R(x + 1, Y - 4, 1, 5, '#fff3a0'); R(x, Y - 3, 3, 3, '#ffe27a'); R(5, Y + 4, 2, 1, '#fff'); R(19, Y + 4, 2, 1, '#fff'); },
    arqueira(R, { L, Y }) { const x = L ? 9 : 16; R(x, Y, 4, 4, '#ff6aa4'); R(x + 1, Y - 1, 2, 6, '#ffb8d4'); R(x - 1, Y + 1, 6, 2, '#ffb8d4'); R(x + 1, Y + 1, 2, 2, '#ffe27a'); }, ladino(R, { L, C, Y }) { olhos(R, L, C, Y, '#ff3a4a'); R(L ? 14 : 11, Y - 2, 2, 3, '#3a3450'); R(L ? 12 : 13, Y - 3, 2, 3, '#5a3a8a'); },
    barbaro(R, { L, Y }) { R(L ? 7 : 6, Y + 2, L ? 13 : 14, 2, '#c4f4ff'); for (const [x, h] of [[7, 3], [10, 4], [12, 6], [15, 4], [18, 3]]) { R(x, Y + 2 - h, 2, h, '#8fe4ff'); R(x, Y + 2 - h, 1, h, '#fff'); } }, domador(R, { L, C, Y }) { R(7, Y + 3, 12, 1, '#fff3c0'); if (!C) { const x = L ? 15 : 11; R(x, Y + 1, 4, 4, '#fff3c0'); R(x + 1, Y + 1, 3, 2, '#5a6aa8'); } },
    druida(R, { L, Y }) { for (const [x, k] of [[6, '#e0502a'], [9, '#ffc83a'], [12, '#ff8a2a'], [15, '#ffc83a'], [18, '#e0502a']]) { R(x, Y + 1, 3, 3, k); R(x + 1, Y, 1, 1, k); } }, bardo(R, { L, Y }) { R(7, Y - 2, 12, 2, '#22e4ff'); if (L) { R(9, Y + 5, 5, 6, '#ff4ad8'); R(10, Y + 6, 3, 4, '#fff05a'); } else for (const x of [4, 19]) { R(x, Y, 2, 6, '#22e4ff'); R(x, Y + 5, 3, 6, '#ff4ad8'); R(x, Y + 6, 1, 4, '#fff05a'); } },
    lanceira(R, { L, C, Y }) { R(7, Y + 2, 12, 2, '#ffc83a'); if (!C) R(L ? 16 : 12, Y + 1, 2, 3, '#4ab8ff'); for (const [x, s] of L ? [[8, -1]] : [[5, -1], [19, 1]]) { R(x, Y - 1, 2, 5, '#fff'); R(x + s, Y - 3, 2, 5, '#fff'); R(x + s * 2, Y - 4, 1, 4, '#e4e0ff'); } }, inventora(R, { L, C, Y }) { if (!C) { R(L ? 12 : 8, Y + 7, L ? 8 : 10, 4, '#34405a'); R(L ? 13 : 9, Y + 8, L ? 7 : 8, 2, '#4af0ff'); R(L ? 14 : 10, Y + 8, 2, 1, '#fff'); } R(L ? 9 : 5, Y + 6, 2, 5, '#4af0ff'); if (!L) R(19, Y + 6, 2, 5, '#4af0ff'); },
    pirata(R, { L, C, Y }) { if (!C) { const x = L ? 15 : 9; R(x, Y + 7, 3, 3, '#0e2a22'); R(x + 1, Y + 8, 1, 1, '#c4ffe4'); } }, sacerdote(R, { Y }) { R(7, Y - 7, 12, 1, '#ffe27a'); R(5, Y - 6, 2, 2, '#ffc83a'); R(19, Y - 6, 2, 2, '#ffc83a'); R(7, Y - 4, 12, 1, '#ffc83a'); },
    samurai(R, { L, C, Y }) { chifre(R, L, Y + 1, '#fff6e0', '#ffc83a'); if (!C) { R(L ? 12 : 8, Y + 10, L ? 7 : 10, 3, '#c8202e'); R(L ? 15 : 9, Y + 10, 1, 2, '#fff'); R(L ? 18 : 16, Y + 10, 1, 2, '#fff'); } }, necromante(R, { L, C, Y }) { R(6, Y + 1, 14, 2, '#efe9d6'); for (const x of [6, 9, 12, 15, 18]) { R(x, Y - 2, 2, 3, '#efe9d6'); R(x, Y - 2, 1, 1, '#fff'); } olhos(R, L, C, Y, '#8aff5a'); },
    monge(R, { L, C, Y }) { R(7, Y + 3, 12, 2, '#2a9a72'); if (!C) { R(L ? 15 : 11, Y + 2, 4, 4, '#ffc83a'); R(L ? 16 : 12, Y + 3, 2, 2, '#4ae0a0'); } if (L) R(3, Y + 4, 4, 2, '#2a9a72'); if (C) { R(10, Y + 5, 2, 7, '#2a9a72'); R(14, Y + 5, 2, 5, '#1f7a5a'); } },
  };
})();
// as skins raras têm só um enfeite pequeno
const ENFEITE = {
  pluma(R, { L, Y }, k, k2) { const x = L ? 9 : 12; R(x, Y - 4, 3, 5, k); R(x - 2, Y - 5, 4, 3, k); R(x - 1, Y - 5, 2, 1, k2); }, faixa(R, { L, C, Y }, k, k2) { R(7, Y + 3, 12, 2, k); R(7, Y + 4, 12, 1, k2); if (L) { R(4, Y + 4, 3, 2, k); R(3, Y + 6, 2, 2, k2); } if (C) { R(11, Y + 5, 2, 4, k); R(14, Y + 5, 2, 3, k2); } },
  flor(R, { L, Y }, k, k2) { const x = L ? 9 : 16; R(x, Y, 4, 4, k); R(x + 1, Y - 1, 2, 6, k); R(x - 1, Y + 1, 6, 2, k); R(x + 1, Y + 1, 2, 2, k2); }, joia(R, { L, C, Y }, k, k2) { R(7, Y + 3, 12, 1, k); if (!C) { const x = L ? 15 : 11; R(x, Y + 2, 4, 3, k); R(x + 1, Y + 2, 2, 3, k2); } },
};
function cabecaSkin(k, R, o) { const K = SKINS[k]; if (K.nv > 2) SKIN_CABECA[K.cls](R, o); else if (K.cab) ENFEITE[K.cab[0]](R, o, K.cab[1], K.cab[2]); }

// ---------- peça das costas: 44 x 46, com o herói no meio (coluna 22, ombros na linha 30)
const COSTAS = (() => {
  const pinta = f => { const c = tela(44, 46), g = c.getContext('2d'); f(new Proxy({}, { get: (_, n) => FERR[n].bind(null, g) })); return contorno(c); };
  const px = (g, x, y, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const FERR = {
    r: px,
    // os dois lados iguais
    m(g, x, y, w, h, k) { px(g, 22 + x, y, w, h, k); px(g, 22 - x - w, y, w, h, k); },
    poli(g, P, k) { g.fillStyle = k; for (let y = 0; y < 46; y++) for (let x = 0; x < 22; x++) { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, e] = P[j]; if (b > y + .5 !== e > y + .5 && x + .5 < (c - a) * (y + .5 - b) / (e - b) + a) d = !d; } if (d) { g.fillRect(22 + x, y, 1, 1); g.fillRect(21 - x, y, 1, 1); } } },
    risco(g, x, y, x2, y2, w, k) { const n = Math.max(Math.abs(x2 - x), Math.abs(y2 - y)); for (let i = 0; i <= n; i++) FERR.m(g, Math.round(x + (x2 - x) * i / n), Math.round(y + (y2 - y) * i / n), w, w, k); },
    roda(g, f) { for (let y = 0; y < 46; y++) for (let x = 0; x < 44; x++) { const k = f(Math.hypot(x - 21.5, y - 23), Math.atan2(y - 23, x - 21.5), x, y); if (k) px(g, x, y, 1, 1, k); } },
  };
  const conta = (F, n, r, f) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 - 1.571; f(Math.round(21.5 + Math.cos(a) * r), Math.round(23 + Math.sin(a) * r), i); } }, D = {
    cavaleiro: F => { F.poli([[2, 29], [8, 14], [19, 5], [18, 16], [21, 25], [16, 24], [14, 33], [9, 28], [4, 35]], '#a02430'); F.poli([[2, 29], [8, 14], [14, 11], [10, 25], [4, 32]], '#c83a34'); F.risco(3, 28, 8, 13, 2, '#ffb43a'); F.risco(8, 13, 19, 4, 2, '#ffb43a'); F.risco(9, 14, 19, 24, 1, '#5a1822'); F.risco(9, 14, 13, 31, 1, '#5a1822'); },
    mago: F => { F.roda((d, a) => d > 17 && d < 18.6 ? Math.floor(a * 9) % 2 ? '#3a4aa8' : '#6f88e0' : d > 13.2 && d < 14.2 && Math.floor(a * 6) % 3 ? '#26337c' : ''); conta(F, 8, 17.6, (x, y, i) => { const k = i % 2 ? '#9fc4ff' : '#ffe27a', n = i % 2 ? 1 : 2; F.r(x - n, y, n * 2 + 1, 1, k); F.r(x, y - n, 1, n * 2 + 1, k); if (n > 1) F.r(x - 1, y - 1, 3, 3, k); F.r(x, y, 1, 1, '#fff'); }); },
    arqueira: F => { F.poli([[2, 27], [7, 13], [14, 7], [20, 10], [20, 18], [14, 25], [5, 29]], '#ff8ab8'); F.poli([[2, 30], [12, 28], [17, 32], [15, 39], [9, 41], [4, 36]], '#f7a4c8'); F.poli([[6, 24], [10, 14], [15, 11], [17, 16], [12, 22]], '#ffd4e6'); F.poli([[6, 31], [11, 31], [13, 35], [9, 38]], '#fff0f6'); F.m(15, 11, 3, 3, '#fff'); F.m(12, 33, 2, 2, '#e8508a'); },
    ladino: F => { for (const [x, y, k] of [[20, 8, '#262236'], [21, 14, '#3a3450'], [20, 20, '#262236'], [18, 26, '#3a3450'], [15, 32, '#262236'], [10, 37, '#3a3450']]) { F.risco(4, 27, x - 2, y, 3, k); F.m(x - 1, y + 1, 2, 2, '#5a3a8a'); } F.risco(3, 27, 12, 12, 2, '#4a4468'); F.risco(12, 12, 19, 7, 2, '#4a4468'); },
    barbaro: F => { for (const P of [[[1, 28], [8, 4], [12, 7], [8, 27]], [[5, 29], [17, 9], [20, 13], [10, 30]], [[6, 31], [20, 22], [21, 26], [9, 34]]]) { F.poli(P, '#8fe4ff'); const [a, b, , d] = P; F.poli([a, b, [(b[0] + d[0]) / 2, (b[1] + d[1]) / 2]], '#dff6ff'); } F.risco(8, 6, 6, 18, 1, '#fff'); },
    domador: F => { F.roda((d, a, x, y) => d < 17.5 ? Math.hypot(x - 13, y - 14) < 3.4 || Math.hypot(x - 31, y - 20) < 2.6 || Math.hypot(x - 27, y - 9) < 2 || Math.hypot(x - 9, y - 27) < 2.2 || Math.hypot(x - 35, y - 29) < 2 ? '#d8cf9a' : d > 16 ? '#e8dca0' : '#fff6cc' : d < 20 && (x + y) % 2 ? '#8f9fd8' : ''); },
    druida: F => { F.risco(3, 30, 13, 12, 2, '#6b3a1c'); F.risco(8, 21, 19, 18, 1, '#6b3a1c'); F.risco(12, 13, 9, 4, 1, '#6b3a1c'); F.risco(5, 30, 17, 32, 1, '#6b3a1c'); for (const [x, y, k] of [[13, 7, '#e0502a'], [8, 3, '#ffc83a'], [16, 11, '#ff8a2a'], [18, 16, '#e0502a'], [13, 17, '#ffc83a'], [17, 21, '#ff8a2a'], [15, 30, '#e0502a'], [18, 34, '#ffc83a'], [10, 11, '#ff8a2a'], [10, 33, '#ff8a2a']]) { F.m(x, y - 1, 2, 5, k); F.m(x - 1, y, 4, 3, k); F.m(x, y + 1, 1, 1, '#fff3a0'); } },
    bardo: F => { [[7, 14], [11, 22], [15, 28], [19, 18]].forEach(([x, h], i) => { for (let y = 0; y < h; y += 3) F.m(x, 37 - y, 3, 2, y > h * .66 ? '#fff05a' : i % 2 ? '#ff4ad8' : '#22e4ff'); }); },
    lanceira: F => { for (const [x, y, k] of [[20, 5, '#fff'], [21, 11, '#e4e0ff'], [20, 17, '#fff'], [18, 23, '#e4e0ff'], [15, 28, '#fff'], [11, 33, '#e4e0ff'], [7, 37, '#fff']]) { F.risco(3, 27, x - 3, y, 3, k); F.m(x - 1, y, 1, 3, '#c4bce0'); } F.risco(3, 27, 11, 10, 2, '#ffc83a'); F.risco(11, 10, 18, 4, 2, '#ffc83a'); },
    inventora: F => { F.poli([[3, 24], [18, 8], [21, 9], [19, 16], [5, 30]], '#e4ecf6'); F.poli([[4, 29], [19, 20], [20, 24], [7, 33]], '#a4b4cc'); F.risco(6, 24, 18, 11, 1, '#4af0ff'); F.risco(7, 30, 18, 23, 1, '#4af0ff'); F.m(5, 29, 5, 8, '#4a5a78'); F.m(6, 30, 2, 5, '#a4b4cc'); F.m(5, 37, 5, 2, '#34405a'); F.m(6, 39, 3, 4, '#4af0ff'); F.m(7, 39, 1, 5, '#fff'); },
    pirata: F => { F.roda((d, a) => { const s = Math.abs(((a + 6.283) / .7854 + .5) % 1 - .5) * .7854 * d; return d > 11.5 && d < 15 ? d < 12.5 || d > 14 ? '#1f5248' : '#5affb0' : d < 20 && d > 4 && s < 1.1 ? d > 18 ? '#c4ffe4' : '#2ad88a' : d <= 4 ? '#5affb0' : ''; }); },
    sacerdote: F => { F.roda((d, a) => { const s = Math.abs(((a + 6.283) / .3927 + .5) % 1 - .5), par = Math.round((a + 6.283) / .3927) % 2; return d > 11 && d < 13 ? '#fff' : d >= 13 && d < 15 ? '#ffc83a' : d >= 15 && d < (par ? 18 : 21.5) && s * d < (par ? 1.4 : 2) ? par ? '#ffc83a' : '#ffe27a' : ''; }); },
    samurai: F => { F.roda(d => d > 16 && d < 17.6 ? '#c8202e' : ''); conta(F, 8, 16.8, (x, y) => { F.r(x - 2, y - 3, 5, 7, '#c8202e'); F.r(x - 3, y - 2, 7, 5, '#c8202e'); F.r(x - 1, y - 2, 3, 5, '#fff6e0'); F.r(x - 2, y - 1, 5, 3, '#fff6e0'); F.r(x, y - 1, 1, 3, '#2a1f2c'); F.r(x - 1, y, 3, 1, '#2a1f2c'); }); },
    necromante: F => { F.risco(3, 29, 9, 12, 2, '#efe9d6'); F.risco(9, 12, 18, 4, 2, '#efe9d6'); for (const [x, y] of [[20, 14], [19, 23], [15, 31], [9, 36]]) { F.risco(9, 13, x, y, 1, '#efe9d6'); F.m(x - 1, y, 2, 2, '#fff'); } F.m(8, 11, 4, 4, '#bdb397'); F.m(9, 12, 2, 2, '#8aff5a'); F.m(18, 3, 2, 2, '#8aff5a'); },
    monge: F => { let u; for (let i = 0; i <= 90; i++) { const t = i / 90, a = .5 + t * 5.1, r = 17 - Math.sin(t * 9) * 1.5, x = 21.5 + Math.cos(a) * r, y = 23 + Math.sin(a) * r, w = 2 + Math.round(t * 3); F.r(x - w / 2, y - w / 2, w, w, i % 8 < 4 ? '#4ae0a0' : '#2a9a72'); if (i % 12 === 6) F.r(21.5 + Math.cos(a) * (r + w / 2 + 1), 23 + Math.sin(a) * (r + w / 2 + 1), 2, 2, '#ffc83a'); u = [Math.round(x), Math.round(y)]; } const [x, y] = u; F.r(x - 4, y - 1, 8, 7, '#4ae0a0'); F.r(x - 3, y + 4, 9, 3, '#2a9a72'); F.r(x + 1, y + 1, 2, 2, '#fff3a0'); F.r(x - 4, y - 5, 2, 5, '#ffc83a'); F.r(x, y - 4, 2, 4, '#ffc83a'); F.r(x + 5, y + 7, 1, 3, '#ffc83a'); F.r(x + 3, y + 7, 1, 1, '#fff'); },
  }, feito = {}; return cls => feito[cls] ||= pinta(D[cls]);
})();
const temCostas = k => SKINS[k]?.nv > 2, costasSkin = k => COSTAS(SKINS[k].cls), poeDesenho = (g, k) => { if (temCostas(k)) g.drawImage(costasSkin(k), 0, 0); }, RODAM = ['mago', 'pirata', 'sacerdote', 'samurai'], ASAS = ['cavaleiro', 'arqueira', 'ladino', 'lanceira', 'necromante'], NAFRENTE = (k, d) => d === 'u' && temCostas(k) && [...ASAS, 'barbaro', 'druida', 'inventora'].includes(SKINS[k].cls); // de costas, asa e galho cobrem o corpo; lua, anel e timão ficam sempre atrás

// ---------- no mundo
const COSTAS_GEO = new THREE.PlaneGeometry(44 / 16, 46 / 16), COSTAS_TEX = {};
// presa no corpo: anda e balança junto. De costas para a câmera, as asas passam para a frente
function poeCostas(g, k) {
  if (!temCostas(k)) return; const K = SKINS[k], mat = (n, f, o) => new THREE.MeshBasicMaterial({ map: COSTAS_TEX[n] ||= tex(f()), ...o }), m = new THREE.Mesh(COSTAS_GEO.clone(), mat(k, () => costasSkin(k), { alphaTest: .5 })); m.position.y = 1.15; m.position.z = -.05; g.corpo.add(m); g.costas = m;
  const c = g.circulo = new THREE.Mesh(CHAO_GEO.clone(), mat(k + 'c', () => circuloSkin(K), { transparent: true, opacity: .75, depthWrite: false })); c.rotation.x = -PI / 2; c.position.y = .05; c.scale.setScalar(K.nv > 3 ? 1.25 : .95); g.add(c); if (K.nv < 4) return;
  const b = g.brilho = new THREE.Mesh(COSTAS_GEO.clone(), mat(k + 'b', () => brilhoSkin(K.golpe), { transparent: true, opacity: .5, depthWrite: false })); b.position.set(0, 1.15, -.12); g.corpo.add(b);
  g.orbes = K.ar.slice(0, 3).map(cor => { const o = new THREE.Mesh(ORBE_GEO.clone(), new THREE.MeshBasicMaterial({ color: cor })); g.add(o); return o; });
}
const CHAO_GEO = new THREE.PlaneGeometry(2.6, 2.6), ORBE_GEO = new THREE.BoxGeometry(.17, .17, .17);
// o círculo no chão das épicas; o das lendárias tem pontas de estrela
function circuloSkin(K) { const c = tela(48, 48), g = c.getContext('2d'); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const d = Math.hypot(x - 23.5, y - 23.5), a = Math.atan2(y - 23.5, x - 23.5) + 6.283, s = Math.abs((a / .7854 + .5) % 1 - .5) * .7854 * d; const k = d > 17 && d < 18.6 ? K.golpe : d > 14 && d < 15.2 && Math.floor(a * 5) % 2 ? K.ar[1] : K.nv > 3 && d >= 18.6 && d < 23.5 && s < (23.5 - d) * .45 ? K.ar[1] : ''; if (k) { g.fillStyle = k; g.fillRect(x, y, 1, 1); } } return c; }
function brilhoSkin(cor) { const c = tela(44, 46), g = c.getContext('2d'); g.fillStyle = cor; for (let y = 0; y < 46; y++) for (let x = 0; x < 44; x++) { const d = Math.hypot(x - 21.5, y - 23); if (d < 13 || d < 18 && (x + y) % 2 || d < 22 && x % 2 && y % 2) g.fillRect(x, y, 1, 1); } return c; }
function passoSkin(D, g, k, bate, dt, muito) {
  const K = SKINS[k]; if (!K || !g) return; const cls = K.cls, m = g.costas, L4 = K.nv > 3;
  if (m) {
    const d = dirDe(D.fx, D.fz), lado = d === 'l' || d === 'r', t = reduz ? 0 : tempo + D.x * .01, G = L4 ? 1.14 : 1; m.position.z = NAFRENTE(k, d) ? .05 : -.05; m.position.x = d === 'l' ? .18 : d === 'r' ? -.18 : 0;
    m.scale.x = G * (lado && !RODAM.includes(cls) && cls !== 'domador' ? .6 : .9) * (ASAS.includes(cls) ? .94 + Math.sin(t * 4) * .08 : 1); m.scale.y = G * (cls === 'bardo' ? .8 + Math.abs(Math.sin(t * 5)) * .14 : .9); if (RODAM.includes(cls)) m.rotation.z = t * .5; else m.position.y = 1.15 + Math.sin(t * 2.2) * .03;
    g.circulo.visible = !torre && !chefe.ativo && !pesa; g.circulo.rotation.z = -t * .6; /* na luta o chão é só dos avisos de perigo */
    if (L4) { g.brilho.material.opacity = .34 + Math.sin(t * 3) * .14; g.orbes.forEach((o, i) => { const a = t * 2.4 + i * 2.094; o.position.set(Math.cos(a) * 1.05, 1.05 + Math.sin(t * 3 + i * 2) * .3, Math.sin(a) * .75); o.rotation.y = o.rotation.x = a; }); if (g.circulo.visible && !reduz && muito === 1 && (D.onda = (D.onda || 0) + dt) > 3.2) { D.onda = 0; anel(D.x, D.z, 1.5, K.golpe, .7, { cresce: .8, op: .5 }); part(D.x, .3, D.z, K.ar, 16, { vel: 2.2, vy: 2.6, g: 3, vida: .9, tam: .12 }); } }
  }
  // partículas no ar, rastro ao andar e um estouro em cada golpe
  const f = (reduz ? .3 : 1) * muito * (L4 ? 1.7 : 1); if (K.jeito && Math.random() < dt * 9 * f) {
    if (K.jeito === 'gira') { const a = tempo * 3 + (Math.random() < .5 ? 3.14 : 0); part(D.x + Math.cos(a) * .95, .8 + Math.sin(tempo * 2) * .3, D.z + Math.sin(a) * .6, K.ar, 2, { vel: .1, vy: .2, g: 0, vida: .7, tam: .1, area: .05 }); }
    else if (K.jeito === 'cai') part(D.x + rnd(1, -1), 2.2, D.z + rnd(.5, -.3), K.ar, 1, { vel: .5, vy: -.4, g: .7, vida: 1.5, tam: .12 }); else part(D.x + rnd(.85, -.85), rnd(.6, .1), D.z + rnd(.35, -.25), K.ar, 1, { vel: .2, vy: 1.3, g: -.3, vida: 1, tam: .11 });
  }
  const andou = Math.abs(D.x - (D.sx ?? D.x)) + Math.abs(D.z - (D.sz ?? D.z)) > .01; D.sx = D.x; D.sz = D.z; if (andou && K.nv > 1 && Math.random() < dt * (K.nv > 2 ? 14 : 6) * f) part(D.x, .15, D.z + .1, K.ar, 1, { vel: .4, vy: .5, g: .5, vida: .55, tam: .12 });
  if (bate && !D.sb) part(D.x + D.fx * .9, .8, D.z + D.fz * .9, [K.golpe, ...K.ar], (muito < 1 ? .6 : 1) * [0, 3, 5, 11, 20][K.nv] | 0, { vel: 2.4, vy: 1.6, vida: .4, tam: .12 }); D.sb = bate;
}

// ---------- a lojinha: abre pelo ícone ao lado das moedas e reconhece a classe que está jogando
ICONES.lojinha = [['.wwwwwwwwww.', 'rrwwrrwwrrww', 'rrwwrrwwrrww', 'rrwwrrwwrrww', '.rr.ww.rr.w.', '.yyyyyyyyyy.', '.ybbbyykkyy.', '.ybbbyykkyy.', '.ybbbyykkyy.', '.yyyyyykkyy.'], { w: '#fff8e6', r: '#ff5a7a', y: '#ffc83a', b: '#7fe8ff', k: '#7a4a1c' }];
const lojaAberta = () => !$('#painel').hidden && $('#painel').dataset.t === 'skin'; let skA = 1, skT = 0, skDir = 0, skPuxa = null, skMsg = '', skAr = [], skO = {}, skP = {}, skPix = null; const ehCartao = () => skA === 2, temCartao = () => rede && passeRede.dados().cartao | 0, skK = () => ehCartao() ? PASSE.CARTAO.k : PASSE.skinsDe(S.cls)[skA]; // skA: o que está na tela: 0 e 1 as skins, 2 o Cartão de Reinício. skP.e: '' a ficha, 'antes' o que se leva, 'pix' o código. skPix: o Pix que ainda vale, com a skin dele
const topoLojinha = () => {
  const n = v => v.toLocaleString('pt-BR'), abas = PASSE.skinsDe(S.cls).map((q, i) => { const Q = PASSE.precoSkin(q); return [Q.nome, S.luxo.tem.includes(q) ? 'Já é sua' : Q.v ? REAIS(Q.v) : `${img('moeda')}${n(Q.p)}`, Q.cor]; }); abas.push(['Reinício', temCartao() ? 'Você tem 1' : REAIS(PASSE.CARTAO.v), '#a8432a']);
  return `<div class="sktopo"><h2>Lojinha</h2><div class="skabas">${abas.map(([t, p, c], i) => `<button data-sk="aba" data-i="${i}" aria-pressed="${i === skA}" style="--c:${c}"><b>${t}</b><small>${p}</small></button>`).join('')}</div><span>${img('moeda')} ${n(Math.floor(S.moedas))}</span><button class="b2" data-a="fechar" aria-label="Voltar ao jogo">${img('fecha')}</button></div>`;
};
// o cartão fica guardado depois da compra. Usar leva para fora do reino, onde a pessoa vê o que some, escolhe o novo começo e confirma
function htmlCartao() {
  const C = PASSE.CARTAO, tem = temCartao(), D = rede && passeRede.dados(), vende = !!D?.vendeS, paga = !tem && vende && skP.e;
  return `${topoLojinha()}<div class="skduas"><div class="skpalco fixo"><canvas id="skcv" width="52" height="52" role="img" aria-label="${C.nome}"></canvas></div><div class="skfala${paga ? ' pagando' : ''}">${paga ? htmlPagaSkin(C, C, D, ['Zera um personagem, e não dá para desfazer', 'Elemento novo na roleta: ' + TORRE.RAROS.map(r => `${r.nome.toLowerCase()} ${Math.round(r.p * 100)}%`).join(', ')]) : `<small>Para quem quer recomeçar</small><h3>${C.nome}</h3><p>Um personagem seu volta ao nível 1. Você escolhe a classe e gira a roleta do elemento de novo.</p><p>Ficam nome, clã, passe e skins.</p>${tem ? '<button class="b1" id="skb" data-sk="reinicia" data-foco>Usar o cartão</button>' : `<button class="b1" id="skb" data-sk="antes" data-foco ${vende ? '' : 'disabled'}>Comprar por ${REAIS(C.v)}</button>`}<small role="status">${skMsg || (tem ? 'Você ainda confirma antes de reiniciar' : !rede ? 'É do online. No solo, criar outro é grátis' : !vende ? 'A venda está fechada agora' : 'Comprar não reinicia: você decide quando')}</small>`}</div></div>`;
}
function htmlSkins() {
  if (ehCartao()) return htmlCartao(); const k = skK(), L = LUXO[k], K = SKINS[k], tem = S.luxo.tem.includes(k), usa = usaLuxo(k), R = PASSE.precoSkin(k), falta = (R.p || 0) - Math.floor(S.moedas), n = v => v.toLocaleString('pt-BR'), D = rede && passeRede.dados(), vende = !!D?.vendeS, pagando = !tem && R.v && vende && skP.e;
  return `${topoLojinha()}<div class="skduas"><div class="skpalco"><canvas id="skcv" width="52" height="52" role="img" aria-label="${L.nome}. Arraste para girar"></canvas></div><div class="skfala${pagando ? ' pagando' : ''}">${pagando ? htmlPagaSkin(L, R, D) : `<small>Skin de ${nomeCls(S.cls, S.ap)}</small><h3>${L.nome}</h3><p>${L.txt}.</p><ul>${R.tem.map((x, i) => `<li><i style="background:${[K.cor.roupa, K.golpe, K.ar[0]][i]}"></i>${x}</li>`).join('')}</ul>${tem ? `<button class="${usa ? 'b2' : 'b1'}" id="skb" data-sk="usa" data-foco>${usa ? 'Tirar' : 'Usar'}</button>` : R.v ? `<button class="b1" id="skb" data-sk="antes" data-foco ${vende ? '' : 'disabled'}>Comprar por ${REAIS(R.v)}</button>` : `<button class="b1" id="skb" data-sk="compra" data-foco ${falta > 0 ? 'disabled' : ''}>${img('moeda')} Comprar por ${n(R.p)}</button>`}<small role="status">${skMsg || (tem ? usa ? 'Você está usando' : 'Guardada para você' : R.v && !rede ? 'Esta é vendida no jogo online' : R.v && !vende ? 'A venda está fechada agora' : falta > 0 ? `Faltam ${n(falta)} moedas` : 'Só muda o visual, nunca a força')}</small>`}</div></div>`;
}
// skin em dinheiro: primeiro o que a pessoa leva, depois o Pix. Quem diz que foi pago é o servidor, nunca esta tela
function htmlPagaSkin(L, R, D, diz = ['É sua para sempre, só visual', 'Um pagamento só, por Pix']) {
  const X = skP.e === 'pix' && skPix, msg = `<small role="status">${skMsg}</small>`, volta = '<button class="b2" data-sk="volta">Voltar</button>';
  if (X) return `<h3>Pague ${REAIS(X.v)}</h3>${skP.qr && X.img ? `<img class="qr" alt="QR Code do Pix" src="data:image/png;base64,${X.img}">` : `<p>Copie o código, abra <b>Pix Copia e Cola</b> no seu banco, pague e volte aqui.</p><code>${limpo(X.cod)}</code>`}<button class="b1" id="skb" data-sk="copia" data-foco>${skP.copiou || 'Copiar código'}</button><div class="dois">${X.img ? `<button class="b2" data-sk="qr">${skP.qr ? 'Ver código' : 'Ver QR Code'}</button>` : ''}<button class="b2" data-sk="paguei">Já paguei</button></div><small role="status">${skMsg || `Libera sozinho. Vale até ${new Date(X.ate).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`}</small>`;
  return `<h3>${L.nome}<b>${REAIS(R.v)}</b></h3><ul>${diz.map(t => `<li><span>${t}</span></li>`).join('')}<li><span>Ajuda ou devolução, conforme a lei: <nobr>${limpo(D.contato)}</nobr></span></li></ul>${D.conta ? `<label class="pmaior"><input type="checkbox" id="sk-maior" ${skP.maior ? 'checked' : ''}><span>Tenho 18 anos ou mais, ou meu responsável está comprando comigo</span></label><div class="dois">${volta}<button class="b1" id="skb" data-sk="gera" data-foco ${skP.gera ? 'disabled' : ''}>${skP.gera ? 'Gerando...' : 'Pagar com Pix'}</button></div>` : `<p>Primeiro crie um login com e-mail e senha, para não perder o que comprar.</p><div class="dois">${volta}<button class="b1" id="skb" data-sk="login" data-foco>Criar login</button></div>`}${msg}`;
}
const skinNoPix = () => lojaAberta() && skP.e === 'pix'; // foi ao aplicativo do banco com a lojinha aberta
function chegaPixSkin(m) { skP.gera = 0; if (m.cod) { skPix = m; skP.e = 'pix'; skMsg = ''; } else if (m.m) skMsg = m.m; if (m.k === PASSE.CARTAO.k) skA = 2; else if (m.k === PASSE.skinDe(S.cls)) skA = 1; else return; refazSkins(); }
function pagouSkin(k) { if (skPix?.k === k) skPix = null; if (k === PASSE.CARTAO.k) { som('nivel'); if (!lojaAberta()) return aviso('Pagamento confirmado! O Cartão de Reinício está na lojinha'); skA = 2; skP = {}; skMsg = 'Pagamento confirmado! O cartão é seu'; return refazSkins(); } if (rede && k === PASSE.skinDe(S.cls)) { skP = {}; festaSkin(k); if (lojaAberta()) return; } aviso(`Pagamento confirmado! A skin ${LUXO[k].nome} é sua`); }
// a conexão caiu enquanto a pessoa pagava: o jogo entrou de novo sozinho e a lojinha volta para onde estava
function voltaPixSkin() { const A = ehCartao() ? 2 : 1; abrirSkins(); if (!lojaAberta()) return; skA = A; if (A === 2 && temCartao()) return pagouSkin(skK()); if (S.luxo.tem.includes(skK())) return festaSkin(); if (skPix) skP.e = 'pix'; else skMsg = 'O código venceu. Gere outro se ainda não pagou'; refazSkins(); }
function abrirSkins() { if (modo !== 'jogo') return; if (torre || chefe.ativo || pesa) return aviso('Veja a lojinha fora da luta'); som('clique'); salvar(); if (rede) rede.guarda(); skT = skDir = 0; skMsg = ''; skAr = []; skP = {}; { const [a, b] = PASSE.skinsDe(S.cls); skA = usaLuxo(a) || S.luxo.tem.includes(a) && !S.luxo.tem.includes(b) ? 0 : 1; } painel('skin', htmlSkins()); palco(); }
function refazSkins() { if (!lojaAberta()) return; $('#painel .cx').innerHTML = htmlSkins(); palco(); $('#skb')?.focus({ preventScroll: true }); }
function festaSkin(k = skK()) { skA = PASSE.skinsDe(S.cls).indexOf(k); som('nivel'); skMsg = 'É sua! Já está vestida'; if (lojaAberta()) refazSkins(); if (heroi) part(P.x, 1, P.z, SKINS[k].ar, 40, { vel: 4, vy: 5 }); }
$('#bskin').onclick = e => { e.currentTarget.blur(); ligarSom(); abrirSkins(); };
$('#painel').addEventListener('click', e => {
  const a = e.target.closest('button')?.dataset.sk; if (!a || !lojaAberta() || performance.now() - painelT < 250) return; const k = skK(); skMsg = '';
  if (a === 'aba') { const i = +e.target.closest('button').dataset.i; if (i === skA) return; skA = i; skP.e = ''; skT = skDir = 0; skAr = []; som('clique'); refazSkins(); return $(`.skabas [data-i="${i}"]`).focus({ preventScroll: true }); }
  if (a === 'compra') { if (!(S.moedas >= PASSE.precoSkin(k).p)) return; if (rede) { rede.guarda(); return rede.envia({ t: 'luxo', o: 'skin', k }); } if (!PASSE.compraSkin(S.luxo, S, k)) return; criarHeroi(); desenharHeroi(); salvar(); return festaSkin(); }
  if (a === 'reinicia') return passeRede.reinicia();
  if (a === 'antes') { if (skPix && (skPix.k !== k || skPix.ate < Date.now())) skPix = null; skP.e = skPix ? 'pix' : 'antes'; return refazSkins(); }
  if (a === 'volta') { skP.e = ''; return refazSkins(); } if (a === 'login') return passeRede.criaLogin(); if (a === 'qr') { skP.qr = !skP.qr; return refazSkins(); }
  if (a === 'gera') { if (!skP.maior) { skMsg = 'Marque a caixinha para continuar'; refazSkins(); return $('#sk-maior').focus({ preventScroll: true }); } skP.gera = 1; passeRede.pix({ o: 'abre', ok: 1, s: ehCartao() ? 2 : 1 }); return refazSkins(); }
  if (a === 'paguei') { skMsg = 'Conferindo com o banco...'; passeRede.pix({ o: 've', s: ehCartao() ? 2 : 1 }); return refazSkins(); }
  if (a === 'copia') { const ok = () => { skP.copiou = 'Copiado!'; refazSkins(); setTimeout(() => { skP.copiou = ''; const b = $('[data-sk=copia]'); if (b) b.textContent = 'Copiar código'; }, 2500); }, na = () => { skP.qr = 0; skMsg = 'Segure o código e copie'; refazSkins(); const c = $('.skfala code'); if (c) getSelection().selectAllChildren(c); }; return navigator.clipboard ? navigator.clipboard.writeText(skPix.cod).then(ok, na) : na(); }
  if (a !== 'usa') return; if (rede) return rede.envia({ t: 'luxo', o: 'usa', k }); trocaLuxo(k); som('bloqueio'); criarHeroi(); desenharHeroi(); salvar(); refazSkins();
});
$('#painel').addEventListener('change', e => { if (e.target.id === 'sk-maior') skP.maior = e.target.checked; });
// arrastar gira o boneco; solto, ele anda, gira e ataca sozinho
$('#painel').addEventListener('pointerdown', e => { if (e.target.closest('.skpalco')) skPuxa = { x: e.clientX, d: skDir }; });
addEventListener('pointermove', e => { if (!skPuxa) return; const d = skPuxa.d + Math.round((e.clientX - skPuxa.x) / 45); if (d !== skDir) { skDir = d; skT = 1; palco(); } }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { skPuxa = null; });
function palco(cv = $('#skcv'), k = skK(), el = S.el, ap = S.ap) {
  if (!cv) return; if (k === PASSE.CARTAO.k) return pintaCartao(cv.getContext('2d')); const K = SKINS[k], cls = K.cls, g = cv.getContext('2d'), d = ['d', 'r', 'u', 'l'][(skDir % 4 + 4) % 4], bate = d === 'r' && skT % 14 > 9, q = bate ? 4 : skT % 4, ks = [k], id = [k, el, ap, d, q].join(); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 52, 52); g.fillStyle = '#0005'; g.fillRect(16, 47, 20, 3);
  if (K.nv > 2) { const n = K.nv > 3 ? 32 : 24, r = K.nv > 3 ? 25 : 20; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + skT * .08; g.fillStyle = i % 2 ? K.golpe : K.ar[1]; g.fillRect(26 + Math.cos(a) * r | 0, 47 + Math.sin(a) * 4 | 0, 2, 1); } } if (K.nv > 3) { g.globalAlpha = .3 + Math.sin(skT * .5) * .12; g.drawImage(skO[k] ||= brilhoSkin(K.golpe), 4, 3); g.globalAlpha = 1; }
  const orbe = f => { if (K.nv > 3) K.ar.slice(0, 3).forEach((c, i) => { const a = skT * .3 + i * 2.094, s = Math.sin(a); if (s > 0 === f) { const x = 26 + Math.cos(a) * 21 | 0, y = 30 + s * 6 | 0; g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1, 4, 4); g.fillStyle = c; g.fillRect(x, y, 3, 3); } }); }; orbe(false); g.drawImage(skO[id] ||= heroiLuxo(cls, el, ap, ks, d, q), 4, 5); orbe(true);
  if (bate) for (let y = 5; y < 52; y++) for (let x = 26; x < 52; x++) { const r = Math.hypot(x - 26, y - 31), a = Math.atan2(y - 31, x - 26); if (Math.abs(a) < 1.1 && r > 20 && r < 26 - Math.abs(a) * 3) { g.fillStyle = r > 23 ? K.golpe : '#fff'; g.fillRect(x, y, 1, 1); } }
  if (K.jeito && skAr.length < (K.nv > 3 ? 44 : 26)) for (let i = 0; i < 2; i++) skAr.push({ x: rnd(48, 3), y: K.jeito === 'cai' ? rnd(10, 0) : rnd(49, 30), a: rnd(6.3), v: rnd(26, 12) | 0, k: K.ar[Math.random() * K.ar.length | 0], n: Math.random() < .5 ? 2 : 1 });
  for (const p of skAr) { p.v--; if (K.jeito === 'gira') { p.a += .22; p.x = 26 + Math.cos(p.a) * 22; p.y = 30 + Math.sin(p.a) * 8 - p.n * 3; } else { p.y += K.jeito === 'cai' ? 1.7 : -1.6; p.x += Math.sin(p.y / 5 + p.a) * .8; } g.fillStyle = p.k; g.fillRect(p.x | 0, p.y | 0, p.n, p.n); } skAr = skAr.filter(p => p.v > 0);
}
// o cartão: moldura dourada, o boneco de quem joga e a seta que dá a volta
function pintaCartao(g) {
  const y = Math.round(Math.sin(skT * .25)) + 4, q = (x0, y0, w, h, c) => { g.fillStyle = c; g.fillRect(x0, y0, w, h); }; g.imageSmoothingEnabled = false; g.clearRect(0, 0, 52, 52); q(14, 48, 24, 2, '#0005'); q(8, y, 36, 42, '#1d1626'); q(9, y + 1, 34, 40, '#ffc83a'); q(9, y + 38, 34, 3, '#d8922a'); q(12, y + 4, 28, 34, '#1d1626'); q(13, y + 5, 26, 32, '#a8432a'); q(13, y + 5, 26, 12, '#c85a34');
  for (let i = 0; i < 22; i++) { const a = .5 + i / 22 * 5.2 + skT * .12; q(Math.round(25 + Math.cos(a) * 11), Math.round(y + 20 + Math.sin(a) * 11), 2, 2, i > 18 ? '#fff' : '#ffe27a'); }
  g.drawImage(skO['c' + S.cls + S.el + S.ap] ||= boneco(vestir(S.cls, S.el, {}, S.ap), 'd', 0), 0, 0, 26, 34, 16, y + 7, 20, 26); for (const [a, b] of [[10, 2], [40, 2], [10, 38], [40, 38]]) q(a, y + b, 2, 2, '#fff8e6');
}
setInterval(() => { if (!lojaAberta() || reduz) return; skT++; if (!skPuxa && skT % 14 === 0) skDir++; palco(); }, 130);
