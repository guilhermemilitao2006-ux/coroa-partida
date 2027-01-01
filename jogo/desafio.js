// DIFICULDADE: quanto os inimigos da história aguentam e batem. Cada região é mais dura que a anterior,
// e tudo acompanha a força real do herói (arma, forja, atributos, poder), para um bom equipamento ajudar sem deixar a luta sem graça.
// f e v: força e resistência esperadas de quem chega ali; hp e dano: dureza dos monstros; chefe: vida do chefe; ritmo: pressa do chefe; elite: chance de monstro de elite
const DESAFIO = {
  mata: { f: 1.6, v: 150, hp: 1.15, dano: 1.1, chefe: 2200, golpe: 16, ritmo: 1.05, elite: .05, premio: 1 },
  mina: { f: 3, v: 230, hp: 2.5, dano: 1.55, chefe: 5200, golpe: 19, ritmo: 1.12, elite: .12, premio: 1.25 },
  pantano: { f: 5, v: 310, hp: 4, dano: 2.05, chefe: 14500, golpe: 22, ritmo: 1.2, elite: .18, premio: 1.5 },
  // a costa abre cedo, mas é para todo mundo: o prêmio cresce com a história já feita
  praia: { f: 2.4, v: 200, hp: 2.4, dano: 1.5, chefe: 5000, golpe: 18, ritmo: 1.1, elite: .15, get premio() { return S.fim4 ? 2 : S.fim3 ? 1.7 : S.fim2 ? 1.45 : 1.25; } },
  // as quatro terras em volta da vila (terras.js): abertas desde o começo, cada uma mais dura que a anterior
  cogus: { f: 2, v: 180, hp: 1.7, dano: 1.3, elite: .1, premio: 1.15 }, deserto: { f: 3, v: 230, hp: 2.5, dano: 1.6, elite: .14, premio: 1.35 }, neve: { f: 5, v: 310, hp: 3.9, dano: 2.05, elite: .18, premio: 1.6 },
  cinzas: { f: 7, v: 390, hp: 5.2, dano: 2.45, elite: .2, premio: 1.85 }, get lago() { return this.mata; },
  castelo: { f: 7, v: 390, hp: 5.4, dano: 2.5, chefe: 34000, golpe: 42, dura: .95, ritmo: 1.2, elite: .2, premio: 1.8 },
};
// quem luta colado bate muito mais por segundo: o chefe aguenta mais, para a luta durar parecido em todas as classes
// CORPO: peso da vida do chefe da história, do golpe dele e, quando é diferente, da vida no Pesadelo. A vida acompanha o dano da classe: ao mudar atk em regras.js, acerte aqui
const CORPO = { cavaleiro: [2.1, .8, 1.5], ladino: [1.75, .74], barbaro: [2.15, .85, 2.2], mago: [1.11, .9, 1.14], arqueira: [.82, 1], domador: [1.26, .95, 1], druida: [1.15, .9, 1.2], bardo: [1.02, .9, 1.04], lanceira: [1.6, .8], inventora: [1.3, .9, 1], pirata: [1.55, .8], sacerdote: [.89, .92, .9], samurai: [1.42, .8, 1.8], necromante: [1.15, .9, 1.2], monge: [1.85, .78] };
// com x, separa também as quatro terras em volta da vila; só com z, toda a superfície conta como 'mata'
const zonaDe = (z, x) => x !== undefined && terraDe(x, z) ? terraDe(x, z) : z > RY - 8 ? 'praia' : z > CY - 8 ? 'castelo' : z > PY - 4 ? 'pantano' : z > ZS ? 'mina' : 'mata';
const forcaHeroi = () => ataque() / (P.furia > 0 ? 1.35 : 1) / CLASSES[S.cls].atk * ritmo() * (1 + .8 * critico()) * (.6 + .4 * poder());
const resistencia = () => vidaMax() / (1 - Math.min(.75, bonus('def')));
// devolve quantas vezes a vida e o dano crescem para este herói nesta região
function desafio(z, x) { const D = DESAFIO[zonaDe(z, x)]; return { D, vida: Math.max(1, forcaHeroi() / D.f) ** .92, golpe: Math.max(1, resistencia() / D.v) ** (D.dura || .8) }; }
// cada queda contra um chefe o deixa 8% mais cansado, até 32%: continua difícil, mas ninguém fica travado
const quedasChefe = { mata: 0, mina: 0, pantano: 0, castelo: 0, praia: 0 }, cansaco = z => 1 - .08 * Math.min(4, quedasChefe[zonaDe(z)]);
const vidaChefe = z => { if (pesa) return vidaPesa(); const q = desafio(z); return Math.round(q.D.chefe * q.vida * CORPO[S.cls][0] * cansaco(z)); }, golpeChefe = z => { if (pesa) return danoPesa(); const q = desafio(z); return q.D.golpe * q.golpe * CORPO[S.cls][1] * cansaco(z); };
const vidaSelo = (n, z) => { const v = Math.round(n * desafio(z).vida); return { hp: v, max: v }; };
// monstro de elite: maior, dourado, aguenta mais e solta mais
function virarElite(e) { Object.assign(e, { elite: 1, hp: e.hp * 2.4, max: e.max * 2.4, dano: e.dano * 1.3, r: e.r * 1.25, T: { ...e.T, nome: e.T.nome + ' de elite', xp: Math.round(e.T.xp * 2.5), moedas: e.T.moedas * 3 } }); e.g.corpo.scale.multiplyScalar(1.28); return e; }
