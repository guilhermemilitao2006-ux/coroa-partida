// MUNDO: mapa em grade, terreno, árvores, casas e objetos. 1 quadrado = 1 unidade = 16 px.
const MY = 104, W = 48, TY = MY + 84, PY = TY + 42, CY = PY + 92, H = CY + 82, /* TY: sala da torre; PY: pântano; CY: castelo */ LIVRE = 0, SOLIDO = 1, AGUA = 2;
const chao = new Uint8Array(W * H).fill(1);       // 0 livre, 1 bloqueia tudo, 2 água (o teleporte atravessa)
const piso = Array.from({ length: W * H }, (_, i) => i < 97 * W ? 'arvore' : 'rocha');         // aparência do quadrado
const id = (x, y) => y * W + x;
const dentro = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const em = (x, z) => { const i = Math.round(x), j = Math.round(z); return dentro(i, j) ? chao[id(i, j)] : 1; };
const pisoEm = (x, z) => { const i = Math.round(x), j = Math.round(z); return dentro(i, j) ? piso[id(i, j)] : 'arvore'; };
function por(x, y, p, s = 0) { if (dentro(x, y)) { piso[id(x, y)] = p; chao[id(x, y)] = s; } }
function circulo(cx, cy, r, p, s = 0) { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (Math.hypot(x - cx, y - cy) <= r) por(x, y, p, s); }
function ret(x0, y0, x1, y1, p, s = 0) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) por(x, y, p, s); }
function trilha(pts, larg, p, so) {
  for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], n = Math.hypot(c - a, d - b) * 3; for (let k = 0; k <= n; k++) { const X = a + (c - a) * k / n, Y = b + (d - b) * k / n; for (let y = Math.round(Y - larg); y <= Y + larg; y++) for (let x = Math.round(X - larg); x <= X + larg; x++) if (dentro(x, y) && Math.hypot(x - X, y - Y) <= larg && (!so || piso[id(x, y)] === so)) por(x, y, p); } }
}
const LOCAIS = { A: [24, 49, 5], B: [11, 44, 5.2], C: [37, 40, 5.6], D: [24, 35, 5], E: [12, 27, 5], F: [36, 26, 5.6], G: [24, 24, 3.6] };
const LIGAS = ['AB', 'AC', 'AD', 'BD', 'CD', 'DE', 'DF', 'DG', 'EG', 'FG'];
(function desenharMapa() {
  const r = semente(77);
  ret(9, 63, 39, 88, 'grama');                                             // vila
  for (const k in LOCAIS) circulo(...LOCAIS[k], 'mata');
  for (const l of LIGAS) trilha([LOCAIS[l[0]], LOCAIS[l[1]]], 1.6, 'mata');
  for (const l of LIGAS) trilha([LOCAIS[l[0]], LOCAIS[l[1]]], .8, 'terraM', 'mata');
  ret(22, 58, 26, 63, 'grama');
  ret(0, 54, W - 1, 57, 'agua', AGUA); for (let x = 0; x < W; x++) { if (Math.sin(x * .7) > .3) por(x, 53, 'agua', AGUA); if (Math.sin(x * .5 + 2) > .2) por(x, 58, 'agua', AGUA); }
  ret(22, 52, 26, 53, 'mata'); ret(22, 58, 26, 58, 'grama'); ret(23, 53, 25, 58, 'ponte');
  circulo(24, 11, 8.3, 'arena'); ret(23, 18, 25, 21, 'terraM');              // arena do chefe
  // caminhos da vila
  trilha([[24, 88], [24, 59]], 1.1, 'terra'); trilha([[14, 74], [35, 74]], 1.1, 'terra'); circulo(24, 74, 4, 'pedra');
  trilha([[15, 74], [15, 72]], .8, 'terra'); trilha([[33, 74], [33, 72]], .8, 'terra'); trilha([[15, 83], [15, 85], [24, 85]], .8, 'terra'); trilha([[33, 86.5], [24, 86.5]], .8, 'terra');
  ret(23, 53, 25, 58, 'ponte');
  ret(28, 77, 34, 79, 'terra'); trilha([[25, 77], [29, 78]], .9, 'terra', 'grama');   // frente da lojinha
  // poças, mato alto, flores
  for (const [x, y, s] of [[9, 43, 1.5], [13, 46, 1.3], [12, 41, 1], [22, 33, 1.2], [36, 42, 1.3], [13, 28, 1.4], [25, 26, 1]]) circulo(x, y, s, 'poca');
  circulo(24, 13, 1.5, 'poca'); circulo(18.5, 10, 1.3, 'poca'); circulo(29.5, 10, 1.3, 'poca');
  for (const [x, y, s] of [[21, 51, 1.6], [28, 48, 1.8], [34, 38, 1.9], [40, 41, 2], [38, 37, 1.3], [27, 37, 1.5], [9, 29, 1.4], [15, 25, 1.2], [33, 24, 1.8], [8, 46, 1.2]])
    for (let y1 = 0; y1 < H; y1++) for (let x1 = 0; x1 < W; x1++) if (Math.hypot(x1 - x, y1 - y) <= s && piso[id(x1, y1)] === 'mata') por(x1, y1, 'mato');
  for (let i = 0; i < W * H; i++) { if (piso[i] === 'grama' && r() < .07) piso[i] = 'flor'; if (piso[i] === 'mata' && r() < .05) piso[i] = 'cogu'; }
  // recantos secretos: um corredor de 1 quadrado e uma clareira
  const recanto = (cx, cy, cor) => { circulo(cx, cy, 1.8, 'mata'); cor.forEach(([x, y]) => por(x, y, 'terraM')); };
  recanto(11, 35, [[11, 39], [11, 38], [11, 37]]);        // cipós (fogo)
  recanto(15, 36, [[19, 36], [18, 36], [17, 36]]);        // chamas (água)
  recanto(38, 50, [[38, 45], [38, 46], [38, 47], [38, 48]]); // portão rúnico (raio)
  recanto(15, 51, [[19, 51], [18, 51], [17, 51]]); // pedra rachada (cavaleiro)
  circulo(39, 25, 3, 'agua', AGUA); circulo(39, 25, 1.5, 'mata');            // ilhota (mago)
  // horta e laguinho da vila
  trilha([[37, 64], [37, 74], [34, 74]], .8, 'terra', 'grama'); trilha([[37, 63], [37, 66]], .8, 'terra'); ret(33, 59, 41, 62, 'rochaV', SOLIDO);
  // ---- Minas Congeladas (y somado a MY)
  const SM = { H: [24, 72, 5.3], 1: [12, 62, 6], 2: [36, 60, 6], 3: [24, 50, 5.6], 4: [10, 42, 5.6], 5: [38, 40, 6], 6: [24, 32, 5.2] }, mv = ([x, y, q]) => [x, y + MY, q];
  for (const k in SM) circulo(...mv(SM[k]), 'caverna'); for (const l of ['H1', 'H2', 'H3', '13', '14', '23', '25', '34', '35', '36', '46', '56']) trilha([mv(SM[l[0]]), mv(SM[l[1]])], 1.5, 'caverna');
  circulo(24, 13 + MY, 9.3, 'caverna'); ret(23, 21 + MY, 25, 28 + MY, 'caverna'); ret(23, 76 + MY, 25, 78 + MY, 'caverna');
  const so = (cx, cy, q, p) => { for (let y = 0; y < 80; y++) for (let x = 0; x < W; x++) if (Math.hypot(x - cx, y - cy) <= q && piso[id(x, y + MY)] === 'caverna') por(x, y + MY, p); };
  so(36, 60, 4.7, 'gelo'); so(26, 48, 2, 'gelo'); so(8, 45, 1.8, 'gelo'); so(37, 36.5, 2, 'gelo'); so(18, 13, 3, 'gelo'); so(30, 13, 3, 'gelo'); so(24, 18, 2.2, 'gelo'); so(16, 64, 1.7, 'gelo');
  for (let y = 0; y < 80; y++) for (let x = 0; x < W; x++) if (piso[id(x, y + MY)] === 'caverna' && r() < .16) por(x, y + MY, 'neve');
  for (let y = 30; y <= 76; y++) if (y < 49 || y > 51) por(24, y + MY, 'trilhoV'); for (let x = 25; x <= 29; x++) por(x, 50 + MY, 'trilhoH');
  const canto = (cx, cy, c) => { circulo(cx, cy + MY, 1.8, 'caverna'); c.forEach(([x, y]) => por(x, y + MY, 'caverna')); };
  canto(12, 73, [[12, 68], [12, 69], [12, 70], [12, 71]]); canto(37, 71, [[37, 66], [37, 67], [37, 68], [37, 69]]); canto(39, 29, [[39, 34], [39, 33], [39, 32], [39, 31]]); canto(10, 27, [[10, 36], [10, 29]]); for (let y = 30; y <= 35; y++) por(10, y + MY, 'abismo', AGUA);
  circulo(7, 60 + MY, 3.3, 'abismo', AGUA); circulo(7, 60 + MY, 1.5, 'caverna');
  circulo(24, TY + 12, 9.9, 'torre'); ret(15, 58, 21, 62, 'rochaV', SOLIDO); trilha([[18, 63], [18, 66], [24, 66]], .8, 'terra', 'grama');
  ret(28, 65, 30, 68, 'horta'); circulo(12, 65.5, 1.6, 'agua', AGUA);
})();
const BLOQ = {}; // bloqueios que podem ser removidos: nome -> lista de quadrados
function bloquear(n, qs) { BLOQ[n] = qs; qs.forEach(([x, y]) => chao[id(x, y)] = SOLIDO); }
function liberar(n) { (BLOQ[n] || []).forEach(([x, y]) => chao[id(x, y)] = LIVRE); }

// ---------- montagem 3D ----------
const cena = new THREE.Scene(), animados = [];
const lam = (map, color = 0xffffff, o = {}) => new THREE.MeshLambertMaterial({ map, color, flatShading: true, ...o });
const caixa = (w, h, d, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.castShadow = o.receiveShadow = true; return o; };
let telaChao, matAgua, MAT;

function pintarChao() {
  const c = tela(W * 16, H * 16), g = c.getContext('2d'), r = semente(5), R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
  const P = {
    grama: ['#7ccb55', '#72c04e', '#8ad862'], mata: ['#4fa552', '#479a4c', '#5cb35a'], terra: ['#e6c283', '#dcb676', '#efd096'], terraM: ['#b89a68', '#ac8d5e', '#c6a976'],
    pedra: ['#c4c0cf', '#b6b2c4', '#d6d3df'], arena: ['#6f6a7d', '#655f74', '#7c778b'], arvore: ['#2f7048', '#296541', '#357a4e'], horta: ['#8a5a38', '#7a4d30', '#9a6a44'],
    caverna: ['#5d6b98', '#54618c', '#6b7aa8'], neve: ['#dbe9fb', '#c8dbf3', '#f2f8ff'], gelo: ['#8fd6f5', '#7cc8ec', '#b8ebff'], rocha: ['#2a3358', '#242c4e', '#323c66'], torre: ['#6a5f8c', '#625784', '#746996'], abismo: ['#0b0f24', '#0b0f24', '#131936'], lodo: ['#66764f', '#5c6b47', '#76875c'], musgo: ['#6f9450', '#648749', '#82a85e'], atoleiro: ['#4c3f38', '#413530', '#5e4f45'], brejo: ['#2f5f52', '#2a564a', '#3d7362'], passarela: ['#66764f', '#5c6b47', '#76875c'], marmore: ['#4f4a6e', '#48436a', '#5b567e'], tapete: ['#8c2f46', '#7d2840', '#a03a52'], parede: ['#171026', '#130d20', '#1e1530'], mangue: ['#26382f', '#213129', '#2d4238'], laje: ['#5d5878', '#544f6d', '#6b6688'], rochaV: ['#8b98bc', '#8b98bc', '#8b98bc'],
  };
  P.mato = P.cogu = P.poca = P.mata; P.flor = P.grama; P.ponte = P.terra;
  const base = (x, y) => { let p = piso[id(x, y)]; if (p === 'arvore' && y > 58) return 'grama'; if (p === 'poca' && y < 20) return 'arena'; return { mato: 'mata', cogu: 'mata', poca: 'mata', flor: 'grama', trilhoV: 'caverna', trilhoH: 'caverna' }[p] || p; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = piso[id(x, y)], X = x * 16, Y = y * 16, b = base(x, y); if (p === 'agua') continue;
    const k = P[b]; R(X, Y, 16, 16, k[0]);
    for (let i = 0; i < 9; i++) { const a = r() * 15 | 0, d = r() * 14 | 0; b === 'grama' || b === 'mata' || b === 'arvore' ? (R(X + a, Y + d, 1, 2, k[1]), i < 3 && R(X + a + 1, Y + d - 1, 1, 2, k[2])) : R(X + a, Y + d, 2, 1, k[1 + (i % 2)]); }
    if (b === 'pedra' || b === 'arena') { R(X, Y + 15, 16, 1, k[1]); R(X + (y % 2 ? 7 : 15), Y, 1, 16, k[1]); R(X, Y, 15, 1, k[2]); if (b === 'arena' && r() < .3) { R(X + 3, Y + 4, 5, 2, '#4f8a4a'); R(X + 5, Y + 6, 4, 2, '#427a41'); } }
    if (b === 'caverna' && r() < .35) { const a = r() * 10 | 0, d = r() * 12 | 0; R(X + a, Y + d, 4, 1, '#46527c'); R(X + a + 3, Y + d + 1, 3, 1, '#46527c'); }
    if (p === 'gelo') { const a = r() * 8 | 0; for (let i = 0; i < 5; i++) R(X + a + i, Y + 9 - i, 2, 1, '#e8fbff'); if (r() < .5) for (let i = 0; i < 3; i++) R(X + a + 4 + i, Y + 13 - i, 1, 1, '#fff'); if (r() < .25) { R(X + 3, Y + 4, 6, 1, '#5fb0d8'); R(X + 8, Y + 5, 4, 1, '#5fb0d8'); } }
    if (p === 'torre') { R(X, Y, 16, 1, '#3f3560'); R(X + (y % 2 ? 0 : 8), Y, 1, 16, '#3f3560'); R(X, Y + 1, 16, 1, '#8b80ad'); const q = Math.hypot(x - 24, y - TY - 12); if (Math.abs(q - 4) < .55 || q < .8) { R(X + 3, Y + 4, 10, 8, '#c9a24a'); R(X + 4, Y + 5, 8, 2, '#f0d080'); } }
    if (p === 'laje') { R(X, Y + 15, 16, 1, '#454060'); R(X + (y % 2 ? 7 : 15), Y, 1, 16, '#454060'); if (r() < .3) { R(X + 3, Y + 4, 5, 2, '#5f8a4a'); R(X + 5, Y + 6, 4, 2, '#527a41'); } const q = Math.hypot(x - 24, y - PY - 65); if (Math.abs(q - 5) < .5) { R(X + 3, Y + 4, 10, 8, '#4a7a3a'); R(X + 4, Y + 5, 8, 2, '#8fd84a'); } }
    if (p === 'marmore') { if ((x + y) % 2) R(X, Y, 16, 16, '#3f3a5e'); R(X, Y, 16, 1, '#6a648e'); R(X, Y, 1, 16, '#5f5984'); R(X, Y + 15, 16, 1, '#322d4c'); if (r() < .15) { R(X + 4, Y + 6, 5, 1, '#2f2a48'); R(X + 8, Y + 7, 3, 1, '#2f2a48'); } const q = Math.hypot(x - 24, y - CY - 13); if (Math.abs(q - 6) < .5) { R(X + 3, Y + 3, 10, 10, '#5a2a7a'); R(X + 5, Y + 5, 6, 6, '#d04ae0'); } }
    if (p === 'tapete') for (const [a, e] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (piso[id(x + a, y + e)] !== 'tapete') R(a > 0 ? X + 13 : X, e > 0 ? Y + 13 : Y, a ? 3 : 16, e ? 3 : 16, '#e0a838');
    if (p === 'passarela') { for (let i = 0; i < 16; i += 4) { R(X, Y + i, 16, 3, '#9a7048'); R(X, Y + i, 16, 1, '#b88a5c'); R(X, Y + i + 3, 16, 1, '#4a3424'); if (r() < .3) R(X + (r() * 12 | 0), Y + i + 1, 3, 1, '#7a5638'); } }
    if (p === 'brejo') { for (let i = 0; i < 2; i++) { const a = r() * 10 | 0, d = r() * 14 | 0; R(X + a, Y + d, 4, 1, '#5c9a80'); } if (piso[id(x, y - 1)] !== 'brejo') { R(X, Y, 16, 3, '#3a3028'); R(X, Y + 3, 16, 1, '#1d3d35'); } }
    if (p === 'atoleiro') for (let i = 0; i < 3; i++) { const a = r() * 10 | 0, d = r() * 12 | 0; R(X + a, Y + d, 5, 2, '#392f2a'); R(X + a + 1, Y + d, 2, 1, '#7a685a'); }
    if (p === 'trilhoV') { for (let i = 1; i < 16; i += 4) R(X + 1, Y + i, 14, 2, '#6b4a34'); R(X + 3, Y, 2, 16, '#aab4cc'); R(X + 11, Y, 2, 16, '#aab4cc'); R(X + 3, Y, 1, 16, '#dfe7f2'); R(X + 11, Y, 1, 16, '#dfe7f2'); }
    if (p === 'trilhoH') { for (let i = 1; i < 16; i += 4) R(X + i, Y + 1, 2, 14, '#6b4a34'); R(X, Y + 3, 16, 2, '#dfe7f2'); R(X, Y + 11, 16, 2, '#dfe7f2'); }
    if (p === 'abismo') { if (piso[id(x, y - 1)] !== 'abismo') { R(X, Y, 16, 6, '#3d4a78'); R(X, Y, 16, 1, '#8fa4dc'); R(X, Y + 6, 16, 3, '#232c52'); } if (piso[id(x - 1, y)] !== 'abismo') R(X, Y, 2, 16, '#303b62'); if (piso[id(x + 1, y)] !== 'abismo') R(X + 14, Y, 2, 16, '#303b62'); }
    if (p === 'horta') for (let i = 0; i < 4; i++) { R(X, Y + i * 4, 16, 1, '#5f3a24'); R(X + 4, Y + i * 4 + 1, 3, 2, '#6fd050'); R(X + 11, Y + i * 4 + 1, 2, 2, i % 2 ? '#ff7a3a' : '#6fd050'); }
    if (p === 'flor') for (let i = 0; i < 3; i++) { const a = 2 + r() * 11 | 0, d = 2 + r() * 11 | 0, q = ['#ff6f91', '#fff', '#ffd83d', '#b88cff'][r() * 4 | 0]; R(X + a - 1, Y + d, 3, 1, q); R(X + a, Y + d - 1, 1, 3, q); R(X + a, Y + d, 1, 1, '#f4a62c'); }
    if (p === 'cogu') { const a = 3 + r() * 9 | 0, d = 3 + r() * 9 | 0; R(X + a, Y + d + 2, 2, 2, '#f3e6d0'); R(X + a - 1, Y + d, 4, 2, r() < .5 ? '#e8415a' : '#b06af0'); R(X + a, Y + d, 1, 1, '#fff'); }
    if (p === 'poca') { const v = (a, e) => dentro(x + a, y + e) && piso[id(x + a, y + e)] === 'poca'; const l = v(-1, 0) ? 0 : 3, t = v(0, -1) ? 0 : 3, d = v(1, 0) ? 0 : 3, f = v(0, 1) ? 0 : 3; R(X + l, Y + t, 16 - l - d, 16 - t - f, '#4d9fd6'); if (t) R(X + l + 1, Y + t, 14 - l - d, 1, '#2d6f9e'); R(X + 5, Y + 6, 5, 1, '#b8e8ff'); R(X + 8, Y + 10, 3, 1, '#86cdf0'); }
    // borda serrilhada entre pisos diferentes
    const mole = { terra: 1, terraM: 1, pedra: 1, gelo: 1, neve: 1, musgo: 1, atoleiro: 1 };
    if (mole[b]) for (const [a, e] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (dentro(x + a, y + e)) { const n = base(x + a, y + e); if (n === b || mole[n] || !P[n] || n === 'ponte') continue; for (let i = 0; i < 16; i++) { const t = 1 + (r() * 3 | 0); R(a ? (a < 0 ? X : X + 16 - t) : X + i, a ? Y + i : (e < 0 ? Y : Y + 16 - t), a ? t : 1, a ? 1 : t, P[n][r() * 2 | 0]); } }
    // margem de areia perto da água
    for (const [a, e] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (dentro(x + a, y + e) && piso[id(x + a, y + e)] === 'agua') R(a > 0 ? X + 13 : X, e > 0 ? Y + 13 : Y, a ? 3 : 16, e ? 3 : 16, '#e2cf94');
  }
  return c;
}
function instancias(geo, mat, lista, sombra = true) { // lista de [x,y,z,escalaXZ,escalaY,giro,cor]
  const m = new THREE.InstancedMesh(geo, mat, Math.max(1, lista.length)), o = new THREE.Object3D(), c = new THREE.Color();
  lista.forEach((l, i) => { o.position.set(l[0], l[1], l[2]); o.scale.set(l[3], l[4], l[3]); o.rotation.y = l[5] || 0; o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (l[6]) m.setColorAt(i, c.set(l[6])); });
  m.count = lista.length; m.castShadow = sombra; m.receiveShadow = true; m.frustumCulled = false; cena.add(m); return m;
}
let mMato; const matos = new Map();
function montarMundo() {
  const r = semente(31);
  MAT = { casca: lam(tex(TX.casca(), 1, 2)), pedra: lam(tex(TX.pedra(), 1, 1)), tabua: lam(tex(TX.tabua(), 1, 1)), folhas: lam(tex(TX.folhas(3), 2, 1)), barranco: lam(tex(TX.barranco(), 1, 1)), ferro: lam(null, 0x565b75), ouro: lam(null, 0xf4c542), madeira: lam(null, 0x9a6438) };
  telaChao = pintarChao();
  // três pedaços de chão, porque celulares antigos não aceitam uma imagem tão comprida
  for (const [a, b] of [[0, PY - 12], [PY - 12, CY - 8], [CY - 8, H]]) { const c = tela(W * 16, (b - a) * 16); c.getContext('2d').drawImage(telaChao, 0, -a * 16); const solo = new THREE.Mesh(new THREE.PlaneGeometry(W, b - a, 4, Math.round((b - a) / 12)), new THREE.MeshLambertMaterial({ map: tex(c), alphaTest: .5 })); solo.rotation.x = -Math.PI / 2; solo.position.set(W / 2 - .5, 0, (a + b) / 2 - .5); solo.receiveShadow = true; cena.add(solo); }
  const longe = new THREE.Mesh(new THREE.PlaneGeometry(W * 3, H * 2), new THREE.MeshLambertMaterial({ color: 0x2f7048 })); longe.rotation.x = -Math.PI / 2; longe.position.set(W / 2, -.6, H / 2); cena.add(longe);
  const ta = tex(TX.agua(), W / 2, H / 2); matAgua = new THREE.MeshBasicMaterial({ map: ta });
  const ag = new THREE.Mesh(new THREE.PlaneGeometry(W, H), matAgua); ag.rotation.x = -Math.PI / 2; ag.position.set(W / 2 - .5, -.35, H / 2 - .5); cena.add(ag);
  // barrancos à beira d'água
  const bar = []; for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) if (piso[id(x, y)] === 'agua' && piso[id(x, y - 1)] !== 'agua') bar.push([x, -.2, y - .53, 1, 1]);
  instancias(new THREE.BoxGeometry(1, .4, .06), MAT.barranco, bar, false);
  // árvores: as que ficam à frente de áreas livres são baixas, para não esconder o jogador
  const tronco = [], c1 = [], c2 = [], c3 = [], moita = [], aberto = (x, y) => dentro(x, y) && piso[id(x, y)] !== 'arvore';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (piso[id(x, y)] !== 'arvore') continue;
    let perto = 9; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (aberto(x + a, y + b)) perto = Math.min(perto, Math.max(Math.abs(a), Math.abs(b)));
    if (perto > 4) continue;
    const j = (r() - .5) * .3, k = (r() - .5) * .3, vila = y > 58;
    const cor = vila ? ['#5cb84a', '#4fa845', '#6cc552'][r() * 3 | 0] : y < 21 ? ['#6b5a94', '#5a4a84', '#7a639c'][r() * 3 | 0] : ['#2f8a5a', '#2a7a5c', '#3b9a5a', '#2f8f74'][r() * 4 | 0];
    if (aberto(x, y - 1) || aberto(x, y - 2)) { moita.push([x + j, .32, y + k, .62 + r() * .12, .5 + r() * .15, r() * 6, cor]); continue; }
    if ((x + y) % 2 && perto > 1) continue;
    const e = 1 + r() * .3, g = r() * 6;
    tronco.push([x + j, .4, y + k, 1, 1, g]);
    c1.push([x + j, 1.15 * e, y + k, e, e, g, cor]); c2.push([x + j, 1.85 * e, y + k, e * .8, e, g + .4, cor]); c3.push([x + j, 2.5 * e, y + k, e * .55, e, g + .8, cor]);
  }
  const cone = new THREE.ConeGeometry(.95, 1.25, 7);
  instancias(new THREE.CylinderGeometry(.2, .26, .9, 5), MAT.casca, tronco); for (const l of [c1, c2, c3]) instancias(cone, MAT.folhas, l);
  instancias(new THREE.DodecahedronGeometry(.85, 0), MAT.folhas, moita);
  // mato alto
  const gm = new THREE.BufferGeometry(), pos = [], uv = [], ix = [];
  [[-.5, -.22, .5, -.22], [-.5, .22, .5, .22]].forEach(([a, b, c, d], i) => { pos.push(a, 0, b, c, 0, d, c, .85, d - .2, a, .85, b - .2); uv.push(0, 0, 1, 0, 1, 1, 0, 1); const o = i * 4; ix.push(o, o + 1, o + 2, o, o + 2, o + 3); });
  gm.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gm.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gm.setIndex(ix); gm.computeVertexNormals();
  const lm = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (piso[id(x, y)] === 'mato') { matos.set(id(x, y), lm.length); lm.push([x, 0, y, 1, 1]); }
  mMato = instancias(gm, new THREE.MeshBasicMaterial({ map: tex(TX.mato()), alphaTest: .5, side: THREE.DoubleSide, color: 0xd8e8d8 }), lm, false);
  // ponte
  for (let y = 53; y <= 58; y++) { const t = caixa(3.2, .14, .92, MAT.tabua); t.position.set(24, .02, y); cena.add(t); }
  for (const x of [22.45, 25.55]) { const c = caixa(.12, .12, 6, MAT.madeira); c.position.set(x, .65, 55.5); cena.add(c); for (let y = 53; y <= 58; y += 2.5) { const p = caixa(.2, .9, .2, MAT.madeira); p.position.set(x, .35, y); cena.add(p); } }
  // oficina do Bento: aberta na frente, com fornalha acesa, bigorna, armas na parede e tina de água. Ocupa o lugar da antiga casa
  { const X = 15, Z = 70, g = new THREE.Group(), fogo = c => new THREE.MeshBasicMaterial({ color: c }), b = (w, h, d, m, x, y, z) => { const o = caixa(w, h, d, m); o.position.set(x, y, z); g.add(o); return o; };
    const muro = lam(tex(TX.pedra(), 3, 1)), viga = lam(null, 0x5a3420), escuro = lam(null, 0x3a3f56), agua = lam(null, 0x3f9be0), brasa = fogo(0xff8a2a), quente = fogo(0xffd86a);
    const icone = (n, e, x, y, z, giro = 0) => { const t = deTexto(...ICONES[n]), o = new THREE.Mesh(new THREE.PlaneGeometry(e * t.width / t.height, e), new THREE.MeshBasicMaterial({ map: tex(t), alphaTest: .5, side: THREE.DoubleSide })); o.position.set(x, y, z); o.rotation.set(-.35, 0, giro); g.add(o); return o; };
    b(5.4, .1, 3.5, lam(tex(TX.pedra(), 5, 3), 0xb8b4c8), 0, .05, 0); b(5, 2.3, .25, muro, 0, 1.15, -1.5); for (const s of [-1, 1]) { b(.25, 1.1, 1.9, muro, s * 2.4, .55, -.6); b(.22, 2.6, .22, viga, s * 2.4, 1.3, .3); } b(5.1, .2, .22, viga, 0, 2.5, .3);
    const t = b(5.7, .2, 2.5, lam(tex(TX.telha(['#5f6c96', '#3c4468', '#8290ba']), 5, 2)), 0, 3.02, -.68); t.rotation.x = .36;
    b(1.9, 1.5, 1.3, MAT.pedra, -1.25, .75, -.05); b(1.5, .5, 1, MAT.pedra, -1.25, 1.75, -.15); b(.85, 3.3, .8, MAT.pedra, -1.25, 3.2, -.5); b(1.05, .22, 1, escuro, -1.25, 4.85, -.5);
    b(1.2, .95, .1, fogo(0x2a141c), -1.25, .72, .6); b(1.05, .38, .12, brasa, -1.25, .47, .62); b(.6, .22, .14, quente, -1.25, .42, .63); for (const x of [-1.6, -.95]) b(.1, .85, .16, escuro, x, .72, .64); b(1.7, .16, .5, escuro, -1.25, .1, .85);
    const toco = new THREE.Mesh(new THREE.CylinderGeometry(.34, .38, .42, 8), MAT.casca); toco.position.set(.65, .3, .95); toco.castShadow = true; g.add(toco); b(.5, .16, .36, escuro, .65, .58, .95); b(.3, .16, .24, escuro, .65, .72, .95); b(.95, .2, .42, MAT.ferro, .65, .88, .95); b(.34, .12, .22, MAT.ferro, 1.2, .9, .95);
    const lamina = b(.75, .06, .14, brasa, .55, 1.01, .95); lamina.castShadow = false; b(.14, .08, .16, viga, 1, 1.02, .95);
    b(1.9, 1.35, .1, MAT.tabua, 1.25, 1.5, -.05); icone('espada', .85, .75, 1.6, .1); icone('escudo', .8, 1.65, 1.6, .1); b(1.9, .5, .55, MAT.tabua, 1.25, .35, -.05);
    const tina = new THREE.Mesh(new THREE.CylinderGeometry(.42, .36, .6, 8), MAT.tabua); tina.position.set(2.05, .38, .95); tina.castShadow = true; g.add(tina); const tq = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .04, 8), agua); tq.position.set(2.05, .69, .95); g.add(tq);
    b(1.5, 1, .12, viga, .9, 3.2, .62).rotation.x = -.35; b(1.32, .82, .14, lam(null, 0xe0b070), .9, 3.2, .64).rotation.x = -.35; icone('martelo', .72, .9, 3.23, .76);
    g.position.set(X, 0, Z); cena.add(g); ret(X - 2, Z - 1, X + 2, Z + 1, 'casa', SOLIDO); animados.push({ fumaca: [X - 1.25, 5.1, Z - .5], t: 0 }, { brasa: [brasa, X, Z], t: 0 }); }
  // fonte da praça
  const f = new THREE.Group(), cil = (a, b, h, m, y) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 10), m); o.position.y = y; o.castShadow = o.receiveShadow = true; f.add(o); return o; };
  cil(1.5, 1.6, .5, MAT.pedra, .25); cil(1.25, 1.25, .06, matAgua, .5); cil(.25, .35, 1.3, MAT.pedra, .8); cil(.7, .3, .2, MAT.pedra, 1.4); cil(.55, .55, .06, matAgua, 1.5);
  f.position.set(24, 0, 74); cena.add(f); circulo(24, 74, 1.5, 'pedra', SOLIDO); animados.push({ fonte: 1 });
  // cercas, lampiões, barris
  const cerca = (x0, z0, x1, z1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n, p = caixa(.16, .7, .16, MAT.madeira); p.position.set(x, .35, z); cena.add(p); chao[id(Math.round(x), Math.round(z))] = SOLIDO; } const L = caixa(x0 === x1 ? .08 : n, .1, x0 === x1 ? n : .08, MAT.madeira); L.position.set((x0 + x1) / 2, .5, (z0 + z1) / 2); cena.add(L); };
  cerca(27, 64, 31, 64); cerca(27, 64, 27, 69); cerca(31, 64, 31, 69);
  for (const [x, z] of [[20, 71], [28, 71], [20, 78], [28, 78], [21, 60], [27, 60]]) { const p = caixa(.14, 1.7, .14, MAT.ferro); p.position.set(x, .85, z); cena.add(p); const l = new THREE.Mesh(new THREE.BoxGeometry(.36, .4, .36), new THREE.MeshBasicMaterial({ color: 0xffe08a })); l.position.set(x, 1.8, z); cena.add(l); const t = caixa(.5, .1, .5, MAT.ferro); t.position.set(x, 2.05, z); cena.add(t); chao[id(x, z)] = SOLIDO; }
  for (const [x, z] of [[18, 72], [19, 72], [36, 72], [12, 83], [36, 83]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.36, .32, .8, 8), MAT.tabua); b.position.set(x, .4, z); b.castShadow = true; cena.add(b); chao[id(x, z)] = SOLIDO; }
  // lojinha: balcão, toldo listrado e mercadorias. A vendedora fica atrás do balcão
  { const c = tela(32, 8), g = c.getContext('2d'); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff6e4' : '#e8506a'; g.fillRect(i * 4, 0, 4, 8); } const b = caixa(3.4, .85, .7, MAT.tabua); b.position.set(31, .42, 77); cena.add(b); const tp = caixa(3.6, .1, .85, MAT.madeira); tp.position.set(31, .88, 77); cena.add(tp);
    const t = caixa(4, .12, 1.5, lam(tex(c))); t.position.set(31, 2.75, 75.2); t.rotation.x = .35; cena.add(t); for (const x of [29.2, 32.8]) { const p = caixa(.14, 2.6, .14, MAT.madeira); p.position.set(x, 1.3, 75.8); cena.add(p); }
    [['#e8415a', 29.7], ['#3f8ff0', 30.1], ['#f08a2a', 30.5]].forEach(([k, x]) => { const v = new THREE.Mesh(new THREE.CylinderGeometry(.1, .15, .26, 6), new THREE.MeshBasicMaterial({ color: k })); v.position.set(x, 1.06, 77.1); cena.add(v); const r = caixa(.09, .1, .09, MAT.madeira); r.position.set(x, 1.24, 77.1); cena.add(r); });
    const l = caixa(.9, .05, .14, lam(null, 0xe8eef8)); l.position.set(32.1, .97, 77.1); l.rotation.y = .3; cena.add(l); const h = caixa(.1, .07, .36, MAT.ouro); h.position.set(31.72, .98, 77.22); h.rotation.y = .3; cena.add(h);
    ret(29, 77, 33, 77, 'terra', SOLIDO); ret(29, 75, 33, 76, 'grama', SOLIDO); for (const [x, z] of [[34, 76], [28, 76]]) { const q = caixa(.7, .7, .7, MAT.tabua); q.position.set(x, .35, z); q.rotation.y = .3; cena.add(q); chao[id(x, z)] = SOLIDO; } }
  // ruínas ao norte da floresta e em volta da arena
  for (const [x, z, h] of [[9, 25, 1.6], [15, 29, 1], [10, 30, .7], [21, 22, 1.8], [27, 22, 1.8], [17, 15, 1.4], [31, 15, 1.4], [17, 6, 2], [31, 6, 2]]) { const p = caixa(.8, h, .8, MAT.pedra); p.position.set(x, h / 2, z); cena.add(p); const t = caixa(1, .2, 1, MAT.pedra); t.position.set(x, .1, z); cena.add(t); if (h > 1.3) { const q = caixa(1, .22, 1, MAT.pedra); q.position.set(x, h, z); cena.add(q); } chao[id(x, z)] = SOLIDO; }
}
function tirarMato(x, y) { const k = id(x, y), i = matos.get(k); if (i === undefined) return false; matos.delete(k); piso[k] = 'mata'; const m = new THREE.Matrix4().makeScale(0, 0, 0); mMato.setMatrixAt(i, m); mMato.instanceMatrix.needsUpdate = true; return true; }

// chefe: a árvore ancestral
function modeloChefe() {
  const g = new THREE.Group(), copa = lam(tex(TX.folhas(9), 2, 1), 0x7a4fb0), olho = new THREE.MeshBasicMaterial({ color: 0xffe14a });
  const t = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.7, 3.4, 9), MAT.casca); t.position.y = 1.7; t.castShadow = true; g.add(t);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, r = caixa(.5, .5, 1.5, MAT.casca); r.position.set(Math.sin(a) * 1.8, .18, Math.cos(a) * 1.8); r.rotation.set(.25, a, 0, 'YXZ'); g.add(r); }
  const bracos = []; for (const s of [-1, 1]) { const p = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.2, .36, 2.2, 6), MAT.casca); b.position.y = 1; b.castShadow = true; p.add(b); for (const k of [-.4, 0, .4]) { const d = new THREE.Mesh(new THREE.ConeGeometry(.12, .8, 5), MAT.casca); d.position.set(k * .8, 2.3, 0); d.rotation.z = -k; p.add(d); } p.position.set(s * 1.1, 2.1, .4); p.rotation.z = -s * 1.1; g.add(p); bracos.push(p); }
  for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.BoxGeometry(.42, .34, .2), olho); o.position.set(s * .48, 2.2, 1.18); o.rotation.z = s * .35; g.add(o); const c = caixa(.62, .16, .3, MAT.casca); c.position.set(s * .5, 2.46, 1.22); c.rotation.z = s * .4; g.add(c); }
  const boca = new THREE.Mesh(new THREE.BoxGeometry(1.1, .3, .2), new THREE.MeshBasicMaterial({ color: 0x24121c })); boca.position.set(0, 1.45, 1.36); g.add(boca);
  for (const x of [-.35, 0, .35]) { const d = new THREE.Mesh(new THREE.ConeGeometry(.12, .26, 4), new THREE.MeshBasicMaterial({ color: 0xffe6b0 })); d.position.set(x, 1.52, 1.46); d.rotation.x = Math.PI; g.add(d); }
  for (const [x, y, z, s] of [[0, 4.3, -.4, 1.7], [-1.6, 3.7, -.3, 1.2], [1.6, 3.7, -.3, 1.2], [-.8, 4.9, -.8, 1.1], [.9, 5, -.7, 1.1]]) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), copa); c.position.set(x, y, z); c.castShadow = true; g.add(c); }
  return { g, copa, olho, bracos, boca };
}
