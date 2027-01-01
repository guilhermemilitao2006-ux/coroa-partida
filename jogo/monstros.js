// MONSTROS NOVOS: oito, cada um com um jeito próprio. Nas linhas abaixo, jeito diz o que ele faz de diferente:
// esporos: ao cair, solta uma nuvem que envenena. finge: parece enfeite até você chegar perto. cava: some na terra e sai embaixo de você.
// firme: apanhar não faz ele perder a vez de atacar. explode: corre até você e estoura. cura: cura os outros monstros. O ouriço atira espinhos para todos os lados (leque com abre).
const cogumelo = () => folhaTexto('m-cogumelo', [
  ['.....rrrrrr.....', '...rrrwwrrrrr...', '..rrrrwwrrrwwr..', '.rwwrrrrrrrwwrr.', '.rwwrrrrrrrrrrr.', '.RRRRRRRRRRRRRR.', '....cccccccc....', '....ckccccck....', '....ckccccck....', '....cccmmccc....', '.....cccccc.....', '.....CC..CC.....'],
  ['................', '................', '....rrrrrrrr....', '..rrrwwrrrrrrr..', '.rrrrwwrrrrwwrr.', '.rwwrrrrrrrwwrr.', 'rrwwrrrrrrrrrrrr', 'RRRRRRRRRRRRRRRR', '...ckccccccck...', '...ccccmmcccc...', '...cccccccccc...', '....CCC..CCC....']], { r: '#c8508a', R: '#8a2f60', w: '#ffe4f4', c: '#f4e4c0', C: '#c8a878', k: '#2a1626', m: '#a8405a' });
const vespa = () => folhaTexto('m-vespa', [
  ['....www...www...', '...wWWw..wWWw...', '...wWWWwwWWw....', '....wwWwwWw.....', '..k...yyyy..yy..', '.k..kkyykkyyyyy.', 'kkk.kkyykkyykry.', '.k..kkyykkyyyyy.', '......yyyy..yy..', '.....k..k.k.....', '................'],
  ['................', '................', '................', '..k...yyyy..yy..', '.k..kkyykkyyyyy.', 'kkk.kkyykkyykry.', '.k..kkyykkyyyyy.', '....wwWwwWw.yy..', '...wWWWwwWWw....', '...wWWw..wWWw...', '....www...www...']], { w: '#e8fbff', W: '#a8d8f0', y: '#ffc83a', k: '#2a1a26', r: '#ff3f4a' });
const espantalho = () => folhaTexto('m-espantalho', [
  ['.......hh.......', '......hhhh......', '.....hhhhhh.....', '...HHHHHHHHHH...', '.....ssssss.....', '.....skssks.....', '.....sszzss.....', 'pp...ssssss...pp', 'pprrrrrrrrrrrrpp', 'p..rrrbrrbrrr..p', '.....rrrrrr.....', '.....rrbrrr.....', '.....pprrpp.....', '......pbbp......', '.......bb.......', '.......bb.......'],
  ['......hh........', '.....hhhh.......', '....hhhhhh......', '..HHHHHHHHHH....', 'pp..ssssss....pp', 'pp..srssrs...ppp', '.rr.szzzzs..rrp.', '..rrssssssrrr...', '...rrrrrrrrr....', '....rrbrrbr.....', '....rrrrrrr.....', '....rrrbrrr.....', '....pprrrpp.....', '.....pbbbp......', '......bb........', '.......bb.......']], { h: '#a8743a', H: '#7a5028', s: '#f0d8a0', k: '#2a1626', z: '#a8303a', r: '#c8503a', b: '#6b4a2c', p: '#ffd86a' });
const toupeira = () => folhaTexto('m-toupeira', [
  ['.....yy.yy......', '....oooooo......', '...bbbbbbbbb....', '..bbbbbbbbbbb...', '.bbbkbbbbkbbbb..', '.bbbbbrrbbbbbb..', '.bbbbrrrrbbbbb..', '..bbbbwwbbbbb...', 'cc.bbbbbbbbb.cc.', 'cccbBBBBBBBbccc.', '.c.bBBBBBBBb.c..', '...bb.....bb....'],
  ['................', '.cc..yy.yy..cc..', 'cccboooooooobccc', '.cbbbbbbbbbbbbc.', '..bbkbbbbkbbbb..', '..bbbbrrbbbbbb..', '..bbbrrrrbbbbb..', '...bbbwwbbbbb...', '...bbbbbbbbb....', '...bBBBBBBBb....', '...bBBBBBBBb....', '....bb...bb.....']], { b: '#6a5a78', B: '#9a88a8', k: '#ffffff', r: '#ff9ab0', w: '#fff6e0', c: '#c8f0ff', o: '#e8a030', y: '#fff3a0' });
const bombaLodo = () => folhaTexto('m-bomba', [
  ['.........yy.....', '........ff......', '.......f........', '.....gggggg.....', '...gggwwgggggg..', '..gggwggggggggg.', '..gkkgggggkkggg.', '..gkwgggggkwggg.', '..ggggggggggggg.', '..gggkkkkkkgggg.', '...gGGGGGGGGgg..', '.....GGGGGG.....', '....g..gg..g....'],
  ['........yyy.....', '........yfy.....', '.......f........', '................', '....gggggggg....', '..ggggwwgggggg..', '.ggkkwgggggkkgg.', '.ggkwggggggkwgg.', '.gggggggggggggg.', '.ggggkkkkkkgggg.', '.gGGGGGGGGGGGGg.', '...GGGGGGGGGG...', '..g...g..g...g..']], { g: '#7a8a3a', G: '#56642a', w: '#dff08a', k: '#1f2410', f: '#c8a068', y: '#ff7a2a' });
const gargula = () => folhaTexto('m-gargula', [
  ['....c......c....', '....cc....cc....', '....ssssssss....', 'a...srssssrs...a', 'aa..ssssssss..aa', 'aaa.sskwwkss.aaa', 'aAaa.ssssss.aaAa', 'aAAasSSSSSSsaAAa', '.aAasSSSSSSsaAa.', '..aasSSSSSSsaa..', '....ssssssss....', '....ss....ss....', '...ccc....ccc...'],
  ['a...c......c...a', 'aa..cc....cc..aa', 'aAa.ssssssss.aAa', 'aAAasrssssrsaAAa', 'aAAAssssssssAAAa', '.aAAsskwwkssAAa.', '..aAassssssaAa..', '...asSSSSSSsa...', '....sSSSSSSs....', '....sSSSSSSs....', '....ssssssss....', '...ccc....ccc...', '................']], { s: '#8a88a8', S: '#6a6888', a: '#5a5878', A: '#a09ec0', c: '#d8d4f0', r: '#ff4a5a', k: '#1a1226', w: '#ffffff' });
const castical = () => folhaTexto('m-castical', [
  ['..f....f....f...', '..fo..foo...fo..', '..oo..oyo...oo..', '..ww..www...ww..', '..ww..www...ww..', '..ww..www...ww..', '.gggg.ggg..gggg.', '..ggggggggggg...', '.....gkgkg......', '......ggg.......', '......gpg.......', '......ggg.......', '....ggggggg.....', '...GGGGGGGGG....'],
  ['...f....f....f..', '..of..oof...of..', '..oo..oyo...oo..', '..ww..www...ww..', '..ww..www...ww..', '..ww..www...ww..', '.gggg.ggg..gggg.', '..ggggggggggg...', '.....gkgkg......', '.....gpppg......', '......ggg.......', '......ggg.......', '....ggggggg.....', '...GGGGGGGGG....']], { f: '#8affc0', o: '#4ae08a', y: '#ffffff', w: '#fff6e0', g: '#ffc83a', G: '#b8862a', k: '#2a1626', p: '#a8303a' });
const ourico = () => folhaTexto('m-ourico', [
  ['.......p........', '..p....p....p...', '...p..ppp..p....', '....ppPPPpp.....', '.p.pPPPPPPPp.p..', '..ppPPPPPPPpp...', '...PkkPPPkkP....', 'ppPPkwPPPkwPPpp.', '...PPPPPPPPP....', '..pPPPmmmPPPp...', '.p..PPPPPPP..p..', '...p.p.p.p.p....'],
  ['...p...p...p....', '....p..p..p.....', '.p...ppppp...p..', '..pppPPPPPppp...', '...pPPPPPPPp....', 'pppPPPPPPPPPppp.', '...PkkPPPkkP....', '..PPkwPPPkwPP...', 'ppPPPPPPPPPPPpp.', '...PPPmmmPPP....', '..p.PPPPPPP.p...', '.p...p.p.p...p..']], { p: '#c08aff', P: '#5a2f8a', k: '#ffffff', w: '#1a1226', m: '#ff8ab8' });
Object.assign(TIPOS, {
  cogumelo: { nome: 'Cogumelo bravo', hp: 58, dano: 10, vel: 2.2, xp: 13, moedas: 4, el: 'agua', fraco: 'fogo', f: cogumelo, esc: 1.25, pula: 1, jeito: 'esporos', cores: ['#c8508a', '#ffe4f4', '#f4e4c0'] },
  vespa: { nome: 'Vespa do bosque', hp: 46, dano: 10, vel: 4.1, xp: 12, moedas: 4, el: 'mata', fraco: 'raio', f: vespa, esc: 1.1, voa: .7, cores: ['#ffc83a', '#2a1a26', '#e8fbff'] },
  espantalho: { nome: 'Espantalho vivo', hp: 112, dano: 16, vel: 3.1, xp: 24, moedas: 9, el: 'mata', fraco: 'fogo', f: espantalho, esc: 1.45, jeito: 'finge', firme: 1, cores: ['#ffd86a', '#c8503a', '#a8743a'] },
  toupeira: { nome: 'Toupeira mineira', hp: 100, dano: 16, vel: 2.5, xp: 34, moedas: 11, el: 'mata', fraco: 'agua', f: toupeira, esc: 1.35, jeito: 'cava', firme: 1, cores: ['#6a5a78', '#9a88a8', '#8d7a5a'] },
  bomba: { nome: 'Bomba de lodo', hp: 120, dano: 20, vel: 3.4, xp: 44, moedas: 13, el: 'fogo', fraco: 'agua', f: bombaLodo, esc: 1.35, jeito: 'explode', firme: 1, cores: ['#7a8a3a', '#dff08a', '#ff7a2a'] },
  gargula: { nome: 'Gárgula', hp: 215, dano: 24, vel: 3.5, xp: 72, moedas: 20, el: 'fogo', fraco: 'raio', f: gargula, esc: 1.6, voa: 0, jeito: 'finge', firme: 1, cores: ['#8a88a8', '#a09ec0', '#ff4a5a'] },
  castical: { nome: 'Castiçal maldito', hp: 150, dano: 17, vel: 2.4, xp: 78, moedas: 21, el: 'mata', fraco: 'agua', f: castical, esc: 1.5, jeito: 'cura', tiro: { cor: '#8affc0', cor2: '#ffffff', v: 5.4, dano: .7 }, firme: 1, cores: ['#ffc83a', '#fff6e0', '#8affc0'] },
  ourico: { nome: 'Ouriço-do-mar', hp: 118, dano: 14, vel: 1.2, xp: 32, moedas: 10, el: 'agua', fraco: 'raio', f: ourico, esc: 1.35, tiro: { cor: '#c08aff', cor2: '#ffffff', v: 5, dano: .7, leque: 8, abre: PI / 4 }, firme: 1, cores: ['#c08aff', '#5a2f8a', '#ff8ab8'] },
});
const NINHOS_NOVOS = [
  ['cogumelo', 21, 46], ['cogumelo', 27, 38], ['cogumelo', 16, 27], ['cogumelo', 35, 36], ['vespa', 25, 26], ['vespa', 29, 25],
  ['vespa', 66, 30], ['vespa', 67, 32], ['espantalho', 61, 45], ['espantalho', 74, 42], ['espantalho', 58, 24], ['espantalho', 72, 13],
  ...[['toupeira', 24, 52], ['toupeira', 34, 59], ['toupeira', 23, 35], ['toupeira', 30, 46]].map(([t, x, y]) => [t, x, y + MY]),
  ...[['bomba', 11, 23], ['bomba', 37, 24], ['bomba', 24, 31], ['bomba', 12, 34], ['bomba', 24, 48], ['cogumelo', 39, 34]].map(([t, x, y]) => [t, x, y + PY]),
  ...[['gargula', 18, 46], ['gargula', 30, 46], ['gargula', 36, 54], ['gargula', 18, 32], ['castical', 24, 54], ['castical', 9, 48], ['castical', 26, 34]].map(([t, x, y]) => [t, x, y + CY]),
  ...[['ourico', 25, 46], ['ourico', 32, 56], ['ourico', 26, 32], ['ourico', 9, 26], ['ourico', 9, 56]].map(([t, x, y]) => [t, x, y + RY])];

// devolve true quando o jeito do monstro já cuidou deste instante inteiro
function jeitoMonstro(e, d, nx, nz, dt, vivo) {
  const j = e.T.jeito, M = e.g.corpo.material.color;
  if (j === 'finge' && e.est === 'calmo' && !(e.atordoa > 0)) { // parado como enfeite, sem barra e sem se mexer
    pose(e.g, e.x, e.z, 'd', 0, 0); e.tipo === 'gargula' ? M.setRGB(.72, .74, .8) : M.setRGB(.9, .86, .8); if (!vivo || d > 3.1) return true;
    e.est = 'persegue'; e.t = .55; flutua(e.x, 2.1, e.z, '!', '#ffe14a', 26); part(e.x, .8, e.z, e.T.cores, 20, { vel: 4 }); som(e.tipo === 'gargula' ? 'quebra' : 'some'); return true; }
  if (j === 'cava') { e.cdCava = (e.cdCava ?? 1) - dt;
    if (e.cava > 0) { e.cava -= dt; e.g.corpo.visible = false; e.queima = e.atordoa = 0; const sai = e.cava < .5;
      if (!sai && vivo) mover(e, nx * 5.2 * dt * Math.min(1, d), nz * 5.2 * dt * Math.min(1, d)); pose(e.g, e.x, e.z, 'd', 0, 0); if (Math.random() < .6) part(e.x, .15, e.z, ['#8d7a5a', '#6a5a48', '#b09a78'], 2, { vel: 1.6, vy: 2.4, area: .3 });
      if (sai && !e.avisa) { e.avisa = 1; anel(e.x, e.z, 1.35, '#ff5a4a', .5, { cheio: 1, op: .45, pisca: 1 }); }
      if (e.cava <= 0) { e.cava = 0; e.avisa = 0; e.cdCava = rnd(5, 3.5); e.est = 'persegue'; e.t = 1; e.g.corpo.visible = true; part(e.x, .4, e.z, ['#8d7a5a', '#6a5a48', '#c8f0ff'], 26, { vel: 4, vy: 6 }); som('quebra'); if (vivo && dist(e, P) < 1.6) ferirP(e.dano * 1.2, e); } return true; }
    if (vivo && e.est === 'persegue' && !(e.atordoa > 0) && e.cdCava <= 0 && d > 2.4 && d < 8) { e.cava = 1.5; e.avisa = 0; som('some'); part(e.x, .3, e.z, ['#8d7a5a', '#6a5a48'], 20, { vel: 3, vy: 4 }); return true; } }
  if (j === 'explode') { if (e.atordoa > 0 || !vivo) { e.pavio = 0; e.g.corpo.scale.setScalar(1).multiplyScalar(e.elite ? 1.28 : 1); return false; } /* atordoar apaga o pavio */
    if (e.pavio > 0) { e.pavio -= dt; const k = 1 - e.pavio / .9; e.g.corpo.scale.setScalar((1 + k * .35) * (e.elite ? 1.28 : 1)); pose(e.g, e.x + Math.sin(tempo * 60) * .05, e.z, 'd', 4, 0); Math.floor(k * 10) % 2 ? M.setRGB(3, 1.4, .8) : M.setRGB(1, 1, 1); if (e.pavio <= 0) estouraBomba(e); return true; }
    if (e.est !== 'calmo' && d < 1.5) { e.pavio = .9; som('bloqueio'); anel(e.x, e.z, 2.3, '#ff5a2a', .9, { cheio: 1, op: .4, pisca: 1 }); return true; } if (e.est === 'persegue') e.t = Math.max(e.t, .1); /* nunca dá o bote comum */ }
  if (j === 'cura' && vivo && e.est !== 'calmo' && !(e.atordoa > 0) && (e.cdCura = (e.cdCura ?? 2) - dt) <= 0) { const l = inimigos.filter(o => o !== e && o.hp > 0 && o.hp < o.max && dist(o, e) < 5.5); e.cdCura = l.length ? 4.5 : .6; if (l.length) { anel(e.x, e.z, 5.5, '#4ae08a', .5, { op: .5 }); som('cura'); for (const o of l) { const n = Math.min(o.max - o.hp, o.max * .2); o.hp += n; o.mostra = 3; flutua(o.x, 2, o.z, '+' + Math.round(n), '#7dff9a'); part(o.x, .8, o.z, ['#8affc0', '#fff'], 10, { vy: 3, g: 0, vel: 1 }); } } }
  return false;
}
// a bomba que estoura sozinha não dá experiência: vale a pena derrubar antes
function estouraBomba(e) {
  part(e.x, .7, e.z, ['#7a8a3a', '#dff08a', '#ff7a2a', '#fff'], 46, { vel: 7, vy: 6 }); anel(e.x, e.z, 2.3, '#ff7a2a', .35, { cheio: 1, op: .7 }); som('quebra'); tremor = Math.max(tremor, .25); if (dist(e, P) < 2.4) ferirP(e.dano * 1.4, e);
  e.hp = 0; if (e.ninho) { e.ninho.e = null; e.ninho.cd = 40; } sumir(e.g); const i = inimigos.indexOf(e); if (i >= 0) inimigos.splice(i, 1);
}
const esporos = [];
function soltaEsporos(e) { esporos.push({ x: e.x, z: e.z, v: 3, t: .3 }); anel(e.x, e.z, 1.6, '#c86ac0', 3, { cheio: 1, op: .3, pisca: 0 }); }
function atualizarEsporos(dt) { for (let i = esporos.length - 1; i >= 0; i--) { const s = esporos[i]; s.v -= dt; s.t -= dt; if (Math.random() < .4) part(s.x, .4, s.z, ['#ffb0e0', '#c8508a', '#ffe4f4'], 1, { vel: .5, vy: 1, g: -.4, area: 1.3, vida: .9 }); if (s.t <= 0 && dist(s, P) < 1.6 && modo === 'jogo' && !torre) { s.t = .5; envenenar(1.6); } if (s.v <= 0) esporos.splice(i, 1); } }
