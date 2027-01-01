// GIGANTES: um monstro enorme aparece em um lugar sorteado do mapa a cada 10 minutos, e quem estiver por perto luta junto.
// Aqui ficam as contas da luta, usadas pelo servidor (online) e pela página (solo). Quem decide se o golpe pegou no herói é o aparelho dele;
// quem decide a vida do gigante é o servidor. O desenho fica em monstros.js.
const COLOSSOS = (() => {
  const T = typeof module !== 'undefined' ? require('./regras.js') : TORRE, PI = Math.PI;
  const CICLO = 6e5, FICA = 450, LARGO = 5, ALCANCE = 11; // aparece no minuto 10, 20, 40 e 50; no 0 e no 30 é a vez do Titã. Fica 7 minutos e meio
  const daVez = n => n % 3 !== 0, ciclo = t => { const n = Math.floor(t / CICLO), s = (t - n * CICLO) / 1000; let p = 1; while (!daVez(n + p)) p++; return { n, aberto: daVez(n) && s < FICA, resta: Math.max(0, FICA - s), prox: p * CICLO / 1000 - s }; };
  // lugares abertos do mapa principal, onde todo mundo chega: [x, z]
  const LUGARES = [[25, 25], [61, 45], [56, 32], [73, 39], [73, 18], [57, 77], [66, 81], [60, 64], [74, 76], [65, 72], [75, 85], [48, 82]];
  // f: fraqueza de cada fase; g: golpes, na ordem
  const TIPOS = {
    cogumelo: { nome: 'Cogumelo Colossal', f: ['fogo', 'raio', 'fogo'], vel: 1.5, g: ['pulo', 'esporos', 'pulo', 'chuva'], cor: '#c8508a', cor2: '#ffe4f4', diz: 'Fuja da nuvem rosa: ela envenena' },
    vespa: { nome: 'Vespa Rainha', f: ['raio', 'fogo', 'agua'], vel: 2.6, voa: .9, g: ['rasante', 'ferroes', 'rasante', 'ferroes'], cor: '#ffc83a', cor2: '#2a1a26', diz: 'Saia da faixa vermelha antes do rasante' },
    espantalho: { nome: 'Espantalho Rei', f: ['fogo', 'raio', 'fogo'], vel: 1.9, g: ['foice', 'corvos', 'some', 'foice'], cor: '#ffd86a', cor2: '#c8503a', diz: 'Ele some e aparece atrás de você' },
    toupeira: { nome: 'Toupeira Escavadora', f: ['agua', 'raio', 'agua'], vel: 1.5, g: ['cava', 'pedras', 'cava', 'tremor'], cor: '#8d7a5a', cor2: '#c8f0ff', diz: 'Quando ela cava, corra sem parar' },
    bomba: { nome: 'Bomba Ancestral', f: ['agua', 'raio', 'agua'], vel: 2.1, g: ['rola', 'lama', 'estouro'], cor: '#ff7a2a', cor2: '#dff08a', diz: 'Ela pisca antes de estourar: afaste-se' },
    gargula: { nome: 'Gárgula de Pedra', f: ['raio', 'agua', 'raio'], vel: 2, g: ['mergulho', 'grito', 'pedra', 'mergulho'], cor: '#a09ec0', cor2: '#ff4a5a', diz: 'Virada em pedra, ela quase não sente os golpes' },
    castical: { nome: 'Candelabro Maldito', f: ['agua', 'raio', 'agua'], vel: 1.5, g: ['velas', 'cura', 'faiscas'], cor: '#8affc0', cor2: '#ffc83a', diz: 'Quando ele brilhar verde, bata para cortar a cura' },
    ourico: { nome: 'Ouriço Titânico', f: ['raio', 'fogo', 'raio'], vel: 1.4, g: ['espinhos', 'rola', 'espinhos', 'chuva'], cor: '#c08aff', cor2: '#5a2f8a', diz: 'Passe no espaço entre os espinhos' },
  };
  const CHAVES = Object.keys(TIPOS), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), c2 = v => Math.round(v * 100) / 100;
  // sorteia quem vem e onde, sem repetir o último
  function sortear(sorte = Math.random, antes) { const t = CHAVES.filter(k => k !== antes?.tipo), l = LUGARES.map((_, i) => i).filter(i => i !== antes?.lugar); return { tipo: t[Math.floor(sorte() * t.length)], lugar: l[Math.floor(sorte() * l.length)] }; }
  const PESO_MEIO = 2e4, vale = F => PESO_MEIO * (F / PESO_MEIO) ** .25; // como no Titã: o golpe do novato também faz diferença

  class Colosso {
    constructor(tipo, lugar, o = {}) {
      const [x, z] = LUGARES[lugar]; this.tipo = tipo; this.lugar = lugar; this.c = TIPOS[tipo]; this.cx = x; this.cz = z; this.confia = o.confia; this.sorte = o.sorte || Math.random; this.resta = o.resta || FICA; this.t = 0; this.fim = ''; this.ev = []; this.ag = []; this.J = new Map(); this.tx = 4;
      this.b = { x, z, y: 0, r: 1.9, hp: 1, max: 1, fase: 0, q: 0, t: 2, i: 0, fx: 0, fz: 1, some: 0, pedra: 0, tonto: 0, cura: 0, pavio: 0, molha: 0, queima: 0, vai: null };
    }
    manda(t, o = {}) { this.ev.push({ t, ...o }); }
    em(s, f) { this.ag.push({ s, f }); }
    // cada jogador do servidor passa por aqui a cada instante. vivo: está de pé
    poe(id, x, z, vivo, n, nome) { let j = this.J.get(id); if (!j) { if (Math.hypot(x - this.cx, z - this.cz) > ALCANCE) return; this.J.set(id, j = { id, d: 0, peso: 0, on: 0, v: null }); } j.x = x; j.z = z; j.vivo = vivo; j.n = n || j.n; j.nome = nome || j.nome || ''; j.perto = vivo && Math.hypot(x - this.cx, z - this.cz) < ALCANCE; if (j.perto) j.visto = this.t; }
    some(id) { const j = this.J.get(id); if (j) { j.perto = j.vivo = false; this.larga(j); } }
    larga(j) { if (!j.on || this.fim) return; j.on = 0; const b = this.b, k = b.hp / b.max; if (![...this.J.values()].some(o => o.on)) return; b.max = Math.max(1, b.max - j.peso); b.hp = b.max * k; j.peso = 0; }
    perto() { return [...this.J.values()].filter(j => j.perto); }
    alvo() { const l = this.perto(); return l[Math.floor(this.sorte() * l.length)] || { x: this.cx, z: this.cz + 2 }; }
    // o golpe que o aparelho diz ter acertado: confere a distância e quanto aquele personagem consegue causar
    golpe(id, d, o = {}) {
      const j = this.J.get(id), b = this.b, n = j?.n; if (!n || !j.vivo || this.fim || b.some > 0 || !(d > 0)) return;
      if (!this.confia) { const k = T.CLS[n.cls]; if (dist(j, b) > k.alc + b.r + 3.5) return; const cheio = n.atk * (6 + 8 * n.poder) * 1.5, v = j.v || (j.v = { v: cheio, t: this.t }); v.v = Math.min(cheio, v.v + (this.t - v.t) * n.atk * ((k.verba || 6) * n.rit + 3 * n.poder) * 1.5); v.t = this.t; d = Math.min(d, v.v); v.v -= d; if (d < 1) return; }
      const el = o.el === n.el ? n.el : '', fm = el && T.ELEMS[el].f; let k = ''; if (fm && fm === this.c.f[b.fase]) { d *= 1.5; k = 'f'; } if (fm === 'raio' && b.molha > 0) { d *= 1.4; k = 'c'; } if (b.tonto > 0) d *= 1.3; if (b.pedra > 0) { d *= .2; k = 'p'; } if (this.sorte() < n.crit) { d *= 1.8; k = 'k'; }
      if (o.molha) { b.molha = 5; b.queima = 0; } if (o.queima && T.QUEIMA.includes(el)) { b.queima = 3.2; b.qd = n.atk * .28; b.qj = id; }
      this.tira(j, Math.max(1, Math.round(d * (.9 + this.sorte() * .2))), k, el);
    }
    tira(j, d, k, el) {
      const b = this.b;
      // no primeiro acerto a vida do gigante cresce com a força de quem chegou. Quem começa a luta vale mais; quem vem ajudar vale menos, então juntos ele cai mais rápido
      if (!j.on) { const F = T.pesoMundo(j.n), w = vale(F), so = ![...this.J.values()].some(o => o.on), q = b.hp / b.max; j.on = 1; j.k = w / F; j.meta = Math.max(j.meta || 0, w); if (b.max <= 1) b.hp = b.max = j.peso = w * 1.5; else if (so) j.peso = 0; else { j.peso = w; b.max += w; b.hp = b.max * q; } }
      const v = d * j.k; j.d += Math.min(v, b.hp); b.hp -= v; if (b.cura > 0) b.corta += v; this.manda('dano', { d, k, el, so: j.id }); if (b.hp <= 0) { b.hp = 0; this.acaba('venceu'); }
    }
    acaba(r) { if (this.fim) return; this.fim = r; this.ag.length = 0; this.manda('fim', { r }); }
    ajudou(id) { const j = this.J.get(id); return !!j && j.d > 0 && j.d >= (j.meta || 0) * .08; }
    placar() { return [...this.J.values()].filter(j => j.d > 0).sort((a, b) => b.d - a.d).map(j => [j.id, Math.round(j.d), j.nome]); }

    // ---------- avisos que viram golpe na tela de cada um. m: força do golpe; x: efeito (veneno, fogo, lama)
    zona(x, z, r, s, m, e) { this.manda('zona', { x: c2(x), z: c2(z), r, s, m, e }); }
    tiros(a, n, passo, v, m) { const b = this.b; this.manda('tiros', { x: c2(b.x), z: c2(b.z), a: c2(a), n, p: c2(passo), v, m }); }
    onda(m) { const b = this.b; this.manda('onda', { x: c2(b.x), z: c2(b.z), m }); }
    vira(p) { const b = this.b, d = dist(p, b) || 1; b.fx = (p.x - b.x) / d; b.fz = (p.z - b.z) / d; return Math.atan2(b.fx, b.fz); }
    cabe(x, z) { const a = x - this.cx, c = z - this.cz, d = Math.hypot(a, c), k = d > LARGO ? LARGO / d : 1; return { x: this.cx + a * k, z: this.cz + c * k }; }
    vai(x, z, d, y = 0, bate = 0) { const b = this.b, p = this.cabe(x, z); b.vai = { x0: b.x, z0: b.z, ...p, d, t: 0, y, bate }; return p; }
    // corre em linha reta: a faixa vermelha avisa o caminho
    corre(s, m = 1) { const b = this.b, p = this.alvo(); this.vira(p); const q = this.cabe(b.x + b.fx * 9, b.z + b.fz * 9); this.manda('faixa', { x: c2(b.x), z: c2(b.z), x2: c2(q.x), z2: c2(q.z), s }); this.em(s, () => this.vai(q.x, q.z, .42, 0, m)); }
    salta(s, y, r, m) { const a = this.alvo(), p = this.cabe(a.x, a.z); this.vira(p); this.zona(p.x, p.z, r, s, m); this.vai(p.x, p.z, s, y); this.em(s, () => this.manda('treme')); }
    golpear() {
      const b = this.b, f = b.fase, c = this.c, g = c.g[b.i++ % c.g.length], rep = (n, cada, fn) => { for (let i = 0; i < n; i++) this.em(.05 + i * cada, () => fn(i)); return n * cada; }; b.q = 4; this.manda('golpe', { g });
      if (g === 'pulo') return rep(2 + (f > 0), 1.15, () => this.salta(.95, 3, 2.6, 1.1));
      if (g === 'mergulho') return rep(1 + (f > 0) + (f > 1), 1.5, () => this.salta(1.2, 5, 3, 1.3));
      if (g === 'rasante' || g === 'rola') return rep(2 + f, 1.15, () => this.corre(.65, 1.1));
      if (g === 'esporos' || g === 'lama' || g === 'velas') { const e = { esporos: 'veneno', lama: 'lama', velas: 'fogo' }[g]; for (const j of this.perto().slice(0, 12)) this.zona(j.x, j.z, 1.9, 1, .8, e); for (let i = 0; i < 4 + f * 2; i++) { const a = this.sorte() * 2 * PI, d = 1.5 + this.sorte() * 6; this.zona(this.cx + Math.sin(a) * d, this.cz + Math.cos(a) * d, 1.7, 1, .8, e); } return 1.6; }
      if (g === 'chuva' || g === 'pedras') return rep(3 + f, .7, () => { for (const j of this.perto().slice(0, 12)) this.zona(j.x, j.z, 1.6, .85, 1); for (let i = 0; i < 2; i++) { const a = this.sorte() * 2 * PI, d = this.sorte() * 7; this.zona(this.cx + Math.sin(a) * d, this.cz + Math.cos(a) * d, 1.6, .85, 1); } }) + .5;
      if (g === 'ferroes') return .5 + rep(2 + f, .75, () => this.tiros(this.vira(this.alvo()), 5, .24, 7, .7));
      if (g === 'grito') return .5 + rep(2 + f, .8, i => { i % 2 ? this.onda(.9) : this.tiros(this.vira(this.alvo()), 7, .28, 6, .7); });
      if (g === 'corvos') return .5 + rep(8 + f * 4, .2, i => this.tiros(i * .55, 3, 2 * PI / 3, 5, .6));
      if (g === 'espinhos') return .5 + rep(3 + f, .9, i => this.tiros(i * PI / 12, 12, PI / 6, 5.2, .8));
      if (g === 'faiscas') return .5 + rep(2 + f, .9, i => this.tiros(i * .2, 10, PI / 5, 5, .7));
      if (g === 'foice') { this.zona(b.x, b.z, 4, 1, 1.3); this.em(1, () => this.manda('treme')); if (f) this.em(1.3, () => this.onda(.9)); return 1.9; }
      if (g === 'tremor') return rep(2 + f, .9, () => { this.onda(.9); this.manda('treme'); }) + .6;
      if (g === 'some') return rep(1 + (f > 0), 1.9, () => { b.some = 1.1; this.manda('puf', { x: c2(b.x), z: c2(b.z) }); this.em(.5, () => { const a = this.alvo(), q = this.cabe(a.x - b.fx * 1.6, a.z - b.fz * 1.6); b.x = q.x; b.z = q.z; this.zona(q.x, q.z, 2.9, .95, 1.3); }); });
      if (g === 'cava') return rep(1 + (f > 0), 3, () => { b.some = 2.5; b.segue = 1.5; this.manda('puf', { x: c2(b.x), z: c2(b.z) }); this.em(1.6, () => this.zona(b.x, b.z, 2.9, .9, 1.4)); this.em(2.5, () => this.manda('treme')); });
      if (g === 'pedra') { b.pedra = 2.8; rep(3, .9, () => this.onda(.9)); return 3; }
      if (g === 'cura') { b.cura = 3; b.corta = 0; this.manda('cura', { s: 3 }); return 3.2; }
      if (g === 'estouro') { b.pavio = 2.4; this.zona(b.x, b.z, 6.5, 2.4, 2); this.em(2.4, () => { this.manda('treme'); b.tonto = 3.5; this.manda('tonto'); }); return 6; }
      return 1;
    }
    passo(dt) {
      if (this.fim) return; this.t += dt; if ((this.resta -= dt) <= 0) return this.acaba('fugiu'); const b = this.b;
      for (const j of this.J.values()) if (j.on && this.t - j.visto > 40) this.larga(j);
      for (const k of ['some', 'pedra', 'tonto', 'pavio', 'molha']) b[k] = Math.max(0, b[k] - dt);
      if (b.queima > 0) { b.queima -= dt; b.tq = (b.tq || 0) - dt; const j = this.J.get(b.qj); if (b.tq <= 0 && j) { b.tq = .55; this.tira(j, Math.max(1, Math.round(b.qd)), 'q', j.n.el); if (this.fim) return; } }
      const prontas = this.ag.filter(a => (a.s -= dt) <= 0); for (const a of prontas) { this.ag.splice(this.ag.indexOf(a), 1); a.f(); }
      const f = b.hp > b.max * .6 || b.max <= 1 ? 0 : b.hp > b.max * .3 ? 1 : 2; if (f > b.fase) { b.fase = f; this.manda('fase', { f }); }
      if (b.vai) { const v = b.vai; v.t += dt; const k = Math.min(1, v.t / v.d); b.x = v.x0 + (v.x - v.x0) * k; b.z = v.z0 + (v.z - v.z0) * k; b.y = Math.sin(k * PI) * v.y; b.bate = v.bate; if (k >= 1) { b.vai = null; b.y = b.bate = 0; } }
      if (b.segue > 0) { b.segue -= dt; const a = this.perto().sort((p, q) => dist(p, b) - dist(q, b))[0]; if (a) { const d = dist(a, b) || 1, p = this.cabe(b.x + (a.x - b.x) / d * Math.min(d, 6.5 * dt), b.z + (a.z - b.z) / d * Math.min(d, 6.5 * dt)); b.x = p.x; b.z = p.z; } }
      if (b.cura > 0) { b.cura -= dt; if (b.corta > b.max * .012) { b.cura = 0; b.tonto = 2; b.t = 2.2; this.manda('cortou'); } else if (b.cura <= 0) { const n = Math.min(b.max - b.hp, b.max * .07); b.hp += n; this.manda('curou'); } }
      const l = this.perto(); if (!l.length) { b.q = 0; b.t = Math.max(b.t, 1); return; } // sem ninguém por perto ele espera, com a vida que tem
      b.t -= dt; if (b.t <= 0) b.t = this.golpear() + Math.max(.55, 1.35 - .3 * b.fase); else if (b.t < 1.3 && !b.vai && !b.some && b.tonto <= 0 && !b.cura) { b.q = 0; const a = l.sort((p, q) => dist(p, b) - dist(q, b))[0], d = dist(a, b); this.vira(a); if (d > 2) { const p = this.cabe(b.x + b.fx * this.c.vel * dt, b.z + b.fz * this.c.vel * dt); b.x = p.x; b.z = p.z; b.q = 1; } }
      // com mais gente, ele atinge mais lugares ao mesmo tempo
      if ((this.tx -= dt) <= 0) { this.tx = 3; for (let i = 0; i < Math.floor(l.length / 3); i++) { const a = this.alvo(); this.zona(a.x, a.z, 1.5, 1, 1); } }
    }
    foto() { const b = this.b; return [c2(b.x), c2(b.z), c2(b.y), Math.ceil(b.hp), Math.ceil(b.max), b.q, b.fase, (b.some > 0 ? 1 : 0) | (b.pedra > 0 ? 2 : 0) | (b.tonto > 0 ? 4 : 0) | (b.pavio > 0 ? 8 : 0) | (b.cura > 0 ? 16 : 0), b.bate || 0, this.perto().length, Math.round(this.resta), b.fx < 0 ? 1 : 0]; }
  }
  // quanto dói: cresce com o nível, para o novato aguentar alguns golpes e o veterano respeitar.
  // n: os números de quem apanha. Cada golpe tira pelo menos uma parte da vida que a pessoa tem de verdade, e a defesa só vale metade: quem renasceu volta ao nível 1 com muita vida, e antes nem sentia
  const forca = (cls, nivel, n) => { const f = (T.CLS[cls].hp + (nivel - 1) * 6) * (.16 + .011 * nivel); if (!n) return f; const parte = .2 + .16 * Math.min(1, (nivel + 40 * (n.ren | 0)) / 30), def = Math.min(.9, n.def || 0); return Math.max(f, n.hp * parte) * (1 - def / 2) / (1 - def); };
  // quem ajudou ganha. Uma em cada três vezes vem um item raro ou melhor; entre os 3 primeiros, com 4 ou mais na luta, sempre vem
  function premio(p, venceu, pos, de, sorte = Math.random) {
    const k = venceu ? 1 : .25, topo = venceu && de > 3 && pos <= 3, R = { xp: Math.round((20 + T.xpProx(p.nivel) * .18) * k), moedas: Math.round((40 + 6 * p.nivel) * k) };
    if (venceu && (topo || sorte() < 1 / 3)) R.item = T.sortearItem(Math.max(1, p.max), p.cls, sorte, 1); return R;
  }
  return { CICLO, FICA, LARGO, ALCANCE, LUGARES, TIPOS, CHAVES, ciclo, sortear, Colosso, forca, premio };
})();
if (typeof module !== 'undefined') module.exports = COLOSSOS;
