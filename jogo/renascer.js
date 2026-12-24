// RENASCIMENTO: no nível máximo, quem quiser paga moedas no Altar da Fênix e recomeça do nível 1, mais forte. Nunca acontece sozinho.
// Custos e contas ficam em regras.js, porque no online quem confere e cobra é o servidor.
const FX = { x: 33, z: 69 }, mil = n => Math.floor(n).toLocaleString('pt-BR'), veterano = () => S.nivel >= 3 || S.ren > 0; // quem já renasceu não perde o golpe especial
ICONES.fenix = [['...r....', '..rrr...', 'o.ror.o.', 'oorooroo', '.oryyro.', '..ryyr..', '...yy...', '..y..y..'], { r: '#e8482a', o: '#ff9a3a', y: '#ffe27a' }];
const estrelasRen = n => n ? `<span class="stars" role="img" aria-label="${n} ${n === 1 ? 'renascimento' : 'renascimentos'}">${img('estrela').repeat(n)}</span>` : '';
function htmlRenascer() {
  const R = TORRE.REN, n = S.ren, c = R.custo[n], falta = c - Math.floor(S.moedas), topo = `${img('fenix', 'g')}<h2>Altar da Fênix</h2>`, sai = '<button class="b2" data-a="fechar">Agora não</button>';
  if (n >= R.max) return `${topo}<p>${estrelasRen(n)}</p><p class="bol">Você renasceu ${n} vezes. A Fênix não tem mais nada a ensinar: a sua chama é eterna.</p><button class="b2" data-a="fechar">Sair</button>`;
  return `${topo}${n ? `<p>${estrelasRen(n)}</p>` : ''}<p class="bol">Aqui você pode voltar ao nível 1 e ficar mais forte para sempre. Só acontece se você quiser.</p>
<div class="regras"><div><b>Você ganha</b><small>+${R.pts} pontos de atributo e +${Math.round(R.poder * 100)}% de poder elemental, para sempre. ${n ? 'Mais uma estrela' : 'Uma estrela no nome, o título Alma Renascida e a aura da Fênix'}.</small></div><div><b>Você mantém</b><small>Itens, técnicas, títulos, história e andar da torre.</small></div><div><b>Você perde</b><small>O nível volta para 1, e os pontos ganhos por nível saem dos atributos.</small></div></div>
<p class="num">${n + 1}º renascimento de ${R.max}. Custa ${img('moeda')} ${mil(c)}. Você tem ${mil(S.moedas)}</p>${S.nivel < NIVEL_MAX ? `<p class="al">Precisa do nível ${NIVEL_MAX}. Você está no ${S.nivel}.</p>` : falta > 0 ? `<p class="al">Faltam ${mil(falta)} moedas.</p>` : '<button class="b1" id="ren-quer" data-r="ren-quer">Quero renascer</button>'}${sai}`;
}
function abrirRenascer() { painel('renascer', htmlRenascer()); }
function confirmaRenascer() { const c = TORRE.REN.custo[S.ren]; painel('renascer', `${img('fenix', 'g')}<h2>Renascer mesmo?</h2><p class="bol">Você paga ${mil(c)} moedas e volta do nível ${S.nivel} para o nível 1. Não dá para desfazer.</p><div class="dois"><button class="b2" id="ren-nao" data-r="ren-nao">Voltar</button><button class="b1" id="ren-sim" data-r="ren-sim">Pagar ${mil(c)} e renascer</button></div>`); } // Voltar vem primeiro: é ele que fica selecionado
function pagarRenascer() {
  if (torre || pesa || TORRE.impedeRen(S)) return abrirRenascer(); if (rede) { rede.guarda(); rede.envia({ t: 'renascer' }); return fechar(); }
  const n = TORRE.ptsRen(S); S.moedas -= TORRE.REN.custo[S.ren]; tirarPontos(); Object.assign(S, { nivel: 1, xp: 0, ren: S.ren + 1, pts: n }); salvar(); festaRenascer();
}
// no online, chega aqui quando o servidor confirma
function festaRenascer() {
  P.hp = vidaMax(); P.en = S.energia; hudA = ''; som('nivel'); som('fogo'); tremor = .4; anel(P.x, P.z, 3.2, '#ff9a3a', .9, { cresce: .2 }); anel(P.x, P.z, 1.8, '#ffe27a', .7, { cresce: .3 }); part(P.x, .6, P.z, ['#ff5a2b', '#ff9a3a', '#ffe27a', '#fff'], 90, { vy: 7, vel: 5 });
  painel('renasceu', `${img('fenix', 'g')}<h2>Você renasceu</h2><p>${estrelasRen(S.ren)}</p><p class="bol">Nível 1 outra vez, com ${S.pts} pontos para distribuir e mais poder elemental.</p>${S.ren === 1 || S.ren === TORRE.REN.max ? `<p>Novo título: ${S.ren === 1 ? 'Alma Renascida. E a aura da Fênix. Ative os dois' : 'Chama Eterna. Ative'} na mochila, em Visual.</p>` : ''}<button class="b1" data-a="stats">Distribuir pontos</button><button class="b2" data-a="fechar">Continuar</button>`);
}
const brilhoRen = () => { part(P.x, .8, P.z, ['#ffe27a', '#ffb43a', '#fff'], 8 + S.ren * 4, { vy: 4, vel: 3 }); anel(P.x, P.z, 1.1 + S.ren * .15, '#ffd34a', .4, { cresce: .4 }); }, avisoMax = () => S.ren < TORRE.REN.max ? 'Nível máximo! Se quiser, visite o Altar da Fênix, ao lado da horta' : '';
$('#painel').addEventListener('click', e => { const r = e.target.closest('button')?.dataset.r; if (!r?.startsWith('ren-') || performance.now() - painelT < 250) return; if (r === 'ren-quer') confirmaRenascer(); if (r === 'ren-nao') abrirRenascer(); if (r === 'ren-sim') pagarRenascer(); });

// ---------- o altar, na vila, na rua principal, ao lado da horta
function objetosRenascer({ grupo }) {
  const { x, z } = FX, g = grupo(x, z), luz = c => new THREE.MeshBasicMaterial({ color: c }), q = (w, h, d, a, b, c, m, pai = g) => { const k = caixa(w, h, d, m); k.position.set(a, b, c); k.castShadow = pai === g; pai.add(k); return k; };
  q(2.6, .25, 1.6, 0, .12, 0, MAT.pedra); q(1.8, .3, 1.1, 0, .4, 0, MAT.pedra); q(.7, .8, .6, 0, .9, 0, MAT.pedra); q(1.3, .2, .9, 0, 1.35, 0, MAT.ouro);
  const chamas = [[-.95, .2], [.95, .2]].map(([a, c]) => { q(.4, .5, .4, a, .5, c, MAT.ouro); const f = new THREE.Mesh(new THREE.ConeGeometry(.17, .5, 5), luz(0xff8a3a)); f.position.set(a, 1, c); g.add(f); return f; });
  const ave = new THREE.Group(), verm = luz(0xe8482a), lar = luz(0xff9a3a), ama = luz(0xffe27a); ave.position.y = 2.15; g.add(ave); q(.38, .5, .34, 0, 0, 0, verm, ave); q(.28, .28, .28, 0, .4, .06, lar, ave); q(.1, .1, .2, 0, .38, .28, ama, ave); q(.08, .22, .08, 0, .64, 0, ama, ave); q(.24, .3, .06, 0, .02, .18, ama, ave); for (const s of [-1, 0, 1]) { const t = q(.12, .5, .08, s * .14, -.42, -.08, s ? lar : ama, ave); t.rotation.z = s * .3; }
  const asas = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .16, .12, 0); q(.5, .34, .08, s * .28, .06, 0, lar, a); q(.4, .24, .08, s * .68, .18, 0, verm, a); q(.2, .14, .08, s * .95, .28, 0, ama, a); ave.add(a); return [a, s]; });
  for (const a of [-1, 0, 1]) chao[id(x + a, z)] = 1;
  objeto({ tipo: 'fenix', x, z: z + .5, alc: 1.9, rot: 'Altar da Fênix', usa: abrirRenascer, marca: () => !TORRE.impedeRen(S) ? '!' : '', anima: t => { if (Math.abs(P.z - z) > 12) return; ave.position.y = 2.15 + Math.sin(t * 1.6) * .1; for (const [a, s] of asas) a.rotation.z = s * (.25 + Math.sin(t * 3.2) * .35); chamas.forEach((f, i) => { f.scale.y = 1 + Math.sin(t * 9 + i * 2) * .25; }); if (Math.random() < .1) part(x + rnd(.9, -.9), rnd(2.6, 1.5), z + .3, ['#ff9a3a', '#ffe27a'], 1, { vy: .9, g: -.3, vel: .25, vida: 1 }); } });
}
