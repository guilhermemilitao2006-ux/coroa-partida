// ELEMENTOS: visual, poderes e a roleta que sorteia. Raridade, chance, bônus e fraqueza ficam em regras.js, que o servidor também usa.
Object.assign(ELEM, {
  vento: { nome: 'Vento', cor: '#8fe8c0', cor2: '#3a9a78', claro: '#e6fff4', som: 'golpe' },
  gelo: { nome: 'Gelo', cor: '#8fd8ff', cor2: '#4a7fc0', claro: '#ffffff', som: 'agua' },
  terra: { nome: 'Terra', cor: '#d09a5a', cor2: '#7a5230', claro: '#f4dcb0', som: 'quebra' },
  veneno: { nome: 'Veneno', cor: '#9ada3a', cor2: '#4f7a1c', claro: '#e4ffa8', som: 'agua' },
  cristal: { nome: 'Cristal', cor: '#f08ae8', cor2: '#9a3fb0', claro: '#ffe0ff', som: 'raio' },
  magma: { nome: 'Magma', cor: '#ff4a3a', cor2: '#6a1f24', claro: '#ffb060', som: 'fogo' },
  luz: { nome: 'Luz', cor: '#fff0a0', cor2: '#d8a830', claro: '#ffffff', som: 'cura' },
  lua: { nome: 'Lua', cor: '#a8a0ff', cor2: '#3f3a8c', claro: '#eceaff', som: 'some' },
  dragao: { nome: 'Dragão', cor: '#ff7a1a', cor2: '#8c1430', claro: '#ffe27a', som: 'fogo' },
  flora: { nome: 'Planta', cor: '#5ac84a', cor2: '#2a6a2c', claro: '#d8ffb0', som: 'quebra' },
  sonoro: { nome: 'Som', cor: '#ff8ac0', cor2: '#a8306a', claro: '#ffe4f0', som: 'nivel' },
  vulto: { nome: 'Sombra', cor: '#8a66d0', cor2: '#2a1c48', claro: '#d0b8ff', som: 'some' },
  aco: { nome: 'Metal', cor: '#c0c8d8', cor2: '#5a6478', claro: '#ffffff', som: 'bloqueio' },
  cometa: { nome: 'Estrela', cor: '#5a7aff', cor2: '#1c2a7c', claro: '#ffe88a', som: 'raio' },
  fenice: { nome: 'Fênix', cor: '#ffc02a', cor2: '#d8401a', claro: '#fff0a0', som: 'fogo' },
});
Object.assign(ICONES, {
  vento: [['..####..', '.#....#.', '......#.', '#######.', '........', '######..', '.....##.', '...###..'], { '#': '#6fd8a8' }],
  gelo: [['...#....', '.#.#.#..', '..###...', '###o###.', '..###...', '.#.#.#..', '...#....'], { '#': '#7fc8f8', o: '#fff' }],
  terra: [['...##...', '..#oo#..', '.#oo###.', '.#o####.', '########', '##.#####', '#######.'], { '#': '#a8703a', o: '#f0c890' }],
  veneno: [['..###...', '.#####..', '#..#..#.', '#..#..#.', '.##.##..', '..###...', '..#.#...'], { '#': '#9ada3a' }],
  cristal: [['...#....', '..#o#...', '..#o#.#.', '#.#o##o#', '##o###o#', '#o##o##.', '.######.'], { '#': '#d060d8', o: '#ffe0ff' }],
  magma: [['...yy...', '..#oy#..', '..#oo#..', '.##oy##.', '.#o##o#.', '##o##o##', '########'], { '#': '#7a2a2a', o: '#ff5a2a', y: '#ffd060' }],
  luz: [['...#....', '.#...#..', '..ooo...', '#.ooo.#.', '..ooo...', '.#...#..', '...#....'], { '#': '#ffc83a', o: '#fff0a0' }],
  lua: [['..###...', '.###..o.', '###.....', '###...o.', '###.....', '.###..#.', '..####..'], { '#': '#a8a0ff', o: '#fff' }],
  dragao: [['#.....#.', '##...##.', '.#####..', '#y###y#.', '#######.', '.#####..', '.#o#o#..', '..###...'], { '#': '#e0402a', y: '#ffe27a', o: '#5a1020' }],
  flora: [['.....##.', '##..#o#.', '#o#.##..', '.##.#...', '..#o....', '...#....', '..###...', '.#####..'], { '#': '#3fa83a', o: '#c4f08a' }],
  sonoro: [['...####.', '...#..#.', '...#..#.', '...#..#.', '.###.##.', '####.##.', '.##.....'], { '#': '#f06aa8' }],
  vulto: [['.######.', '########', '#oo##oo#', '#oo##oo#', '########', '########', '##.##.##', '#..#...#'], { '#': '#5a3f94', o: '#fff' }],
  aco: [['.....##.', '....#oo#', '...#oo#.', '#.#oo#..', '.#oo#...', '..##....', '.#.#....', '#...#...'], { '#': '#7a869c', o: '#e8eef8' }],
  cometa: [['...##...', '...##...', '###oo###', '.#oooo#.', '..#oo#..', '.##..##.', '.#....#.'], { '#': '#5a7aff', o: '#ffe88a' }],
  fenice: [['#..##..#', '##.oo.##', '#######.', '.#oooo#.', '..#oo#..', '...##...', '..#oo#..', '.#.##.#.'], { '#': '#f0602a', o: '#ffe27a' }],
});
const fam = el => TORRE.ELEMS[el]?.f || el, raridade = el => TORRE.RAROS[TORRE.ELEMS[el].r], deEl = el => ELEM[el].nome.toLowerCase();
// raio, água e fogo têm um poder para cada classe (classes.js). Os outros têm um poder só, que muda de alcance: quem luta de perto usa em volta de si.
const PODER_EL = {
  vento: ['Tornado', 'Um redemoinho anda para a frente e acerta tudo no caminho.'], gelo: ['Nevasca', 'Estacas de gelo congelam os inimigos por um instante.'], terra: ['Muralha de pedra', 'Pedras saltam do chão e você recebe bem menos dano por 2 segundos.'],
  veneno: ['Névoa tóxica', 'Uma nuvem fica no chão e envenena quem estiver dentro.'], cristal: ['Prisma', 'Cinco lascas atravessam os inimigos à frente.'], magma: ['Vulcão', 'Quatro erupções seguidas, que queimam.'],
  luz: ['Raio de sol', 'Um feixe cai do céu três vezes e cura você e os aliados perto.'], lua: ['Eclipse', 'Puxa os inimigos, explode e devolve vida a você.'], dragao: ['Sopro do dragão', 'Um jato de fogo enorme à sua frente.'],
  flora: ['Raízes', 'Raízes saem do chão e prendem os inimigos no lugar.'], sonoro: ['Onda sonora', 'Três ondas de som saem à sua frente e empurram os inimigos.'],
  vulto: ['Garras sombrias', 'Garras saem da própria sombra dos inimigos e batem cinco vezes.'], aco: ['Chuva de lâminas', 'Seis espadas caem do céu, uma atrás da outra.'],
  cometa: ['Cometa', 'Estrelas caem e, no fim, um cometa explode em cima dos inimigos.'], fenice: ['Voo da fênix', 'Uma fênix voa à sua frente, queima tudo no caminho e cura você e os aliados perto.'],
};
const poderDe = (cls, el) => PODER_EL[el] || PODER[cls][el], bonusEl = el => { const b = TORRE.ELEMS[el].b, t = Object.keys(b).map(k => nomeBonus[k](b[k]).toLowerCase()).join(', '); return t[0].toUpperCase() + t.slice(1); };

// ---------- efeitos que crescem do chão ou caem do céu
const pontas = [];
function ponta(x, z, cor, o = {}) { const a = o.alt || 1.2, g = o.feixe ? new THREE.CylinderGeometry(o.raio, o.raio, a, 12, 1, true) : new THREE.ConeGeometry(o.raio || .24, a, 4), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: o.op || .95, side: THREE.DoubleSide, depthWrite: !o.feixe })); m.position.set(x, 0, z); if (!o.feixe) { m.rotation.y = rnd(3); m.rotation.z = rnd(.25, -.25); } cena.add(m); pontas.push({ m, a, t: 0, v: o.vida || .7, feixe: o.feixe, op: o.op || .95 }); }
function estacas(x, z, r, cores, n) { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rnd(.4), d = r * (.35 + rnd(.6)); ponta(x + Math.sin(a) * d, z + Math.cos(a) * d, cores[i % cores.length], { alt: rnd(1.7, .8), raio: rnd(.32, .18) }); } }
function atualizarPontas(dt) { for (let i = pontas.length - 1; i >= 0; i--) { const p = pontas[i]; p.t += dt; const k = p.t / p.v; if (k >= 1) { sumir(p.m); pontas.splice(i, 1); continue; } if (p.feixe) { p.m.position.y = p.a / 2; p.m.material.opacity = p.op * (1 - k); p.m.scale.x = p.m.scale.z = 1 - k * .5; } else p.m.position.y = p.a * (Math.min(1, k * 7) - .5 - Math.max(0, k - .75) * 4); } }
const limparPontas = () => pontas.splice(0).forEach(p => sumir(p.m));

function poderElemento(d, E) {
  const el = S.el, perto = eu().perto, m = mirar(perto ? 4 : 9, .1, !perto), c = perto ? { x: P.x + P.fx, z: P.z + P.fz } : m ? { x: m.x, z: m.z } : { x: P.x + P.fx * 4, z: P.z + P.fz * 4 }, { x, z } = c, fx = P.fx, fz = P.fz, px = P.x, pz = P.z, cura = TORRE.CURA_EL[el], cores = [E.cor, E.claro];
  if (cura) curar(vidaMax() * cura[0] * poder());
  if (el === 'vento') for (let i = 0; i < 8; i++) depois(i * .13, () => { const k = .8 + i * (perto ? .5 : .95), a = px + fx * k, b = pz + fz * k; for (let h = 0; h < 4; h++) anel(a, b, .5 + h * .28, h % 2 ? E.cor : E.claro, .2, { y: .2 + h * .5, op: .6 }); part(a, .4, b, cores, 5, { vel: 4, vy: 5 }); area(a, b, 1.9, d * .5, { el, kb: 2.5, atordoa: .25, poder: 1 }); });
  if (el === 'gelo') { estacas(x, z, 2.7, ['#dff6ff', E.cor, '#ffffff'], 16); anel(x, z, 2.9, E.cor, .6, { cheio: 1, op: .4 }); part(x, .6, z, cores, 34, { vel: 6 }); area(x, z, 2.9, d * 1.9, { el, atordoa: 1.5, poder: 1, molha: 2 }); }
  if (el === 'terra') { P.dura = Math.max(P.dura || 0, 2); estacas(x, z, 2.6, [E.cor2, E.cor, '#8a6a48'], 14); anel(P.x, P.z, 1.1, E.cor, 2, { seg: P, op: .7 }); tremor = Math.max(tremor, .25); part(x, .3, z, [E.cor, E.cor2, '#fff'], 30, { vel: 6 }); area(x, z, 2.8, d * 1.8, { el, kb: 7, atordoa: .5, poder: 1, corte: perto }); }
  if (el === 'veneno') { anel(x, z, 2.8, E.cor, 3.4, { cheio: 1, op: .3 }); for (let i = 0; i < 8; i++) depois(.05 + i * .42, () => { part(x, .5, z, [E.cor, E.claro, E.cor2], 14, { vel: 1, vy: 1.4, g: -.5, area: 2, vida: 1, tam: .22 }); area(x, z, 2.8, d * .38, { el, veneno: 1, poder: 1 }); }); }
  if (el === 'cristal') { const a = Math.atan2(fx, fz); for (let i = -2; i <= 2; i++) tiro(px + fx * .4, pz + fz * .4, Math.sin(a + i * .15), Math.cos(a + i * .15), 15, { dono: 'p', dano: d * .45, cor: E.cor, cor2: '#fff', el, r: .5, vida: .62, flecha: 1, fura: 6, ja: new Set(), poder: 1 }); estacas(px, pz, 1.7, [E.cor, E.claro, E.cor2], 9); area(px, pz, 2.4, d * .7, { el, kb: 4, poder: 1 }); }
  if (el === 'magma') for (let i = 0; i < 4; i++) depois(i * .17, () => { const a = i ? x + Math.sin(i * 2.1) * 1.3 : x, b = i ? z + Math.cos(i * 2.1) * 1.3 : z; som('quebra'); tremor = Math.max(tremor, .15); anel(a, b, 2, E.cor, .4, { cheio: 1, op: .6 }); ponta(a, b, '#4a1c20', { alt: 1.1, raio: .7, vida: .6 }); part(a, .8, b, [E.cor, E.claro, '#fff3a0'], 26, { vel: 4, vy: 9 }); area(a, b, 2, d * .62, { el, kb: 3, poder: 1, queima: 1 }); });
  if (el === 'luz') { anel(P.x, P.z, 2, E.cor, .6, { cresce: .3 }); for (let i = 0; i < 3; i++) depois(.08 + i * .2, () => { som('cura'); ponta(x, z, '#fff6c0', { feixe: 1, alt: 9, raio: 1.7, vida: .3, op: .75 }); anel(x, z, 2.5, E.cor, .3, { cheio: 1, op: .6 }); part(x, .4, z, ['#fff', E.cor], 22, { vel: 5, vy: 5 }); area(x, z, 2.5, d * .95, { el, atordoa: .5, poder: 1 }); }); }
  if (el === 'lua') { ponta(x, z, '#1d1a4c', { feixe: 1, alt: .1, raio: 2.8, vida: 1, op: .9 }); anel(x, z, 3, E.cor, .75, { cresce: -.6 }); for (let i = 0; i < 4; i++) depois(i * .16, () => { part(x, .6, z, [E.cor, '#fff', E.cor2], 12, { vel: 2, vy: 2, area: 2.4, g: -2 }); for (const e of inimigos) { const k = dist(e, c); if (k < 4.5 && k > .5) { e.vx = (x - e.x) / k * 6; e.vz = (z - e.z) / k * 6; } } area(x, z, 3.2, d * .18, { el, atordoa: .4, poder: 1 }); }); depois(.7, () => { som('quebra'); tremor = Math.max(tremor, .3); anel(x, z, 3.2, '#fff', .35, { cheio: 1, op: .7 }); part(x, .8, z, [E.cor, '#fff', E.cor2], 50, { vel: 8 }); area(x, z, 3.2, d * 2.3, { el, kb: 5, poder: 1 }); }); }
  if (el === 'dragao') { const L = perto ? 4.2 : 6; P.atq = .5; for (let i = 0; i < 9; i++) depois(i * .07, () => { if (i % 3 === 0) som('fogo'); for (let k = 0; k < 9; k++) { const q = rnd(L, .7), l = rnd(.42, -.42) * q; part(P.x + P.fx * q + P.fz * l, .8, P.z + P.fz * q - P.fx * l, [E.cor, E.claro, '#ff3a2a', '#fff3a0'], 1, { vel: 1, vy: 1.6, g: -2, tam: .3, vida: .45 }); } area(P.x, P.z, L, d * .35, { arco: .7, el, kb: 1.5, poder: 1, queima: 1 }); }); }
  if (el === 'flora') { anel(x, z, 2.8, E.cor2, 1.5, { cheio: 1, op: .4 }); for (let i = 0; i < 3; i++) depois(.04 + i * .38, () => { som('quebra'); estacas(x, z, 2.6, [E.cor2, E.cor, '#7a5230'], 9); part(x, .5, z, [E.cor, E.claro, '#ff9ac4'], 18, { vel: 3, vy: 4, area: 1.6 }); area(x, z, 2.8, d * .64, { el, atordoa: .7, poder: 1 }); }); }
  if (el === 'sonoro') { const R = perto ? 4.2 : 7, a = Math.atan2(fx, fz); for (let i = 0; i < 3; i++) depois(i * .2, () => { som(i % 2 ? 'moeda' : 'nivel'); for (let k = 1; k < 5; k++) depois(k * .05, () => { const q = R * k / 4; anel(px, pz, q, k % 2 ? E.cor : E.claro, .22, { arco: 1.5, ang: a - PI / 2, op: .6, y: .1 + k * .05 }); part(px + fx * q, .9, pz + fz * q, cores, 5, { vel: 2, vy: 2, area: q * .35 }); }); area(px, pz, R, d * .66, { arco: .7, el, kb: 3, atordoa: .2, poder: 1 }); }); }
  if (el === 'vulto') { anel(x, z, 2.8, '#1a1030', 1.1, { cheio: 1, op: .6 }); for (let i = 0; i < 5; i++) depois(.08 + i * .15, () => { som('golpe'); const q = i * 2.4; for (let k = -1; k < 2; k++) ponta(x + Math.cos(q) * .9 + Math.sin(q) * k * .6, z + Math.sin(q) * .9 + Math.cos(q) * k * .6, k ? E.cor : E.claro, { alt: 2.5, raio: .26, vida: .4 }); part(x, .7, z, [E.cor, E.cor2, '#1a1030'], 12, { vel: 4, vy: 3, area: 1.3 }); area(x, z, 2.8, d * .5, { el, atordoa: .15, poder: 1 }); }); }
  if (el === 'aco') for (let i = 0; i < 6; i++) depois(i * .11, () => { const a = x + Math.sin(i * 2.4) * (i ? 1.5 : 0), b = z + Math.cos(i * 2.4) * (i ? 1.5 : 0); som('bloqueio'); lamina(a, b, E); anel(a, b, 1, E.cor, .3, { cheio: 1, op: .5 }); part(a, .3, b, [E.cor, '#fff', '#ffd060'], 10, { vel: 5, vy: 4 }); area(x, z, 2.8, d * .42, { el, kb: 1, poder: 1 }); });
  if (el === 'cometa') { anel(x, z, 2.9, E.cor, .9, { pisca: 0, op: .5 }); for (let i = 0; i < 4; i++) depois(i * .15, () => { const a = x + Math.sin(i * 1.9) * 1.6, b = z + Math.cos(i * 1.9) * 1.6; ponta(a, b, E.claro, { feixe: 1, alt: 7, raio: .22, vida: .3 }); part(a, .4, b, [E.claro, '#fff', E.cor], 12, { vel: 4, vy: 4 }); area(x, z, 2.8, d * .28, { el, poder: 1 }); }); depois(.75, () => { som('quebra'); tremor = Math.max(tremor, .35); ponta(x, z, E.cor, { feixe: 1, alt: 11, raio: 1.5, vida: .45, op: .8 }); ponta(x, z, '#fff', { feixe: 1, alt: 11, raio: .7, vida: .35 }); anel(x, z, 3.2, E.claro, .45, { cheio: 1, op: .7 }); part(x, .8, z, [E.claro, '#fff', E.cor, '#8af0ff'], 54, { vel: 8, vy: 7 }); area(x, z, 3.2, d * 2, { el, kb: 5, atordoa: .5, poder: 1 }); }); }
  if (el === 'fenice') for (let i = 0; i < 8; i++) depois(i * .07, () => { if (i % 3 === 0) som('fogo'); const k = .8 + i * (perto ? .6 : 1), a = px + fx * k, b = pz + fz * k, v = .7 + Math.sin(i * 1.1) * .25; for (let h = -5; h < 6; h++) { const q = Math.abs(h) * .34; part(a - fz * h * .34 - fx * q * .6, 1.1 + q * v, b + fx * h * .34 - fz * q * .6, h ? [E.cor, E.cor2, E.claro] : ['#fff', E.claro], 2, { vel: .5, vy: .6, g: -1.5, tam: h ? .22 : .32, vida: .4, area: .1 }); } area(a, b, 2, d * .54, { el, poder: 1, queima: 1 }); });
}
// a espada que cai do céu e some: é uma ponta virada para baixo
function lamina(x, z, E) { ponta(x, z, '#fff', { alt: 1.7, raio: .16, vida: .45 }); ponta(x + .12, z, E.cor2, { alt: 1.1, raio: .2, vida: .45 }); ponta(x, z, E.claro, { feixe: 1, alt: 5, raio: .1, vida: .2, op: .7 }); }

// ---------- a roleta. Cada fatia tem o tamanho da chance de verdade
const RODA = ['raio', 'veneno', 'agua', 'luz', 'sonoro', 'cristal', 'cometa', 'vento', 'vulto', 'fogo', 'lua', 'flora', 'magma', 'gelo', 'fenice', 'terra', 'aco', 'dragao'], pct = v => (v * 100).toFixed(1).replace('.', ',').replace(',0', '') + '%';
function montarGiro(cx, o) { // o: { cls, nome, ch: chances, sorteia() devolve o elemento, ja: elemento já sorteado, fim(el) }
  const N = 336, M = N / 2, ch = Object.fromEntries(o.ch), fat = []; let soma = 0; for (const el of RODA) { const a = ch[el] * PI * 2; fat.push({ el, a: soma, b: soma + a }); soma += a; }
  cx.innerHTML = `<div class="roda"><canvas width="${N}" height="${N}" aria-hidden="true"></canvas><i></i></div><div class="saiu" aria-live="polite"></div><div class="chances">${TORRE.RAROS.map((r, i) => `<div style="--r:${r.cor}"><b>${r.nome}</b><span>${pct(r.p)}</span><em>${RODA.filter(e => TORRE.ELEMS[e].r === i).map(e => `<img class="ico" src="${icone(e)}" alt="${ELEM[e].nome}" title="${ELEM[e].nome}: ${pct(ch[e])}">`).join('')}</em></div>`).join('')}</div><button class="b1 girar">Girar a roleta</button>`;
  const cv = cx.querySelector('canvas'), g = cv.getContext('2d'), bt = cx.querySelector('.girar'), res = cx.querySelector('.saiu'), ims = {}; let ang = 0, brilho = '', vivo = 0;
  const desenha = () => {
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, N, N); g.save(); g.translate(M, M); g.rotate(ang - PI / 2);
    for (const f of fat) { const E = ELEM[f.el], r = raridade(f.el), sai = brilho && brilho !== f.el; g.globalAlpha = sai ? .35 : 1; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, M - 6, f.a, f.b); g.fillStyle = r.cor; g.fill(); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, M - 20, f.a, f.b); g.fillStyle = E.cor2; g.fill(); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, M - 72, f.a, f.b); g.fillStyle = E.cor; g.fill(); g.globalAlpha = 1; g.strokeStyle = TINTA; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(f.a) * (M - 5), Math.sin(f.a) * (M - 5)); g.stroke(); }
    for (const f of fat) { const im = ims[f.el]; if (!im?.complete) continue; const a = (f.a + f.b) / 2, t = brilho === f.el ? 44 : Math.max(22, Math.min(36, (f.b - f.a) * (M - 46) * .8)); g.save(); g.rotate(a); g.translate(M - 46, 0); g.rotate(PI / 2); g.globalAlpha = brilho && brilho !== f.el ? .5 : 1; g.drawImage(im, -t / 2, -t / 2, t, t); g.restore(); }
    g.restore(); g.strokeStyle = TINTA; g.lineWidth = 6; g.beginPath(); g.arc(M, M, M - 4, 0, PI * 2); g.stroke(); g.beginPath(); g.arc(M, M, 26, 0, PI * 2); g.fillStyle = '#fff8e6'; g.fill(); g.stroke();
  };
  for (const el of RODA) { ims[el] = new Image(); ims[el].onload = () => { if (!vivo) desenha(); }; ims[el].src = icone(el); }
  const mostra = (el, festa) => {
    const E = ELEM[el], r = raridade(el), p = poderDe(o.cls, el), f = fam(el); brilho = el; desenha(); cx.classList.add('parou'); bt.remove(); cx.querySelector('.chances').remove(); cx.dataset.el = el;
    res.style.setProperty('--r', r.cor); res.style.setProperty('--e', E.cor); res.innerHTML = `<canvas width="26" height="34" aria-hidden="true"></canvas><div><small>${r.nome}</small><h3>${img(el, 'g')}${E.nome}</h3><p><b>${p[0]}.</b> ${p[1]}</p><p><b>Bônus.</b> ${bonusEl(el)}.</p>${f !== el ? `<p><b>Fraquezas.</b> Vale como ${deEl(f)} contra quem teme ${deEl(f)}.</p>` : ''}</div>`; res.querySelector('canvas').getContext('2d').drawImage(boneco(fantasia(o.cls, el), 'd', 0), 0, 0);
    if (festa) { som(TORRE.ELEMS[el].r ? 'nivel' : 'moeda'); if (TORRE.ELEMS[el].r === 2) { depois2(() => som('nivel'), 350); cx.classList.add('lenda'); } } o.fim(el);
  };
  const depois2 = (f, t) => setTimeout(() => cx.isConnected && f(), t);
  const alvoDe = el => { const f = fat.find(q => q.el === el), a = f.a + (f.b - f.a) * (.2 + Math.random() * .6); return -a; };
  if (o.ja) { ang = alvoDe(o.ja); mostra(o.ja); } else desenha();
  bt.onclick = () => {
    if (vivo) { vivo = 2; return; } const el = o.sorteia(), fimA = alvoDe(el) + PI * 2 * 7, t0 = performance.now(), dur = reduz ? 1 : 5200; vivo = 1; bt.textContent = 'Pular'; let ult = '';
    const passoG = t => { if (!cx.isConnected) return; const k = vivo === 2 ? 1 : Math.min(1, Math.max(0, (t - t0) / dur)); ang = fimA * (1 - (1 - k) ** 3.4); const a = ((-ang) % (PI * 2) + PI * 2) % (PI * 2), f = fat.find(q => a >= q.a && a < q.b) || fat[0]; if (f.el !== ult) { ult = f.el; if (k < 1) som('clique'); } desenha(); if (k < 1) requestAnimationFrame(passoG); else mostra(el, 1); }; requestAnimationFrame(passoG);
  };
}
// solo: guarda o que saiu, para sair e voltar não valer como nova chance, e evita repetir os últimos sorteados
const CHAVE_SORTE = 'coroa-sorte-v1', lerSorte = () => { try { return { ult: [], ...JSON.parse(localStorage.getItem(CHAVE_SORTE)) }; } catch { return { ult: [] }; } }, guardarSorte = s => { try { localStorage.setItem(CHAVE_SORTE, JSON.stringify(s)); } catch { } };
const chancesSolo = () => { const c = {}; lerSorte().ult.forEach((el, i) => c[el] = (c[el] || 0) + 6 - i); return TORRE.chancesEl(c); };
const sortearSolo = () => { const s = lerSorte(); s.vez = TORRE.sortearEl(chancesSolo(), Math.random); s.ult = [s.vez, ...s.ult].slice(0, 6); guardarSorte(s); return s.vez; };
