// SERVIDOR do Coroa Partida: entrega o jogo e cuida das salas, grupos, lutas da torre e personagens salvos.
// Uso: npm start   |   PORT = porta (3000)   |   DADOS = pasta onde os personagens ficam guardados (./dados)
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { WebSocketServer } = require('ws'), T = require('./jogo/regras.js'), D = require('./jogo/duelo.js'), AP = require('./jogo/aparencia.js'), PA = require('./jogo/passe.js'), G = require('./jogo/colossos.js'), C = require('./conta.js'), abreLoja = require('./loja.js'), abreClas = require('./clas.js'), { Bando } = require('./bando.js');
const PORTA = process.env.PORT || 3000, DADOS = path.resolve(process.env.DADOS || path.join(__dirname, 'dados')), JOGO = path.join(__dirname, 'jogo'), TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const LOTACAO = 24, MAX_CONEXOES = 300, GRUPO = 4, SALAS = ['Carvalho', 'Cristal', 'Brasa', 'Maré', 'Trovão', 'Névoa'].map((nome, i) => ({ id: i, nome, gente: new Map(), grupos: new Map(), duelos: new Set(), fila: [] }));
fs.mkdirSync(DADOS, { recursive: true }); const lista = [...'ABCDEFGHJKMNPQRSTUVWXYZ23456789'], codigo = n => Array.from(crypto.randomBytes(n), b => lista[b % lista.length]).join(''), hash = s => crypto.createHash('sha256').update(s).digest('hex');

// ---------- personagens: um arquivo por personagem, gravado sem risco de ficar pela metade
const memoria = new Map(), sujos = new Set(), arq = id => path.join(DADOS, id + '.json');
function carregar(id) { if (!/^[A-Z2-9]{8}$/.test(id)) return null; if (memoria.has(id)) return memoria.get(id); try { const p = JSON.parse(fs.readFileSync(arq(id), 'utf8')); memoria.set(id, p); return p; } catch (e) { if (e.code !== 'ENOENT') console.error('não li o personagem', id, e.message); return null; } }
function gravar() { for (const id of sujos) { const p = memoria.get(id); try { fs.writeFileSync(arq(id) + '.tmp', JSON.stringify(p)); fs.renameSync(arq(id) + '.tmp', arq(id)); sujos.delete(id); if (![...conexoes].some(c => c.p === p || c.p?.dono === id)) memoria.delete(id); } catch (e) { console.error('não gravei', id, e.message); } } }
// quem pode provar os elementos lendários na mochila e voltar ao seu: só o personagem do dono do jogo (guardado embaralhado)
const TESTADORES = (process.env.TESTADORES || '2586a7b48e660c78ea66798d').split(','), testa = p => TESTADORES.includes(hash('teste:' + p.id).slice(0, 24));
// dois personagens por pessoa. O primeiro é a raiz: guarda o e-mail, a senha, as entradas e o código, e aponta para o segundo (irmao). O segundo aponta para a raiz (dono) e não tem código próprio
const raiz = p => p && (p.dono && carregar(p.dono) || p), outro = p => p && carregar(String(p.dono || p.irmao || '')), dupla = p => { const r = raiz(p), i = r.irmao && carregar(r.irmao); return i && i !== r ? [r, i] : [r]; }, porConta = l => { const ja = new Set(); return l.filter(r => { const k = r.r || r.id; return !ja.has(k) && ja.add(k); }); };
const suja = p => { sujos.add(p.id); if (p.av) medeForca(p); }, publico = p => { const { hash, conta: c0, sess, dono, irmao, ult, ...o } = p, conta = raiz(p).conta; if (conta) o.conta = C.disfarca(conta.m); if (testa(p)) o.testa = 1; delete o.cartao; if (raiz(p).cartao?.tem.length) o.cartao = raiz(p).cartao.tem.length; if (o.pvp) o.pvp = { ...o.pvp, r: {} }; return o; };
// recomeço geral, pedido pelo dono do jogo em dezembro de 2026: os personagens de antes saem UMA vez, e cada pessoa cria o seu de novo.
// Quem nasce depois leva a marca "recomeco" e nunca é tocado. O arquivo antigo é copiado e conferido na pasta da reserva; sem cópia, não sai
const RECOMECO = 2, RESERVA = path.join(DADOS, 'reserva-antes-do-recomeco-' + RECOMECO), saiu = id => /^[A-Z2-9]{8}$/.test(id) && fs.existsSync(path.join(RESERVA, id + '.json'));
const nascer = ({ id, hash, nome, cls, el, ap, criado }) => ({ id, hash, nome, cls, el, ap, nivel: 1, xp: 0, moedas: 0, pts: 0, max: 0, st: { forca: 0, vital: 0, espirito: 0, elem: 0, agil: 0, sorte: 0 }, itens: [], eq: { arma: '', corpo: '', anel: '' }, av: T.novaAv(), criado, recomeco: RECOMECO });
(() => { let n = 0; for (const f of fs.readdirSync(DADOS)) if (f.endsWith('.json')) try { const a = path.join(DADOS, f), txt = fs.readFileSync(a, 'utf8'), p = JSON.parse(txt), r = path.join(RESERVA, f); if (p.recomeco === RECOMECO || !p.id || !p.hash) continue; fs.mkdirSync(RESERVA, { recursive: true }); fs.writeFileSync(r + '.tmp', txt); fs.renameSync(r + '.tmp', r); if (fs.readFileSync(r, 'utf8') !== txt) throw Error('a cópia ficou diferente'); fs.unlinkSync(a); n++; } catch (e) { console.error('não tirei', f, e.message); } if (n) console.log(`recomeço geral: ${n} personagens saíram, cópia em ${RESERVA}`); })();
const quantos = {}; // quantos personagens existem de cada elemento: os menos comuns ganham mais chance na roleta
// versão do jogo que este servidor entrega: muda quando muda qualquer arquivo da pasta jogo. A página velha se recarrega sozinha ao ver outra
const VERSAO = (h => { const p = path.join(__dirname, 'jogo'); for (const f of fs.readdirSync(p).sort()) h.update(f).update(fs.readFileSync(path.join(p, f))); return h.digest('hex').slice(0, 10); })(crypto.createHash('sha256'));
// ranking de Força: todos os personagens, do mais forte ao mais fraco. FORA são os meus, de conferência, que ninguém joga
const FORA = (process.env.FORA || '27e2ce7d90ae05a5c1b2dfb5').split(','), fortes = new Map(); let ordem = null, lider = '', tLider = 0;
// cada nome é de um personagem só. "José", "jose" e "Jo-se" contam como o mesmo
const chaveNome = n => String(n).normalize('NFD').replace(/[\u0300-\u036f \-_]/g, '').toLowerCase(), nomes = new Set();
const anota = p => { nomes.add(chaveNome(p.nome)); if (FORA.includes(hash('teste:' + p.id).slice(0, 24))) return; fortes.set(p.id, { id: p.id, r: p.dono || p.id, nome: p.nome, cls: p.cls, el: p.el, ap: p.ap || null, nivel: p.nivel, ren: p.ren | 0, f: T.forca(p).f, d: p.criado || 0, l: p.luxo?.usa?.length ? p.luxo.usa : 0 }); ordem = null; }, emOrdem = () => { if (ordem) return ordem; const l = [...fortes.values()].sort((a, b) => b.f - a.f || a.d - b.d), ja = new Set(); return ordem = porConta(l).filter(r => { const k = chaveNome(r.nome), dobro = r.f === 100 && ja.has(k); ja.add(k); return !dobro; }); }; // repetido de antes da trava e que nunca jogou não aparece; ninguém é apagado
const contas = new Map(); // e-mail: personagem. A conta fica dentro do arquivo do próprio personagem
let ranking = [], rankArena = [], rankSem = []; for (const f of fs.readdirSync(DADOS)) if (f.endsWith('.json')) try { const p = JSON.parse(fs.readFileSync(path.join(DADOS, f), 'utf8')); if (p.el) { const e = p.elMeu || p.el; quantos[e] = (quantos[e] || 0) + 1; } if (p.id && p.conta) contas.set(p.conta.m, p.id); if (p.id && p.hash) anota({ ...p, av: { ...T.novaAv(), ...p.av } }); if (p.max) ranking.push({ id: p.id, r: p.dono, nome: p.nome, max: p.max }); if (p.pvp?.v) rankArena.push({ id: p.id, r: p.dono, nome: p.nome, pts: p.pvp.pts }); if (p.sem?.t) rankSem.push({ id: p.id, r: p.dono, nome: p.nome, cls: p.cls, ...p.sem }); } catch { }
function pontua(p) { ranking = ranking.filter(r => r.id !== p.id); ranking.push({ id: p.id, r: p.dono, nome: p.nome, max: p.max }); ranking.sort((a, b) => b.max - a.max); ranking.length = Math.min(ranking.length, 200); } ranking.sort((a, b) => b.max - a.max);
const pontuaArena = p => { rankArena = rankArena.filter(r => r.id !== p.id); if (p.pvp.v) rankArena.push({ id: p.id, r: p.dono, nome: p.nome, pts: p.pvp.pts }); rankArena.sort((a, b) => b.pts - a.pts); rankArena.length = Math.min(rankArena.length, 200); }; rankArena.sort((a, b) => b.pts - a.pts);
const top5 = () => porConta(ranking).slice(0, 5).map(r => [r.nome, r.max]);
const FEIAS = /porra|caralh|buceta|puta|viad|cuz[aã]o|merda|foder|fodase|nazi|hitler|estupr|pinto|rola\b|fuck|shit|nigg/i;
function nomeLimpo(n) { n = String(n || '').normalize('NFC').replace(/[^\p{L}\p{N} _-]/gu, '').replace(/\s+/g, ' ').trim(); const liso = n.normalize('NFD').replace(/[\u0300-\u036f \-_]/g, ''); return n.length >= 3 && n.length <= 14 && !FEIAS.test(liso) && !FEIAS.test(n) ? n : ''; }

// ---------- conexões
const conexoes = new Set(), manda = (c, m) => { if (c.ws.readyState === 1 && c.ws.bufferedAmount < 4e5) c.ws.send(typeof m === 'string' ? m : JSON.stringify(m)); }, todos = (s, m, menos) => { const t = JSON.stringify(m); for (const c of s.gente.values()) if (c !== menos) manda(c, t); };
// liga o passe pago sem cobrar. Só para testes: na Railway não funciona nem que alguém ligue
const PAGO_TESTE = process.env.PAGO_TESTE === '1' && !Object.keys(process.env).some(k => k.startsWith('RAILWAY_'));
const SESSAO = 24, erro = (c, m) => manda(c, { t: 'erro', m }), vis = p => ['arma', 'corpo'].map(t => { const i = p.itens.find(i => i.i === p.eq[t]); return i ? [i.m ? 'm' : i.a, i.r] : String(p.eq[t] || '')[0] === '$' ? p.eq[t] : 0; }), cartao = c => ({ id: c.p.id, nome: c.p.nome, cls: c.p.cls, el: c.p.el, ap: c.p.ap || null, nivel: c.p.nivel, ren: c.p.ren | 0, vis: vis(c.p), u: [c.p.av.uso.t, c.p.av.uso.v], l: c.p.luxo?.usa, k: CLAS.placa(c.p.id), x: c.x, z: c.z }), resumoSalas = () => SALAS.map(s => [s.id, s.nome, s.gente.size, LOTACAO]);
function mudou(c, novoVisual) { suja(c.p); manda(c, { t: 'perfil', p: publico(c.p), n: c.nAv | 0 }); if (novoVisual && c.sala) todos(c.sala, { t: 'entrou', g: cartao(c) }, c); }
// chamada a cada mudança do personagem. Quem é passado fica sabendo (no máximo um aviso por minuto), e o reino todo sabe quando muda o primeiro lugar
function medeForca(p) {
  const a = fortes.get(p.id); if (a && a.nivel === p.nivel && a.ren === (p.ren | 0) && a.el === p.el && a.ap === (p.ap || null) && a.f === T.forca(p).f) return; if (a && !lider) lider = emOrdem()[0].id;
  anota(p); const n = fortes.get(p.id), t = Date.now(); if (!a || !n || n.f <= a.f) return; const vale = new Set(emOrdem().map(r => r.id)); if (!vale.has(p.id)) return; const topo = emOrdem()[0].id === p.id && lider !== p.id && t - tLider > 60000; if (topo) { lider = p.id; tLider = t; }
  for (const o of conexoes) { if (!o.sala || o.p === p || o.grupo?.luta) continue; const x = vale.has(o.p.id) && fortes.get(o.p.id); if (x && x.f >= a.f && x.f < n.f && !(o.tPassou > t)) { o.tPassou = t + 60000; manda(o, { t: 'recado', m: `${p.nome} passou você no ranking!` }); } else if (topo) manda(o, { t: 'recado', m: `${p.nome} é agora o mais forte do reino!` }); }
}
const resumoGrupos = s => [...s.grupos.values()].map(g => ({ id: g.id, andar: g.andar, e: g.estado, l: g.lider.p.id, m: g.m.map(c => [c.p.id, c.p.nome, c.p.nivel, c.p.cls]) })), avisaGrupos = s => todos(s, { t: 'grupos', g: resumoGrupos(s) });
const teto = g => Math.min(...g.m.map(c => c.p.max)) + 1;

function sairGrupo(c) {
  const g = c.grupo; if (!g) return; const s = g.sala; c.grupo = null; if (g.semana) { g.m = []; g.estado = 'fim'; s.duelos.delete(g); return; } if (g.duelo) return sairDuelo(g, c); if (g.mundo) { g.m.splice(g.m.indexOf(c), 1); g.luta.sair(c.p.id); return avisaMundo(s); } g.m.splice(g.m.indexOf(c), 1); g.votos.delete(c); if (g.luta) g.luta.sair(c.p.id); if (!g.m.length) { g.luta = null; s.grupos.delete(g.id); } else { if (g.lider === c) g.lider = g.m[0]; g.andar = Math.min(g.andar, teto(g)); if (g.estado === 'fim') contaVotos(g); } avisaGrupos(s);
}
function comecar(g) {
  if (g.m.map(saiFila).some(Boolean)) avisaArena(g.sala); g.estado = 'luta'; g.votos.clear(); g.resto = []; g.andar = Math.min(g.andar, teto(g)); g.luta = new T.Luta(g.andar, g.m.map(c => ({ id: c.p.id, n: T.numeros(c.p) }))); g.tique = 0; const foto = g.luta.foto(); g.m.forEach(c => manda(c, { t: 'luta', andar: g.andar, foto, eu: c.p.id })); avisaGrupos(g.sala);
}
// ---------- arena: fila, desafios e duelos. O robô de treino é um segundo lutador que o próprio servidor move
const estadoArena = s => ({ t: 'arena', f: s.fila.map(c => [c.p.id, c.p.nome, c.p.nivel, c.p.cls]), top: porConta(rankArena).slice(0, 5).map(r => [r.nome, r.pts, r.id]) }), avisaArena = s => todos(s, estadoArena(s)), saiFila = c => { const s = c.sala, i = s ? s.fila.indexOf(c) : -1; if (i < 0) return false; s.fila.splice(i, 1); return true; };
const livre = c => c.sala && !c.grupo?.luta, podeDuelar = c => { if (c.p.nivel >= D.NIVEL_MIN || c.p.ren) return true; erro(c, `A arena abre no nível ${D.NIVEL_MIN}.`); return false; };
function novoDuelo(s, m, treino) { for (const c of m) { sairGrupo(c); saiFila(c); c.desafio = null; c.convidou = 0; } const g = { duelo: 1, sala: s, m: [...m], treino, estado: 'luta', luta: null, votos: new Set(), resto: [], tique: 0 }; s.duelos.add(g); for (const c of m) c.grupo = g; comecarDuelo(g); avisaArena(s); }
function comecarDuelo(g) {
  g.estado = 'luta'; g.votos.clear(); g.resto = []; g.tique = 0; const robo = g.treino ? D.sorteiaRobo(g.treino - 1, g.m[0].p, sorteio) : null, js = g.m.map(c => ({ id: c.p.id, n: D.numeros(c.p) })); if (robo) js.push({ id: 'robo', n: robo.n }); g.luta = new D.Duelo(js, robo ? { robo: D.ROBOS[g.treino - 1] } : {}); g.quem = g.m.map(c => ({ id: c.p.id, p: c.p })); const foto = g.luta.foto();
  g.m.forEach((c, i) => { let r = robo; if (!r) r = cartao(g.m[1 - i]); const { n, ...rival } = r; manda(c, { t: 'duelo', eu: c.p.id, foto, rival, treino: g.treino }); });
}
function acabouDuelo(g) {
  if (g.estado !== 'luta') return; g.estado = 'fim'; g.prazo = 30; const L = g.luta, dia = T.diaDe(Date.now()), paga = (p, R) => { p.moedas = Math.round((p.moedas + R.moedas) * 100) / 100; if (R.xp) daXp(p, R.xp); suja(p); }; for (const q of g.quem) q.p.pvp ||= D.novo();
  let R; if (g.treino) R = [D.premioTreino(g.quem[0].p, g.treino - 1, L.venc === g.quem[0].id, dia)]; else { const [a, b] = g.quem.map(q => q.p); R = D.resultado(a, b, L.venc === a.id ? 1 : L.venc === b.id ? 0 : .5, dia); if (L.fim === 'wo') R.forEach(r => { r.wo = 1; if (L.t < 15) r.moedas = r.xp = 0; }); pontuaArena(a); pontuaArena(b); R.forEach((r, i) => { if (!r.wo && r.moedas > 0) CLAS.soma(g.quem[i].id, L.venc === g.quem[i].id ? 'vitoria' : 'duelo'); }); }
  g.quem.forEach((q, i) => { paga(q.p, R[i]); const c = g.m.find(c => c.p === q.p); if (c) { mudou(c); manda(c, { t: 'premio', r: R[i] }); } }); if (!g.treino) avisaArena(g.sala);
}
function sairDuelo(g, c) { const s = g.sala; g.m.splice(g.m.indexOf(c), 1); g.votos.delete(c); if (g.estado === 'luta') { g.luta.sair(c.p.id); const fim = g.treino ? 0 : 1; if (fim) { acabouDuelo(g); mudou(c); } if (g.m.length) { g.resto.push(...g.luta.ev.splice(0)); const t = { t: 'f', f: g.luta.foto(), ev: g.resto.filter(e => !e.so) }; g.resto = []; g.m.forEach(o => manda(o, t)); } } if (!g.m.length) { g.estado = 'fim'; s.duelos.delete(g); } else g.m.forEach(o => manda(o, { t: 'votos', n: 0, de: 1, saiu: 1 })); }
function contaVotos(g) { if (g.semana) return comecarSemana(g); if (g.duelo) { const de = g.treino ? 1 : 2; g.m.forEach(c => manda(c, { t: 'votos', n: g.votos.size, de })); if (g.m.length === de && g.votos.size >= de) comecarDuelo(g); return; } g.m.forEach(c => manda(c, { t: 'votos', n: g.votos.size, de: g.m.length, s: Math.ceil(g.prazo) })); if (g.m.length && g.votos.size >= g.m.length) { if (g.r === 'venceu') g.andar = Math.min(g.andar + 1, teto(g)); comecar(g); } }
// desafio da semana: cada um luta só, com força igual, e o relógio é o do servidor
const VIDA_TESTE = +process.env.VIDA_SEMANA || 1; // só os testes mudam
const semanaJa = () => T.semanaDe(T.diaDe(relogio())), estadoSemana = () => { const n = semanaJa(); rankSem = rankSem.filter(r => r.n >= n); rankSem.sort((a, b) => a.t - b.t); const l = porConta(rankSem); return { t: 'semana', n, q: l.length, l: l.slice(0, 10).map(r => [r.nome, r.cls, r.t, r.id]) }; };
function comecarSemana(g) { const c = g.m[0]; g.n = semanaJa(); g.estado = 'luta'; g.votos.clear(); g.resto = []; g.tique = 0; g.luta = new T.LutaSemana(g.n, { id: c.p.id, n: numSemana(c.p) }, { vida: VIDA_TESTE }); manda(c, { t: 'luta', semana: g.n, andar: g.luta.andar, foto: g.luta.foto(), eu: c.p.id }); }
const numSemana = p => D.numeros({ cls: p.cls, el: p.el, nivel: 10 });
function acabouSemana(g) {
  g.estado = 'fim'; g.prazo = 60; const c = g.m[0], p = c?.p; if (!p || g.luta.fim !== 'venceu') return; const t = Math.max(.1, Math.round(g.luta.t * 10) / 10), v = p.sem?.n === g.n ? p.sem.t : 0, R = { t, antes: v };
  if (!v) { Object.assign(R, T.premioSemana(p.nivel, p.max, p.cls, sorteio)); p.moedas = Math.round((p.moedas + R.moedas) * 100) / 100; daXp(p, R.xp); T.guardarItem(p, p.itens, R); CLAS.soma(p.id, 'semana'); if (!p.av.provas.includes('semana')) { p.av.provas.push('semana'); R.prova = 1; } }
  if (!v || t < v) { p.sem = { n: g.n, t }; rankSem = rankSem.filter(r => r.id !== p.id); rankSem.push({ id: p.id, r: p.dono, nome: p.nome, cls: p.cls, n: g.n, t }); } mudou(c); const E = estadoSemana(); const L = porConta(rankSem); R.pos = L.findIndex(r => (r.r || r.id) === (p.dono || p.id)) + 1; R.de = L.length; manda(c, { t: 'premio', r: R }); for (const s of SALAS) todos(s, E);
}
// chefe do mundo: funciona como um grupo da sala inteira. ADIANTA muda só este relógio e VIDA_CHEFAO a vida do Titã e dos gigantes, para os testes
const ADIANTA = +process.env.ADIANTA || 0, VIDA_CHEFAO = +process.env.VIDA_CHEFAO || 0, relogio = () => Date.now() + ADIANTA, sorteio = () => crypto.randomInt(1 << 30) / (1 << 30);
function mundoDe(s) { const k = T.cicloMundo(relogio()); if (s.mundo?.n !== k.n && k.aberto && !s.mundo?.m.length) s.mundo = { n: k.n, mundo: 1, sala: s, m: [], estado: 'luta', luta: new T.LutaMundo({ esp: k.acorda, resta: k.resta, vida: VIDA_CHEFAO }), votos: new Set(), resto: [], tique: 0 }; return s.mundo?.n === k.n ? s.mundo : null; }
const estadoMundo = s => { const g = s.mundo; return { t: 'mundo', n: g ? g.n : 0, e: g ? g.estado : '', q: g ? g.m.length : 0 }; }, avisaMundo = s => todos(s, estadoMundo(s));
function acabouMundo(g) {
  g.estado = 'fim'; g.prazo = 60; const L = g.luta, pl = L.placar(), v = L.fim === 'venceu', nomes = pl.slice(0, 5).map(([, d, nome]) => [nome, d]), soma = pl.reduce((a, l) => a + l[1], 0);
  for (const c of g.m) { const p = c.p, pos = pl.findIndex(l => l[0] === p.id) + 1; let R = {}; if (!L.ajudou(p.id)) R.pouco = 1; else if (p.mundo === g.n) R.ja = 1; else { R = T.premioMundo(p, v, pos, pl.length, sorteio); p.mundo = g.n; CLAS.soma(p.id, 'titan'); p.moedas = Math.round((p.moedas + R.moedas) * 100) / 100; daXp(p, R.xp); if (R.item) T.guardarItem(p, p.itens, R); mudou(c); } manda(c, { t: 'premio', r: { ...R, pos, de: pl.length, l: nomes, soma } }); } avisaMundo(g.sala);
}
// gigantes: um por servidor, em lugar sorteado do mapa aberto. Quem está por perto luta junto, sem entrar em grupo
const estadoGig = s => ({ t: 'gig', e: 'on', n: s.gig.n, k: s.gig.L.tipo, l: s.gig.L.lugar });
function passoGig(s, dt, tique) {
  const k = G.ciclo(relogio()); let g = s.gig; if (!g) { if (!k.aberto || s.gigN === k.n || !s.gente.size) return; const q = G.sortear(sorteio, s.gigQ); s.gigQ = q; s.gigN = k.n; g = s.gig = { n: k.n, L: new G.Colosso(q.tipo, q.lugar, { resta: k.resta, vida: VIDA_CHEFAO }), ev: [] }; return todos(s, estadoGig(s)); }
  const L = g.L; if (g.n !== k.n || !k.aberto) L.acaba('fugiu'); else L.resta = Math.max(.01, k.resta);
  for (const c of s.gente.values()) if (c.grupo?.luta || c.z > 154) L.some(c.p.id); else { if (L.J.has(c.p.id) || Math.hypot(c.x - L.cx, c.z - L.cz) < G.ALCANCE) { if (!(c.tNum > tique)) { c.tNum = tique + 30; c.num = T.numeros(c.p); } L.poe(c.p.id, c.x, c.z, !c.caido, c.num, c.p.nome, c.aj?.some((v, i) => i % 3 === 0 && v === 12)); } }
  L.passo(dt); g.ev.push(...L.ev.splice(0)); if (tique % 3 && !L.fim) return; const f = L.foto(), so = g.ev.filter(e => e.so), geral = JSON.stringify({ t: 'gig', e: 'f', f, ev: g.ev.filter(e => !e.so && e.t !== 'fim') }); g.ev = [];
  for (const c of s.gente.values()) if (!c.grupo?.luta && Math.hypot(c.x - L.cx, c.z - L.cz) < 28) { manda(c, geral); const m = so.filter(e => e.so === c.p.id); if (m.length) manda(c, { t: 'gig', e: 'f', f, ev: m }); }
  if (L.fim) acabouGig(s, g);
}
function acabouGig(s, g) {
  s.gig = null; const L = g.L, v = L.fim === 'venceu' ? 1 : 0, pl = L.placar(), l = pl.slice(0, 5).map(([, d, nome]) => [nome, d]), soma = pl.reduce((a, q) => a + q[1], 0) || 1; todos(s, { t: 'gig', e: 'off', r: L.fim });
  for (const [i, [id]] of pl.entries()) { const c = s.gente.get(id); if (!c) continue; const p = c.p; let R = {}; if (!L.ajudou(id)) R.pouco = 1; else if (p.gig === g.n) R.ja = 1; else { R = G.premio(p, v, i + 1, pl.length, sorteio); p.gig = g.n; if (v) CLAS.soma(id, 'gigante'); p.moedas = Math.round((p.moedas + R.moedas) * 100) / 100; daXp(p, R.xp); if (R.item) T.guardarItem(p, p.itens, R); mudou(c); } manda(c, { t: 'gig', e: 'p', r: { ...R, v, nome: L.c.nome, pos: i + 1, de: pl.length, l, soma } }); }
}
function daXp(p, n) { p.xp += n; while (p.nivel < T.NIVEL_MAX && p.xp >= T.xpProx(p.nivel)) { p.xp -= T.xpProx(p.nivel); p.nivel++; p.pts += 3; } }
function acabou(g) {
  g.estado = 'fim'; g.r = g.luta.fim; g.prazo = 45; for (const c of g.m) { const p = c.p; if (g.r !== 'venceu') continue; const novo = g.andar > p.max, R = T.recompensa(g.andar, p.cls, novo, () => crypto.randomInt(1 << 30) / (1 << 30)); if (novo) { p.max = g.andar; pontua(p); } CLAS.soma(p.id, 'torre'); p.moedas += R.moedas; daXp(p, R.xp); T.guardarItem(p, p.itens, R); mudou(c); manda(c, { t: 'premio', r: R }); } avisaGrupos(g.sala);
}

const noMapa = s => [...s.gente.values()].filter(c => !c.grupo?.luta);
const FAZ = {
  criar(c, m) {
    // com um personagem já aberto, cria o segundo da mesma pessoa
    const r = raiz(c.p); if (r) { if (c.sala || c.pensa) return; if (!r.conta) return erro(c, 'Crie o login com e-mail e senha antes do segundo personagem.'); if (dupla(r).length > 1) return erro(c, 'Você já tem dois personagens.'); }
    const nome = nomeLimpo(m.nome); if (!nome) return erro(c, 'Escolha um nome de 3 a 14 letras ou números, sem palavrões.'); if (!Object.hasOwn(T.CLS, m.cls)) return; if (nomes.has(chaveNome(nome))) return erro(c, 'Já existe um personagem com esse nome. Escolha outro. Se ele é seu, toque em "Já tenho conta".'); const q = criacoes.get(c.ip) || 0; if (q >= 20) return erro(c, 'Muitos personagens criados nesta rede. Tente de novo em uma hora.'); criacoes.set(c.ip, q + 1);
    let id; do id = codigo(8); while (carregar(id)); const ch = T.chancesEl(quantos), el = T.sortearEl(ch, () => crypto.randomInt(2 ** 32) / 2 ** 32); quantos[el] = (quantos[el] || 0) + 1; const seg = codigo(16), p = nascer({ id, hash: hash(seg), nome, cls: m.cls, el, ap: AP.limpa(m.ap), criado: Date.now() });
    if (r) { p.dono = r.id; if (r.pago) p.pago = r.pago; if (r.luxo) p.luxo = { tem: [...r.luxo.tem], usa: [] }; r.irmao = r.ult = id; suja(c.p); }
    memoria.set(id, p); suja(p); if (r) { suja(r); gravar(); memoria.set(r.id, r); } entra(c, p, r ? undefined : id + '-' + seg, ch, c.cod);
  },
  // a chave é o código do personagem (16 letras) ou a entrada deste aparelho, feita com e-mail e senha (24)
  // entra pelo cookie deste aparelho (sessao) ou pelo código do personagem (chave)
  entrar(c, m) {
    if (c.p) return; const [id, seg] = String(m.chave || '').trim().toUpperCase().split('-'), dono = i => { const p = seg && carregar(i); return p && crypto.timingSafeEqual(Buffer.from(hash(seg)), Buffer.from(p.hash)) ? p : null; };
    if (m.sessao) { const s = sessaoDe(c.ck); if (!s) { manda(c, { t: 'semchave', login: 1 }); return erro(c, 'Entre de novo com seu e-mail e sua senha.'); } c.sess = s.h; return entra(c, ativo(s.p), undefined, undefined, dono(id) === s.p ? 1 : 0); }
    const p = dono(id); if (!p) { c.falhas = (c.falhas || 0) + 1; erro(c, saiu(id) ? 'O servidor recomeçou do zero. Crie o seu personagem novo!' : 'Não achei esse personagem. Confira o código.'); if (c.falhas > 5) c.ws.close(); return manda(c, { t: 'semchave' }); } entra(c, ativo(p));
  },
  // troca entre os dois personagens da mesma pessoa, fora do reino
  troca(c, m) { const p = c.p, r = raiz(p); if (!p || c.sala || c.pensa || c.pix) return; const q = dupla(r).find(x => x.id === m.id && x !== p); if (!q) return; r.ult = q.id; suja(p); suja(r); c.nAv = 0; entra(c, q, undefined, undefined, c.cod); },
  // conta: e-mail e senha presos ao personagem. O código continua valendo e serve para trocar a senha esquecida
  async conta(c, m) {
    const p = raiz(c.p); if (!p || c.sala || c.pensa) return; const e = C.email(m.e) || (p.conta && !m.e ? p.conta.m : ''), s = C.texto(m.s), ruim = !e ? 'Confira o e-mail.' : C.fraca(s, e, c.p.nome); if (ruim) return erro(c, ruim);
    if (!C.pode('faz ' + c.ip, 20)) return erro(c, 'Muitas tentativas. Espere 15 minutos e tente de novo.'); const minha = () => !contas.has(e) || contas.get(e) === p.id; if (!minha()) return erro(c, 'Esse e-mail já é de outro personagem.');
    // quem entrou com e-mail e senha precisa da senha de agora; quem entrou com o código pode criar outra
    c.pensa = 1; let h; try { if (p.conta && c.sess) { if (!C.pode('troca ' + p.id, 10)) return erro(c, 'Muitas tentativas. Espere 15 minutos e tente de novo.'); const ok = await C.confere(C.texto(m.a), p.conta.h); if (!ok) return erro(c, ok === null ? 'Tente de novo em alguns segundos.' : 'A senha de agora está errada.'); } h = await C.guarda(s); } finally { c.pensa = 0; }
    if (!h) return erro(c, 'Tente de novo em alguns segundos.'); if (raiz(c.p) !== p) return; if (!minha()) return erro(c, 'Esse e-mail já é de outro personagem.'); const nova = !p.conta; if (p.conta) contas.delete(p.conta.m); p.conta = { m: e, h, d: Date.now() }; p.sess = (p.sess || []).filter(x => x.h === c.sess); contas.set(e, p.id); suja(p); gravar(); let b; if (!c.sess) { b = codigo(24); bilhetes.set(b, { c, id: p.id, ate: Date.now() + 60e3 }); } manda(c, { t: 'conta', e: C.disfarca(e), nova, b });
  },
  // código novo: o antigo para de valer. Serve para quem perdeu o código ou mostrou para alguém
  async codigonovo(c, m) {
    const p = raiz(c.p); if (!p?.conta || c.sala || c.pensa) return; if (!C.pode('troca ' + p.id, 10)) return erro(c, 'Muitas tentativas. Espere 15 minutos e tente de novo.');
    c.pensa = 1; let ok; try { ok = await C.confere(C.texto(m.a), p.conta.h); } finally { c.pensa = 0; } if (raiz(c.p) !== p) return; if (!ok) return erro(c, ok === null ? 'Tente de novo em alguns segundos.' : 'A senha está errada.');
    const seg = codigo(16); p.hash = hash(seg); suja(p); gravar(); manda(c, { t: 'codigo', chave: p.id + '-' + seg });
  },
  // apaga o e-mail e a senha. O personagem fica e volta a depender só do código, que é trocado e mostrado
  async tiraconta(c, m) {
    const p = raiz(c.p); if (!p?.conta || c.sala || c.pensa) return; if (!C.pode('troca ' + p.id, 10)) return erro(c, 'Muitas tentativas. Espere 15 minutos e tente de novo.');
    c.pensa = 1; let ok; try { ok = await C.confere(C.texto(m.a), p.conta.h); } finally { c.pensa = 0; } if (raiz(c.p) !== p || !p.conta) return; if (!ok) return erro(c, ok === null ? 'Tente de novo em alguns segundos.' : 'A senha está errada.');
    const seg = codigo(16); contas.delete(p.conta.m); delete p.conta; delete p.sess; p.hash = hash(seg); c.sess = null; suja(p); gravar(); manda(c, { t: 'semconta', chave: p.id + '-' + seg });
  },
  sala(c, m) { if (!c.p || c.sala) return; const s = SALAS[m.id | 0]; if (!s) return; if (s.gente.size >= LOTACAO) return erro(c, 'Este servidor está cheio. Escolha outro.'); c.sala = s; c.x = 24; c.z = 78; (s.bando ||= new Bando(Math.random, manda)).zera(c); s.gente.set(c.p.id, c); manda(c, { t: 'sala', nome: s.nome, gente: [...s.gente.values()].filter(o => o !== c).map(cartao), g: resumoGrupos(s), top: top5() }); manda(c, estadoMundo(s)); c.caido = 0; if (s.gig) manda(c, estadoGig(s)); manda(c, estadoArena(s)); manda(c, estadoSemana()); manda(c, CLAS.meu(c.p.id)); if (m.v !== VERSAO) setTimeout(() => manda(c, { t: 'recado', m: 'O jogo tem versão nova! Recarregue a página para ver as novidades.' }), 4500); todos(s, { t: 'entrou', g: cartao(c) }, c); },
  p(c, m) { if (!c.sala || ![m.x, m.z, m.fx, m.fz].every(Number.isFinite)) return; if (c.grupo?.luta && m.l) return c.grupo.luta.mover(c.p.id, m); if (m.l) return; c.x = Math.max(-46, Math.min(86, m.x)); c.z = Math.max(0, Math.min(580, m.z)); c.fx = Math.max(-1, Math.min(1, m.fx)); c.fz = Math.max(-1, Math.min(1, m.fz)); c.q = m.q | 0; c.aj = T.limpaAj(m.aj); c.andou = 1; },
  a(c, m) { if (c.grupo?.luta && ['def', 'pod', 'esp', 'poc', ...(c.grupo.duelo ? ['atq', 'tir'] : [])].includes(m.a)) c.grupo.luta.acao(c.p.id, m.a, Number.isFinite(m.fx) && Number.isFinite(m.fz) ? { fx: m.fx, fz: m.fz } : {}); },
  g(c, m) { if (c.grupo?.luta && Number.isFinite(m.d)) c.grupo.luta.golpe(c.p.id, String(m.a), m.d, { el: m.el, queima: !!m.q, molha: !!m.m, aj: !!m.j }); },
  st(c, m) { const p = c.p; if (!p || !Object.hasOwn(T.MAXST, m.k)) return; const n = Math.min(m.n | 0, p.pts, T.MAXST[m.k] - p.st[m.k]); if (n > 0) { p.st[m.k] += n; p.pts -= n; mudou(c); } },
  ap(c, m) { const p = c.p, a = AP.limpa(m.ap, p?.av.provas); if (!p || !a || c.grupo?.luta) return; p.ap = a; mudou(c, 1); },
  elteste(c, m) { const p = c.p, el = m.el, meu = p && (p.elMeu || p.el); if (!p || !testa(p) || c.grupo?.luta || el === p.el || !(el === meu || Object.hasOwn(T.ELEMS, el) && T.ELEMS[el].r === 2)) return; p.elMeu = meu; p.el = el; if (el === meu) delete p.elMeu; mudou(c, 1); },
  // 50 por vez, a partir de m.d. Com m.s, só a posição da pessoa, para o troféu na tela
  rank(c, m) {
    const p = c.p; if (!p) return; const l = emOrdem(), i = l.findIndex(r => r.r === (p.dono || p.id)), d = Math.max(0, Math.min(l.length, m.d | 0)), on = new Set([...conexoes].filter(o => o.sala).map(o => o.p.id)), q = i >= 0 && l[i].id !== p.id && carregar(l[i].id), F = T.forca(q ? { ...q, av: { ...T.novaAv(), ...q.av } } : p); // no ranking aparece só o mais forte de cada pessoa
    manda(c, { t: 'rank', vale: q ? q.nome : undefined, n: l.length, d, l: m.s ? undefined : l.slice(d, d + 50).map(r => [r.nome, r.cls, r.el, r.ap, r.nivel, r.ren, r.f, on.has(r.id) ? 1 : 0, r.r === (p.dono || p.id) ? 1 : 0, r.l]), eu: i + 1, f: F.f, p: F.p, alvo: i > 0 ? [l[i - 1].nome, l[i - 1].f - F.f + 1] : 0, atras: i >= 0 && l[i + 1] ? [l[i + 1].nome, F.f - l[i + 1].f] : 0 });
  },
  // visuais pagos: p.pago é a temporada comprada, p.luxo o que é da pessoa e o que está vestido. O aparelho nunca escreve nisso, só pede
  luxo(c, m) {
    const p = c.p, k = String(m.k); if (!p || c.grupo?.luta) return; const L = p.luxo || PA.novoLuxo();
    if (m.o === 'ativar') { if (!PAGO_TESTE || p.pago === PA.TEMPORADA) return; p.pago = PA.TEMPORADA; PA.naCompra(L, p.av.passe); const o = outro(p); if (o) { o.pago = PA.TEMPORADA; suja(o); } } else if (m.o === 'pega') { if (!PA.pegaLuxo(L, p.av.passe, p.pago === PA.TEMPORADA, k)) return; } else if (m.o === 'skin') { if (!PA.compraSkin(L, p, k)) return; } else if (m.o !== 'usa' || Object.hasOwn(PA.LUXO, k) && PA.LUXO[k].cls && PA.LUXO[k].cls !== p.cls || !PA.vesteLuxo(L, k)) return;
    p.luxo = L; const o = m.o !== 'usa' && outro(p); if (o) { o.luxo ||= PA.novoLuxo(); o.luxo.tem = [...new Set([...o.luxo.tem, ...L.tem])]; suja(o); } /* o que é pago vale para os dois */ mudou(c, 1); if (m.o !== 'usa') manda(c, { t: 'luxo', k: m.o === 'ativar' ? '' : k });
  },
  // compra do passe pago, ou da skin da classe que está jogando (s: 1), ou do Cartão de Reinício (s: 2). "abre" gera o Pix (ou mostra o que ainda vale), "ve" pergunta agora ao Mercado Pago
  async pix(c, m) {
    const p = c.p; if (!p || c.grupo?.luta || c.pix) return; const k = m.s === 1 ? PA.skinDe(p.cls) : m.s === 2 ? PA.CARTAO.k : '', diz = r => manda(c, { t: 'pix', ...(k ? { k } : {}), ...r }); c.pix = 1; try {
      if (m.o === 'abre') { if (m.ok !== 1) return diz({ m: 'Marque a caixinha para continuar.' }); if (!C.pode('pix ' + raiz(p).id, 12)) return diz({ m: 'Muitas tentativas. Espere 15 minutos.' }); const r = await LOJA.compra(raiz(p), k); if (c.p === p && (r.cod || r.m)) diz(r); }
      else if (m.o === 've') { const falta = { m: 'Ainda não chegou. Costuma levar alguns segundos.' }; if (c.tPix > Date.now()) return diz(falta); c.tPix = Date.now() + 4000; if (!await LOJA.confere(raiz(p), k) && c.p === p) diz(falta); }
    } finally { c.pix = 0; }
  },
  // gasta um Cartão de Reinício: o personagem nasce de novo, com a classe, o visual e o elemento que a pessoa escolher. O elemento é da mesma raridade: cartão não vende força nem sorteio. Vale para qualquer um dos dois (m.id)
  // fica o que é da pessoa (nome, login, clã, passe, visuais, o outro personagem) e as marcas de prêmio já recebido, para ninguém ganhar duas vezes. Antes, uma cópia sem e-mail nem senha vai para a pasta antes-do-reinicio
  reinicia(c, m) {
    const r = raiz(c.p), K = r?.cartao; if (!r || c.sala || c.pensa || c.pix || m.ok !== 1) return; const p = dupla(r).find(q => q.id === m.id); if (!p) return; if (!K?.tem.length) return erro(c, 'Você não tem um Cartão de Reinício.');
    const meu = p.elMeu || p.el, ap = AP.limpa(m.ap); if (!ap || !Object.hasOwn(T.CLS, m.cls) || !Object.hasOwn(T.ELEMS, m.el)) return; if (T.ELEMS[m.el].r !== T.ELEMS[meu].r) return erro(c, 'Escolha um elemento da mesma raridade do seu.'); p.av = { ...T.novaAv(), ...p.av };
    try { const d = path.join(DADOS, 'antes-do-reinicio'), { hash: h, conta, sess, ...copia } = p; fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, `${p.id}-${Date.now()}.json`), JSON.stringify(copia)); } catch (e) { console.error('não copiei antes do reinício', p.id, e.message); return erro(c, 'Não deu certo agora. Seu cartão continua guardado. Tente de novo.'); }
    K.usou.push(K.tem.shift()); quantos[meu]--; quantos[m.el] = (quantos[m.el] || 0) + 1; const n = nascer({ ...p, cls: m.cls, el: m.el, ap }); n.av.passe = p.av.passe; n.av.dia = p.av.dia;
    for (const k of ['dono', 'irmao', 'ult', 'conta', 'sess', 'pago', 'luasTeste', 'cartao', 'gig', 'mundo', 'claSem']) if (p[k] !== undefined) n[k] = p[k]; if (p.luxo) n.luxo = { tem: p.luxo.tem, usa: p.luxo.usa.filter(k => !PA.LUXO[k]?.cls || PA.LUXO[k].cls === m.cls) };
    for (const k in p) delete p[k]; Object.assign(p, n); ranking = ranking.filter(q => q.id !== p.id); rankArena = rankArena.filter(q => q.id !== p.id); rankSem = rankSem.filter(q => q.id !== p.id);
    r.ult = p.id; suja(c.p); suja(p); suja(r); gravar(); memoria.set(r.id, r); console.log('cartão usado', p.id); c.nAv = 0; entra(c, p, undefined, undefined, c.cod); manda(c, { t: 'reiniciou' });
  },
  // só a pedido da pessoa: cobra as moedas e volta ao nível 1. A história, os itens e o andar da torre ficam
  renascer(c) { const p = c.p; if (!p || c.grupo?.luta) return; const m = T.impedeRen(p); if (m) return erro(c, m); const n = T.ptsRen(p); p.moedas = Math.round((p.moedas - T.REN.custo[p.ren | 0]) * 100) / 100; for (const k in p.st) p.st[k] = 0; Object.assign(p, { nivel: 1, xp: 0, ren: (p.ren | 0) + 1, pts: n }); mudou(c, 1); if (c.grupo && c.sala) avisaGrupos(c.sala); },
  refaz(c) { const p = c.p; if (!p || c.grupo?.luta) return; const n = Object.values(p.st).reduce((a, b) => a + b, 0), q = T.custoRefaz(p.nivel); if (!n || p.moedas < q) return; p.moedas = Math.round((p.moedas - q) * 100) / 100; p.pts += n; for (const k in p.st) p.st[k] = 0; manda(c, { t: 'comprou', k: 'refaz' }); mudou(c); },
  mural(c, m) { const p = c.p, i = m.i, D = p?.av.dia; if (!D || ![0, 1, 2, 3].includes(i) || D.d !== T.diaDe(Date.now()) || D.ok[i] || !(i < 3 ? D.q[i] >= T.missoesDia(D.d)[i].n : D.ok[0] && D.ok[1] && D.ok[2])) return; const R = T.premioMissao(i, p.nivel); D.ok[i] = 1; CLAS.soma(p.id, 'mural'); p.moedas = Math.round((p.moedas + R.m) * 100) / 100; daXp(p, R.x); if (R.f) p.av.furias = Math.min(5, p.av.furias + R.f); manda(c, { t: 'mural', i, r: R }); mudou(c); },
  caca(c, m) { const p = c.p, i = m.i, D = p?.av.dia; if (!D || ![0, 1].includes(i) || D.d !== T.diaDe(Date.now()) || D.c[i] !== 1) return; const k = T.ANEL_CACA[T.cacasDia(D.d)[i]], tem = p.av.itens.includes(k), R = T.premioCaca(p.nivel, tem); D.c[i] = 2; CLAS.soma(p.id, 'caca'); if (!tem) { p.av.itens.push(k); if (!p.eq.anel) p.eq.anel = '$' + k; } p.moedas = Math.round((p.moedas + R.m) * 100) / 100; daXp(p, R.x); manda(c, { t: 'caca', k, r: R }); mudou(c); },
  equipa(c, m) { const p = c.p; if (!p) return; const it = p.itens.find(i => i.i === m.i); if (it) { if (it.c && it.c !== p.cls) return; p.eq[it.t] = it.i; } else if (typeof m.i === 'string' && m.i[0] === '$') { const k = m.i.slice(1); if (!T.serveLoja(k, p.cls) || !p.av.itens.includes(k)) return; p.eq[T.LOJA[k].t] = m.i; } else if (Object.hasOwn(p.eq, m.s)) p.eq[m.s] = ''; else return; mudou(c, 1); },
  // história: cada um joga a sua no próprio aparelho e conta o que ganhou. O servidor confere a ordem e limita ouro e experiência por tempo
  av(c, m) {
    const p = c.p; if (!p || !Number.isInteger(m.n) || m.n <= (c.nAv | 0)) return; c.nAv = m.n; const agora = Date.now(), v = c.verba ||= { t: agora, x: 500, m: 300, k: 30 }, s = (agora - v.t) / 1000; v.t = agora; v.x = Math.min(500, v.x + s * 8); v.m = Math.min(300, v.m + s * 4); v.k = Math.min(30, v.k + s);
    const u0 = p.av.uso.t + p.av.uso.v; p.pts += T.juntarAv(p.av, m.av, undefined, { max: p.max, pts: p.pvp?.pts || 0, ren: p.ren | 0 }); const x = Number.isFinite(m.x) ? Math.max(0, Math.min(v.x, Math.floor(m.x))) : 0, d = Number.isFinite(m.m) ? Math.min(v.m, m.m) : 0; if (x) { v.x -= x; daXp(p, x); } const k = Number.isInteger(m.k) ? Math.max(0, Math.min(Math.floor(v.k), m.k)) : 0; if (k) { v.k -= k; CLAS.soma(p.id, 'mata', k); } if (d) { if (d > 0) v.m -= d; p.moedas = Math.max(0, Math.round((p.moedas + d) * 100) / 100); } mudou(c, p.av.uso.t + p.av.uso.v !== u0);
  },
  // prêmio do passe: pego fora do reino, na tela inicial
  passe(c, m) { const p = c.p; if (!p || c.grupo?.luta || !Number.isInteger(m.i)) return; const R = PA.pega(p.av.passe, p, p.av, m.i); if (!R) return; mudou(c); manda(c, { t: 'passe', r: R }); },
  compra(c, m) {
    const p = c.p, k = String(m.k); if (!p || !T.serveLoja(k, p.cls) || T.LOJA[k].caca) return; const L = T.LOJA[k], av = p.av; if (p.moedas < L.p) return; if (L.t === 'uso') { if (av[L.c] >= L.m) return; av[L.c]++; } else { if (av.itens.includes(k) || (L.q && (!av.chefe || av.presos.length < L.q))) return; av.itens.push(k); p.eq[L.t] = '$' + k; }
    p.moedas = Math.round((p.moedas - L.p) * 100) / 100; manda(c, { t: 'comprou', k }); mudou(c, L.t !== 'uso');
  },
  cla(c, m) { CLAS.faz(c, m); },
  forja(c) { const p = c.p, q = p && T.FORJA[p.av.arma]; if (!q || p.moedas < q) return; p.moedas = Math.round((p.moedas - q) * 100) / 100; p.av.arma++; manda(c, { t: 'comprou', k: 'forja' }); mudou(c); },
  melhora(c, m) { const p = c.p, it = p?.itens.find(i => i.i === m.i); if (!it || it.u >= T.MAX_U) return; const q = T.custoMelhoria(it); if (p.moedas < q) return; p.moedas -= q; it.u++; mudou(c); },
  vende(c, m) { const p = c.p, k = p ? p.itens.findIndex(i => i.i === m.i) : -1; if (k < 0 || Object.values(p.eq).includes(m.i)) return; p.moedas += T.valorVenda(p.itens[k]); p.itens.splice(k, 1); mudou(c); },
  // os monstros comuns, que são os mesmos para a sala toda (bando.js)
  mob(c, m) { if (c.sala && !c.grupo?.luta) c.sala.bando.ouve(c, m, noMapa(c.sala)); },
  // o golpe de um jogador, para quem está por perto ver. Só desenho: não dá dano em ninguém
  pod(c, m) {
    if (!c.sala || !['atq', 'pod', 'esp', 'def'].includes(m.k) || ![m.x, m.z, m.fx, m.fz].every(Number.isFinite)) return; const t = Date.now(); if (!(c.tPod > t - 1000)) { c.tPod = t; c.nPod = 0; } if (++c.nPod > 14) return; const g = c.grupo?.luta ? c.grupo : null; if (g && (g.duelo || g.semana)) return;
    const em2 = (v, a, b) => Math.round(Math.max(a, Math.min(b, v)) * 100) / 100, o = { t: 'pod', i: c.p.id, k: m.k, x: em2(m.x, -46, 86), z: em2(m.z, 0, 580), fx: em2(m.fx, -1, 1), fz: em2(m.fz, -1, 1), c: m.c & 7, f: m.f & 15 }; if (Array.isArray(m.m) && Number.isFinite(m.m[0]) && Number.isFinite(m.m[1]) && Math.hypot(m.m[0] - m.x, m.m[1] - m.z) < 20) o.m = [em2(m.m[0], 0, 84), em2(m.m[1], 0, 520), m.m[2] ? 1 : 0];
    if (!g && Math.hypot(o.x - c.x, o.z - c.z) > 8) return; const s = JSON.stringify(o); for (const d of g ? g.m : noMapa(c.sala)) if (d !== c && (g || Math.hypot(d.x - o.x, d.z - o.z) < 26)) manda(d, s);
  },
  frase(c, m) { if (!c.sala || c.tFrase > Date.now()) return; c.tFrase = Date.now() + 1200; const o = { t: 'frase', id: c.p.id, n: Math.max(0, Math.min(7, m.n | 0)) }; if (c.grupo?.luta) c.grupo.m.forEach(x => manda(x, o)); else todos(c.sala, o); },
  grupo(c, m) {
    const s = c.sala, g = c.grupo; if (!s) return;
    if (m.o === 'criar' && !g) { const n = { id: codigo(5), sala: s, lider: c, m: [c], andar: Math.max(1, Math.min(m.andar | 0, c.p.max + 1)), estado: 'espera', luta: null, votos: new Set() }; c.grupo = n; s.grupos.set(n.id, n); avisaGrupos(s); }
    if (m.o === 'entrar' && !g) { const n = s.grupos.get(String(m.id)); if (!n || n.estado !== 'espera') return erro(c, 'Esse grupo já subiu.'); if (n.m.length >= GRUPO) return erro(c, 'Esse grupo está cheio.'); n.m.push(c); c.grupo = n; n.andar = Math.min(n.andar, teto(n)); avisaGrupos(s); }
    if (m.o === 'sair') sairGrupo(c); if (m.o === 'andar' && g?.lider === c && g.estado === 'espera') { g.andar = Math.max(1, Math.min(m.andar | 0, teto(g))); avisaGrupos(s); } if (m.o === 'comecar' && g?.lider === c && g.estado === 'espera') comecar(g);
  },
  // o golpe no gigante (d) ou o aviso de que a pessoa caiu ou levantou (v)
  gig(c, m) { if (!c.sala || c.grupo?.luta) return; if (m.v === 0 || m.v === 1) { c.caido = !m.v; return; } if (c.sala.gig && Number.isFinite(m.d)) c.sala.gig.L.golpe(c.p.id, m.d, { el: m.el, queima: !!m.q, molha: !!m.m }); },
  mundo(c) {
    const s = c.sala; if (!s || c.grupo?.luta) return; const g = mundoDe(s); if (!g) return erro(c, 'O portal ainda está fechado.'); if (g.estado !== 'luta') return erro(c, 'O Titã já foi vencido. Ele volta na próxima meia hora.');
    sairGrupo(c); if (saiFila(c)) avisaArena(s); g.luta.entrar({ id: c.p.id, nome: c.p.nome, n: T.numeros(c.p) }); c.grupo = g; g.m.push(c); manda(c, { t: 'luta', mundo: 1, andar: 0, foto: g.luta.foto(), eu: c.p.id }); avisaMundo(s);
  },
  duelo(c, m) {
    const s = c.sala; if (!s || !livre(c)) return; const acha = i => typeof i === 'string' ? s.gente.get(i) : null;
    if (m.o === 'sai') { if (saiFila(c)) avisaArena(s); return; } if (m.o === 'nega') { const o = c.desafio && acha(c.desafio.id); c.desafio = null; if (o) manda(o, { t: 'recado', m: `${c.p.nome} não quer duelar agora.` }); return; } if (!podeDuelar(c)) return;
    if (m.o === 'fila') { if (s.fila.includes(c)) return; const o = s.fila.find(o => o !== c && livre(o)); if (o) return novoDuelo(s, [o, c]); s.fila.push(c); avisaArena(s); todos(s, { t: 'recado', m: `${c.p.nome} procura um rival na Arena` }, c); }
    if (m.o === 'treino') { const k = m.n | 0; if (k >= 0 && k < 3) novoDuelo(s, [c], k + 1); }
    if (m.o === 'desafia') { const o = acha(m.id); if (!o || o === c) return erro(c, 'Esse jogador saiu.'); if (!livre(o)) return erro(c, `${o.p.nome} está em outra luta.`); if (o.p.nivel < D.NIVEL_MIN && !o.p.ren) return; if (s.fila.includes(o)) return novoDuelo(s, [o, c]); const t = Date.now(); if (c.convidou > t) return erro(c, 'Espere um pouco para desafiar de novo.'); if (o.desafio && o.desafio.ate > t) return erro(c, `${o.p.nome} já tem um convite. Tente daqui a pouco.`); c.convidou = t + 8000; o.desafio = { id: c.p.id, ate: t + 20000 }; manda(o, { t: 'desafio', id: c.p.id, nome: c.p.nome }); manda(c, { t: 'recado', m: `Convite enviado para ${o.p.nome}` }); }
    if (m.o === 'aceita') { const q = c.desafio; c.desafio = null; const o = q && q.ate + 2000 > Date.now() && acha(q.id); if (!o || !livre(o)) return erro(c, 'O convite passou da hora.'); novoDuelo(s, [o, c]); }
  },
  semana(c) { const s = c.sala; if (!s || c.grupo?.luta) return; sairGrupo(c); if (saiFila(c)) avisaArena(s); const g = { semana: 1, sala: s, m: [c], estado: 'luta', luta: null, votos: new Set(), resto: [], tique: 0 }; s.duelos.add(g); c.grupo = g; comecarSemana(g); },
  voto(c) { const g = c.grupo; if (!g?.mundo && g?.estado === 'fim') { g.votos.add(c); contaVotos(g); } },
};
const ativo = r => dupla(r).find(p => p.id === r.ult) || r, ficha = p => ({ id: p.id, nome: p.nome, cls: p.cls, el: p.el, em: p.elMeu || p.el, ap: p.ap || null, nivel: p.nivel, ren: p.ren | 0, vis: vis(p), l: p.luxo?.usa || [] });
function entra(c, p, chave, sorte, cod) { c.cod = cod; for (const o of conexoes) if (o !== c && o.p && (o.p.dono || o.p.id) === (p.dono || p.id)) { manda(o, { t: 'fora', m: 'Seu personagem entrou em outro lugar.' }); sai(o); o.ws.close(); } c.p = p; p.av = { ...T.novaAv(), ...p.av }; PA.vira(p.av.passe, T.diaDe(Date.now())); if (testa(p) && !p.luasTeste) { p.luasTeste = 1; p.av.passe.l = Math.max(p.av.passe.l, PA.NIVEIS * PA.POR_NIVEL); suja(p); } memoria.set(p.id, p); medeForca(p); manda(c, { t: 'oi', v: VERSAO, agora: relogio(), id: p.id, chave, p: publico(p), gente: dupla(p).map(ficha), salas: resumoSalas(), sorte, sess: c.sess ? 1 : 0, cod, vende: PAGO_TESTE ? 1 : LOJA.vende(raiz(p)) ? 2 : 0, contato: LOJA.contato || undefined, pix: LOJA.pendente(raiz(p)), vendeS: LOJA.atende(raiz(p)) ? 1 : 0, pixS: LOJA.pendente(raiz(p), PA.skinDe(p.cls)), pixC: LOJA.pendente(raiz(p), PA.CARTAO.k) }); }
function sai(c) { if (c.sala) { c.sala.gig?.L.some(c.p.id); sairGrupo(c); if (saiFila(c)) avisaArena(c.sala); c.sala.gente.delete(c.p.id); c.sala.bando.sai(c); todos(c.sala, { t: 'saiu', id: c.p.id }); c.sala = null; } if (c.p) suja(c.p); c.p = null; conexoes.delete(c); }
// a loja avisa que o dinheiro chegou (ou voltou). Vale mesmo com a pessoa fora do jogo
const dentro = id => [...conexoes].find(c => c.p?.id === id), poePago = (id, f) => { if (!carregar(id)) return false; const l = dupla(carregar(id)), c = [...conexoes].find(c => l.includes(c.p)); for (const p of l) { f(p); suja(p); } gravar(); if (l.some(p => sujos.has(p.id))) return false; if (c) { mudou(c); visual(c.p.id); } return c || true; }; // vale para os dois personagens da pessoa
// mostra aos outros como a pessoa está agora. No meio de uma luta, espera ela acabar
function visual(id) { const c = dentro(id); if (!c?.sala) return; if (c.grupo?.luta) c.visual = 1; else { c.visual = 0; todos(c.sala, { t: 'entrou', g: cartao(c) }, c); } }
const CLAS = abreClas({ dados: DADOS, semana: () => semanaJa(), dia: () => T.diaDe(relogio()), codigo, carrega: carregar, suja, ficha: id => fortes.get(id) || carregar(id), fora: id => FORA.includes(hash('teste:' + id).slice(0, 24)), online: dentro, manda, recado: (c, m) => manda(c, { t: 'recado', m }), visual, feio: n => FEIAS.test(n) || FEIAS.test(n.normalize('NFD').replace(/[\u0300-\u036f '\-_]/g, '')), liso: chaveNome, erro, mudou, vizinhos: c => c.sala ? [...c.sala.gente.values()].filter(o => o !== c) : [] });
// o cartão fica na raiz e serve para qualquer um dos dois personagens. Guarda o número da compra: a mesma compra nunca entrega dois. Devolvido o dinheiro, sai se ainda não foi usado
const avisaCartao = (r, pago) => { suja(r); gravar(); if (sujos.has(r.id)) return false; const c = [...conexoes].find(c => c.p && raiz(c.p) === r); if (c) { mudou(c); if (pago) manda(c, { t: 'luxo', k: PA.CARTAO.k, pago: 1 }); } return true; };
const poeCartao = (id, n) => { const r = raiz(carregar(id)); if (!r) return false; r.cartao ||= { tem: [], usou: [] }; if (![...r.cartao.tem, ...r.cartao.usou].includes(n)) r.cartao.tem.push(n); return avisaCartao(r, 1); }, tiraCartao = (id, n) => { const r = raiz(carregar(id)); if (!r?.cartao?.tem.includes(n)) return false; r.cartao.tem = r.cartao.tem.filter(q => q !== n); return avisaCartao(r); };
const LOJA = abreLoja({ dados: DADOS, preco: PA.PRECO, temporada: PA.TEMPORADA, nome: PA.NOME, liso: chaveNome, aberta: () => PA.aberta(T.diaDe(Date.now())), skin: k => { if (k === PA.CARTAO.k) return { ...PA.CARTAO, tem: p => !!p.cartao?.tem.length }; const q = PA.precoSkin(k); return q?.v ? { v: q.v, nome: 'Skin ' + PA.LUXO[k].nome } : null; },
  libera(id, t, k, n) { if (k === PA.CARTAO.k) return poeCartao(id, n); if (k) { const c = poePago(id, p => { p.luxo ||= PA.novoLuxo(); if (!p.luxo.tem.includes(k)) p.luxo.tem.push(k); if (PA.LUXO[k].cls === p.cls) PA.vesteLuxo(p.luxo, k, true); }); if (c?.ws) manda(c, { t: 'luxo', k, pago: 1 }); return !!c; } const c = poePago(id, p => { p.pago = t; p.luxo ||= PA.novoLuxo(); if (t === PA.TEMPORADA) PA.naCompra(p.luxo, p.av.passe); }); if (c?.ws) manda(c, { t: 'luxo', k: '', pago: 1 }); return !!c; },
  tira(id, t, s, n) { if (s === PA.CARTAO.k) return tiraCartao(id, n); return !!poePago(id, p => { if (s) { if (p.luxo) p.luxo = { tem: p.luxo.tem.filter(k => k !== s), usa: p.luxo.usa.filter(k => k !== s) }; return; } if (p.pago === t) p.pago = 0; const fica = k => PA.LUXO[k]?.t !== t; if (p.luxo) p.luxo = { tem: p.luxo.tem.filter(fica), usa: p.luxo.usa.filter(fica) }; }); } });
const criacoes = new Map(); setInterval(() => criacoes.clear(), 36e5).unref();

// ---------- entrada deste aparelho: um cookie que o código da página não consegue ler (HttpOnly). No arquivo do personagem fica só o embaralhado
const ANO = 400 * 864e5, bilhetes = new Map(), cookieDe = q => Object.fromEntries(String(q.headers.cookie || '').split(';').map(x => { const i = x.indexOf('='); return [x.slice(0, i).trim(), x.slice(i + 1).trim()]; })), emCasa = q => /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(q.headers.host || ''), nomeCk = q => emCasa(q) ? 'coroa' : '__Host-coroa', ipDe = q => String(q.headers['x-forwarded-for'] || q.socket.remoteAddress).split(',').pop().trim();
const daqui = q => { try { return new URL(q.headers.origin).host === q.headers.host; } catch { return false; } }, limpaSess = p => (p.sess || []).filter(x => x.d > Date.now() - ANO);
function sessaoDe(v) { const [id, seg] = String(v || '').split('-'); if (seg?.length !== SESSAO) return null; const p = carregar(id), h = Buffer.from(hash(seg)), s = p?.conta && limpaSess(p).find(s => crypto.timingSafeEqual(h, Buffer.from(s.h))); return s ? { p, h: s.h } : null; }
function cookies(q, v) { const fim = `; Path=/; SameSite=Strict; Max-Age=${v ? ANO / 1000 : 0}${emCasa(q) ? '' : '; Secure'}`; return [`${nomeCk(q)}=${v}; HttpOnly${fim}`, `coroa-conta=${v ? 1 : ''}${fim}`]; } // o segundo só avisa a página que existe uma entrada, sem dizer qual
function novaSessao(q, p) { const seg = codigo(SESSAO), h = hash(seg); p.sess = [...limpaSess(p), { h, d: Date.now() }].slice(-6); suja(p); return { h, ck: cookies(q, p.id + '-' + seg) }; }
setInterval(() => { for (const [k, b] of bilhetes) if (b.ate < Date.now()) bilhetes.delete(k); }, 60e3).unref();
const corpo = q => new Promise(ok => { const l = []; let n = 0; q.on('data', d => { n += d.length; if (n > 2048) { ok(null); q.pause(); } else l.push(d); }); q.on('error', () => ok(null)); q.on('end', () => { try { const o = JSON.parse(Buffer.concat(l)); ok(o && typeof o === 'object' ? o : null); } catch { ok(null); } }); });
const WEB = {
  async '/conta/entrar'(q, m) {
    const ip = ipDe(q), e = C.email(m.e), s = C.texto(m.s); if (!e || !s) return { m: 'Preencha o e-mail e a senha.' };
    if (!C.pode('ip ' + ip, 30) || !C.pode('par ' + ip + ' ' + e, 8) || !C.pode('conta ' + e, 40)) return { m: 'Muitas tentativas. Espere 15 minutos e tente de novo.' };
    const id = contas.get(e), g = id && carregar(id)?.conta, ok = await C.confere(s, g?.m === e ? g.h : null); if (ok === null) return { m: 'Muita gente entrando agora. Tente de novo em alguns segundos.' };
    const p = id && carregar(id); if (!ok || p?.conta?.h !== g.h) return { m: 'E-mail ou senha errados.' }; C.acertou('par ' + ip + ' ' + e); WEB['/conta/sair'](q); return { ck: novaSessao(q, p).ck };
  },
  // quem acabou de criar o login já está dentro: troca um bilhete de uso único pelo cookie
  '/conta/bilhete'(q, m) { const b = bilhetes.get(String(m.b)); bilhetes.delete(String(m.b)); if (!b || b.ate < Date.now() || raiz(b.c.p)?.id !== b.id || !raiz(b.c.p).conta) return { m: 'Entre de novo com seu e-mail e sua senha.' }; const s = novaSessao(q, raiz(b.c.p)); b.c.sess = s.h; return { ck: s.ck }; },
  '/conta/sair'(q) { const s = sessaoDe(cookieDe(q)[nomeCk(q)]); if (s) { s.p.sess = s.p.sess.filter(x => x.h !== s.h); suja(s.p); } return { ck: cookies(q, '') }; },
};
async function api(q, r, f) {
  const fim = (st, o, ck) => { r.writeHead(st, { 'content-type': 'application/json', 'cache-control': 'no-store', ...(st === 200 ? {} : { connection: 'close' }), ...(ck ? { 'set-cookie': ck } : {}) }); r.end(JSON.stringify(o)); };
  if (!daqui(q) || !/^application\/json/.test(q.headers['content-type'] || '')) return fim(403, { m: 'Não deu certo.' }); const m = await corpo(q); if (!m) return fim(400, { m: 'Não deu certo.' });
  try { const o = await f(q, m); fim(200, o.m ? { m: o.m } : { ok: 1 }, o.ck); } catch (e) { console.error('falha em', q.url, e); fim(500, { m: 'Não deu certo. Tente de novo.' }); }
}
// a página só aceita código, imagens e conversa deste mesmo servidor, e não abre dentro de outro site
function cabecas(q) { const h = /^[\w.:-]+$/.test(q.headers.host || '') ? q.headers.host : '', casa = emCasa(q); return { 'x-content-type-options': 'nosniff', 'referrer-policy': 'same-origin', 'x-frame-options': 'DENY', 'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()', 'content-security-policy': `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self' ${h ? (casa ? 'ws://' : 'wss://') + h : ''}; manifest-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`, ...(casa ? {} : { 'strict-transport-security': 'max-age=31536000' }) }; }
let motor = null; // o motor 3D vai comprimido e fica guardado no navegador
// ---------- web
const servidor = http.createServer((q, r) => {
  for (const [k, v] of Object.entries(cabecas(q))) r.setHeader(k, v); const u = decodeURIComponentSeguro(q.url.split('?')[0]); if (q.method === 'POST' && Object.hasOwn(WEB, u)) return api(q, r, WEB[u]); if (q.method !== 'GET' && q.method !== 'HEAD') { r.writeHead(405); return r.end(); } if (u === '/online') { r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return r.end(JSON.stringify({ coroa: 1, v: VERSAO, salas: resumoSalas() })); }
  const f = path.join(JOGO, u === '/' ? 'index.html' : u); if (!f.startsWith(JOGO + path.sep) || !TIPO[path.extname(f)]) { r.writeHead(404); return r.end('Não encontrado'); } fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end('Não encontrado'); } const fixo = /[\\/](three\.min\.js|jersey15\.woff2)$/.test(f), gz = /three\.min\.js$/.test(f) && /\bgzip\b/.test(q.headers['accept-encoding'] || ''); if (gz) d = motor ||= require('zlib').gzipSync(d); r.writeHead(200, { 'content-type': TIPO[path.extname(f)], 'cache-control': fixo ? 'public, max-age=2592000' : 'no-cache', ...(gz ? { 'content-encoding': 'gzip', vary: 'accept-encoding' } : {}) }); r.end(d); });
});
function decodeURIComponentSeguro(u) { try { return decodeURIComponent(u); } catch { return '/404'; } }
const wss = new WebSocketServer({ server: servidor, path: '/ws', maxPayload: 4096 });
wss.on('connection', (ws, q) => {
  const o = q.headers.origin; let host = ''; try { host = new URL(o).host; } catch { } if ((o && host !== q.headers.host) || conexoes.size >= MAX_CONEXOES) return ws.close(1013); const c = { ws, ck: o ? cookieDe(q)[nomeCk(q)] : '', ip: ipDe(q), n: 0, vivo: 1 }; conexoes.add(c);
  ws.on('message', d => { if (++c.n > 120) { if (c.n > 400) ws.terminate(); return; } let m; try { m = JSON.parse(d); } catch { return; } if (m && typeof m === 'object' && Object.hasOwn(FAZ, m.t)) { const f = e => console.error('falha em', m.t, e); try { FAZ[m.t](c, m)?.catch?.(f); } catch (e) { f(e); } } });
  ws.on('pong', () => { c.vivo = 1; }); ws.on('close', () => sai(c)); ws.on('error', () => { });
});
// ---------- relógio: 30 passos por segundo na luta, 15 retratos por segundo na rede
let ant = Date.now(), n = 0; setInterval(() => {
  const agora = Date.now(), dt = Math.min(.1, (agora - ant) / 1000); ant = agora; n++;
  for (const s of SALAS) { try { passoGig(s, dt, n); } catch (e) { console.error('falha no gigante', e); s.gig = null; todos(s, { t: 'gig', e: 'off', r: 'fugiu' }); } for (const g of [...s.grupos.values(), ...s.duelos, ...(s.mundo ? [s.mundo] : [])]) try { if (g.estado === 'luta') { g.luta.passo(dt / 2); g.luta.passo(dt / 2); const ev = g.luta.ev.splice(0); g.resto.push(...ev); if (++g.tique % (g.m.length > 8 ? 3 : 2) === 0 || g.luta.fim) { const foto = g.luta.foto(), so = g.resto.filter(e => e.so), geral = JSON.stringify({ t: 'f', f: foto, ev: g.resto.filter(e => !e.so) }); g.resto = []; g.m.forEach(c => { manda(c, geral); const m = so.filter(e => e.so === c.p.id); if (m.length) manda(c, { t: 'f', f: foto, ev: m }); }); } if (g.luta.fim) g.semana ? acabouSemana(g) : g.duelo ? acabouDuelo(g) : g.mundo ? acabouMundo(g) : acabou(g); } else if (g.estado === 'fim') { g.prazo -= dt; if (g.prazo <= 0) for (const c of [...g.m]) if (!g.votos.has(c)) { manda(c, { t: 'volta' }); sairGrupo(c); } } } catch (e) { console.error('falha na luta', e); if (g.mundo) g.estado = 'erro'; for (const c of [...g.m]) { manda(c, { t: 'volta' }); sairGrupo(c); } }
    if (n % 3 === 1 && s.bando) try { s.bando.passo(.1, noMapa(s), s.gig?.L); } catch (e) { console.error('falha nos monstros', e); }
    if (n % 30 === 0) for (const c of s.gente.values()) if (c.visual && !c.grupo?.luta) visual(c.p.id);
    if (n % 3 === 0) { const l = []; for (const c of s.gente.values()) if (c.andou && !c.grupo?.luta) { c.andou = 0; l.push([c.p.id, +c.x.toFixed(2), +c.z.toFixed(2), +c.fx.toFixed(2), +c.fz.toFixed(2), c.q, ...(c.aj ? [c.aj] : [])]); } if (l.length) todos(s, { t: 'pos', l }); } }
}, 33);
setInterval(() => { for (const c of conexoes) c.n = 0; }, 1000); setInterval(() => { for (const c of conexoes) { if (!c.vivo) { c.ws.terminate(); continue; } c.vivo = 0; c.ws.ping(); } }, 20000); setInterval(() => { CLAS.vira(); CLAS.grava(); gravar(); }, 5000);
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { for (const c of conexoes) if (c.p) suja(c.p); CLAS.grava(); gravar(); process.exit(0); });
servidor.listen(PORTA, () => console.log(`Coroa Partida em http://localhost:${PORTA}, personagens em ${DADOS}`));
