// JEITO DE CADA CLASSE: o golpe básico e a defesa, um diferente para cada uma. Os números que valem no servidor estão em DEF, em regras.js.
// formas que o herói toma por instantes: P.corvo (druida), P.alma (necromante), P.voo (saltos). Posturas que esperam um golpe: P.guarda (domador), P.postura (samurai), P.palma (monge)
Object.assign(ICONES, {
  caveira: [['.wwwwww.', 'wwwwwwww', 'wkkwwkkw', 'wkgwwgkw', 'wwwkkwww', '.wwwwww.', '.wkwkww.', '..w.w...'], { w: '#efe9d6', k: '#2a1c48', g: '#7ae05a' }],
  notinha: [['...####.', '...####.', '...#..#.', '...#..#.', '.###.##.', '####.##.', '.##.....'], { '#': '#ffe27a' }],
  bomba: [['.....y..', '....o...', '..kkk...', '.kwkkk..', 'kwkkkkk.', 'kkkkkkk.', '.kkkkk..', '..kkk...'], { k: '#3a3448', w: '#aab2c4', o: '#c98a4a', y: '#ffe27a' }],
  flechat: [['.......w', '.w....w.', 'ww...w..', 'wwwww...', 'ww...w..', '.w....w.', '.......w'], { w: '#fff6e0' }],
  costas: [['....ww..', '...wwww.', '.p.wkkw.', 'pp..ww..', 'ppppwwww', 'pp..wwww', '.p..w..w'], { w: '#8a7ac0', k: '#1d1626', p: '#dfe7f2' }],
  loboi: [['g.....g.', 'gg...gg.', 'ggggggg.', 'gygggyg.', 'ggwwwgg.', '.gwkwg..', '..www...'], { g: '#9aa2b8', w: '#f0f2f8', k: '#1d1626', y: '#ffd83d' }],
  corvoi: [['......k.', 'k...kkk.', 'kk.kkkkk', 'kkkkkkyy', '.kkkkk..', '..kkk...', '..y.y...'], { k: '#4a4270', y: '#ffc83a' }],
  ondai: [['p..p..p.', '.p..p..p', '.p..p..p', '.p..p..p', '.p..p..p', '.p..p..p', 'p..p..p.'], { p: '#ffb0e0' }],
  quedai: [['....w...', '....w...', 'b...w..b', '.b..w.b.', '..wwwww.', '...www..', 'yy..w.yy'], { w: '#e8eef8', b: '#8fd3ff', y: '#ffc83a' }],
  barreirai: [['yyyyyyyy', 'ywwwwwwy', 'ywccccwy', 'ywccccwy', 'ywccccwy', 'ywwwwwwy', 'yyyyyyyy', 'y......y'], { y: '#e0963a', w: '#8d95a6', c: '#7fe8ff' }],
  fumacai: [['...ww...', '.wwwwg..', 'wwwwwwg.', 'wwgwwwwg', '.wwwwggg', '..g.wwg.', '.g....g.'], { w: '#e8e4f0', g: '#9a94ac' }],
  posturai: [['w.....w.', '.w...w..', '..w.w...', '...w....', '..w.w...', '.y...y..', 'k.....k.'], { w: '#f4f8ff', y: '#ffc83a', k: '#8a2430' }],
  almai: [['..www...', '.wwwww..', '.wkwkw..', '.wwwww..', '.wwwww..', '.wwwwww.', '..wwwww.', '....ww..'], { w: '#a8f0c0', k: '#1d3a2a' }],
  palmai: [['..w.w...', 'w.w.w.w.', 'w.w.w.w.', 'wwwwwww.', 'wwwwwww.', '.wwwww..', '.ooooo..', '.wwwww..'], { w: '#ffd8a8', o: '#e0963a' }],
});
{ const I = { arqueira: 'flechat', ladino: 'costas', domador: 'loboi', druida: 'corvoi', bardo: 'ondai', lanceira: 'quedai', inventora: 'barreirai', pirata: 'fumacai', samurai: 'posturai', necromante: 'almai', monge: 'palmai' }; for (const c in I) CLASSES[c].icoDef = I[c]; }

// o golpe básico também cresce com o poder elemental, só que bem menos. Na arena e no desafio da semana a força é a mesma para todos
const BATE = .18, batida = () => ataque() * (1 + BATE * Math.max(0, poder() - 1)), ocupado = () => P.dash > 0 || P.corvo > 0 || P.alma > 0 || !!P.voo;

// ---------- desenhos
const inclina = m => { m.rotation.x = -PI / 2; return m; }, figs = {}, figT = n => figs[n] || (figs[n] = tex(deTexto(ICONES[n][0], ICONES[n][1], true)));
// um risco no ar: começa no ponto e vai na direção. L: comprimento, w: largura
function risco(x, z, fx, fz, L, w, cor, vida = .16, o = {}) { const m = inclina(new THREE.Mesh(new THREE.CircleGeometry(1, 4), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false }))); m.scale.set(L / 2, w / 2, 1); m.rotation.z = Math.atan2(-fz, fx); m.position.set(x + fx * L / 2, o.y || .75, z + fz * L / 2); cena.add(m); efeitos.push({ m, v: vida, t: vida, op: .9 }); }
const arco = (x, z, fx, fz, al, largo, cor, vida = .18) => anel(x + fx * .2, z + fz * .2, al, cor, vida, { arco: largo, ang: Math.atan2(-fz, fx), y: .7 });
// o chicote: uma linha em onda, que estala na ponta
function chicote(x, z, fx, fz, L, cor) { let a = { x, z }; const n = 8, s = Math.random() < .5 ? 1 : -1; for (let i = 1; i <= n; i++) { const q = L * i / n, l = Math.sin(i / n * PI * 1.5) * .45 * s * (1 - i / n * .6), b = { x: x + fx * q - fz * l, z: z + fz * q + fx * l }, d = dist(a, b) || 1; risco(a.x, a.z, (b.x - a.x) / d, (b.z - a.z) / d, d * 1.35, .3 - i * .018, i > n - 2 ? '#fff' : cor, .13 + i * .014, { y: .85 }); a = b; } part(x + fx * L, .8, z + fz * L, ['#fff', cor], 9, { vel: 4 }); anel(x + fx * L, z + fz * L, .5, '#fff', .15, { y: .8 }); }
const fumaca = (x, z, n = 30) => { for (let i = 0; i < 3; i++) depois(i * .07, () => part(x, .6, z, ['#e8e4f0', '#b8b2c8', '#8a8498'], n / 2, { vel: 1.8, vy: 1.6, g: -.4, area: 1, vida: .8, tam: .24 })); };
const aoLado = s => ({ fx: P.fx * .8 - P.fz * .6 * s, fz: P.fz * .8 + P.fx * .6 * s });
// até onde dá para ir antes de uma parede
function ateParede(fx, fz, d) { let q = .6; while (q < d && em(P.x + fx * q, P.z + fz * q) !== 1) q += .2; return Math.min(q, d); }

// ---------- golpe de perto: cada classe desenha o seu, e o último da sequência faz algo a mais
const VISTO = {
  cavaleiro(g, al, fim, cor) { if (!fim) return arco(P.x, P.z, P.fx, P.fz, al, g.largo, cor); for (let k = -1; k < 2; k++) risco(P.x + P.fx * .9 - P.fz * k * .45, P.z + P.fz * .9 + P.fx * k * .45, P.fx, P.fz, 1, .6, k ? '#ffc83a' : '#fff6c0', .22); anel(P.x + P.fx * 1.2, P.z + P.fz * 1.2, .9, '#ffe27a', .2, { cresce: .5, y: .7 }); som('bloqueio'); },
  ladino(g, al, fim, cor) { for (const s of fim ? [1, -1] : [P.combo % 2 ? 1 : -1]) { const a = aoLado(s); risco(P.x + P.fx * .3 + P.fz * .5 * s, P.z + P.fz * .3 - P.fx * .5 * s, a.fx, a.fz, al * 1.05, .3, cor, .14); } },
  barbaro(g, al, fim, cor) { if (!fim) return arco(P.x, P.z, P.fx, P.fz, al, g.largo, cor, .24); anel(P.x, P.z, al, cor, .22, { y: .5 }); tremor = Math.max(tremor, .16); som('quebra'); for (let i = 1; i < 6; i++) depois(i * .035, () => { const x = P.x + P.fx * i * .85, z = P.z + P.fz * i * .85; ponta(x + rnd(.25, -.25), z + rnd(.25, -.25), i % 2 ? '#8a6a48' : '#b89a70', { alt: rnd(1.1, .6), raio: .3, vida: .5 }); part(x, .2, z, ['#d8c8a8', '#8a6a48'], 5, { vel: 3 }); }); },
  lanceira(g, al, fim, cor) { for (const k of fim ? [-1, 0, 1] : [0]) risco(P.x - P.fz * k * .34 + P.fx * .2, P.z + P.fx * k * .34 + P.fz * .2, P.fx, P.fz, al - Math.abs(k) * .5, .34, k ? cor : '#fff', .17); part(P.x + P.fx * al, .8, P.z + P.fz * al, ['#fff', cor], 4, { vel: 2 }); },
  pirata(g, al, fim, cor) { arco(P.x, P.z, P.fx, P.fz, al, fim ? 1.4 : g.largo, cor); if (fim) { part(P.x + P.fx * .9, .9, P.z + P.fz * .9, ['#fff3a0', '#ffb04a', '#c8c4d8'], 14, { vel: 4 }); risco(P.x + P.fx * .6, P.z + P.fz * .6, P.fx, P.fz, 1.8, .7, '#ffe27a', .12); som('tiro'); } },
  samurai(g, al, fim, cor) { const s = P.combo % 2 ? 1 : -1, a = aoLado(s); risco(P.x + P.fx * .1 + P.fz * .9 * s, P.z + P.fz * .1 - P.fx * .9 * s, a.fx, a.fz, al * 1.35, .42, '#fff', .22); risco(P.x + P.fx * .2 + P.fz * .9 * s, P.z + P.fz * .2 - P.fx * .9 * s, a.fx, a.fz, al * 1.35, .18, cor, .3); },
  monge(g, al, fim, cor) { const s = P.combo % 2 ? .35 : -.35, x = P.x + P.fx * (al - .5) - P.fz * (fim ? 0 : s), z = P.z + P.fz * (al - .5) + P.fx * (fim ? 0 : s); anel(x, z, fim ? .8 : .4, fim ? '#ffd08a' : '#fff6e0', fim ? .22 : .13, { cheio: 1, cresce: .5, y: .8 }); if (fim) { P.pulinho = .2; risco(P.x - P.fx * .9, P.z - P.fz * .9, P.fx, P.fz, 2.4, .5, cor, .2); part(x, .8, z, ['#ffd08a', '#fff'], 10, { vel: 5 }); } },
};
function golpear() {
  const g = GOLPES[S.cls], n = g.t.length; mirar(g.al.at(-1) + .4, -.2) || mirar(g.al[0], -1.1); P.combo = P.tCombo > 0 ? (P.combo + 1) % n : 0; const i = P.combo, fim = i === n - 1; P.atq = g.t[i] / ritmo(); P.tCombo = .4 + g.t[i];
  const fg = P.chamas > 0, al = g.al[i] + (fg ? .7 : 0) + bonus('alc'), roda = fim && g.volta, d = fg ? ataque() * (1.3 + .35 * (poder() - 1)) : batida(), o = { el: S.el, corte: 1, poder: fg, queima: fg };
  VISTO[S.cls](g, al, fim, corGolpe(fg ? '#ff8a3a' : fim ? ELEM[S.el].claro : '#ffffff')); const av = fim && g.avf || g.av; mover(P, P.fx * av, P.fz * av); som('golpe'); brasas(al);
  area(P.x, P.z, al, d * g.m[i], { ...o, arco: roda ? undefined : g.arco ?? -.1, kb: g.kb[i], atordoa: fim ? g.at : 0 });
  if (!fim) return; if (S.cls === 'barbaro') corteReto(P.x, P.z, P.fx, P.fz, 4.6, .8, d * .4, { ...o, kb: 4, atordoa: .3 });
  if (S.cls === 'samurai') tiro(P.x + P.fx * .8, P.z + P.fz * .8, P.fx, P.fz, 15, { dono: 'p', dano: d * .5, cor: corGolpe(ELEM[S.el].cor), cor2: '#fff', el: S.el, r: .75, vida: .4, lamina: 1, fura: 9, ja: new Set() });
}

// ---------- golpe de longe
const disparo = (t, v, o = {}, a = 0) => { P.atq = t / ritmo(); const E = ELEM[S.el], g = Math.atan2(P.fx, P.fz) + a; tiro(P.x + P.fx * .5, P.z + P.fz * .5, Math.sin(g), Math.cos(g), v, { dono: 'p', dano: batida(), cor: corGolpe(E.cor), cor2: E.claro, el: S.el, r: .45, vida: 8.4 / v, fura: bonus('fura'), ja: new Set(), ...o }); brasas(1); }, conta4 = () => P.combo = ((P.combo || 0) + 1) % 4;
// na arena quem persegue vira devagar, para dar tempo de desviar
const pertoDo = (c, r, fora) => alvos().filter(e => e.hp > 0 && e !== fora && !protegido(e) && dist(e, c) < r + (e.r || 0)).sort((a, b) => dist(a, c) - dist(b, c))[0];
const ATAQUE = {
  // o orbe estoura: quem está em volta do alvo também sente
  mago() { mirar(8, .55); disparo(.34, 11.5, { tam: .36, acerta(t, e) { const d = t.dano * .35; anel(t.x, t.z, 1.7, t.cor, .22, { cheio: 1, op: .45 }); part(t.x, .85, t.z, [t.cor, '#fff'], 10, { vel: 5 }); for (const q of alvos()) if (q !== e && q.hp > 0 && dist(q, t) < 1.7 + (q.r || .4)) ferir(q, d, { el: t.el, kb: 2 }); } }); som('magia'); },
  // flechas rápidas; a quarta sai tripla
  arqueira() { mirar(10, .55); const tri = !conta4(), o = { flecha: 1, cor2: '#fff6e0', r: .4, vida: .62 }; for (const a of tri ? [-.16, 0, .16] : [0]) disparo(tri ? .36 : .29, 17, { ...o, dano: batida() * (tri ? .62 : .82) }, a); som('flecha'); },
  // o chicote acerta todos na linha, e manda o lobo morder
  domador() { mirar(5.4, .2); P.atq = .42 / ritmo(); const L = 5 + bonus('fura') * .2, E = ELEM[S.el]; chicote(P.x + P.fx * .4, P.z + P.fz * .4, P.fx, P.fz, L - .4, corGolpe('#c98a4a')); corteReto(P.x, P.z, P.fx, P.fz, L, .55, batida() * 1.05, { el: S.el, kb: 3, corte: 1 }); part(P.x + P.fx * L, .8, P.z + P.fz * L, [E.cor, '#fff'], 5); brasas(1); som('estalo'); const l = lobo(); if (l) l.cd -= .12; },
  // espinhos correm pelo chão
  druida() { mirar(8, .55); const E = ELEM[S.el], c = [corGolpe('#5fb03a'), '#8fe04a', E.cor]; let u = 0; disparo(.35, 12, { some: 1, vida: .7, fura: bonus('fura') + 1, passa(t) { if ((u += 1) % 2) return; ponta(t.x + rnd(.18, -.18), t.z + rnd(.18, -.18), c[(u >> 1) % 3], { alt: rnd(1.15, .7), raio: .2, vida: .42 }); } }); som('quebra'); },
  // a nota pula para quem estiver perto
  bardo() { mirar(7.5, .55); const forte = !conta4(); disparo(.35, 10.5, { fig: 'notinha', tam: forte ? .95 : .7, dano: batida() * (forte ? 1.15 : 1), pula: 2 + bonus('fura'), fura: 0, acerta(t, e) { t.ja.add(e); if (t.pula-- <= 0) return; const q = alvos().filter(q => q.hp > 0 && !t.ja.has(q) && !protegido(q) && dist(q, t) < 4.5 + (q.r || 0)).sort((a, b) => dist(a, t) - dist(b, t))[0]; if (!q) return; const d = dist(q, t) || 1; t.dx = (q.x - t.x) / d; t.dz = (q.z - t.z) / d; t.segue = q; t.vida = .55; t.dano *= .7; som('nota'); return true; } }); anel(P.x, P.z, .8, ELEM[S.el].claro, .2, { cresce: .3 }); som('nota'); },
  // arma rápida; o quarto tiro é uma bomba
  inventora() { mirar(8.5, .55); const d = batida(), el = S.el; if (conta4()) { disparo(.28, 15, { tam: .18, cor2: '#fff', vida: .58, dano: d * .8 }); part(P.x + P.fx * .7, .9, P.z + P.fz * .7, ['#ffe27a', '#fff'], 3, { vel: 2 }); return som('flecha'); } disparo(.44, 11, { dano: d * .5, fig: 'bomba', tam: .8, fura: 0, aoFim: t => { som('quebra'); bum(t.x, t.z, 1.8, d * 1, { el, kb: 5, poder: 0 }); } }); som('golpe'); },
  pirata() { mirar(8.2, .3); disparo(.48, 19, { dano: batida() * 1.15, tam: .18, cor2: '#fff', vida: .45 }); part(P.x + P.fx * .8, .9, P.z + P.fz * .8, ['#fff3a0', '#c8c4d8', '#fff'], 12, { vel: 3 }); som('tiro'); },
  // a luz cai em cima do inimigo
  sacerdote() {
    const T = torre?.duelo && (!mira || mira.auto) ? torre.chefe : null, m = T ? null : mirar(8, .2, 1), E = ELEM[S.el]; let x, z; if (T && dist(T, P) < 9) { x = T.x + (torre.vx || 0) * .25; z = T.z + (torre.vz || 0) * .25; } else if (m) { x = m.x; z = m.z; } else { x = P.x + P.fx * 5; z = P.z + P.fz * 5; }
    const d = Math.hypot(x - P.x, z - P.z) || 1, fx = (x - P.x) / d, fz = (z - P.z) / d, q = ateParede(fx, fz, d), dano = batida() * 1.04, el = S.el; if (d > .3) { P.fx = fx; P.fz = fz; } x = P.x + fx * q; z = P.z + fz * q; P.atq = .36 / ritmo(); anel(x, z, 1.15, E.claro, .22, { y: .1, op: .6 }); som('magia'); brasas(1);
    depois(.16, () => { ponta(x, z, '#fff6c0', { feixe: 1, alt: 8, raio: .55, vida: .26, op: .85 }); anel(x, z, 1.15, corGolpe(E.cor), .22, { cheio: 1, op: .55 }); part(x, .4, z, ['#fff', E.cor], 9, { vel: 3, vy: 4 }); area(x, z, 1.15, dano, { el, kb: 2 }); for (const o of objs) if (!fantasma && o.racha && !o.off && Math.hypot(o.x - x, o.z - z) < 1.8) o.reage({ corte: 1 }); });
  },
  // a caveira persegue o alvo
  necromante() { const m = mirar(8.5, .1), al = m && m.hp > 0 ? m : pertoDo({ x: P.x + P.fx * 4, z: P.z + P.fz * 4 }, 3.5); disparo(.37, 9.5, { fig: 'caveira', tam: .85, cor: corGolpe(ELEM[S.el].cor), vida: 1.1, segue: al, gira: torre?.duelo ? 2.2 : 8 }); som('magia'); },
};
const longeCls = () => ATAQUE[S.cls]();

// ---------- defesas
const avisaDef = () => { if (torre) torreAcao('def'); }, usaDef = cd => { avisaDef(); P.cdDef = cd; }, intocavel = s => P.inv = Math.max(P.inv, s);
// salto de verdade: o herói sobe, atravessa e cai. fx, fz: para onde; fim: o que acontece ao pousar
function saltar(fx, fz, k, agua, d, alt, fim) { const q = ateOnde(fx, fz, k, agua); P.voo = { t: 0, d, alt, x0: P.x, z0: P.z, x1: P.x + fx * q, z1: P.z + fz * q, fim }; part(P.x, .2, P.z, ['#d8c8a8', '#fff'], 10, { vel: 3 }); intocavel(d + .08); }
Object.assign(DEFESA, {
  // pula para trás e solta três flechas para a frente
  arqueira() { usaDef(1.05); const fx = P.fx, fz = P.fz, a = Math.atan2(fx, fz), E = ELEM[S.el]; for (const q of [-.2, 0, .2]) tiro(P.x + fx * .5, P.z + fz * .5, Math.sin(a + q), Math.cos(a + q), 17, { dono: 'p', dano: batida() * .4, cor: corGolpe(E.cor), cor2: '#fff6e0', el: S.el, r: .4, vida: .5, flecha: 1, ja: new Set() }); saltar(-fx, -fz, 4, true, .3, 1, () => { }); som('flecha'); },
  // o lobo entra na frente e segura o próximo golpe
  domador() { usaDef(1.6); P.guarda = TORRE.DEF.domador.guarda; const l = lobo(); if (l) { part(l.x, .6, l.z, ['#cfd4e0', '#fff'], 8); l.x = P.x + P.fx * .85; l.z = P.z + P.fz * .85; part(l.x, .6, l.z, ['#cfd4e0', '#fff'], 10); } anel(P.x, P.z, 1.2, '#cfd4e0', P.guarda, { seg: P, op: .5 }); som('grito'); },
  // vira corvo e voa por onde quiser, até por cima da água
  druida() { usaDef(2); P.corvo = TORRE.DEF.druida.inv; intocavel(P.corvo); P.chao = { x: P.x, z: P.z }; part(P.x, 1, P.z, ['#4a4270', '#8fe04a', '#fff'], 22, { vel: 4 }); som('some'); },
  // um acorde que empurra todos e apaga os tiros em volta
  bardo() { usaDef(1.15); intocavel(.45); const r = TORRE.DEF.bardo.sopro, E = ELEM[S.el]; for (let i = 0; i < 3; i++) depois(i * .07, () => anel(P.x, P.z, r * (i + 1) / 3, i % 2 ? '#ffb0e0' : E.claro, .3, { cresce: .25, y: .2 + i * .25 })); part(P.x, 1, P.z, ['#ffb0e0', '#fff3a0', E.cor], 22, { vel: 7 }); for (const t of tiros) if (t.dono === 'e' && dist(t, P) < r) { t.vida = 0; part(t.x, .85, t.z, ['#ffb0e0', '#fff'], 6); } area(P.x, P.z, r, batida() * .3, { el: S.el, kb: 13, atordoa: .5 }); som('nota'); som('grito'); },
  // salta alto e cai batendo
  lanceira() { usaDef(1.15); saltar(P.fx, P.fz, 4.3, true, .46, 2.4, () => { const E = ELEM[S.el]; anel(P.x, P.z, 2, E.claro, .3, { cheio: 1, op: .5 }); estacas(P.x, P.z, 1.7, ['#dfe7f2', E.cor], 6); part(P.x, .3, P.z, ['#fff', E.cor, '#d8c8a8'], 22, { vel: 6 }); tremor = Math.max(tremor, .2); area(P.x, P.z, 2, batida() * .7, { el: S.el, kb: 6, atordoa: .35, corte: 1 }); som('quebra'); }); som('golpe'); },
  // ergue uma barreira que segura tiros, com uma torreta atrás
  inventora() { usaDef(1.4); intocavel(.4); const q = TORRE.BARRA.longe, a = poeAj('barreira', P.x + P.fx * q, P.z + P.fz * q); a.fx = P.fx; a.fz = P.fz; poeAj('torreta', P.x - P.fz * .8, P.z + P.fx * .8); part(a.x, .5, a.z, ['#e0963a', '#fff', '#c8c4d8'], 18, { vel: 3, vy: 3 }); som('bloqueio'); },
  // por um instante, nada acerta
  sacerdote() { usaDef(1.5); intocavel(.55); anel(P.x, P.z, 1.2, '#fff3a0', .55, { seg: P, y: .5 }); anel(P.x, P.z, 1.2, '#ffffff', .55, { seg: P, y: 1.3 }); part(P.x, 1, P.z, ['#fff3a0', '#fff'], 18, { vel: 2, vy: 2 }); som('cura'); },
  // some na fumaça: os inimigos atacam o lugar onde o pirata estava
  pirata() { usaDef(2.1); intocavel(.45); P.fumaca = TORRE.DEF.pirata.some; P.cego = { x: P.x, z: P.z }; fumaca(P.x, P.z); som('some'); },
  // espera parado: o próximo golpe volta para quem bateu
  samurai() { usaDef(1.3); P.postura = TORRE.DEF.samurai.postura; P.atq = 0; anel(P.x, P.z, 1.3, '#ffffff', P.postura, { seg: P, op: .7 }); risco(P.x - P.fx * .2, P.z - P.fz * .2, P.fx, P.fz, 1.4, .18, '#fff', .3); part(P.x, 1, P.z, ['#fff', ELEM[S.el].cor], 8, { vel: 1 }); som('bloqueio'); },
  // vira alma, atravessa os inimigos e machuca quem tocar. Um esqueleto fica no lugar
  necromante() { usaDef(2); P.alma = TORRE.DEF.necromante.inv; P.almaJa = new Set(); intocavel(P.alma); poeAj('esqueleto', P.x, P.z); part(P.x, 1, P.z, ['#a8f0c0', '#7ae05a', '#3a2a58'], 22, { vel: 3, vy: 3 }); som('some'); },
  // desvia o golpe com a mão. No tempo certo, a defesa volta na hora
  monge() { usaDef(.8); P.palma = .45; risco(P.x + P.fx * .5 - P.fz * .5, P.z + P.fz * .5 + P.fx * .5, P.fz, -P.fx, 1, .5, '#ffd08a', .3, { y: 1 }); anel(P.x, P.z, .9, '#ffd08a', P.palma, { seg: P, y: .6, op: .6 }); som('golpe'); },
  // some e surge nas costas do inimigo mais perto: por um instante os golpes nele valem mais
  ladino() { const m = mirar(5.2, -1.1), v = m && costas(m); avisaDef(); const c = ['#4a3f6e', '#1d1626', ELEM[S.el].cor]; if (v) { deslocar(v.fx, v.fz, v.k, c); P.fx = -v.fx; P.fz = -v.fz; P.alvoC = m; P.tCostas = tempo + 2; } else deslocar(P.fx, P.fz, ateOnde(P.fx, P.fz, 3.6, false), c); intocavel(.4); P.cdDef = 1.1; som('some'); },
});
// o golpe caiu em cima de quem estava esperando por ele. Devolve o que aconteceu, ou nada
function seguraGolpe(de) {
  if (P.palma > 0) { P.cdDef = 0; P.inv = .5; if (de && de.atordoa !== undefined) de.atordoa = 1.5; P.en = Math.min(enMax(), P.en + 20); P.esp = Math.min(100, P.esp + 15); flutua(P.x, 2.3, P.z, 'Perfeito!', '#ffe27a', 20); som('bloqueio'); congelar = .07; palmada(); desvioCerto(); return 'aparou'; }
  if (P.postura > 0) { P.inv = .55; revida(); return 'contra'; } if (P.guarda > 0) { P.inv = .55; loboSegura(); return 'guarda'; }
}
function palmada() { P.palma = 0; P.cdDef = 0; P.fluxo = Math.min(10, (P.fluxo || 0) + 3); P.tFluxo = tempo; part(P.x + P.fx * .6, .9, P.z + P.fz * .6, ['#ffd08a', '#fff'], 14, { vel: 5 }); }
function revida() { P.postura = 0; P.atq = .3; const E = ELEM[S.el]; flutua(P.x, 2.5, P.z, 'Contra-golpe!', '#ffffff', 20); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .6; risco(P.x - Math.sin(a) * 1.5, P.z - Math.cos(a) * 1.5, Math.sin(a), Math.cos(a), 3.2, .3, i % 2 ? E.cor : '#fff', .24); } anel(P.x, P.z, 3, '#fff', .25, { cresce: .2 }); tremor = Math.max(tremor, .22); som('quebra'); const c = P.contra; P.contra = 0; area(P.x, P.z, 3, batida() * 2.2, { el: S.el, kb: 7, atordoa: 1, corte: 1 }); P.contra = c; /* a técnica do contra-ataque fica para o golpe seguinte */ }
function loboSegura() { P.guarda = 0; flutua(P.x, 2.4, P.z, 'O lobo segurou!', '#cfd4e0', 18); som('bloqueio'); const l = lobo(); if (!l) return; part(l.x, .7, l.z, ['#cfd4e0', '#fff'], 14, { vel: 4 }); const e = pertoDo(l, 3); if (e) mordida(l, e, 1.1, { atordoa: .9, kb: 4 }); }
const EVENTO_JEITO = {
  contra(o) { if (o.j === torre.eu) return revida(); const q = quem(o.j); anel(q.x, q.z, 3, '#fff', .25, { cresce: .2 }); part(q.x, 1, q.z, ['#fff'], 14, { vel: 5 }); },
  guardou(o) { if (o.j === torre.eu) return loboSegura(); const q = quem(o.j); part(q.x + q.fx * .8, .7, q.z + q.fz * .8, ['#cfd4e0', '#fff'], 12, { vel: 4 }); },
};

// ---------- a cada instante: voo, corvo e alma. Devolve se o herói está fora do chão ou fora do controle
function passoForma(dt) {
  for (const k of ['corvo', 'alma', 'guarda', 'postura', 'palma', 'fumaca', 'pulinho']) { const a = P[k] || 0; P[k] = Math.max(0, a - dt); if (k === 'corvo' && a > 0 && !P.corvo) pousar(); if (k === 'alma' && a > 0 && !P.alma) part(P.x, 1, P.z, ['#a8f0c0', '#fff'], 16, { vel: 3 }); }
  if (P.alma > 0) { if (Math.random() < dt * 30) part(P.x, .9, P.z, ['#a8f0c0', '#7ae05a'], 1, { vel: .5, vy: 1.4, g: -.6, area: .3 }); for (const e of alvos()) if (e.hp > 0 && !P.almaJa.has(e) && !protegido(e) && dist(e, P) < .9 + (e.r || .4)) { P.almaJa.add(e); ferir(e, batida() * .6, { el: S.el, kb: 1, atordoa: .4 }); } }
  if (P.fumaca > 0 && Math.random() < dt * 9) part(P.x, .6, P.z, ['#e8e4f0', '#b8b2c8'], 1, { vel: .6, vy: 1, g: -.3, area: .4, tam: .26 });
  P.alt = P.corvo > 0 ? .9 + Math.sin(tempo * 9) * .12 : P.pulinho > 0 ? Math.sin(P.pulinho / .2 * PI) * .7 : 0; if (!P.voo) return false;
  const v = P.voo; v.t += dt; const k = Math.min(1, v.t / v.d); P.x = v.x0 + (v.x1 - v.x0) * k; P.z = v.z0 + (v.z1 - v.z0) * k; P.alt = Math.sin(k * PI) * v.alt; if (k >= 1) { P.voo = null; P.alt = 0; v.fim(); } return true;
}
function voar(dx, dz) { if (!bate(P.x + dx, P.z, .28, true)) P.x += dx; if (!bate(P.x, P.z + dz, .28, true)) P.z += dz; if (!bate(P.x, P.z, .28)) P.chao = { x: P.x, z: P.z }; }
// o corvo não pousa na água: procura terra por perto, ou volta à última que viu
function pousar() { part(P.x, 1, P.z, ['#4a4270', '#8fe04a', '#fff'], 18, { vel: 4 }); if (!bate(P.x, P.z, .28)) return; for (let r = .4; r < 2.1; r += .4) for (let i = 0; i < 12; i++) { const x = P.x + Math.sin(i * .524) * r, z = P.z + Math.cos(i * .524) * r; if (!bate(x, z, .28)) { P.x = x; P.z = z; return; } } if (P.chao) { P.x = P.chao.x; P.z = P.chao.z; } }
const limpaForma = () => { P.corvo = P.alma = P.guarda = P.postura = P.palma = P.fumaca = P.pulinho = P.alt = 0; P.voo = P.cego = P.alvoC = null; };
// onde os inimigos pensam que o herói está
const ondeVeem = () => P.fumaca > 0 && P.cego ? P.cego : P;
// está atrás do inimigo? Vale quem acabou de surgir ali, e quem bate num chefe virado para outro lado
function pelasCostas(e) { if (P.alvoC === e && tempo < (P.tCostas || 0)) return true; if (!torre || e !== torre.chefe) return false; const a = torre.duelo && quem(torre.rival.id), fx = torre.duelo ? a.fx : torre.foto.b[2], fz = torre.duelo ? a.fz : torre.foto.b[3], d = dist(e, P) || 1; return ((P.x - e.x) * fx + (P.z - e.z) * fz) / d < -.3; }
// o que a classe acrescenta ao acertar: a facada pelas costas e o golpe de quem sai da fumaça
function golpeDoJeito(e, d, o) {
  if (o.aj || o.dot) return d; if (S.cls === 'ladino' && !o.poder && pelasCostas(e)) { d *= 1.35; if (tempo - (P.avC || -9) > 1.2) { P.avC = tempo; flutua(e.x, 2.5, e.z, 'Pelas costas!', '#c8b0ff', 17); } }
  if (P.fumaca > 0) { P.fumaca = 0; d *= 1.5; flutua(e.x, 2.5, e.z, 'Emboscada!', '#e8e4f0', 18); fumaca(P.x, P.z, 12); } return d;
}
// barreira no caminho de um tiro inimigo (no mundo aberto; na torre quem decide são as regras)
const barrado = t => ajud.some(a => a.tipo === 'barreira' && Math.abs((t.x - a.x) * a.fx + (t.z - a.z) * a.fz) < .35 && Math.abs((t.x - a.x) * a.fz - (t.z - a.z) * a.fx) < TORRE.BARRA.meio);
// o golpe básico do rival na arena, desenhado do jeito da classe dele
function golpeVisto(cls, x, z, fx, fz, E, a) {
  const C = CLASSES[cls]; if (cls === 'domador') { chicote(x + fx * .4, z + fz * .4, fx, fz, 4.6, '#c98a4a'); return som('estalo'); }
  if (C.perto && a === 'atq') { if (cls === 'lanceira') risco(x, z, fx, fz, 3, .34, '#fff', .2); else if (cls === 'monge') anel(x + fx * 1.2, z + fz * 1.2, .6, '#fff6e0', .18, { cheio: 1, y: .8 }); else if (cls === 'ladino' || cls === 'samurai') { for (const s of cls === 'ladino' ? [1, -1] : [1]) risco(x + fz * .7 * s, z - fx * .7 * s, fx * .8 - fz * .6 * s, fz * .8 + fx * .6 * s, cls === 'ladino' ? 1.8 : 2.8, .36, '#fff', .2); } else arco(x, z, fx, fz, 2, 2.2, E.claro, .2); return som('golpe'); }
  const o = { dono: 'x', cor: E.cor, cor2: E.claro, r: 0, vida: .75 }, vt = C.vt || 11.5, sai = q => tiro(x + fx * .5, z + fz * .5, fx, fz, vt, { ...o, ...q });
  if (cls === 'sacerdote') { const d = Math.min(8, Math.max(1, dist(P, { x, z }))), q = { x: x + fx * d, z: z + fz * d }; anel(q.x, q.z, 1.15, E.claro, .2, { y: .1 }); depois(.14, () => { ponta(q.x, q.z, '#fff6c0', { feixe: 1, alt: 8, raio: .55, vida: .26, op: .85 }); }); return som('magia'); }
  if (cls === 'druida') { let u = 0; sai({ some: 1, passa: t => { if (++u % 2) return; ponta(t.x, t.z, u % 4 ? '#5fb03a' : E.cor, { alt: 1, raio: .2, vida: .4 }); } }); return som('quebra'); }
  if (cls === 'bardo') { sai({ fig: 'notinha', tam: .7 }); return som('nota'); } if (cls === 'necromante') { sai({ fig: 'caveira', tam: .85, segue: P, gira: 2.2 }); return som('magia'); }
  sai(cls === 'arqueira' ? { flecha: 1, cor2: '#fff6e0', vida: .65 } : cls === 'mago' ? { tam: .36 } : { tam: .2, cor2: '#fff' }); som(cls === 'arqueira' ? 'flecha' : cls === 'pirata' ? 'tiro' : cls === 'inventora' ? 'golpe' : 'magia');
}
// a defesa do rival, para dar para ler o que ele fez
function defesaVista(cls, a, x, z, fx, fz, E) {
  const q = a || { x, z }, D = TORRE.DEF[cls] || {}; if (cls === 'barbaro') { som('grito'); return anel(x, z, 2.4, E.claro, .35, { cresce: .5 }); } if (D.postura || D.guarda || D.palma) { anel(x, z, 1.3, D.palma ? '#ffd08a' : D.guarda ? '#cfd4e0' : '#ffffff', D.postura || D.guarda || D.palma, { seg: q, op: .8 }); return som('bloqueio'); }
  if (D.some) { fumaca(x, z); return som('some'); } if (D.sopro) { for (let i = 1; i < 4; i++) anel(x, z, D.sopro * i / 3, i % 2 ? '#ffb0e0' : E.claro, .3, { cresce: .25 }); return som('nota'); } part(x, .8, z, ['#fff', E.claro], 16, { vel: 4 }); som(D.barr ? 'bloqueio' : 'some');
}
