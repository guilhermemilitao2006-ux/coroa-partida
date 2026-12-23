// SERVIDOR do Coroa Partida: entrega o jogo e cuida das salas, grupos, lutas da torre e personagens salvos.
// Uso: npm start   |   PORT = porta (3000)   |   DADOS = pasta onde os personagens ficam guardados (./dados)
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { WebSocketServer } = require('ws'), T = require('./jogo/regras.js');
const PORTA = process.env.PORT || 3000, DADOS = path.resolve(process.env.DADOS || path.join(__dirname, 'dados')), JOGO = path.join(__dirname, 'jogo'), TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const LOTACAO = 24, MAX_CONEXOES = 300, GRUPO = 4, SALAS = ['Carvalho', 'Cristal', 'Brasa', 'Maré', 'Trovão', 'Névoa'].map((nome, i) => ({ id: i, nome, gente: new Map(), grupos: new Map() }));
fs.mkdirSync(DADOS, { recursive: true }); const lista = [...'ABCDEFGHJKMNPQRSTUVWXYZ23456789'], codigo = n => Array.from(crypto.randomBytes(n), b => lista[b % lista.length]).join(''), hash = s => crypto.createHash('sha256').update(s).digest('hex');

// ---------- personagens: um arquivo por personagem, gravado sem risco de ficar pela metade
const memoria = new Map(), sujos = new Set(), arq = id => path.join(DADOS, id + '.json');
function carregar(id) { if (!/^[A-Z2-9]{8}$/.test(id)) return null; if (memoria.has(id)) return memoria.get(id); try { const p = JSON.parse(fs.readFileSync(arq(id), 'utf8')); memoria.set(id, p); return p; } catch (e) { if (e.code !== 'ENOENT') console.error('não li o personagem', id, e.message); return null; } }
function gravar() { for (const id of sujos) { const p = memoria.get(id); try { fs.writeFileSync(arq(id) + '.tmp', JSON.stringify(p)); fs.renameSync(arq(id) + '.tmp', arq(id)); sujos.delete(id); if (![...conexoes].some(c => c.p === p)) memoria.delete(id); } catch (e) { console.error('não gravei', id, e.message); } } }
const suja = p => sujos.add(p.id), publico = p => { const { hash, ...o } = p; return o; };
const quantos = {}; // quantos personagens existem de cada elemento: os menos comuns ganham mais chance na roleta
let ranking = []; for (const f of fs.readdirSync(DADOS)) if (f.endsWith('.json')) try { const p = JSON.parse(fs.readFileSync(path.join(DADOS, f), 'utf8')); if (p.el) quantos[p.el] = (quantos[p.el] || 0) + 1; if (p.max) ranking.push({ id: p.id, nome: p.nome, max: p.max }); } catch { }
function pontua(p) { ranking = ranking.filter(r => r.id !== p.id); ranking.push({ id: p.id, nome: p.nome, max: p.max }); ranking.sort((a, b) => b.max - a.max); ranking.length = Math.min(ranking.length, 200); } ranking.sort((a, b) => b.max - a.max);
const top5 = () => ranking.slice(0, 5).map(r => [r.nome, r.max]);
const FEIAS = /porra|caralh|buceta|puta|viad|cuz[aã]o|merda|foder|fodase|nazi|hitler|estupr|pinto|rola\b|fuck|shit|nigg/i;
function nomeLimpo(n) { n = String(n || '').normalize('NFC').replace(/[^\p{L}\p{N} _-]/gu, '').replace(/\s+/g, ' ').trim(); const liso = n.normalize('NFD').replace(/[\u0300-\u036f \-_]/g, ''); return n.length >= 3 && n.length <= 14 && !FEIAS.test(liso) && !FEIAS.test(n) ? n : ''; }

// ---------- conexões
const conexoes = new Set(), manda = (c, m) => { if (c.ws.readyState === 1 && c.ws.bufferedAmount < 4e5) c.ws.send(typeof m === 'string' ? m : JSON.stringify(m)); }, todos = (s, m, menos) => { const t = JSON.stringify(m); for (const c of s.gente.values()) if (c !== menos) manda(c, t); };
const erro = (c, m) => manda(c, { t: 'erro', m }), vis = p => ['arma', 'corpo'].map(t => { const i = p.itens.find(i => i.i === p.eq[t]); return i ? [i.m ? 'm' : i.a, i.r] : String(p.eq[t] || '')[0] === '$' ? p.eq[t] : 0; }), cartao = c => ({ id: c.p.id, nome: c.p.nome, cls: c.p.cls, el: c.p.el, nivel: c.p.nivel, vis: vis(c.p), x: c.x, z: c.z }), resumoSalas = () => SALAS.map(s => [s.id, s.nome, s.gente.size, LOTACAO]);
function mudou(c, novoVisual) { suja(c.p); manda(c, { t: 'perfil', p: publico(c.p), n: c.nAv | 0 }); if (novoVisual && c.sala) todos(c.sala, { t: 'entrou', g: cartao(c) }, c); }
const resumoGrupos = s => [...s.grupos.values()].map(g => ({ id: g.id, andar: g.andar, e: g.estado, l: g.lider.p.id, m: g.m.map(c => [c.p.id, c.p.nome, c.p.nivel, c.p.cls]) })), avisaGrupos = s => todos(s, { t: 'grupos', g: resumoGrupos(s) });
const teto = g => Math.min(...g.m.map(c => c.p.max)) + 1;

function sairGrupo(c) {
  const g = c.grupo; if (!g) return; const s = g.sala; c.grupo = null; if (g.mundo) { g.m.splice(g.m.indexOf(c), 1); g.luta.sair(c.p.id); return avisaMundo(s); } g.m.splice(g.m.indexOf(c), 1); g.votos.delete(c); if (g.luta) g.luta.sair(c.p.id); if (!g.m.length) { g.luta = null; s.grupos.delete(g.id); } else { if (g.lider === c) g.lider = g.m[0]; g.andar = Math.min(g.andar, teto(g)); if (g.estado === 'fim') contaVotos(g); } avisaGrupos(s);
}
function comecar(g) {
  g.estado = 'luta'; g.votos.clear(); g.resto = []; g.andar = Math.min(g.andar, teto(g)); g.luta = new T.Luta(g.andar, g.m.map(c => ({ id: c.p.id, n: T.numeros(c.p) }))); g.tique = 0; const foto = g.luta.foto(); g.m.forEach(c => manda(c, { t: 'luta', andar: g.andar, foto, eu: c.p.id })); avisaGrupos(g.sala);
}
function contaVotos(g) { g.m.forEach(c => manda(c, { t: 'votos', n: g.votos.size, de: g.m.length, s: Math.ceil(g.prazo) })); if (g.m.length && g.votos.size >= g.m.length) { if (g.r === 'venceu') g.andar = Math.min(g.andar + 1, teto(g)); comecar(g); } }
// chefe do mundo: funciona como um grupo da sala inteira. ADIANTA muda só este relógio, para os testes
const ADIANTA = +process.env.ADIANTA || 0, relogio = () => Date.now() + ADIANTA, sorteio = () => crypto.randomInt(1 << 30) / (1 << 30);
function mundoDe(s) { const k = T.cicloMundo(relogio()); if (s.mundo?.n !== k.n && k.aberto && !s.mundo?.m.length) s.mundo = { n: k.n, mundo: 1, sala: s, m: [], estado: 'luta', luta: new T.LutaMundo({ esp: k.acorda, resta: k.resta }), votos: new Set(), resto: [], tique: 0 }; return s.mundo?.n === k.n ? s.mundo : null; }
const estadoMundo = s => { const g = s.mundo; return { t: 'mundo', n: g ? g.n : 0, e: g ? g.estado : '', q: g ? g.m.length : 0 }; }, avisaMundo = s => todos(s, estadoMundo(s));
function acabouMundo(g) {
  g.estado = 'fim'; g.prazo = 60; const L = g.luta, pl = L.placar(), v = L.fim === 'venceu', nomes = pl.slice(0, 5).map(([, d, nome]) => [nome, d]);
  for (const c of g.m) { const p = c.p, pos = pl.findIndex(l => l[0] === p.id) + 1; let R = {}; if (!L.ajudou(p.id)) R.pouco = 1; else if (p.mundo === g.n) R.ja = 1; else { R = T.premioMundo(p, v, pos, pl.length, sorteio); p.mundo = g.n; p.moedas = Math.round((p.moedas + R.moedas) * 100) / 100; daXp(p, R.xp); if (R.item) if (p.itens.length < T.MAX_ITENS) p.itens.push(R.item); else { p.moedas += T.valorVenda(R.item); R.cheia = 1; } mudou(c); } manda(c, { t: 'premio', r: { ...R, pos, de: pl.length, l: nomes } }); } avisaMundo(g.sala);
}
function daXp(p, n) { p.xp += n; while (p.nivel < T.NIVEL_MAX && p.xp >= T.xpProx(p.nivel)) { p.xp -= T.xpProx(p.nivel); p.nivel++; p.pts += 3; } }
function acabou(g) {
  g.estado = 'fim'; g.r = g.luta.fim; g.prazo = 45; for (const c of g.m) { const p = c.p; if (g.r !== 'venceu') continue; const novo = g.andar > p.max, R = T.recompensa(g.andar, p.cls, novo, () => crypto.randomInt(1 << 30) / (1 << 30)); if (novo) { p.max = g.andar; pontua(p); } p.moedas += R.moedas; daXp(p, R.xp); if (p.itens.length < T.MAX_ITENS) p.itens.push(R.item); else { p.moedas += T.valorVenda(R.item); R.cheia = 1; } mudou(c); manda(c, { t: 'premio', r: R }); } avisaGrupos(g.sala);
}

const FAZ = {
  criar(c, m) {
    if (c.p) return; const nome = nomeLimpo(m.nome); if (!nome) return erro(c, 'Escolha um nome de 3 a 14 letras ou números, sem palavrões.'); if (!Object.hasOwn(T.CLS, m.cls)) return; const q = criacoes.get(c.ip) || 0; if (q >= 20) return erro(c, 'Muitos personagens criados nesta rede. Tente de novo em uma hora.'); criacoes.set(c.ip, q + 1);
    let id; do id = codigo(8); while (carregar(id)); const ch = T.chancesEl(quantos), el = T.sortearEl(ch, () => crypto.randomInt(2 ** 32) / 2 ** 32); quantos[el] = (quantos[el] || 0) + 1; const seg = codigo(16), p = { id, hash: hash(seg), nome, cls: m.cls, el, nivel: 1, xp: 0, moedas: 0, pts: 0, max: 0, st: { forca: 0, vital: 0, espirito: 0, elem: 0, agil: 0, sorte: 0 }, itens: [], eq: { arma: '', corpo: '', anel: '' }, av: T.novaAv(), criado: Date.now() }; memoria.set(id, p); suja(p); entra(c, p, id + '-' + seg, ch);
  },
  entrar(c, m) { if (c.p) return; const [id, seg] = String(m.chave || '').trim().toUpperCase().split('-'), p = seg && carregar(id), h = Buffer.from(hash(seg || '')); if (!p || !crypto.timingSafeEqual(h, Buffer.from(p.hash))) { c.falhas = (c.falhas || 0) + 1; erro(c, 'Não achei esse personagem. Confira o código.'); if (c.falhas > 5) c.ws.close(); return manda(c, { t: 'semchave' }); } entra(c, p); },
  sala(c, m) { if (!c.p || c.sala) return; const s = SALAS[m.id | 0]; if (!s) return; if (s.gente.size >= LOTACAO) return erro(c, 'Este servidor está cheio. Escolha outro.'); c.sala = s; c.x = 24; c.z = 78; s.gente.set(c.p.id, c); manda(c, { t: 'sala', nome: s.nome, gente: [...s.gente.values()].filter(o => o !== c).map(cartao), g: resumoGrupos(s), top: top5() }); manda(c, estadoMundo(s)); todos(s, { t: 'entrou', g: cartao(c) }, c); },
  p(c, m) { if (!c.sala || ![m.x, m.z, m.fx, m.fz].every(Number.isFinite)) return; if (c.grupo?.luta && m.l) return c.grupo.luta.mover(c.p.id, m); if (m.l) return; c.x = Math.max(0, Math.min(48, m.x)); c.z = Math.max(0, Math.min(190, m.z)); c.fx = Math.max(-1, Math.min(1, m.fx)); c.fz = Math.max(-1, Math.min(1, m.fz)); c.q = m.q | 0; c.andou = 1; },
  a(c, m) { if (c.grupo?.luta && ['def', 'pod', 'esp', 'poc'].includes(m.a)) c.grupo.luta.acao(c.p.id, m.a); },
  g(c, m) { if (c.grupo?.luta && Number.isFinite(m.d)) c.grupo.luta.golpe(c.p.id, String(m.a), m.d, { el: m.el, queima: !!m.q, molha: !!m.m }); },
  st(c, m) { const p = c.p; if (!p || !Object.hasOwn(T.MAXST, m.k)) return; const n = Math.min(m.n | 0, p.pts, T.MAXST[m.k] - p.st[m.k]); if (n > 0) { p.st[m.k] += n; p.pts -= n; mudou(c); } },
  refaz(c) { const p = c.p; if (!p || c.grupo?.luta) return; const n = Object.values(p.st).reduce((a, b) => a + b, 0), q = T.custoRefaz(p.nivel); if (!n || p.moedas < q) return; p.moedas = Math.round((p.moedas - q) * 100) / 100; p.pts += n; for (const k in p.st) p.st[k] = 0; manda(c, { t: 'comprou', k: 'refaz' }); mudou(c); },
  mural(c, m) { const p = c.p, i = m.i, D = p?.av.dia; if (!D || ![0, 1, 2, 3].includes(i) || D.d !== T.diaDe(Date.now()) || D.ok[i] || !(i < 3 ? D.q[i] >= T.missoesDia(D.d)[i].n : D.ok[0] && D.ok[1] && D.ok[2])) return; const R = T.premioMissao(i, p.nivel); D.ok[i] = 1; p.moedas = Math.round((p.moedas + R.m) * 100) / 100; daXp(p, R.x); if (R.f) p.av.furias = Math.min(5, p.av.furias + R.f); manda(c, { t: 'mural', i, r: R }); mudou(c); },
  caca(c, m) { const p = c.p, i = m.i, D = p?.av.dia; if (!D || ![0, 1].includes(i) || D.d !== T.diaDe(Date.now()) || D.c[i] !== 1) return; const k = T.ANEL_CACA[T.cacasDia(D.d)[i]], tem = p.av.itens.includes(k), R = T.premioCaca(p.nivel, tem); D.c[i] = 2; if (!tem) { p.av.itens.push(k); if (!p.eq.anel) p.eq.anel = '$' + k; } p.moedas = Math.round((p.moedas + R.m) * 100) / 100; daXp(p, R.x); manda(c, { t: 'caca', k, r: R }); mudou(c); },
  equipa(c, m) { const p = c.p; if (!p) return; const it = p.itens.find(i => i.i === m.i); if (it) { if (it.c && it.c !== p.cls) return; p.eq[it.t] = it.i; } else if (typeof m.i === 'string' && m.i[0] === '$') { const k = m.i.slice(1); if (!T.serveLoja(k, p.cls) || !p.av.itens.includes(k)) return; p.eq[T.LOJA[k].t] = m.i; } else if (Object.hasOwn(p.eq, m.s)) p.eq[m.s] = ''; else return; mudou(c, 1); },
  // história: cada um joga a sua no próprio aparelho e conta o que ganhou. O servidor confere a ordem e limita ouro e experiência por tempo
  av(c, m) {
    const p = c.p; if (!p || !Number.isInteger(m.n) || m.n <= (c.nAv | 0)) return; c.nAv = m.n; const agora = Date.now(), v = c.verba ||= { t: agora, x: 500, m: 300 }, s = (agora - v.t) / 1000; v.t = agora; v.x = Math.min(500, v.x + s * 8); v.m = Math.min(300, v.m + s * 4);
    p.pts += T.juntarAv(p.av, m.av); const x = Number.isFinite(m.x) ? Math.max(0, Math.min(v.x, Math.floor(m.x))) : 0, d = Number.isFinite(m.m) ? Math.min(v.m, m.m) : 0; if (x) { v.x -= x; daXp(p, x); } if (d) { if (d > 0) v.m -= d; p.moedas = Math.max(0, Math.round((p.moedas + d) * 100) / 100); } mudou(c);
  },
  compra(c, m) {
    const p = c.p, k = String(m.k); if (!p || !T.serveLoja(k, p.cls) || T.LOJA[k].caca) return; const L = T.LOJA[k], av = p.av; if (p.moedas < L.p) return; if (L.t === 'uso') { if (av[L.c] >= L.m) return; av[L.c]++; } else { if (av.itens.includes(k) || (L.q && (!av.chefe || av.presos.length < L.q))) return; av.itens.push(k); p.eq[L.t] = '$' + k; }
    p.moedas = Math.round((p.moedas - L.p) * 100) / 100; manda(c, { t: 'comprou', k }); mudou(c, L.t !== 'uso');
  },
  forja(c) { const p = c.p, q = p && T.FORJA[p.av.arma]; if (!q || p.moedas < q) return; p.moedas = Math.round((p.moedas - q) * 100) / 100; p.av.arma++; manda(c, { t: 'comprou', k: 'forja' }); mudou(c); },
  melhora(c, m) { const p = c.p, it = p?.itens.find(i => i.i === m.i); if (!it || it.u >= T.MAX_U) return; const q = T.custoMelhoria(it); if (p.moedas < q) return; p.moedas -= q; it.u++; mudou(c); },
  vende(c, m) { const p = c.p, k = p ? p.itens.findIndex(i => i.i === m.i) : -1; if (k < 0 || Object.values(p.eq).includes(m.i)) return; p.moedas += T.valorVenda(p.itens[k]); p.itens.splice(k, 1); mudou(c); },
  frase(c, m) { if (!c.sala || c.tFrase > Date.now()) return; c.tFrase = Date.now() + 1200; const o = { t: 'frase', id: c.p.id, n: Math.max(0, Math.min(7, m.n | 0)) }; if (c.grupo?.luta) c.grupo.m.forEach(x => manda(x, o)); else todos(c.sala, o); },
  grupo(c, m) {
    const s = c.sala, g = c.grupo; if (!s) return;
    if (m.o === 'criar' && !g) { const n = { id: codigo(5), sala: s, lider: c, m: [c], andar: Math.max(1, Math.min(m.andar | 0, c.p.max + 1)), estado: 'espera', luta: null, votos: new Set() }; c.grupo = n; s.grupos.set(n.id, n); avisaGrupos(s); }
    if (m.o === 'entrar' && !g) { const n = s.grupos.get(String(m.id)); if (!n || n.estado !== 'espera') return erro(c, 'Esse grupo já subiu.'); if (n.m.length >= GRUPO) return erro(c, 'Esse grupo está cheio.'); n.m.push(c); c.grupo = n; n.andar = Math.min(n.andar, teto(n)); avisaGrupos(s); }
    if (m.o === 'sair') sairGrupo(c); if (m.o === 'andar' && g?.lider === c && g.estado === 'espera') { g.andar = Math.max(1, Math.min(m.andar | 0, teto(g))); avisaGrupos(s); } if (m.o === 'comecar' && g?.lider === c && g.estado === 'espera') comecar(g);
  },
  mundo(c) {
    const s = c.sala; if (!s || c.grupo?.luta) return; const g = mundoDe(s); if (!g) return erro(c, 'O portal ainda está fechado.'); if (g.estado !== 'luta') return erro(c, 'O Titã já foi vencido. Ele volta na próxima meia hora.');
    sairGrupo(c); g.luta.entrar({ id: c.p.id, nome: c.p.nome, n: T.numeros(c.p) }); c.grupo = g; g.m.push(c); manda(c, { t: 'luta', mundo: 1, andar: 0, foto: g.luta.foto(), eu: c.p.id }); avisaMundo(s);
  },
  voto(c) { const g = c.grupo; if (!g?.mundo && g?.estado === 'fim') { g.votos.add(c); contaVotos(g); } },
};
function entra(c, p, chave, sorte) { for (const o of conexoes) if (o !== c && o.p?.id === p.id) { manda(o, { t: 'fora', m: 'Seu personagem entrou em outro lugar.' }); sai(o); o.ws.close(); } c.p = p; p.av = { ...T.novaAv(), ...p.av }; memoria.set(p.id, p); manda(c, { t: 'oi', agora: relogio(), id: p.id, chave, p: publico(p), salas: resumoSalas(), sorte }); }
function sai(c) { if (c.sala) { sairGrupo(c); c.sala.gente.delete(c.p.id); todos(c.sala, { t: 'saiu', id: c.p.id }); c.sala = null; } if (c.p) suja(c.p); c.p = null; conexoes.delete(c); }
const criacoes = new Map(); setInterval(() => criacoes.clear(), 36e5).unref();

// ---------- web
const servidor = http.createServer((q, r) => {
  const u = decodeURIComponentSeguro(q.url.split('?')[0]); if (q.method !== 'GET' && q.method !== 'HEAD') { r.writeHead(405); return r.end(); } if (u === '/online') { r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return r.end(JSON.stringify({ coroa: 1, salas: resumoSalas() })); }
  const f = path.join(JOGO, u === '/' ? 'index.html' : u); if (!f.startsWith(JOGO + path.sep) || !TIPO[path.extname(f)]) { r.writeHead(404); return r.end('Não encontrado'); } fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end('Não encontrado'); } r.writeHead(200, { 'content-type': TIPO[path.extname(f)], 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' }); r.end(d); });
});
function decodeURIComponentSeguro(u) { try { return decodeURIComponent(u); } catch { return '/404'; } }
const wss = new WebSocketServer({ server: servidor, path: '/ws', maxPayload: 2048 });
wss.on('connection', (ws, q) => {
  const o = q.headers.origin; let host = ''; try { host = new URL(o).host; } catch { } if ((o && host !== q.headers.host) || conexoes.size >= MAX_CONEXOES) return ws.close(1013); const c = { ws, ip: String(q.headers['x-forwarded-for'] || q.socket.remoteAddress).split(',').pop().trim(), n: 0, vivo: 1 }; conexoes.add(c);
  ws.on('message', d => { if (++c.n > 120) { if (c.n > 400) ws.terminate(); return; } let m; try { m = JSON.parse(d); } catch { return; } if (m && typeof m === 'object' && Object.hasOwn(FAZ, m.t)) try { FAZ[m.t](c, m); } catch (e) { console.error('falha em', m.t, e); } });
  ws.on('pong', () => { c.vivo = 1; }); ws.on('close', () => sai(c)); ws.on('error', () => { });
});
// ---------- relógio: 30 passos por segundo na luta, 15 retratos por segundo na rede
let ant = Date.now(), n = 0; setInterval(() => {
  const agora = Date.now(), dt = Math.min(.1, (agora - ant) / 1000); ant = agora; n++;
  for (const s of SALAS) { for (const g of s.mundo ? [...s.grupos.values(), s.mundo] : [...s.grupos.values()]) try { if (g.estado === 'luta') { g.luta.passo(dt / 2); g.luta.passo(dt / 2); const ev = g.luta.ev.splice(0); g.resto.push(...ev); if (++g.tique % (g.m.length > 8 ? 3 : 2) === 0 || g.luta.fim) { const foto = g.luta.foto(), so = g.resto.filter(e => e.so), geral = JSON.stringify({ t: 'f', f: foto, ev: g.resto.filter(e => !e.so) }); g.resto = []; g.m.forEach(c => { manda(c, geral); const m = so.filter(e => e.so === c.p.id); if (m.length) manda(c, { t: 'f', f: foto, ev: m }); }); } if (g.luta.fim) g.mundo ? acabouMundo(g) : acabou(g); } else if (g.estado === 'fim') { g.prazo -= dt; if (g.prazo <= 0) for (const c of [...g.m]) if (!g.votos.has(c)) { manda(c, { t: 'volta' }); sairGrupo(c); } } } catch (e) { console.error('falha na luta', e); if (g.mundo) g.estado = 'erro'; for (const c of [...g.m]) { manda(c, { t: 'volta' }); sairGrupo(c); } }
    if (n % 3 === 0) { const l = []; for (const c of s.gente.values()) if (c.andou && !c.grupo?.luta) { c.andou = 0; l.push([c.p.id, +c.x.toFixed(2), +c.z.toFixed(2), +c.fx.toFixed(2), +c.fz.toFixed(2), c.q]); } if (l.length) todos(s, { t: 'pos', l }); } }
}, 33);
setInterval(() => { for (const c of conexoes) c.n = 0; }, 1000); setInterval(() => { for (const c of conexoes) { if (!c.vivo) { c.ws.terminate(); continue; } c.vivo = 0; c.ws.ping(); } }, 20000); setInterval(gravar, 5000);
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { for (const c of conexoes) if (c.p) suja(c.p); gravar(); process.exit(0); });
servidor.listen(PORTA, () => console.log(`Coroa Partida em http://localhost:${PORTA}, personagens em ${DADOS}`));
