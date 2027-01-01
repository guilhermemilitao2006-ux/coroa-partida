// PASSE DO ECLIPSE: temporada com níveis e prêmios. Tudo aqui é de graça e nada dá força além do que a loja já vende.
// O mesmo arquivo roda no navegador e no servidor. O XP do passe são as luas, separadas da experiência normal: quem já está no nível 40 também sobe.
// Guardado em { d: dia, q: [luas de batalha de hoje, missão 1, 2, 3], s: semana, w: [missão 1, 2], l: luas somadas, r: níveis com prêmio pego }.
const PASSE = (() => {
  const dia = (a, m, d) => Date.UTC(a, m - 1, d) / 864e5; // o dia conta em Brasília, igual a diaDe em regras.js
  const NOME = 'Passe do Eclipse', TEMPORADA = 1, INICIO = dia(2026, 12, 26), FIM = dia(2027, 1, 31), POR_NIVEL = 150, NIVEIS = 20, TETO_LUTA = 60, LUAS_DIA = 20, LUAS_SEMANA = 100;
  const LUTA = { mata: 1, torre: 10, chefe: 10, semana: 10, duelo: 5, titan: 15, gigante: 10 }; // luas por batalha
  const DIARIAS = [[['mata', 20], ['critico', 15], ['poder', 15]], [['torre', 1], ['moedas', 60], ['torre', 2]], [['pesca', 3], ['mural', 1], ['titan', 1]]];
  const SEMANAIS = [[['torre', 8], ['mata', 150]], [['titan', 3], ['pesca', 12], ['mural', 6]]];
  // t: o que é; n: quanto; nos visuais, k é a prova que fica com o personagem para sempre
  const PREMIOS = [['moedas', 60], ['pocoes', 2], ['moedas', 80], ['azuis', 2], ['titulo', 'vigia'], ['moedas', 100], ['furias', 1], ['pocoes', 3], ['moedas', 120], ['cabelo', 'violeta'], ['azuis', 3], ['moedas', 140], ['penas', 1], ['moedas', 160], ['titulo', 'noite'], ['furias', 2], ['moedas', 200], ['penas', 1], ['moedas', 250], ['aura', 'eclipse']].map(([t, n], i) => ({ i: i + 1, t, ...(typeof n === 'number' ? { n } : { k: n }) }));
  const BOLSA = { pocoes: [9, 12], azuis: [9, 10], furias: [5, 18], penas: [2, 45] }; // quanto cabe e o preço na loja: o que não couber vira moeda
  const semanaDe = d => Math.floor((d + 3) / 7), novo = () => ({ d: 0, q: [0, 0, 0, 0], s: 0, w: [0, 0], l: 0, r: [] });
  const aberta = d => d >= INICIO && d <= FIM, faltam = d => Math.max(0, FIM - d + 1), missoes = d => DIARIAS.map((l, i) => { const [k, n] = l[(d + Math.floor(d / 3) * i) % l.length]; return { k, n }; }), semanais = d => { const s = semanaDe(d); return SEMANAIS.map(l => { const [k, n] = l[s % l.length]; return { k, n }; }); };
  const nivel = P => Math.min(NIVEIS, Math.floor(P.l / POR_NIVEL)), falta = P => nivel(P) >= NIVEIS ? 0 : POR_NIVEL - P.l % POR_NIVEL, livres = P => PREMIOS.filter(p => p.i <= nivel(P) && !P.r.includes(p.i)).length;
  const conta = (v, max) => Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0;
  function vira(P, d) { if (P.d !== d) { P.d = d; P.q = [0, 0, 0, 0]; } const s = semanaDe(d); if (P.s !== s) { P.s = s; P.w = [0, 0]; } return P; }
  // junta contagens novas (R) às guardadas (P). As contagens só crescem e têm teto, então repetir a mesma mensagem não dá nada a mais
  function junta(P, d, R) {
    vira(P, d); if (!R || typeof R !== 'object' || !aberta(d)) return P; const max = NIVEIS * POR_NIVEL, soma = n => P.l = Math.min(max, P.l + n);
    if (R.d === d && Array.isArray(R.q)) { const b = Math.max(P.q[0], conta(R.q[0], TETO_LUTA)); soma(b - P.q[0]); P.q[0] = b; missoes(d).forEach((m, i) => { const a = P.q[i + 1], n = Math.max(a, conta(R.q[i + 1], m.n)); P.q[i + 1] = n; if (a < m.n && n >= m.n) soma(LUAS_DIA); }); }
    if (R.s === P.s && Array.isArray(R.w)) semanais(d).forEach((m, i) => { const a = P.w[i], n = Math.max(a, conta(R.w[i], m.n)); P.w[i] = n; if (a < m.n && n >= m.n) soma(LUAS_SEMANA); });
    return P;
  }
  // algo aconteceu no jogo: k é o quê, n quantas vezes
  function anota(P, d, k, n = 1) { vira(P, d); return junta(P, d, { d, s: P.s, q: [P.q[0] + (Object.hasOwn(LUTA, k) ? LUTA[k] * n : 0), ...missoes(d).map((m, i) => P.q[i + 1] + (m.k === k ? n : 0))], w: semanais(d).map((m, i) => P.w[i] + (m.k === k ? n : 0)) }); }
  // entrega o prêmio do nível i para p, que tem moedas e bolsa (onde ficam poções e provas). Devolve o que saiu, ou null
  function pega(P, p, bolsa, i) {
    const R = PREMIOS[i - 1]; if (!R || i > nivel(P) || P.r.includes(i)) return null; P.r.push(i); const o = { ...R }; let m = 0;
    if (R.t === 'moedas') m = R.n; else if (BOLSA[R.t]) { const [max, preco] = BOLSA[R.t], cabe = Math.max(0, Math.min(R.n, max - bolsa[R.t])); bolsa[R.t] += cabe; o.n = cabe; m = o.troco = (R.n - cabe) * preco; } else if (!bolsa.provas.includes(R.k)) bolsa.provas.push(R.k);
    if (m) p.moedas = Math.round((p.moedas + m) * 100) / 100; return o;
  }
  // VISUAIS PAGOS: só mudam o desenho. i: nível em que libera (0 é na hora da compra); grupo: só um do grupo por vez. P é de quem são: { pago, luxo: { tem, usa }, l: luas }
  const LUXO = {
    roupa: { nome: 'Roupa do Eclipse', i: 0, grupo: 'roupa', txt: 'Fica por cima da veste que você usa' }, moldura: { nome: 'Moldura no ranking', i: 3, txt: 'Destaca a sua linha' }, gato: { nome: 'Gato da Noite', i: 5, txt: 'Segue você por todo o reino' }, arma: { nome: 'Brilho na arma', i: 8, txt: 'A arma fica dourada e solta faíscas' },
    disco: { nome: 'Disco do Eclipse', i: 11, txt: 'Um eclipse atrás de você' }, nome: { nome: 'Nome dourado', i: 14, txt: 'O seu nome brilha em cima do herói' }, golpe: { nome: 'Golpe de brasa', i: 17, txt: 'O ataque comum solta brasas' }, sol: { nome: 'Roupa do Sol', i: 20, grupo: 'roupa', txt: 'A roupa clara de quem terminou o passe' },
  };
  // cada temporada tem a sua coleção na mochila. gratis: os visuais da parte grátis; t: temporada de cada visual pago
  for (const k in LUXO) LUXO[k].t ||= 1; const PASSES = [{ t: 1, nome: NOME, gratis: PREMIOS.filter(p => p.k) }], daVez = Object.keys(LUXO).filter(k => LUXO[k].t === TEMPORADA);
  const novoLuxo = () => ({ tem: [], usa: [] });
  // SKINS da lojinha: duas por classe, fora da coleção dos passes (t: 0). A simples sai por moedas; a caprichada, cheia de efeito, por Pix. São roupa, então só uma roupa por vez
  // RARIDADE: p é o preço em moedas do jogo; v, em centavos, é vendida por Pix e só no online. Um jogador forte faz perto de 7 mil moedas por hora
  const RARIDADE = { comum: { nome: 'Comum', p: 20000, cor: '#3f7d4a', tem: ['Roupa e arma de outra cor', 'Golpe com outra cor'] }, rara: { nome: 'Rara', p: 45000, cor: '#2f62b8', tem: ['Roupa e arma de outra cor', 'Golpe com outra cor', 'Enfeite e rastro leve'] }, epica: { nome: 'Épica', v: 590, cor: '#8a3fc0', tem: ['Peça nas costas', 'Partículas e rastro', 'Círculo de luz no chão'] }, lendaria: { nome: 'Lendária', v: 990, cor: '#b4600a', tem: ['Peça grande e brilho', 'Orbes girando em volta', 'Ondas de energia'] } };
  // skinDe: a caprichada; skinsDe: as duas, a simples primeiro
  const skinDe = cls => 'skin-' + cls, skinsDe = cls => [`skin-${cls}-s`, 'skin-' + cls], precoSkin = k => Object.hasOwn(LUXO, k) && LUXO[k].cls ? RARIDADE[LUXO[k].r] : null; for (const [cls, r, nome, txt, r2, nome2, txt2] of [
    ['cavaleiro', 'lendaria', 'Dragão de Brasa', 'Asas de dragão, chifres no elmo e brasas no ar', 'rara', 'Guarda Real', 'Azul do reino e pluma no elmo'], ['mago', 'epica', 'Noite Estrelada', 'Um anel de estrelas gira atrás de você', 'comum', 'Manto Carmesim', 'Vermelho e dourado'],
    ['arqueira', 'epica', 'Cerejeira em Flor', 'Asas de borboleta e pétalas caindo', 'comum', 'Patrulha da Mata', 'Verde de folha e couro'], ['ladino', 'epica', 'Corvo da Noite', 'Asas negras, olhos vermelhos e penas soltas', 'comum', 'Areia do Deserto', 'Panos claros de viajante'],
    ['barbaro', 'lendaria', 'Gelo Eterno', 'Cristais nas costas, coroa de gelo e neve', 'rara', 'Fúria Vermelha', 'Vermelho de guerra e faixa na testa'], ['domador', 'epica', 'Lua Cheia', 'A lua cheia nasce atrás de você', 'comum', 'Trilha da Selva', 'Verde escuro e laranja'],
    ['druida', 'epica', 'Outono Vermelho', 'Galhos vermelhos e folhas ao vento', 'rara', 'Primavera', 'Verde novo e uma flor na cabeça'], ['bardo', 'epica', 'Noite Neon', 'Fones, luzes e barras que dançam com a música', 'comum', 'Festa na Vila', 'Amarelo e vermelho de festa'],
    ['lanceira', 'lendaria', 'Asas de Valquíria', 'Asas brancas, tiara de ouro e plumas', 'rara', 'Maré Azul', 'Azul do mar e joia na testa'], ['inventora', 'epica', 'Futuro de Aço', 'Asas de metal com turbinas acesas', 'comum', 'Oficina de Cobre', 'Cobre e couro queimado'],
    ['pirata', 'epica', 'Navio Fantasma', 'O timão de um navio afundado gira nas costas', 'comum', 'Capitão Rubro', 'Casaco vermelho e botões de ouro'], ['sacerdote', 'lendaria', 'Luz Celestial', 'Auréola e raios de luz dourada', 'comum', 'Hábito do Lago', 'Azul claro e branco'],
    ['samurai', 'lendaria', 'Oni do Trovão', 'Chifres de oni e o círculo de tambores', 'rara', 'Bambu', 'Verde de bambu e faixa na testa'], ['necromante', 'epica', 'Reino dos Ossos', 'Asas de osso e almas verdes subindo', 'comum', 'Véu Violeta', 'Roxo profundo e prata'], ['monge', 'epica', 'Dragão de Jade', 'Um dragão de jade enrolado em você', 'rara', 'Lótus', 'Laranja, rosa e uma flor de lótus'],
  ]) { LUXO[skinDe(cls)] = { nome, txt, cls, grupo: 'roupa', t: 0, r }; LUXO[skinsDe(cls)[0]] = { nome: nome2, txt: txt2, cls, grupo: 'roupa', t: 0, r: r2 }; }
  // CARTÃO DE REINÍCIO: por Pix, só no online. Fica guardado até a pessoa usar; aí o personagem volta ao nível 1, com classe e visual escolhidos e a roleta do elemento de novo
  const CARTAO = { k: 'cartao-reinicio', v: 397, nome: 'Cartão de Reinício' };
  // tira as moedas de p e já sai vestida. As que são vendidas por Pix nunca passam por aqui
  function compraSkin(L, p, k) { const q = precoSkin(k)?.p; if (!q || LUXO[k].cls !== p.cls || L.tem.includes(k) || !(p.moedas >= q)) return ''; p.moedas = Math.round((p.moedas - q) * 100) / 100; L.tem.push(k); vesteLuxo(L, k, true); return k; }
  function vesteLuxo(L, k, liga = !L.usa.includes(k)) { if (!Object.hasOwn(LUXO, k) || !L.tem.includes(k)) return false; const g = LUXO[k].grupo; L.usa = L.usa.filter(q => q !== k && !(liga && g && LUXO[q].grupo === g)); if (liga) L.usa.push(k); return true; }
  function pegaLuxo(L, P, pago, k) { if (!pago || !daVez.includes(k) || LUXO[k].i > nivel(P) || L.tem.includes(k)) return false; L.tem.push(k); return vesteLuxo(L, k, true); }
  // o que vem na hora da compra, já vestido
  const naCompra = (L, P) => { for (const k of daVez) if (!LUXO[k].i) pegaLuxo(L, P, true, k); };
  return { vende: false, PRECO: 1490, CARTAO, RARIDADE, precoSkin, skinDe, skinsDe, compraSkin, BOLSA, LUXO, PASSES, daVez, novoLuxo, vesteLuxo, pegaLuxo, naCompra, NOME, TEMPORADA, INICIO, FIM, POR_NIVEL, NIVEIS, TETO_LUTA, LUAS_DIA, LUAS_SEMANA, LUTA, PREMIOS, novo, aberta, faltam, missoes, semanais, nivel, falta, livres, vira, junta, anota, pega };
})();
if (typeof module !== 'undefined') module.exports = PASSE;
