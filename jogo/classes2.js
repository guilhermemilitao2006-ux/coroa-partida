// CLASSES NOVAS: as dez que entraram depois. Textos, desenho, golpes, poderes, defesas, especiais e os ajudantes (lobo, torreta, esqueleto).
// Os números que valem na torre e no servidor estão em regras.js.
Object.assign(CLASSES, {
  domador: { nome: 'Domador', ico: 'lanca', roupa: 'pelego', icoDef: 'salto', vt: 13, texto: 'Meia distância. Um lobo luta ao lado e morde quem você acertar.', defesa: 'Rolamento', dicaDef: 'Rola para longe, e o lobo salta no inimigo mais perto.', verbo: 'rola', segredo: 'O lobo nunca se perde de você.', especial: 'Matilha', arma: 'Sua lança curta', ordem: 'Matilha do Norte', rival: 'a Tribo do Trovão', intro: 'Os lobos do norte uivaram a noite inteira quando a coroa se partiu. Você e o seu desceram até a Vila do Vale.', forja: 'Bicho bonito! E essa lança, quer que eu afie?', dica: 'Seu lobo morde quem você acerta. Escolha bem o primeiro alvo.' },
  druida: { nome: 'Druida', ico: 'galho', roupa: 'folhagem', icoDef: 'salto', vt: 11.5, texto: 'Ataca de longe com a natureza. No especial vira um urso.', defesa: 'Voo do corvo', dicaDef: 'Voa para a frente em forma de corvo, até por cima da água.', verbo: 'voa', segredo: 'O corvo atravessa a água.', especial: 'Forma de urso', arma: 'Seu cajado vivo', ordem: 'Roda das Raízes', rival: 'os magos da Torre', intro: 'As raízes contaram que a floresta perdeu a cor. Você seguiu o aviso delas até a Vila do Vale.', forja: 'Madeira viva? Essa eu nunca forjei. Quer tentar?', dica: 'Quem voa passa por cima de um lago. Tem uma ilhota a nordeste da floresta...' },
  bardo: { nome: 'Bardo', ico: 'alaude', roupa: 'casaca', icoDef: 'salto', vt: 10.5, texto: 'Ataca com música. As canções deixam você e os amigos mais fortes.', defesa: 'Passo de dança', dicaDef: 'Desliza para a frente sem levar dano.', verbo: 'dança', segredo: 'Todo poder vira canção: dano e velocidade maiores.', especial: 'Grande final', arma: 'Seu alaúde', ordem: 'Guilda das Canções', rival: 'a Irmandade das Sombras', intro: 'Uma coroa partida dá uma bela canção, mas falta o final. Você veio à Vila do Vale para escrever.', forja: 'Corda nova e madeira firme fazem a nota doer mais. Quer?', dica: 'Use seu poder antes da briga: a canção dura um pouco e ajuda quem está perto.' },
  lanceira: { nome: 'Lanceira', ico: 'lancal', roupa: 'peitoral', icoDef: 'salto', texto: 'Luta de perto com alcance maior. A lança atravessa todos em linha.', defesa: 'Salto com a lança', dicaDef: 'Salta por cima do perigo e bate onde cai.', verbo: 'salta', segredo: 'O salto passa por cima da água.', especial: 'Chuva de lanças', arma: 'Sua lança', ordem: 'Guarda da Fronteira', rival: 'a Ordem da Espada', intro: 'A Guarda da Fronteira viu a luz da coroa se apagar. Mandaram a melhor lança até a Vila do Vale: a sua.', forja: 'Lança boa é lança com ponta. Deixa eu ver a sua?', dica: 'Fique na ponta da lança: você acerta, e eles não.' },
  inventora: { nome: 'Inventora', ico: 'chavef', roupa: 'macacao', icoDef: 'torreta', vt: 14, texto: 'Ataca de longe e monta torretas que atiram sozinhas.', defesa: 'Torreta', dicaDef: 'Deixa uma torreta no lugar e pula para a frente. Até duas por vez.', verbo: 'monta uma torreta', segredo: 'A cada quarto tiro, uma bomba.', especial: 'Supertorreta', arma: 'Seu lançador', ordem: 'Oficina do Vapor', rival: 'a Torre dos Magos', intro: 'Seus aparelhos enlouqueceram na noite em que a coroa se partiu. Você veio à Vila do Vale descobrir por quê.', forja: 'Colega de ofício! Quer usar a minha bigorna?', dica: 'Monte as torretas antes de a briga começar e fique atrás delas.' },
  pirata: { nome: 'Pirata', ico: 'cutelo', roupa: 'casaco', icoDef: 'salto', vt: 17, moeda: .3, texto: 'Sabre de perto, pistola de longe. Rouba mais moedas dos monstros.', defesa: 'Cambalhota', dicaDef: 'Rola para longe e já fica pronto para atacar.', verbo: 'rola', segredo: 'Os monstros soltam 30% mais moedas para você.', especial: 'Canhonaço', arma: 'Seu sabre', ordem: 'Irmandade do Mar', rival: 'a Guarda da Mata', intro: 'Diziam que o tesouro do Vale valia a viagem. Uma coroa partida em quatro vale quatro viagens.', forja: 'Sabre enferrujado de sal! Quer que eu dê um trato?', dica: 'De longe você atira, de perto você corta. Não precisa escolher.' },
  sacerdote: { nome: 'Sacerdote', ico: 'baculo', roupa: 'batina', icoDef: 'escudol', vt: 12, texto: 'Luta de longe com luz. Todo poder também cura você e os amigos.', defesa: 'Escudo de luz', dicaDef: 'Por um instante, nada acerta você.', verbo: 'se protege', segredo: 'Qualquer elemento cura nas suas mãos.', especial: 'Milagre', arma: 'Seu báculo', ordem: 'Capela da Aurora', rival: 'a Irmandade das Sombras', intro: 'Os sinos da Capela tocaram sozinhos quando a coroa se partiu. Você caminhou até a Vila do Vale para ajudar.', forja: 'Uma bênção para a forja, e eu capricho no seu báculo. Feito?', dica: 'Numa luta em grupo, use o poder perto dos amigos: a cura alcança eles.' },
  samurai: { nome: 'Samurai', ico: 'katana', roupa: 'quimono', icoDef: 'salto', texto: 'Luta de perto. Poucos golpes, muito fortes.', defesa: 'Passo cortante', dicaDef: 'Avança sem levar dano e corta tudo pelo caminho.', verbo: 'avança', segredo: 'A katana quebra pedras rachadas.', especial: 'Corte final', arma: 'Sua katana', ordem: 'Casa do Dragão', rival: 'a Tribo do Trovão', intro: 'Seu mestre dizia que uma coroa partida pede uma lâmina inteira. Você viajou até a Vila do Vale.', forja: 'Que lâmina! Posso só chegar perto? Tá, eu afio.', dica: 'Passe pelo inimigo, não pare na frente dele. O seu passo também corta.' },
  necromante: { nome: 'Necromante', ico: 'cranio', roupa: 'mortalha', icoDef: 'osso2', vt: 11, texto: 'Frágil, ataca de longe. Chama esqueletos e rouba vida.', defesa: 'Véu das almas', dicaDef: 'Some, reaparece à frente e deixa um esqueleto no lugar. Até três.', verbo: 'some', segredo: 'Cada acerto devolve um pouco de vida.', especial: 'Exército dos mortos', arma: 'Seu cajado', ordem: 'Cripta do Silêncio', rival: 'a Capela da Aurora', intro: 'Os mortos pararam de sussurrar na noite em que a coroa se partiu. Você veio à Vila do Vale atrás do silêncio.', forja: 'Esse crânio está... me olhando? Tá bom, eu conserto.', dica: 'Deixe os ossos na frente e fique atrás. Eles não reclamam.' },
  monge: { nome: 'Monge', ico: 'punho', roupa: 'habito', icoDef: 'salto', texto: 'Muito rápido, luta com os punhos. Acertar sem parar deixa você mais forte.', defesa: 'Passo leve', dicaDef: 'Um passo rápido, que volta logo.', verbo: 'dá um passo leve', segredo: 'Dez acertos seguidos deixam seus golpes 30% mais fortes.', especial: 'Cem punhos', arma: 'Suas faixas', armas: 1, ordem: 'Escola do Punho', rival: 'a Ordem da Espada', intro: 'No Mosteiro do Alto, a vela que nunca apaga se apagou. Você desceu até a Vila do Vale para saber o motivo.', forja: 'Forjar... faixas? Bom, dá para pôr metal nelas.', dica: 'Não pare de bater. Enquanto acerta, você só melhora.' },
});
for (const k of TORRE.NOVAS) Object.assign(CLASSES[k], TORRE.CLS[k]);
Object.assign(PODER, {
  domador: { raio: ['Uivo do trovão', 'O lobo uiva e raios caem em até quatro inimigos.'], agua: ['Lobo da maré', 'Cura você e solta uma onda em volta de você e do lobo.'], fogo: ['Presas em brasa', 'Por 7 segundos, o lobo morde mais forte e queima.'] },
  druida: { raio: ['Nuvem de trovão', 'Uma nuvem solta cinco raios no lugar escolhido.'], agua: ['Orvalho', 'Cura você e faz brotar água no lugar escolhido.'], fogo: ['Sementes de brasa', 'Quatro sementes se espalham e explodem.'] },
  bardo: { raio: ['Acorde elétrico', 'Um acorde acerta todos à sua frente.'], agua: ['Balada da maré', 'Cura você e solta duas ondas em volta.'], fogo: ['Ritmo ardente', 'Quatro batidas de fogo em volta de você.'] },
  lanceira: { raio: ['Lança-trovão', 'Arremessa a lança, que atravessa tudo em linha.'], agua: ['Giro da maré', 'Cura você e gira a lança, empurrando todos.'], fogo: ['Estocada flamejante', 'Quatro estocadas de fogo em linha reta.'] },
  inventora: { raio: ['Bobina', 'Uma bobina dá choque em quem chega perto, seis vezes.'], agua: ['Canhão de água', 'Cura você e dispara três jatos fortes.'], fogo: ['Bomba-relógio', 'Joga uma bomba grande no lugar escolhido.'] },
  pirata: { raio: ['Tiro de trovão', 'Três tiros rápidos que atravessam os inimigos.'], agua: ['Maré alta', 'Cura você e manda uma onda para a frente.'], fogo: ['Barril de pólvora', 'Rola um barril que explode longe.'] },
  sacerdote: { raio: ['Julgamento', 'Raios caem em até quatro inimigos perto.'], agua: ['Água benta', 'Cura muito e molha todos em volta.'], fogo: ['Chama sagrada', 'Três colunas de fogo nascem no lugar escolhido.'] },
  samurai: { raio: ['Corte-relâmpago', 'Atravessa o campo num piscar, cortando tudo.'], agua: ['Corte da maré', 'Cura você e lança uma lâmina de água.'], fogo: ['Três sóis', 'Três cortes de fogo, cada um maior que o outro.'] },
  necromante: { raio: ['Correntes da alma', 'Raios roxos ligam até quatro inimigos.'], agua: ['Poço das almas', 'Um poço puxa vida de quem pisa nele e cura você.'], fogo: ['Fogo-fátuo', 'Cinco chamas perseguem os inimigos.'] },
  monge: { raio: ['Palma do trovão', 'Uma palmada que atordoa todos à frente.'], agua: ['Fluxo da maré', 'Cura você e acerta três vezes em volta.'], fogo: ['Punho do dragão', 'Avança com o punho em chamas e explode no fim.'] },
});

// ---------- ícones
Object.assign(ICONES, {
  lanca: [['.....ww.', '....www.', '....ww..', '...b....', '..b.....', '.b......', 'b.......'], { w: '#dfe7f2', b: '#8a5a2b' }],
  lancal: [['......ww', '....yww.', '....wy..', '...b.r..', '..b.....', '.b......', 'b.......'], { w: '#e8eef8', y: '#ffc83a', b: '#8a5a2b', r: '#cc3a3a' }],
  galho: [['....gg..', '...gggg.', '...gbgg.', '....b...', '...bb...', '...b.g..', '..b.gg..', '..b.....'], { g: '#7fd84a', b: '#7a4a26' }],
  alaude: [['......kk', '.....bk.', '....b...', '..www...', '.wwkww..', 'wwkkkww.', 'wwwkwww.', '.wwwww..'], { w: '#d08a3a', k: '#5a3020', b: '#8a5a2b' }],
  chavef: [['.w...w..', '.w...w..', '.wwwww..', '..www...', '...w....', '...w....', '...b....', '...b....'], { w: '#aab2c4', b: '#c98a4a' }],
  cutelo: [['.....ww.', '....www.', '...www..', '..www...', 'y.ww....', '.yy.....', '.byy....', 'b.......'], { w: '#dfe7f2', y: '#ffc83a', b: '#5a3b2a' }],
  baculo: [['...yy...', '..yooy..', '..yooy..', '...yy...', '...b....', '...b....', '...b....', '...b....'], { y: '#ffc83a', o: '#fff', b: '#d8a03a' }],
  katana: [['.......w', '......w.', '.....ww.', '....ww..', '...ww...', '.yww....', '..y.....', '.k......'], { w: '#f4f8ff', y: '#ffc83a', k: '#8a2430' }],
  cranio: [['.wwwww..', 'wwwwwww.', 'wkkwkkw.', 'wkkwkkw.', '.wwwww..', '..wkw...', '...b....', '...b....'], { w: '#efe9d6', k: '#3a2a58', b: '#5a4a40' }],
  punho: [['..wwww..', '.wwwwww.', 'wkwkwkw.', 'wwwwwww.', 'wwwwwww.', '.ooooo..', '.wwwww..', '.ooooo..'], { w: '#fff6e0', k: '#c98a5a', o: '#d4c4a4' }],
  torreta: [['..yy....', '.yccy...', 'yyyywww.', 'yyyywww.', '.yyy....', '..k.....', '.k.k....', 'k...k...'], { y: '#e0963a', c: '#7fe8ff', w: '#8d95a6', k: '#5a6078' }],
  escudol: [['..yyyy..', '.yowwoy.', 'yowwwwoy', 'yowwwwoy', 'yoowwooy', '.yoooy..', '..yyy...'], { y: '#ffc83a', o: '#fff0a0', w: '#ffffff' }],
  osso2: [['.w....w.', 'www..www', '.wwwwww.', '...ww...', '...ww...', '.wwwwww.', 'www..www', '.w....w.'], { w: '#efe9d6' }],
});
for (const [n, k, p] of [['pelego', 'pele', { '#': '#a8703a', o: '#cfd4e0' }], ['folhagem', 'manto', { '#': '#3f7a48', o: '#8fd84a', y: '#c8a050' }], ['casaca', 'gibao', { '#': '#b8406a', o: '#ffd83d' }], ['peitoral', 'cota', { '#': '#3558b8', o: '#dfe7f2' }], ['macacao', 'gibao', { '#': '#8a5a2b', o: '#f0e3cf' }], ['casaco', 'gibao', { '#': '#a82c36', o: '#fff6e0' }], ['batina', 'manto', { '#': '#e8dcc4', o: '#ffffff', y: '#ffc83a' }], ['quimono', 'gibao', { '#': '#8a2430', o: '#ffc83a' }], ['mortalha', 'manto', { '#': '#3a2a58', o: '#7ae05a', y: '#7ae05a' }], ['habito', 'gibao', { '#': '#f08a2a', o: '#8a2430' }]]) recolorir(n, k, p);

// ---------- armas e roupas da lojinha. Preço e bônus vêm de regras.js; aqui ficam o nome e as cores
{
  const LISTA = {
    domador: ['lanca', 'pelego', 'Lança curta', ['Azagaia de freixo', 'Lança de prata', 'Arpão do gigante', 'Lança de cristal'], ['Pelego de lã', 'Colete de couro cru', 'Pelego polar']],
    druida: ['galho', 'folhagem', 'Galho verde', ['Cajado de salgueiro', 'Cajado de carvalho', 'Raiz do gigante', 'Galho de cristal'], ['Manto de folhas', 'Manto de casca', 'Manto do inverno']],
    bardo: ['alaude', 'casaca', 'Alaúde de viagem', ['Viola ligeira', 'Alaúde de prata', 'Harpa do gigante', 'Lira de cristal'], ['Casaca de festa', 'Casaca dourada', 'Casaca polar']],
    lanceira: ['lancal', 'peitoral', 'Lança de treino', ['Pique ligeiro', 'Lança da guarda', 'Lança do gigante', 'Lança cristalina'], ['Peitoral de malha', 'Peitoral dourado', 'Peitoral polar']],
    inventora: ['chavef', 'macacao', 'Lançador de parafusos', ['Lançador leve', 'Lançador de prata', 'Canhão de mão', 'Lançador de cristal'], ['Avental de couro', 'Macacão reforçado', 'Macacão polar']],
    pirata: ['cutelo', 'casaco', 'Sabre velho', ['Cutelo leve', 'Sabre de prata', 'Alfanje do capitão', 'Sabre de cristal'], ['Casaco de lona', 'Casaco do capitão', 'Casaco polar']],
    sacerdote: ['baculo', 'batina', 'Báculo simples', ['Báculo leve', 'Báculo de prata', 'Báculo do bispo', 'Relicário de cristal'], ['Batina de linho', 'Batina bordada', 'Batina polar']],
    samurai: ['katana', 'quimono', 'Katana de treino', ['Katana leve', 'Katana de prata', 'Nodachi', 'Katana de cristal'], ['Quimono grosso', 'Armadura laqueada', 'Armadura do inverno']],
    necromante: ['cranio', 'mortalha', 'Cajado de osso', ['Cajado de costela', 'Cajado de prata negra', 'Crânio do gigante', 'Crânio de cristal'], ['Mortalha', 'Mortalha real', 'Mortalha gelada']],
    monge: ['punho', 'habito', 'Faixas de pano', ['Faixas leves', 'Faixas de prata', 'Manoplas do gigante', 'Punhos de cristal'], ['Hábito grosso', 'Hábito do mestre', 'Hábito polar']],
  };
  const COR = [{ lamina: '#9fe8d8', guarda: '#4a8f86', orbe: '#5fd0b0', haste: '#d8b078' }, { lamina: '#ffffff', guarda: '#6f8fd8', orbe: '#c4d8ff', haste: '#8d95a6' }, { lamina: '#f0b04a', guarda: '#a83a2a', orbe: '#ff9a4a', haste: '#a8703a', longa: 1 }, { lamina: '#7fe8ff', guarda: '#5a4fc0', orbe: '#8fffd8', haste: '#5a4fc0', longa: 1 }];
  const PAN = [null, { roupa: '#d8a03a', roupa2: '#a87222', ombro: '#ffe08a', gorro: '#d8a03a', gorro2: '#a87222' }, { roupa: '#a8dcff', roupa2: '#5f8fc8', ombro: '#e8fbff', gorro: '#d8f0ff', gorro2: '#7fa8d8' }], POLAR = { '#': '#7fb4e0', o: '#ffffff', y: '#5f8fc8' }, OURO = { '#': '#c8902a', o: '#ffe08a', y: '#fff3c0' };
  const T1 = { dano: v => `Dano +${v}%`, rit: v => v > 0 ? `ataque ${v}% mais rápido` : `${-v}% mais lento`, crit: v => `crítico +${v}%`, poder: v => `poder elemental +${v}%`, alc: () => 'alcance maior', fura: () => 'atravessa inimigos' };
  for (const c of TORRE.NOVAS) {
    const [ia, ir, base, armas, roupas] = LISTA[c]; ITENS_NOVOS[c + '1'] = { tipo: 'arma', so: c, ico: ia, nome: base, txt: CLASSES[c].armas ? 'Suas primeiras faixas' : `${/a( |$)/.test(base.split(' ')[0]) && !/^Alaúde/.test(base) ? 'Sua primeira' : 'Seu primeiro'} ${c === 'inventora' ? 'lançador' : c === 'sacerdote' ? 'báculo' : c === 'necromante' ? 'cajado' : c === 'druida' ? 'cajado' : base.split(' ')[0].toLowerCase()}`, custo: 0 };
    armas.forEach((nome, i) => { const k = c + (i + 2), L = TORRE.LOJA[k], v = COR[i]; recolorir(k, ia, c === 'alaude' ? { w: v.lamina } : ia === 'galho' ? { g: v.orbe } : ia === 'baculo' ? { y: v.lamina } : { w: v.lamina }); ITENS_NOVOS[k] = { tipo: 'arma', so: c, ico: k, nome, txt: Object.keys(L.b).map(b => T1[b](Math.round(L.b[b] * 100))).join(', '), custo: L.p, b: L.b, v, ...(L.q ? { req: L.q } : {}) }; });
    roupas.forEach((nome, i) => { const k = c + 'r' + (i + 1), L = TORRE.LOJA[k]; if (i) recolorir(k, ir, i > 1 ? POLAR : OURO); ITENS_NOVOS[k] = { tipo: 'corpo', so: c, ico: i ? k : ir, nome, txt: `Você recebe ${Math.round(L.b.def * 100)}% menos dano`, custo: L.p, b: L.b, ...(PAN[i] ? { v: PAN[i] } : {}), ...(L.q ? { req: L.q } : {}) }; });
  }
}
// a arma de nascença de cada classe nova
const BASE_NOVA = Object.fromEntries(TORRE.NOVAS.map(c => [c, c + '1']));

// ---------- desenho. Roupa e cores de cada uma; o que é só dela (chapéu, arma, galhada) vai em EXTRA
const PELE_M = { pele: '#c08455', pele2: '#96633c', rosa: '#c2694a' };
const FANT2 = {
  domador: E => ({ ...PELE_M, cabelo: '#4a2c1c', cabelo2: '#2f1a10', roupa: '#a8703a', roupa2: '#7a4d2c', detalhe: E.cor, bota: '#4a3020', calca: '#5a6a3a', ombro: '#a8703a', pelo: '#cfd4e0', capa: '#5a6a3a', capa2: '#3a4a24', curto: 1, barba: 1 }),
  druida: E => ({ ...PELE_E, cabelo: '#6a8a3a', cabelo2: '#48622a', roupa: '#3f7a48', roupa2: '#28522f', detalhe: E.cor, bota: '#4a3424', manto: 1, barba: 1 }),
  bardo: E => ({ ...PELE, cabelo: '#e8b84a', cabelo2: '#b88a2a', roupa: '#b8406a', roupa2: '#842848', detalhe: E.cor, bota: '#5a3b2a', calca: '#4a3a78', capa: '#4a3a78', capa2: '#2e2450', gorro: '#b8406a', gorro2: '#842848', curto: 1 }),
  lanceira: E => ({ ...PELE, cabelo: '#2f2638', cabelo2: '#1f1828', roupa: '#3558b8', roupa2: '#243c80', peito: '#dfe7f2', detalhe: E.cor, bota: '#5b6480', calca: '#e8ecf4', ombro: '#dfe7f2', capa: '#cc3a3a', capa2: '#8a2430', curto: 1, faixa: 1 }),
  inventora: E => ({ ...PELE_M, cabelo: '#e0622a', cabelo2: '#a8401a', roupa: '#f0e3cf', roupa2: '#cdb596', detalhe: E.cor, bota: '#5a3b2a', calca: '#6b5a48', avental: '#8a5a2b', curto: 1 }),
  pirata: E => ({ ...PELE_E, cabelo: '#2b1d1a', cabelo2: '#160e0d', roupa: '#a82c36', roupa2: '#741c28', peito: '#fff6e0', detalhe: E.cor, bota: '#2a2024', calca: '#3a3450', barba: 1, gorro: '#2a2438', gorro2: '#ffc83a' }),
  sacerdote: E => ({ ...PELE, cabelo: '#7a4a2a', cabelo2: '#54301a', roupa: '#f6f0e4', roupa2: '#d4c4a4', detalhe: E.cor, bota: '#8a6a3a', manto: 1, ombro: '#fff6e0', gorro: '#f6f0e4', gorro2: '#d4c4a4' }),
  samurai: E => ({ ...PELE, cabelo: '#2f2638', cabelo2: '#1f1828', roupa: '#8a2430', roupa2: '#5a1622', peito: '#2a2438', detalhe: E.cor, bota: '#2a2024', calca: '#3a3450', ombro: '#b83240', coque: 1 }),
  necromante: E => ({ pele: '#c8c4d8', pele2: '#9a94b4', rosa: '#a890c0', olho: '#3a9a4a', cabelo: '#efe6f8', cabelo2: '#b8a8cc', roupa: '#3a2a58', roupa2: '#221838', detalhe: E.cor, bota: '#1d1626', manto: 1, gorro: '#3a2a58', gorro2: '#221838' }),
  monge: E => ({ ...PELE_M, roupa: '#f08a2a', roupa2: '#b85a18', detalhe: E.cor, bota: '#6b4a34', calca: '#d8782a' }),
};
for (const c in FANT2) { const f = FANT2[c]; FANT2[c] = E => ({ ...f(E), extra: c }); }
// v: dados do quadro. L: lado, C: costas, q4: atacando, Y: topo da cabeça. haste: a posição de quem segura um cajado ou lança
const EXTRA = (() => {
  const mao = v => v.L ? (v.q4 ? 21 : 18) : v.C ? 4 : 21;
  // cajado em pé, com uma ponta desenhada por cima
  const vara = (R, o, v, ponta) => { const x = mao(v); R(x, v.Y + 7, 1, 19, o.haste || '#8a5a2b'); ponta(x, v.Y); };
  // arma longa deitada, na estocada de lado
  const deitada = (R, o, v, n) => { R(26 - n - 3, v.Y + 16, n, 1, o.haste || '#8a5a2b'); R(22, v.Y + 15, 3, 3, o.lamina || '#dfe7f2'); R(25, v.Y + 16, 1, 1, '#fff'); };
  const capuzao = (R, o, { L, C, Y }) => { R(7, Y + 1, 12, 3, o.gorro); R(9, Y, 8, 1, o.gorro); R(6, Y + 2, 2, 11, o.gorro); R(18, Y + 2, 2, 11, o.gorro2); if (C) { R(7, Y + 4, 12, 9, o.gorro); R(15, Y + 4, 4, 9, o.gorro2); } else if (L) { R(6, Y + 3, 6, 10, o.gorro); R(6, Y + 10, 5, 3, o.gorro2); } if (!C) R(L ? 11 : 8, Y + 3, L ? 8 : 10, 1, o.detalhe); };
  return {
    domador(R, o, v) {
      const { L, C, Y } = v, p = o.pelo, s = '#9aa2b4'; if (C) { R(6, Y + 13, 14, 5, p); for (const x of [6, 10, 14, 18]) R(x, Y + 18, 2, 1, p); R(15, Y + 13, 5, 4, s); } else if (L) { R(7, Y + 13, 10, 4, p); R(7, Y + 16, 3, 2, s); } else { R(5, Y + 13, 16, 3, p); R(6, Y + 16, 4, 1, p); R(16, Y + 16, 4, 1, s); R(18, Y + 13, 3, 3, s); }
      if (L && v.q4) return deitada(R, o, v, 14); vara(R, o, v, (x, Y) => { const n = o.longa ? 1 : 0; R(x - 1, Y + 3 - n, 3, 5 + n, o.lamina || '#dfe7f2'); R(x, Y + 1 - n, 1, 2, '#fff'); R(x - 1, Y + 8, 3, 1, o.guarda || '#5a3b2a'); });
    },
    druida(R, o, v) {
      const { L, C, Y } = v, k = '#d8a868', chifre = (x, s) => { R(x, Y - 3, 1, 4, k); R(x + s, Y - 5, 1, 3, k); R(x + s * 2, Y - 3, 1, 1, k); R(x + s * 3, Y - 5, 1, 2, k); }; if (L) { chifre(9, -1); chifre(14, 1); } else { chifre(8, -1); chifre(17, 1); }
      R(L ? 6 : 7, Y + 3, L ? 13 : 12, 1, '#8fd84a'); R(9, Y + 2, 2, 1, '#8fd84a'); R(14, Y + 2, 2, 1, '#c8f08a');
      vara(R, o, v, (x, Y) => { const g = o.orbe || '#8fe04a'; R(x - 1, Y + 2, 3, 4, g); R(x - 2, Y + 4, 2, 2, '#5fb03a'); R(x + 1, Y + 5, 2, 2, '#5fb03a'); R(x, Y + 3, 1, 1, '#fff'); if (o.longa) { R(x - 2, Y + 1, 1, 2, g); R(x + 2, Y + 1, 1, 3, g); } });
    },
    bardo(R, o, v) {
      const { L, C, Y } = v; R(L ? 5 : 4, Y + 3, 18, 2, o.gorro2); R(7, Y - 1, 12, 4, o.gorro); R(9, Y - 2, 8, 1, o.gorro); R(7, Y + 2, 12, 1, o.detalhe); const x = L ? 7 : C ? 7 : 18, s = L || C ? -1 : 1; R(x, Y - 3, 2, 5, '#fff6e0'); R(x + s, Y - 5, 2, 4, '#fff6e0'); R(x + s * 2, Y - 6, 2, 2, '#dfe7f2');
      const m = o.lamina || '#d08a3a', c = '#8a5a2b'; if (C) { R(9, Y + 15, 8, 7, m); R(10, Y + 14, 6, 9, m); R(15, Y + 8, 2, 7, c); R(14, Y + 7, 4, 2, c); } else if (L) { R(13, Y + 15, 6, 6, m); R(14, Y + 14, 4, 8, m); R(15, Y + 17, 2, 2, '#5a3020'); R(18, Y + 15 - (v.q4 ? 1 : 0), 6, 2, c); R(22, Y + 13, 2, 3, c); } else { R(8, Y + 16, 8, 6, m); R(9, Y + 15, 6, 8, m); R(11, Y + 18, 2, 2, '#5a3020'); R(15, Y + 15, 5, 2, c); R(19, Y + 13, 3, 3, c); R(9, Y + 16, 1, 3, '#fff3c0'); }
    },
    lanceira(R, o, v) {
      if (v.L && v.q4) return deitada(R, o, v, 18); const x = mao(v), Y = v.Y; R(x, Y, 1, 26, o.haste || '#8a5a2b'); R(x - 1, Y - 3, 3, 4, o.lamina || '#dfe7f2'); R(x, Y - 6, 1, 3, '#fff'); R(x - 2, Y + 1, 5, 1, o.guarda || '#ffc83a'); R(x - 1, Y + 2, 1, 4, '#cc3a3a'); if (o.longa) { R(x - 2, Y - 2, 1, 3, o.lamina); R(x + 2, Y - 2, 1, 3, o.lamina); }
    },
    inventora(R, o, v) {
      const { L, C, Y } = v; R(L ? 6 : 7, Y + 3, L ? 13 : 12, 1, '#5a3b2a'); if (!C) for (const x of L ? [14] : [8, 14]) { R(x, Y + 1, 4, 4, '#ffc83a'); R(x + 1, Y + 2, 2, 2, '#7fe8ff'); R(x + 1, Y + 2, 1, 1, '#fff'); }
      const k = o.lamina || '#aab2c4', k2 = o.guarda || '#c98a4a', n = o.longa ? 1 : 0; if (L) { const y = Y + (v.q4 ? 14 : 18); R(14, y, 9 + n, 3 + n, k); R(22 + n, y - 1, 2, 5 + n, k2); R(15, y + 3, 2, 3, k2); R(16, y, 4, 1, '#fff'); } else if (C) { R(8, Y + 14, 9, 7, '#8a5a2b'); R(9, Y + 15, 7, 2, '#c98a4a'); R(4, Y + 18, 2, 6, k); } else { R(19, Y + 13, 3 + n, 9, k); R(18, Y + 21, 5 + n, 2, k2); R(19, Y + 14, 1, 5, '#fff'); R(5, Y + 12, 2, 6, '#c98a4a'); }
    },
    pirata(R, o, v) {
      const { L, C, Y } = v, g = o.gorro, k = o.lamina || '#dfe7f2', y = o.guarda || '#ffc83a', n = o.longa ? 1 : 0; R(4, Y + 1, 18, 3, g); R(3, Y - 1, 3, 3, g); R(20, Y - 1, 3, 3, g); R(7, Y - 3, 12, 5, g); R(4, Y + 3, 18, 1, o.gorro2); if (!C) { const x = L ? 14 : 11; R(x, Y - 2, 4, 3, '#fff'); R(x + 1, Y - 1, 1, 1, g); R(x + 3, Y - 1, 1, 1, g); if (L) { R(15, Y + 7, 3, 4, TINTA); R(7, Y + 6, 11, 1, TINTA); } else { R(14, Y + 7, 4, 4, TINTA); R(7, Y + 6, 11, 1, TINTA); } }
      if (L) { if (v.q4) { R(20, Y + 14, 1, 4, y); R(21, Y + 15, 5, 2, k); } else { R(15, Y + 20, 1, 3, y); R(16, Y + 21, 7 + n, 2, k); R(22 + n, Y + 20, 2, 2, k); } } else { const a = C ? 4 : 20; R(a - 1, Y + 20, 4, 1, y); R(a, Y + 21, 2 + n, 6, k); R(a - 1, Y + 25, 2, 2, k); if (!C) { R(2, Y + 19, 5, 2, '#8d95a6'); R(5, Y + 20, 2, 3, '#8a5a2b'); } }
    },
    sacerdote(R, o, v) {
      const { L, C, Y } = v; R(8, Y - 4, 10, 7, o.gorro); R(10, Y - 6, 6, 2, o.gorro); R(15, Y - 4, 3, 7, o.gorro2); R(8, Y + 2, 10, 2, '#ffc83a'); if (!C) R(L ? 14 : 12, Y - 4, 2, 6, o.detalhe); if (!C) { const x = L ? 13 : 11; R(x, Y + 14, 4, 11, '#ffc83a'); R(x + 1, Y + 15, 2, 9, o.detalhe); }
      vara(R, o, v, (x, Y) => { const s = o.lamina || '#ffc83a'; R(x - 2, Y + 2, 5, 5, s); R(x - 1, Y + 3, 3, 3, '#fff'); R(x, Y, 1, 2, s); if (o.longa) { R(x - 3, Y + 4, 1, 1, s); R(x + 3, Y + 4, 1, 1, s); } });
    },
    samurai(R, o, v) {
      const { L, C, Y } = v, k = o.lamina || '#f4f8ff', y = o.guarda || '#ffc83a', n = o.longa ? 2 : 0; R(L ? 6 : 7, Y + 3, L ? 13 : 12, 2, '#fff'); if (!C) R(L ? 16 : 12, Y + 3, 2, 2, '#e8415a'); if (L) R(3, Y + 4, 4, 1, '#fff'); if (C) R(12, Y + 5, 2, 5, '#fff'); if (!L) { R(5, Y + 16, 3, 1, y); R(18, Y + 16, 3, 1, y); } R(8, Y + 19, 10, 2, o.detalhe);
      if (L) { if (v.q4) { R(19, Y + 14, 1, 4, y); R(20, Y + 15, 6, 1, k); R(20, Y + 16, 5, 1, '#c5cfdf'); } else { R(2, Y + 19, 12, 1, '#2a2438'); R(13, Y + 18, 1, 3, y); R(14, Y + 19, 4, 1, '#8a2430'); } } else { const x = C ? 4 : 20; R(x, Y + 15, 2, 4, '#2a2438'); R(x - 1, Y + 19, 4, 1, y); R(x, Y + 20, 2, 6 + (n > 0 ? 1 : 0), k); R(x + 1, Y + 20, 1, 6, '#c5cfdf'); if (!C) R(4, Y + 20, 2, 6, '#8a2430'); }
    },
    necromante(R, o, v) {
      capuzao(R, o, v); vara(R, { haste: o.haste || '#5a4a40' }, v, (x, Y) => { const w = o.lamina || '#efe9d6'; R(x - 2, Y + 1, 5, 5, w); R(x - 1, Y + 6, 3, 1, w); R(x - 1, Y + 3, 1, 2, TINTA); R(x + 1, Y + 3, 1, 2, TINTA); if (o.longa) { R(x - 3, Y, 1, 3, w); R(x + 3, Y, 1, 3, w); } });
    },
    monge(R, o, v) {
      const { L, C, Y } = v, w = o.lamina || '#fff6e0', s = o.guarda || '#d4c4a4', p = o.pele; if (!o.cabelo) { R(8, Y + 2, 10, 2, p); R(9, Y + 1, 8, 1, p); R(16, Y + 2, 2, 2, o.pele2); R(10, Y + 2, 2, 1, '#fff3d8'); } R(L ? 6 : 7, Y + 4, L ? 13 : 12, 1, o.detalhe); if (L) R(3, Y + 5, 4, 1, o.detalhe); if (C) R(12, Y + 5, 2, 5, o.detalhe);
      if (!C && !o.cilios) { R(L ? 14 : 8, Y + 14, 4, 5, p); } if (!C) for (let i = 0; i < 5; i++) R(L ? 11 + i : 8 + i * 2, Y + 14 + (i < 3 ? i : 4 - i), 1, 1, '#6b3a1c'); R(8, Y + 20, 10, 1, o.detalhe);
      if (L) { const x = v.q4 ? 20 : 12 + v.a; R(x, Y + (v.q4 ? 14 : 18), 4, 4, w); R(x, Y + (v.q4 ? 17 : 21), 4, 1, s); } else for (const [x, d] of [[4, v.l], [18, v.r]]) { const y = Y + (v.q4 && x > 9 ? 20 : 18) + d; R(x, y, 4, 4, w); R(x, y + 3, 4, 1, s); }
    },
  };
})();

// ---------- bichos e máquinas: folhas com 5 quadros nas 4 direções, como as dos bonecos
const folhasAj = {};
function folhaBicho(n) {
  if (folhasAj[n]) return folhasAj[n]; let l, p; const passos = (a, ...b) => [a, b[0] ? [...a.slice(0, -b[0].length), ...b[0]] : a];
  if (n === 'lobo' || n === 'fantasma') { l = passos(['..g........g....', '..gg......gg....', '..gpg....gpg....', '..gggggggggg....', '.gggggggggggg...', '.ggkkggggkkgg...', '.ggkyggggkygg..g', '.gwwggnnggwwg.gg', '..wwwwnnwwww..gg', '...wwwwwwww..gg.', '..gggwwwwggggg..', '.gggggwwggggggg.', '.gggggwwggggggg.', '.gg.ggggggg.ggg.', '.gg.gg...gg.ggd.', '.ww.ww...ww.ww..'], ['.ggg.gggg..gggg.', '..gg.gg...gg.gd.', '..ww.ww...ww.ww.']); p = n === 'lobo' ? { g: '#8a92a8', d: '#5f6680', w: '#e4e8f0', k: TINTA, y: '#ffd83d', n: TINTA, p: '#d99a8a' } : { g: '#9fb8ff', d: '#6f88d8', w: '#e8f0ff', k: '#3a4a90', y: '#ffffff', n: '#3a4a90', p: '#c4d4ff' }; }
  if (n === 'urso') { l = passos(['..bb..........bb..', '.bppb........bppb.', '.bppbbbbbbbbbbppb.', '..bbbbbbbbbbbbbb..', '..bbbbbbbbbbbbbb..', '..bbkkbbbbbbkkbb..', '..bbkgbbbbbbkgbb..', '..bbbbttttttbbbb..', '..bbbttnnnnttbbb..', '...bbttttttttbb...', '..bbbbttkkttbbbb..', '.bbbbbbbbbbbbbbbb.', 'bbbbbbllllllbbbbbb', 'bbbbbllllllllbbbbb', 'bbbbbllllllllbbbbb', 'bbbbbllllllllbbbbb', '.bbbbbllllllbbbbb.', '.bbbbb......bbbbb.', '.wbwbw......wbwbw.'], ['.bbbbbllllllbbbbb.', '..bbbbb....bbbbb..', '..wbwbw....wbwbw..']); p = { b: '#7a4a2a', p: '#c98a5a', k: TINTA, g: '#8fe04a', t: '#d8a878', n: TINTA, l: '#9a6438', w: '#fff6e0' }; }
  if (n === 'torreta') { l = [['.....cc......', '....cccc.....', '...cyyycc....', '..ccyyyccmmmm', '..cccccccmmmm', '..cccccccmmmm', '...ccccc.....', '....ddd......', '....ddd......', '...ddddd.....', '..dd.d.dd....', '.dd..d..dd...', 'dd...d...dd..']]; l.push(l[0]); p = { c: '#e0963a', y: '#7fe8ff', m: '#8d95a6', d: '#5a6078' }; }
  const f = l.map(x => deTexto(x, p, true)), e = f.map(espelhar), t = f.map(c => tex(c)), te = e.map(c => tex(c)), s = a => [a[0], a[1], a[0], a[1], a[1]]; return folhasAj[n] = { d: s(t), u: s(te), r: s(t), l: s(te), tela: f[0], w: f[0].width, h: f[0].height };
}
const OSSO_V = { olho: '#c08aff', musgo: '#8a5ae0' };
// n: número que viaja pela rede; m: força da mordida ou do tiro; cd: descanso; alc: de onde acerta; max: quantos por vez; t: quanto tempo fica
const AJUD = {
  lobo: { n: 1, f: () => folhaBicho('lobo'), esc: 1.15, vel: 6.6, m: 1, cd: .8, alc: .95 }, torreta: { n: 2, f: () => folhaBicho('torreta'), esc: 1.05, m: .4, cd: .7, tiro: 7, max: 2, t: 12 }, esqueleto: { n: 3, f: () => folha('esqueleto', '', OSSO_V, 'servo'), esc: .8, vel: 4.2, m: .35, cd: 1.1, alc: .9, max: 3, t: 14 },
  super: { n: 4, f: () => folhaBicho('torreta'), esc: 1.75, m: .25, cd: .42, tiro: 8.5, max: 1, t: 10, pod: 1 }, fantasma: { n: 5, f: () => folhaBicho('fantasma'), esc: 1.05, vel: 7, m: .2, cd: .8, alc: .95, max: 3, t: 8, pod: 1 }, morto: { n: 6, f: () => folha('esqueleto', '', OSSO_V, 'servo'), esc: .9, vel: 4.6, m: .12, cd: 1, alc: .9, max: 5, t: 10, pod: 1 },
}, AJ_N = Object.fromEntries(Object.values(AJUD).map(a => [a.n, a]));
const ajud = []; let ajOnde = null, eraUrso = false;
function tiraAj(a) { sumir(a.g); const i = ajud.indexOf(a); if (i >= 0) ajud.splice(i, 1); }
function limpaAjud() { ajud.slice().forEach(tiraAj); }
function poeAj(tipo, x, z) { const A = AJUD[tipo], l = ajud.filter(a => a.tipo === tipo); if (A.max && l.length >= A.max) tiraAj(l[0]); const a = { tipo, A, x, z, g: sprite(A.f(), A.esc), cd: .25 + rnd(.3), v: A.t || 1e9, dir: 'd', anda: 0, bate: 0, r: .3 }; ajud.push(a); part(x, .6, z, [ELEM[S.el].claro, '#fff'], 12, { vel: 3 }); return a; }
// quem o ajudante ataca: primeiro quem você acertou, depois o mais perto que já está na briga
function alvoAj(a, r) { const ok = e => e.hp > 0 && !protegido(e) && !e.copia && dist(e, P) < 7.5 + (e.r || 0) && dist(e, a) < r + (e.r || 0); if (P.marca && tempo - P.tMarca < 5 && ok(P.marca) && alvos().includes(P.marca)) return P.marca; return alvos().filter(e => ok(e) && !e.selo && e.est !== 'calmo').sort((p, q) => dist(p, a) - dist(q, a))[0]; }
const lobo = () => ajud.find(a => a.tipo === 'lobo');
function mordida(a, e, k = 1, o = {}) { const br = a.tipo === 'lobo' && P.brasa > 0; a.bate = .22; a.cd = a.A.cd; if (a.A.pod) k *= poder(); ferir(e, ataque() * a.A.m * k * (br ? 1.7 : 1), { el: S.el, kb: 1, aj: 1, queima: br, ...o }); part(e.x, .8, e.z, br ? ['#ff6a2b', '#ffd08a'] : [ELEM[S.el].claro, '#fff'], 5, { vel: 3 }); }
function passoAjuda(dt) {
  const fora = modo === 'titulo' || modo === 'criar' || !heroi, onde = fora ? null : torre || (pesa ? 'pesa' : 'mundo'); if (onde !== ajOnde) { ajOnde = onde; limpaAjud(); P.urso = P.canto = P.brasa = P.fluxo = 0; P.marca = null; } const u = !fora && P.urso > 0; if (u !== eraUrso) { eraUrso = u; if (!fora) { criarHeroi(); part(P.x, 1, P.z, ['#7a4a2a', '#8fe04a', '#fff'], 30, { vel: 5 }); som('grito'); } } ajudaAmigos(dt, fora); if (fora) return;
  if (P.canto > 0 && Math.random() < dt * 5) part(P.x + rnd(.6, -.6), 1.4, P.z, [ELEM[S.el].cor, '#fff3a0'], 1, { vy: 1.6, g: -.4, vel: .4, vida: .8, tam: .14 }); if (P.fluxo && tempo - P.tFluxo > 2.2) P.fluxo = 0; if (P.fluxo >= 10 && Math.random() < dt * 12) part(P.x, .8, P.z, ['#ffb04a', '#fff3a0'], 1, { vy: 2, g: 0, vel: .7 });
  const vivo = modo !== 'morto' && !torre?.caido; if (S.cls === 'domador' && vivo && !lobo()) { poeAj('lobo', P.x - P.fx * .9, P.z - P.fz * .9); } let k = 0; const luta = modo === 'jogo' && vivo && !torre?.fim && !(torre?.duelo && torre.foto.e);
  for (const a of [...ajud]) {
    const A = a.A; if (a.tipo === 'lobo' && S.cls !== 'domador') { tiraAj(a); continue; } a.cd -= dt; a.bate -= dt; if ((a.v -= dt) <= 0 || !vivo) { part(a.x, .6, a.z, ['#c8c4d8', '#fff'], 14, { vel: 3 }); tiraAj(a); continue; } if (modo !== 'jogo' && !rede) { pose(a.g, a.x, a.z, a.dir, 0); continue; }
    if (A.tiro) { const e = luta && alvoAj(a, A.tiro); if (e) { a.dir = e.x < a.x ? 'l' : 'd'; if (a.cd <= 0) { const d = dist(e, a) || 1, E = ELEM[S.el]; a.cd = A.cd; a.bate = .12; tiro(a.x, a.z, (e.x - a.x) / d, (e.z - a.z) / d, 13, { dono: 'p', dano: ataque() * A.m * (A.pod ? poder() : 1), cor: E.cor, cor2: '#fff', el: S.el, r: .4, vida: .75, tam: A.pod ? .3 : .2, aj: 1 }); if (tempo - (P.tTor || 0) > .3) { P.tTor = tempo; som('flecha'); } } } pose(a.g, a.x, a.z, a.dir, a.bate > 0 ? 4 : 0, a.bate > 0 ? .06 : 0); continue; }
    k++; const e = luta && alvoAj(a, 6.5), ang = k * 2.1 + .6, al = e || { x: P.x - P.fx * 1 + Math.sin(ang) * .7, z: P.z - P.fz * 1 + Math.cos(ang) * .7 }, d = dist(al, a), perto = e ? A.alc + (e.r || .4) : .25; if (dist(a, P) > 10) { a.x = P.x; a.z = P.z; part(a.x, .6, a.z, '#fff', 8); }
    let anda = 0; if (d > perto && a.bate <= 0) { const v = Math.min(d, A.vel * (e ? 1 : Math.min(1, .35 + d * .45)) * dt), x0 = a.x, z0 = a.z, fx = (al.x - a.x) / d, fz = (al.z - a.z) / d; mover(a, fx * v, fz * v, .2); anda = 1; if (Math.abs(fx) > .15) a.dir = fx < 0 ? 'l' : 'r'; if (A.n === 3 || A.n === 6) a.dir = dirDe(fx, fz); a.preso = Math.hypot(a.x - x0, a.z - z0) < v * .3 ? (a.preso || 0) + dt : 0; if (a.preso > .7 && !e) { a.x = P.x; a.z = P.z; a.preso = 0; } }
    if (e && d <= perto + .15 && a.cd <= 0) mordida(a, e); a.anda += dt * (anda ? 9 : 0); pose(a.g, a.x, a.z, a.dir, a.bate > 0 ? 4 : anda ? Math.floor(a.anda) % 4 : 0, a.bate > 0 ? .15 : 0); a.g.corpo.material.color.setRGB(...(a.tipo === 'lobo' && P.brasa > 0 ? [1.5, 1, .75] : [1, 1, 1]));
  }
  P.brasa = Math.max(0, (P.brasa || 0) - dt);
}
// o que os outros precisam ver. O = centro da sala, ou nada no mundo aberto
function meusAj(O) { const l = P.urso > 0 ? [7, 0, 0] : []; for (const a of ajud) if (l.length < 27) l.push(a.A.n, Math.round((a.x - O.x) * 10), Math.round((a.z - O.z) * 10)); return l.length ? { aj: l } : {}; }
function ajudaAmigos(dt, fora) {
  const k = 1 - Math.exp(-dt * 12); for (const a of amigos.values()) {
    const l = fora || !a.vis ? null : a.aj || (a.cls === 'domador' && a.id === 'robo' ? [1, Math.round((a.x - TC.x + .9) * 10), Math.round((a.z - TC.z + .3) * 10)] : null), v = a.ajs ||= [], O = torre ? TC : { x: 0, z: 0 }; let n = 0, urso = 0;
    if (l) for (let i = 0; i + 2 < l.length; i += 3) { if (l[i] === 7) { urso = 1; continue; } const A = AJ_N[l[i]]; if (!A) continue; const x = O.x + l[i + 1] / 10, z = O.z + l[i + 2] / 10; let q = v[n]; if (q && q.A !== A) { sumir(q.g); q = null; } if (!q) q = v[n] = { A, g: sprite(A.f(), A.esc), x, z, dir: 'd', anda: 0 }; n++; const dx = x - q.x, d = Math.hypot(dx, z - q.z); if (d > 5) { q.x = x; q.z = z; } q.x += (x - q.x) * k; q.z += (z - q.z) * k; if (Math.abs(dx) > .05) q.dir = dx < 0 ? 'l' : 'r'; if (d > .05) q.anda += dt * 9; pose(q.g, q.x, q.z, q.dir, d > .05 ? Math.floor(q.anda) % 4 : 0); }
    while (v.length > n) sumir(v.pop().g); if (urso && !a.gUrso) a.gUrso = sprite(folhaBicho('urso'), 1.45); if (!urso && a.gUrso) { sumir(a.gUrso); a.gUrso = null; a.g.corpo.visible = true; } if (a.gUrso) { a.g.corpo.visible = false; pose(a.gUrso, a.x, a.z, a.fx < 0 ? 'l' : 'r', a.aq === 4 ? 4 : Math.floor(tempo * 7) % 4); }
  }
}
function largaAj(a) { for (const q of a?.ajs || []) sumir(q.g); if (a?.gUrso) sumir(a.gUrso); if (a) { a.ajs = []; a.gUrso = null; } }

// ---------- canção do bardo
function cantou(q, eu2) { const c = ELEM[S.el]; anel(q.x, q.z, 1.6, '#ffb0e0', .5, { cresce: .5 }); part(q.x, 1.2, q.z, ['#ffb0e0', '#fff3a0', c.claro], 14, { vy: 3, g: 1, vel: 1.6 }); if (eu2) { if (!(P.canto > 0)) flutua(P.x, 2.4, P.z, 'Mais forte!', '#ffb0e0', 18); P.canto = TORRE.CANTO.t; } }
// o que a classe muda em cada acerto. Na torre, a canção e o roubo de vida quem faz são as regras
function golpeClasse(e, d, o) {
  if (!o.aj) { P.marca = e; P.tMarca = tempo; if (S.cls === 'monge') { d *= 1 + .03 * (P.fluxo || 0); if (tempo - (P.tFluxo ?? -9) > .12 && (P.fluxo || 0) < 10) { P.fluxo = (P.fluxo || 0) + 1; if (P.fluxo === 10) flutua(P.x, 2.5, P.z, 'Força total!', '#ffb04a', 18); } P.tFluxo = tempo; } }
  if (torre) return d; if (P.canto > 0) d *= TORRE.CANTO.dano; if (S.cls === 'necromante' && !o.aj && tempo - (P.tRouba ?? -9) > .5) { P.tRouba = tempo; P.hp = Math.min(vidaMax(), P.hp + Math.max(1, vidaMax() * TORRE.ROUBA)); part(e.x, .9, e.z, ['#7ae05a', '#c0ffb0'], 3, { vel: 2, vy: 2 }); } return d;
}
const curaClasse = () => { if (TORRE.CURA_CLS[S.cls]) { curar(vidaMax() * TORRE.CURA_CLS[S.cls][0] * Math.min(1.6, poder())); anel(P.x, P.z, 1.8, '#fff3a0', .5, { cresce: .5 }); } if (S.cls === 'bardo' && !torre) cantou(P, 1); };

// ---------- ataques
Object.assign(GOLPES, {
  lanceira: { t: [.32, .32, .44], m: [1, 1, 1.5], al: [2.9, 2.9, 3.4], kb: [3, 3, 6], av: .14, largo: .75, arco: .82 }, pirata: { t: [.3, .3, .42], m: [1, 1, 1.5], al: [1.8, 1.8, 2.1], kb: [3, 3, 6], av: .22, largo: 2.2 },
  samurai: { t: [.5, .5, .66], m: [1, 1, 1.7], al: [2.1, 2.1, 2.6], kb: [5, 5, 9], av: .3, largo: 2.5 }, monge: { t: [.2, .2, .2, .28], m: [1, 1, 1, 1.6], al: [1.55, 1.55, 1.55, 1.8], kb: [1.5, 1.5, 1.5, 6], av: .26, largo: 1.5 },
});
// de onde o pirata ataca: sem ninguém colado e com alguém à vista, usa a pistola
const pistola = () => { if (S.cls !== 'pirata') return false; let m = 99; for (const e of alvos()) if (e.hp > 0 && !protegido(e)) { const d = dist(P, e) - (e.r || 0); if (d < m) m = d; } return mira ? m > 2.2 : m > 2.2 && m < 8; };
const colado = () => P.urso > 0 || !!eu().perto && !pistola();
const disparo = (t, v, o = {}, a = 0) => { P.atq = t / ritmo(); const E = ELEM[S.el], g = Math.atan2(P.fx, P.fz) + a; tiro(P.x + P.fx * .5, P.z + P.fz * .5, Math.sin(g), Math.cos(g), v, { dono: 'p', dano: ataque(), cor: corGolpe(E.cor), cor2: E.claro, el: S.el, r: .45, vida: 8.4 / v, fura: bonus('fura'), ja: new Set(), ...o }); brasas(1); };
const ATAQUE = {
  arqueira: () => flechar(),
  domador() { mirar(8, .55); disparo(.42, 13, { flecha: 1, cor2: '#fff6e0', vida: .6 }); som('flecha'); },
  druida() { mirar(8, .55); disparo(.35, 11.5, { cor: corGolpe('#8fe04a'), cor2: ELEM[S.el].cor, tam: .28 }); part(P.x + P.fx, .8, P.z + P.fz, ['#8fe04a', '#5fb03a'], 4, { vel: 2 }); som('magia'); },
  bardo() { mirar(7.5, .55); P.combo = ((P.combo || 0) + 1) % 4; disparo(.35, 10.5, { fura: bonus('fura') + 1, tam: P.combo ? .3 : .5, dano: ataque() * (P.combo ? 1 : 1.15) }); anel(P.x, P.z, .8, ELEM[S.el].claro, .2, { cresce: .3 }); som('nota'); },
  inventora() { mirar(8.5, .55); P.combo = ((P.combo || 0) + 1) % 4; const d = ataque(), el = S.el; if (P.combo) { disparo(.36, 14, { tam: .2, cor2: '#fff', vida: .62 }); return som('flecha'); } disparo(.42, 11, { dano: d * .5, tam: .42, cor2: '#3a2a20', fura: 0, aoFim: t => { som('quebra'); bum(t.x, t.z, 1.7, d * .9, { el, kb: 4, poder: 0 }); } }); som('golpe'); },
  pirata() { mirar(8.2, .3); disparo(.48, 17, { dano: ataque() * 1.15, tam: .18, cor2: '#fff', vida: .5 }); part(P.x + P.fx * .8, .9, P.z + P.fz * .8, ['#fff3a0', '#c8c4d8', '#fff'], 9, { vel: 3 }); som('tiro'); },
  sacerdote() { mirar(8, .55); disparo(.35, 12, { cor2: '#fff', tam: .34 }); som('magia'); },
  necromante() { mirar(8, .55); disparo(.37, 11, { cor2: '#d8ffb8', tam: .3 }); som('magia'); },
};
const longeCls = () => (ATAQUE[S.cls] || magia)();
function patada() { mirar(3, -.2); P.combo = ((P.combo || 0) + 1) % 2; P.atq = .4 / ritmo(); anel(P.x + P.fx * .3, P.z + P.fz * .3, 2.4, corGolpe(P.combo ? '#fff6e0' : '#8fe04a'), .2, { arco: 2.6, ang: Math.atan2(-P.fz, P.fx), y: .8 }); mover(P, P.fx * .3, P.fz * .3); som('golpe'); brasas(2); area(P.x, P.z, 2.5, ataque() * 1.25, { arco: -.2, el: S.el, kb: 6, corte: 1 }); }

// ---------- defesas
const pulo = (k, agua, cores, cd = .95) => { const d = ateOnde(P.fx, P.fz, k, agua), x0 = P.x, z0 = P.z; if (torre) torreAcao('def'); for (let i = 1; i < 6; i++) part(P.x + P.fx * d * i / 6, .3 + Math.sin(i / 6 * PI) * (agua ? 1 : .3), P.z + P.fz * d * i / 6, cores, 2, { vel: .6, vy: .5, g: 1 }); deslocar(P.fx, P.fz, d, cores); P.inv = Math.max(P.inv, .4); P.cdDef = cd; return { x: x0, z: z0, d }; };
Object.assign(DEFESA, {
  domador() { pulo(3.8, false, ['#cfd4e0', '#fff']); som('golpe'); const l = lobo(), e = l && alvoAj(l, 7); if (e) { const d = dist(e, l) || 1; l.x = e.x - (e.x - l.x) / d * ((e.r || .4) + .7); l.z = e.z - (e.z - l.z) / d * ((e.r || .4) + .7); mordida(l, e, .8, { atordoa: .8, kb: 3 }); } },
  druida() { pulo(4.6, true, ['#2a2438', '#5a5280', '#8fe04a']); som('some'); },
  bardo() { pulo(3.7, false, ['#ffb0e0', '#fff3a0', ELEM[S.el].cor]); som('nota'); },
  lanceira() { pulo(4.3, true, ['#dfe7f2', ELEM[S.el].claro], 1.05); anel(P.x, P.z, 1.7, ELEM[S.el].claro, .25, { cresce: .3 }); area(P.x, P.z, 1.7, ataque() * .5, { el: S.el, kb: 5 }); som('golpe'); },
  inventora() { const o = pulo(3.2, false, ['#e0963a', '#fff'], 1.4); poeAj('torreta', o.x, o.z); som('bloqueio'); },
  pirata() { pulo(3.8, false, ['#a82c36', '#fff']); P.atq = 0; som('golpe'); },
  sacerdote() { if (torre) torreAcao('def'); P.inv = Math.max(P.inv, .55); P.cdDef = 1.5; anel(P.x, P.z, 1.2, '#fff3a0', .55, { seg: P, y: .5 }); anel(P.x, P.z, 1.2, '#ffffff', .55, { seg: P, y: 1.3 }); part(P.x, 1, P.z, ['#fff3a0', '#fff'], 18, { vel: 2, vy: 2 }); som('cura'); },
  samurai() { const { x, z, d } = pulo(3.6, false, ['#fff', ELEM[S.el].cor], 1); corteReto(x, z, P.fx, P.fz, d + .8, .8, ataque() * .6, { kb: 2, corte: 1 }); som('golpe'); },
  necromante() { const o = pulo(4.2, false, ['#3a2a58', '#7ae05a'], 1.5); poeAj('esqueleto', o.x, o.z); som('some'); },
  monge() { pulo(3.2, false, ['#ffd08a', '#fff']); som('golpe'); },
});

// ---------- peças dos poderes
const pertoDe = (c, r, n = 1) => alvos().filter(e => e.hp > 0 && !protegido(e) && dist(e, c) < r + (e.r || 0)).sort((a, b) => dist(a, c) - dist(b, c)).slice(0, n);
function bum(x, z, r, d, o = {}) { const E = ELEM[o.el || S.el]; anel(x, z, r, E.cor, .35, { cheio: 1, op: .55 }); part(x, .7, z, [E.cor, E.claro, '#fff'], 14 + r * 8, { vel: 3 + r * 1.6 }); area(x, z, r, d, { el: S.el, kb: 5, poder: 1, ...o }); }
// tudo entre um ponto e outro, numa faixa. w: meia largura
function corteReto(x, z, fx, fz, L, w, d, o = {}) { for (const e of alvos()) { if (e.hp <= 0) continue; const a = e.x - x, b = e.z - z, t = a * fx + b * fz; if (t > -.4 && t < L + (e.r || .4) && Math.abs(a * fz - b * fx) < w + (e.r || .4)) ferir(e, d, { el: S.el, ...o }); } for (let i = 0; i <= L; i += 1.2) for (const q of objs) if (!q.off && q.reage && Math.hypot(q.x - x - fx * i, q.z - z - fz * i) < w + .9) q.reage({ el: fam(S.el), corte: o.corte, poder: o.poder, queima: o.queima }); }
const lugar = (max, r0 = 3.6) => { const m = mirar(max, .1, 1); return m ? { x: m.x, z: m.z } : { x: P.x + P.fx * r0, z: P.z + P.fz * r0 }; };
const caiRaio = (e, d, o = {}) => { raioEntre({ x: e.x, y: 7, z: e.z }, e); ligarPilar(e.x, e.z, 3); ferir(e, d, { el: 'raio', kb: 2, atordoa: .6, poder: 1, ...o }); };
const frente = (L = 6) => { for (let i = 0; i <= L; i += 1.5) ligarPilar(P.x + P.fx * i, P.z + P.fz * i, 2.3); };
const FG = { el: 'fogo', queima: 1 }, AG = { el: 'agua', molha: 6 };
const PODER2 = {
  domadorraio(d, E) { mirar(8, -.3); const l = lobo() || P, v = [...new Set([...pertoDe(l, 6, 4), ...pertoDe(P, 7, 4)])].slice(0, 4); anel(l.x, l.z, 2.4, E.cor, .5, { cresce: .5 }); som('grito'); frente(); ligarPilar(l.x, l.z, 3); v.forEach((e, i) => depois(i * .08, () => { if (e.hp > 0) caiRaio(e, d * (1.9 - i * .15)); })); },
  domadoragua(d, E) { const l = lobo(); for (const c of l ? [P, l] : [P]) { anel(c.x, c.z, 2.9, E.cor, .5, { cresce: .3 }); part(c.x, .4, c.z, [E.cor, E.claro], 26, { vel: 6 }); area(c.x, c.z, 2.9, d * 1, { ...AG, kb: 6, poder: 1 }); } },
  domadorfogo(d, E) { P.brasa = 7; const l = lobo(); if (l) part(l.x, .7, l.z, ['#ff6a2b', '#ffd08a', '#fff3a0'], 34, { vel: 4, vy: 5 }); bum(P.x + P.fx * 1.4, P.z + P.fz * 1.4, 2.4, d * .9, FG); if (l) bum(l.x, l.z, 1.6, d * .5, FG); },
  druidaraio(d, E) { const c = lugar(8.5); anel(c.x, c.z, 3, E.cor, 1.3, { op: .4 }); ligarPilar(P.x, P.z, 3); for (let i = 0; i < 5; i++) depois(.05 + i * .24, () => { for (let k = 0; k < 5; k++) part(c.x + rnd(1.6, -1.6), 4.6, c.z + rnd(1.2, -1.2), ['#8a92a8', '#c8d0e0'], 1, { vy: -.2, g: 0, vel: .4, tam: .5, vida: .4 }); const l = pertoDe(c, 3, 9), e = l[Math.floor(rnd(l.length))] || { x: c.x + rnd(1.6, -1.6), z: c.z + rnd(1.6, -1.6) }; raioEntre({ x: e.x, y: 4.6, z: e.z }, e); ligarPilar(e.x, e.z, 3); som('raio'); area(e.x, e.z, 1.3, d * .52, { el: 'raio', atordoa: .4, poder: 1 }); }); },
  druidaagua(d, E) { const c = lugar(8.5); for (let i = 0; i < 3; i++) depois(i * .22, () => { anel(c.x, c.z, 2.7, E.cor, .4, { cresce: .3 }); ponta(c.x, c.z, E.cor, { feixe: 1, alt: 2.4, raio: 1, vida: .4, op: .6 }); part(c.x, .4, c.z, [E.cor, E.claro, '#8fe04a'], 16, { vel: 3, vy: 7 }); area(c.x, c.z, 2.7, d * .62, { ...AG, kb: 2, poder: 1 }); }); },
  druidafogo(d) { const c = lugar(8.5, 4); [[0, 0], [1.5, .5], [-1.3, .9], [.2, -1.5]].forEach(([a, b], i) => { const x = c.x + a, z = c.z + b; tiro(P.x, P.z, (x - P.x) / 9, (z - P.z) / 9, 22, { dono: 'x', cor: '#ff6a2b', cor2: '#8fe04a', r: 0, vida: .4, tam: .24 }); depois(.38 + i * .1, () => { som('quebra'); ponta(x, z, '#ff8a3a', { alt: 1.3, raio: .3 }); bum(x, z, 1.8, d * .72, FG); }); }); },
  bardoraio(d, E) { mirar(6, .1); frente(5); const a = Math.atan2(P.fx, P.fz); for (let i = -3; i <= 3; i++) { const q = a + i * .17; raioEntre(P, { x: P.x + Math.sin(q) * 5.4, z: P.z + Math.cos(q) * 5.4 }); } area(P.x, P.z, 5.6, d * 1.9, { arco: .72, el: 'raio', atordoa: .8, kb: 4, poder: 1 }); som('nota'); },
  bardoagua(d, E) { for (const i of [0, 1]) depois(i * .35, () => { som('nota'); anel(P.x, P.z, 3 + i * .8, E.cor, .45, { cresce: .4, seg: P }); part(P.x, .5, P.z, [E.cor, E.claro, '#ffb0e0'], 24, { vel: 6 }); area(P.x, P.z, 3 + i * .8, d * .8, { ...AG, kb: 5, poder: 1 }); }); },
  bardofogo(d) { for (let i = 0; i < 4; i++) depois(i * .26, () => { som(i % 2 ? 'fogo' : 'nota'); anel(P.x, P.z, 2.6 + i * .25, '#ff8a3a', .25, { cresce: .3, seg: P }); part(P.x, .4, P.z, ['#ff6a2b', '#ffd08a', '#fff3a0'], 18, { vel: 6, vy: 3 }); area(P.x, P.z, 2.6 + i * .25, d * .6, { ...FG, kb: 2, poder: 1 }); }); },
  lanceiraraio(d, E) { mirar(9, .4); frente(9); tiro(P.x + P.fx * .6, P.z + P.fz * .6, P.fx, P.fz, 17, { dono: 'p', dano: d * 2.3, cor: E.cor, cor2: '#fff', el: 'raio', r: .6, vida: .55, flecha: 1, fura: 12, ja: new Set(), poder: 1, atordoa: .7, pilar: 1 }); raioEntre(P, { x: P.x + P.fx * 5, z: P.z + P.fz * 5 }); som('flecha'); },
  lanceiraagua(d, E) { for (const i of [0, 1]) depois(i * .2, () => { som('golpe'); anel(P.x, P.z, 3.3, E.cor, .3, { cresce: .3, seg: P, y: .6 }); part(P.x, .6, P.z, [E.cor, E.claro], 24, { vel: 7 }); area(P.x, P.z, 3.3, d * .75, { ...AG, kb: 7, corte: 1, poder: 1 }); }); },
  lanceirafogo(d) { mirar(5, .2); for (let i = 0; i < 4; i++) depois(i * .13, () => { P.atq = .16; som('golpe'); for (let k = 1; k < 8; k++) part(P.x + P.fx * k * .6, .8, P.z + P.fz * k * .6, ['#ff6a2b', '#ffd08a'], 2, { vel: 1.4 }); area(P.x + P.fx * 2.2, P.z + P.fz * 2.2, .9, d * .01, FG); corteReto(P.x, P.z, P.fx, P.fz, 4.3, .65, d * .58, { ...FG, kb: 2, poder: 1, corte: 1 }); }); },
  inventoraraio(d, E) { const c = lugar(6, 2.4); ligarPilar(P.x, P.z, 3); ponta(c.x, c.z, '#8d95a6', { alt: 1.6, raio: .3, vida: 2.6 }); for (let i = 0; i < 6; i++) depois(.1 + i * .4, () => { const l = pertoDe(c, 4.2, 3); ligarPilar(c.x, c.z, 4); anel(c.x, c.z, 1.1, E.cor, .2, { cresce: .3 }); if (l.length) som('raio'); for (const e of l) { raioEntre({ x: c.x, y: 1.6, z: c.z }, e); ferir(e, d * .42, { el: 'raio', atordoa: .25, poder: 1 }); } }); },
  inventoraagua(d, E) { mirar(8, .4); for (let i = 0; i < 3; i++) depois(i * .16, () => { som('agua'); tiro(P.x + P.fx * .6, P.z + P.fz * .6, P.fx, P.fz, 13, { dono: 'p', dano: d * .5, cor: E.cor, cor2: '#fff', el: 'agua', r: .6, vida: .65, tam: .5, fura: 3, ja: new Set(), poder: 1, molha: 6, aoFim: t => bum(t.x, t.z, 1.5, d * .3, AG) }); }); },
  inventorafogo(d) { const c = lugar(8, 4), n = Math.max(.1, dist(c, P)); tiro(P.x, P.z, (c.x - P.x) / n, (c.z - P.z) / n, n / .4, { dono: 'x', cor: '#3a2a20', cor2: '#ff6a2b', r: 0, vida: .4, tam: .5 }); depois(.4, () => anel(c.x, c.z, 2.9, '#ff8a3a', .5, { cheio: 1, op: .3, pisca: 1 })); depois(.9, () => { som('quebra'); tremor = Math.max(tremor, .25); bum(c.x, c.z, 2.9, d * 2.7, { ...FG, kb: 8 }); }); },
  pirataraio(d, E) { mirar(9, .4); frente(8); for (let i = 0; i < 3; i++) depois(i * .14, () => { som('tiro'); P.atq = .16; tiro(P.x + P.fx * .6, P.z + P.fz * .6, P.fx, P.fz, 18, { dono: 'p', dano: d * .85, cor: E.cor, cor2: '#fff', el: 'raio', r: .5, vida: .5, tam: .26, fura: 9, ja: new Set(), poder: 1, atordoa: .4, pilar: 1 }); }); },
  pirataagua(d, E) { mirar(6, .3); const { x, z, fx, fz } = P; for (let i = 0; i < 5; i++) depois(i * .08, () => { const a = x + fx * (1 + i * 1.1), b = z + fz * (1 + i * 1.1); anel(a, b, 1.7, E.cor, .3, { cheio: 1, op: .5 }); part(a, .5, b, [E.cor, E.claro, '#fff'], 14, { vel: 3, vy: 6 }); area(a, b, 1.7, d * .42, { ...AG, kb: 5, poder: 1 }); }); som('agua'); },
  piratafogo(d) { mirar(7, .3); tiro(P.x + P.fx * .7, P.z + P.fz * .7, P.fx, P.fz, 8, { dono: 'p', dano: d * .5, cor: '#ff6a2b', cor2: '#8a5a2b', el: 'fogo', r: .6, vida: .75, tam: .62, poder: 1, aoFim: t => { som('quebra'); tremor = Math.max(tremor, .25); bum(t.x, t.z, 2.8, d * 2.1, { ...FG, kb: 8 }); } }); },
  sacerdoteraio(d) { mirar(7, -.3); frente(); pertoDe(P, 7.5, 4).forEach((e, i) => depois(i * .1, () => { if (e.hp <= 0) return; ponta(e.x, e.z, '#fff6c0', { feixe: 1, alt: 8, raio: .6, vida: .3, op: .7 }); caiRaio(e, d * (1.9 - i * .15)); })); },
  sacerdoteagua(d, E) { anel(P.x, P.z, 3.6, E.cor, .6, { cresce: .3 }); part(P.x, .6, P.z, [E.cor, E.claro, '#fff3a0'], 44, { vel: 6, vy: 4 }); area(P.x, P.z, 3.6, d * 1.4, { ...AG, kb: 6, poder: 1 }); },
  sacerdotefogo(d) { const c = lugar(8.5); for (let i = 0; i < 3; i++) depois(.08 + i * .22, () => { const x = c.x + (i ? Math.sin(i * 3) * .8 : 0), z = c.z + (i ? Math.cos(i * 3) * .8 : 0); som('fogo'); ponta(x, z, '#ffb04a', { feixe: 1, alt: 7, raio: 1.1, vida: .35, op: .8 }); bum(x, z, 2.1, d * .82, { ...FG, kb: 2 }); }); },
  samurairaio(d, E) { mirar(6.5, .2); const { x, z } = P, k = ateOnde(P.fx, P.fz, 5.4, false), f = { x: x + P.fx * k, z: z + P.fz * k }; P.inv = Math.max(P.inv, .45); raioEntre(P, f); frente(k); deslocar(P.fx, P.fz, k, [E.cor, '#fff']); depois(.12, () => { tremor = Math.max(tremor, .2); som('quebra'); for (let i = 0; i < 8; i++) part(x + P.fx * k * i / 8, .9, z + P.fz * k * i / 8, [E.cor, '#fff'], 4, { vel: 4 }); }); corteReto(x, z, P.fx, P.fz, k + 1, 1.1, d * 2, { el: 'raio', atordoa: .7, kb: 3, poder: 1, corte: 1 }); },
  samuraiagua(d, E) { mirar(8, .4); anel(P.x, P.z, 2.2, E.cor, .25, { arco: 2.6, ang: Math.atan2(-P.fz, P.fx), y: .7 }); area(P.x, P.z, 2.3, d * .7, { ...AG, arco: -.1, kb: 6, poder: 1, corte: 1 }); tiro(P.x + P.fx * .8, P.z + P.fz * .8, P.fx, P.fz, 13, { dono: 'p', dano: d * .8, cor: E.cor, cor2: '#fff', el: 'agua', r: 1, vida: .6, tam: .7, fura: 9, ja: new Set(), poder: 1, molha: 6 }); som('golpe'); },
  samuraifogo(d) { mirar(4, 0); for (let i = 0; i < 3; i++) depois(i * .2, () => { const r = 2.2 + i * .55; P.atq = .22; som('fogo'); mover(P, P.fx * .3, P.fz * .3); anel(P.x, P.z, r, ['#ffd08a', '#ff8a3a', '#ff4a2a'][i], .24, { arco: 2.7, ang: Math.atan2(-P.fz, P.fx), y: .7 }); part(P.x + P.fx * r * .7, .8, P.z + P.fz * r * .7, ['#ff6a2b', '#ffd08a'], 16, { vel: 4 }); area(P.x, P.z, r, d * (.55 + i * .15), { ...FG, arco: -.1, kb: 3, poder: 1, corte: 1 }); }); },
  necromanteraio(d, E) { mirar(8, -.2); frente(); const l = pertoDe(P, 8, 4); let de = P; l.forEach((e, i) => { raioEntre(de, e); ligarPilar(e.x, e.z, 3); ferir(e, d * (1.8 - i * .15), { el: 'raio', kb: 1, atordoa: .6, poder: 1 }); part(e.x, .9, e.z, ['#b48cff', E.cor], 12, { vel: 3 }); de = e; }); },
  necromanteagua(d, E) { const c = lugar(8); anel(c.x, c.z, 2.7, '#3a8a9a', 2.6, { cheio: 1, op: .4 }); for (let i = 0; i < 6; i++) depois(.05 + i * .42, () => { part(c.x, .4, c.z, [E.cor, '#7ae05a', '#c4ecff'], 14, { vel: 1.4, vy: 2.4, g: -.4, area: 2, vida: .8 }); area(c.x, c.z, 2.7, d * .34, { ...AG, poder: 1 }); }); },
  necromantefogo(d) { const a = Math.atan2(P.fx, P.fz), l = pertoDe(P, 9, 5); for (let i = 0; i < 5; i++) depois(i * .1, () => { const v = l.filter(e => e.hp > 0), e = v[i % (v.length || 1)], g = e ? Math.atan2(e.x - P.x, e.z - P.z) : a + (i - 2) * .3; som('fogo'); tiro(P.x, P.z, Math.sin(g), Math.cos(g), 9.5, { dono: 'p', dano: d * .22, cor: '#7ae05a', cor2: '#ffd08a', el: 'fogo', r: .5, vida: .9, tam: .34, poder: 1, segue: e, aoFim: t => bum(t.x, t.z, 1.4, d * .32, { ...FG, kb: 2 }) }); }); },
  mongeraio(d, E) { mirar(4.5, 0); frente(4); P.atq = .25; anel(P.x, P.z, 4, E.cor, .3, { arco: 1.7, ang: Math.atan2(-P.fz, P.fx), y: .8 }); for (let i = -1; i <= 1; i++) { const q = Math.atan2(P.fx, P.fz) + i * .35; raioEntre(P, { x: P.x + Math.sin(q) * 3.8, z: P.z + Math.cos(q) * 3.8 }); } tremor = Math.max(tremor, .2); area(P.x, P.z, 4, d * 2.1, { arco: .55, el: 'raio', atordoa: 1.2, kb: 9, poder: 1 }); },
  mongeagua(d, E) { for (let i = 0; i < 3; i++) depois(i * .15, () => { som('golpe'); anel(P.x, P.z, 2.3 + i * .3, E.cor, .25, { cresce: .3, seg: P, y: .5 }); part(P.x, .6, P.z, [E.cor, E.claro], 14, { vel: 5 }); area(P.x, P.z, 2.3 + i * .3, d * .55, { ...AG, kb: i > 1 ? 8 : 1, poder: 1 }); }); },
  mongefogo(d) { mirar(6, .2); const k = ateOnde(P.fx, P.fz, 4.2, false), m = pertoDe(P, 5, 1)[0], n = m && !mira ? Math.min(k, Math.max(0, dist(m, P) - (m.r || .4) - .6)) : k, { x, z } = P; P.inv = Math.max(P.inv, .4); deslocar(P.fx, P.fz, n, ['#ff6a2b', '#ffd08a']); corteReto(x, z, P.fx, P.fz, n, .8, d * .5, { ...FG, poder: 1 }); P.atq = .28; tremor = Math.max(tremor, .2); som('fogo'); bum(P.x + P.fx * .9, P.z + P.fz * .9, 2.2, d * 1.9, { ...FG, kb: 7 }); },
};
Object.assign(ESPECIAL, {
  domador() { som('grito'); anel(P.x, P.z, 3, ELEM[S.el].claro, .5, { cresce: .3 }); area(P.x, P.z, 3, ataque() * 1.2 * poder(), { el: S.el, kb: 7, atordoa: .8, poder: 1 }); for (let i = 0; i < 3; i++) poeAj('fantasma', P.x + Math.sin(i * 2.1) * 1.2, P.z + Math.cos(i * 2.1) * 1.2); },
  druida() { P.urso = TORRE.URSO.t; P.combo = 0; anel(P.x, P.z, 2.6, '#8fe04a', .5, { cresce: .3 }); area(P.x, P.z, 2.6, ataque() * 1.5 * poder(), { el: S.el, kb: 8, atordoa: .8, poder: 1 }); },
  bardo(E) { if (!torre) cantou(P, 1); for (let i = 0; i < 4; i++) depois(.05 + i * .28, () => { const r = 2.4 + i; som('nota'); anel(P.x, P.z, r, i % 2 ? E.cor : '#ffb0e0', .35, { cresce: .2, seg: P }); part(P.x, 1, P.z, [E.cor, '#ffb0e0', '#fff3a0'], 22, { vel: 5 + r, vy: 3 }); area(P.x, P.z, r, ataque() * 1.2 * poder(), { el: S.el, kb: i > 2 ? 8 : 1, atordoa: .4, poder: 1 }); }); },
  lanceira(E) { const c = lugar(9, 4), { x, z } = c; anel(x, z, 3.2, E.cor, 1.2, { op: .5 }); for (let i = 0; i < 7; i++) depois(.12 + i * .15, () => { const a = x + rnd(2, -2), b = z + rnd(2, -2); som('golpe'); ponta(a, b, '#dfe7f2', { alt: 2.6, raio: .14, vida: .5 }); part(a, .3, b, ['#fff', E.cor], 8, { vel: 4 }); area(x, z, 3.2, ataque() * .7 * poder(), { el: S.el, kb: 1, atordoa: .3, poder: 1 }); }); },
  inventora() { const x = P.x, z = P.z; poeAj('super', x, z); som('bloqueio'); area(x, z, 2.6, ataque() * poder(), { el: S.el, kb: 8, atordoa: .5, poder: 1 }); deslocar(-P.fx, -P.fz, ateOnde(-P.fx, -P.fz, 1.6, false), ['#e0963a', '#fff']); },
  pirata(E) { const { x, z } = lugar(9, 4.5); for (let i = 0; i < 5; i++) { const a = x + (i ? Math.sin(i * 1.7) * 1.5 : 0), b = z + (i ? Math.cos(i * 1.7) * 1.5 : 0); depois(.1 + i * .2, () => { anel(a, b, 2, E.cor, .3, { op: .5 }); part(a, 6, b, ['#2a2438', '#5a6078'], 5, { vy: -14, g: 8, vel: .1, vida: .4, tam: .5 }); }); depois(.4 + i * .2, () => { som('quebra'); tremor = Math.max(tremor, .25); bum(a, b, 2, ataque() * 1.05 * poder(), { kb: 5, atordoa: .3 }); }); } },
  sacerdote(E) { if (!torre) curar(vidaMax() * TORRE.MILAGRE); som('cura'); for (let i = 0; i < 6; i++) ponta(P.x + Math.sin(i * 1.05) * 3, P.z + Math.cos(i * 1.05) * 3, '#fff6c0', { feixe: 1, alt: 8, raio: .5, vida: .7, op: .7 }); for (const [r, t] of [[2.6, .1], [4.6, .35]]) depois(t, () => { anel(P.x, P.z, r, '#fff3a0', .4, { cresce: .3 }); part(P.x, .6, P.z, ['#fff3a0', '#fff', E.cor], 34, { vel: r * 2, vy: 4 }); area(P.x, P.z, r, ataque() * 1.7 * poder(), { el: S.el, kb: 6, atordoa: .8, poder: 1 }); }); },
  samurai(E) { mirar(7, 0); P.atq = .5; P.inv = Math.max(P.inv, .9); part(P.x, 1, P.z, ['#fff'], 10, { vel: 1 }); depois(.38, () => { const { x, z } = P, k = ateOnde(P.fx, P.fz, 5, false); deslocar(P.fx, P.fz, k, ['#fff', E.cor]); tremor = Math.max(tremor, .35); som('quebra'); for (let i = 0; i < 12; i++) part(x + P.fx * i * .55, .9, z + P.fz * i * .55, ['#fff', E.cor], 4, { vel: 5 }); anel(x + P.fx * 3, z + P.fz * 3, 3.2, '#fff', .3, { cresce: .2 }); corteReto(x, z, P.fx, P.fz, 7, 1.7, ataque() * 4.4 * poder(), { kb: 6, atordoa: 1, poder: 1, corte: 1 }); }); },
  necromante(E) { anel(P.x, P.z, 3.4, '#7ae05a', .5, { cresce: .3 }); area(P.x, P.z, 3.4, ataque() * 1.2 * poder(), { el: S.el, kb: 5, atordoa: .8, poder: 1 }); for (let i = 0; i < 5; i++) { const a = i * 1.257; poeAj('morto', P.x + Math.sin(a) * 1.5, P.z + Math.cos(a) * 1.5); } },
  monge(E) { for (let i = 0; i < 12; i++) depois(i * .07, () => { P.atq = .1; som('golpe'); const a = Math.atan2(P.fx, P.fz) + rnd(.5, -.5), q = rnd(2, 1); part(P.x + Math.sin(a) * q, rnd(1.4, .6), P.z + Math.cos(a) * q, ['#fff6e0', E.cor], 4, { vel: 2 }); area(P.x, P.z, 2.6, ataque() * .33 * poder(), { arco: 0, el: S.el, kb: .3, atordoa: .3, poder: 1 }); }); depois(.9, () => { P.atq = .25; som('quebra'); tremor = Math.max(tremor, .3); bum(P.x + P.fx * 1.3, P.z + P.fz * 1.3, 2.6, ataque() * 1.4 * poder(), { kb: 11, atordoa: .8 }); }); },
});

// ---------- a mira no celular. L: comprimento e meia largura; A: arco; P: ponto; V: em volta
const MIRA2 = (() => {
  const L = (L, w) => ({ t: 'linha', L, w }), A = (R, a) => ({ t: 'arco', R, a }), T = (max, r) => ({ t: 'alvo', max, r }), V = r => ({ t: 'volta', r });
  return {
    domador: { atq: L(7.8, .4), def: L(3.8, .4), esp: V(3), raio: V(7), agua: V(2.9), fogo: A(3.6, 2) }, druida: { atq: L(8.6, .45), def: L(4.6, .4), esp: V(2.6), raio: T(8.5, 3), agua: T(8.5, 2.7), fogo: T(8.5, 3) },
    bardo: { atq: L(8.4, .5), def: L(3.7, .4), esp: V(5.4), raio: A(5.6, 1.5), agua: V(3.8), fogo: V(3.3) }, lanceira: { def: L(4.3, .4), esp: T(9, 3.2), raio: L(9.4, .6), agua: V(3.3), fogo: L(4.3, .65) },
    inventora: { atq: L(8.7, .4), def: L(3.2, .4), esp: V(2.6), raio: T(6, 4.2), agua: L(8.4, .6), fogo: T(8, 2.9) }, pirata: { atq: L(8.5, .35), def: L(3.8, .4), esp: T(9, 3), raio: L(9, .5), agua: L(5.6, 1.7), fogo: L(6, .6) },
    sacerdote: { atq: L(8.4, .45), def: null, esp: V(4.6), raio: V(7.5), agua: V(3.6), fogo: T(8.5, 2.4) }, samurai: { def: L(3.6, .8), esp: L(7, 1.7), raio: L(5.4, 1.1), agua: L(8, 1), fogo: A(3.3, 2.7) },
    necromante: { atq: L(8.4, .45), def: L(4.2, .4), esp: V(3.4), raio: V(8), agua: T(8, 2.7), fogo: V(9) }, monge: { def: L(3.2, .4), esp: A(2.6, 3), raio: A(4, 1.9), agua: V(2.9), fogo: L(4.2, .8) },
  };
})();
