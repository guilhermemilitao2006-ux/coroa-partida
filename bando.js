// BANDO: os monstros comuns do mapa, os mesmos para todo mundo do servidor. Aqui ficam a vida, a morte e a hora de voltar.
// Quem faz o bicho andar e atacar é o aparelho de um jogador por perto (o dono da vez); os outros recebem a posição pronta.
// A vida vai de 1 a 0: cada golpe tira uma fatia, na medida da força de quem bateu. Todo mundo que ajudou ganha o prêmio inteiro.
const { lista: N } = require('./jogo/ninhos.js');
const VE = 28, CUIDA = 21, BATE = 22, LONGE = 20, VOLTA = 40, AJUDA = .1, SOLTA = 4, CALA = 2.5;
const num = v => Number.isFinite(v), longe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), lim = (v, m) => num(v) ? Math.max(-m, Math.min(m, v)) : 0;
class Bando {
  constructor(sorteio, manda) { this.sorteio = sorteio; this.manda = manda; this.t = 0; this.vazio = 1; this.m = N.map(([tipo, cx, cz], i) => ({ i, tipo, cx, cz, x: cx, z: cz, s: 0, vivo: 0, hp: 0, cd: 0, el: 0, est: 0, dono: null, ja: 0, bateu: 0, so: 0, v: 1, vp: 0, quem: new Map() })); }
  nasce(m) { Object.assign(m, { ja: 1, vivo: 1, hp: 1, x: m.cx, z: m.cz, est: 0, dono: null, so: 0, bateu: -99, el: Math.floor(this.sorteio() * 1000) }); m.s++; m.v++; m.quem.clear(); }
  some(m, cd) { m.vivo = 0; m.cd = cd; m.dono = null; m.v++; m.quem.clear(); }
  zera(c) { c.viu = new Map(); c.nMob = c.nDisse = 0; c.tMob = -99; c.longe = 0; } // quem acabou de entrar ainda não viu nada
  sai(c) { for (const m of this.m) if (m.dono === c) { m.dono = null; m.v++; } }
  // gente: quem está andando no mapa. gig: o gigante do servidor, que espanta os monstros comuns de perto dele
  passo(dt, gente, gig) {
    this.t += dt; if (!gente.length) { if (!this.vazio) { this.vazio = 1; for (const m of this.m) { this.some(m, 0); m.ja = 0; } } return; } this.vazio = 0; const t = this.t, pronto = gente.filter(c => !c.longe && t - c.tMob < CALA);
    for (const m of this.m) {
      const espanta = gig && Math.hypot(m.cx - gig.cx, m.cz - gig.cz) < 8.5; let p = 1e9; for (const c of gente) p = Math.min(p, longe(c, m));
      if (!m.vivo) { m.cd -= dt; if (espanta) m.cd = Math.max(m.cd, 12); if (m.cd <= 0 && (!m.ja || p > 13 || m.cd < -45 && p > 5)) this.nasce(m); continue; }
      if (espanta && !m.est && m.hp === 1) { this.some(m, 12); continue; }
      // sem ninguém por perto, ele volta para casa e se recupera
      if (p > VE) { if (m.dono) { m.dono = null; m.v++; } if ((m.so += dt) > 10 && (m.hp < 1 || m.est || m.x !== m.cx || m.z !== m.cz)) { Object.assign(m, { x: m.cx, z: m.cz, est: 0, hp: 1 }); m.v++; m.quem.clear(); } continue; } m.so = 0;
      let d = m.dono; if (d && (!pronto.includes(d) || longe(d, m) > CUIDA + 1)) d = null; if (d && t - m.bateu < SOLTA) continue; // quem está batendo fica com ele
      let a = d, k = d ? longe(d, m) - 1.5 : CUIDA; for (const c of pronto) { const q = longe(c, m); if (c !== d && q < k) { k = q; a = c; } } if (a !== m.dono) { m.dono = a; m.v++; }
    }
    for (const c of gente) {
      const l = []; for (const m of this.m) { if (longe(c, m) > VE && longe(c, { x: m.cx, z: m.cz }) > VE) continue; const meu = m.dono === c, k = m.v * 1e6 + (meu ? 0 : m.vp % 1e6); if (c.viu.get(m.i) === k) continue; c.viu.set(m.i, k); l.push(m.vivo ? [m.i, m.s, Math.round(m.x * 20), Math.round(m.z * 20), m.est, +m.hp.toFixed(4), m.el, meu ? 1 : 0] : [m.i, m.s]); }
      if (l.length || c.nDisse !== c.nMob) { c.nDisse = c.nMob; this.manda(c, { t: 'mob', l, n: c.nMob }); }
    }
  }
  // o que chega de um jogador. p: onde estão os que ele cuida; g: golpes; x: empurrões em monstros que outro cuida; a: tiros dados
  ouve(c, o, gente) {
    if (!c.viu) return; if (o.off !== undefined) { c.longe = o.off ? 1 : 0; } c.tMob = this.t; if (Number.isInteger(o.n) && o.n > c.nMob) c.nMob = o.n; const acha = q => { const m = Array.isArray(q) && this.m[q[0]]; return m && m.vivo && m.s === q[1] ? m : null; }, lista = k => Array.isArray(o[k]) ? o[k].slice(0, 60) : [];
    for (const q of lista('p')) { const m = acha(q); if (!m || m.dono !== c || !num(q[2]) || !num(q[3])) continue; const x = q[2] / 20, z = q[3] / 20; if (Math.hypot(x - m.cx, z - m.cz) > LONGE || Math.hypot(x - c.x, z - c.z) > VE) continue; m.x = x; m.z = z; m.est = [0, 1, 2, 3].includes(q[4]) ? q[4] : 0; m.vp++; }
    for (const q of lista('g')) {
      const m = acha(q), f = q?.[2]; if (!m || !num(f) || f <= 0 || longe(c, m) > BATE) continue; const tira = Math.min(f, m.hp); m.hp -= tira; m.v++; m.quem.set(c.p.id, (m.quem.get(c.p.id) || 0) + tira);
      if (m.dono === c) m.bateu = this.t; else if (this.t - m.bateu > SOLTA && !c.longe) { m.dono = c; m.bateu = this.t; }
      if (m.hp > 1e-4) continue; const s = m.s; for (const g of gente) if (g === c || (m.quem.get(g.p.id) || 0) >= AJUDA) this.manda(g, { t: 'mobm', i: m.i, s }); this.some(m, Math.max(12, VOLTA / Math.max(1, gente.filter(g => longe(g, m) < VE).length))); // com mais gente no lugar, volta mais cedo
    }
    for (const q of lista('x')) { const m = acha(q); if (!m || !m.dono || m.dono === c || longe(c, m) > BATE) continue; this.manda(m.dono, { t: 'mobx', i: m.i, s: m.s, x: [lim(q[2], 4), lim(q[3], 4), lim(q[4], 14), lim(q[5], 14), lim(q[6], 2), lim(q[7], 4)] }); }
    for (const q of lista('a')) { const m = acha(q); if (!m || m.dono !== c || !num(q[2])) continue; for (const g of gente) if (g !== c && longe(g, m) < VE) this.manda(g, { t: 'mobt', i: m.i, s: m.s, a: q[2] }); }
  }
}
module.exports = { Bando, AJUDA, VOLTA };
