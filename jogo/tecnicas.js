// TÉCNICAS E AURAS: o que muda nos golpes de quem ganhou uma técnica, e o brilho em volta dos heróis. A lista está em provas.js.
for (const [n, l, p] of [
  ['tcontra', ['..wwww..', '.w....w.', 'w.r...ww', 'w.rr.www', 'w.rrr.w.', '..rrrr..', '..rrr...', '..rr....'], { w: '#dfe7f2', r: '#e8415a' }],
  ['tonda', ['....ww..', '..www.w.', '.ww...ww', 'ww.bb..w', 'ww.bb..w', '.ww...ww', '..www.w.', '....ww..'], { w: '#8fd3ff', b: '#fff6b8' }],
  ['teco', ['pp......', 'ppp..o..', '.ppp.oo.', '..pppooo', '..pppooo', '.ppp.oo.', 'ppp..o..', 'pp......'], { p: '#c06af0', o: '#e8b8ff' }],
  ['ttempo', ['#######.', '.w...w..', '.woooow.', '..wow...', '..w.w...', '.w.o.w..', '.wooow..', '#######.'], { '#': '#a8703a', w: '#dfe7f2', o: '#ffc83a' }],
  ['tdupla', ['..www...', '.waaw...', '.waawww.', '.waawaaw', '..wwwaaw', '...waaaw', '....waw.', '.....w..'], { w: '#dfe7f2', a: '#5b9be8' }],
  ['tdanca', ['.r....r.', 'rr....rr', '.r.rr.r.', '..rrrr..', '...rr...', '..rrrr..', '.rr..rr.', '.r....r.'], { r: '#ff7a3a' }],
  ['tfolego', ['.##.##..', '#oo###..', '#o#w##..', '##ww##..', '.wwww#..', '..ww#...', '..w#....', '...#....'], { '#': '#e8415a', o: '#ffc0c8', w: '#fff3a0' }],
  ['titulo', ['yyyyyyy.', 'y#####y.', 'y#yyy#y.', 'y#####y.', 'yyyyyyy.', '.r...r..', '.rr.rr..', '.r...r..'], { y: '#f4c542', '#': '#7a4d2c', r: '#e8415a' }],
  ['aura', ['...y....', '.y...y..', '...w....', 'y.www.y.', '...w....', '.y...y..', '...y....'], { y: '#b48cff', w: '#fff' }],
  ['cadeado', ['..www...', '.w...w..', '.w...w..', 'yyyyyyy.', 'yyykyyy.', 'yyykyyy.', 'yyyyyyy.'], { w: '#aab6cb', y: '#c98a4a', k: '#3b2320' }],
  ['pesadelo', ['.pppppp.', 'pppppppp', 'pkkppkkp', 'pkrppkrp', 'pppkkppp', '.pppppp.', '.p.pp.p.', '.p.pp.p.'], { p: '#8a4ad0', k: '#1d1626', r: '#ff4a6a' }],
]) ICONES[n] = [l, p];

const tec = k => !torre?.num && (S.uso.a === k || S.uso.b === k), fichaProva = () => ({ provas: S.provas, feitos: S.feitos, fim4: S.fim4, max: S.torre.max, pts: S.pvp?.pts || 0, ren: S.ren });
let lentoT = 0; const ritmoMundo = () => lentoT > 0 ? .28 : 1; // Tempo partido: o mundo anda devagar, o herói não
// a defesa pode ser usada? Com Defesa dupla, vale uma segunda vez antes de recarregar
function defesaPronta() { if (P.cdDef <= 0) { P.dup = 0; return true; } if (tec('dupla') && !P.dup && P.dash <= 0) { P.dup = 1; return true; } return false; }
// o golpe chegou bem na hora da defesa
function desvioCerto() {
  if (tempo - (P.tPerf ?? -9) < .6) return; P.tPerf = tempo; const c = tec('contra'), t = tec('tempo'); if (!c && !t) return;
  if (S.cls !== 'cavaleiro') flutua(P.x, 2.4, P.z, 'Na hora certa!', '#ffe27a', 19); if (c) { P.contra = 4; anel(P.x, P.z, 1.1, '#ff5a6a', .4, { cresce: .5, seg: P }); }
  if (t && !torre && tempo - (P.tLento ?? -99) > 7) { P.tLento = tempo; lentoT = 1.8; som('some'); anel(P.x, P.z, 5, '#ffe27a', .6, { cresce: .6, op: .6 }); }
}
const noDesvio = () => tempo - (P.tEsq ?? -9) < .45;
// muda o dano de cada golpe do herói; devolve o dano novo
function golpeTecnico(e, d, o) {
  if (P.contra > 0 || P.contraT === tempo) { if (P.contraT !== tempo) { P.contra = 0; P.contraT = tempo; flutua(e.x, 2.7, e.z, 'Contra-ataque!', '#ff8a9a', 21); tremor = Math.max(tremor, .22); som('quebra'); } d *= 2.4; o.atordoa = Math.max(o.atordoa || 0, 1.3); if (e === chefe) chefe.t = Math.max(chefe.t, .7); }
  if (tec('danca')) { d *= 1 + .04 * (P.danca || 0); if (tempo - (P.tDanca ?? -9) > .14 && (P.danca || 0) < 10) { P.danca = (P.danca || 0) + 1; if (P.danca === 5 || P.danca === 10) flutua(P.x, 2.5, P.z, P.danca === 10 ? 'Dança no máximo!' : 'Dança x5', '#ffb04a', 17); } P.tDanca = tempo; } return d;
}
const perdeDanca = () => { if (P.danca > 4) flutua(P.x, 2.6, P.z, 'A dança parou', '#c8c4d8', 14); P.danca = 0; };
function soltaOnda() {
  if (!tec('onda') || tempo - (P.tGolpe ?? -9) < 1) { P.tGolpe = tempo; return; } P.tGolpe = tempo; const E = ELEM[S.el]; som(E.som || S.el); tremor = Math.max(tremor, .12);
  tiro(P.x + P.fx * .7, P.z + P.fz * .7, P.fx, P.fz, 13, { dono: 'p', dano: ataque() * 1.5, cor: E.cor, cor2: E.claro, el: S.el, r: .95, vida: .62, tam: .75, fura: 12, ja: new Set(), poder: 1 });
}
function ecoDoPoder() {
  if (!tec('eco')) return; depois(.85, () => { const m = alvos().filter(e => e.hp > 0 && !protegido(e) && dist(e, P) < 9).sort((a, b) => dist(a, P) - dist(b, P))[0]; if (!m) return; const E = ELEM[S.el], { x, z } = m; anel(x, z, 2.4, E.cor, .45, { cheio: 1, op: .5 }); part(x, .6, z, [E.cor, E.claro, '#c79aff'], 34, { vel: 6 }); som(E.som || S.el); area(x, z, 2.4, ataque() * poder() * 1.1, { el: S.el, poder: 1, kb: 3, queima: fam(S.el) === 'fogo', molha: fam(S.el) === 'agua' ? 4 : 0 }); });
}
const seguraVida = () => { if (!tec('folego') || tempo - (P.tFol ?? -99) < 90) return false; P.tFol = tempo; P.hp = 1; P.inv = 1.8; avisaFolego(P); return true; };
function avisaFolego(q) { part(q.x, .8, q.z, ['#fff3a0', '#e8415a', '#fff'], 50, { vel: 5, vy: 4 }); anel(q.x, q.z, 2.2, '#fff3a0', .6, { cresce: .6 }); flutua(q.x, 2.5, q.z, 'Último fôlego!', '#fff3a0', 22); som('nivel'); }
Object.assign(NO_EVENTO, EVENTO_JEITO, { desviou(o) { if (o.j === torre.eu) desvioCerto(); }, folego(o) { avisaFolego(quem(o.j)); if (o.j === torre.eu) P.inv = 1.6; } });
{ const f = NO_EVENTO.ferido, a = NO_EVENTO.aparou; NO_EVENTO.ferido = o => { f(o); if (o.j === torre.eu) perdeDanca(); }; NO_EVENTO.aparou = o => { a(o); if (o.j === torre.eu) { if (S.cls === 'monge') palmada(); desvioCerto(); } }; }

// ---------- auras e o que se vê das técnicas prontas
const coroaAura = g => { const k = coroa3d(.62); k.position.set(0, 2.45, -.55); k.rotation.x = -.3; g.add(k); return k; };
function poeAura(g, v) { if (g.aura3) { g.remove(g.aura3); g.aura3 = null; } if (PROVAS.AURAS[v]?.coroa) g.aura3 = coroaAura(g); }
function passoTecnicas(dt) {
  lentoT = Math.max(0, lentoT - dt); if (P.contra > 0) { P.contra -= dt; if (Math.random() < .5) part(P.x, .9, P.z, ['#ff5a6a', '#ffd0d6'], 1, { vy: 2, g: 0, vel: .6, area: .5 }); } if (P.danca && tempo - P.tDanca > 5) P.danca = 0; if (modo === 'titulo' || modo === 'criar') return;
  if (tec('onda') && modo === 'jogo' && tempo - (P.tGolpe ?? -9) >= 1 && Math.random() < .22) part(P.x + P.fx * .5, 1.1, P.z + P.fz * .5, ELEM[S.el].claro, 1, { vy: 1, g: -1, vel: .3, tam: .12 });
  const solta = (q, v, k) => { const A = PROVAS.AURAS[v]; if (A && Math.random() < dt * k) { const a = rnd(6.28), r = rnd(.75, .45); part(q.x + Math.sin(a) * r, rnd(1.3, .1), q.z + Math.cos(a) * r * .7, A.cor, 1, { vy: .9, g: -.6, vel: .25, vida: .9, tam: .11 }); } };
  if (heroi?.visible) solta(P, S.uso.v, 11); let n = 0; for (const a of amigos.values()) if (a.vis && a.u?.[1] && Math.abs(a.z - P.z) < 14 && ++n < 9) solta(a, a.u[1], 6);
}
