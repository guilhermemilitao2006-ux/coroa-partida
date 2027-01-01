// MUNDO: mapa em grade, terreno, árvores, casas e objetos. 1 quadrado = 1 unidade = 16 px.
const ZS = 154, MY = ZS + 7, XA = -46, XB = 86, W = XB - XA, LG = 48, /* a superfície vai de x = XA até XB e de z = 0 até ZS, com a vila no meio; LG: largura das outras regiões, que ficam abaixo de ZS */ TY = MY + 84, PY = TY + 42, CY = PY + 92, RY = CY + 100, H = RY + 78, /* TY: sala da torre; PY: pântano; CY: castelo; RY: costa */ LIVRE = 0, SOLIDO = 1, AGUA = 2;
// VILA: onde fica cada coisa. Três ruas retas (z 65-66, 73-75 e 82-83), a avenida (x 23-25) e a praça no meio.
// Todo prédio fica de frente para uma rua e tem um par do outro lado da avenida. Para mudar algo de lugar, mude só aqui.
const VILA = {
  oficina: { x: 14, z: 70 }, bento: { x: 17, z: 72 }, mural: { x: 20, z: 69 }, fenix: { x: 28, z: 69 }, loja: { x: 34, z: 70 },
  arena: { x: 14, z: 80 }, semana: { x: 20, z: 80 }, tico: { x: 29, z: 79 }, gato: { x: 30, z: 80 }, portal: { x: 34, z: 80 },
  horta: { x: 15, z: 85 }, ravi: { x: 20, z: 86 }, cora: { x: 28, z: 86 }, carruagem: { x: 33, z: 86 }, mineiro: { x: 11, z: 72 },
  postes: [[22, 60], [26, 60], [22, 69], [26, 69], [20, 77], [28, 77], [22, 85], [26, 85]], arvores: [[10, 69], [38, 69], [10, 77], [38, 77], [18, 78], [31, 78]],
  canteiros: [[22, 79, 3], [26, 79, 3]], barris: [[17, 70], [31, 71], [37, 72], [11, 81], [17, 81], [31, 81], [37, 81]],
};
const chao = new Uint8Array(W * H).fill(1);       // 0 livre, 1 bloqueia tudo, 2 água (o teleporte atravessa)
const piso = Array.from({ length: W * H }, (_, i) => i < ZS * W ? 'arvore' : 'rocha');         // aparência do quadrado
const id = (x, y) => y * W + x - XA;
const dentro = (x, y) => x >= XA && y >= 0 && x < XB && y < H;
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
  ret(XA, 54, XB - 1, 57, 'agua', AGUA); for (let x = XA; x < XB; x++) { if (Math.sin(x * .7) > .3) por(x, 53, 'agua', AGUA); if (Math.sin(x * .5 + 2) > .2) por(x, 58, 'agua', AGUA); }
  ret(22, 52, 26, 53, 'mata'); ret(22, 58, 26, 58, 'grama'); ret(23, 53, 25, 58, 'ponte');
  circulo(24, 11, 8.3, 'arena'); ret(23, 18, 25, 21, 'terraM');              // arena do chefe
  // caminhos da vila
  ret(23, 59, 25, 89, 'terra'); ret(15, 65, 38, 66, 'terra'); ret(11, 73, 37, 75, 'terra'); ret(11, 82, 37, 83, 'terra');   // avenida e três ruas
  ret(17, 63, 19, 64, 'terra'); ret(36, 63, 38, 64, 'terra'); { const V = VILA, porta = (o, z0, z1, n = 1) => ret(o.x - n, z0, o.x + n, z1, 'terra'); porta(V.oficina, 72, 72); porta(V.loja, 72, 72); porta(V.mural, 70, 72, 0); porta(V.fenix, 70, 72, 0); porta(V.arena, 81, 81); porta(V.portal, 81, 81); porta(V.semana, 81, 81, 0); ret(31, 85, 35, 87, 'pedra'); ret(32, 84, 34, 84, 'terra'); }
  for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (Math.abs(x) + Math.abs(y) <= 6) por(24 + x, 74 + y, 'pedra');   // praça
  ret(23, 53, 25, 58, 'ponte');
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
  // pedra em volta da mina
  ret(33, 59, 41, 62, 'rochaV', SOLIDO);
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
  circulo(24, TY + 12, 9.9, 'torre'); ret(15, 58, 21, 62, 'rochaV', SOLIDO);
  ret(VILA.horta.x - 2, 85, VILA.horta.x + 2, 86, 'horta'); circulo(12, 65.5, 1.6, 'agua', AGUA);
})();
const BLOQ = {}; // bloqueios que podem ser removidos: nome -> lista de quadrados
function bloquear(n, qs) { BLOQ[n] = qs; qs.forEach(([x, y]) => chao[id(x, y)] = SOLIDO); }
function liberar(n) { (BLOQ[n] || []).forEach(([x, y]) => chao[id(x, y)] = LIVRE); }

// ---------- montagem 3D ----------
const cena = new THREE.Scene(), animados = [];
const lam = (map, color = 0xffffff, o = {}) => new THREE.MeshLambertMaterial({ map, color, flatShading: true, ...o });
const caixa = (w, h, d, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.castShadow = o.receiveShadow = true; return o; };
let matAgua, MAT; const telasChao = []; // [imagem, x, y] de cada pedaço de chão

// pinta só o pedaço pedido: o mapa inteiro numa imagem só não cabe na memória de um celular
function pintarChao(x0, y0, x1, y1) {
  const c = tela((x1 - x0) * 16, (y1 - y0) * 16), g = c.getContext('2d'), r = semente(5 + x0 + y0), R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }; g.translate(-x0 * 16, -y0 * 16);
  const P = {
    grama: ['#7ccb55', '#72c04e', '#8ad862'], mata: ['#4fa552', '#479a4c', '#5cb35a'], terra: ['#e6c283', '#dcb676', '#efd096'], terraM: ['#b89a68', '#ac8d5e', '#c6a976'],
    pedra: ['#c4c0cf', '#b6b2c4', '#d6d3df'], arena: ['#6f6a7d', '#655f74', '#7c778b'], arvore: ['#2f7048', '#296541', '#357a4e'], horta: ['#8a5a38', '#7a4d30', '#9a6a44'],
    caverna: ['#5d6b98', '#54618c', '#6b7aa8'], neve: ['#dbe9fb', '#c8dbf3', '#f2f8ff'], gelo: ['#8fd6f5', '#7cc8ec', '#b8ebff'], rocha: ['#2a3358', '#242c4e', '#323c66'], torre: ['#6a5f8c', '#625784', '#746996'], abismo: ['#0b0f24', '#0b0f24', '#131936'], lodo: ['#66764f', '#5c6b47', '#76875c'], musgo: ['#6f9450', '#648749', '#82a85e'], atoleiro: ['#4c3f38', '#413530', '#5e4f45'], brejo: ['#2f5f52', '#2a564a', '#3d7362'], passarela: ['#66764f', '#5c6b47', '#76875c'], marmore: ['#4f4a6e', '#48436a', '#5b567e'], tapete: ['#8c2f46', '#7d2840', '#a03a52'], parede: ['#171026', '#130d20', '#1e1530'], mangue: ['#26382f', '#213129', '#2d4238'], laje: ['#5d5878', '#544f6d', '#6b6688'], rochaV: ['#8b98bc', '#8b98bc', '#8b98bc'], areia: ['#dcc48a', '#d0b67a', '#e8d4a0'], raso: ['#5ab8cc', '#4eacc2', '#84d4e0'], cais: ['#9a7048', '#8a6240', '#b88a5c'], outono: ['#c89a4a', '#ba8a3e', '#d8ac5c'], outonoE: ['#8a6234', '#7c562c', '#98703e'], trigo: ['#c8983a', '#b4842c', '#dcae50'],
    fungo: ['#4f8f86', '#46827a', '#62a698'], fungoE: ['#3b4274', '#343a68', '#474f86'], terraF: ['#9a8cb4', '#8c7ea6', '#ab9ec4'], duna: ['#e8c37a', '#dcb468', '#f2d494'], dunaE: ['#b9824a', '#a9743e', '#c9935a'], terraD: ['#cf9f5e', '#c29150', '#dcb074'], nevada: ['#e6f0fa', '#d3e2f2', '#ffffff'], nevadaE: ['#9fbad6', '#90acca', '#b4cce4'], terraN: ['#b9c6da', '#aab8ce', '#cad6e6'], cinza: ['#5b5360', '#504956', '#6a6170'], cinzaE: ['#2f2934', '#28232d', '#3a333f'], terraC: ['#8a746c', '#7b665f', '#9a847b'],
  };
  P.mato = P.cogu = P.poca = P.mata; P.flor = P.bosque = P.grama; P.ponte = P.terra;
  const base = (x, y) => { let p = piso[id(x, y)]; const T = terraDe(x, y); if (T && T !== 'lago') { if (p === 'arvore') return { cogus: 'fungoE', deserto: 'dunaE', neve: 'nevadaE', cinzas: 'cinzaE' }[T]; if (p === 'mato') return 'fungo'; } if (p === 'arvore' && y > 58) return 'grama'; if (p === 'arvore' && x > 46 && y < 54) return 'outonoE'; if (p === 'poca' && y < 20) return 'arena'; return { mato: 'mata', cogu: 'mata', poca: 'mata', flor: 'grama', trilhoV: 'caverna', trilhoH: 'caverna' }[p] || p; };
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const p = piso[id(x, y)], X = x * 16, Y = y * 16, b = base(x, y); if (p === 'agua' || p === 'lava') continue;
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
    if (p === 'cais') for (let i = 0; i < 16; i += 4) { R(X + i, Y, 3, 16, '#a87a50'); R(X + i, Y, 1, 16, '#c0946a'); R(X + i + 3, Y, 1, 16, '#4a3424'); if (r() < .4) R(X + i + 1, Y + (r() * 13 | 0), 1, 3, '#7a5638'); }
    if (p === 'raso') for (const [a, e] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const n = piso[id(x + a, y + e)], q = n === 'areia' || n === 'terra', f = n === 'agua'; if (q || f) for (let i = 0; i < 16; i++) { const t = (q ? 2 : 1) + (r() * 3 | 0); R(a ? (a < 0 ? X : X + 16 - t) : X + i, a ? Y + i : (e < 0 ? Y : Y + 16 - t), a ? t : 1, a ? 1 : t, q ? '#dff4f6' : '#3f9ccc'); } }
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
    const mole = { terra: 1, terraM: 1, pedra: 1, gelo: 1, neve: 1, musgo: 1, atoleiro: 1, areia: 1, raso: 1, cais: 1, trigo: 1, terraF: 1, terraD: 1, terraN: 1, terraC: 1, duna: 1, nevada: 1, cinza: 1, fungo: 1 };
    if (mole[b]) for (const [a, e] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (dentro(x + a, y + e)) { const n = base(x + a, y + e); if (n === b || (mole[n] && !(b[5] && b.startsWith('terra'))) || !P[n] || n === 'ponte') continue; for (let i = 0; i < 16; i++) { const t = 1 + (r() * 3 | 0); R(a ? (a < 0 ? X : X + 16 - t) : X + i, a ? Y + i : (e < 0 ? Y : Y + 16 - t), a ? t : 1, a ? 1 : t, P[n][r() * 2 | 0]); } }
    if (b === 'duna' && (x * 3 + y * 5) % 7 === 0) for (let i = 0; i < 12; i++) R(X + 2 + i, Y + 8 + Math.round(Math.sin(i / 2)), 1, 1, '#cfa456');
    if (b === 'nevada' && r() < .3) { R(X + 4 + (r() * 8 | 0), Y + 4 + (r() * 8 | 0), 2, 1, '#9fc0e0'); }
    if (b === 'cinza' && r() < .16) { const a = r() * 8 | 0, d = 3 + r() * 9 | 0; R(X + a, Y + d, 4, 1, '#ff7a3a'); R(X + a + 3, Y + d + 1, 3, 1, '#c8401e'); }
    if (b === 'fungo' && r() < .2) { const a = 2 + r() * 11 | 0, d = 2 + r() * 11 | 0; R(X + a, Y + d, 2, 1, '#9affe0'); }
    for (const [a, e] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (dentro(x + a, y + e) && piso[id(x + a, y + e)] === 'lava') { R(a > 0 ? X + 12 : X, e > 0 ? Y + 12 : Y, a ? 4 : 16, e ? 4 : 16, '#2a1a20'); R(a > 0 ? X + 14 : X, e > 0 ? Y + 14 : Y, a ? 2 : 16, e ? 2 : 16, '#ff8a3a'); }
    // margem de areia perto da água
    if (p !== 'raso' && p !== 'cais') for (const [a, e] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (dentro(x + a, y + e) && piso[id(x + a, y + e)] === 'agua') R(a > 0 ? X + 13 : X, e > 0 ? Y + 13 : Y, a ? 3 : 16, e ? 3 : 16, '#e2cf94');
  }
  return c;
}
function instancias(geo, mat, lista, sombra = true) { // lista de [x,y,z,escalaXZ,escalaY,giro,cor]
  const m = new THREE.InstancedMesh(geo, mat, Math.max(1, lista.length)), o = new THREE.Object3D(), c = new THREE.Color();
  lista.forEach((l, i) => { o.position.set(l[0], l[1], l[2]); o.scale.set(l[3], l[4], l[3]); o.rotation.y = l[5] || 0; o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (l[6]) m.setColorAt(i, c.set(l[6])); });
  m.count = lista.length; m.castShadow = sombra; m.receiveShadow = true; m.frustumCulled = false; cena.add(m); return m;
}
// igual a instancias, mas em blocos de 24 x 24 quadrados: só entram na conta os blocos que a câmera vê. Deixa o mapa grande leve no celular
const BL = 24;
function emBlocos(geo, mat, lista, sombra = true) {
  const B = new Map(); for (const l of lista) { const k = Math.floor(l[0] / BL) + '|' + Math.floor(l[2] / BL); if (!B.has(k)) B.set(k, []); B.get(k).push(l); }
  for (const [k, l] of B) { const [a, b] = k.split('|').map(Number), g = geo.clone(), m = instancias(g, mat, l, sombra); g.boundingSphere = new THREE.Sphere(new THREE.Vector3((a + .5) * BL, 1, (b + .5) * BL), BL * .71 + 2.3); m.frustumCulled = true; }
}
// a copa de um pinheiro: três cones juntos numa peça só. A posição é a do cone de baixo
function copaPinheiro(lados = 7) {
  const p = [], n = [], u = []; for (const [y, e, g] of [[0, 1, 0], [.7, .8, .4], [1.35, .55, .8]]) { const c = new THREE.ConeGeometry(.95 * e, 1.25, lados).toNonIndexed(); c.rotateY(g); c.translate(0, y, 0); p.push(...c.attributes.position.array); n.push(...c.attributes.normal.array); u.push(...c.attributes.uv.array); }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); m.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return m;
}
let mMato; const matos = new Map();
function montarMundo() {
  const r = semente(31);
  MAT = { casca: lam(tex(TX.casca(), 1, 2)), pedra: lam(tex(TX.pedra(), 1, 1)), tabua: lam(tex(TX.tabua(), 1, 1)), folhas: lam(tex(TX.folhas(3), 2, 1)), barranco: lam(tex(TX.barranco(), 1, 1)), ferro: lam(null, 0x565b75), ouro: lam(null, 0xf4c542), madeira: lam(null, 0x9a6438) };
  telasChao.length = 0;
  // pedaços de chão, porque celulares antigos não aceitam uma imagem tão comprida
  for (const [a, b, x0, x1] of [[0, 57, XA, 20], [0, 57, 20, XB], [57, 106, XA, 20], [57, 106, 20, XB], [106, ZS, XA, 20], [106, ZS, 20, XB], [ZS, PY - 12, 0, LG], [PY - 12, CY - 8, 0, LG], [CY - 8, RY - 8, 0, LG], [RY - 8, H, 0, LG]]) { const c = pintarChao(x0, a, x1, b); telasChao.push([c, x0, a]); const solo = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, b - a, 4, Math.round((b - a) / 12)), new THREE.MeshLambertMaterial({ map: tex(c), alphaTest: .5 })); solo.rotation.x = -Math.PI / 2; solo.position.set((x0 + x1) / 2 - .5, 0, (a + b) / 2 - .5); solo.receiveShadow = true; cena.add(solo); }
  const longe = new THREE.Mesh(new THREE.PlaneGeometry(W * 3, H * 2), new THREE.MeshLambertMaterial({ color: 0x2f7048 })); longe.rotation.x = -Math.PI / 2; longe.position.set((XA + XB) / 2, -.6, H / 2); cena.add(longe);
  const ta = tex(TX.agua(), W / 2, H / 2); matAgua = new THREE.MeshBasicMaterial({ map: ta });
  const ag = new THREE.Mesh(new THREE.PlaneGeometry(W, H), matAgua); ag.rotation.x = -Math.PI / 2; ag.position.set((XA + XB) / 2 - .5, -.35, H / 2 - .5); cena.add(ag);
  // barrancos à beira d'água
  const bar = []; for (let y = 1; y < RY - 12; y++) for (let x = XA; x < XB; x++) if (piso[id(x, y)] === 'agua' && piso[id(x, y - 1)] !== 'agua') bar.push([x, -.2, y - .53, 1, 1]);
  instancias(new THREE.BoxGeometry(1, .4, .06), MAT.barranco, bar, false);
  // árvores: as que ficam à frente de áreas livres são baixas, para não esconder o jogador
  const tronco = [], c1 = [], moita = [], aberto = (x, y) => dentro(x, y) && piso[id(x, y)] !== 'arvore';
  for (let y = 0; y < ZS; y++) for (let x = XA; x < XB; x++) {
    const T = terraDe(x, y); if (piso[id(x, y)] !== 'arvore' || (T && T !== 'lago')) continue;
    let perto = 9; const lim = x > 44 || T ? 6 : 4; for (let a = -lim; a <= lim; a++) for (let b = -lim; b <= lim; b++) if (aberto(x + a, y + b)) perto = Math.min(perto, Math.max(Math.abs(a), Math.abs(b)));
    if (perto > lim) continue;
    const j = (r() - .5) * .3, k = (r() - .5) * .3, vila = y > 58;
    const cor = x > 46 && y < 56 ? ['#e8702a', '#d8502a', '#f0a030', '#c8842a', '#e08a30'][r() * 5 | 0] : vila ? ['#5cb84a', '#4fa845', '#6cc552'][r() * 3 | 0] : y < 21 ? ['#6b5a94', '#5a4a84', '#7a639c'][r() * 3 | 0] : ['#2f8a5a', '#2a7a5c', '#3b9a5a', '#2f8f74'][r() * 4 | 0];
    if (aberto(x, y - 1) || aberto(x, y - 2)) { moita.push([x + j, .32, y + k, .62 + r() * .12, .5 + r() * .15, r() * 6, cor]); continue; }
    if ((x + y) % 2 && perto > 1) continue;
    const e = 1 + r() * .3, g = r() * 6;
    tronco.push([x + j, .4, y + k, 1, 1, g]);
    c1.push([x + j, 1.15 * e, y + k, e, e, g, cor]);
  }
  emBlocos(new THREE.CylinderGeometry(.2, .26, .9, 5), MAT.casca, tronco); emBlocos(copaPinheiro(), MAT.folhas, c1);
  emBlocos(new THREE.DodecahedronGeometry(.85, 0), MAT.folhas, moita);
  // mato alto
  const gm = new THREE.BufferGeometry(), pos = [], uv = [], ix = [];
  [[-.5, -.22, .5, -.22], [-.5, .22, .5, .22]].forEach(([a, b, c, d], i) => { pos.push(a, 0, b, c, 0, d, c, .85, d - .2, a, .85, b - .2); uv.push(0, 0, 1, 0, 1, 1, 0, 1); const o = i * 4; ix.push(o, o + 1, o + 2, o, o + 2, o + 3); });
  gm.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gm.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gm.setIndex(ix); gm.computeVertexNormals();
  const lm = []; for (let y = 0; y < ZS; y++) for (let x = XA; x < XB; x++) if (piso[id(x, y)] === 'mato') { matos.set(id(x, y), lm.length); lm.push([x, 0, y, 1, 1]); }
  mMato = instancias(gm, new THREE.MeshBasicMaterial({ map: tex(TX.mato()), alphaTest: .5, side: THREE.DoubleSide, color: 0xd8e8d8 }), lm, false);
  // ponte
  for (let y = 53; y <= 58; y++) { const t = caixa(3.2, .14, .92, MAT.tabua); t.position.set(24, .02, y); cena.add(t); }
  for (const x of [22.45, 25.55]) { const c = caixa(.12, .12, 6, MAT.madeira); c.position.set(x, .65, 55.5); cena.add(c); for (let y = 53; y <= 58; y += 2.5) { const p = caixa(.2, .9, .2, MAT.madeira); p.position.set(x, .35, y); cena.add(p); } }
  // prédios da vila: a oficina e a lojinha usam a mesma construção, aberta na frente. Muda o telhado, a placa e o que tem dentro
  const predio = (lugar, telhado, placa, xp) => {
    const { x: X, z: Z } = lugar, g = new THREE.Group(), muro = lam(tex(TX.pedra(), 3, 1)), viga = lam(null, 0x5a3420), b = (w, h, d, m, x, y, z) => { const o = caixa(w, h, d, m); o.position.set(x, y, z); g.add(o); return o; };
    const icone = (n, e, x, y, z) => { const t = deTexto(...ICONES[n]), o = new THREE.Mesh(new THREE.PlaneGeometry(e * t.width / t.height, e), new THREE.MeshBasicMaterial({ map: tex(t), alphaTest: .5, side: THREE.DoubleSide })); o.position.set(x, y, z); o.rotation.x = -.35; g.add(o); return o; };
    b(5.4, .1, 3.5, lam(tex(TX.pedra(), 5, 3), 0xb8b4c8), 0, .05, 0); b(5, 2.3, .25, muro, 0, 1.15, -1.5); for (const s of [-1, 1]) { b(.25, 1.1, 1.9, muro, s * 2.4, .55, -.6); b(.22, 2.6, .22, viga, s * 2.4, 1.3, .3); } b(5.1, .2, .22, viga, 0, 2.5, .3);
    b(5.7, .2, 2.5, telhado, 0, 3.02, -.68).rotation.x = .36; b(1.5, 1, .12, viga, xp, 3.2, .62).rotation.x = -.35; b(1.32, .82, .14, lam(null, 0xe0b070), xp, 3.2, .64).rotation.x = -.35; icone(placa, .66, xp, 3.23, .76);
    g.position.set(X, 0, Z); cena.add(g); ret(X - 2, Z - 1, X + 2, Z + 1, 'casa', SOLIDO); return { b, icone, viga, g };
  }, fogo = c => new THREE.MeshBasicMaterial({ color: c });
  // oficina do Bento: fornalha acesa, bigorna, armas na parede e tina de água
  { const { x: X, z: Z } = VILA.oficina, { b, icone, viga, g } = predio(VILA.oficina, lam(tex(TX.telha(['#5f6c96', '#3c4468', '#8290ba']), 5, 2)), 'martelo', .9), escuro = lam(null, 0x3a3f56), brasa = fogo(0xff8a2a);
    b(1.9, 1.5, 1.3, MAT.pedra, -1.25, .75, -.05); b(1.5, .5, 1, MAT.pedra, -1.25, 1.75, -.15); b(.85, 3.3, .8, MAT.pedra, -1.25, 3.2, -.5); b(1.05, .22, 1, escuro, -1.25, 4.85, -.5);
    b(1.2, .95, .1, fogo(0x2a141c), -1.25, .72, .6); b(1.05, .38, .12, brasa, -1.25, .47, .62); b(.6, .22, .14, fogo(0xffd86a), -1.25, .42, .63); for (const x of [-1.6, -.95]) b(.1, .85, .16, escuro, x, .72, .64); b(1.7, .16, .5, escuro, -1.25, .1, .85);
    const toco = new THREE.Mesh(new THREE.CylinderGeometry(.34, .38, .42, 8), MAT.casca); toco.position.set(.65, .3, .95); toco.castShadow = true; g.add(toco); b(.5, .16, .36, escuro, .65, .58, .95); b(.3, .16, .24, escuro, .65, .72, .95); b(.95, .2, .42, MAT.ferro, .65, .88, .95); b(.34, .12, .22, MAT.ferro, 1.2, .9, .95);
    b(.75, .06, .14, brasa, .55, 1.01, .95).castShadow = false; b(.14, .08, .16, viga, 1, 1.02, .95);
    b(1.9, 1.35, .1, MAT.tabua, 1.25, 1.5, -.05); icone('espada', .85, .75, 1.6, .1); icone('escudo', .8, 1.65, 1.6, .1); b(1.9, .5, .55, MAT.tabua, 1.25, .35, -.05);
    const tina = new THREE.Mesh(new THREE.CylinderGeometry(.42, .36, .6, 8), MAT.tabua); tina.position.set(2.05, .38, .95); tina.castShadow = true; g.add(tina); const tq = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .04, 8), lam(null, 0x3f9be0)); tq.position.set(2.05, .69, .95); g.add(tq);
    animados.push({ fumaca: [X - 1.25, 5.1, Z - .5], t: 0 }, { brasa: [brasa, X, Z], t: 0 }); }
  // lojinha da Dália: toldo listrado, balcão e prateleiras. Ela fica atrás do balcão
  { const c = tela(48, 8), q = c.getContext('2d'); for (let i = 0; i < 12; i++) { q.fillStyle = i % 2 ? '#fff6e4' : '#e8506a'; q.fillRect(i * 4, 0, 4, 8); } const { b, icone } = predio(VILA.loja, lam(tex(c)), 'moeda', -1.3);
    const frasco = (x, y, z, k) => { b(.24, .26, .24, fogo(k), x, y, z).castShadow = false; b(.1, .12, .1, MAT.madeira, x, y + .18, z); };
    b(4, .85, .6, MAT.tabua, 0, .5, 1.05); b(4.2, .1, .8, MAT.madeira, 0, .97, 1.05); [[-1.7, 0xe8415a], [-1.3, 0x3f8ff0], [-.9, 0xf08a2a]].forEach(([x, k]) => frasco(x, 1.15, 1.1, k)); b(.9, .05, .14, lam(null, 0xe8eef8), 1.4, 1.05, 1.1).rotation.y = .3; b(.1, .07, .36, MAT.ouro, 1.02, 1.06, 1.22).rotation.y = .3;
    for (const s of [-1, 1]) { b(1.3, 2, .3, MAT.madeira, s * 1.55, 1.05, -.35); for (const y of [.75, 1.4]) { b(1.4, .08, .45, MAT.tabua, s * 1.55, y, -.2); if (s < 0) [0xe8415a, 0xb06af0, 0x5cc85a].forEach((k, i) => frasco(-1.95 + i * .4, y + .17, -.12, k)); } } icone('escudo', .55, 1.25, 1.75, .02); icone('espada', .55, 1.85, 1.75, .02); icone('bota', .5, 1.55, 1.1, .02); }
  // fonte da praça
  const f = new THREE.Group(), cil = (a, b, h, m, y) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 10), m); o.position.y = y; o.castShadow = o.receiveShadow = true; f.add(o); return o; };
  cil(1.5, 1.6, .5, MAT.pedra, .25); cil(1.25, 1.25, .06, matAgua, .5); cil(.25, .35, 1.3, MAT.pedra, .8); cil(.7, .3, .2, MAT.pedra, 1.4); cil(.55, .55, .06, matAgua, 1.5);
  f.position.set(24, 0, 74); cena.add(f); circulo(24, 74, 1.5, 'pedra', SOLIDO); animados.push({ fonte: 1 });
  // cercas, lampiões, barris
  const cerca = (x0, z0, x1, z1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n, p = caixa(.16, .7, .16, MAT.madeira); p.position.set(x, .35, z); cena.add(p); chao[id(Math.round(x), Math.round(z))] = SOLIDO; } const L = caixa(x0 === x1 ? .08 : n, .1, x0 === x1 ? n : .08, MAT.madeira); L.position.set((x0 + x1) / 2, .5, (z0 + z1) / 2); cena.add(L); };
  { const { x } = VILA.horta; cerca(x - 3, 84, x - 3, 87); cerca(x + 3, 84, x + 3, 87); cerca(x - 3, 87, x + 3, 87); }
  for (const [x, z] of VILA.postes) { const p = caixa(.14, 1.7, .14, MAT.ferro); p.position.set(x, .85, z); cena.add(p); const l = new THREE.Mesh(new THREE.BoxGeometry(.36, .4, .36), new THREE.MeshBasicMaterial({ color: 0xffe08a })); l.position.set(x, 1.8, z); cena.add(l); const t = caixa(.5, .1, .5, MAT.ferro); t.position.set(x, 2.05, z); cena.add(t); chao[id(x, z)] = SOLIDO; }
  VILA.barris.forEach(([x, z], i) => { const b = i % 2 ? caixa(.72, .72, .72, MAT.tabua) : new THREE.Mesh(new THREE.CylinderGeometry(.36, .32, .8, 8), MAT.tabua); b.position.set(x, .4, z); b.castShadow = true; cena.add(b); chao[id(x, z)] = SOLIDO; });
  // árvores de fruta e canteiros de flores
  const maca = fogo(0xe8415a), copas = [0x5cb84a, 0x6cc552].map(c => lam(tex(TX.folhas(3), 2, 1), c));
  for (const [x, z] of VILA.arvores) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.18, .26, 1, 6), MAT.casca); t.position.set(x, .5, z); t.castShadow = true; cena.add(t); [[0, 1.6, 0, .95], [.45, 1.35, .3, .6], [-.5, 1.4, .2, .6]].forEach(([a, h, c, e], i) => { const f = new THREE.Mesh(new THREE.DodecahedronGeometry(e, 0), copas[i ? 1 : 0]); f.position.set(x + a, h, z + c); f.castShadow = true; cena.add(f); }); for (const [a, h, c] of [[-.3, 1.75, .85], [.4, 1.7, .9], [.05, 1.35, .95]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(.18, .18, .18), maca); m.position.set(x + a, h, z + c); cena.add(m); } chao[id(x, z)] = SOLIDO; }
  const flores = [0xff6f91, 0xffffff, 0xffd83d, 0xb88cff].map(fogo), verde = lam(null, 0x4fa845);
  for (const [x, z, n] of VILA.canteiros) { const m = z + (n - 1) / 2, c = caixa(.8, .28, n - .1, MAT.pedra), v = caixa(.6, .16, n - .3, verde); c.position.set(x, .14, m); v.position.set(x, .3, m); cena.add(c, v); for (let i = 0; i < n * 4; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(.16, .16, .16), flores[i % 4]); f.position.set(x + (i % 2 ? .16 : -.16), .45, z - .32 + i * (n - .3) / (n * 4 - 1)); cena.add(f); } for (let i = 0; i < n; i++) chao[id(x, z + i)] = SOLIDO; }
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
