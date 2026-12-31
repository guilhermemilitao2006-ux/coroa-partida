// ARTE: sprites, ícones e texturas, tudo desenhado por código em pixels.
if (!window.THREE) document.getElementById('carrega').textContent = 'Não foi possível carregar o jogo. Verifique a internet e recarregue.';
const ELEM = {
  raio: { nome: 'Raio', cor: '#ffd83d', cor2: '#c98a12', claro: '#fff6b8', dica: 'Rápido e certeiro. Liga mecanismos antigos.' },
  agua: { nome: 'Água', cor: '#3fa9f5', cor2: '#1f5fb8', claro: '#c4ecff', dica: 'Cura e controla. Apaga chamas mágicas.' },
  fogo: { nome: 'Fogo', cor: '#ff6a2b', cor2: '#b52a18', claro: '#ffd08a', dica: 'Dano puro. Queima cipós e mato alto.' },
};
const TINTA = '#1d1626';

// gerador aleatório com semente, para o mapa ser sempre igual
function semente(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function tela(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c, rx, ry) {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); }
  return t;
}
function contorno(c) {
  const g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h).data;
  const cheio = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  g.fillStyle = TINTA;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    if (!cheio(x, y) && (cheio(x - 1, y) || cheio(x + 1, y) || cheio(x, y - 1) || cheio(x, y + 1))) g.fillRect(x, y, 1, 1);
  return c;
}
function espelhar(c) { const o = tela(c.width, c.height), g = o.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return o; }

// Boneco: 26x34 px, dir 'd' (frente) 'u' (costas) 'r' (lado). q = quadro 0..3 andar, 4 ataque
function boneco(o, dir, q) {
  const c = tela(26, 34), g = c.getContext('2d');
  const R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
  const passo = q === 1 ? 1 : q === 3 ? 2 : 0, b = passo ? 1 : 0, lado = dir === 'r', costas = dir === 'u';
  const { pele, pele2, cabelo, cabelo2, roupa, roupa2, detalhe, bota } = o;
  const Y = 6 - b;
  // capa atrás
  if (o.capa && !costas) lado ? R(6, Y + 14, 4, 9, o.capa) : (R(7, Y + 14, 12, 8, o.capa));
  // pernas
  if (o.manto) {
    R(8, Y + 14, 10, 6, roupa); R(7, Y + 19, 12, 6 + b, roupa); R(lado ? 7 : 16, Y + 15, lado ? 2 : 3, 10 + b, roupa2);
    R(7, Y + 24 + b - 1, 12, 1, detalhe);
    if (passo === 1) R(8, 30, 4, 2, bota); else if (passo === 2) R(14, 30, 4, 2, bota); else { R(9, 30, 3, 2, bota); R(14, 30, 3, 2, bota); }
  } else {
    const e = passo === 1 ? 2 : 0, d = passo === 2 ? 2 : 0;
    if (lado) { R(10 - (passo ? 2 : 0), 25, 4, 5 - e, o.calca); R(10 - (passo ? 2 : 0), 29 - e, 4, 3, bota); R(12 + (passo ? 2 : 0), 25, 4, 5 - d, o.calca); R(12 + (passo ? 2 : 0), 29 - d, 5, 3, bota); }
    else { R(9, 25, 3, 5 - e, o.calca); R(8, 29 - e, 4, 3, bota); R(14, 25, 3, 5 - d, o.calca); R(14, 29 - d, 4, 3, bota); }
    // tronco
    R(8, Y + 14, 10, 8, roupa); R(lado ? 8 : 15, Y + 14, 3, 8, roupa2); R(8, Y + 20, 10, 1, detalhe);
    if (o.cilios) for (const x of lado ? [] : [8, 17]) g.clearRect(x, Y + 17, 1, 3); // cintura
    if (o.avental && !costas) R(10, Y + 16, 6, 6, o.avental);
    if (o.costelas && !costas) for (let i = 0; i < 3; i++) R(9, Y + 15 + i * 2, 8, 1, TINTA);
    if (o.peito && !costas) { R(10, Y + 15, lado ? 6 : 6, 4, o.peito); R(12, Y + 16, 2, 2, detalhe); }
  }
  // braços
  const br = o.ombro || roupa;
  if (lado) { const a = q === 4 ? 4 : passo === 1 ? 2 : passo === 2 ? -2 : 0; R(11 + a, Y + 15, 4, q === 4 ? 3 : 5, br); R(q === 4 ? 18 : 12 + a, Y + (q === 4 ? 15 : 20), 3, 2, pele); }
  else { const l = passo === 1 ? 1 : 0, r = passo === 2 ? 1 : 0; R(5, Y + 14 + l, 3, 5, br); R(5, Y + 19 + l, 3, 2, pele); R(18, Y + 14 + r, 3, q === 4 ? 7 : 5, br); R(18, Y + (q === 4 ? 21 : 19) + r, 3, 2, pele); }
  // capa nas costas
  if (o.capa && costas) { R(7, Y + 14, 12, 10, o.capa); R(16, Y + 14, 3, 10, o.capa2); }
  // cabeça
  R(7, Y + 4, 12, 9, pele); R(8, Y + 13, 10, 1, pele2); R(lado ? 7 : 17, Y + 5, 2, 8, pele2);
  if (o.orelhas) { if (lado) R(5, Y + 6, 4, 3, pele2); else { R(3, Y + 6, 4, 3, pele); R(19, Y + 6, 4, 3, pele2); } }
  if (!costas) {
    const ol = o.olho || TINTA;
    if (o.caveira) { const xs = lado ? [14] : [9, 14]; xs.forEach(x => { R(x, Y + 7, 3, 3, TINTA); R(x + 1, Y + 8, 1, 1, ol); }); R(lado ? 14 : 10, Y + 12, lado ? 5 : 6, 1, TINTA); }
    else if (lado) { R(16, Y + 8, 2, 3, ol); R(16, Y + 8, 1, 1, '#fff'); R(14, Y + 11, 2, 1, o.rosa || pele2); }
    else { R(9, Y + 8, 2, 3, ol); R(15, Y + 8, 2, 3, ol); R(9, Y + 8, 1, 1, '#fff'); R(15, Y + 8, 1, 1, '#fff'); R(8, Y + 11, 2, 1, o.rosa || pele2); R(16, Y + 11, 2, 1, o.rosa || pele2); }
    if (o.cilios) { lado ? R(18, Y + 7, 1, 2, ol) : (R(8, Y + 7, 1, 2, ol), R(17, Y + 7, 1, 2, ol), R(12, Y + 11, 2, 1, '#c2405a')); }
  }
  // cabelo
  if (cabelo) {
    R(7, Y + 1, 12, 4, cabelo); const cu = o.curto ? 3 : 0; R(6, Y + 3, 2, (costas ? 9 : 6) - cu, cabelo); R(18, Y + 3, 2, (costas ? 9 : 6) - cu, cabelo2); R(9, Y, 8, 1, cabelo);
    if (costas) { R(7, Y + 4, 12, 8 - cu, cabelo); R(15, Y + 4, 3, 8 - cu, cabelo2); }
    else if (lado) { R(6, Y + 4, 5, 8 - cu, cabelo); R(6, Y + 9 - cu, 3, 3, cabelo2); R(15, Y + 5, 3, 1, cabelo); }
    else { R(9, Y + 5, 3, 1, cabelo); R(14, Y + 5, 2, 1, cabelo2); }
    if (o.coque) { R(10, Y - 3, 6, 4, cabelo); R(14, Y - 3, 2, 4, cabelo2); }
    if (o.barba && !costas) { R(lado ? 13 : 8, Y + 11, lado ? 6 : 10, 3, cabelo); }
  }
  if (o.elmo) {
    R(7, Y + 1, 12, 5, o.elmo); R(9, Y, 8, 1, o.elmo); R(6, Y + 3, 2, 8, o.elmo); R(18, Y + 3, 2, 8, o.elmo2); R(15, Y + 1, 3, 4, o.elmo2); R(9, Y + 1, 3, 1, '#fff'); R(7, Y + 5, 12, 1, o.elmo2);
    if (costas) { R(7, Y + 4, 12, 9, o.elmo); R(15, Y + 4, 4, 9, o.elmo2); }
    if (lado) { R(6, Y + 4, 6, 9, o.elmo); R(6, Y + 10, 6, 3, o.elmo2); }
    lado ? (R(5, Y - 2, 9, 3, detalhe), R(3, Y, 4, 4, detalhe)) : (R(11, Y - 3, 4, costas ? 9 : 5, detalhe), R(13, Y - 3, 2, costas ? 9 : 5, o.det2));
  }
  if (o.capacete) { R(7, Y + 1, 12, 4, o.capacete); R(9, Y, 8, 1, o.capacete); R(6, Y + 4, 14, 1, o.cap2); R(15, Y + 1, 4, 3, o.cap2); if (!costas) { R(lado ? 16 : 11, Y + 1, 3, 3, '#fff3a0'); R(lado ? 17 : 12, Y + 2, 1, 1, '#fff'); } }
  if (o.picareta) { const x = lado ? 18 : costas ? 4 : 21; R(x, Y + 9, 1, 14, '#8a5a2b'); R(x - 3, Y + 8, 7, 2, '#c5cfdf'); R(x - 4, Y + 10, 2, 1, '#8592ad'); R(x + 3, Y + 10, 2, 1, '#8592ad'); }
  if (o.chapeu) {
    R(3, Y + 4, 20, 2, o.chapeu); R(4, Y + 5, 18, 1, o.chapeu2); R(7, Y, 12, 4, o.chapeu); R(9, Y - 3, 8, 3, o.chapeu); R(lado ? 7 : 12, Y - 5, 5, 2, o.chapeu); R(15, Y - 2, 3, 5, o.chapeu2); R(7, Y + 2, 12, 2, detalhe);
  }
  if (o.musgo) { R(8, Y + 1, 5, 2, o.musgo); R(7, Y + 3, 2, 3, o.musgo); R(15, Y + 14, 3, 2, o.musgo); }
  if (o.capuz) { R(7, Y + 1, 12, 4, o.capuz); R(9, Y, 8, 1, o.capuz); R(6, Y + 3, 2, 10, o.capuz); R(18, Y + 3, 2, 10, o.capuz2); if (costas) { R(7, Y + 4, 12, 9, o.capuz); R(15, Y + 4, 3, 9, o.capuz2); } else if (lado) { R(6, Y + 4, 6, 9, o.capuz); R(6, Y + 10, 5, 3, o.capuz2); } if (!costas) R(lado ? 12 : 8, Y + 11, lado ? 7 : 10, 3, o.mascara); }
  if (o.chifres) { R(6, Y + 3, 14, 2, detalhe); for (const x of lado ? [8] : [3, 21]) { R(x, Y + 1, 3, 3, '#e8dcc0'); R(x + (x < 9 ? 0 : 1), Y - 2, 2, 3, '#fff6e0'); } }
  if (o.tranca) { if (costas) { R(11, Y + 11, 4, 9, cabelo); R(13, Y + 11, 2, 9, cabelo2); R(11, Y + 18, 4, 1, detalhe); } else if (lado) { R(4, Y + 8, 3, 9, cabelo); R(4, Y + 15, 3, 1, detalhe); } else { R(6, Y + 9, 3, 8, cabelo); R(6, Y + 15, 3, 1, detalhe); } R(lado ? 8 : 7, Y + 3, lado ? 10 : 12, 1, detalhe); }
  if (o.faixa) { R(lado ? 8 : 7, Y + 3, lado ? 10 : 12, 1, detalhe); if (lado) R(4, Y + 3, 3, 2, detalhe); else if (costas) R(12, Y + 4, 2, 4, detalhe); }
  if (o.franja) { if (costas) R(8, Y + 12, 10, 2, cabelo); else if (lado) { R(13, Y + 6, 5, 1, cabelo); R(7, Y + 12, 3, 2, cabelo2); } else { R(8, Y + 6, 5, 1, cabelo); R(14, Y + 6, 4, 1, cabelo2); } }
  if (o.longo) { const t = o.elmo || o.capuz ? 5 : 0; if (costas) { R(6, Y + 6 + t, 14, 12 - t, cabelo); R(16, Y + 6 + t, 3, 12 - t, cabelo2); R(8, Y + 18, 9, 1, cabelo); } else if (lado) { R(4, Y + 6 + t, 4, 12 - t, cabelo); R(4, Y + 15, 2, 3, cabelo2); } else { R(5, Y + 6 + t, 3, 11 - t, cabelo); R(18, Y + 6 + t, 3, 11 - t, cabelo2); if (t) { R(9, Y + 6, 4, 1, cabelo); R(14, Y + 6, 3, 1, cabelo2); } } }
  if (o.trancas) for (const x of lado ? [5] : costas ? [7, 16] : [5, 18]) { R(x, Y + 9, 3, 10, x > 9 ? cabelo2 : cabelo); R(x, Y + 12, 3, 1, cabelo2); R(x, Y + 15, 3, 1, x > 9 ? cabelo : cabelo2); R(x, Y + 18, 3, 1, detalhe); }
  if (o.aljava) { const x = costas ? 15 : lado ? 5 : 18; if (costas || lado) { R(x, Y + 13, 4, 8, '#8a5a2b'); R(x, Y + 14, 4, 1, '#c98a4a'); } for (const i of [0, 2]) R(x + i, Y + (costas || lado ? 10 : 11) + (i ? 1 : 0), 1, 3, i ? detalhe : '#fff'); }
  // equipamento
  if (o.extra) EXTRA[o.extra](R, o, { L: lado, C: costas, Y, q4: q === 4, a: passo === 1 ? 2 : passo === 2 ? -2 : 0, l: passo === 1 ? 1 : 0, r: passo === 2 ? 1 : 0 });
  if (o.skin) SKIN_CABECA[o.skin](R, { L: lado, C: costas, Y }); // enfeite das skins da lojinha
  if (o.arco) { const k = o.lamina || '#a86d3b', x = lado ? (q === 4 ? 21 : 19) : costas ? 3 : 21, s = costas ? -1 : 1, l = o.longa ? 1 : 0; for (const [dx, y, h] of [[0, 8 - l, 3], [1, 10, 3], [2, 12, 7], [1, 18, 3], [0, 20, 3 + l]]) R(x + dx * s, Y + y, 1 + (l && dx === 2 ? 1 : 0), h, k); R(x - s, Y + 9, 1, 13, '#fff6e0'); if (q === 4 && lado) { R(14, Y + 15, 9, 1, '#fff6e0'); R(23, Y + 15, 1, 1, detalhe); } }
  if (o.adagas) { const k = o.lamina || '#dfe7f2', g2 = o.guarda || '#8a5a2b', n = 5 + (o.longa ? 1 : 0); if (lado) { if (q === 4) { R(20, Y + 14, 1, 4, g2); R(21, Y + 15, 4, 2, k); } else { R(16, Y + 20, 1, 3, g2); R(17, Y + 21, n, 1, k); R(9 - n, Y + 19, n, 1, k); R(9, Y + 18, 1, 3, g2); } } else for (const x of [5, 19]) { R(x, Y + 21 + (q === 4 ? 1 : 0), 3, 1, g2); R(x + 1, Y + 22 + (q === 4 ? 1 : 0), 1 + (n > 5), Math.min(n, 5), k); } }
  if (o.machado) { const k = o.lamina || '#c5cfdf', g2 = o.guarda || '#8a5a2b', x = lado ? (q === 4 ? 21 : 18) : costas ? 4 : 21, l = o.longa ? 1 : 0; R(x, Y + 7, 1, 19, g2); if (lado) { const f = q === 4 ? 1 : 3; R(x + 1, Y + 7 - l, f + 1, 7 + l * 2, k); R(x + f + 1, Y + 7 - l, 1, 7 + l * 2, '#fff'); } else { R(x - 3, Y + 7 - l, 3, 6 + l * 2, k); R(x + 1, Y + 8 - l, 2, 4 + l * 2, k); R(x - 3, Y + 7 - l, 1, 6 + l * 2, '#fff'); } }
  if (o.escudo && !costas) { const x = lado ? 12 : 2, y = Y + 14; R(x, y, 7, 7, o.elmo); R(x + 1, y + 7, 5, 2, o.elmo2); R(x + 1, y + 1, 5, 5, detalhe); R(x + 3, y + 1, 1, 6, '#fff'); }
  if (o.espada && q !== 4) { const k = o.lamina || '#dfe7f2', g2 = o.guarda || '#8a5a2b', n = o.longa || 0; if (lado) { R(4 - n, Y + 18, 7 + n, 2 + (n > 1), k); R(10, Y + 17, 1, 4, g2); } else { R(costas ? 5 : 20, Y + 20 - (n > 1 ? 1 : 0), n > 1 ? 3 : 2, Math.min(7 + n, 8), k); R(costas ? 4 : 19, Y + 19, 4, 1, g2); } }
  if (o.cajado) { const x = lado ? (q === 4 ? 21 : 18) : costas ? 4 : 21; R(x, Y + 8, 1, 18, o.haste || '#8a5a2b'); if (o.coroa) { R(x - 2, Y + 3, 1, 5, o.haste); R(x + 2, Y + 3, 1, 5, o.haste); R(x - 1, Y + 8, 3, 1, o.haste); } R(x - 1, Y + 4, 3, 4, o.orbe || detalhe); R(x - 1, Y + 4, 1, 2, '#fff'); }
  if (o.martelo && !costas) { R(20, Y + 12, 2, 9, '#8a5a2b'); R(18, Y + 10, 6, 4, '#8d95a6'); }
  if (o.porrete) { const x = lado ? 18 : costas ? 4 : 20; R(x, Y + 12, 3, 8, '#7a4a26'); R(x, Y + 11, 3, 3, '#a86d3b'); }
  return contorno(c);
}
const PELE = { pele: '#f7c9a0', pele2: '#d99a72', rosa: '#ef9a86' }, PELE_E = { pele: '#a86a43', pele2: '#7f4a2d', rosa: '#c2694a' };
function fantasia(tipo, el) {
  const E = ELEM[el] || (el === '?' ? { cor: '#c8ccd8', cor2: '#6f7690', claro: '#fff' } : ELEM.raio);
  if (FANT2[tipo]) return FANT2[tipo](E); // as dez classes de classes2.js
  return {
    cavaleiro: { ...PELE, roupa: '#aab6cb', roupa2: '#7683a0', peito: E.cor2, detalhe: E.cor, det2: E.cor2, bota: '#5b6480', calca: '#4a4f6b', elmo: '#c5cfdf', elmo2: '#8592ad', capa: E.cor, capa2: E.cor2, ombro: '#dfe7f2', escudo: 1, espada: 1 },
    mago: { ...PELE_E, cabelo: '#efe6da', cabelo2: '#c4b5a6', roupa: E.cor2, roupa2: '#2b2350', detalhe: E.cor, bota: '#3a2a3c', manto: 1, chapeu: E.cor2, chapeu2: '#2b2350', cajado: 1 },
    arqueira: { ...PELE, cabelo: '#c8502a', cabelo2: '#8f3218', roupa: '#4f9a5c', roupa2: '#2f6a40', detalhe: E.cor, bota: '#6b4a34', calca: '#7a5c40', capa: E.cor2, capa2: '#2a3a4a', tranca: 1, aljava: 1, arco: 1 },
    ladino: { ...PELE_E, roupa: '#4a4468', roupa2: '#2e2a48', detalhe: E.cor, bota: '#2a2438', calca: '#3a3450', capuz: '#5a5280', capuz2: '#3a3458', mascara: E.cor, capa: E.cor2, capa2: '#241e38', adagas: 1 },
    barbaro: { ...PELE, cabelo: '#e0a040', cabelo2: '#a86a20', roupa: '#d99a72', roupa2: '#b87850', detalhe: E.cor, peito: E.cor2, bota: '#5a3b2a', calca: '#6b4a34', ombro: '#8a5a3a', barba: 1, chifres: 1, machado: 1 },
    ancia: { ...PELE_E, cabelo: '#e9e4ee', cabelo2: '#b9b0c4', roupa: '#7d4a9c', roupa2: '#55306f', detalhe: '#f2c14e', bota: '#3a2a3c', manto: 1, coque: 1 },
    ferreiro: { ...PELE, cabelo: '#8a3b1d', cabelo2: '#5f2613', roupa: '#b9553a', roupa2: '#8a3b28', detalhe: '#4a2c1c', bota: '#3b2a24', calca: '#4c4458', avental: '#6b4a34', barba: 1, martelo: 1 },
    pocoes: { ...PELE, cabelo: '#2d7a63', cabelo2: '#1c5445', roupa: '#f0e3cf', roupa2: '#cdb596', detalhe: '#e0567a', bota: '#6b3a4a', manto: 1, coque: 1 },
    menino: { ...PELE_E, cabelo: '#2b1d1a', cabelo2: '#160e0d', roupa: '#f2b632', roupa2: '#c98a1e', detalhe: '#b5442e', bota: '#5a3b2a', calca: '#3b6ea8' },
    viajante: { ...PELE, cabelo: '#d8a03a', cabelo2: '#a87222', roupa: '#3f7d58', roupa2: '#2a5a40', detalhe: '#e8d9a8', bota: '#5a3b2a', calca: '#6b5a48', capa: '#b5442e', capa2: '#86301f' },
    pescadora: { ...PELE, cabelo: '#4a2c1c', cabelo2: '#2f1a10', roupa: '#3f8fb8', roupa2: '#2a6488', detalhe: '#ffe08a', bota: '#e0a030', calca: '#d8c8a0', avental: '#e8d9a8' },
    fazendeira: { ...PELE_E, cabelo: '#e9e4ee', cabelo2: '#b9b0c4', roupa: '#d8503a', roupa2: '#a83828', detalhe: '#ffe08a', bota: '#6b4a34', manto: 1, chapeu: '#e8c050', chapeu2: '#c89a30', avental: '#fff2dc' },
    marujo: { ...PELE, cabelo: '#6b3a1c', cabelo2: '#4a2612', roupa: '#f4f0e4', roupa2: '#c8d4e4', detalhe: '#3f7fd0', bota: '#4a3424', calca: '#2f5a88', barba: 1 },
    goblin: { pele: '#f0793a', pele2: '#b9471f', roupa: '#6a3b2a', roupa2: '#4a271c', detalhe: '#f4c542', bota: '#3b2320', calca: '#4c2c22', orelhas: 1, olho: '#fff3a0', cabelo: '#ffcf4a', cabelo2: '#f28a2a', porrete: 1 },
    esqueleto: { pele: '#efe9d6', pele2: '#bdb397', roupa: '#d9d0b6', roupa2: '#a89e82', detalhe: '#6f6750', bota: '#cfc6ab', calca: '#bdb397', caveira: 1, costelas: 1, olho: '#a7ff5a', musgo: '#5fa83e' },
    resgatado: { ...PELE_E, cabelo: '#4a2c1c', cabelo2: '#2f1a10', roupa: '#d8703a', roupa2: '#a04c22', detalhe: '#4a2c1c', bota: '#3b2a24', calca: '#4c5a88', capacete: '#ffc83a', cap2: '#c98a1e' },
    congelado: { pele: '#a8dcff', pele2: '#6fa8dc', cabelo: '#e8fbff', cabelo2: '#b8dcf4', roupa: '#6f8fc8', roupa2: '#4a659c', detalhe: '#dff4ff', bota: '#34466f', calca: '#4a5f94', capacete: '#8fb0d8', cap2: '#5f7fb0', olho: '#ff4f6a', rosa: '#dff4ff', barba: 1, picareta: 1 },
  }[tipo];
}
const cacheSprite = {};
// devolve { d:[tex..], u:[..], r:[..], l:[..], tela: canvas de frente }
function vestir(tipo, el, visual, ap) { const b = APAR.veste(tipo, fantasia(tipo, el), ap), o = { ...b, ...visual }; for (const k of ['elmo', 'elmo2', 'chapeu', 'chapeu2', 'capuz', 'capuz2', 'gorro', 'gorro2']) if (!(k in b)) delete o[k]; return o; } // roupa nova não põe chapéu em quem usa elmo
function folha(tipo, el, visual, chave = '', ap = null) {
  const k = tipo + (el || '') + chave + (ap ? '|' + ap : ''); if (cacheSprite[k]) return cacheSprite[k];
  const o = vestir(tipo, el, visual, ap), s = {};
  for (const d of 'dur') s[d] = [0, 1, 2, 3, 4].map(q => boneco(o, d, q));
  s.l = s.r.map(espelhar);
  const r = { tela: s.d[0], w: 26, h: 34 };
  for (const d of 'durl') r[d] = s[d].map(c => tex(c));
  return cacheSprite[k] = r;
}
function gosma() {
  if (cacheSprite.gosma) return cacheSprite.gosma;
  const f = [[9, 8], [11, 6], [8, 10], [11, 6], [9, 8]].map(([rx, ry]) => {
    const c = tela(26, 24), g = c.getContext('2d');
    for (let y = -ry; y <= 0; y++) for (let x = -rx; x <= rx; x++) {
      const v = (x / rx) ** 2 + (y / ry) ** 2; if (v > 1) continue;
      g.fillStyle = v > .72 && x > 0 ? '#2a6fc4' : y > -2 ? '#2f7fd6' : x < -rx * .3 && y < -ry * .55 ? '#c9f1ff' : '#4fb3f6';
      g.fillRect(13 + x, 21 + y, 1, 1);
    }
    g.fillStyle = TINTA; const oy = 21 - Math.round(ry * .5); g.fillRect(9, oy, 2, 3); g.fillRect(15, oy, 2, 3); g.fillRect(12, oy + 3, 2, 1);
    g.fillStyle = '#fff'; g.fillRect(9, oy, 1, 1); g.fillRect(15, oy, 1, 1);
    return contorno(c);
  });
  const t = f.map(c => tex(c));
  return cacheSprite.gosma = { d: t, u: t, r: t, l: t, tela: f[0], w: 26, h: 24 };
}
function deTexto(linhas, pal, borda) {
  const m = borda ? 1 : 0, c = tela(linhas[0].length + 2 * m, linhas.length + 2 * m), g = c.getContext('2d');
  linhas.forEach((l, y) => [...l].forEach((k, x) => { if (pal[k]) { g.fillStyle = pal[k]; g.fillRect(x + m, y + m, 1, 1); } }));
  return borda ? contorno(c) : c;
}
function gato() {
  const c = deTexto(['..o......o..', '..oo....oo..', '..oooooooo..', '..okoooko...', '..ooowwoo..o', '...oooooo..o', '..oooooooo.o', '..owwooooooo', '..owwoooooo.', '..oo.oo.oo..'], { o: '#f0a04a', k: TINTA, w: '#fff3df' }, true);
  const t = tex(c); return { d: [t, t, t, t, t], u: [t, t, t, t, t], r: [t, t, t, t, t], l: [t, t, t, t, t], tela: c, w: 14, h: 12 };
}
// ícones 10x10
const ICONES = {
  raio: [['.....###', '....###.', '...###..', '..######', '....###.', '...###..', '..###...', '.##.....'], { '#': '#ffd83d' }],
  agua: [['...##...', '...##...', '..####..', '..####..', '.##o###.', '.#o####.', '.######.', '..####..'], { '#': '#3fa9f5', o: '#fff' }],
  fogo: [['...#....', '...##...', '.#.###..', '.######.', '##oo###.', '##ooo##.', '.#oyo#..', '..###...'], { '#': '#ff6a2b', o: '#ffb347', y: '#fff3a0' }],
  pocao: [['..bbb...', '...w....', '..w.w...', '.wrrrw..', 'wrrrrrw.', 'wrorrrw.', 'wrrrrrw.', '.wwwww..'], { b: '#a86d3b', w: '#e8eef8', r: '#e8415a', o: '#ffc0c8' }],
  moeda: [['..####..', '.#oo###.', '#oo##k##', '#o##k###', '#o##k###', '###kk###', '.######.', '..####..'], { '#': '#f4b62c', o: '#fff0a8', k: '#a86a12' }],
  espada: [['......ww', '.....www', '....www.', 'k..www..', '.kwww...', '..kw....', '.b.kk...', 'b.......'], { w: '#e8eef8', k: '#d8a03a', b: '#8a5a2b' }],
  martelo: [['.kkkkk..', 'kwwwwkk.', 'kkkkkkk.', '.kkkkk..', '...bk...', '...bk...', '...bk...', '...bk...'], { w: '#dfe7f2', k: '#5a6078', b: '#8a5a2b' }],
  escudo: [['wwwwwww.', 'waabaaw.', 'waabaaw.', 'wbbbbbw.', 'waabaaw.', '.wabaw..', '..wbw...', '...w....'], { w: '#dfe7f2', a: '#5b78b8', b: '#f4c542' }],
  cajado: [['.....pp.', '....pwpp', '....pppp', '....bpp.', '...b....', '..b.....', '.b......', 'b.......'], { p: '#c06af0', w: '#fff', b: '#a86d3b' }],
  salto: [['......p.', '..p..pp.', '.p.pppp.', '..pwwpp.', '.ppwwp..', '.pppp.p.', '.pp..p..', '.p......'], { p: '#8fd3ff', w: '#fff' }],
  giro: [['..wwww..', '.w....w.', 'w..kk..w', 'w.k..k..', '..k..k.w', 'w..kk..w', '.w....w.', '..wwww..'], { w: '#fff', k: '#f4c542' }],
  vida: [['.##.##..', '#o####..', '#o####..', '######..', '.####...', '..##....'], { '#': '#e8415a', o: '#ffc0c8' }],
  coroa: [['#..#..#.', '#..#..#.', '##.#.##.', '#######.', '#r#b#r#.', '#######.'], { '#': '#f4c542', r: '#e8415a', b: '#3fa9f5' }],
  bota: [['..bbb...', '..bbb...', '..bbb.w.', '..bbbww.', '..bbbbb.', '..bbbbbb', '..kkkkkk'], { b: '#a86d3b', k: '#5a3b2a', w: '#fff' }],
  alvo: [['...r....', '..rrr...', '.r.r.r..', 'rrrwrrr.', '.r.r.r..', '..rrr...', '...r....'], { r: '#e8415a', w: '#fff' }],
  estrela: [['...#....', '...#....', '..###...', '#######.', '.#####..', '.##.##..', '.#...#..'], { '#': '#ffe27a' }],
  som: [['...#..w.', '..##...w', '####.w.w', '####.w.w', '####.w.w', '..##...w', '...#..w.'], { '#': '#fff', w: '#fff' }],
  mudo: [['...#....', '..##w..w', '####.ww.', '####.ww.', '####w..w', '..##....', '...#....'], { '#': '#fff', w: '#ff8a8a' }],
  fala: [['.######.', '########', '#k#kk#k#', '########', '.######.', '..##....', '.##.....'], { '#': '#fff', k: '#4a4458' }],
  pausa: [['.##.##..', '.##.##..', '.##.##..', '.##.##..', '.##.##..', '.##.##..'], { '#': '#fff' }],
};
const recolorir = (n, k, p) => { ICONES[n] = [ICONES[k][0], { ...ICONES[k][1], ...p }]; };
recolorir('azul', 'pocao', { r: '#3f8ff0', o: '#c4e2ff' }); recolorir('furia', 'pocao', { r: '#f08a2a', o: '#ffe2a0' });
recolorir('sabre', 'espada', { w: '#9fe8d8', k: '#4a8f86' }); recolorir('prata', 'espada', { w: '#ffffff', k: '#6f8fd8', b: '#3b4a78' }); recolorir('montante', 'espada', { w: '#f0b04a', k: '#a83a2a', b: '#4a2c1c' });
recolorir('varinha', 'cajado', { p: '#5fd0b0', b: '#d8b078' }); recolorir('cristal', 'cajado', { p: '#7fd4ff', b: '#8d95a6' }); recolorir('arqui', 'cajado', { p: '#ff6fa8', b: '#e0a030' });
Object.assign(ICONES, {
  pena: [['.....##.', '....#y#.', '...#yy#.', '..#yoy#.', '.#yoy#..', '.#oy#...', '.##.....', '#.......'], { '#': '#e8502a', y: '#ffc83a', o: '#fff3a0' }],
  cota: [['##...##.', '###.###.', '#######.', '#o#o#o#.', '.#o#o#..', '.o#o#o..', '.#o#o#..', '.#####..'], { '#': '#8d99b4', o: '#c5cfdf' }],
  manto: [['..###...', '.#yyy#..', '.#####..', '##o##o#.', '#o####o.', '#######.', '#######.', 'yyyyyyy.'], { '#': '#6a4fc0', o: '#b8a4ff', y: '#ffc83a' }],
  anel: [['..rr....', '.rorr...', '..rr....', '.####...', '#....#..', '#....#..', '#....#..', '.####...'], { '#': '#f4c542', r: '#3fc978', o: '#d8ffe4' }],
});
recolorir('placas', 'cota', { '#': '#d09a3a', o: '#ffe08a' }); recolorir('manto2', 'manto', { '#': '#26345e', o: '#ffe27a', y: '#8fd3ff' }); recolorir('anelv', 'anel', { r: '#e8415a', o: '#ffc0c8' }); recolorir('anelf', 'anel', { r: '#3f8ff0', o: '#c4e2ff' });
recolorir('lcristal', 'espada', { w: '#7fe8ff', k: '#5a4fc0', b: '#34508f' }); recolorir('caurora', 'cajado', { p: '#8fffd8', b: '#5a4fc0' }); recolorir('apolar', 'cota', { '#': '#7fa8d8', o: '#e8fbff' }); recolorir('mpolar', 'manto', { '#': '#a8cdf0', o: '#ffffff', y: '#5f8fc8' }); recolorir('cravos', 'bota', { b: '#6f8fc8', k: '#e8eef8', w: '#c4ecff' });
Object.assign(ICONES, {
  tela: [['www..www', 'w......w', 'w......w', '........', '........', 'w......w', 'w......w', 'www..www'], { w: '#fff' }],
  mochila: [['..####..', '.#....#.', '.######.', '#oooooo#', '########', '#.#yy#.#', '#.####.#', '.######.'], { '#': '#a8703a', o: '#d09a5a', y: '#ffd83d' }],
  arco: [['..www...', '.b..ww..', '.b...w..', '.b....w.', '.b....w.', '.b...w..', '.b..ww..', '..www...'], { w: '#a86d3b', b: '#fff6e0' }],
  adaga: [['w.....w.', 'ww...ww.', '.ww.ww..', '..www...', '.kw.wk..', 'k.k.k.k.', '.b...b..', 'b.....b.'], { w: '#e8eef8', k: '#d8a03a', b: '#8a5a2b' }],
  machado: [['.ww.b.w.', 'wwwwbww.', 'wwwwbww.', 'wwwwbww.', '.ww.b.w.', '....b...', '....b...', '....b...'], { w: '#c5cfdf', b: '#8a5a2b' }],
  gibao: [['##...##.', '#######.', '###o###.', '.##o##..', '.##o##..', '.yyyyy..', '.#####..', '.##.##..'], { '#': '#8a5a3a', o: '#e0b880', y: '#3a2a20' }],
  pele: [['.o...o..', 'ooooooo.', 'oo###oo.', '.o###o..', '.#####..', '.yyyyy..', '.#####..', '..#.#...'], { '#': '#8a5a3a', o: '#b8bcc8', y: '#3a2a20' }],
  grito: [['..ww....', '.ww...r.', 'www..r..', 'www....r', 'www....r', 'www..r..', '.ww...r.', '..ww....'], { w: '#fff', r: '#ffc83a' }],
});
for (const [n, k, p] of [['arcoc', 'arco', { w: '#5fd0b0' }], ['arcop', 'arco', { w: '#dfe7f2' }], ['arcog', 'arco', { w: '#f0b04a' }], ['arcox', 'arco', { w: '#7fe8ff' }], ['adagal', 'adaga', { w: '#9fe8d8' }], ['adagap', 'adaga', { w: '#fff', k: '#6f8fd8' }], ['adagav', 'adaga', { w: '#8fe04a', k: '#3a6a2a' }], ['adagax', 'adaga', { w: '#7fe8ff', k: '#5a4fc0' }], ['machadoc', 'machado', { w: '#9fe8d8' }], ['machadop', 'machado', { w: '#fff', b: '#4a5f94' }], ['machadog', 'machado', { w: '#f0b04a', b: '#a83a2a' }], ['machadox', 'machado', { w: '#7fe8ff', b: '#5a4fc0' }], ['gibaos', 'gibao', { '#': '#3a3560', o: '#a894e8' }], ['gibaop', 'gibao', { '#': '#7fb4e0', o: '#fff' }], ['peleu', 'pele', { '#': '#6a3f24', o: '#54301a' }], ['pelep', 'pele', { '#': '#7fa4c8', o: '#fff' }]]) recolorir(n, k, p);
const cacheIco = {};
function icone(n) { return cacheIco[n] || (cacheIco[n] = deTexto(ICONES[n][0], ICONES[n][1], true).toDataURL()); }
function img(n, c = '') { return `<img class="ico ${c}" src="${icone(n)}" alt="">`; }

// ---------- texturas do cenário ----------
function ruido(w, h, cores, s, extra) {
  const c = tela(w, h), g = c.getContext('2d'), r = semente(s);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { g.fillStyle = cores[Math.floor(r() ** 1.8 * cores.length)]; g.fillRect(x, y, 1, 1); }
  if (extra) extra(g, r); return c;
}
const TX = {
  folhas: s => ruido(32, 16, ['#ffffff', '#ffffff', '#e2eedd', '#c4d8c4', '#a3bfae'], s, (g, r) => { for (let i = 0; i < 26; i++) { const x = r() * 32 | 0, y = r() * 16 | 0; g.fillStyle = '#8fb09e'; g.fillRect(x, y, 3, 1); g.fillStyle = '#fff'; g.fillRect(x, y - 1, 2, 1); } }),
  casca: () => ruido(16, 16, ['#8a5a38', '#7a4d30', '#6a4029'], 4, (g, r) => { g.fillStyle = '#4e2d1f'; for (let i = 0; i < 7; i++) g.fillRect(r() * 16 | 0, r() * 16 | 0, 1, 5); }),
  pedra: () => ruido(16, 16, ['#a9a6b8', '#9b98ac', '#8b889e'], 5, (g, r) => { g.fillStyle = '#6c6982'; g.fillRect(0, 7, 16, 1); g.fillRect(0, 15, 16, 1); g.fillRect(5, 0, 1, 7); g.fillRect(12, 8, 1, 7); g.fillStyle = '#c9c7d6'; g.fillRect(0, 0, 16, 1); g.fillRect(0, 8, 16, 1); }),
  barranco: () => ruido(16, 16, ['#a8744a', '#96643e', '#835434'], 6, g => { g.fillStyle = '#5fae4a'; g.fillRect(0, 0, 16, 2); g.fillStyle = '#4a9440'; for (let x = 0; x < 16; x += 3) g.fillRect(x, 2, 2, 1); }),
  tabua: () => ruido(16, 16, ['#c08a54', '#b47e4a', '#a87242'], 7, g => { g.fillStyle = '#7a4d2c'; for (let y = 3; y < 16; y += 4) g.fillRect(0, y, 16, 1); }),
  telha: cor => { const c = tela(16, 16), g = c.getContext('2d'); g.fillStyle = cor[1]; g.fillRect(0, 0, 16, 16); for (let y = 0; y < 4; y++) for (let x = -1; x < 3; x++) { const X = x * 8 + (y % 2) * 4; g.fillStyle = cor[0]; g.fillRect(X, y * 4, 7, 3); g.fillStyle = cor[2]; g.fillRect(X + 1, y * 4, 4, 1); } return c; },
  agua: () => { const c = tela(32, 32), g = c.getContext('2d'), r = semente(8); g.fillStyle = '#3f9be0'; g.fillRect(0, 0, 32, 32); for (let i = 0; i < 16; i++) { const x = r() * 28 | 0, y = r() * 32 | 0; g.fillStyle = r() < .4 ? '#a9e2ff' : '#66bdf2'; g.fillRect(x, y, 4 + (r() * 4 | 0), 1); } for (let i = 0; i < 9; i++) { g.fillStyle = '#3186cc'; g.fillRect(r() * 26 | 0, r() * 32 | 0, 6, 1); } return c; },
  mato: () => { const c = tela(16, 16), g = c.getContext('2d'); for (let i = 0; i < 7; i++) { const x = 1 + i * 2, h = [9, 13, 10, 15, 11, 14, 9][i]; g.fillStyle = i % 2 ? '#3f9a45' : '#2f7d40'; g.fillRect(x, 16 - h, 2, h); g.fillStyle = '#8edc5c'; g.fillRect(x, 16 - h, 1, 3); } return c; },
};
