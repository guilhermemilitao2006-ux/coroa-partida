// CHEFE DO MUNDO: o Portal do Eclipse abre na vila a cada meia hora. No online a sala inteira luta junta. As contas ficam em regras.js.
const PM = VILA.portal, relogioMundo = () => Date.now() + (rede ? desvioDia : 0) + (window.adianta || 0), minSeg = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let salaMundo = { n: 0, e: '', q: 0 }, avisoMundo = ''; // salaMundo: o que o servidor contou sobre a luta desta sala
ICONES.eclipse = [['..yyyy..', '.yykkyy.', 'yykkkkyy', 'ykkkkkky', 'ykkkkkky', 'yykkkkyy', '.yykkyy.', '..yyyy..'], { y: '#ffb43a', k: '#2a1640' }];
// aberto: dá para entrar agora; feito: já vencido nesta meia hora
function portalMundo() { const k = TORRE.cicloMundo(relogioMundo()), feito = rede ? salaMundo.n === k.n && salaMundo.e !== 'luta' : S.mundo === k.n; return { ...k, feito, aberto: k.aberto && !feito }; }

// ---------- o Titã: pedra escura com rachaduras de luz, mãos soltas no ar e um anel de eclipse atrás da cabeça
function modeloTita() {
  const g = new THREE.Group(), pd = lam(null, 0x7a66a8), es = lam(null, 0x4a3a78), luz = new THREE.MeshBasicMaterial({ color: 0xffb43a }), claro = new THREE.MeshBasicMaterial({ color: 0xfff0b0 }), pc = (w, h, d, x, y, z, m, p = g) => { const o = caixa(w, h, d, m); o.position.set(x, y, z); o.castShadow = m === pd || m === es; p.add(o); return o; };
  const corpo = new THREE.Group(); g.add(corpo); pc(2.6, 1.5, 1.5, 0, 2.7, 0, pd, corpo); pc(1.7, .9, 1.2, 0, 1.6, 0, es, corpo); pc(1, .7, .8, 0, .85, 0, pd, corpo); pc(.5, .5, .5, 0, .3, 0, es, corpo); for (const s of [-1, 1]) { pc(1.1, .8, 1.5, s * 1.7, 3.3, 0, es, corpo); pc(.5, .6, .6, s * 1.9, 3.9, 0, pd, corpo); }
  for (const [w, h, x, y] of [[.16, 1.1, 0, 2.75], [.8, .16, 0, 3], [.14, .6, -.7, 2.6], [.14, .6, .7, 2.6], [.5, .14, 0, 1.6]]) pc(w, h, .08, x, y, y < 2 ? .62 : .78, luz, corpo);
  const cab = new THREE.Group(); pc(1.2, 1.1, 1.1, 0, .5, 0, pd, cab); pc(1.3, .3, 1.15, 0, 1, .05, es, cab); pc(.62, .24, .1, 0, .52, .56, claro, cab); for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(.2, 1, 4), es); c.position.set(s * .6, 1.4, 0); c.rotation.z = -s * .35; cab.add(c); } cab.position.set(0, 3.5, .2); corpo.add(cab);
  const halo = new THREE.Group(), disco = new THREE.Mesh(new THREE.CircleGeometry(1.5, 24), new THREE.MeshBasicMaterial({ color: 0x1a0c30 })), aro = new THREE.Mesh(new THREE.TorusGeometry(1.6, .14, 6, 24), luz); halo.add(disco, aro); for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.ConeGeometry(.16, .6, 4), luz), a = i * PI / 4; r.position.set(Math.sin(a) * 2, Math.cos(a) * 2, 0); r.rotation.z = -a; halo.add(r); } halo.position.set(0, 4.3, -.8); corpo.add(halo);
  const maos = [-1, 1].map(s => { const m = new THREE.Group(); pc(.95, .85, .95, 0, 0, 0, pd, m); pc(.75, .3, .75, 0, .5, 0, es, m); pc(.6, .1, .08, 0, 0, .5, luz, m); g.add(m); return m; }); g.scale.setScalar(.88);
  return { g, mats: [pd, es], anima(b, t) { const bate = b[7] === 4; corpo.position.y = .25 + Math.sin(t * 1.6) * .15; cab.rotation.x = bate ? .25 : 0; halo.rotation.z = t * .5; maos.forEach((m, i) => { const s = i ? 1 : -1; m.position.set(s * (bate ? 1.7 : 2.4), bate ? 1 + Math.abs(Math.sin(t * 6 + i)) * 2.4 : 1.7 + Math.sin(t * 2 + i * 2) * .2, bate ? 1.3 : .6); }); if (b[9]) corpo.position.y = .05; } };
}

// ---------- portal na vila
function objetosMundo({ grupo }) {
  const g = grupo(PM.x, PM.z), luz = new THREE.MeshBasicMaterial({ color: 0xffb43a, transparent: true }), noite = new THREE.MeshBasicMaterial({ color: 0x2a1640 }); for (const s of [-1, 1]) { const p = caixa(.6, 2.6, .7, MAT.pedra), q = caixa(.8, .3, .9, MAT.pedra); p.position.set(s * 1.35, 1.3, 0); q.position.set(s * 1.35, .15, 0); g.add(p, q); } const v = caixa(3.6, .5, .8, MAT.pedra); v.position.y = 2.8; g.add(v);
  const fundo = new THREE.Mesh(new THREE.CircleGeometry(1.05, 20), noite), aro = new THREE.Mesh(new THREE.RingGeometry(1.02, 1.25, 20), luz), sol = new THREE.Mesh(new THREE.OctahedronGeometry(.34), luz), raio = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 16, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false })); fundo.position.set(0, 1.4, .1); aro.position.set(0, 1.4, .14); sol.position.set(0, 3.45, 0); raio.position.y = 8; g.add(fundo, aro, sol, raio); for (const x of [-1, 0, 1]) chao[id(PM.x + x, PM.z)] = 1;
  objeto({ tipo: 'portal', x: PM.x, z: PM.z + .4, alc: 2.2, rot: 'Portal do Eclipse', usa: abrirPortal, marca: () => portalMundo().aberto ? '!' : '', anima: t => { const a = portalMundo().aberto; raio.visible = a; aro.scale.setScalar(a ? 1 + Math.sin(t * 4) * .06 : .96); luz.color.set(a ? 0xffb43a : 0x7a6a94); noite.color.set(a ? 0x5a2a8c : 0x241a34); sol.rotation.y = t * (a ? 2 : .3); if (a && Math.abs(P.z - PM.z) < 14 && Math.random() < .25) part(PM.x + rnd(.9, -.9), rnd(2.2, .5), PM.z + .3, ['#ffb43a', '#fff0b0', '#b48cff'], 1, { vy: 1.6, g: -.5, vel: .5 }); } });
}
function htmlPortal() {
  const k = portalMundo(), M = TORRE.MUNDO; return `<h2>${M.nome}</h2><p>${rede ? 'Todos deste servidor lutam juntos. Dá para entrar no meio da luta.' : 'Um chefe gigante que atravessa o portal. No online, o servidor inteiro luta junto.'}</p>${pedeForca(TORRE.FIXO.pede)}<p class="num" id="pm-t" role="status">${textoPortal(k)}</p><button class="b1" id="pm-vai" data-r="mundo" ${k.aberto ? '' : 'disabled'}>Entrar na luta</button><p>Vencer dá experiência, moedas e um item do Eclipse, raro ou melhor. Quem cai levanta sozinho em 10 segundos. O prêmio vale uma vez por portal.</p><button class="b2" data-a="fechar">Sair</button>`;
}
const textoPortal = k => k.aberto ? (rede ? `${k.acorda ? `O Titã acorda em ${minSeg(k.acorda)}` : `O portal fecha em ${minSeg(k.resta)}`}. ${salaMundo.n === k.n && salaMundo.q ? `${salaMundo.q} ${salaMundo.q === 1 ? 'jogador' : 'jogadores'} na luta` : 'Ninguém entrou ainda'}` : `O portal fecha em ${minSeg(k.resta)}`) : `${k.feito && TORRE.cicloMundo(relogioMundo()).aberto ? 'O Titã já foi vencido. Ele volta' : 'O portal abre'} em ${minSeg(k.prox)}`;
function abrirPortal() { painel('portal', htmlPortal()); }
function entrarMundo() {
  if (torre || !portalMundo().aberto) return; if (rede) { rede.guarda(); return rede.envia({ t: 'mundo' }); }
  $('#painel').hidden = true; modo = 'cena'; $('#fade').classList.add('on'); som('porta'); setTimeout(() => { const luta = new TORRE.LutaMundo({ confia: true, esp: 3, resta: 420 }); luta.entrar({ id: 'eu', nome: S.nome, n: meusNumeros() }); comecarLuta({ andar: 0, mundo: 1, ciclo: TORRE.cicloMundo(relogioMundo()).n, eu: 'eu', foto: luta.foto(), luta }); }, 340);
}
function premiarMundo() { // só no solo; no online quem dá o prêmio é o servidor
  const L = torre.luta, v = torre.fim === 'venceu', pl = L.placar(), base = { pos: 1, de: 1, l: pl.map(l => [S.nome || 'Você', l[1]]) }; if (!L.ajudou('eu')) return { ...base, pouco: 1 }; if (v) S.mundo = torre.ciclo;
  const R = { ...TORRE.premioMundo({ nivel: S.nivel, cls: S.cls, max: S.torre.max }, v, 1, 1), ...base }; S.moedas += R.moedas; ganharXp(R.xp); if (R.item) TORRE.guardarItem(S, S.tItens, R); registrarItens(); salvar(); return R;
}
function passoMundo(dt) {
  if (!S.falou || modo === 'titulo' || modo === 'criar') return; const k = portalMundo();
  if (!torre && modo === 'jogo') { const a = k.aberto ? 'aberto' + k.n : k.prox < 120 ? 'perto' + k.n : ''; if (a && a !== avisoMundo) { avisoMundo = a; som('porta'); aviso(k.aberto ? 'O Portal do Eclipse abriu na vila! O Titã está chegando' : 'O Portal do Eclipse abre em 2 minutos, na vila'); } }
  const e = $('#pm-t'); if (e && !$('#painel').hidden) { const t = textoPortal(k); if (e.textContent !== t) e.textContent = t; $('#pm-vai').disabled = !k.aberto; }
  if (torre?.mundo) { const f = torre.foto; if (torre.caido) torre.volta = Math.max(0, (torre.volta ?? 10) - dt); else torre.volta = 10; const i = (torre.placar || []).findIndex(l => l[0] === torre.eu); torre.obj = f.e ? `O Titã acorda em ${f.e} s` : `Titã do Eclipse: faltam ${minSeg(f.r)}${rede && i >= 0 ? `. Você é o ${i + 1}º que mais ajuda` : ''}`; torre.extra = f.e ? `Acorda em ${f.e} s` : minSeg(f.r) + (rede && i >= 0 ? `, ${i + 1}º em ajuda` : ''); }
}
function painelMundo() {
  const T = torre, R = T.premio; if (!R) { T.tFim = .3; return; } const v = T.fim === 'venceu', eq = R.item && (S.eq[R.item.t] || '') !== 't-' + R.item.i;
  painel('mundofim', `${v ? img('eclipse', 'g') : ''}<h2>${v ? 'Titã do Eclipse vencido!' : 'O Titã voltou para o portal'}</h2>${R.pouco ? '<p>Você ajudou pouco nesta luta, então não teve prêmio. Ataque mais na próxima.</p>' : R.ja ? '<p>Você já tinha ganhado o prêmio deste portal. O próximo abre em até meia hora.</p>' : `${R.item ? cartaItem(R.item) : ''}<p class="num">+${R.xp} de experiência, +${R.moedas} moedas</p>${eq ? `<button class="b2" id="eqp" data-r="equipa" data-v="${R.item.i}">Usar agora</button>` : ''}${htmlVaga(R)}${v ? '' : '<p>O tempo acabou. Fique mais forte ou chame jogadores fortes.</p>'}`}${rede && R.l.length ? `<h3>Quem mais ajudou</h3><ol class="placar">${R.l.map((l, i) => `<li class="${i + 1 === R.pos ? 'eu' : ''}"><b>${i + 1}º ${limpo(l[0])}</b><span>${R.soma ? Math.max(1, Math.round(l[1] / R.soma * 100)) + '%' : l[1].toLocaleString('pt-BR')}</span></li>`).join('')}</ol>${R.pos > 5 ? `<p>Você ficou em ${R.pos}º de ${R.de}.</p>` : ''}` : ''}<button class="b1" data-r="sair">Voltar à vila</button>`);
}
Object.assign(NO_EVENTO, { placar(o) { torre.placar = o.l; }, acordou() { som('quebra'); tremor = .7; aviso(`${torre.c.nome} acordou! Ataquem`); } });
$('#painel').addEventListener('click', e => { if (e.target.closest('button')?.dataset.r === 'mundo' && performance.now() - painelT > 250) entrarMundo(); });
