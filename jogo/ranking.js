// RANKING: todos os personagens do servidor, do mais forte ao mais fraco. A conta da Força fica em regras.js e quem faz é o servidor.
ICONES.trofeu = [['.yyyyyy.', 'yywwyyay', 'y.wyya.y', 'y.wyya.y', '.yyyyay.', '...yy...', '...aa...', '..kkkk..'], { y: '#ffc83a', w: '#fff3a0', a: '#d08a1a', k: '#6b4a34' }];
ICONES.fecha = [['kk....kk', 'kkk..kkk', '.kkkkkk.', '..kkkk..', '..kkkk..', '.kkkkkk.', 'kkk..kkk', 'kk....kk'], { k: '#1d1626' }];
let rankF = null; // { n: quantos são, l: linhas que já chegaram, eu: minha posição, f: minha Força, p: partes, alvo, atras }
const rankAberto = () => !$('#painel').hidden && $('#painel').dataset.t === 'rank', pedeRank = d => rede && rede.envia({ t: 'rank', d: d | 0 });
const botaoRank = () => { if (!rede) return ''; return `<button class="b2" data-a="rank">${img('trofeu')} Ranking${rankF?.eu ? ` (posição ${rankF.eu})` : ''}</button>`; };
const fotosRank = {}; // o rosto de cada linha: só a figura de frente, com as cores que a pessoa escolheu
function pintaRank(cx) { for (const c of cx.querySelectorAll('.forcas canvas')) { const r = rankF.l[+c.dataset.i], k = [r[1], r[2], r[3], chaveLuxo(r[9] || [])].join('|'); c.getContext('2d').drawImage(fotosRank[k] ||= boneco(vestir(r[1], r[2], visualLuxo(r[9] || [], r[1], r[3]), r[3]), 'd', 0), 0, 0); } }
function htmlRank(volta) {
  const R = rankF, cab = `<div class="tacas">${img('trofeu', 'g')}</div><h2>Os mais fortes</h2>`; if (!R?.l.length) return `${rede ? abasCla() : ''}${cab}<p>Buscando o ranking...</p>${volta}`;
  const meta = !R.eu ? '' : R.eu === 1 ? (R.atras ? `Você é o mais forte do reino! ${limpo(R.atras[0])} vem logo atrás, a ${R.atras[1]} de Força.` : 'Você é o mais forte do reino!') : `${R.alvo[1] === 1 ? 'Falta' : 'Faltam'} ${R.alvo[1]} de Força para passar ${limpo(R.alvo[0])}.`;
  return `${rede ? abasCla() : ''}${cab}${R.eu ? `<p class="num">Posição ${R.eu} de ${R.n}, com ${R.f} de Força</p><p>${meta}</p>${R.vale ? `<p>No ranking vale o seu personagem mais forte: ${limpo(R.vale)}.</p>` : ''}<div class="somas">${['Nível', 'Equipamento', 'Torre', 'Missões'].map((t, i) => `<div>${t}<b>${R.p[i]}</b></div>`).join('')}</div>` : ''}
<ol class="forcas">${R.l.map((r, i) => `<li class="${i < 3 ? `p${i + 1}` : ''}${r[8] ? ' eu' : ''}${r[9]?.includes?.('moldura') ? ' moldado' : ''}"><span class="pos">${i + 1}</span><canvas width="26" height="34" data-i="${i}" aria-hidden="true"></canvas><span><b${r[9]?.includes?.('nome') ? ' class="dourado"' : ''}>${limpo(r[0])}</b> ${estrelasRen(r[5])}<small>${nomeCls(r[1], r[3])} de ${deEl(r[2])}, <i>nível ${r[4]}</i>${r[7] ? ' <span class="on">jogando</span>' : ''}</small></span><strong>${r[6]}</strong></li>`).join('')}</ol>${R.l.length < R.n ? '<button class="b1" id="rk-mais" data-a="rankmais">Ver mais</button>' : ''}
<p>Força soma nível, renascimentos, equipamento em uso, andar da torre e missões. O elemento não conta.</p>${volta}`;
}
const VOLTA_RANK = '<button class="b1" data-a="fechar">Voltar ao jogo</button>';
function abrirRank() { if (torre || chefe.ativo) return aviso('Veja o ranking fora da luta'); abaCla = 'jog'; telaC = 'meu'; painel('rank', htmlRank(VOLTA_RANK)); if (rankF?.l.length) pintaRank($('#painel')); $('#painel').scrollTop = 0; pedeRank(0); }
function chegaRank(m) {
  if (!m.l) { rankF = { ...m, l: rankF?.l || [] }; return mostraTrofeu(); }
  rankF = { ...m, l: m.d && rankF ? [...rankF.l.slice(0, m.d), ...m.l] : m.l }; if (rankAberto() && abaCla === 'jog') { const p = $('#painel'), y = p.scrollTop, i = document.activeElement?.id; const z = p.querySelector('.forcas')?.scrollTop || 0; p.querySelector('.cx').innerHTML = htmlRank(VOLTA_RANK); pintaRank(p); p.scrollTop = y; p.querySelector('.forcas').scrollTop = z; /* deitado, quem rola é a lista */ if (i) document.getElementById(i)?.focus({ preventScroll: true }); }
  mostraTrofeu();
}
// o troféu na tela, com a posição de agora. Uma olhada a cada 20 segundos basta: quem é passado recebe o aviso na hora
function mostraTrofeu() { const b = $('#btrof'); b.hidden = !rede; b.querySelector('b').textContent = rankF?.eu || '?'; b.classList.toggle('tem', !!rede && avisosCla() > 0); b.setAttribute('aria-label', `Ranking e clãs${rankF?.eu ? `, você está na posição ${rankF.eu}` : ''}${rede && avisosCla() ? ', tem novidade do clã' : ''}`); }
$('#btrof').onclick = e => { e.currentTarget.blur(); if (rede && modo === 'jogo') { ligarSom(); som('clique'); abrirRank(); } };
setInterval(() => { if (rede && modo === 'jogo' && !torre && !document.hidden) rede.envia({ t: 'rank', s: 1 }); }, 20000);
