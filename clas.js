// CLÃS no servidor: um arquivo por clã em DADOS/clas. { id, cod: código de entrada, nome, sig, d: desenho, c: cor, sem: semana, pts, mx: maior número de membros na semana,
//   br: semana em que o escudo brilha, m: { personagem: { c: 2 líder | 1 ajudante | 0, e: entrada, s: pontos na semana, d: dia, h: pontos hoje, k: monstros hoje, ag: moedas para pegar } }, rec: recados }
// Os recados são frases prontas: não há conversa livre entre jogadores.
const fs = require('fs'), path = require('path'), K = require('./jogo/cla.js');
module.exports = ({ dados, semana, dia, codigo, carrega, suja, ficha, fora, online, manda, recado, visual, feio, liso, erro, mudou, vizinhos }) => {
  const P = path.join(dados, 'clas'), clas = new Map(), deQuem = new Map(), sujos = new Set(), convites = new Map(), negou = new Set(), arq = id => path.join(P, id + '.json'); fs.mkdirSync(P, { recursive: true });
  for (const f of fs.readdirSync(P)) if (f.endsWith('.json')) try { const C = JSON.parse(fs.readFileSync(path.join(P, f), 'utf8')); if (!C.id || !C.m) continue; for (const i in C.m) if (deQuem.has(i) || !ficha(i)) delete C.m[i]; else deQuem.set(i, C); if (Object.keys(C.m).length) clas.set(C.id, C); } catch (e) { console.error('não li o clã', f, e.message); }
  const grava = () => { for (const id of sujos) try { const C = clas.get(id); if (C) { fs.writeFileSync(arq(id) + '.tmp', JSON.stringify(C)); fs.renameSync(arq(id) + '.tmp', arq(id)); } else fs.rmSync(arq(id), { force: true }); sujos.delete(id); } catch (e) { console.error('não gravei o clã', id, e.message); } };
  const gente = C => Object.keys(C.m), conta = C => gente(C).length, novo = c => ({ c, e: Date.now(), s: 0, d: 0, h: 0, k: 0, ag: 0 }), secreto = C => gente(C).every(fora), aba = C => [C.id, C.nome, C.sig, C.d, C.c, conta(C), C.pts, C.br === semana() ? 1 : 0];
  const ordem = () => [...clas.values()].filter(C => !secreto(C)).sort((a, b) => b.pts - a.pts || a.criado - b.criado);
  const placa = id => { const C = deQuem.get(id); return C ? [C.sig, C.d, C.c, C.br === semana() ? 1 : 0] : undefined; };
  function meu(id) {
    vira(); const C = deQuem.get(id), ag = Date.now(), conv = [...(convites.get(id) || new Map())].filter(([i, q]) => q.ate > ag && clas.has(i)).map(([i, q]) => [...aba(clas.get(i)), q.quem]); if (!C) return { t: 'cla', conv }; const l = ordem(), i = l.indexOf(C), r = C.m[id];
    return { t: 'cla', conv: [], eu: { id: C.id, nome: C.nome, sig: C.sig, d: C.d, c: C.c, br: C.br === semana() ? 1 : 0, sem: semana(), pts: C.pts, meta: K.meta(C.mx), pos: i + 1, cargo: r.c, ag: r.ag, cod: r.c ? C.cod : undefined, rec: C.rec.map(([n, f, t]) => [n, f, Math.round((ag - t) / 6e4)]), m: gente(C).map(p => { const f = ficha(p); return [p, f.nome, f.cls, f.el, f.ap || null, C.m[p].c, C.m[p].s, online(p)?.sala?.nome || 0, f.nivel]; }).sort((a, b) => b[6] - a[6] || b[5] - a[5]) } };
  }
  const mostra = id => { const c = online(id); if (c) manda(c, meu(id)); }, todosDe = C => gente(C).forEach(mostra), fala = (C, m, menos) => gente(C).forEach(i => { if (i !== menos && online(i)) recado(online(i), m); });
  const paga = (id, r) => { if (!(r?.ag > 0)) return 0; const p = carrega(id), n = r.ag; if (!p) return 0; r.ag = 0; p.moedas = Math.round((p.moedas + n) * 100) / 100; suja(p); return n; };
  // a semana virou: os três primeiros ganham moedas, os escudos deles brilham e tudo volta a zero
  function vira() {
    const n = semana(), velhos = [...clas.values()].filter(C => C.sem < n); if (!velhos.length) return; const topo = velhos.filter(C => !secreto(C) && conta(C) > 1 && C.pts >= 300).sort((a, b) => b.pts - a.pts || a.criado - b.criado).slice(0, 3);
    topo.forEach((C, i) => { C.br = n; for (const id in C.m) if (C.m[id].s >= K.MINIMO) C.m[id].ag += K.TOPO[i]; fala(C, `${C.nome} ficou em ${['primeiro', 'segundo', 'terceiro'][i]} entre os clãs! Pegue suas moedas no troféu`); });
    for (const C of velhos) { const brilhava = C.br === C.sem; Object.assign(C, { sem: n, pts: 0, mx: conta(C), bateu: 0 }); for (const id in C.m) C.m[id].s = 0; sujos.add(C.id); if (brilhava || C.br === n) gente(C).forEach(visual); }
  }
  // k: o que aconteceu; n: quantas vezes. Cada pessoa soma no máximo 200 pontos por dia, 60 deles com monstros
  function soma(id, k, n = 1) {
    const C = deQuem.get(id); if (!C || !K.PONTOS[k] || !(n > 0)) return; vira(); const r = C.m[id], h = dia(); if (r.d !== h) Object.assign(r, { d: h, h: 0, k: 0 }); let v = K.PONTOS[k] * n; if (k === 'mata') { v = Math.min(v, K.TETO_MATA - r.k); r.k += v; } v = Math.min(v, K.TETO - r.h); if (v <= 0) return; r.h += v; r.s += v; C.pts += v; sujos.add(C.id);
    if (C.pts < K.meta(C.mx)) return; if (!C.bateu) { C.bateu = 1; if (conta(C) > 1) fala(C, `${C.nome} bateu a meta da semana! Pegue suas moedas no troféu`); }
    // um prêmio de meta por pessoa a cada semana, mesmo trocando de clã
    if (conta(C) > 1) for (const i in C.m) { const q = C.m[i]; if (q.s < K.MINIMO || q.pg === C.sem) continue; q.pg = C.sem; const p = carrega(i); if (!p || p.claSem === C.sem) continue; p.claSem = C.sem; suja(p); q.ag += K.PREMIO; mostra(i); }
  }
  function entra(C, id, c = 0) { deQuem.set(id, C); C.m[id] = novo(c); C.mx = Math.max(C.mx, conta(C)); convites.delete(id); sujos.add(C.id); visual(id); todosDe(C); }
  function tira(C, id) {
    const r = C.m[id], n = paga(id, r); delete C.m[id]; deQuem.delete(id); sujos.add(C.id); if (!conta(C)) clas.delete(C.id); else if (r.c === 2) { const i = gente(C).sort((a, b) => C.m[b].c - C.m[a].c || C.m[a].e - C.m[b].e)[0]; C.m[i].c = 2; fala(C, `${ficha(i).nome} agora lidera ${C.nome}`); }
    grava(); visual(id); if (clas.has(C.id)) todosDe(C); const c = online(id); if (c && n) mudou(c); mostra(id);
  }
  const FAZ = {
    ver(c) { manda(c, meu(c.p.id)); },
    lista(c) { vira(); const l = ordem(), C = deQuem.get(c.p.id), i = l.indexOf(C); manda(c, { t: 'clas', l: l.slice(0, 50).map(aba), n: l.length, eu: i + 1, id: C?.id, alvo: i > 0 ? [l[i - 1].nome, l[i - 1].pts - C.pts + 1] : 0 }); },
    criar(c, m) {
      const p = c.p, nome = K.nome(m.nome), sig = K.sigla(m.sig), d = m.d | 0, cor = m.c | 0; if (deQuem.has(p.id)) return erro(c, 'Você já está em um clã.'); if (nome.length < 3 || feio(nome)) return erro(c, 'O nome do clã precisa de 3 a 16 letras, sem palavrões.'); if (sig.length < 2 || feio(sig) || /^(CU|CUS|PUT[AO]?|FDP|PQP|VSF|VTN?C|KRL|PAU|SS|PCC|CV|KKK|TNC|XXX|SEX)$/.test(sig)) return erro(c, 'Escolha outra sigla, de 2 a 4 letras.');
      if (!K.DESENHOS[d] || !K.CORES[cor] || d < 0 || cor < 0) return; for (const C of clas.values()) { if (liso(C.nome) === liso(nome)) return erro(c, 'Já existe um clã com esse nome.'); if (C.sig === sig) return erro(c, 'Já existe um clã com essa sigla.'); } if (p.moedas < K.PRECO) return erro(c, `Criar um clã custa ${K.PRECO} moedas.`);
      p.moedas = Math.round((p.moedas - K.PRECO) * 100) / 100; suja(p); let id; do id = codigo(8); while (clas.has(id)); const C = { id, cod: codigo(6), nome, sig, d, c: cor, criado: Date.now(), sem: semana(), pts: 0, mx: 1, br: 0, m: {}, rec: [] }; clas.set(id, C); entra(C, p.id, 2); grava(); mudou(c); recado(c, `${nome} nasceu! Chame seus amigos`);
    },
    entrar(c, m) { const p = c.p; if (deQuem.has(p.id)) return; if (c.tCla > Date.now()) return erro(c, 'Espere um pouco para tentar de novo.'); c.tCla = Date.now() + 1500; const q = String(m.cod || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), C = q.length === 6 && [...clas.values()].find(C => C.cod === q); if (!C) return erro(c, 'Não achei esse clã. Confira o código.'); FAZ.junta(c, C); },
    junta(c, C) { if (conta(C) >= K.MAX) return erro(c, 'Esse clã está cheio.'); entra(C, c.p.id); grava(); fala(C, `${c.p.nome} entrou no clã ${C.nome}`); },
    aceita(c, m) { const id = c.p.id, q = convites.get(id)?.get(String(m.id)), C = clas.get(String(m.id)); if (deQuem.has(id)) return; if (!C || !q || q.ate < Date.now()) { erro(c, 'Esse convite não vale mais.'); return mostra(id); } FAZ.junta(c, C); },
    nega(c, m) { const id = c.p.id; if (convites.get(id)?.delete(String(m.id))) negou.add(id + m.id); mostra(id); },
    sair(c) { const C = deQuem.get(c.p.id); if (C) tira(C, c.p.id); },
    // daqui para baixo, só líder e ajudantes
    convida(c, m) {
      const C = deQuem.get(c.p.id), o = vizinhos(c).find(o => o.p.id === m.id); if (!C || !C.m[c.p.id].c) return; if (!o) return erro(c, 'Esse jogador saiu.'); if (deQuem.has(o.p.id)) return erro(c, `${o.p.nome} já tem clã.`); if (conta(C) >= K.MAX) return erro(c, 'Seu clã está cheio.'); if (negou.has(o.p.id + C.id)) return erro(c, `${o.p.nome} não quer entrar agora.`);
      const l = convites.get(o.p.id) || new Map(), t = Date.now(); if (l.get(C.id)?.ate > t) return erro(c, `${o.p.nome} já recebeu o convite.`); if (l.size >= 5) l.delete([...l.keys()][0]); l.set(C.id, { quem: c.p.nome, ate: t + 864e5 }); convites.set(o.p.id, l); recado(o, `${c.p.nome} chamou você para o clã ${C.nome}. Toque no troféu para responder`); mostra(o.p.id); recado(c, `Convite enviado para ${o.p.nome}`);
    },
    tira(c, m) { const C = deQuem.get(c.p.id), eu = C?.m[c.p.id], id = String(m.id), r = C && Object.hasOwn(C.m, id) && C.m[id]; if (!r || eu.c <= r.c || id === c.p.id) return; const o = online(id); C.cod = codigo(6); tira(C, id); if (o) recado(o, `Você saiu do clã ${C.nome}`); }, // o código muda, para a pessoa não voltar com o antigo
    cargo(c, m) { const C = deQuem.get(c.p.id), id = String(m.id), r = C && Object.hasOwn(C.m, id) && C.m[id]; if (!r || C.m[c.p.id].c !== 2 || id === c.p.id || ![0, 1, 2].includes(m.n)) return; r.c = m.n; if (m.n === 2) C.m[c.p.id].c = 1; sujos.add(C.id); grava(); fala(C, `${ficha(id).nome} agora é ${['membro', 'ajudante', 'líder'][m.n]} de ${C.nome}`); todosDe(C); },
    recado(c, m) { const C = deQuem.get(c.p.id), n = m.n | 0; if (!C || !K.RECADOS[n]) return; const t = Date.now(); if (c.tRec > t) return erro(c, 'Espere um pouco para mandar outro recado.'); c.tRec = t + 15000; C.rec.unshift([c.p.nome, n, t]); C.rec.length = Math.min(C.rec.length, 12); sujos.add(C.id); fala(C, `[${C.sig}] ${c.p.nome}: ${K.RECADOS[n]}`, c.p.id); todosDe(C); },
    pega(c) { const C = deQuem.get(c.p.id), n = C && paga(c.p.id, C.m[c.p.id]); if (!n) return; sujos.add(C.id); grava(); mudou(c); manda(c, { t: 'clapago', n }); mostra(c.p.id); },
  };
  vira();
  return { placa, soma, vira, grava, meu, faz(c, m) { if (c.p && Object.hasOwn(FAZ, m.o) && m.o !== 'junta') { vira(); FAZ[m.o](c, m); } } };
};
