// PROVAS: técnicas, títulos e auras. Nada disto se compra nem vem com o nível: cada um se ganha num desafio.
// O mesmo arquivo roda no navegador e no servidor, que confere o que cada jogador pode usar.
const PROVAS = (() => {
  // técnicas: mudam o jeito de jogar. Só duas podem ser usadas por vez
  const TEC = {
    contra: { nome: 'Contra-ataque', ico: 'tcontra', prova: 'pa', txt: 'Desvie na hora certa e o seu próximo golpe causa mais que o dobro de dano e atordoa.' },
    onda: { nome: 'Golpe carregado', ico: 'tonda', prova: 'pg', txt: 'Fique 1 segundo sem atacar. O próximo golpe solta uma onda que atravessa os inimigos.' },
    eco: { nome: 'Eco elemental', ico: 'teco', prova: 'pc', txt: 'O seu poder elemental explode de novo no inimigo mais perto, sem gastar energia.' },
    tempo: { nome: 'Tempo partido', ico: 'ttempo', prova: 'pr', txt: 'Desvie na hora certa e o mundo fica em câmera lenta por um instante. Na torre, o chefe fica tonto.' },
    dupla: { nome: 'Defesa dupla', ico: 'tdupla', prova: 'seco', txt: 'A sua defesa pode ser usada duas vezes seguidas. Para o escudo, o instante perfeito dura mais.' },
    danca: { nome: 'Dança de guerra', ico: 'tdanca', prova: 'leve', txt: 'Cada acerto seguido aumenta o seu dano, até 40%. Se você levar um golpe, volta ao zero.' },
    folego: { nome: 'Último fôlego', ico: 'tfolego', prova: 'semana', txt: 'Uma vez por luta, o golpe que derrubaria você deixa 1 de vida e um instante de proteção.' },
  };
  // provas: o que precisa ser feito. depois: o que o servidor exige ter antes
  const LISTA = {
    pa: { como: 'Vença a Árvore no Modo Pesadelo', antes: av => av.chefe }, pg: { como: 'Vença o Golem no Modo Pesadelo', antes: av => av.golem }, pc: { como: 'Vença a Cuca no Modo Pesadelo', antes: av => av.cuca }, pr: { como: 'Vença o Rei Sem Rosto no Modo Pesadelo', antes: av => av.rei },
    seco: { como: 'Vença um chefe do Pesadelo sem usar frasco' }, leve: { como: 'Vença um chefe do Pesadelo levando no máximo 5 golpes' }, limpo: { como: 'Vença um chefe do Pesadelo sem levar nenhum golpe' },
    semana: { como: 'Vença o Desafio da semana', servidor: 1 },
    // do passe: cada uma é um visual que fica para sempre
    vigia: { como: 'Chegue ao nível 5 do Passe do Eclipse', servidor: 1 }, noite: { como: 'Chegue ao nível 15 do Passe do Eclipse', servidor: 1 }, violeta: { como: 'Chegue ao nível 10 do Passe do Eclipse', servidor: 1 }, eclipse: { como: 'Chegue ao nível 20 do Passe do Eclipse', servidor: 1 },
  };
  const P4 = ['pa', 'pg', 'pc', 'pr'], tem = (s, k) => s.provas.includes(k);
  const TITULOS = {
    coroa: { nome: 'Lenda do Reino', como: 'Junte os quatro fragmentos da coroa', vale: s => s.fim4 },
    mar: { nome: 'Voz do Mar', como: 'Ache as 8 conchas cantoras da Costa dos Corais', vale: s => s.feitos.includes('conchas') },
    nome: { nome: 'Guarda da Memória', como: 'Ache as 5 páginas do diário no castelo', vale: s => s.feitos.includes('diario') },
    sono: { nome: 'Sono Leve', como: 'Vença um chefe no Modo Pesadelo', vale: s => P4.some(k => tem(s, k)) },
    pesadelo: { nome: 'Terror dos Pesadelos', como: 'Vença os quatro chefes no Modo Pesadelo', vale: s => P4.every(k => tem(s, k)) },
    limpo: { nome: 'Sem um Arranhão', como: LISTA.limpo.como, vale: s => tem(s, 'limpo') },
    semana: { nome: 'Estrela da Semana', como: LISTA.semana.como, vale: s => tem(s, 'semana') },
    torre: { nome: 'Acima das Nuvens', como: 'Vença o andar 20 da Torre dos Ecos', vale: s => s.max >= 20 },
    arena: { nome: 'Nome da Arena', como: 'Chegue à liga Ouro na Arena', vale: s => s.pts >= 1150 },
    renascido: { nome: 'Alma Renascida', como: 'Renasça no Altar da Fênix', vale: s => s.ren >= 1 },
    vigia: { nome: 'Vigia do Eclipse', como: LISTA.vigia.como, vale: s => tem(s, 'vigia') },
    noite: { nome: 'Alma da Noite', como: LISTA.noite.como, vale: s => tem(s, 'noite') },
    eterno: { nome: 'Chama Eterna', como: 'Renasça 5 vezes', vale: s => s.ren >= 5 },
  };
  // auras: brilho em volta do herói, que os outros jogadores também veem
  const AURAS = {
    folhas: { nome: 'Folhas vivas', cor: ['#7ddc5a', '#c8f08a', '#3f9a45'], como: LISTA.pa.como, vale: s => tem(s, 'pa') },
    cristal: { nome: 'Pó de cristal', cor: ['#7fe0ff', '#ffffff', '#5a9fe8'], como: LISTA.pg.como, vale: s => tem(s, 'pg') },
    brejo: { nome: 'Fogo do brejo', cor: ['#9aff5a', '#b45af0', '#e6ffb0'], como: LISTA.pc.como, vale: s => tem(s, 'pc') },
    sombra: { nome: 'Sombra real', cor: ['#6a3aa8', '#d04ae0', '#2a1640'], como: LISTA.pr.como, vale: s => tem(s, 'pr') },
    estrela: { nome: 'Estrelas', cor: ['#ffe27a', '#ffffff', '#ffb43a'], como: LISTA.semana.como, vale: s => tem(s, 'semana') },
    fenix: { nome: 'Fênix', cor: ['#ff5a2b', '#ff9a3a', '#ffe27a'], como: TITULOS.renascido.como, vale: s => s.ren >= 1 },
    eclipse: { nome: 'Luz do eclipse', cor: ['#ffb43a', '#8a4ad0', '#fff3a0'], como: LISTA.eclipse.como, vale: s => tem(s, 'eclipse') },
    coroa: { nome: 'Coroa inteira', cor: ['#ffc83a', '#fff3a0'], coroa: 1, como: TITULOS.coroa.como, vale: s => s.fim4 },
  };
  const novoUso = () => ({ a: '', b: '', t: '', v: '' }), sabe = (s, k) => Object.hasOwn(TEC, k) && tem(s, TEC[k].prova);
  // devolve só o que a pessoa pode mesmo usar
  function limpaUso(u, s) { const n = novoUso(); if (!u || typeof u !== 'object') return n; if (sabe(s, u.a)) n.a = u.a; if (sabe(s, u.b) && u.b !== n.a) n.b = u.b; if (Object.hasOwn(TITULOS, u.t) && TITULOS[u.t].vale(s)) n.t = u.t; if (Object.hasOwn(AURAS, u.v) && AURAS[u.v].vale(s)) n.v = u.v; return n; }
  return { TEC, LISTA, TITULOS, AURAS, novoUso, sabe, limpaUso };
})();
if (typeof module !== 'undefined') module.exports = PROVAS;
