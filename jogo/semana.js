// DESAFIO DA SEMANA: um chefe e duas regras que mudam toda segunda-feira. Todos entram com a mesma força e vale o tempo. As regras ficam em regras.js, porque o servidor também usa.
const AM = { x: 19, z: 83 }; let rankSemana = null;
ICONES.semana = [['yyyyyyy.', '.w...w..', '.wsssw..', '..wsw...', '..wsw...', '.w.s.w..', '.wsssw..', 'yyyyyyy.'], { y: '#c98a2a', w: '#9ec4dc', s: '#ffd34a' }];
const numSemana = () => DUELO.numeros({ cls: S.cls, el: S.el, nivel: 10 }), semanaAgora = () => TORRE.semanaDe(hoje()), meuTempo = () => S.sem?.n === semanaAgora() ? S.sem.t : 0;
const relogioSem = t => `${Math.floor(t / 60)}:${(Math.floor(t * 10) % 600 / 10).toFixed(1).padStart(4, '0').replace('.', ',')}`;
function faltaSemana() { const h = Math.max(0, TORRE.fimDaSemana(semanaAgora()) - Date.now() - (rede ? desvioDia : 0)) / 36e5; return h >= 48 ? `${Math.floor(h / 24)} dias` : h >= 1 ? `${Math.floor(h)} h` : `${Math.ceil(h * 60)} min`; }
function htmlSemana() {
  const n = semanaAgora(), D = TORRE.desafioDe(n), c = TORRE.CHEFES[D.tipo], t = meuTempo(), L = rede && rankSemana?.n === n ? rankSemana : null, eu = rede?.eu();
  return `${img('semana', 'g')}<h2>Desafio da semana</h2><p class="num">${c.nome}. Muda em ${faltaSemana()}</p><div class="regras">${D.r.map(r => `<div><b>${TORRE.REGRAS[r][0]}</b><small>${TORRE.REGRAS[r][1]}</small></div>`).join('')}</div>
<p>Aqui todos têm a mesma força. Nível, equipamento e técnicas não contam: vale quem vence mais rápido.</p><p class="num">${t ? `Seu melhor tempo: ${relogioSem(t)}` : `Primeira vitória da semana: item especial, ${300 + 20 * S.nivel} moedas${S.provas.includes('semana') ? '' : ' e a técnica Último fôlego'}`}</p><button class="b1" id="sem-vai" data-r="semana">${t ? 'Tentar um tempo melhor' : 'Aceitar o desafio'}</button>
${!rede ? '<p>No modo online o seu tempo entra no ranking da semana.</p>' : `<h3>Mais rápidos da semana</h3>${L?.l.length ? `<ol class="placar">${L.l.map((r, i) => `<li${r[3] === eu ? ' class="eu"' : ''}><b>${i + 1}. ${img(CLASSES[r[1]].ico)} ${limpo(r[0])}</b><span>${relogioSem(r[2])}</span></li>`).join('')}</ol>` : '<p>Ninguém venceu ainda. O primeiro lugar está vago.</p>'}`}<button class="b2" data-a="fechar">Sair</button>`;
}
function abrirSemana() { if (!S.falou) return falar('Ampulheta', ['A areia sobe em vez de cair. Fale primeiro com a Anciã Mirta, na praça.']); painel('semana', htmlSemana()); }
function refazSemana() { if ($('#painel').hidden || $('#painel').dataset.t !== 'semana') return; const i = document.activeElement?.id, c = $('#painel .cx'), y = c.scrollTop; c.innerHTML = htmlSemana(); c.scrollTop = y; if (i) document.getElementById(i)?.focus({ preventScroll: true }); }
function entrarSemana() {
  if (rede) { rede.guarda(); return rede.envia({ t: 'semana' }); } $('#painel').hidden = true; modo = 'cena'; $('#fade').classList.add('on'); som('porta');
  setTimeout(() => { const n = semanaAgora(), luta = new TORRE.LutaSemana(n, { id: 'eu', n: numSemana() }, { confia: true }); comecarLuta({ andar: luta.andar, semana: n, eu: 'eu', foto: luta.foto(), luta }); }, 340);
}
function repetirSemana(b) { if (rede) { rede.voto(); b.disabled = true; } else entrarSemana(); }
// no solo o prêmio sai daqui; no online quem dá é o servidor
function premiarSemana() {
  const n = torre.semana, t = Math.round(torre.luta.t * 10) / 10, v = S.sem?.n === n ? S.sem.t : 0, R = { t, antes: v };
  if (!v) { Object.assign(R, TORRE.premioSemana(S.nivel, S.torre.max, S.cls)); S.moedas += R.moedas; ganharXp(R.xp); if (S.tItens.length < TORRE.MAX_ITENS) S.tItens.push(R.item); else { S.moedas += TORRE.valorVenda(R.item); R.cheia = 1; } if (!S.provas.includes('semana')) { S.provas.push('semana'); R.prova = 1; } registrarItens(); } if (!v || t < v) S.sem = { n, t }; salvar(); return R;
}
function painelSemana() {
  const T = torre, R = T.premio, v = T.fim === 'venceu', q = PROVAS.TEC.folego; if (v && !R) { T.tFim = .3; return; } const recorde = v && R.antes && R.t < R.antes;
  painel('semanafim', v ? `${img('semana', 'g')}<h2>${recorde ? 'Novo recorde seu' : 'Desafio vencido'}</h2><p class="tempao">${relogioSem(R.t)}</p>${R.antes ? `<p class="num">${recorde ? `Antes era ${relogioSem(R.antes)}` : `Seu melhor continua ${relogioSem(R.antes)}`}</p>` : ''}${R.pos ? `<p class="num">Você está em ${R.pos}º lugar, entre ${R.de} ${R.de === 1 ? 'vencedor' : 'vencedores'}</p>` : ''}${R.item ? `${cartaItem(R.item)}<p class="num">+${R.xp} de experiência, +${R.moedas} moedas</p>${R.cheia ? '<p>Sua mochila estava cheia, então o item virou moedas.</p>' : ''}` : ''}${R.prova ? `<div class="ganho">${img(q.ico, 'g')}<span><b>Nova técnica: ${q.nome}</b><small>${q.txt}</small></span></div>` : ''}<div class="dois"><button class="b2" data-r="sair">Voltar à vila</button><button class="b1" id="sem-segue" data-r="segue">Tentar de novo</button></div>`
    : `<h2>O desafio venceu desta vez</h2><p>${T.c.nome} ficou com ${Math.ceil(T.chefe.hp / T.chefe.max * 100)}% da vida depois de ${relogioSem(T.t)}. ${T.c.g.includes('abrigo') ? 'Quando o chão todo piscar, corra para o círculo verde.' : 'Aprenda a ordem dos golpes: ela se repete.'}</p><div class="dois"><button class="b2" data-r="sair">Voltar à vila</button><button class="b1" id="sem-segue" data-r="segue">Tentar de novo</button></div>`);
}
function fxSemana() { if (torre.fim) return; const t = torre.luta ? torre.luta.t : torre.t; vw < 600 && vh > vw ? texto2(relogioSem(t), 52, 238, '#ffe27a', 24) : texto2(relogioSem(t), vw / 2, Math.max(vh < 480 ? 60 : 96, vh * .16), '#ffe27a', 24); }
$('#painel').addEventListener('click', e => { if (e.target.closest('button')?.dataset.r === 'semana' && performance.now() - painelT > 250) entrarSemana(); });

function objetosSemana({ grupo }) {
  const { x, z } = AM, g = grupo(x, z), a = caixa(1.7, .25, 1.1, MAT.pedra), m = [.35, 2.55].map(y => { const p = caixa(1.35, .2, .8, MAT.ouro); p.position.y = y; return p; }), h = [-1, 1].map(s => { const p = caixa(.12, 2.1, .12, MAT.ouro); p.position.set(s * .56, 1.45, 0); return p; });
  const vidro = new THREE.MeshLambertMaterial({ color: 0xbfe6f5, transparent: true, opacity: .4, depthWrite: false }), areia = new THREE.MeshBasicMaterial({ color: 0xffd34a }), cone = (r, y, baixo, mat, alt) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, alt, 8), mat); c.position.y = y; if (baixo) c.rotation.x = PI; return c; };
  const cima = cone(.3, 2, 1, areia, .75), base = cone(.32, .8, 0, areia, .7), fio = caixa(.06, .9, .06, areia); fio.position.y = 1.35; a.position.y = .12; g.add(a, ...m, ...h, cone(.48, 1.95, 1, vidro, 1), cone(.48, .95, 0, vidro, 1), cima, base, fio); g.traverse(o => { if (o.isMesh && o.material !== vidro) o.castShadow = true; }); g.scale.setScalar(1.25); chao[id(x, z)] = 1;
  objeto({ tipo: 'semana', x, z: z + .4, alc: 1.8, rot: 'Desafio da semana', usa: abrirSemana, marca: () => S.falou && S.nivel >= 5 && !meuTempo() ? '!' : '', anima: t => { const k = (t % 20) / 20; cima.scale.setScalar(1 - k * .75); base.scale.setScalar(.35 + k * .65); base.position.y = .45 + .35 * (.35 + k * .65); if (Math.abs(P.z - z) < 12 && Math.random() < .05) part(x + rnd(.5, -.5), rnd(2, .5), z + .5, '#ffd34a', 1, { vy: .6, g: -.2, vel: .2, vida: 1 }); } });
}
