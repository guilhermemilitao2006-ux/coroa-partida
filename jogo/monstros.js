// GIGANTES NA TELA: desenho, golpes que acertam o herói, barra de vida, avisos e prêmio. As contas da luta ficam em colossos.js.
// O mesmo motor roda no servidor (online, com todo mundo) e aqui (solo).
// aumenta o desenho 4 vezes sem borrar: arredonda os cantos e depois dá volume, clareando em cima e escurecendo embaixo
function dobra(c) {
  const w = c.width, h = c.height, a = new Uint32Array(c.getContext('2d').getImageData(0, 0, w, h).data.buffer), o = tela(w * 2, h * 2), g = o.getContext('2d'), I = g.createImageData(w * 2, h * 2), b = new Uint32Array(I.data.buffer), v = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : a[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = v(x, y), A = v(x, y - 1), B = v(x + 1, y), C = v(x - 1, y), D = v(x, y + 1), k = y * 4 * w + x * 2; b[k] = C === A && C !== D && A !== B ? A : p; b[k + 1] = A === B && A !== C && B !== D ? B : p; b[k + w * 2] = D === C && D !== B && C !== A ? C : p; b[k + w * 2 + 1] = B === D && B !== A && D !== C ? D : p; }
  g.putImageData(I, 0, 0); return o;
}
function volume(c) {
  const w = c.width, h = c.height, g = c.getContext('2d'), I = g.getImageData(0, 0, w, h), d = I.data, s = d.slice(), fora = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return true; const k = (y * w + x) * 4; return s[k + 3] < 99 || s[k] + s[k + 1] + s[k + 2] < 110; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (fora(x, y)) continue; const k = (y * w + x) * 4, cima = fora(x - 2, y - 3) || fora(x, y - 4), baixo = fora(x + 2, y + 3) || fora(x, y + 5), q = cima && !baixo ? 1.16 : baixo && !cima ? .76 : (x + y) % 2 && y > h * .62 ? .9 : 1; for (let i = 0; i < 3; i++) d[k + i] = Math.min(255, s[k + i] * q + (q > 1 ? 10 : 0)); }
  g.putImageData(I, 0, 0); return c;
}
function desenhoGig(chave, quadros, pal) {
  const k = 'gig-' + chave; if (cacheSprite[k]) return cacheSprite[k]; const c = quadros.map(q => volume(dobra(dobra(deTexto(q, pal, true))))), t = c.map(x => tex(x)), s = [t[0], t[1], t[0], t[1], t[1]]; return cacheSprite[k] = { d: s, u: s, r: s, l: s, tela: c[0], w: c[0].width, h: c[0].height };
}
const DESENHO_GIG = {
  cogumelo: () => desenhoGig('cogumelo', [
  ['.....rrrrrr.....', '...rrrwwrrrrr...', '..rrrrwwrrrwwr..', '.rwwrrrrrrrwwrr.', '.rwwrrrrrrrrrrr.', '.RRRRRRRRRRRRRR.', '....cccccccc....', '....ckcccckc....', '....ckcccckc....', '....cccmmccc....', '.....cccccc.....', '.....CC..CC.....'],
  ['................', '................', '....rrrrrrrr....', '..rrrwwrrrrrrr..', '.rrrrwwrrrrwwrr.', '.rwwrrrrrrrwwrr.', 'rrwwrrrrrrrrrrrr', 'RRRRRRRRRRRRRRRR', '...ckccccccck...', '...ccccmmcccc...', '...cccccccccc...', '....CCC..CCC....']], { r: '#c8508a', R: '#8a2f60', w: '#ffe4f4', c: '#f4e4c0', C: '#c8a878', k: '#2a1626', m: '#a8405a' }),
  vespa: () => desenhoGig('vespa', [
  ['....www...www...', '...wWWw..wWWw...', '...wWWWwwWWw....', '....wwWwwWw.....', '..k...yykk..yy..', '.k..kkyykkyyyyy.', 'kkk.kkyykkyykry.', '.k..kkyykkyyyyy.', '......yykk..yy..', '.....k..k.k.....', '................'],
  ['................', '................', '................', '..k...yykk..yy..', '.k..kkyykkyyyyy.', 'kkk.kkyykkyykry.', '.k..kkyykkyyyyy.', '....wwWwwWw.yy..', '...wWWWwwWWw....', '...wWWw..wWWw...', '....www...www...']], { w: '#e8fbff', W: '#a8d8f0', y: '#ffc83a', k: '#6a3a2a', r: '#ff3f4a' }),
  espantalho: () => desenhoGig('espantalho', [
  ['.......hh.......', '......hhhh......', '.....hhhhhh.....', '...HHHHHHHHHH...', '.....ssssss.....', '.....skssks.....', '.....sszzss.....', 'pp...ssssss...pp', 'pprrrrrrrrrrrrpp', 'p..rrrbrrbrrr..p', '.....rrrrrr.....', '.....rrbrrr.....', '.....pprrpp.....', '......pbbp......', '.......bb.......', '.......bb.......'],
  ['......hh........', '.....hhhh.......', '....hhhhhh......', '..HHHHHHHHHH....', 'pp..ssssss....pp', 'pp..srssrs...ppp', '.rr.szzzzs..rrp.', '..rrssssssrrr...', '...rrrrrrrrr....', '....rrbrrbr.....', '....rrrrrrr.....', '....rrrbrrr.....', '....pprrrpp.....', '.....pbbbp......', '......bb........', '.......bb.......']], { h: '#a8743a', H: '#7a5028', s: '#f0d8a0', k: '#2a1626', z: '#a8303a', r: '#c8503a', b: '#6b4a2c', p: '#ffd86a' }),
  toupeira: () => desenhoGig('toupeira', [
  ['.....yy.yy......', '....oooooo......', '...bbbbbbbbb....', '..bbbbbbbbbbb...', '.bbbkbbbbkbbbb..', '.bbbbbrrbbbbbb..', '.bbbbrrrrbbbbb..', '..bbbbwwbbbbb...', 'cc.bbbbbbbbb.cc.', 'cccbBBBBBBBbccc.', '.c.bBBBBBBBb.c..', '...bb.....bb....'],
  ['................', '.cc..yy.yy..cc..', 'cccboooooooobccc', '.cbbbbbbbbbbbbc.', '..bbkbbbbkbbbb..', '..bbbbrrbbbbbb..', '..bbbrrrrbbbbb..', '...bbbwwbbbbb...', '...bbbbbbbbb....', '...bBBBBBBBb....', '...bBBBBBBBb....', '....bb...bb.....']], { b: '#6a5a78', B: '#9a88a8', k: '#ffffff', r: '#ff9ab0', w: '#fff6e0', c: '#c8f0ff', o: '#e8a030', y: '#fff3a0' }),
  bomba: () => desenhoGig('bomba', [
  ['.........yy.....', '........ff......', '.......f........', '.....gggggg.....', '...gggwwgggggg..', '..gggwggggggggg.', '..gkkgggggkkggg.', '..gkwgggggkwggg.', '..ggggggggggggg.', '..gggkkkkkkgggg.', '...gGGGGGGGGgg..', '.....GGGGGG.....', '....g..gg..g....'],
  ['........yyy.....', '........yfy.....', '.......f........', '................', '....gggggggg....', '..ggggwwgggggg..', '.ggkkwgggggkkgg.', '.ggkwggggggkwgg.', '.gggggggggggggg.', '.ggggkkkkkkgggg.', '.gGGGGGGGGGGGGg.', '...GGGGGGGGGG...', '..g...g..g...g..']], { g: '#7a8a3a', G: '#56642a', w: '#dff08a', k: '#1f2410', f: '#c8a068', y: '#ff7a2a' }),
  gargula: () => desenhoGig('gargula', [
  ['....c......c....', '....cc....cc....', '....ssssssss....', 'a...srssssrs...a', 'aa..ssssssss..aa', 'aaa.sskwwkss.aaa', 'aAaa.ssssss.aaAa', 'aAAasSSSSSSsaAAa', '.aAasSSSSSSsaAa.', '..aasSSSSSSsaa..', '....ssssssss....', '....ss....ss....', '...ccc....ccc...'],
  ['a...c......c...a', 'aa..cc....cc..aa', 'aAa.ssssssss.aAa', 'aAAasrssssrsaAAa', 'aAAAssssssssAAAa', '.aAAsskwwkssAAa.', '..aAassssssaAa..', '...asSSSSSSsa...', '....sSSSSSSs....', '....sSSSSSSs....', '....ssssssss....', '...ccc....ccc...', '................']], { s: '#8a88a8', S: '#6a6888', a: '#5a5878', A: '#a09ec0', c: '#d8d4f0', r: '#ff4a5a', k: '#1a1226', w: '#ffffff' }),
  castical: () => desenhoGig('castical', [
  ['..f....f....f...', '..fo..foo...fo..', '..oo..oyo...oo..', '..ww..www...ww..', '..ww..www...ww..', '..ww..www...ww..', '.gggg.ggg..gggg.', '..ggggggggggg...', '.....gkgkg......', '......ggg.......', '......gpg.......', '......ggg.......', '....ggggggg.....', '...GGGGGGGGG....'],
  ['...f....f....f..', '..of..oof...of..', '..oo..oyo...oo..', '..ww..www...ww..', '..ww..www...ww..', '..ww..www...ww..', '.gggg.ggg..gggg.', '..ggggggggggg...', '.....gkgkg......', '.....gpppg......', '......ggg.......', '......ggg.......', '....ggggggg.....', '...GGGGGGGGG....']], { f: '#8affc0', o: '#4ae08a', y: '#ffffff', w: '#fff6e0', g: '#ffc83a', G: '#b8862a', k: '#2a1626', p: '#a8303a' }),
  ourico: () => desenhoGig('ourico', [
  ['.......p........', '..p....p....p...', '...p..ppp..p....', '....ppPPPpp.....', '.p.pPPPPPPPp.p..', '..ppPPPPPPPpp...', '...PkkPPPkkP....', 'ppPPkwPPPkwPPpp.', '...PPPPPPPPP....', '..pPPPmmmPPPp...', '.p..PPPPPPP..p..', '...p.p.p.p.p....'],
  ['...p...p...p....', '....p..p..p.....', '.p...ppppp...p..', '..pppPPPPPppp...', '...pPPPPPPPp....', 'pppPPPPPPPPPppp.', '...PkkPPPkkP....', '..PPkwPPPkwPP...', 'ppPPPPPPPPPPPpp.', '...PPPmmmPPP....', '..p.PPPPPPP.p...', '.p...p.p.p...p..']], { p: '#c08aff', P: '#5a2f8a', k: '#ffffff', w: '#1a1226', m: '#ff8ab8' }),
};
const TAM_GIG = 1.5, ALTO_GIG = { vespa: .9 }, LADO_GIG = { vespa: 1 };
ICONES.gigante = [['k.k..k.k', 'kkkkkkkk', 'krkkkkrk', 'kkrkkrkk', 'kkkkkkkk', 'kwkwwkwk', 'kkkkkkkk', '.kkkkkk.'], { k: '#a07ad8', r: '#ff4a5a', w: '#fff' }];
let gig = null, avisoGig = -1, premGig = null, gigVisto = 0; // gig: o gigante que está no mapa agora. luta: o motor, só no solo
const pocasGig = [];
const lugarGig = l => ({ floresta: 'na Floresta', bosque: 'no Bosque de Outono', campos: 'nos Campos Dourados', cogus: 'no Vale dos Cogumelos', deserto: 'no Deserto Dourado', lago: 'no Lago do Coração', neve: 'na Serra Branca', cinzas: 'nas Terras de Cinza' })[lugarDe(...COLOSSOS.LUGARES[l])], danoGig = m => COLOSSOS.forca({ hp: vidaMax(), def: bonus('def') }, m), naSuperficie = () => !torre && !pesa && zonaDe(P.z) === 'mata';
const pertoGig = (d = COLOSSOS.ALCANCE) => !!gig && !gig.fim && naSuperficie() && Math.hypot(P.x - gig.cx, P.z - gig.cz) < d + 1.5;
function chegaGig(n, tipo, lugar, luta) {
  tiraGig(); const [cx, cz] = COLOSSOS.LUGARES[lugar], c = COLOSSOS.TIPOS[tipo]; gig = { n, tipo, lugar, c, cx, cz, luta, gigante: 1, T: { nome: c.nome, el: '', fraco: c.f[0], cores: [c.cor, c.cor2, '#fff'] }, est: 'persegue', x: cx, z: cz, r: 1.9, hp: 1, max: 1, ax: cx, az: cz, y: 0, q: 0, fase: 0, m: 0, bate: 0, n2: 0, flash: 0, atordoa: 0, molha: 0, queima: 0, lento: 0, vx: 0, vz: 0, mostra: 0, tipA: 0 };
  gig.g = sprite(DESENHO_GIG[tipo](), TAM_GIG); gig.g.visible = false;
  if (S.falou && avisoGig !== n) { avisoGig = n; if (!torre && modo === 'jogo' && !chefe.ativo) { som('grito'); aviso(`${c.nome} apareceu ${lugarGig(lugar)}! Força recomendada: ${milhar(COLOSSOS.PEDE)}`); } }
}
function tiraGig() { if (gig) sumir(gig.g); gig = null; pocasGig.length = 0; if (!chefe.ativo && !torre) $('#chefe').hidden = true; }
function fotoGig(f) { if (!gig) return; const [x, z, y, hp, max, q, fase, m, bate, n2, , esq] = f; Object.assign(gig, { ax: x, az: z, y, hp, max, q, fase, m, bate, n2, esq }); gig.T.fraco = gig.c.f[fase]; if (Math.hypot(gig.x - x, gig.z - z) > 7) { gig.x = x; gig.z = z; } }

// ---------- o que cada aviso do motor faz nesta tela
const pegaP = (m, de, e) => { const h = P.hp; ferirP(danoGig(m), de); if (P.hp < h && e === 'veneno') envenenar(2.5); };
const COR_EFEITO = { veneno: '#c86ac0', fogo: '#ff8a3a', lama: '#8a7a3a' };
const NO_GIG = {
  zona(o) { const c = COR_EFEITO[o.e] || '#ff3b3b'; anel(o.x, o.z, o.r, c, o.s, { cheio: 1, op: o.r > 5 ? .32 : .48, pisca: 1, fim: () => { if (!gig) return; part(o.x, .4, o.z, [gig.c.cor, gig.c.cor2, '#fff'], Math.min(40, 8 + o.r * 6), { vel: 2 + o.r * 1.3, vy: 5 }); if (o.r > 2) { som('quebra'); tremor = Math.max(tremor, .2); } if (naSuperficie() && Math.hypot(P.x - o.x, P.z - o.z) < o.r + .15) pegaP(o.m, o, o.e); if (o.e) { pocasGig.push({ x: o.x, z: o.z, r: o.r * .9, v: 4.5, t: 0, e: o.e }); anel(o.x, o.z, o.r * .9, c, 4.5, { cheio: 1, op: .34 }); } } }); },
  faixa(o) { const d = Math.hypot(o.x2 - o.x, o.z2 - o.z), a = Math.atan2(o.x2 - o.x, o.z2 - o.z), m = new THREE.Mesh(new THREE.PlaneGeometry(3, d + 2.4), new THREE.MeshBasicMaterial({ color: '#ff3b3b', transparent: true, opacity: .45, side: THREE.DoubleSide, depthWrite: false })); m.rotation.set(-PI / 2, 0, a); m.position.set((o.x + o.x2) / 2, .08, (o.z + o.z2) / 2); cena.add(m); efeitos.push({ m, v: o.s, t: o.s, op: .45, pisca: 1 }); },
  tiros(o) { som('some'); for (let i = 0; i < o.n; i++) { const a = o.a + (i - (o.n - 1) / 2) * o.p; tiro(o.x + Math.sin(a) * 1.3, o.z + Math.cos(a) * 1.3, Math.sin(a), Math.cos(a), o.v, { dono: 'e', dano: danoGig(o.m), cor: gig.c.cor, cor2: '#ffffff', r: .28, vida: 2, tam: .42 }); } },
  onda(o) { const e = anel(o.x, o.z, 1, '#ffd08a', 1.8, { op: .8 }); gig.ondas = (gig.ondas || []).filter(w => w.r < 10); gig.ondas.push({ x: o.x, z: o.z, r: .6, m: o.m, e, pegou: 0 }); som('quebra'); tremor = Math.max(tremor, .2); },
  treme() { tremor = Math.max(tremor, .35); som('quebra'); part(gig.ax, .3, gig.az, ['#8d7a5a', '#cbb98a', gig.c.cor], 34, { vel: 5, vy: 5, area: 1.2 }); },
  puf(o) { som('some'); part(o.x, 1, o.z, [gig.c.cor, gig.c.cor2, '#fff'], 40, { vel: 4, vy: 4, area: 1 }); }, golpe() { }, tonto() { aviso('Ficou tonto! Ataquem agora'); },
  fase(o) { som('grito'); tremor = .4; part(gig.x, 2, gig.z, [gig.c.cor, '#ff4a5a', '#fff'], 60, { vel: 7, vy: 6 }); aviso(o.f === 2 ? `${gig.c.nome} está furioso!` : `${gig.c.nome} ficou mais rápido`); },
  cura(o) { anel(gig.ax, gig.az, 3, '#5affa0', o.s, { op: .7, pisca: 1 }); aviso('Ele está se curando: batam para cortar!'); }, curou() { som('cura'); flutua(gig.x, 5, gig.z, 'Curou!', '#7dff9a', 24); }, cortou() { som('quebra'); flutua(gig.x, 5, gig.z, 'Cura cortada!', '#ffe27a', 24); part(gig.x, 2, gig.z, ['#8affc0', '#fff'], 40, { vel: 6 }); },
  dano(o) { flutua(gig.x + rnd(.9, -.9), rnd(4.4, 3) + gig.y, gig.z, ({ f: 'Fraqueza! ', c: 'Condutor! ', k: 'Crítico! ' }[o.k] || '') + o.d, o.k === 'p' ? '#9a98b0' : o.el ? ELEM[o.el].cor : '#fff', o.k && o.k !== 'q' ? 21 : 17); if (o.k === 'k') conta('critico'); },
  fim(o) { gig.fim = o.r; pocasGig.length = 0; if (pertoGig2()) { if (o.r === 'venceu') { tremor = .9; som('grito'); part(gig.x, 1.6, gig.z, [gig.c.cor, gig.c.cor2, '#fff', '#ffe27a'], 160, { vel: 9, vy: 9, area: 1.2 }); anel(gig.x, gig.z, 5, '#ffe27a', .8, { cresce: 1 }); } else { som('some'); part(gig.x, 2, gig.z, [gig.c.cor, '#fff'], 70, { vel: 5, vy: 8 }); aviso(`${gig.c.nome} foi embora`); } } gig.g.visible = false; if (gig.luta && o.r) premiaSoloGig(o.r === 'venceu'); },
};
const pertoGig2 = () => !!gig && naSuperficie() && dist(gig, P) < 24;
// o golpe do herói: o motor confere e devolve o número que aparece
function ferirGig(e, d, o) {
  if (e.fim || e.m & 1) return; if (e.luta) e.luta.golpe('eu', d, o); else if (rede) rede.envia({ t: 'gig', d: Math.round(d * 10) / 10, el: o.el, q: o.queima ? 1 : 0, m: o.molha ? 1 : 0 });
  if (o.aj) { part(e.x, 1.4, e.z + .8, '#fff', 3); P.esp = Math.min(100, P.esp + .8); } else if (!o.dot) { part(e.x, 1.4, e.z + .8, ['#fff', o.el ? ELEM[o.el].cor : '#fff'], 7); som('acerto'); e.flash = .1; P.esp = Math.min(100, P.esp + 3); if (!rede) congelar = Math.max(congelar, .03); }
}
const alvoGig = () => gig && !gig.fim && !(gig.m & 1) && gig.g.visible && naSuperficie() ? [gig] : [];

// ---------- prêmio
function premiaSoloGig(v) {
  const L = gig.luta; S.gig = gig.n; if (!L.ajudou('eu')) return salvar(); const R = COLOSSOS.premio({ nivel: S.nivel, cls: S.cls, max: S.torre.max }, v, 1, 1); S.moedas += R.moedas; ganharXp(R.xp); if (R.item) TORRE.guardarItem(S, S.tItens, R); registrarItens(); if (v) contaPasse('gigante'); salvar(); premGig = { ...R, v, nome: gig.c.nome, l: [], t: 1.6 };
}
function painelGig(R) {
  const eq = R.item && S.eq[R.item.t] !== 't-' + R.item.i; painel('gigfim', `<div class="gduas${R.l.length > 1 ? ' tem' : ''}"><div>${R.v ? img('gigante', 'g') : ''}<h2>${R.v ? `${R.nome} caiu!` : `${R.nome} foi embora`}</h2>${R.ja ? '<p>Você já tinha ganhado o prêmio deste gigante.</p>' : R.pouco ? '<p>Você ajudou pouco nesta luta, então não teve prêmio. Ataque mais na próxima.</p>' : `${R.item ? cartaItem(R.item) : ''}<p class="num">+${R.xp} de experiência, +${R.moedas} moedas</p>${eq ? `<button class="b2" id="eqp" data-r="equipa" data-v="${R.item.i}">Usar agora</button>` : ''}${htmlVaga(R)}${R.v ? '' : '<p>O tempo acabou. Fique mais forte ou chame jogadores fortes.</p>'}`}</div>${R.l.length > 1 ? `<div><h3>Quem mais ajudou</h3><ol class="placar">${R.l.map((l, i) => `<li class="${i + 1 === R.pos ? 'eu' : ''}"><b>${i + 1}º ${limpo(l[0])}</b><span>${Math.max(1, Math.round(l[1] / R.soma * 100))}%</span></li>`).join('')}</ol></div>` : ''}</div><button class="b1" data-a="fechar">Continuar</button>`);
}

// ---------- a cada instante
function passoGig(dt, dL) {
  if (modo === 'titulo' || modo === 'criar') { if (gig) tiraGig(); premGig = null; return; }
  if (!rede) { // solo: o próprio aparelho sorteia e move o gigante
    const k = COLOSSOS.ciclo(relogioMundo()); if (gig && (!gig.luta || gig.n !== k.n || !k.aberto) && !gig.fim) { if (gig.luta) { gig.luta.acaba('fugiu'); gig.luta.ev.splice(0).forEach(o => NO_GIG[o.t](o)); } else tiraGig(); }
    if (S.falou && !(navigator.webdriver && !window.comGig) /* os testes de outras partes rodam sem gigante */ && k.aberto && S.gig !== k.n && gig?.n !== k.n && !torre) { const q = COLOSSOS.sortear(Math.random, gigVisto); gigVisto = q; chegaGig(k.n, q.tipo, q.lugar, new COLOSSOS.Colosso(q.tipo, q.lugar, { confia: 1, resta: k.resta })); }
    if (gig?.luta && !gig.fim && modo === 'jogo' && !torre) { const L = gig.luta; L.poe('eu', P.x, P.z, naSuperficie(), meusNumeros(), S.nome, P.fumaca > 0); L.passo(dL); fotoGig(L.foto()); L.resta = Math.max(.01, k.resta); for (const o of L.ev.splice(0)) NO_GIG[o.t](o); }
  } else if (gig?.luta) tiraGig();
  if (premGig && modo === 'jogo' && !torre && (premGig.t -= dt) <= 0) { const R = premGig; premGig = null; painelGig(R); }
  if (rede && gig) { const v = modo === 'jogo' ? 1 : 0; if (v !== gig.vivo) { gig.vivo = v; rede.envia({ t: 'gig', v }); } }
  const p = pertoGig(); if (!chefe.ativo && !torre) { const c = $('#chefe'); if (c.hidden === p) { c.hidden = !p; gig && (gig.h = ''); } if (p) barraGig(); }
  if (!gig || gig.fim) return; const e = gig, d = dist(e, P), ve = naSuperficie() && d < 26; e.g.visible = ve && !(e.m & 1); if (!ve) return;
  if (p && !e.tipA && modo === 'jogo') { e.tipA = 1; som('grito'); aviso(minhaForca() < COLOSSOS.PEDE / 2 ? 'Cuidado: ele é muito mais forte que você!' : e.c.diz); }
  const s = rede ? 1 - Math.exp(-dt * 12) : 1; e.x += (e.ax - e.x) * s; e.z += (e.az - e.z) * s; e.flash -= dt;
  // os monstros comuns saem de perto, para a luta ficar limpa
  if (!rede) for (const n of ninhos) if (Math.hypot(n.x - e.cx, n.z - e.cz) < 8.5) { n.cd = Math.max(n.cd, 12); if (n.e && n.e.est === 'calmo' && !n.e.caca && n.e.hp > 0) { part(n.e.x, .6, n.e.z, '#fff', 8); sumir(n.e.g); inimigos.splice(inimigos.indexOf(n.e), 1); n.e = null; } }
  const M = e.g.corpo.material.color, br = e.q === 4; pose(e.g, e.x + (e.m & 8 ? Math.sin(tempo * 60) * .09 : 0), e.z, 'd', br ? 4 : Math.floor(tempo * (e.q ? 6 : 3)) % 2, e.y + (ALTO_GIG[e.tipo] || 0) + (ALTO_GIG[e.tipo] ? Math.sin(tempo * 5) * .2 : 0)); const inc = 1 + Math.sin(tempo * 2.4) * .018, lado = LADO_GIG[e.tipo] && e.esq ? -1 : 1, pv = e.m & 8 ? 1.12 + Math.sin(tempo * 20) * .06 : 1; e.g.corpo.scale.set(lado * (2 - inc) * pv * TAM_GIG, inc * 1.06 * pv * TAM_GIG, TAM_GIG); e.g.corpo.material.side = THREE.DoubleSide;
  e.flash > 0 ? M.setRGB(2.4, 2.4, 2.4) : e.m & 8 ? (Math.floor(tempo * 12) % 2 ? M.setRGB(2.4, 1.1, .7) : M.setRGB(1, 1, 1)) : e.m & 2 ? M.setRGB(.55, .56, .6) : e.m & 16 ? M.setRGB(.8, 1.5, 1) : e.m & 4 ? M.setRGB(.75, .75, .95) : e.fase === 2 ? M.setRGB(1.25, .86, .82) : M.setRGB(1, 1, 1);
  if (e.m & 4 && Math.random() < .3) part(e.x, 4.6, e.z, '#ffe27a', 1, { vy: .6, g: 0, area: 1 }); if (e.fase && Math.random() < .25 * e.fase) part(e.x, 1, e.z, [e.c.cor, '#ff6a4a'], 1, { vy: 2.4, g: -.5, vel: .7, area: 1.3 });
  if (e.m & 1 && e.tipo === 'toupeira') part(e.ax, .2, e.az, ['#8d7a5a', '#6a5a48', '#b09a78'], 2, { vel: 1.8, vy: 3, area: .6 });
  if (modo !== 'jogo') return;
  if (e.bate && d < 2.1) pegaP(e.bate, e); else if (!(e.m & 1) && e.y < .5 && d < 1.5 && d > .01) mover(P, (P.x - e.x) / d * 3 * dt, (P.z - e.z) / d * 3 * dt);
  for (const o of e.ondas || []) { o.r += 5.4 * dL; if (o.e.m) o.e.m.scale.setScalar(Math.max(.01, o.r)); if (!o.pegou && Math.abs(Math.hypot(P.x - o.x, P.z - o.z) - o.r) < .35 && o.r < 10) { o.pegou = 1; pegaP(o.m, o); } }
  for (let i = pocasGig.length - 1; i >= 0; i--) { const o = pocasGig[i]; o.v -= dL; o.t -= dL; if (Math.random() < .2) part(o.x, .3, o.z, COR_EFEITO[o.e], 1, { vel: .4, vy: 1.3, g: -.2, area: o.r * .7 }); if (o.v <= 0) { pocasGig.splice(i, 1); continue; } if (Math.hypot(P.x - o.x, P.z - o.z) > o.r) continue; if (o.e === 'veneno') envenenar(1.6); else if (o.e === 'lama') P.preso = Math.max(P.preso || 0, .05); else if (o.t <= 0) { o.t = .7; const i = P.inv; ferirP(danoGig(.2)); if (i <= 0 && P.hp > 0 && modo === 'jogo' && P.inv < .7) P.inv = 0; /* a queimadura não protege do próximo golpe */ } }
}
function barraGig() {
  const e = gig, t = e.m & 4 ? 'Tonto!' : e.m & 16 ? 'Bata para cortar a cura!' : e.m & 2 ? 'Virou pedra' : `Teme ${img(e.c.f[e.fase])}${e.n2 > 1 ? ` ${e.n2} lutando` : ''}`, h = [e.hp, e.max, t].join(); if (h === e.h) return; e.h = h; $('#arm').hidden = true; $('#vidac i').style.width = Math.max(0, e.hp / e.max * 100) + '%'; $('#chefe b').textContent = e.c.nome; $('#fraq').innerHTML = t;
}
// mensagens do servidor
function redeGig(m) {
  if (m.e === 'on') { if (gig?.n !== m.n || gig.tipo !== m.k) chegaGig(m.n, m.k, m.l); } else if (m.e === 'off') { if (gig && !gig.fim) NO_GIG.fim({ r: m.r }); } else if (m.e === 'f' && gig && !gig.fim) { fotoGig(m.f); if (naSuperficie()) for (const o of m.ev) NO_GIG[o.t]?.(o); } else if (m.e === 'p') { premGig = { ...m.r, t: 1.6 }; if (m.r.v && !m.r.pouco && !m.r.ja) contaPasse('gigante'); }
}
