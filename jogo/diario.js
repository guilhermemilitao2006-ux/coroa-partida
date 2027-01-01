// DIÁRIO: mural de missões do dia, caçadas a monstros raros e pesca. As contas e os prêmios ficam em regras.js, porque o servidor também usa.
let desvioDia = 0; // diferença entre o relógio do servidor e o deste aparelho (só no online)
const hoje = () => TORRE.diaDe(Date.now() + (rede ? desvioDia : 0)), diaNovo = d => ({ d, q: [0, 0, 0], c: [0, 0], ok: [0, 0, 0, 0], t: [0, 0, 0, 0], e: [0, 0, 0, 0, 0, 0, 0, 0, 0] });
function doDia() { const d = hoje(); if (S.dia?.d !== d) { S.dia = diaNovo(d); for (const e of [...inimigos]) if (e.caca) { sumir(e.g); inimigos.splice(inimigos.indexOf(e), 1); } } return S.dia; }

// ---------- desenhos
Object.assign(ICONES, {
  mural: [['bbbbbbbb', 'bwwbyyyb', 'bwwbyyyb', 'bbbbbbbb', 'byybwwwb', 'bbbbwwwb', '.b....b.', '.b....b.'], { b: '#8a5a2b', w: '#fff6e0', y: '#ffd98a' }],
  caveira: [['.wwwwww.', 'wwwwwwww', 'wrrwwrrw', 'wrrwwrrw', 'wwwkkwww', '.wwwwww.', '.wkwkww.', '.wkwkww.'], { w: '#fff6e0', r: '#e8415a', k: '#4a4458' }],
  peixe: [['....ppp...', 'p..#####..', 'pp#####k#.', '.p########', 'pp#oooo##.', 'p..ooooo..', '....pp....'], { '#': '#8fb0c8', o: '#e8f2f8', p: '#5f82a0', k: '#1d1626', w: '#fff' }],
});
for (const [k, p] of [['lambari', {}], ['tilapia', { '#': '#8f8aa8', p: '#6a6488' }], ['tucunare', { '#': '#d8b43a', o: '#fff0a8', p: '#c8502a' }], ['enguia', { '#': '#3f6fd8', o: '#ffe14a', p: '#26345e' }], ['carpa', { '#': '#f0843a', o: '#fff3df', p: '#d8502a' }], ['lua', { '#': '#b8a4ff', o: '#ffffff', p: '#7a5fd8' }]]) recolorir('px-' + k, 'peixe', p);
for (const [k, p] of [['gelatina', { r: '#4fb3f6', o: '#c9f1ff' }], ['capitao', { r: '#e8502a', o: '#ffd08a' }], ['osso', { '#': '#efe9d6', r: '#7fbf4a' }], ['teia', { '#': '#c5cfdf', r: '#8a78e8' }], ['nevasca', { '#': '#8fb8ff', r: '#e8fbff' }], ['capataz', { '#': '#8d95a6', r: '#7fe8ff' }]]) recolorir('an-' + k, 'anel', p);
for (const [k, nome, txt] of [['gelatina', 'Anel gelatinoso', 'Recupera 1,6 de vida por segundo e anda 5% mais rápido'], ['capitao', 'Anel do capitão', 'Dano +14%'], ['osso', 'Anel de osso', 'Crítico +10%'], ['teia', 'Anel de teia', 'Recebe 12% menos dano'], ['nevasca', 'Anel da nevasca', 'Ataca 12% mais rápido'], ['capataz', 'Anel do capataz', 'Poder elemental +25%']])
  ITENS[k] = { tipo: 'anel', nome, custo: 1, caca: 1, txt: txt + '. Só em caçadas', ico: 'an-' + k, b: TORRE.LOJA[k].b };
const NOME_PX = { lambari: 'Lambari', tilapia: 'Tilápia', tucunare: 'Tucunaré', enguia: 'Enguia-trovão', carpa: 'Carpa dourada', lua: 'Peixe-lua' }, EFEITO_PX = { lambari: 'Recupera 1,5 de vida por segundo', tilapia: 'Recebe 10% menos dano', tucunare: 'Dano +12%', enguia: 'Ataca 12% mais rápido', carpa: 'Moedas +50%', lua: 'Dano +15%, poder +20% e crítico +10%' };

// ---------- mural
let abaMural = 'mis';
const TX_MISSAO = { mata: n => `Vença ${n} monstros`, gosma: n => `Vença ${n} gosmas`, goblin: n => `Vença ${n} goblins da brasa`, esqueleto: n => `Vença ${n} esqueletos musgosos`, poder: n => `Use seu poder elemental ${n} vezes`, moedas: n => `Pegue ${n} moedas do chão`, critico: n => `Acerte ${n} golpes críticos`, pesca: n => `Pesque ${n} peixes`, torre: () => 'Vença um andar da Torre dos Ecos', caca: () => 'Complete uma caçada' };
const ICO_MISSAO = { mata: 'espada', gosma: 'agua', goblin: 'fogo', esqueleto: 'caveira', poder: 'estrela', moedas: 'moeda', critico: 'alvo', pesca: 'px-lambari', torre: 'coroa', caca: 'caveira' };
function conta(k, n = 1) { // soma no mural o que acabou de acontecer
  contaPasse(k, n); if (k === 'mata' && rede) rede.mata(n); if (!S.falou) return; const D = doDia(); TORRE.missoesDia(D.d).forEach((m, i) => { if (m.k !== k || D.q[i] >= m.n) return; D.q[i] = Math.min(m.n, D.q[i] + n); if (D.q[i] >= m.n) { aviso('Missão pronta! Pegue o prêmio no mural da vila'); som('nivel'); salvar(); } });
}
const pronta = (D, i) => i < 3 ? D.q[i] >= TORRE.missoesDia(D.d)[i].n : D.ok[0] && D.ok[1] && D.ok[2];
function pegarMissao(i) {
  const D = doDia(); if (![0, 1, 2, 3].includes(i) || !pronta(D, i) || D.ok[i]) return; if (rede) { rede.guarda(); return rede.envia({ t: 'mural', i }); }
  const R = TORRE.premioMissao(i, S.nivel); D.ok[i] = 1; S.moedas += R.m; if (R.f) S.furias = Math.min(5, S.furias + R.f); festaMissao(i, R); ganharXp(R.x); salvar(); abrirMural();
}
function festaMissao(i, R) { contaPasse('mural'); som('moeda'); aviso(`Prêmio: ${R.m} moedas e ${R.x} de experiência${R.f ? ' e um elixir da fúria' : ''}`); hudA = ''; }
function falta() { const s = Math.max(0, TORRE.fimDoDia(hoje()) - Date.now() - (rede ? desvioDia : 0)) / 1000, h = Math.floor(s / 3600); return h ? `${h} h` : `${Math.ceil(s / 60)} min`; }
function abrirMural() {
  if (!S.falou) return falar('Mural da vila', ['O mural está cheio de pedidos. Fale primeiro com a Anciã Mirta, na praça.']); const D = doDia(); D.v = 1;
  const B = TORRE.premioMissao(3, S.nivel), paga = R => `<p class="paga">${img('moeda')} ${R.m}<i>${img('estrela')} ${R.x} XP</i>${R.f ? `<i>${img('furia')} 1</i>` : ''}</p>`, fim = (i, p) => D.ok[i] ? `<p class="feito">${img('feito')} Feita</p>` : p ? `<button class="ok" data-m="${i}">Pegar prêmio</button>` : '';
  const mis = () => `<div class="cartoes tres">${TORRE.missoesDia(D.d).map((m, i) => { const q = Math.min(m.n, Math.floor(D.q[i])), p = pronta(D, i); return `<div class="cartao${D.ok[i] ? ' foi' : p ? ' ja' : ''}">${img(ICO_MISSAO[m.k], 'g')}<b>${TX_MISSAO[m.k](m.n)}</b>${paga(TORRE.premioMissao(i, S.nivel))}${fim(i, p) || `<div class="barra"><i style="width:${q / m.n * 100}%"></i><span>${q} de ${m.n}</span></div>`}</div>`; }).join('')}</div><div class="cartao faixa${D.ok[3] ? ' foi' : pronta(D, 3) ? ' ja' : ''}">${img('furia', 'g')}<b>Bônus: faça as três</b>${paga(B)}${fim(3, pronta(D, 3)) || `<p class="feito">${D.ok.slice(0, 3).filter(Boolean).length} de 3</p>`}</div>`;
  const cac = () => `<div class="cartoes dois">${TORRE.cacasDia(D.d).map((k, i) => { const C = CACAS[k], tem = S.itens.includes(C.anel), abre = i ? S.chefe : veterano(); return `<div class="cartao${D.c[i] === 2 ? ' foi' : D.c[i] ? ' ja' : ''}">${img('caveira', 'g')}<b>${C.nome}</b><small>${C.onde}</small><p class="paga">${img('moeda')} ${tem ? 120 : 60}${tem ? '' : `<i>${img(ITENS[C.anel].ico)} ${ITENS[C.anel].nome}</i>`}</p>${D.c[i] === 2 ? `<p class="feito">${img('feito')} Vencida</p>` : D.c[i] ? '<p class="feito">Marcada no mapa</p>' : `<button class="ok" data-c="${i}" ${abre ? '' : 'disabled'}>${abre ? 'Aceitar' : i ? 'Vença a Árvore' : 'Nível 3'}</button>`}</div>`; }).join('')}</div>`;
  painel('mural', `${topoTela('Mural', `Novos em ${falta()}`, abasTela('Partes do mural', [['mis', 'Missões'], ['cac', 'Caçadas']], abaMural))}${abaMural === 'cac' ? cac() : mis()}`);
}
$('#painel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || performance.now() - painelT < 250) return;
  if (b.dataset.aba && $('#painel').dataset.t === 'mural') { abaMural = b.dataset.aba; return abrirMural(); }
  if (b.dataset.m && $('#painel').dataset.t === 'mural') pegarMissao(+b.dataset.m); if (b.dataset.c) { const D = doDia(), i = +b.dataset.c; if (D.c[i]) return; D.c[i] = 1; salvar(); abrirMural(); aviso(`${CACAS[TORRE.cacasDia(D.d)[i]].nome} apareceu no mapa`); }
  if (b.dataset.come) comer(b.dataset.come); if (b.dataset.vende) venderPeixe(b.dataset.vende);
});

// ---------- caçadas: versão gigante de um monstro, com um golpe especial
const CACAS = {
  gosma: { nome: 'Rei Gosma', tipo: 'gosma', x: 24, z: 47, onde: 'Na entrada da floresta', anel: 'gelatina', golpe: 'pancada', vida: 1900, esc: 1.9 },
  goblin: { nome: 'Capitão Brasa', tipo: 'goblin', x: 34, z: 24, onde: 'No lago da floresta', anel: 'capitao', golpe: 'leque', vida: 2100, esc: 1.55 },
  esqueleto: { nome: 'Ossos Antigos', tipo: 'esqueleto', x: 25, z: 30, onde: 'No meio da floresta', anel: 'osso', golpe: 'roda', vida: 2250, esc: 1.55 },
  aranha: { nome: 'Rainha das Teias', tipo: 'aranha', x: 37, z: MY + 41, onde: 'No leste das minas', anel: 'teia', golpe: 'roda', vida: 3400, esc: 1.7 },
  morcego: { nome: 'Asa da Nevasca', tipo: 'morcego', x: 36, z: MY + 60, onde: 'No lago de gelo das minas', anel: 'nevasca', golpe: 'leque', vida: 3200, esc: 1.9 },
  mineiro: { nome: 'Capataz Gelado', tipo: 'mineiro', x: 24, z: MY + 50, onde: 'No salão dos trilhos', anel: 'capataz', golpe: 'pancada', vida: 3800, esc: 1.55 },
};
function nascerCaca(i, k) {
  const C = CACAS[k], e = nascer(C.tipo, C.x, C.z), n = (i ? 1.5 : 1.15 - Math.max(0, 5 - S.nivel) * .15) * desafio(C.z).vida, r = new THREE.Mesh(new THREE.RingGeometry(.5, .62, 20), new THREE.MeshBasicMaterial({ color: 0xff4fa0, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false })); r.rotation.x = -PI / 2; r.position.y = .06; e.g.add(r); e.g.scale.setScalar(C.esc);
  Object.assign(e, { caca: C, vez: i, hp: C.vida * n, max: C.vida * n, dano: e.dano * 1.2, r: .75, tg: 2.5, T: { ...e.T, nome: C.nome, xp: 0, moedas: 0 } }); return e;
}
function golpeCaca(e) {
  const D = e.dano, a = Math.atan2(P.x - e.x, P.z - e.z), c = e.T.tiro || { cor: e.tipo === 'goblin' ? '#ff7a3a' : '#a8dcff', cor2: '#fff' }, joga = q => tiro(e.x + Math.sin(q) * .8, e.z + Math.cos(q) * .8, Math.sin(q), Math.cos(q), 4.8, { dono: 'e', dano: D * .7, cor: c.cor, cor2: '#fff', r: .2, vida: 2, tam: .3 });
  if (e.caca.golpe === 'pancada') for (let i = 0; i < 3; i++) depois(i * .45, () => { if (e.hp <= 0) return; const x = P.x, z = P.z; anel(x, z, 1.6, '#ff3b3b', .85, { cheio: 1, op: .45, pisca: 1, fim: () => { if (e.hp <= 0) return; som('quebra'); tremor = Math.max(tremor, .2); part(x, .3, z, e.tipo === 'gosma' ? ['#4fb3f6', '#c9f1ff'] : ['#a8dcff', '#fff'], 20, { vel: 5 }); if (dist(P, { x, z }) < 1.7) ferirP(D * 1.1, { x, z }); } }); });
  else { anel(e.x, e.z, 1.6, '#ff3b3b', .7, { op: .7, pisca: 1, seg: e, fim: () => { if (e.hp <= 0) return; som('magia'); if (e.caca.golpe === 'leque') for (let i = -2; i <= 2; i++) joga(a + i * .24); else for (let i = 0; i < 12; i++) joga(i * PI / 6); } }); }
}
function venceCaca(e) {
  const D = doDia(), C = e.caca, i = e.vez; part(e.x, 1, e.z, ['#ffe27a', '#fff', '#ff4fa0'], 60, { vel: 8, vy: 6 }); tremor = Math.max(tremor, .4); som('nivel'); if (D.c[i] !== 1) return;
  if (rede) { rede.guarda(); D.c[i] = 2; rede.envia({ t: 'caca', i }); conta('caca'); return; }
  D.c[i] = 2; const R = TORRE.premioCaca(S.nivel, S.itens.includes(C.anel)); S.moedas += R.m; if (!S.itens.includes(C.anel)) { S.itens.push(C.anel); if (!S.eq.anel) S.eq.anel = C.anel; } ganharXp(R.x); festaCaca(C.anel, R); conta('caca'); salvar();
}
function festaCaca(anel, R) { hudA = ''; aviso(R.novo ? `Caçada vencida! Você ganhou ${ITENS[anel].nome} e ${R.m} moedas` : `Caçada vencida! Você ganhou ${R.m} moedas`); }
function morreu(e) { if (e.caca) venceCaca(e); if (e.grande) (e.guarda ? venceGuarda : venceReiP)(e); if (e.foge) venceLadrao(e); conta('mata'); if (['gosma', 'goblin', 'esqueleto'].includes(e.tipo)) conta(e.tipo); }
function passoDiario(dt) {
  if (P.comida && modo === 'jogo' && !torre && (P.comida.t -= dt) <= 0) { P.comida = null; aviso('O efeito da refeição acabou'); } if (modo === 'pesca') passoPesca(dt); if (modo !== 'jogo' || torre) return;
  const D = doDia(); D.c.forEach((c, i) => { if (c === 1 && !inimigos.some(e => e.caca && e.vez === i)) nascerCaca(i, TORRE.cacasDia(D.d)[i]); });
  for (const e of inimigos) if (e.caca) { if (e.est !== 'calmo') e.calma = 0; if (e.est === 'calmo') { e.calma = (e.calma || 0) + dt; if (e.calma > 4 && e.hp < e.max) e.hp = Math.min(e.max, e.hp + e.max * .08 * dt); continue; } e.mostra = 1; if (e.atordoa <= 0 && dist(e, P) < 9 && (e.tg -= dt) <= 0) { e.tg = 3.6; golpeCaca(e); } }
}

// ---------- pesca
let pesca = null;
const caixaP = document.createElement('div'); caixaP.id = 'pesca'; caixaP.hidden = true; document.body.append(caixaP);
const LUGARES = { vila: { x: 12, z: 65.5, bx: 12, bz: 65.5, alc: 2.6 }, mar: { x: 36.5, z: RY + 53, bx: 36.5, bz: RY + 54.8, alc: 1.5 }, farol: { x: 9, z: RY + 28.4, bx: 9, bz: RY + 30.6, alc: 1.6 }, espelho: { x: 70, z: 34, bx: 70, bz: 32.4, alc: 1.6 }, rio: { x: 22, z: 57.4, bx: 22, bz: 56.4, alc: 1.3 }, lago: { x: 35.4, z: 25, bx: 36.6, bz: 25, alc: 1.6 }, ilha: { x: 24, z: 132.6, bx: 24, bz: 134.4, alc: 1.6 } };
function pescar(l) {
  const L = LUGARES[l], d = dist(P, { x: L.bx, z: L.bz }) || 1; P.fx = (L.bx - P.x) / d; P.fz = (L.bz - P.z) / d; P.anda = 0; pararPesca(); modo = 'pesca';
  const b = new THREE.Group(), m = (c, y) => { const q = new THREE.Mesh(new THREE.BoxGeometry(.2, .16, .2), new THREE.MeshBasicMaterial({ color: c })); q.position.y = y; b.add(q); }; m(0xe8415a, .2); m(0xffffff, .06); b.position.set(L.bx, .05, L.bz); cena.add(b); pesca = { l, b, bx: L.bx, bz: L.bz }; lancar();
}
function telaPesca(h, t, bt, extra = '') { caixaP.hidden = false; caixaP.innerHTML = `<b>${h}</b><p>${t}</p>${extra}<div class="dois"><button class="b2" data-p="sair">Parar</button><button class="b1" data-p="puxa">${bt}</button></div>`; }
function lancar() { Object.assign(pesca, { e: 'espera', t: rnd(3.8, 1.5), pos: 0, vai: 1, n: 0 }); part(pesca.bx, .2, pesca.bz, ['#c4ecff', '#fff'], 10, { vy: 3 }); som('some'); telaPesca('Pescando...', 'Espere o peixe morder e toque em Puxar.', 'Puxar'); }
function puxar() {
  const p = pesca; if (!p) return; if (p.e === 'fim') return lancar(); if (p.e === 'espera') { p.e = 'fim'; som('clique'); return telaPesca('Cedo demais', 'A linha voltou vazia. Espere o peixe morder.', 'Tentar de novo'); }
  if (p.e === 'mordeu') { p.k = TORRE.sortearPeixe(p.l); const r = TORRE.PEIXES[p.k].r; Object.assign(p, { e: 'puxa', r, larg: [.36, .28, .2][r], vel: [.85, 1.1, 1.4][r], quer: r + 1, n: 0, alvo: rnd(.62, .1), pos: 0, vai: 1 }); som('golpe'); return barraPesca(); }
  if (p.e === 'puxa') { if (p.pos < p.alvo || p.pos > p.alvo + p.larg) { p.e = 'fim'; som('dano'); return telaPesca('Escapou!', 'Toque quando o marcador estiver na parte verde.', 'Tentar de novo'); } som('acerto'); part(p.bx, .3, p.bz, ['#c4ecff', '#fff'], 14, { vy: 4 }); if (++p.n < p.quer) { p.alvo = rnd(1 - p.larg, 0); return barraPesca(); } pegouPeixe(p.k); }
}
function barraPesca() { const p = pesca; telaPesca(['Puxe a linha!', 'Este é forte!', 'É um dos raros!'][p.r], `Toque na parte verde. ${p.quer > 1 ? `Acertos: ${p.n} de ${p.quer}` : ''}`, 'Puxar', `<div class="linha"><i style="left:${p.alvo * 100}%;width:${p.larg * 100}%"></i><u></u></div>`); }
function pegouPeixe(k) {
  const novo = !feito('px-' + k); S.peixes[k] = Math.min(30, (S.peixes[k] || 0) + 1); if (novo) S.feitos.push('px-' + k); pesca.e = 'fim'; som('nivel'); conta('pesca'); let ex = ''; const n = TORRE.PX.filter(q => feito('px-' + q)).length;
  if (n === TORRE.PX.length && !feito('album')) { S.feitos.push('album'); S.pts += TORRE.PTS_FEITO.album; ex = ` Álbum completo: você ganhou ${TORRE.PTS_FEITO.album} pontos de atributo!`; hudA = ''; } salvar();
  telaPesca(`${img('px-' + k, 'g')} ${NOME_PX[k]}`, `${novo ? `Peixe novo no álbum: ${n} de ${TORRE.PX.length}.` : `Você tem ${S.peixes[k]}.`}${ex || ' Leve para a Nina cozinhar ou comprar.'}`, 'Pescar de novo');
}
function passoPesca(dt) {
  const p = pesca; if (!p) { modo = 'jogo'; return; } p.b.position.y = .05 + Math.sin(tempo * 3) * .04 - (p.e === 'mordeu' ? .16 : 0);
  if (p.e === 'espera' && (p.t -= dt) <= 0) { p.e = 'mordeu'; p.t = 1.3; som('bloqueio'); part(p.bx, .2, p.bz, ['#fff', '#8fd3ff'], 22, { vy: 5, vel: 2 }); flutua(p.bx, 1.2, p.bz, '!', '#ffe14a', 34); telaPesca('Mordeu!', 'Puxe agora!', 'Puxar'); caixaP.classList.add('ja'); }
  else if (p.e === 'mordeu' && (p.t -= dt) <= 0) { p.e = 'fim'; telaPesca('Escapou!', 'O peixe comeu a isca e foi embora.', 'Tentar de novo'); } if (p.e !== 'mordeu') caixaP.classList.remove('ja');
  if (p.e === 'puxa') { p.pos += p.vai * p.vel * dt; if (p.pos > 1) { p.pos = 1; p.vai = -1; } if (p.pos < 0) { p.pos = 0; p.vai = 1; } const u = caixaP.querySelector('u'); if (u) u.style.left = p.pos * 100 + '%'; }
}
function pararPesca() { caixaP.hidden = true; if (!pesca) return; sumir(pesca.b); pesca = null; if (modo === 'pesca') { modo = 'jogo'; engole = .25; } }
caixaP.addEventListener('pointerdown', e => { e.preventDefault(); ligarSom(); const b = e.target.closest('button'); if (b?.dataset.p === 'sair') return pararPesca(); puxar(); });
caixaP.addEventListener('click', e => { if (e.detail === 0) { const b = e.target.closest('button'); b?.dataset.p === 'sair' ? pararPesca() : puxar(); } });
fx.addEventListener('pointerdown', () => { if (modo === 'pesca') puxar(); });
addEventListener('keydown', e => { if (modo !== 'pesca' || e.repeat) return; if (e.code === 'Escape') { e.preventDefault(); pararPesca(); } else if (/^(Space|KeyE|Enter)$/.test(e.code)) { e.preventDefault(); puxar(); } });

// ---------- Nina: cozinha e compra peixes
function abrirNina() {
  const ks = TORRE.PX, n = ks.filter(k => feito('px-' + k)).length;
  painel('nina', `<h2>Fogueira da Nina</h2><p>Álbum: ${n} de ${ks.length} peixes. ${feito('album') ? 'Completo!' : `Complete e ganhe ${TORRE.PTS_FEITO.album} pontos de atributo.`}</p><div class="itens peixes">${ks.map(k => { const q = S.peixes[k] || 0, v = feito('px-' + k); return `<div class="${P.comida?.k === k ? 'mudou' : ''}">${v ? img('px-' + k, 'g') : '<i class="nada">?</i>'}<span><b>${v ? NOME_PX[k] : 'Ainda não pescado'}</b><small>${v ? EFEITO_PX[k] : 'Procure na vila, na floresta e na costa'}</small>${v ? `<em>Você tem ${q}</em>` : ''}</span>${v ? `<p class="par"><button data-come="${k}" ${q ? '' : 'disabled'}>Comer</button><button class="em" data-vende="${k}" ${q ? '' : 'disabled'}>Vender ${img('moeda')} ${TORRE.PEIXES[k].p}</button></p>` : ''}</div>`; }).join('')}</div><p>${P.comida ? `${NOME_PX[P.comida.k]}: faltam ${Math.ceil(P.comida.t / 60)} min.` : 'O efeito dura 5 minutos e não vale na torre.'}</p><button class="b2" data-a="fechar">Sair</button>`);
}
function comer(k) { if (!(S.peixes[k] > 0)) return; S.peixes[k]--; P.comida = { k, t: 300, b: TORRE.PEIXES[k].b }; som('cura'); salvar(); aviso(`${NOME_PX[k]}: ${EFEITO_PX[k].toLowerCase()} por 5 minutos`); abrirNina(); }
function venderPeixe(k) { if (!(S.peixes[k] > 0)) return; S.peixes[k]--; S.moedas += TORRE.PEIXES[k].p; som('moeda'); hudA = ''; salvar(); abrirNina(); }

// ---------- o que aparece no mapa
function objetosDiario({ grupo, pessoa }) {
  { const M = VILA.mural, g = grupo(M.x, M.z), pau = [-.8, .8].map(x => { const c = caixa(.16, 1.7, .16, MAT.madeira); c.position.set(x, .85, 0); return c; }), t = caixa(1.8, 1, .12, MAT.tabua), r = caixa(2.1, .14, .4, MAT.madeira); t.position.y = 1.15; r.position.y = 1.75; g.add(...pau, t, r); for (const [x, y, c] of [[-.55, 1.3, 0xfff6e0], [0, 1.2, 0xffd98a], [.5, 1.32, 0xfff6e0], [-.3, .92, 0xffb0b8], [.35, .9, 0xfff6e0]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(.36, .34, .04), new THREE.MeshBasicMaterial({ color: c })); f.position.set(x, y, .09); f.rotation.z = x * .2; g.add(f); } for (const a of [-1, 0, 1]) chao[id(M.x + a, M.z)] = 1;
    objeto({ tipo: 'mural', x: M.x, z: M.z + .2, alc: 2.1, rot: 'Mural', usa: () => { abaMural = 'mis'; abrirMural(); }, marca: () => { if (!S.falou) return ''; const D = doDia(); return [0, 1, 2, 3].some(i => pronta(D, i) && !D.ok[i]) ? '!' : D.v ? '' : '?'; } }); }
  pessoa('pescadora', 15, 64, 'Nina, a pescadora', () => falar('Nina, a pescadora', [feito('album') ? 'Você pescou todos! Meu avô ia ficar orgulhoso.' : 'Tem peixe aqui no laguinho, no rio da ponte e no lago da floresta. Traga que eu cozinho ou compro!'], abrirNina), { rot: 'Falar' });
  { const g = grupo(16.4, 64.2); for (const a of [0, 1.05, 2.1]) { const l = caixa(.7, .14, .14, MAT.madeira); l.position.y = .1; l.rotation.y = a; g.add(l); } const f = [0xff5a2b, 0xffa03a, 0xfff3a0].map((c, i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(.24 - i * .06, .6 - i * .12, 5), new THREE.MeshBasicMaterial({ color: c })); m.position.set(0, .42 - i * .05, i * .07); g.add(m); return m; }); chao[id(16, 64)] = 1; objeto({ tipo: 'fogueira', x: 16.4, z: 64.2, anima: t => f.forEach((m, i) => m.scale.y = 1 + Math.sin(t * 9 + i * 2) * .2) }); }
  for (const l in LUGARES) { const L = LUGARES[l]; objeto({ tipo: 'pesca', x: L.x, z: L.z, alc: L.alc, rot: 'Pescar', usa: () => pescar(l), anima: () => { if (!pesca && Math.abs(L.bz - P.z) < 14 && Math.random() < .025) part(L.bx + rnd(.5, -.5), .1, L.bz + rnd(.3, -.3), ['#fff', '#c4ecff'], 5, { vy: 2, vel: .8 }); } }); }
}
