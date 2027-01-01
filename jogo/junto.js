// JOGAR JUNTO (online): os poderes dos outros aparecem como são de verdade, e os monstros comuns são os mesmos para todo mundo.

// ---------- os poderes dos outros
// O mesmo código que desenha o meu poder desenha o deles: por um instante o herói vira o outro jogador (posição, classe, elemento, roupa), e nada do que acontece ali machuca, cura ou abre coisa nenhuma.
// fantasma (em jogo.js) diz de quem é o desenho. O que fica marcado para depois (ações, efeitos, tiros) leva o nome do dono e volta a ser dele na hora
function comoOutro(F, f, onde = F.a) {
  if (fantasma === F) return f(); const de = fantasma, S0 = S, m0 = mira, t0 = tremor, c0 = congelar, a = F.a, p = { ...P }; F.S ||= Object.assign(Object.create(S0), { cls: a.cls, el: a.el, ap: a.ap || null, ren: a.ren | 0, luxo: { tem: [], usa: a.l || [] } });
  try { fantasma = F; S = F.S; mira = null; for (const k in P) P[k] = typeof P[k] === 'number' ? 0 : null; Object.assign(P, { x: onde.x, z: onde.z, fx: a.fx, fz: a.fz, hp: 1, en: 100 }); return f(); }
  finally { for (const k in P) if (!(k in p)) delete P[k]; Object.assign(P, p); S = S0; mira = m0; tremor = t0; congelar = c0; fantasma = de; }
}
for (const l of [agenda, efeitos, tiros]) l.push = function (e) { if (fantasma) { e.fant = fantasma; if (e.seg === P) e.seg = fantasma.a; } return Array.prototype.push.call(this, e); };
const daVezDe = (e, f) => e.fant ? comoOutro(e.fant, f) : f();
// onde o outro mirou: o monstro que estava ali, ou o lugar
function miraFantasma() { const F = fantasma, m = F.m; P.fx = F.fx; P.fz = F.fz; if (!m) return null; return m.h && alvos().filter(e => e.hp > 0 && dist(e, m) < 2 + (e.r || 0)).sort((a, b) => dist(a, m) - dist(b, m))[0] || { x: m.x, z: m.z }; }
const loboDele = () => { const q = fantasma.a.ajs?.find(q => q.A.n === 1); return q && { x: q.x, z: q.z }; };
let tSomF = 0; const ouveFantasma = () => { if (fantasma.d > 11 || Math.abs(tempo - tSomF) < .09) return false; tSomF = tempo; return true; };
const COMO = {
  atq(F) { P.combo = F.c; P.tCombo = F.f & 1; P.chamas = F.f & 2; P.urso = F.f & 4; if (P.urso) patada(); else if (GOLPES[S.cls] && (F.f & 8 || !ATAQUE[S.cls])) golpear(); else longeCls(); },
  pod(F) {
    const E = ELEM[S.el], a = F.a; soltaPoder(); // o que nesses poderes dura por estado do herói ganha o seu desenho aqui
    if (P.dash > 0) { risco(P.x, P.z, P.fx, P.fz, 4.5, .5, E.cor, .3); part(P.x, .8, P.z, [E.cor, E.claro, '#fff'], 24, { vel: 5 }); }
    if (P.chamas > 0) for (let i = 0; i < 28; i++) depois(i * .25, () => part(P.x + P.fx * .6, .9, P.z + P.fz * .6, ['#ff6a2b', '#ffd08a'], 2, { vy: 2, g: 0, vel: .4 }));
    if (P.chuva > 0) { const { x, z } = a; for (let i = 0; i < 60; i++) depois(i * .1, () => part(x + rnd(3.6, -3.6), 4.5, z + rnd(3.6, -3.6), ['#8fd3ff', '#c4ecff'], 4, { vy: -9, g: 6, vel: .1, vida: .5, tam: .09, area: 2 })); }
  },
  esp() { const E = ELEM[S.el]; som('quebra'); soltaEspecial(E); if (P.giro > 0) for (let i = 0; i < 5; i++) depois(i * .16, () => { som('golpe'); anel(P.x, P.z, 2.7, E.cor, .2, { seg: P, y: .6 }); }); },
  def(F) { defesaVista(S.cls, F.a, P.x, P.z, P.fx, P.fz, ELEM[S.el]); },
};
// chegou o aviso de que alguém usou um golpe. Com muita gente junta, só os mais perto são desenhados
function verPoder(o) {
  const a = amigos.get(o.i); if (!a || !a.vis || !COMO[o.k] || modo !== 'jogo' || pesa || torre?.duelo || dist(P, o) > 24) return; const d = dist(P, o); if (o.k === 'atq' || o.k === 'def') { let n = 0; for (const q of amigos.values()) if (q !== a && q.vis && dist(P, q) < d) n++; if (n > 5) return; }
  a.fx = o.fx; a.fz = o.fz; const F = { a, d, fx: o.fx, fz: o.fz, m: o.m ? { x: o.m[0], z: o.m[1], h: o.m[2] } : null, c: o.c | 0, f: o.f | 0 }; comoOutro(F, () => COMO[o.k](F), o);
}
// o meu aviso: guarda o golpe agora, e manda no quadro seguinte, já com a mira que ele usou
function anuncia(k) {
  if (!rede || fantasma || pesa || torre?.duelo || torre?.semana) return; mandaRecado(); let ha = 0; for (const a of amigos.values()) if (a.vis && dist(a, P) < 30) { ha = 1; break; } if (!ha) return;
  recado = { k, x: P.x, z: P.z, fx: P.fx, fz: P.fz, c: P.combo | 0, f: (P.tCombo > 0 ? 1 : 0) | (P.chamas > 0 ? 2 : 0) | (P.urso > 0 ? 4 : 0) | (k === 'atq' && colado() ? 8 : 0) };
}
function anotaMira(m) { recado.fx = P.fx; recado.fz = P.fz; recado.m = m ? [r2(m.x), r2(m.z), m.hp > 0 ? 1 : 0] : 0; return m; }
const r2 = v => Math.round(v * 100) / 100;
function mandaRecado() { if (!recado) return; const o = recado; recado = null; for (const k of ['x', 'z', 'fx', 'fz']) o[k] = r2(o[k]); rede?.envia({ t: 'pod', ...o }); }

// ---------- os monstros do servidor
// e.rede: é de todos. e.meu: é este aparelho que faz ele andar. e.sv: a vida que o servidor confirmou, de 1 a 0. e.pen: os meus golpes ainda a caminho. e.cai: caiu aqui, esperando o servidor
const mob = { n: 0, ja: 0, g: [], x: [], a: [], t: 0, tp: 0, on: 0 }, EST = { calmo: 0, persegue: 1, prepara: 2, bote: 3 };
function zeraMobs() { Object.assign(mob, { n: 0, ja: 0, g: [], x: [], a: [], t: 0, tp: 0, on: 0 }); }
function poeMob(n, i, s, el) { n.sorte = el / 1000; const e = n.e = nascer(n.t, n.x, n.z, n); return Object.assign(e, { rede: 1, i, s, meu: 0, pen: [], sv: 1, se: 0, atV: 0 }); }
function tiraMob(e) { if (e.ninho.e === e) e.ninho.e = null; sumir(e.g); const k = inimigos.indexOf(e); if (k >= 0) inimigos.splice(k, 1); }
function vidaMob(e) { e.pen = e.pen.filter(q => q[0] > mob.ja); const f = e.pen.reduce((a, q) => a - q[1], e.sv); if (e.cai) { if (f > .0001 && !e.pen.length) { e.cai = 0; e.hp = f * e.max; } return; } e.hp = Math.max(.01, f * e.max); }
function chegaMob(m) {
  if (m.n !== undefined) mob.ja = m.n;
  for (const [i, s, x, z, est, hp, el, meu] of m.l) {
    const n = ninhos[i]; if (!n) continue; let e = n.e; if (e && (x === undefined || e.s !== s)) { if (e.g.visible && !e.cai) part(e.x, .6, e.z, '#fff', 10); tiraMob(e); e = null; } if (x === undefined) continue;
    const novo = !e; if (novo) e = poeMob(n, i, s, el); e.ax = x / 20; e.az = z / 20; if (novo || !e.meu && Math.hypot(e.x - e.ax, e.z - e.az) > 4) { e.x = e.rx = e.ax; e.z = e.rz = e.az; }
    if (meu && !e.meu) { e.est = est || e.mostra > 0 ? 'persegue' : 'calmo'; e.t = .4; e.treme = e.atira = 0; } if (!meu) { if (e.meu) { e.rx = e.x; e.rz = e.z; } if (est === 3 && e.se !== 3) { e.tb = 0; e.pegou = 0; } e.se = est; } e.meu = meu;
    if (hp < e.sv - .0001 && !e.pen.length && !novo) { e.flash = .1; e.mostra = 3; } e.sv = hp;
  }
  for (const e of inimigos) if (e.rede && (e.pen.length || e.cai || Math.abs(e.hp - e.sv * e.max) > .02)) vidaMob(e);
}
// caiu de verdade, e eu ajudei: o prêmio é meu, inteiro
function caiuMob(m) { const e = ninhos[m.i]?.e; if (!e || e.s !== m.s) return; if (!e.cai) estouraMob(e); pagaMob(e); tiraMob(e); }
function empurraMob(m) { const e = ninhos[m.i]?.e; if (!e || e.s !== m.s || !e.meu) return; const [dx, dz, vx, vz, at, le] = m.x; if (dx || dz) mover(e, dx, dz); e.vx += vx; e.vz += vz; e.atordoa = Math.max(e.atordoa, at); e.lento = Math.max(e.lento, le); if (e.est === 'calmo') { e.est = 'persegue'; e.t = .25; } }
function tiroMob(m) { const e = ninhos[m.i]?.e; if (e && e.s === m.s && !e.cai && modo === 'jogo' && !torre) disparaMob(e, m.a / 100); }
// um golpe meu: some da vida daqui na hora, e vai no próximo aviso para o servidor
function batiMob(e, d) { const f = Math.round(d / e.max * 1e4) / 1e4 || .0001, q = mob.g.find(q => q[0] === e.i); if (q) q[2] += f; else mob.g.push([e.i, e.s, f]); e.pen.push([mob.n + 1, f]); }
function esperaMob(e) { estouraMob(e); e.hp = 0; e.cai = tempo + 1.5; e.g.visible = false; }
// quem cuida dele é outro: aqui ele só segue, mas morde e atira em mim do mesmo jeito. O que eu empurro ou atordoo vai para o dono
function mobDeOutro(e, d, dt) {
  const dx = e.x - e.rx, dz = e.z - e.rz, puxou = Math.abs(dx) + Math.abs(dz) > .03, vel = Math.abs(e.vx) + Math.abs(e.vz) > .4, tonto = e.atordoa > e.atV + .01;
  if (puxou || vel || tonto || e.lento > 1) { let q = mob.x.find(q => q[0] === e.i); if (!q) mob.x.push(q = [e.i, e.s, 0, 0, 0, 0, 0, 0]); q[2] += dx; q[3] += dz; if (vel) { q[4] = e.vx; q[5] = e.vz; } if (tonto) q[6] = Math.max(q[6], e.atordoa); if (e.lento > 1) { q[7] = e.lento; e.lento = .9; } }
  e.vx = e.vz = 0; e.atV = Math.max(0, e.atordoa); e.lento -= dt; const k = 1 - Math.exp(-dt * 11), mx = e.ax - e.x, mz = e.az - e.z, anda = Math.hypot(mx, mz) > .05; e.x += mx * k; e.z += mz * k; e.rx = e.x; e.rz = e.z; let q = 0, y = 0;
  if (e.atordoa > 0 && Math.random() < .12) part(e.x, 1.9, e.z, '#ffe27a', 1, { vy: .5, g: 0 }); e.treme = e.se === 2 ? 1 : 0;
  if (e.se === 2) { q = 4; e.dir = dirDe(P.x - e.x, P.z - e.z); } else if (e.se === 3) { e.tb = (e.tb || 0) + dt; q = 4; if (e.T.pula) y = Math.sin(lim(e.tb / .42, 0, 1) * PI) * .9; if (!e.pegou && modo === 'jogo' && dist(e, P) < .85) { e.pegou = 1; ferirP(e.dano, e); } } else if (anda) { q = Math.floor(tempo * (e.se ? 8 : 4) + e.fase) % 4; if (e.T.pula) y = Math.abs(Math.sin(tempo * 6 + e.fase)) * .18; }
  if (anda && e.se !== 2) e.dir = dirDe(mx, mz); vesteMob(e, q, y);
}
// a cada quadro: manda os golpes, os empurrões e onde estão os monstros que eu cuido. Sozinho por perto, manda bem menos
function passoMobs(dt) {
  mandaRecado(); const on = modo === 'jogo' && !torre ? 1 : 0; if (on !== mob.on) { mob.on = on; if (!torre) rede.envia({ t: 'mob', off: on ? 0 : 1 }); } if (torre) { mob.g = []; mob.x = []; mob.a = []; return; } mob.t -= dt; mob.tp -= dt; const o = { t: 'mob' }; let vai = 0;
  if (mob.t <= 0 && (mob.g.length || mob.x.length || mob.a.length)) { mob.t = .05; vai = 1; if (mob.g.length) { o.n = ++mob.n; o.g = mob.g.map(q => [q[0], q[1], Math.round(q[2] * 1e4) / 1e4]); } if (mob.x.length) o.x = mob.x.map(q => q.map((v, i) => i < 2 ? v : r2(v))); if (mob.a.length) o.a = mob.a; mob.g = []; mob.x = []; mob.a = []; }
  if (on && mob.tp <= 0) { let junto = 0; for (const a of amigos.values()) if (a.vis && dist(a, P) < 44) { junto = 1; break; } mob.tp = junto ? .1 : .8; vai = 1; const p = []; for (const e of inimigos) { if (!e.meu || e.cai || !e.g.visible) continue; const l = [e.i, e.s, Math.round(e.x * 20), Math.round(e.z * 20), EST[e.est] || 0], k = l.join(); if (k !== e.disse) { e.disse = k; p.push(l); } } if (p.length) o.p = p; }
  if (vai) rede.envia(o);
}
