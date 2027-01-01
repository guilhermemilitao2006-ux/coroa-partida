// DUELO: regras da arena, um contra um. Usado pelo jogo (treino) e pelo servidor (jogadores de verdade).
// Na arena equipamento e atributos não contam, e o nível ajuda só um pouco: ganha quem joga melhor.
const DUELO = (() => {
  const T = typeof module !== 'undefined' ? require('./regras.js') : TORRE, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), r2 = v => Math.round(v * 100) / 100;
  // v: vida na arena; d: peso do dano. Quem luta colado bate mais rápido, por isso cada golpe pesa menos
  const FORCA = { cavaleiro: { v: 620, d: .708 }, mago: { v: 480, d: .831 }, arqueira: { v: 480, d: .92 }, ladino: { v: 480, d: .66 }, barbaro: { v: 660, d: .897 },
    domador: { v: 500, d: .69 }, druida: { v: 480, d: .815 }, bardo: { v: 480, d: .895 }, lanceira: { v: 570, d: .84 }, inventora: { v: 480, d: .715 }, pirata: { v: 560, d: .82 }, sacerdote: { v: 470, d: .861 }, samurai: { v: 580, d: .911 }, necromante: { v: 470, d: .797 }, monge: { v: 540, d: .68 } };
  const TEMPO = 60, VITORIAS = 2, MAX_RODADAS = 5, PILARES = [[-4, -3], [4, -3], [-4, 3], [4, 3]], NIVEL_MIN = 3;
  const ROBOS = [
    { nome: 'Aprendiz', v: .75, d: .55, pensa: .55, desvia: .15, erro: .35, m: 10 },
    { nome: 'Duelista', v: 1, d: .85, pensa: .32, desvia: .4, erro: .18, m: 20 },
    { nome: 'Campeão', v: 1.25, d: 1.25, pensa: .2, desvia: .65, erro: .07, m: 40 },
  ];
  function numeros(p, forte = {}) { const C = T.CLS[p.cls], F = FORCA[p.cls], a = 1 + .1 * Math.min(1, (p.nivel - 1) / 29); return { cls: p.cls, el: p.el, nivel: Math.max(NIVEL_MIN, Math.min(10, p.nivel)), hp: Math.round(F.v * a * (forte.v || 1)), atk: C.atk * F.d * a * (forte.d || 1), def: 0, poder: 1, crit: .08 + (C.crit || 0), rit: 1, vel: C.vel, energia: 100, regen: 7, cura: 0 }; }

  class Duelo extends T.Luta {
    // jogs: dois { id, n }. robo: nível do treino, quando o segundo é o robô
    constructor(jogs, o = {}) {
      super(1, jogs, o); this.robo = o.robo ? { id: jogs[1].id, ...o.robo, t: 1, pod: 3, def: 0, lado: 1, tl: 0 } : null; this.p = {}; for (const j of jogs) this.p[j.id] = 0; this.rodada = 0; this.venc = ''; this.b.hp = this.b.max = 1; this.novaRodada();
    }
    novaRodada() {
      this.rodada++; this.esp = 3.4; this.entre = 0; this.resta = TEMPO; this.tiros = []; this.ag = []; let i = 0;
      for (const j of this.J.values()) { const s = i++ ? -1 : 1; Object.assign(j, { x: 0, z: 6 * s, fx: 0, fz: -s, hp: j.max, inv: 0, bloq: 0, bolha: 0, tBolha: 0, chuva: 0, caido: 0, frascos: 1, en: j.n.energia, cdPod: 0, cdDef: 0, cdEsp: 0, dura: 0, canto: 0, urso: 0, cdMil: 0, guarda: 0, postura: 0, palma: 0, some: 0, barr: null, tr: -9, queima: 0, verba: {}, folga: 6 }); this.manda('puxa', { j: j.id, x: j.x, z: j.z, so: j.id }); }
      this.manda('rodada', { n: this.rodada });
    }
    vivos() { const v = super.vivos(); return this.so ? v.filter(j => j === this.so) : v; }
    outro(j) { for (const o of this.J.values()) if (o !== j) return o; return null; }
    sair(id) { const j = this.J.get(id); if (!j) return; const o = this.outro(j); this.J.delete(id); this.manda('saiu', { j: id }); if (!this.fim) { this.venc = o ? o.id : ''; this.acaba('wo'); } }
    mover(id, m) { if (this.esp > 0) return; super.mover(id, m); }
    curar(j, n) { super.curar(j, n * (this.mult || .35)); } // cura de poder rende menos na arena, senão ninguém cai
    acao(id, a, m = {}) {
      const j = this.J.get(id); if (!j || j.caido || this.fim || this.esp > 0 || this.entre > 0) return; const f = Math.hypot(m.fx, m.fz); if (f > .1) { j.fx = m.fx / f; j.fz = m.fz / f; }
      if (a === 'atq' || a === 'tir') { if (this.t - (j.ta || -9) < .15) return; j.ta = this.t; } else { const antes = [j.cdDef, j.cdPod, j.cdEsp, j.frascos].join(); this.so = j; this.mult = a === 'poc' ? .65 : .35; try { super.acao(id, a); } finally { this.so = null; this.mult = 0; } if ([j.cdDef, j.cdPod, j.cdEsp, j.frascos].join() === antes || a === 'poc') return; }
      this.manda('gesto', { j: id, a, x: r2(j.x), z: r2(j.z), fx: r2(j.fx), fz: r2(j.fz) }); if (this.robo && id !== this.robo.id) this.reage(j, a);
    }
    // o cliente diz que acertou; aqui se confere distância, ritmo possível e a defesa de quem levou
    golpe(id, alvo, d, o = {}) {
      const j = this.J.get(id), e = this.J.get(alvo); if (!j || !e || j === e || this.esp > 0 || this.entre > 0 || j.caido || e.caido || this.fim || !(d > 0)) return; const n = j.n;
      if (dist(j, e) > T.CLS[n.cls].alc + 2.5) return; const cheio = n.atk * 9, v = j.verba[alvo] || (j.verba[alvo] = { v: cheio, t: this.t }); v.v = Math.min(cheio, v.v + (this.t - v.t) * n.atk * (T.CLS[n.cls].perto ? 6 : 5)); v.t = this.t; d = Math.min(d, v.v); if (d < .5) return; v.v -= d;
      this.leva(e, d * this.jeito(j), j, o);
    }
    leva(e, d, j, o = {}) {
      if (e.inv > 0) { if (this.t - (e.te || -9) > .5) { e.te = this.t; this.manda('esquivou', { j: e.id }); } return; }
      if (e.barr) { const b = e.barr, x = j.x - b.x, z = j.z - b.z, f = x * b.fx + z * b.fz, k = T.BARRA.longe / (f + T.BARRA.longe); if (f > .2 && Math.abs(x * b.fz - z * b.fx) * k < T.BARRA.meio) { d *= .35; this.manda('bloqueou', { j: e.id }); } }
      { const k = this.segura(e); if (k) { if (e.id === this.robo?.id && k !== 'palma' && dist(j, e) < 3.3) this.em(.12, () => { if (!j.caido && !e.caido && dist(j, e) < 3.6) this.leva(j, e.n.atk * (k === 'postura' ? 2 : 1.1), e, { el: e.n.el }); }); return; } }
      if (e.bloq) { const q = dist(j, e) || 1; if (((j.x - e.x) * e.fx + (j.z - e.z) * e.fz) / q > -.1) { if (this.t - e.bloq < .3) { e.inv = .35; this.manda('aparou', { j: e.id }); return; } d *= .3; this.manda('bloqueou', { j: e.id }); } }
      let k = ''; if (this.sorte() < j.n.crit) { d *= 1.5; k = 'k'; } if (e.dura > 0) d *= .5; if (e.urso > 0) d *= .7; if (e.bolha > 0) { const a = Math.min(e.bolha, d); e.bolha -= a; d -= a; } d = Math.round(d * (.95 + this.sorte() * .1)); if (d < 1) return;
      const el = o.el === j.n.el ? o.el : ''; if (o.queima && T.QUEIMA.includes(el)) { e.queima = 2.2; e.qd = Math.max(1, Math.round(j.n.atk * .18)); e.qj = j.id; e.tq = .55; } this.fere(e, d, j.id, k, el);
    }
    fere(e, d, de, k, el) { e.hp = Math.max(0, e.hp - d); this.manda('dano', { a: e.id, d, k, el, j: de }); this.manda('ferido', { j: e.id, d, l: 0, so: e.id }); if (e.hp <= 0) { e.caido = 1; e.bloq = e.bolha = e.chuva = e.queima = 0; this.ponto(this.outro(e)); } }
    ponto(w) {
      if (this.entre > 0 || this.fim) return; if (w) this.p[w.id]++; this.entre = 2.6; this.tiros.forEach(s => this.manda('tirofim', { i: s.id })); this.tiros = []; this.ag = []; this.manda('ponto', { v: w ? w.id : '', p: { ...this.p } });
      const m = Object.entries(this.p).sort((a, b) => b[1] - a[1]); if (m[0][1] >= VITORIAS || this.rodada >= MAX_RODADAS) { this.ultima = 1; this.venc = m[0][1] > m[1][1] ? m[0][0] : ''; }
    }
    passo(dt) {
      if (this.fim) return; this.t += dt; if (this.esp > 0) { this.esp -= dt; if (this.esp <= 0) this.manda('valendo'); return; } if (this.entre > 0) { this.entre -= dt; if (this.entre <= 0) this.ultima ? this.acaba('duelo') : this.novaRodada(); return; }
      const pr = this.ag.filter(a => (a.s -= dt) <= 0); if (pr.length) { this.ag = this.ag.filter(a => a.s > 0); for (const a of pr) if (!this.fim && !this.entre) a.f(); if (this.entre > 0) return; }
      for (const j of [...this.J.values()]) {
        this.relogios(j, dt); if (!j.tBolha) j.bolha = 0; j.en = Math.min(125, j.en + (j.n.regen * 1.2 + 1) * dt); j.folga = Math.min(j.tSalto > 0 ? 13 : 7, j.folga + (j.n.vel * 1.35 + 1) * dt);
        if (j.chuva > 0) { j.chuva -= dt; j.tc -= dt; if (j.tc <= 0) { j.tc = .7; if (Math.hypot(j.x - j.cx, j.z - j.cz) < 4.2) this.curar(j, j.max * .045); } }
        if (j.queima > 0) { j.queima -= dt; j.tq -= dt; if (j.tq <= 0) { j.tq = .55; this.fere(j, j.qd, j.qj, 'q', this.J.get(j.qj)?.n.el || 'fogo'); if (this.entre > 0) return; } }
      }
      if (this.robo) this.pensa(dt); if (this.entre > 0) return;
      for (const s of [...this.tiros]) { s.vida -= dt; s.x += s.dx * s.v * dt; s.z += s.dz * s.v * dt; let f = s.vida <= 0 || Math.hypot(s.x, s.z) > T.RAIO + .8 || this.pilar(s.x, s.z) || this.barrado(s); const de = this.J.get(s.de), e = de && this.outro(de); if (!f && e && !e.caido && dist(e, s) < s.r + .35) { this.leva(e, s.d, de, { el: de.n.el, queima: s.q }); f = 1; } if (this.entre > 0) return; if (f) { this.tiros.splice(this.tiros.indexOf(s), 1); this.manda('tirofim', { i: s.id }); } }
      if ((this.resta -= dt) <= 0) { const [a, b] = [...this.J.values()], d = a.hp / a.max - b.hp / b.max; this.manda('tempo'); this.ponto(Math.abs(d) < .01 ? null : d > 0 ? a : b); }
    }
    pilar(x, z) { return PILARES.some(p => Math.abs(p[0] - x) < .55 && Math.abs(p[1] - z) < .55); }

    // ----- robô de treino: mantém a distância da classe dele, erra de propósito e às vezes desvia
    reage(j, a) { const R = this.robo, r = this.J.get(R.id); if (r.caido || a === 'def' || this.sorte() > R.desvia || dist(r, j) > T.CLS[j.n.cls].alc) return; R.lado = this.sorte() < .5 ? 1 : -1; R.foge = .45; if (r.n.cls === 'cavaleiro') this.em(.08, () => { r.bloq = this.t; this.em(.6, () => { r.bloq = 0; }); }); else if (a !== 'atq' && a !== 'tir' || this.sorte() < .3) this.em(.1, () => { if (r.cdDef > 0) return; this.acao(r.id, 'def'); r.cdDef = 2.4; if (T.DEF[r.n.cls].salto) this.anda(r, -(j.z - r.z) * R.lado, (j.x - r.x) * R.lado, 3); }); }
    anda(r, dx, dz, n) { const h = Math.hypot(dx, dz) || 1; for (let k = 0; k < n; k += .1) { const x = r.x + dx / h * .1, z = r.z + dz / h * .1; if (Math.hypot(x, z) > T.RAIO - .3 || this.pilar(x, z)) return false; r.x = x; r.z = z; } return true; }
    pensa(dt) {
      const R = this.robo, r = this.J.get(R.id), e = r && this.outro(r); if (!e || r.caido || e.caido) return; const perto = T.CLS[r.n.cls].perto, d = dist(r, e) || 1, ux = (e.x - r.x) / d, uz = (e.z - r.z) / d, meia = r.n.cls === 'domador', quer = perto ? 1.3 : meia ? 3.4 : 5.5; r.fx = ux; r.fz = uz;
      if ((R.tl -= dt) <= 0) { R.tl = .8 + this.sorte() * 1.2; R.lado = this.sorte() < .5 ? 1 : -1; } R.foge = Math.max(0, (R.foge || 0) - dt); R.pod -= dt; R.t -= dt;
      const s = R.foge > 0 ? 0 : d > quer + .4 ? 1 : d < quer - 1.6 ? -1 : 0, l = R.foge > 0 ? 1.4 : perto && s ? .25 : .7, passo = r.n.vel * (r.bloq ? .4 : R.t > -.1 && R.t < .12 ? .5 : .9) * dt, q0 = r.x + r.z; if (!this.anda(r, ux * s - uz * l * R.lado, uz * s + ux * l * R.lado, passo)) { R.lado *= -1; this.anda(r, -uz * R.lado, ux * R.lado, passo); } r.q = R.bate > this.t ? 4 : Math.abs(r.x + r.z - q0) > .001 ? Math.floor(this.t * 8) % 4 : 0;
      if (r.hp < r.max * .35 && r.frascos && this.sorte() < dt) this.acao(r.id, 'poc'); if (R.t > 0 || r.bloq) return; const mira = Math.atan2(ux, uz) + (this.sorte() - .5) * 2 * R.erro, gasta = f => { R.bate = this.t + .25; this.acao(r.id, f, { fx: Math.sin(mira), fz: Math.cos(mira) }); }, atira = (a, v, dn, o) => { this.tiro(r.x + ux * .5, r.z + uz * .5, a, v, r.n.atk * dn, o); this.tiros[this.tiros.length - 1].de = r.id; this.tiros[this.tiros.length - 1].q = o.q; };
      const colado = (al, dn, t, q) => this.em(t, () => { if (!r.caido && !e.caido && dist(r, e) < al) this.leva(e, r.n.atk * dn, r, { el: r.n.el, queima: q }); });
      if (R.pod <= 0 && r.en >= 35 && r.cdPod <= 0 && d < (perto ? 3 : 9)) { R.pod = 3.5 + this.sorte() * 3 + R.pensa * 4; R.t = .7 + R.pensa; gasta('pod'); if (perto) colado(3, 2, .45, 1); else for (const h of [-.2, 0, .2]) atira(mira + h, 9.5, .95, { vida: 1.1, r: .4, q: 1 }); return; }
      if (d < (perto ? 2.1 : meia ? 4.8 : 9)) { R.t = (perto ? .5 : .5) + R.pensa * (.7 + this.sorte() * .6); gasta('atq'); if (perto) colado(2.3, r.n.cls === 'barbaro' || r.n.cls === 'samurai' ? 1.9 : 1.6, .2, 0); else if (meia) colado(5.2, 1.1, .22, 0); else atira(mira, r.n.cls === 'arqueira' ? 13 : 10.5, 1.1, { vida: .95, r: .25 }); }
    }
    foto() { const f = super.foto(); f.b = [0, -30, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0]; f.e = this.esp > 0 ? Math.max(1, Math.ceil(this.esp - .4)) : 0; f.r = Math.max(0, Math.ceil(this.resta)); f.p = { ...this.p }; f.n = this.rodada; return f; }
  }

  // ---------- pontos da arena (começa em 1000) e prêmios. O mesmo rival só vale 3 vezes por dia e há 6 prêmios por dia, para ninguém combinar vitória
  const novo = () => ({ v: 0, d: 0, pts: 1000, dia: 0, n: 0, r: {}, t: [0, 0, 0] }), doDia = (p, dia) => { if (p.dia !== dia) { p.dia = dia; p.n = 0; p.r = {}; p.t = [0, 0, 0]; } return p; };
  const LIGAS = [[1500, 'Lenda', '#ff8ae0'], [1300, 'Diamante', '#8fe8ff'], [1150, 'Ouro', '#ffc83a'], [1050, 'Prata', '#dfe7f2'], [0, 'Bronze', '#e0965a']], liga = pts => LIGAS.find(l => pts >= l[0]);
  // a e b: { id, pvp, nivel }; r: 1 se a venceu, 0 se perdeu, .5 empate. Muda os dois e devolve o prêmio de cada um
  function resultado(a, b, r, dia) {
    doDia(a.pvp, dia); doDia(b.pvp, dia); const vezes = Math.max(a.pvp.r[b.id] || 0, b.pvp.r[a.id] || 0), vale = vezes < 3, esp = 1 / (1 + 10 ** ((b.pvp.pts - a.pvp.pts) / 400)), g = vale ? Math.round(32 * (r - esp)) : 0, R = [[a, b, r, g], [b, a, 1 - r, -g]].map(([p, o, q, m]) => {
      const antes = p.pvp.pts; p.pvp.pts = Math.max(800, antes + m); if (q === 1) p.pvp.v++; if (q === 0) p.pvp.d++; p.pvp.r[o.id] = vezes + 1; const paga = vale && q === 1 && p.pvp.n < 6; if (paga) p.pvp.n++;
      return { q, pts: p.pvp.pts, m: p.pvp.pts - antes, repetido: vale ? 0 : 1, moedas: paga ? 25 + p.nivel : vale && q < 1 ? 5 : 0, xp: paga ? Math.round(10 + T.xpProx(p.nivel) * .06) : 0 }; }); return R;
  }
  function premioTreino(p, k, venceu, dia) { doDia(p.pvp, dia); const ok = venceu && !p.pvp.t[k]; if (ok) p.pvp.t[k] = 1; return { treino: 1, q: venceu ? 1 : 0, moedas: ok ? ROBOS[k].m : 0, xp: ok ? Math.round(5 + T.xpProx(p.nivel) * .03 * (k + 1)) : 0 }; }
  const sorteiaRobo = (k, p, sorte = Math.random) => { const cs = Object.keys(T.CLS), cls = cs[Math.floor(sorte() * cs.length)], els = Object.keys(T.ELEMS), el = els[Math.floor(sorte() * els.length)]; return { id: 'robo', nome: ROBOS[k].nome, cls, el, nivel: p.nivel, vis: [0, 0], n: numeros({ cls, el, nivel: p.nivel }, ROBOS[k]) }; };
  return { Duelo, numeros, FORCA, ROBOS, PILARES, NIVEL_MIN, VITORIAS, novo, doDia, liga, LIGAS, resultado, premioTreino, sorteiaRobo };
})();
if (typeof module !== 'undefined') module.exports = DUELO;
