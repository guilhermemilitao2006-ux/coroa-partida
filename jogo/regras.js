// REGRAS DA TORRE: chefes, golpes, dano e itens. Não desenha nada.
// O mesmo arquivo roda no navegador (modo solo) e no servidor (modo online), para a luta ser igual nos dois.
const TORRE = (() => {
  const PV = typeof PROVAS !== 'undefined' ? PROVAS : require('./provas.js'), PA = typeof PASSE !== 'undefined' ? PASSE : require('./passe.js');
  const RAIO = 9.2;
  // ---------- elementos. r: raridade; f: família, que decide contra qual fraqueza ele vale; b: bônus sempre ligado
  const RAROS = [{ nome: 'Raro', p: .66, cor: '#2f7fe0' }, { nome: 'Épico', p: .26, cor: '#a03fd0' }, { nome: 'Lendário', p: .08, cor: '#f0a020' }];
  const ELEMS = {
    raio: { r: 0, f: 'raio', b: { rit: .05 } }, agua: { r: 0, f: 'agua', b: { cura: .4 } }, fogo: { r: 0, f: 'fogo', b: { dano: .05 } },
    vento: { r: 0, f: 'raio', b: { vel: .08 } }, gelo: { r: 0, f: 'agua', b: { def: .06 } }, terra: { r: 0, f: 'fogo', b: { vida: 15 } },
    flora: { r: 0, f: 'agua', b: { cura: .2, vida: 8 } }, sonoro: { r: 0, f: 'raio', b: { rit: .03, vel: .04 } },
    cristal: { r: 1, f: 'raio', b: { crit: .08 } }, veneno: { r: 1, f: 'agua', b: { dano: .08 } }, magma: { r: 1, f: 'fogo', b: { poder: .15 } },
    vulto: { r: 1, f: 'agua', b: { crit: .05, vel: .06 } }, aco: { r: 1, f: 'fogo', b: { def: .1 } },
    luz: { r: 2, f: 'raio', b: { cura: 1, poder: .12 } }, lua: { r: 2, f: 'agua', b: { rit: .1, crit: .06 } }, dragao: { r: 2, f: 'fogo', b: { dano: .12, def: .06 } },
    cometa: { r: 2, f: 'raio', b: { poder: .18, crit: .06 } }, fenice: { r: 2, f: 'fogo', b: { vida: 25, dano: .08 } },
  }, ELS = Object.keys(ELEMS), QUEIMA = ['fogo', 'veneno', 'magma', 'dragao', 'fenice'], CURA_EL = { luz: [.14, .14], lua: [.12, 0], fenice: [.12, .06] };
  // a chance de cada raridade nunca muda. Dentro dela, o elemento que já saiu mais vezes (cont) fica com fatia menor
  function chancesEl(cont = {}) { const l = []; RAROS.forEach((R, r) => { const e = ELS.filter(k => ELEMS[k].r === r), m = Math.min(...e.map(k => cont[k] || 0)), w = e.map(k => 1 / (1 + .5 * ((cont[k] || 0) - m))), t = w.reduce((a, b) => a + b); e.forEach((k, i) => l.push([k, R.p * w[i] / t])); }); return l; }
  function sortearEl(ch, sorte) { let v = sorte(); for (const [k, p] of ch) if ((v -= p) < 0) return k; return ch[0][0]; }
  // alc: maior alcance que o servidor aceita; perto: luta corpo a corpo; crit: crítico de nascença; verba: folga do servidor para quem bate muito rápido; casca: pedaço do dano que chega em quem aguenta mais
  // atk: a distância entre a classe que mais bate e a que menos bate fica em menos de 2 vezes. Ao mudar aqui, acerte FORCA em duelo.js, para a arena não mudar junto
  const CLS = {
    cavaleiro: { hp: 130, atk: 16.8, vel: 4.3, alc: 4.6, perto: 1, casca: .78 }, mago: { hp: 90, atk: 14.4, vel: 4.5, alc: 11 }, arqueira: { hp: 100, atk: 12, vel: 4.8, alc: 12.5 },
    ladino: { hp: 100, atk: 10, vel: 5.1, alc: 7, perto: 1, crit: .12, verba: 8 }, barbaro: { hp: 150, atk: 16.5, vel: 3.9, alc: 8, perto: 1 },
    domador: { hp: 110, atk: 12.6, vel: 4.6, alc: 11 }, druida: { hp: 105, atk: 15, vel: 4.4, alc: 11 }, bardo: { hp: 100, atk: 11.8, vel: 4.7, alc: 10 }, lanceira: { hp: 120, atk: 13, vel: 4.5, alc: 8, perto: 1 }, inventora: { hp: 95, atk: 13, vel: 4.5, alc: 12 },
    pirata: { hp: 115, atk: 12, vel: 4.7, alc: 9.5, perto: 1, casca: .85 }, sacerdote: { hp: 105, atk: 11.5, vel: 4.4, alc: 11 }, samurai: { hp: 115, atk: 16.6, vel: 4.5, alc: 8, perto: 1 }, necromante: { hp: 90, atk: 12.7, vel: 4.4, alc: 11 }, monge: { hp: 115, atk: 8.5, vel: 5, alc: 7, perto: 1, verba: 8 },
  };
  // DEF: a defesa de cada classe. inv: tempo sem levar nada; cd: descanso; salto: quanto o servidor aceita que a pessoa ande de uma vez; dura: aguenta mais
  // guarda: o lobo segura o próximo golpe; postura: o samurai revida; palma: o monge desvia; some: os inimigos perdem de vista; sopro: apaga os tiros em volta; barr: barreira que segura tiros
  // o cavaleiro não está aqui: o escudo dele é a tecla segurada (bloq). SALTO_POD: poderes que levam o herói junto
  const DEF = {
    mago: { inv: .4, cd: .9, salto: 5 }, arqueira: { inv: .4, cd: .9, salto: 5 }, ladino: { inv: .4, cd: .9, salto: 7.5 }, barbaro: { dura: 1.3, cd: 2.5 }, domador: { guarda: 1.2, cd: 1.4 },
    druida: { inv: .9, cd: 1.8, salto: 6 }, bardo: { inv: .45, cd: 1, sopro: 3.4 }, lanceira: { inv: .55, cd: 1, salto: 5.5 }, inventora: { inv: .4, cd: 1.2, barr: 3.5 }, pirata: { inv: .45, cd: 1.9, some: 1.6 },
    sacerdote: { inv: .6, cd: 1.4 }, samurai: { postura: .75, cd: 1.1 }, necromante: { inv: .9, cd: 1.8, salto: 6 }, monge: { palma: .5, cd: .65 },
  }, BARRA = { longe: 1.1, meio: 1.3 }, SALTO_POD = { samurairaio: 6.5, mongefogo: 5.5, samuraicometa: 6, mongefenice: 4.5, lanceiradragao: 5.5 };
  // CURA_CLS: todo poder do sacerdote cura [ele, aliados perto]; MILAGRE: o especial dele. CANTO: quanto a canção do bardo aumenta o dano; URSO: quanto o urso do druida sente dos golpes; ROUBA: vida que cada acerto do necromante devolve
  const CURA_CLS = { sacerdote: [.1, .12] }, MILAGRE = .25, CANTO = { dano: 1.15, vel: 1.1, t: 6 }, URSO = { t: 8, sente: .6 }, ROUBA = .008;
  // poder da água na torre: quanto cura a própria pessoa e os aliados perto (a chuva do mago cura aos poucos)
  const CURA = { cavaleiro: [.22, .14], arqueira: [.16, .12], ladino: [.17, .08], barbaro: [.2, .1], domador: [.16, .1], druida: [.17, .12], bardo: [.16, .14], lanceira: [.17, .1], inventora: [.16, .1], pirata: [.17, .08], sacerdote: [.16, .14], samurai: [.18, .08], necromante: [.18, .06], monge: [.18, .1] };
  const POR = { forca: { atk: .05 }, vital: { vidaMax: 9 }, espirito: { energia: 7, regen: .5 }, elem: { poder: .08 }, agil: { vel: .02 }, sorte: { crit: .025 } }, MAXST = { forca: 40, vital: 40, espirito: 40, elem: 40, agil: 30, sorte: 40 };
  // os pontos até MEIO valem inteiros e os seguintes valem metade: dá para se especializar sem quebrar o jogo
  const MEIO = { forca: 20, vital: 20, espirito: 20, elem: 20, agil: 15, sorte: 20 }, valePts = (k, n) => n <= MEIO[k] ? n : MEIO[k] + (n - MEIO[k]) / 2, custoRefaz = nivel => 10 * nivel;
  // renascimento: no nível máximo, por escolha e com moedas. Os pontos ganhos por nível saem; os da história e dos renascimentos ficam
  const REN = { max: 5, custo: [10000, 25000, 40000, 60000, 80000], pts: 10, poder: .12 }, impedeRen = p => (p.ren | 0) >= REN.max ? 'Você já renasceu todas as vezes.' : p.nivel < NIVEL_MAX ? `O renascimento pede o nível ${NIVEL_MAX}.` : p.moedas < REN.custo[p.ren | 0] ? 'Faltam moedas para renascer.' : '', ptsRen = p => Math.max((p.ren | 0) * REN.pts, p.pts + Object.values(p.st).reduce((a, b) => a + b, 0) - 3 * (p.nivel - 1)) + REN.pts;
  const NIVEL_MAX = 40, xpProx = n => Math.round(30 * n ** 1.35), lim = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  // ---------- andares. f: fraqueza em cada fase; g: golpes, em ordem; longe: chefe que mantém distância
  const CHEFES = [
    { nome: 'Rei Gosma', cor: '#4fb3f6', cor2: '#c9f1ff', f: ['raio', 'fogo', 'raio'], g: ['pulo', 'lacaios', 'salva', 'pulo'], lac: 'gosma', vel: 1.6, r: 1.3, fala: 'Blub. Este andar é meu!' },
    { nome: 'Rainha Morcego', cor: '#8fb8ff', cor2: '#e8fbff', f: ['raio', 'agua', 'fogo'], g: ['investida', 'salva', 'lacaios', 'investida', 'espiral'], lac: 'morcego', vel: 3, r: 1.1, fala: 'Ouço o seu coração bater.' },
    { nome: 'Cavaleiro Oco', cor: '#c05a6a', cor2: '#ffb0b8', f: ['agua', 'raio', 'fogo'], g: ['corte', 'investida', 'cruz', 'corte'], vel: 2.4, r: 1, fala: 'Não há ninguém dentro da armadura.' },
    { nome: 'Tecelã de Seda', cor: '#b48cff', cor2: '#ffffff', f: ['fogo', 'agua', 'fogo'], g: ['teia', 'pocas', 'lacaios', 'pulo', 'teia'], lac: 'aranha', vel: 2.2, r: 1.2, fala: 'Mais visitas para a minha teia.' },
    { nome: 'Golem de Brasa', cor: '#ff7a3a', cor2: '#ffd08a', f: ['agua', 'raio', 'agua'], g: ['chuva', 'pulo', 'onda', 'corte'], vel: 1.5, r: 1.5, fala: 'A pedra também queima.' },
    { nome: 'Bruxa do Brejo', cor: '#8fd84a', cor2: '#e6ffb0', f: ['raio', 'fogo', 'agua'], g: ['some', 'lacaios', 'pocas', 'espiral', 'some'], lac: 'gosma', vel: 2, r: .9, longe: 1, fala: 'Falta só um ingrediente: você.' },
    { nome: 'Capitão Osso', cor: '#a7ff5a', cor2: '#efe9d6', f: ['fogo', 'raio', 'agua'], g: ['lacaios', 'cruz', 'salva', 'investida', 'chuva'], lac: 'esqueleto', vel: 2.2, r: 1, fala: 'Minha tripulação nunca descansa.' },
    { nome: 'Gigante do Gelo', cor: '#7fe0ff', cor2: '#ffffff', f: ['fogo', 'agua', 'raio'], g: ['onda', 'chuva', 'corte', 'abrigo'], vel: 1.7, r: 1.3, fala: 'Fique parado. Vai virar estátua.' },
    { nome: 'Dragão de Cinzas', cor: '#ff5a3a', cor2: '#ffe08a', f: ['agua', 'raio', 'fogo'], g: ['sopro', 'chuva', 'investida', 'abrigo', 'sopro'], vel: 2, r: 1.6, fala: 'Eu já queimei reinos maiores.' },
    { nome: 'Eco do Rei Sem Rosto', cor: '#d04ae0', cor2: '#ffd0ff', f: ['fogo', 'raio', 'agua'], g: ['some', 'espiral', 'cruz', 'lacaios', 'abrigo', 'salva'], lac: 'sombra', vel: 2.4, r: 1, longe: 1, fala: 'Você nem sabe contra quem está lutando.' },
  ];
  const chefeDe = n => { const c = CHEFES[(n - 1) % 10], v = Math.floor((n - 1) / 10); return { ...c, nome: c.nome + (v ? ' ' + ['II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][v - 1 > 8 ? 8 : v - 1] : ''), tipo: (n - 1) % 10, volta: v }; };
  // monstrinhos: perto = distância que procuram ficar; alc = de onde atacam; cada um ataca do seu jeito (passoLacaios)
  const LAC = { gosma: { hp: .05, vel: 2.7, perto: 1, alc: 3.8 }, morcego: { hp: .035, vel: 3.6, perto: 2.6, alc: 4.6 }, aranha: { hp: .05, vel: 2.8, perto: 3.8, alc: 6.5 }, esqueleto: { hp: .06, vel: 2.5, perto: 1.1, alc: 6 }, sombra: { hp: .06, vel: 3, perto: 4.4, alc: 7 } };
  const forcaChefe = n => { const m = n - 1; return { hp: 2100 * (1 + 1.05 * m + .15 * m * m) * (1 + Math.max(0, n - 12) * .013), dano: 18.5 * (1 + .35 * m + .009 * m * m) * (1 + Math.min(.12, .01 * m)) }; }, premio = n => ({ xp: Math.round(34 + 20 * n), moedas: Math.round(14 + 7 * n) });

  // ---------- itens: { i: identidade, t: tipo, c: classe, a: andar, r: raridade 0..3, b: bônus, n: nome, u: melhorias }
  const RAR = [{ nome: 'Comum', q: 1, cor: '#8a8f9c' }, { nome: 'Raro', q: 1.18, cor: '#2f7fe0' }, { nome: 'Épico', q: 1.4, cor: '#a03fd0' }, { nome: 'Lendário', q: 1.7, cor: '#e08a10' }];
  const DE = ['do Rei Gosma', 'da Rainha Morcego', 'do Cavaleiro Oco', 'da Tecelã', 'de Brasa', 'do Brejo', 'do Capitão Osso', 'do Gelo Eterno', 'do Dragão', 'do Sem Rosto'], NOMES = { arma: { cavaleiro: ['Espada', 'Lâmina', 'Montante'], mago: ['Cajado', 'Bastão', 'Cetro'], arqueira: ['Arco', 'Arco longo', 'Besta'], ladino: ['Adagas', 'Punhais', 'Garras'], barbaro: ['Machado', 'Machadão', 'Alabarda'], domador: ['Chicote', 'Açoite', 'Chicote de espinhos'], druida: ['Galho', 'Cajado vivo', 'Raiz'], bardo: ['Alaúde', 'Viola', 'Harpa'], lanceira: ['Lança', 'Pique', 'Tridente'], inventora: ['Chave', 'Lançador', 'Canhão de mão'], pirata: ['Sabre', 'Cutelo', 'Alfanje'], sacerdote: ['Báculo', 'Cetro', 'Relicário'], samurai: ['Katana', 'Nodachi', 'Lâmina'], necromante: ['Cajado', 'Foice', 'Crânio'], monge: ['Faixas', 'Manoplas', 'Punhos'] }, corpo: { cavaleiro: ['Armadura', 'Couraça'], mago: ['Manto', 'Túnica'], arqueira: ['Gibão', 'Traje'], ladino: ['Gibão', 'Traje'], barbaro: ['Pele', 'Couraça'], domador: ['Pelego', 'Colete'], druida: ['Manto', 'Folhagem'], bardo: ['Traje', 'Casaca'], lanceira: ['Peitoral', 'Couraça'], inventora: ['Avental', 'Macacão'], pirata: ['Casaco', 'Colete'], sacerdote: ['Batina', 'Túnica'], samurai: ['Armadura', 'Quimono'], necromante: ['Manto', 'Mortalha'], monge: ['Hábito', 'Quimono'] }, anel: ['Anel', 'Sinete', 'Aro'] };
  const c2 = v => Math.round(v * 1000) / 1000;
  function sortearItem(andar, cls, sorte, minimo = 0) {
    const s = () => sorte(), p = s(), r = Math.max(minimo, p < .5 ? 0 : p < .8 ? 1 : p < .95 ? 2 : 3), q = RAR[r].q, t = ['arma', 'corpo', 'anel'][s() < .4 ? 0 : s() < .55 ? 1 : 2], b = {}, um = l => l[Math.floor(s() * l.length)];
    if (t === 'arma') { b.dano = (.2 + .16 * andar) * q; const extra = r + (s() < .5 ? 1 : 0), ops = !CLS[cls].perto ? { crit: .04, rit: .1, poder: .06 * (3 + andar), fura: 2 } : { crit: .04, rit: .1, poder: .06 * (3 + andar), alc: .3 }, ks = Object.keys(ops); for (let i = 0; i < extra && ks.length; i++) { const k = ks.splice(Math.floor(s() * ks.length), 1)[0]; b[k] = k === 'fura' ? 2 : ops[k] * q; } }
    if (t === 'corpo') { const x = (.12 + .055 * andar) * q; b.def = x / (1 + x); b.vida = (6 + 9 * andar) * q; if (r > 1) b[um(['regen', 'cura', 'vel'])] = 0; if ('regen' in b) b.regen = 2 * q; if ('cura' in b) b.cura = .5 * q + .15 * andar; if ('vel' in b) b.vel = .05 * q; }
    if (t === 'anel') { const ops = { poder: (.12 + .05 * andar) * q, vida: (12 + 8 * andar) * q, crit: Math.min(.2, .05 * q + .003 * andar), regen: 2.5 * q, dano: (.06 + .035 * andar) * q, cura: (.6 + .2 * andar) * q }, ks = Object.keys(ops); for (let i = 0; i < 1 + Math.ceil(r / 2 + .1) && ks.length; i++) { const k = ks.splice(Math.floor(s() * ks.length), 1)[0]; b[k] = ops[k]; } }
    for (const k in b) b[k] = c2(b[k]); return { i: Math.floor(s() * 1e9).toString(36) + Math.floor(s() * 1e9).toString(36), t, c: t === 'anel' ? '' : cls, a: andar, r, b, n: um(t === 'anel' ? NOMES.anel : NOMES[t][cls]) + ' ' + DE[(andar - 1) % 10], u: 0 };
  }
  // cada melhoria aumenta os números do item em 8%. Defesa nunca passa de 75% e alcance/atravessar não mudam
  const bonusItem = it => { const o = {}; for (const k in it.b) o[k] = k === 'fura' || k === 'alc' ? it.b[k] : c2(it.b[k] * (1 + .08 * it.u)); if (o.def) o.def = Math.min(.75, o.def); return o; };
  const custoMelhoria = it => Math.round((14 + 6 * it.a) * (1 + it.u * .6) * RAR[it.r].q), valorVenda = it => Math.round((5 + 3 * it.a) * RAR[it.r].q * (1 + it.u * .4)), MAX_U = 10, MAX_ITENS = 40, FOLGA_ITENS = 20;
  // o item ganho entra sempre. Passou de 40, o jogo pede para a pessoa escolher o que vender (R.passou); só depois das 20 vagas extras o mais fraco vira moedas (R.saiu)
  function guardarItem(p, l, R) {
    l.push(R.item); if (l.length > MAX_ITENS + FOLGA_ITENS) { const u = Object.values(p.eq), q = l.filter(i => i !== R.item && !u.includes(i.i) && !u.includes('t-' + i.i)).sort((a, b) => valorVenda(a) - valorVenda(b))[0]; l.splice(l.indexOf(q), 1); p.moedas += valorVenda(q); R.saiu = [q.n, valorVenda(q)]; }
    if (l.length > MAX_ITENS) R.passou = l.length;
  }

  // ---------- história no online: o que o servidor guarda, o que cada feito dá e os preços da lojinha
  // LOJA repete preços e bônus de ITENS (jogo.js e classes.js); teste-online.js confere se são iguais
  const LOJA = {
    vermelha: {t: 'uso', p: 12, c: 'pocoes', m: 9},
    azul: {t: 'uso', p: 10, c: 'azuis', m: 9},
    furia: {t: 'uso', p: 18, c: 'furias', m: 5},
    pena: {t: 'uso', p: 45, c: 'penas', m: 2},
    sabre: {t: 'arma', p: 45, so: ['cavaleiro'], b: {dano: 0.1, rit: 0.2}},
    prata: {t: 'arma', p: 85, so: ['cavaleiro'], b: {dano: 0.3, crit: 0.05}},
    montante: {t: 'arma', p: 150, so: ['cavaleiro'], b: {dano: 0.65, rit: -0.15, alc: 0.5}},
    varinha: {t: 'arma', p: 45, so: ['mago'], b: {dano: 0.1, rit: 0.2}},
    cristal: {t: 'arma', p: 85, so: ['mago'], b: {dano: 0.25, poder: 0.2}},
    arqui: {t: 'arma', p: 150, so: ['mago'], b: {dano: 0.5, rit: -0.1, fura: 3}},
    cota: {t: 'corpo', p: 60, so: ['cavaleiro'], b: {def: 0.12}},
    placas: {t: 'corpo', p: 130, so: ['cavaleiro'], b: {def: 0.25}},
    manto: {t: 'corpo', p: 60, so: ['mago'], b: {def: 0.12}},
    manto2: {t: 'corpo', p: 130, so: ['mago'], b: {def: 0.25}},
    lamina: {t: 'arma', p: 230, so: ['cavaleiro'], q: 1, b: {dano: 0.9, crit: 0.1}},
    aurora: {t: 'arma', p: 230, so: ['mago'], q: 1, b: {dano: 0.75, poder: 0.35, fura: 2}},
    polar: {t: 'corpo', p: 210, so: ['cavaleiro'], q: 2, b: {def: 0.36}},
    mpolar: {t: 'corpo', p: 210, so: ['mago'], q: 2, b: {def: 0.36}},
    cravos: {t: 'anel', p: 70, q: 1, b: {cravo: 1, vel: 0.08}},
    /* caca: não está à venda, só sai em caçada */ gelatina: {t: 'anel', p: 1, caca: 1, b: {cura: 1.6, vel: 0.05}},
    capitao: {t: 'anel', p: 1, caca: 1, b: {dano: 0.14}},
    osso: {t: 'anel', p: 1, caca: 1, b: {crit: 0.1}},
    teia: {t: 'anel', p: 1, caca: 1, b: {def: 0.12}},
    nevasca: {t: 'anel', p: 1, caca: 1, b: {rit: 0.12}},
    capataz: {t: 'anel', p: 1, caca: 1, b: {poder: 0.25}},
    fortuna: {t: 'anel', p: 50, b: {moeda: 0.5}},
    vigor: {t: 'anel', p: 65, b: {cura: 1.2}},
    foco: {t: 'anel', p: 65, b: {regen: 4}},
    arcoc: {t: 'arma', p: 45, so: ['arqueira'], b: {dano: 0.1, rit: 0.2}},
    arcop: {t: 'arma', p: 85, so: ['arqueira'], b: {dano: 0.25, crit: 0.08}},
    arcog: {t: 'arma', p: 150, so: ['arqueira'], b: {dano: 0.55, rit: -0.1, fura: 3}},
    arcox: {t: 'arma', p: 230, so: ['arqueira'], q: 1, b: {dano: 0.8, crit: 0.08, fura: 2}},
    adagal: {t: 'arma', p: 45, so: ['ladino'], b: {dano: 0.1, rit: 0.2}},
    adagap: {t: 'arma', p: 85, so: ['ladino'], b: {dano: 0.25, crit: 0.1}},
    adagav: {t: 'arma', p: 150, so: ['ladino'], b: {dano: 0.5, crit: 0.08, alc: 0.3}},
    adagax: {t: 'arma', p: 230, so: ['ladino'], q: 1, b: {dano: 0.8, crit: 0.12}},
    machadoc: {t: 'arma', p: 45, so: ['barbaro'], b: {dano: 0.1, rit: 0.2}},
    machadop: {t: 'arma', p: 85, so: ['barbaro'], b: {dano: 0.35, alc: 0.25}},
    machadog: {t: 'arma', p: 150, so: ['barbaro'], b: {dano: 0.7, rit: -0.15, alc: 0.5}},
    machadox: {t: 'arma', p: 230, so: ['barbaro'], q: 1, b: {dano: 0.95, alc: 0.4}},
    gibao: {t: 'corpo', p: 60, so: ['arqueira', 'ladino'], b: {def: 0.12}},
    gibaos: {t: 'corpo', p: 130, so: ['arqueira', 'ladino'], b: {def: 0.25}},
    gibaop: {t: 'corpo', p: 210, so: ['arqueira', 'ladino'], q: 2, b: {def: 0.36}},
    pele: {t: 'corpo', p: 60, so: ['barbaro'], b: {def: 0.12}},
    peleu: {t: 'corpo', p: 130, so: ['barbaro'], b: {def: 0.25}},
    pelep: {t: 'corpo', p: 210, so: ['barbaro'], q: 2, b: {def: 0.36}}
  }, FORJA = [30, 70, 130];
  // lojinha das dez classes mais novas: mesmas faixas de preço para todas. Chaves: classe + 2 a 5 (armas) e classe + r1 a r3 (roupas). Nomes e desenhos ficam em classes2.js
  const NOVAS = Object.keys(CLS).slice(5); for (const c of NOVAS) {
    (CLS[c].perto ? [[45, { dano: .1, rit: .2 }], [85, { dano: .3, crit: .05 }], [150, { dano: .6, alc: .3 }], [230, { dano: .85, crit: .1 }, 1]] : [[45, { dano: .1, rit: .2 }], [85, { dano: .25, poder: .2 }], [150, { dano: .55, rit: -.1, fura: 3 }], [230, { dano: .75, poder: .35, fura: 2 }, 1]]).forEach(([p, b, q], i) => { LOJA[c + (i + 2)] = { t: 'arma', p, so: [c], ...(q ? { q } : {}), b }; });
    [[60, .12], [130, .25], [210, .36, 2]].forEach(([p, def, q], i) => { LOJA[c + 'r' + (i + 1)] = { t: 'corpo', p, so: [c], ...(q ? { q } : {}), b: { def } }; });
  }
  const FEITO = { b1: { vidaMax: 25 }, b2: { regen: 3 }, b3: { poder: .2 }, b4: { atk: .15 }, b5: { vel: .1 }, b6: {}, m1: { vidaMax: 40 }, m2: { regen: 4 }, m3: { poder: .25 }, m4: { atk: .2 }, m5: { crit: .08 }, m6: {}, cipo: {}, chama: {}, runa: {}, pedra: {}, gelo: {}, elev: {}, ponteg: {}, rocha2: {}, t0: {}, t1: {}, t2: {}, t3: {}, t4: {}, t5: {}, t6: {}, t7: {}, tochas: {}, mirta: {}, mirta2: {}, mirta3: {}, mirta4: {}, p1: { vidaMax: 50 }, p2: { regen: 4 }, p3: { poder: .25 }, p4: { atk: .2 }, p5: { vel: .08 }, p6: {}, espinho: {}, totem: {}, lirio: {}, tronco: {}, f0: {}, f1: {}, f2: {}, f3: {}, f4: {}, f5: {}, flores: { poder: .2 }, 'px-lambari': {}, 'px-tilapia': {}, 'px-tucunare': {}, 'px-enguia': {}, 'px-carpa': {}, 'px-lua': {}, album: {}, c1: { vidaMax: 60 }, c2: { regen: 4 }, c3: { poder: .25 }, c4: { atk: .2 }, c5: { crit: .05 }, c6: {}, d1: {}, d2: {}, d3: {}, d4: {}, d5: {}, diario: {}, kvelas: {}, klivros: {}, kespelho: {}, praia: {}, a1: { atk: .15 }, a2: { poder: .2 }, a3: { regen: 4 }, a4: { vidaMax: 50 }, a5: { vel: .05 }, a6: {}, s0: {}, s1: {}, s2: {}, s3: {}, s4: {}, s5: {}, s6: {}, s7: {}, conchas: { poder: .15 }, farol: {}, iara: {}, reip: {}, costa: {}, o0: {}, o1: {}, o2: {}, ovelhas: {}, l1: { poder: .1 }, l2: { vidaMax: 30 }, l3: {}, n1: { regen: 3 }, n2: {}, n3: { poder: .12 }, n4: {}, n5: { atk: .1 }, n6: { vidaMax: 40 }, n7: { vel: .04 }, n8: { crit: .04 }, n9: {}, u0: {}, u1: {}, u2: {}, u3: {}, u4: {}, u5: {}, esporos: {}, nina: {}, tumba: {}, samir: {}, deserto: {}, berta: {}, sopa: {}, dora: {}, guarda: {}, vulcao: {}, ze: {}, g0: {}, g1: {}, g2: {}, g3: {}, cartas: {}, w0: {}, w1: {}, w2: {}, w3: {}, w4: {}, w5: {}, w6: {}, w7: {}, marcos: { vidaMax: 40 }, vcogus: {}, vdeserto: {}, vneve: {}, vcinzas: {}, vlago: {} }, PTS_FEITO = { esporos: 2, deserto: 2, sopa: 2, vulcao: 2, cartas: 2, marcos: 2, conchas: 3, costa: 2, ovelhas: 2, mirta4: 3, diario: 3, tochas: 3, mirta2: 3, mirta3: 3, flores: 3, album: 3 };
  // ---------- mural do dia, caçadas e pesca. O dia vira à meia-noite de Brasília para todo mundo
  const diaDe = ms => Math.floor((ms - 108e5) / 864e5), fimDoDia = d => (d + 1) * 864e5 + 108e5;
  const MISSOES = [[['mata', 15], ['gosma', 8], ['goblin', 7], ['esqueleto', 5]], [['poder', 12], ['moedas', 50], ['critico', 12]], [['pesca', 3], ['torre', 1], ['caca', 1]]], CACA_DIA = [['gosma', 'goblin', 'esqueleto'], ['aranha', 'morcego', 'mineiro']], ANEL_CACA = { gosma: 'gelatina', goblin: 'capitao', esqueleto: 'osso', aranha: 'teia', morcego: 'nevasca', mineiro: 'capataz' };
  const missoesDia = d => MISSOES.map((l, i) => { const [k, n] = l[(d + (i ? Math.floor(d / 4) * i : 0)) % l.length]; return { k, n }; }), cacasDia = d => CACA_DIA.map((l, i) => l[(d + i) % l.length]);
  const parteXp = (nivel, f) => Math.min(600, Math.round(xpProx(nivel) * f)), premioMissao = (i, nivel) => ({ m: [35, 40, 60, 80][i], x: parteXp(nivel, i === 3 ? .25 : .15), f: i === 3 ? 1 : 0 }), premioCaca = (nivel, tem) => ({ m: tem ? 120 : 60, x: parteXp(nivel, .35), novo: tem ? 0 : 1 });
  const PEIXES = { lambari: { p: 3, r: 0, b: { cura: 1.5 } }, tilapia: { p: 5, r: 0, b: { def: .1 } }, tucunare: { p: 8, r: 1, b: { dano: .12 } }, enguia: { p: 10, r: 1, b: { rit: .12 } }, carpa: { p: 18, r: 2, b: { moeda: .5 } }, lua: { p: 35, r: 2, b: { dano: .15, poder: .2, crit: .1 } } }, PX = Object.keys(PEIXES), AGUAS = { vila: { lambari: 55, tilapia: 35, carpa: 10 }, mar: { tucunare: 40, enguia: 30, carpa: 20, lua: 10 }, espelho: { lambari: 30, tilapia: 35, tucunare: 20, carpa: 15 }, farol: { tucunare: 35, enguia: 30, carpa: 20, lua: 15 }, rio: { lambari: 35, tucunare: 35, enguia: 22, carpa: 8 }, lago: { tilapia: 30, tucunare: 30, enguia: 23, carpa: 10, lua: 7 } };
  const sortearPeixe = l => { let q = Math.random() * 100; for (const k in AGUAS[l]) if ((q -= AGUAS[l][k]) < 0) return k; return Object.keys(AGUAS[l])[0]; };
  const novaAv = () => ({ selos: [], feitos: [], presos: [], itens: [], falou: 0, gato: 0, chefe: 0, fim: 0, golem: 0, fim2: 0, caldeiroes: [], cuca: 0, fim3: 0, retratos: [], rei: 0, fim4: 0, provas: [], uso: PV.novoUso(), arma: 0, pocoes: 1, azuis: 0, furias: 0, penas: 0, cp: 'vila', tempo: 0, mortes: 0, peixes: {}, dia: { d: 0, q: [0, 0, 0], c: [0, 0], ok: [0, 0, 0, 0], t: [0, 0, 0, 0], e: [0, 0, 0, 0, 0, 0, 0, 0, 0] }, passe: PA.novo() });
  // missões das terras novas: o que precisa estar feito antes de cada prêmio
  const ANTES = { esporos: ['u0', 'u1', 'u2', 'u3', 'u4', 'u5'], deserto: ['tumba'], sopa: ['berta'], vulcao: ['guarda'], cartas: ['ze', 'g0', 'g1', 'g2', 'g3'], marcos: [0, 1, 2, 3, 4, 5, 6, 7].map(i => 'w' + i) };
  const PESAD = ['pa', 'pg', 'pc', 'pr'], temFeito = f => Object.hasOwn(FEITO, f), extrasAv = av => { const o = {}; for (const f of av?.feitos || []) for (const c in FEITO[f]) o[c] = (o[c] || 0) + FEITO[f][c]; if (av?.gato >= 3) o.crit = (o.crit || 0) + .1; return o; };
  // junta o que o jogador mandou ao que já estava salvo: a história só anda para a frente, na ordem certa. Devolve os pontos ganhos
  function juntarAv(av, n, hoje = diaDe(Date.now()), ex = {}) {
    if (!n || typeof n !== 'object') return 0; let pts = 0; const lista = (k, vale) => { if (Array.isArray(n[k])) for (const v of n[k].slice(0, 400)) if (typeof v === 'string' && vale(v) && !av[k].includes(v)) { av[k].push(v); if (k === 'feitos') pts += PTS_FEITO[v] || 0; } };
    const num = (v, max) => Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0, anda = (k, max, pode) => { if (pode) av[k] = Math.max(av[k], num(n[k], max)); };
    anda('falou', 1, 1); anda('gato', 3, 1); lista('selos', v => ['B', 'C', 'E'].includes(v)); anda('chefe', 1, av.selos.length === 3); anda('fim', 1, av.chefe); lista('presos', v => av.chefe && ['M1', 'M2', 'M3'].includes(v)); anda('golem', 1, av.presos.length === 3); anda('fim2', 1, av.golem); lista('caldeiroes', v => av.fim2 && ['K1', 'K2', 'K3'].includes(v)); anda('cuca', 1, av.caldeiroes.length === 3); anda('fim3', 1, av.cuca); lista('retratos', v => av.fim3 && ['R1', 'R2', 'R3'].includes(v)); anda('rei', 1, av.retratos.length === 3); anda('fim4', 1, av.rei);
    lista('feitos', v => temFeito(v) && (Object.hasOwn(ANTES, v) ? ANTES[v].every(k => av.feitos.includes(k)) : v === 'album' ? PX.every(k => av.feitos.includes('px-' + k)) : v === 'mirta' ? av.fim : v === 'mirta2' ? av.fim2 : v === 'mirta3' ? av.fim3 : v === 'mirta4' ? av.fim4 : v === 'diario' ? [1, 2, 3, 4, 5].every(i => av.feitos.includes('d' + i)) : v === 'conchas' ? [0, 1, 2, 3, 4, 5, 6, 7].every(i => av.feitos.includes('s' + i)) : v === 'costa' ? ['conchas', 'farol', 'reip'].every(k => av.feitos.includes(k)) : v === 'ovelhas' ? [0, 1, 2].every(i => av.feitos.includes('o' + i)) : /^[as]\d$|^(praia|farol|iara|reip)$/.test(v) ? av.fim : /^[cd]\d$|^k[a-z]+$/.test(v) ? av.fim3 : v === 'flores' ? [0, 1, 2, 3, 4, 5].every(i => av.feitos.includes('f' + i)) : /^[pf]\d$|^(espinho|totem|lirio|tronco)$/.test(v) ? av.fim2 : v === 'tochas' ? [0, 1, 2, 3, 4, 5, 6, 7].every(i => av.feitos.includes('t' + i)) : /^[mt]\d|gelo|elev|ponteg|rocha2/.test(v) ? av.chefe : 1)); 
    for (const [k, max] of [['pocoes', 20], ['azuis', 9], ['furias', 5], ['penas', 2]]) if (k in n) av[k] = num(n[k], max); for (const k of ['tempo', 'mortes']) anda(k, 1e8, 1); if (['vila', 'mata', 'mina', 'pantano', 'castelo', 'praia', 'bosque', 'cogus', 'deserto', 'neve', 'cinzas', 'lago'].includes(n.cp) && (n.cp !== 'praia' || av.fim) && (n.cp !== 'castelo' || av.fim3) && (n.cp !== 'mina' || av.chefe) && (n.cp !== 'pantano' || av.fim2)) av.cp = n.cp;
    // provas: as do pesadelo pedem o chefe já vencido na história; a da semana só o servidor dá
    lista('provas', v => Object.hasOwn(PV.LISTA, v) && !PV.LISTA[v].servidor && (PV.LISTA[v].antes ? PV.LISTA[v].antes(av) : PESAD.some(k => av.provas.includes(k)))); if (n.uso) av.uso = PV.limpaUso(n.uso, { ...av, ...ex });
    if (n.peixes && typeof n.peixes === 'object') for (const k of PX) av.peixes[k] = num(n.peixes[k], 30);
    PA.junta(av.passe, hoje, n.passe); // passe: só as contagens; prêmio pego quem marca é o servidor
    // mural: o progresso vem do jogador e só cresce; quem marca prêmio pego (ok) e caçada vencida (c = 2) é o servidor
    const D = n.dia; if (av.dia.d !== hoje) av.dia = { d: hoje, q: [0, 0, 0], c: [0, 0], ok: [0, 0, 0, 0], t: [0, 0, 0, 0] }; av.dia.t ||= [0, 0, 0, 0]; av.dia.e ||= [0, 0, 0, 0, 0, 0, 0, 0, 0]; /* achados do dia e o presente do mascate */ if (D && D.d === hoje && Array.isArray(D.e)) av.dia.e = av.dia.e.map((v, i) => Math.max(v, num(D.e[i], 1))); if (D && D.d === hoje && Array.isArray(D.t) && av.fim) for (const i of [0, 1, 2, 3]) av.dia.t[i] = Math.max(av.dia.t[i], num(D.t[i], 1)); if (D && D.d === hoje && Array.isArray(D.q) && Array.isArray(D.c)) { missoesDia(hoje).forEach((m, i) => { av.dia.q[i] = Math.max(av.dia.q[i], num(D.q[i], m.n)); }); for (const i of [0, 1]) if (!i || av.chefe) av.dia.c[i] = Math.max(av.dia.c[i], num(D.c[i], 1)); } return pts;
  }
  const serveLoja = (k, cls) => Object.hasOwn(LOJA, k) && (!LOJA[k].so || LOJA[k].so.includes(cls));

  // ---------- números de combate de um personagem online (no solo quem calcula é o próprio jogo)
  function numeros(p) {
    const b = {}, d = { atk: 1, vidaMax: 0, energia: 100, regen: 7, poder: 1, vel: 1, crit: .08 }; for (const t of ['arma', 'corpo', 'anel']) { const it = p.itens.find(i => i.i === p.eq[t]); if (it) { const o = bonusItem(it); for (const k in o) b[k] = (b[k] || 0) + o[k]; } else { const l = String(p.eq[t] || ''), q = l[0] === '$' && LOJA[l.slice(1)]?.b; for (const k in q) b[k] = (b[k] || 0) + q[k]; } }
    const ex = extrasAv(p.av); for (const c in ex) d[c] += ex[c];
    for (const k in POR) for (const c in POR[k]) d[c] += POR[k][c] * valePts(k, p.st[k]); const C = CLS[p.cls], be = ELEMS[p.el]?.b || {}, B = k => (b[k] || 0) + (be[k] || 0);
    return { cls: p.cls, el: p.el, nivel: p.nivel, hp: C.hp + Math.round(d.vidaMax) + (p.nivel - 1) * 6 + B('vida'), atk: C.atk * (1 + (p.nivel - 1) * .08) * d.atk * (1 + (p.av?.arma || 0) * .22) * (1 + B('dano')), def: Math.min(.75, B('def')), casca: C.casca || 1, poder: d.poder + B('poder') + (p.ren | 0) * REN.poder, crit: d.crit + B('crit') + (C.crit || 0), rit: (1 + valePts('agil', p.st.agil) * .02) * (1 + B('rit')), vel: C.vel * (d.vel + B('vel')), energia: d.energia, regen: d.regen + B('regen'), cura: B('cura'), tec: [p.av?.uso?.a, p.av?.uso?.b].filter(Boolean) };
  }

  // ---------- Força: o número do ranking. O elemento não conta (ele vem por sorteio) e renascer nunca faz cair: cada renascimento vale os 40 níveis já feitos
  const forcaItem = it => (10 + 6 * it.a) * RAR[it.r].q * (1 + .08 * it.u), forcaLoja = k => { const L = LOJA[k]; return !L ? 0 : L.caca ? 25 : 5 + L.p / 6; };
  function forca(p) {
    const ren = p.ren | 0, nivel = 25 * (p.nivel - 1 + NIVEL_MAX * ren), eq = Math.round(['arma', 'corpo', 'anel'].reduce((s, t) => { const v = String(p.eq?.[t] || ''), it = v && p.itens.find(i => i.i === v); return s + (it ? forcaItem(it) : v[0] === '$' ? forcaLoja(v.slice(1)) : 0); }, 15 * (p.av?.arma | 0)));
    const torre = 15 * (p.max | 0), mis = 8 * Math.max(0, p.pts + Object.values(p.st).reduce((a, b) => a + b, 0) - 3 * (p.nivel - 1) - REN.pts * ren); return { f: 100 + nivel + eq + torre + mis, p: [nivel, eq, torre, mis] };
  }

  // ---------- chefe da torre contra quem é forte demais para o andar. Ninguém derruba com um golpe só
  // forte: dano que mataria o chefe em TEMPO segundos. O que passa disso ajuda cada vez menos: 10 vezes mais forte bate por 1,26; 100 vezes, por 1,6
  // teto: o pedaço de um golpe acima de 5% da vida do chefe vale um quarto; piso: golpe do chefe tira pelo menos 7% da vida de quem o leva
  const DURO = { exp: .1, teto: .05, passa: .25, piso: .07, alto: .11 }, tempoTorre = andar => Math.min(28, 13 + 1.5 * andar), pesoTorre = n => n.atk * (3 * n.rit * (1 + .8 * lim(n.crit, 0, 1)) + 1.2 * n.poder);

  // ---------- a luta. Centro da sala = (0, 0)
  // ajudantes que os outros veem (lobo, torreta, esqueleto, urso): lista curta de números [tipo, x * 10, z * 10, ...], conferida aqui
  const RELOGIOS = ['inv', 'cdDef', 'cdPod', 'cdEsp', 'lento', 'tBolha', 'dura', 'tSalto', 'canto', 'urso', 'cdMil', 'guarda', 'postura', 'palma', 'some'];
  const limpaAj = l => Array.isArray(l) && l.length && l.length <= 27 && l.length % 3 === 0 && l.every((v, i) => Number.isInteger(v) && (i % 3 ? Math.abs(v) <= 5400 : v > 0 && v < 13)) ? l : null;
  const sabe = (j, k) => !!j.n.tec && j.n.tec.includes(k); // técnicas: ver provas.js
  class Luta {
    constructor(andar, jogs, o = {}) {
      this.andar = andar; this.c = chefeDe(andar); this.sorte = o.sorte || Math.random; this.confia = !!o.confia; this.t = 0; this.ev = []; this.ag = []; this.zonas = []; this.tiros = []; this.pocas = []; this.ondas = []; this.A = []; this.fim = ''; this.prox = 1; this.J = new Map();
      const F = forcaChefe(andar), k = jogs.length; this.dano = F.dano; const hp = Math.round(F.hp * (1 + .75 * (k - 1)));
      this.b = { id: 'b', x: 0, z: -3.5, fx: 0, fz: 1, hp, max: hp, r: this.c.r, fase: 0, t: 2.2, i: 0, q: 0, y: 0, tonto: 0, molha: 0, queima: 0, cdTonto: 0 };
      if (new.target === Luta) { const forte = F.hp / tempoTorre(andar); this.torre = Object.fromEntries(jogs.map(j => [j.id, Math.min(1, (forte / pesoTorre(j.n)) ** (1 - DURO.exp))])); }
      jogs.forEach((j, i) => this.poe(j, (i - (k - 1) / 2) * 1.6, 6));
    }
    // quanto da vida do inimigo este golpe tira de verdade, na torre
    pesa(e, d, id) { if (!this.torre) return d; const m = e === this.b ? e.max * DURO.teto / Math.max(1, Math.sqrt(this.J.size)) : e.max * .6; d *= this.torre[id] ?? 1; return Math.max(1, d <= m ? d : m + (d - m) * (e === this.b ? DURO.passa : 0)); }
    poe(j, x, z) { this.J.set(j.id, { id: j.id, n: j.n, x, z, fx: 0, fz: -1, hp: j.n.hp, max: j.n.hp, q: 0, inv: 1.5, bloq: 0, bolha: 0, tBolha: 0, lento: 0, chuva: 0, caido: 0, rev: 0, frascos: 3, en: j.n.energia, cdPod: 0, cdDef: 0, cdEsp: 0, dura: 0, canto: 0, urso: 0, cdMil: 0, tSalto: 0, verba: {}, folga: 6 }); }
    // canção do bardo: ele e quem está perto batem mais forte e andam mais rápido por um tempo
    cantar(j) { for (const o of this.vivos()) if (o === j || dist(o, j) < 6) { o.canto = CANTO.t; this.manda('canto', { j: o.id }); } }
    vivos() { return [...this.J.values()].filter(j => !j.caido); }
    em(s, f) { this.ag.push({ s, f }); }
    manda(e, o) { this.ev.push({ e, ...o }); }
    sair(id) { if (!this.J.delete(id)) return; this.manda('saiu', { j: id }); if (!this.fim && !this.vivos().length) this.acaba('perdeu'); }
    acaba(r) { if (this.fim) return; this.fim = r; this.ag = []; this.zonas = []; this.tiros = []; this.pocas = []; this.ondas = []; this.A = []; this.manda('fim', { r }); }

    // ----- o que o jogador pede
    mover(id, m) {
      const j = this.J.get(id); if (!j || j.caido || this.fim === 'perdeu') return; let { x, z } = m; const d = Math.hypot(x - j.x, z - j.z), R = Math.hypot(x, z);
      if (!this.confia) { if (d > j.folga) { this.manda('puxa', { j: id, x: j.x, z: j.z, so: id }); return; } j.folga -= d; } if (R > RAIO + .6) { x *= RAIO / R; z *= RAIO / R; } j.x = x; j.z = z; const f = Math.hypot(m.fx, m.fz) || 1; j.fx = m.fx / f; j.fz = m.fz / f; j.q = m.q | 0; j.aj = limpaAj(m.aj);
      if (j.n.cls === 'cavaleiro') { if (m.bloq && !j.bloq) j.bloq = this.t || .001; if (!m.bloq) j.bloq = 0; }
    }
    acao(id, a) {
      const j = this.J.get(id); if (!j || j.caido || this.fim) return; const n = j.n, C = this.confia;
      if (a === 'def') { if (j.cdDef <= 0) j.dup = 0; else if (sabe(j, 'dupla') && !j.dup) { j.dup = 1; j.cdDef = 0; } if (C || j.cdDef <= 0) j.tEsq = this.t; }
      if (a === 'def' && DEF[n.cls] && (C || j.cdDef <= 0)) this.defende(j, DEF[n.cls]);
      if (a === 'esp' && n.nivel >= 3 && (C || j.cdEsp <= 0)) { j.cdEsp = 5; j.inv = Math.max(j.inv, .9); if (n.cls === 'druida') j.urso = URSO.t; if (n.cls === 'samurai') this.salto(j, 6); if (n.cls === 'bardo') this.cantar(j); if (n.cls === 'sacerdote' && j.cdMil <= 0) { j.cdMil = 8; for (const o of this.vivos()) if (o === j || dist(o, j) < 6) this.curar(o, o.max * MILAGRE); } }
      if (a === 'pod' && (C || (j.cdPod <= 0 && j.en >= 30))) { j.cdPod = .5; j.en -= 35; if (n.el === 'raio' && n.cls === 'cavaleiro') { j.inv = Math.max(j.inv, .5); j.folga += 5.5; } if (n.cls === 'ladino' && (n.el === 'raio' || n.el === 'fogo')) { j.inv = Math.max(j.inv, n.el === 'raio' ? .5 : .3); this.salto(j, n.el === 'raio' ? 10 : 3); }
        const sp = SALTO_POD[n.cls + n.el]; if (sp) { j.inv = Math.max(j.inv, .4); this.salto(j, sp); } if (n.cls === 'bardo') this.cantar(j); const cc = CURA_CLS[n.cls]; if (cc) for (const o of this.vivos()) if (o === j || dist(o, j) < 5) this.curar(o, o.max * cc[o === j ? 0 : 1] * Math.min(1.6, n.poder));
        if (n.el === 'terra') j.dura = Math.max(j.dura, 2); if (CURA_EL[n.el]) for (const o of this.vivos()) if (CURA_EL[n.el][o === j ? 0 : 1] && (o === j || dist(o, j) < 5)) this.curar(o, o.max * CURA_EL[n.el][o === j ? 0 : 1] * Math.min(3, n.poder));
        if (n.el === 'agua' && CURA[n.cls]) { if (n.cls === 'cavaleiro') { j.bolha = Math.round(30 * n.poder + n.nivel * 4); j.tBolha = 8; } for (const o of this.vivos()) if (o === j || dist(o, j) < 4) this.curar(o, o.max * CURA[n.cls][o === j ? 0 : 1] * Math.min(3, n.poder)); } if (n.el === 'agua' && n.cls === 'mago') { j.chuva = 6; j.tc = 0; j.cx = j.x; j.cz = j.z; } }
      if (a === 'poc' && j.frascos > 0 && j.hp < j.max) { j.frascos--; this.curar(j, j.max * .4); this.manda('bebeu', { j: id }); }
    }
    // o que a classe faz a cada acerto: a canção aumenta o golpe, e o necromante rouba vida
    jeito(j) { if (j.n.cls === 'necromante' && this.t - (j.tr ?? -9) > .5) { j.tr = this.t; this.curar(j, Math.max(1, j.max * ROUBA)); } return j.canto > 0 ? CANTO.dano : 1; }
    defende(j, D) {
      j.cdDef = D.cd; if (D.inv) j.inv = Math.max(j.inv, D.inv); if (D.salto) this.salto(j, D.salto); for (const k of ['dura', 'guarda', 'postura', 'palma', 'some']) if (D[k]) j[k] = D[k];
      if (D.some) { j.sx = j.x; j.sz = j.z; } if (D.barr) j.barr = { x: j.x + j.fx * BARRA.longe, z: j.z + j.fz * BARRA.longe, fx: j.fx, fz: j.fz, t: D.barr };
      if (D.sopro) for (const s of [...this.tiros]) if (dist(s, j) < D.sopro && s.de !== j.id) this.apaga(s);
    }
    apaga(s) { this.tiros.splice(this.tiros.indexOf(s), 1); this.manda('tirofim', { i: s.id }); }
    // defesas que esperam o golpe chegar: seguram um só e respondem. Quem revida é o jogo da pessoa, ao receber o aviso
    segura(j) {
      const k = ['palma', 'postura', 'guarda'].find(k => j[k] > 0); if (!k || j.inv > 0) return false; j[k] = 0; j.inv = .55; if (k === 'palma') j.cdDef = 0; else this.desviou(j);
      this.manda({ palma: 'aparou', postura: 'contra', guarda: 'guardou' }[k], { j: j.id }); if (k === 'palma') this.parte(j, 2.2); return k;
    }
    // onde os inimigos pensam que a pessoa está: quem some na fumaça fica no lugar em que sumiu
    onde(j) { return j.some > 0 ? { x: j.sx, z: j.sz } : j; }
    salto(j, n) { j.tSalto = .7; j.folga += n; }
    curar(j, n) { const a = Math.min(j.max - j.hp, n); if (a >= 1) { j.hp += a; this.manda('cura', { j: j.id, n: Math.round(a) }); } }
    // golpe que o cliente diz ter acertado: o servidor confere distância e quanto dano aquele personagem consegue causar
    golpe(id, alvo, d, o = {}) {
      const j = this.J.get(id), e = alvo === 'b' ? this.b : this.A.find(a => a.id === alvo); if (!j || j.caido || !e || e.hp <= 0 || this.fim || !(d > 0)) return; const n = j.n;
      if (!this.confia) { if (dist(j, e) > CLS[n.cls].alc + e.r + 2.5) return; const tc = (sabe(j, 'danca') ? 1.4 : 1) * (sabe(j, 'contra') ? 1.25 : 1) * (sabe(j, 'onda') ? 1.15 : 1) * (sabe(j, 'eco') ? 1.15 : 1), cheio = n.atk * (6 + 8 * n.poder) * tc, v = j.verba[alvo] || (j.verba[alvo] = { v: cheio, t: this.t }); v.v = Math.min(cheio, v.v + (this.t - v.t) * n.atk * ((CLS[n.cls].verba || 6) * n.rit + (3 + n.rit) * n.poder) * tc); v.t = this.t; d = Math.min(d, v.v); v.v -= d; if (d < 1) return; }
      const el = o.el === n.el ? n.el : '', fm = el && ELEMS[el].f; if (!o.aj) j.some = 0; let k = ''; if (fm && fm === this.c.f[this.b.fase] && e === this.b) { d *= 1.5; k = 'f'; } if (fm === 'raio' && e.molha > 0) { d *= 1.4; k = 'c'; } if (e.tonto > 0) d *= 1.25; d *= this.jeito(j); if (this.sorte() < n.crit) { d *= 1.8; k = 'k'; }
      if (o.molha) { e.molha = 5; e.queima = 0; } if (o.queima && QUEIMA.includes(el)) { e.queima = 3.2; e.qd = n.atk * .28; e.qj = id; e.qel = el; }
      if (e !== this.b) { const q = dist(j, e) || 1; e.x += (e.x - j.x) / q * .35; e.z += (e.z - j.z) / q * .35; } this.tira(e, Math.max(1, Math.round(d * (.9 + this.sorte() * .2))), id, k, el);
    }
    tira(e, d, id, k, el, ve = d) { e.hp -= this.torre ? Math.round(this.pesa(e, d, id)) : d; this.manda('dano', { a: e.id, d: ve, k, el, j: id }); if (e.hp > 0) return; if (e !== this.b) { this.A.splice(this.A.indexOf(e), 1); this.manda('morreu', { a: e.id, x: e.x, z: e.z }); return; } e.hp = 0; this.acaba('venceu'); }
    // desvio na hora certa: o golpe chegou logo depois da defesa
    desviou(j) { if (this.t - (j.tEsq ?? -9) > .45 || this.t - (j.tPerf ?? -9) < .6) return; j.tPerf = this.t; this.manda('desviou', { j: j.id }); this.parte(j, 1.7); }
    parte(j, s) { if (sabe(j, 'tempo') && this.b.cdTonto <= 0) { this.b.tonto = Math.max(this.b.tonto, s); this.b.cdTonto = 7; } }
    // quanto o golpe do chefe pesa nesta pessoa, na torre. Piso: o mais forte também sente. Andares altos: lá o dano cresce muito mais que a vida, então o que passa de 11% da vida por golpe conta só um pedaço, para dar tempo de lutar
    pancada(j) { const u = this.dano * (1 - j.n.def) / j.max, t = DURO.alto, k = lim((this.andar - 30) / 60, 0, 1) * .93; return Math.max(DURO.piso, u > t ? t + (u - t) * (1 - k) : u) / u; }
    ferirJ(j, d, de, o = {}) {
      if (j.caido || this.fim) return; if (j.inv > 0 || j.n.cls === 'barbaro') this.desviou(j); if (j.inv > 0) return;
      { const k = this.segura(j); if (k) { if (k !== 'guarda' && de === this.b && this.b.cdTonto <= 0) { this.b.tonto = Math.max(this.b.tonto, 1.4); this.b.cdTonto = 7; } return; } } let v = this.torre ? d * this.pancada(j) : d;
      if (j.bloq && de) { const q = dist(j, de) || 1; if (((de.x - j.x) * j.fx + (de.z - j.z) * j.fz) / q > -.1 || q < .5) { if (this.t - j.bloq < (sabe(j, 'dupla') ? .46 : .3)) { j.inv = .5; this.manda('aparou', { j: j.id }); this.parte(j, 2.2); if (de === this.b && this.b.cdTonto <= 0) { this.b.tonto = 1.4; this.b.cdTonto = 7; } return; } v *= .2; this.manda('bloqueou', { j: j.id }); } }
      if (j.dura > 0) v *= .4; if (j.urso > 0) v *= URSO.sente; if (j.bolha > 0) { const a = Math.min(j.bolha, v); j.bolha -= a; v -= a; } v = Math.round(v * (1 - j.n.def) * (j.n.casca || 1)); j.inv = .65; if (v < 1) return; j.hp -= v; if (o.lento) j.lento = 1.4; this.manda('ferido', { j: j.id, d: v, l: o.lento ? 1 : 0 });
      if (j.hp <= 0 && sabe(j, 'folego') && !j.fol) { j.fol = 1; j.hp = 1; j.inv = 1.6; this.manda('folego', { j: j.id }); }
      if (j.hp <= 0) { j.hp = 0; j.caido = 1; j.rev = 0; j.bloq = j.bolha = j.chuva = 0; this.manda('caiu', { j: j.id }); if (!this.vivos().length) this.acaba('perdeu'); }
    }

    // ----- peças dos golpes
    zona(x, z, r, t, d, o = {}) { const R = Math.hypot(x, z); if (R > RAIO) { x *= RAIO / R; z *= RAIO / R; } this.zonas.push({ x, z, r, t, d, o }); this.manda('zona', { x: c2(x), z: c2(z), r, t, s: o.abrigo ? 1 : 0 }); }
    tiro(x, z, a, v, d, o = {}) { const s = { id: this.prox++, x, z, dx: Math.sin(a), dz: Math.cos(a), v, d, vida: o.vida || 3, r: o.r || .25, teia: o.teia }; this.tiros.push(s); this.manda('tiro', { i: s.id, x: c2(x), z: c2(z), dx: c2(s.dx), dz: c2(s.dz), v, l: s.vida, w: o.teia ? 1 : 0 }); }
    lacaio(x, z) { const L = LAC[this.c.lac], hp = Math.round(this.b.max * L.hp / Math.sqrt(this.J.size) * this.manso(.45)); this.A.push({ id: 'a' + this.prox++, tipo: this.c.lac, x, z, hp, max: hp, r: .45, t: 1 + this.sorte(), vel: L.vel, molha: 0, queima: 0, tonto: 0 }); }
    alvo() { const t = this.vivos(), a = t.filter(j => !(j.some > 0)), v = a.length ? a : t, j = v[Math.floor(this.sorte() * v.length)]; return j ? this.onde(j) : { x: 0, z: 5 }; }
    vira(p) { const b = this.b, d = dist(p, b) || 1; b.fx = (p.x - b.x) / d; b.fz = (p.z - b.z) / d; return Math.atan2(b.fx, b.fz); }

    golpear() {
      const b = this.b, c = this.c, F = b.fase + Math.min(2, c.volta), D = this.dano, S = this.sorte, g = c.g[b.i++ % c.g.length], p = this.alvo(), a = this.vira(p), todos = f => this.vivos().forEach(f), aviso = Math.max(.6, .95 - .05 * F);
      const desliza = (x, z, t, y = 0) => { const R = Math.hypot(x, z); if (R > RAIO - 1) { x *= (RAIO - 1) / R; z *= (RAIO - 1) / R; } b.vai = { x0: b.x, z0: b.z, x, z, t: 0, d: t, y }; };
      b.q = 4; this.manda('golpe', { g });
      if (g === 'pulo') { const n = 1 + (F > 0) + (F > 2); for (let i = 0; i < n; i++) this.em(i * (aviso + .35), () => { const q = this.alvo(); this.vira(q); this.zona(q.x, q.z, 2.5, aviso, D * 1.3, { chefe: 1 }); desliza(q.x, q.z, aviso, 3.4); if (F > 1) this.em(aviso, () => this.ondas.push(this.novaOnda(b.x, b.z, D * .7))); }); return n * (aviso + .35) + .9; }
      if (g === 'salva' || g === 'teia') { const n = 2 + F, k = g === 'teia' ? 3 : 3 + Math.min(4, F * 2); for (let i = 0; i < n; i++) this.em(.35 + i * .5, () => { const q = this.vira(this.alvo()); for (let h = 0; h < k; h++) this.tiro(b.x, b.z, q + (h - (k - 1) / 2) * .3, 5.2 + F * .3, D * .75, { teia: g === 'teia' }); }); return .8 + n * .5 + .7; }
      if (g === 'espiral') { const n = 16 + F * 6; for (let i = 0; i < n; i++) this.em(.4 + i * .14, () => { for (let h = 0; h < 2 + (F > 0); h++) this.tiro(b.x, b.z, i * .37 + h * 6.283 / (2 + (F > 0)), 4.2, D * .65, { vida: 3.2 }); }); return .4 + n * .14 + 1; }
      if (g === 'investida') { const n = 1 + (F > 0) + (F > 1); for (let i = 0; i < n; i++) this.em(i * (aviso + .55), () => { const q = this.alvo(); this.vira(q); const dx = b.fx, dz = b.fz; for (let h = 1; h < 7; h++) { const x = b.x + dx * h * 1.6, z = b.z + dz * h * 1.6; if (Math.hypot(x, z) < RAIO) this.zona(x, z, 1.15, aviso + h * .05, D * 1.1, { chefe: 1 }); } this.em(aviso, () => desliza(b.x + dx * 9.6, b.z + dz * 9.6, .35)); }); return n * (aviso + .55) + .9; }
      if (g === 'corte') { const n = 1 + F; for (let i = 0; i < n; i++) this.em(i * .75, () => { const q = this.alvo(); this.vira(q); desliza(b.x + b.fx * Math.max(0, dist(q, b) - 2), b.z + b.fz * Math.max(0, dist(q, b) - 2), .4); this.em(.4, () => { this.zona(b.x + b.fx * 1.8, b.z + b.fz * 1.8, 2.3, .55, D * 1.2, { chefe: 1 }); }); }); return n * .75 + 1.5; }
      if (g === 'cruz') { const n = 1 + (F > 0) + (F > 1); for (let i = 0; i < n; i++) this.em(i * 1.05, () => { const q = this.alvo(), g0 = i % 2 ? Math.PI / 4 : 0; for (let h = 0; h < 4; h++) for (let k = 0; k < 6; k++) { if (!k && h) continue; const x = q.x + Math.sin(g0 + h * Math.PI / 2) * k * 1.7, z = q.z + Math.cos(g0 + h * Math.PI / 2) * k * 1.7; if (Math.hypot(x, z) < RAIO) this.zona(x, z, .95, aviso + k * .06, D); } }); return n * 1.05 + 1.2; }
      if (g === 'chuva') { const n = 7 + F * 4; for (let i = 0; i < n; i++) this.em(i * .2, () => { const q = i % 2 ? this.alvo() : { x: (S() - .5) * 16, z: (S() - .5) * 16 }; this.zona(q.x + (S() - .5) * 2, q.z + (S() - .5) * 2, 1.35, aviso + .1, D); }); return n * .2 + 1.3; }
      if (g === 'onda') { const n = 1 + F; for (let i = 0; i < n; i++) this.em(.6 + i * 1.1, () => this.ondas.push(this.novaOnda(b.x, b.z, D))); return n * 1.1 + 1.6; }
      if (g === 'pocas') { todos(q => { for (let i = 0; i < 2 + F; i++) { const x = q.x + (i ? (S() - .5) * 7 : 0), z = q.z + (i ? (S() - .5) * 7 : 0); this.zona(x, z, 1.5, aviso, D * .7); this.em(aviso, () => { const P = { x, z, r: 1.5, t: 6 }; this.pocas.push(P); this.manda('poca', { x: c2(x), z: c2(z), r: 1.5, t: 6 }); }); } }); return 2; }
      if (g === 'some') { const n = 2 + (F > 0); for (let i = 0; i < n; i++) this.em(.3 + i * 1.1, () => { const q = this.alvo(), w = S() * 6.283; b.x = lim(q.x + Math.sin(w) * 4.5, -6.5, 6.5); b.z = lim(q.z + Math.cos(w) * 4.5, -6.5, 6.5); this.manda('sumiu', { x: c2(b.x), z: c2(b.z) }); const k = this.vira(q), m = 5 + F * 2; this.em(.45, () => { for (let h = 0; h < m; h++) this.tiro(b.x, b.z, k + (h - (m - 1) / 2) * .26, 5.4, D * .75); }); }); return .3 + n * 1.1 + .8; }
      if (g === 'sopro') { const n = 14 + F * 5, l = S() < .5 ? 1 : -1; for (let i = 0; i < n; i++) this.em(.6 + i * .09, () => { const q = a + l * (i / n - .5) * 2.4; b.fx = Math.sin(q); b.fz = Math.cos(q); for (const h of [-.1, .1]) this.tiro(b.x + Math.sin(q) * 1.4, b.z + Math.cos(q) * 1.4, q + h, 7.5, D * .7, { vida: 1.6, r: .35 }); }); return .6 + n * .09 + 1.1; }
      if (g === 'abrigo') { const w = S() * 6.283, n = 1 + (this.J.size > 2 ? 1 : 0), L = []; for (let i = 0; i < n; i++) L.push({ x: Math.sin(w + i * 3.1) * 5, z: Math.cos(w + i * 3.1) * 5 }); const t = 2.6 - F * .15; L.forEach(q => this.zona(q.x, q.z, 2, t, 0, { abrigo: 1 })); this.manda('abrigo', { t }); this.em(t, () => { this.manda('explode', {}); todos(j => { if (!L.some(q => dist(q, j) < 2.2)) this.ferirJ(j, D * 2.2, null); }); }); return t + 1; }
      if (g === 'lacaios') { this.invoca(2 + Math.min(2, F) + (this.J.size > 2 ? 1 : 0)); return 1.5; }
      return 1;
    }
    // no máximo 4 monstrinhos ao mesmo tempo contra uma pessoa sozinha, e 6 contra um grupo; nos primeiros andares da torre, menos
    invoca(n) { n = Math.min(Math.min(this.J.size > 1 ? 6 : 4, this.torre ? this.andar : 9) - this.A.length, n); for (let i = 0; i < n; i++) { const w = this.sorte() * 6.283; this.lacaio(Math.sin(w) * 7, Math.cos(w) * 7); } }
    // nos primeiros andares os monstrinhos são mansos; do 12 em diante valem inteiros
    manso(v) { return this.torre ? Math.min(1, v + (1 - v) * (this.andar - 1) / 11) : 1; }
    // perseguem quem está mais perto e atacam sempre com aviso: gosma pula em cima, morcego mergulha, aranha cospe teia, esqueleto bate ou joga osso, sombra atira
    passoLacaios(dt) {
      this.tLac = Math.max(0, (this.tLac || 0) - dt); const D = this.dano * this.manso(.2);
      for (const e of this.A) {
        const L = LAC[e.tipo]; let p = null, d = 99; for (const j of this.vivos()) { const o = this.onde(j); if (dist(o, e) < d) { d = dist(o, e); p = o; } } if (!p) break; e.t -= dt; e.q = 0;
        if (e.vai) { const v = e.vai; v.t += dt; const k = lim((v.t - v.pre) / (v.d - v.pre), 0, 1); e.q = 1; e.x = v.x0 + (v.x - v.x0) * k; e.z = v.z0 + (v.z - v.z0) * k; e.y = Math.sin(k * Math.PI) * v.y; if (v.t >= v.d) { e.vai = null; e.y = 0; } continue; }
        if (e.mira > 0) { e.q = 1; e.mira -= dt; if (e.mira <= 0) this.tiro(e.x, e.z, Math.atan2(p.x - e.x, p.z - e.z), e.tipo === 'aranha' ? 5 : 5.8, D * .35, { teia: e.tipo === 'aranha', vida: 1.8 }); continue; }
        if (e.t <= 0 && d < L.alc && this.tLac <= 0) {
          e.t = 2.6 + this.sorte(); this.tLac = .45; const pula = (x, z, r, t, pre, y) => { const R = Math.hypot(x, z); if (R > RAIO) { x *= RAIO / R; z *= RAIO / R; } this.zona(x, z, r, t, D * .45); e.vai = { x0: e.x, z0: e.z, x, z, t: 0, d: t, pre, y }; };
          if (e.tipo === 'gosma') pula(p.x, p.z, 1.05, .8, .3, 1.5); else if (e.tipo === 'morcego') pula(p.x, p.z, .9, .65, .3, -.5); else if (e.tipo === 'esqueleto' && d < 1.7) pula(e.x + (p.x - e.x) * .6, e.z + (p.z - e.z) * .6, 1.1, .6, .3, 0); else e.mira = .55; continue;
        }
        let s = d > L.perto + .3 ? 1 : d < L.perto - 1 ? -.7 : 0, mx = (p.x - e.x) / (d || 1) * s, mz = (p.z - e.z) / (d || 1) * s; if (!s) { mx = (p.z - e.z) / (d || 1) * .35; mz = -(p.x - e.x) / (d || 1) * .35; }
        for (const o of this.A) if (o !== e) { const k = dist(o, e); if (k < .9 && k > 0) { mx += (e.x - o.x) / k * .7; mz += (e.z - o.z) / k * .7; } } const v = e.vel * (e.molha > 0 ? .8 : 1); e.x += mx * v * dt; e.z += mz * v * dt; const R = Math.hypot(e.x, e.z); if (R > RAIO) { e.x *= RAIO / R; e.z *= RAIO / R; }
      }
    }
    novaOnda(x, z, d) { this.manda('onda', { x: c2(x), z: c2(z) }); return { x, z, d, r: 1, pego: new Set() }; }

    relogios(j, dt) { for (const k of RELOGIOS) j[k] = Math.max(0, (j[k] || 0) - dt); if (j.barr && (j.barr.t -= dt) <= 0) j.barr = null; }
    // alguma barreira no caminho deste tiro?
    barrado(s) { for (const j of this.J.values()) { const b = j.barr; if (!b || s.de && s.de === j.id) continue; const x = s.x - b.x, z = s.z - b.z; if (Math.abs(x * b.fx + z * b.fz) < .35 && Math.abs(x * b.fz - z * b.fx) < BARRA.meio) return true; } return false; }
    passo(dt) {
      if (this.fim) return; this.t += dt; const b = this.b, pr = this.ag.filter(a => (a.s -= dt) <= 0); if (pr.length) { this.ag = this.ag.filter(a => a.s > 0); for (const a of pr) if (!this.fim) a.f(); } if (this.fim) return;
      for (const j of this.J.values()) {
        this.relogios(j, dt); if (!j.tBolha) j.bolha = 0; j.en = Math.min(j.n.energia + 25, j.en + (j.n.regen * 1.2 + 1) * dt); j.folga = Math.min(j.tSalto > 0 ? 13 : 7, j.folga + (j.n.vel * 1.35 + 1) * dt);
        if (j.caido) { const p = this.vivos().some(o => dist(o, j) < 1.8); j.rev = p ? j.rev + dt / 2.5 : Math.max(0, j.rev - dt / 4); if (j.rev >= 1) { j.caido = 0; j.rev = 0; j.hp = Math.round(j.max * .45); j.inv = 2; j.folga = 7; this.manda('levantou', { j: j.id }); } continue; }
        if (j.n.cura) j.hp = Math.min(j.max, j.hp + j.n.cura * dt); if (j.chuva > 0) { j.chuva -= dt; j.tc -= dt; if (j.tc <= 0) { j.tc = .7; for (const o of this.vivos()) if (Math.hypot(o.x - j.cx, o.z - j.cz) < 4.2) this.curar(o, o.max * .045 * Math.min(3, j.n.poder)); } }
      }
      for (const e of [b, ...this.A]) { e.molha -= dt; e.tonto = Math.max(0, e.tonto - dt); if (e.queima > 0) { e.queima -= dt; e.tq = (e.tq || 0) - dt; if (e.tq <= 0) { e.tq = .55; this.tira(e, Math.max(1, Math.round(e.qd)), e.qj, 'q', e.qel || 'fogo'); if (this.fim) return; } } }
      // chefe
      b.cdTonto -= dt; const f = b.hp > b.max * .66 ? 0 : b.hp > b.max * .33 ? 1 : 2; if (f > b.fase) { b.fase = f; b.tonto = 0; this.manda('fase', { f }); b.t = Math.max(b.t, 1); if (this.torre && this.c.lac && this.andar > 6) this.invoca(2 + (this.J.size > 2)); }
      if (b.vai) { const v = b.vai; v.t += dt; const k = Math.min(1, v.t / v.d); b.x = v.x0 + (v.x - v.x0) * k; b.z = v.z0 + (v.z - v.z0) * k; b.y = Math.sin(k * Math.PI) * v.y; if (k >= 1) { b.vai = null; b.y = 0; } }
      if (b.tonto <= 0) { b.t -= dt; if (b.t <= 0) b.t = this.golpear() + Math.max(.35, 1.1 - .2 * b.fase - .1 * this.c.volta); else if (!b.vai && b.t < 1.4) { b.q = 0; let p = null, d = 99; for (const j of this.vivos()) { const o = this.onde(j); if (dist(o, b) < d) { d = dist(o, b); p = o; } } if (p) { this.vira(p); const s = this.c.longe ? (d < 4 ? -1 : d > 7 ? 1 : 0) : d > 2.3 ? 1 : 0; b.x += b.fx * s * this.c.vel * dt; b.z += b.fz * s * this.c.vel * dt; const R = Math.hypot(b.x, b.z); if (R > RAIO - 1) { b.x *= (RAIO - 1) / R; b.z *= (RAIO - 1) / R; } b.anda = s; } } }
      // lacaios
      this.passoLacaios(dt);
      // perigos
      for (const z of [...this.zonas]) { z.t -= dt; if (z.t > 0) continue; this.zonas.splice(this.zonas.indexOf(z), 1); if (!z.o.abrigo) for (const j of this.vivos()) if (dist(j, z) < z.r + .1) this.ferirJ(j, z.d, z.o.chefe ? b : z); if (this.fim) return; }
      for (const s of [...this.tiros]) { s.vida -= dt; s.x += s.dx * s.v * dt; s.z += s.dz * s.v * dt; let f = s.vida <= 0 || Math.hypot(s.x, s.z) > RAIO + .8 || this.barrado(s); if (!f) for (const j of this.vivos()) if (dist(j, s) < s.r + .32) { if (j.inv > 0 && !j.bloq) { this.desviou(j); continue; } this.ferirJ(j, s.d, { x: j.x - s.dx, z: j.z - s.dz }, { lento: s.teia }); f = true; break; } if (this.fim) return; if (f) { this.tiros.splice(this.tiros.indexOf(s), 1); this.manda('tirofim', { i: s.id }); } }
      for (const o of [...this.ondas]) { o.r += 5.2 * dt; for (const j of this.vivos()) { const d = dist(j, o); if (!o.pego.has(j.id) && Math.abs(d - o.r) < .35) { o.pego.add(j.id); this.ferirJ(j, o.d, o); } } if (this.fim) return; if (o.r > 17) this.ondas.splice(this.ondas.indexOf(o), 1); }
      for (const p of [...this.pocas]) { p.t -= dt; if (p.t <= 0) this.pocas.splice(this.pocas.indexOf(p), 1); else for (const j of this.vivos()) if (dist(j, p) < p.r) { this.ferirJ(j, this.dano * .45, null); if (this.fim) return; } }
    }
    // retrato da luta para desenhar: números curtos, porque isto viaja pela rede várias vezes por segundo
    foto() { const r = v => Math.round(v * 100) / 100, b = this.b; return { b: [r(b.x), r(b.z), r(b.fx), r(b.fz), b.hp, b.max, b.fase, b.q, r(b.y), b.tonto > 0 ? 1 : 0, b.anda || 0, b.molha > 0 ? 1 : 0], a: this.A.map(e => [e.id, e.tipo, r(e.x), r(e.z), e.hp, e.max, e.q | 0, r(e.y || 0)]), j: [...this.J.values()].map(j => [j.id, r(j.x), r(j.z), r(j.fx), r(j.fz), Math.ceil(j.hp), j.max, j.q, j.caido, r(j.rev), Math.round(j.bolha), j.frascos, ...(j.aj ? [j.aj] : [])]) }; }
  }
  // ---------- chefe do mundo: um por servidor, a cada meia hora. Todos lutam juntos e podem entrar no meio
  // ---------- desafio da semana: um chefe e duas regras novas toda segunda-feira. Todos entram com a mesma força, e vale o tempo
  const REGRAS = {
    seco: ['Sem frascos', 'Nenhuma poção nesta luta. Desvie de tudo.'], pressa: ['Chefe apressado', 'Ele quase não descansa entre um golpe e outro.'],
    vidro: ['Corpo de vidro', 'Seus golpes doem muito mais. Os dele também.'], enxame: ['Enxame', 'Ajudantes chegam o tempo todo.'],
    mistura: ['Golpes roubados', 'Ele aprendeu os golpes de outro chefe.'], brasa: ['Chão em brasa', 'O chão queima onde você fica parado.'], terra: ['Terra inquieta', 'Ondas saem do chefe sem aviso. Pule ou defenda.'],
  }, PARES = [['mistura', 'pressa'], ['vidro', 'brasa'], ['enxame', 'seco'], ['terra', 'mistura'], ['pressa', 'vidro'], ['brasa', 'enxame'], ['seco', 'mistura'], ['terra', 'vidro'], ['enxame', 'pressa'], ['seco', 'brasa'], ['mistura', 'enxame'], ['pressa', 'terra'], ['vidro', 'seco']];
  const semanaDe = d => Math.floor((d + 3) / 7), fimDaSemana = n => fimDoDia(n * 7 + 3), desafioDe = n => ({ n, tipo: n * 3 % 10, r: PARES[n % PARES.length], outro: (n * 3 + 4) % 10 });
  // vida: quanto cada classe costuma bater; assim o tempo no ranking depende de quem joga, não da classe
  const PESO_SEM = { cavaleiro: 1, mago: .72, arqueira: .68, ladino: .92, barbaro: 1, domador: .72, druida: .72, bardo: .72, lanceira: .92, inventora: .74, pirata: .88, sacerdote: .66, samurai: 1, necromante: .74, monge: .98 }, VIDA_SEM = 4000, DANO_SEM = 46;
  class LutaSemana extends Luta {
    constructor(n, j, o = {}) {
      const D = desafioDe(n); super(D.tipo + 1, [j], o); this.des = D; this.g = Object.fromEntries(D.r.map(r => [r, 1])); const c = this.c = { ...this.c }, u = chefeDe(D.outro + 1);
      if (this.g.mistura) { c.g = c.g.flatMap((g, i) => [g, u.g[i % u.g.length]]); c.lac = c.lac || u.lac; } c.lac = c.lac || 'sombra';
      this.b.hp = this.b.max = Math.round(VIDA_SEM * (o.vida || 1) * PESO_SEM[j.n.cls] * (this.g.vidro ? 1.35 : 1) * (this.g.enxame ? .85 : 1)); this.dano = DANO_SEM; this.J.get(j.id).frascos = this.g.seco ? 0 : 1; this.tr = 6;
    }
    tira(e, d, id, k, el) { super.tira(e, this.g.vidro ? Math.round(d * 1.6) : d, id, k, el); }
    ferirJ(j, d, de, o) { super.ferirJ(j, this.g.vidro ? d * 1.6 : d, de, o); }
    manso() { return .3; } // aqui todos lutam com a mesma força: os monstrinhos incomodam sem decidir a luta
    golpear() { return super.golpear() * (this.g.pressa ? .8 : 1); }
    passo(dt) {
      super.passo(dt); if (this.fim) return; if (this.t > 600) return this.acaba('perdeu'); if (this.g.pressa && this.b.tonto <= 0 && this.b.t > 0) this.b.t -= dt * .12;
      if ((this.tr -= dt) > 0) return; const G = this.g, p = this.alvo(), b = this.b, D = this.dano; this.tr = G.enxame ? 9 : G.terra ? 7.5 : 6;
      if (G.enxame && this.A.length < 4) for (const s of [-1, 1]) { const w = this.sorte() * 6.283; this.lacaio(Math.sin(w) * 7.5 * s, Math.cos(w) * 7.5); }
      if (G.terra) { this.zona(b.x, b.z, 1.6, .8, D * .5); this.em(.8, () => this.ondas.push(this.novaOnda(b.x, b.z, D * .8))); }
      if (G.brasa) { const { x, z } = p; this.zona(x, z, 1.5, .9, D * .6); this.em(.9, () => { this.pocas.push({ x, z, r: 1.4, t: 7 }); this.manda('poca', { x: c2(x), z: c2(z), r: 1.4, t: 7 }); }); }
    }
  }
  // o prêmio sai uma vez por semana, na primeira vitória
  const premioSemana = (nivel, max, cls, sorte = Math.random) => ({ xp: Math.round(60 + xpProx(nivel) * .5), moedas: 300 + 20 * nivel, item: sortearItem(Math.max(1, max), cls, sorte, 2) });

  const MUNDO = { nome: 'Titã do Eclipse', cor: '#ffb43a', cor2: '#fff0b0', f: ['raio', 'agua', 'fogo'], g: ['chuva', 'onda', 'cometa', 'cruz', 'lacaios', 'abrigo', 'espiral', 'cometa', 'pulo'], lac: 'sombra', vel: 1.3, r: 1.7, tipo: 'mundo', volta: 0, fala: 'O sol é meu. Venham todos.' };
  const CICLO = 18e5, JUNTA = 60, DURA = 480; // a cada 30 minutos; 1 minuto para juntar gente; o portal fecha depois de 8
  const cicloMundo = t => { const n = Math.floor(t / CICLO), s = (t - n * CICLO) / 1000; return { n, aberto: s < DURA, acorda: Math.max(0, JUNTA - s), resta: Math.max(0, DURA - s), prox: CICLO / 1000 - s }; };
  // Titã e gigantes têm força FIXA: só a torre acompanha a força de quem entra. Quem é fraco não vence e precisa treinar; quem treina sente a diferença.
  // pesoMundo: dano de verdade em 100 segundos, com os poderes que a energia permite soltar. REF: o de um herói de Força 40.000
  // A diferença real entre um novato e ele passa de 50 mil vezes; exp a encurta, para um amigo de Força menor ainda ajudar. Cada 1.000 de vida são 100 segundos desse herói
  const pesoMundo = n => n.atk * (3 * n.rit * (1 + .8 * lim(n.crit, 0, 1)) + 4.5 * n.poder * Math.min(1.1, n.regen / 35)) * 100;
  const FIXO = { ref: 6.5e9, exp: .4, vida: 2850, aguenta: 1.28e5, doi: .17, min: .1, max: .6, pede: 20000 }, valeMundo = peso => 1000 * (peso / FIXO.ref) ** FIXO.exp;
  // parte da vida que um golpe de força m tira de quem o leva, já contando a defesa. Nunca derruba de uma vez só
  const doiFixo = (n, m = 1, base = FIXO.doi) => lim(m * base * (FIXO.aguenta * (1 - Math.min(.9, n.def)) / n.hp) ** FIXO.exp, FIXO.min * Math.min(1, m), FIXO.max);
  class LutaMundo extends Luta {
    constructor(o = {}) { super(1, [], o); this.c = MUNDO; this.dano = 1; const v = o.vida || FIXO.vida; Object.assign(this.b, { hp: v, max: v, r: MUNDO.r, z: -2, t: 1.5 }); this.esp = o.esp || 0; this.resta = o.resta || DURA; this.pl = new Map(); this.tp = 0; this.tx = 5; }
    entrar(j) {
      const a = this.sorte() * 2 - 1, p = this.pl.get(j.id) || { d: 0, peso: 0, on: 0, nome: j.nome || '' }; this.pl.set(j.id, p); this.poe(j, a * 4, 6.5); const q = this.J.get(j.id); q.inv = 2.5;
      if (p.saiu) { q.frascos = p.saiu.f; q.hp = Math.max(1, Math.min(q.max, p.saiu.hp)); if (p.saiu.c) { q.hp = 0; q.caido = 1; } }
    }
    sair(id) { const j = this.J.get(id), p = this.pl.get(id); if (!j) return; p.saiu = { f: j.frascos, hp: j.hp, c: j.caido }; this.J.delete(id); this.manda('saiu', { j: id }); }
    manso(v) { return v > .3 ? .25 : 1; } // com a vida fixa, os monstrinhos aguentam um quarto, para a luta ser contra o Titã; o golpe deles vale inteiro
    acaba(r) { if (r !== 'perdeu') super.acaba(r); } // todos caídos não encerra: cada um levanta sozinho depois de um tempo
    golpe(id, alvo, d, o) { if (this.esp <= 0) super.golpe(id, alvo, d, o); }
    tira(e, d, id, k, el) {
      const p = this.pl.get(id); if (p) { if (!p.on && this.J.has(id)) { p.on = 1; const F = pesoMundo(this.J.get(id).n); p.peso = valeMundo(F); p.k = p.peso / F; } p.d += Math.min(d * (p.k || 1), e.hp); } super.tira(e, d * (p?.k || 1), id, k, el, d); // na tela aparece o dano de verdade
    }
    ferirJ(j, d, de, o) { super.ferirJ(j, doiFixo(j.n, d) * j.max / (1 - j.n.def), de, o); }
    golpear() {
      const b = this.b, g = this.c.g[b.i % this.c.g.length]; if (g !== 'cometa') return super.golpear(); b.i++; b.q = 4; this.vira(this.alvo()); this.manda('golpe', { g }); const n = 2 + b.fase; for (let i = 0; i < n; i++) this.em(.2 + i * .95, () => { const v = this.vivos(); while (v.length > 10) v.splice(Math.floor(this.sorte() * v.length), 1); for (const q of v) this.zona(q.x, q.z, 1.7, .85, 1.1); }); return n * .95 + 1.2;
    }
    placar() { return [...this.pl].filter(p => p[1].d > 0).sort((a, b) => b[1].d - a[1].d).map(([id, p]) => [id, Math.round(p.d), p.nome]); }
    ajudou(id) { const p = this.pl.get(id); return !!p && p.d >= p.peso * .08 && p.d > 0; }
    passo(dt) {
      if (this.fim) return; this.resta -= dt; if (this.resta <= 0) return this.acaba('fugiu'); if (this.esp > 0) { this.esp -= dt; this.t += dt; for (const j of this.J.values()) { j.inv = 1; j.folga = Math.min(7, j.folga + (j.n.vel * 1.35 + 1) * dt); } if (this.esp <= 0) this.manda('acordou'); return; } if (!this.J.size) return;
      for (const j of this.J.values()) if (j.caido) { j.auto = (j.auto || 0) + dt; if (j.auto >= 10) { j.caido = j.rev = 0; j.hp = Math.round(j.max * .6); j.inv = 2; j.folga = 7; this.manda('levantou', { j: j.id }); } } else j.auto = 0;
      super.passo(dt); if (this.fim) return; if ((this.tp -= dt) <= 0) { this.tp = 1.5; this.manda('placar', { l: this.placar() }); }
      // com mais gente, o chefe atinge mais lugares ao mesmo tempo
      if ((this.tx -= dt) <= 0) { this.tx = 3; const n = Math.floor(this.vivos().length / 3); for (let i = 0; i < n; i++) { const q = this.alvo(); this.zona(q.x, q.z, 1.5, 1, 1); } }
    }
    foto() { const f = super.foto(); f.b[4] = Math.ceil(this.b.hp); f.b[5] = Math.ceil(this.b.max); for (const a of f.a) a[4] = Math.ceil(a[4]); f.r = Math.round(this.resta); f.e = Math.max(0, Math.ceil(this.esp)); return f; }
  }
  // o item acompanha o recorde de cada um na torre e nunca é comum. Entre os 3 que mais ajudaram, com 4 ou mais na luta, é pelo menos épico
  function premioMundo(p, venceu, pos, de, sorte = Math.random) {
    const k = venceu ? 1 : .3, topo = venceu && de > 3 && pos <= 3, R = { xp: Math.round((20 + xpProx(p.nivel) * .3) * k), moedas: Math.round((50 + 8 * p.nivel) * k * (topo ? 1.5 : 1)) }; if (!venceu) return R;
    const a = Math.max(1, p.max), it = sortearItem(a, p.cls, sorte, topo ? 2 : 1); it.n = it.n.slice(0, -DE[(a - 1) % 10].length) + 'do Eclipse'; it.m = 1; R.item = it; return R;
  }
  // o que cada jogador ganha ao vencer. inedito: primeira vez neste andar
  function recompensa(andar, cls, inedito, sorte = Math.random) { const p = premio(andar); return { xp: Math.round(p.xp * (inedito ? 1.5 : 1)), moedas: Math.round(p.moedas * (inedito ? 1.5 : 1)), item: sortearItem(andar, cls, sorte, andar % 10 === 0 ? 2 : inedito ? 1 : 0) }; }
  return { RAIO, CLS, NOVAS, DEF, BARRA, CURA_CLS, MILAGRE, CANTO, URSO, ROUBA, limpaAj, CURA, ELS, ELEMS, RAROS, QUEIMA, CURA_EL, chancesEl, sortearEl, diaDe, fimDoDia, missoesDia, cacasDia, premioMissao, premioCaca, ANEL_CACA, PEIXES, PX, PTS_FEITO, sortearPeixe, POR, MAXST, MEIO, valePts, custoRefaz, REN, impedeRen, ptsRen, NIVEL_MAX, xpProx, CHEFES, chefeDe, RAR, sortearItem, bonusItem, custoMelhoria, valorVenda, MAX_U, MAX_ITENS, FOLGA_ITENS, guardarItem, numeros, forca, LOJA, FORJA, FEITO, novaAv, extrasAv, juntarAv, serveLoja, MUNDO, CICLO, cicloMundo, pesoMundo, valeMundo, doiFixo, FIXO, LutaMundo, premioMundo, REGRAS, semanaDe, fimDaSemana, desafioDe, LutaSemana, premioSemana, Luta, recompensa, forcaChefe };
})();
if (typeof module !== 'undefined') module.exports = TORRE;
