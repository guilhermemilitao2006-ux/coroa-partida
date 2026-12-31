// FORJA: um quadradinho por item e uma ficha só, com o que ele vira depois da melhoria. O topo e o X daqui servem também para o mural e o espelho.
const topoTela = (nome, info = '', abas = '', i = '') => `<div class="mtopo"><h2${i ? ` id="${i}"` : ''}>${nome}</h2>${abas}${info ? `<span>${info}</span>` : ''}<button class="mfecha" data-a="fechar" aria-label="Voltar ao jogo">${img('fecha')}</button></div>`;
const abasTela = (nome, l, qual) => `<div class="filtros duas" role="group" aria-label="${nome}">${l.map(([k, t]) => `<button id="ta-${k}" data-aba="${k}" aria-pressed="${qual === k}"${qual === k ? ' data-foco' : ''}>${t}</button>`).join('')}</div>`;
let fSel = '', fFil = 'tudo'; // fSel: o item escolhido, ou "geral" para a melhoria que vale para todas as armas
const itensForja = () => S.tItens.filter(it => !it.c || it.c === S.cls).sort((a, b) => valeItem('t-' + b.i) - valeItem('t-' + a.i));
function fichaForja(it) {
  if (!it) {
    const n = S.arma, c = TORRE.FORJA[n], f = Math.ceil(c - S.moedas);
    return `<div class="mficha" style="--r:#d08a2a"><div class="mnome">${img(eu().ico, 'g')}<span><b>Todas as armas</b><i>nível ${n + 1} de ${TORRE.FORJA.length + 1}</i></span></div><p>${c ? 'Dano +22% com qualquer arma que você usar.' : 'Obra-prima! Já está no máximo.'}</p>${f > 0 ? `<p class="como">Faltam ${f} moedas</p>` : ''}<div class="mbts"><button id="forjar" class="ok" data-a="forjar" aria-label="Melhorar todas as armas" ${!c || f > 0 ? 'disabled' : ''}>${c ? `Melhorar ${img('moeda')} ${c}` : 'No máximo'}</button></div></div>`;
  }
  const I = ITENS['t-' + it.i], max = it.u >= TORRE.MAX_U, q = TORRE.custoMelhoria(it), f = Math.ceil(q - S.moedas), A = I.b, B = max ? A : TORRE.bonusItem({ ...it, u: it.u + 1 });
  return `<div class="mficha${max ? ' em' : ''}" style="--r:${corItem(I)}"><div class="mnome">${img(I.ico, 'g')}<span><b>${I.nome}</b><i>${origem(I)}${usando(it.t) === 't-' + it.i ? '. Em uso' : ''}</i></span></div><div class="pinos" role="img" aria-label="Melhoria ${it.u} de ${TORRE.MAX_U}">${Array.from({ length: TORRE.MAX_U }, (_, i) => `<i class="${i < it.u ? 'on' : ''}"></i>`).join('')}</div><ul>${max ? '' : '<li class="cab"><span></span><b>Agora</b><em>Depois</em></li>'}${Object.keys(EFEITO).filter(e => A[e]).map(e => { const [n, t] = EFEITO[e], mais = B[e] - A[e] > .0001; return `<li><span>${n}</span><b>${t === 's' ? 'Sim' : numEf(t, A[e])}</b>${max ? '' : `<em class="${mais ? 'bom' : ''}">${mais ? numEf(t, B[e]) : t === 's' ? '' : 'igual'}</em>`}</li>`; }).join('')}</ul>${!max && f > 0 ? `<p class="como">Faltam ${f} moedas</p>` : ''}<div class="mbts"><button id="u-${it.i}" class="ok" data-r="melhora" data-v="${it.i}" aria-label="Melhorar ${I.nome}" ${max || f > 0 ? 'disabled' : ''}>${max ? 'No máximo' : `Melhorar ${img('moeda')} ${q}`}</button></div></div>`;
}
function htmlForja() {
  const l = itensForja(), v = l.filter(it => fFil === 'tudo' || it.t === fFil), it = l.find(i => i.i === fSel); if (!it) fSel = 'geral';
  return `${topoTela('Forja do Bento', `${img('moeda')} ${Math.floor(S.moedas)}`, '', 'hforja')}<div class="mduas"><div class="mlado"><button id="fg" class="vaga${fSel === 'geral' ? ' sel' : ''}" data-forja="geral">${img(eu().ico)}<b>Todas as armas</b><small>nível ${S.arma + 1}</small></button>${l.length ? `<div class="filtros" role="group" aria-label="Mostrar">${[['tudo', 'Tudo'], ['arma', 'Armas'], ['corpo', 'Vestes'], ['anel', 'Anéis']].map(([f, t]) => `<button id="ff-${f}" data-ffil="${f}" aria-pressed="${fFil === f}">${t}</button>`).join('')}</div><div class="grade">${v.map(i => { const k = 't-' + i.i, I = ITENS[k]; return `<button id="fi-${i.i}" class="cel${fSel === i.i ? ' sel' : ''}${usando(i.t) === k ? ' uso' : ''}" data-forja="${i.i}" style="--r:${corItem(I)}" aria-label="${I.nome}${usando(i.t) === k ? ', em uso' : ''}">${img(I.ico)}${i.u ? `<i>+${i.u}</i>` : ''}</button>`; }).join('') || '<p>Nada deste tipo ainda.</p>'}</div>` : '<p>Você ainda não tem itens da Torre dos Ecos ou do Titã. Só eles podem ser melhorados aqui.</p>'}</div>${fichaForja(it)}</div>`;
}
function abrirForja() { fFil = 'tudo'; const l = itensForja(); fSel = l[0]?.i || 'geral'; painel('forja', htmlForja()); }
function refazForja(i) {
  const p = $('#painel'), R = ['.cx', '.grade', '.mficha'], g = R.map(s => p.querySelector(s)?.scrollTop || 0), y = p.scrollTop; p.querySelector('.cx').innerHTML = htmlForja(); p.scrollTop = y; R.forEach((s, n) => { const e = p.querySelector(s); if (e) e.scrollTop = g[n]; });
  const e = i && document.getElementById(i); (e && !e.disabled ? e : p.querySelector('.sel') || p.querySelector('.mfecha'))?.focus({ preventScroll: true });
}
$('#painel').addEventListener('click', e => {
  const b = e.target.closest('button'), d = b?.dataset; if (!d || performance.now() - painelT < 250) return;
  if (d.forja) { fSel = d.forja; refazForja(b.id); const r = $('#painel .mbts')?.getBoundingClientRect(); if (r && r.bottom > innerHeight) $('#painel .mficha').scrollIntoView({ block: 'end', behavior: reduz ? 'auto' : 'smooth' }); } if (d.ffil) { fFil = d.ffil; refazForja(b.id); }
});
