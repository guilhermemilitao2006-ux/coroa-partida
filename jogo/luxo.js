// VISUAIS PAGOS do passe: roupa, gato, disco, brilho, nome, moldura e golpe. Só mudam o desenho, nunca a força, o alcance ou o que se vê do perigo.
// Ainda sem venda. No solo só a prévia liga (PASSE.vende). No online quem manda é o servidor: ele guarda o que é de cada um em p.luxo e conta aos outros o que está vestido.
// A lista, o nível de cada um e as regras de pegar e vestir estão em passe.js, que o servidor também usa.
const LUXO = PASSE.LUXO;
const novoLuxo = PASSE.novoLuxo, usaLuxo = k => S.luxo.usa.includes(k);
const trocaLuxo = (k, liga) => PASSE.vesteLuxo(S.luxo, k, liga);

// ---------- cores das roupas. Cada classe veste a sua
const PANO = {
  roupa: { t: { roupa: '#33264f', roupa2: '#1a1330', peito: '#ff9a2e', detalhe: '#ffc04a', det2: '#e0641e', bota: '#1a1330', calca: '#241a3c', ombro: '#4a3a70', capa: '#e0641e', capa2: '#8f3414', elmo: '#4a3a70', elmo2: '#2a1f48', chapeu: '#33264f', chapeu2: '#1a1330', capuz: '#3d2f60', capuz2: '#221838', gorro: '#3d2f60', gorro2: '#221838', mascara: '#ff9a2e' }, cavaleiro: { roupa: '#4a3a70', roupa2: '#2a1f48', ombro: '#ffb43a' }, barbaro: { peito: '#33264f', calca: '#33264f' } },
  sol: { t: { roupa: '#fff0c8', roupa2: '#e0b45a', peito: '#e8502a', detalhe: '#ffb01e', det2: '#e8502a', bota: '#b8641e', calca: '#d89a3a', ombro: '#ffd24a', capa: '#e8502a', capa2: '#a02c1a', elmo: '#ffd24a', elmo2: '#c8861e', chapeu: '#fff0c8', chapeu2: '#e0b45a', capuz: '#fff0c8', capuz2: '#e0b45a', gorro: '#fff0c8', gorro2: '#e0b45a', mascara: '#e8502a' }, cavaleiro: {}, barbaro: { peito: '#fff0c8', calca: '#e8502a' } },
};
const ouroArma = { lamina: '#ffc83a', guarda: '#e0641e', haste: '#b8641e', orbe: '#ffe27a' };
// peças que mudam no desenho do herói. ks: quais visuais estão ligados
function visualLuxo(ks, cls, ap) { const r = ks.find(k => LUXO[k]?.grupo === 'roupa'), o = {}; if (r && LUXO[r].cls) Object.assign(o, visualSkin(r, cls, ap)); else if (r) { Object.assign(o, PANO[r].t, PANO[r][cls]); if (cls === 'barbaro' && !APAR.de(cls, ap)[0]) delete o.roupa, delete o.roupa2; } if (ks.includes('arma')) Object.assign(o, ouroArma); return o; }
const chaveLuxo = ks => ks.filter(k => k === 'arma' || LUXO[k].grupo === 'roupa').sort().join('+');

let telaDisco, texDisco, folhaGato; const DISCO_GEO = new THREE.PlaneGeometry(44 / 16, 44 / 16);
function desenhoDisco() { if (telaDisco) return telaDisco; const c = tela(44, 44), g = c.getContext('2d'); for (let y = 0; y < 44; y++) for (let x = 0; x < 44; x++) { const d = Math.hypot(x + .5 - 22, y + .5 - 22), a = Math.atan2(y - 21.5, x - 21.5), r = 15 + 1.8 * Math.sin(a * 9), cor = d < 12 ? '#120c22' : d < 13.4 ? '#fff3c0' : d < r + 1 ? '#ffb43a' : d < r + 3.2 && (x + y) % 2 ? '#e0641e' : ''; if (cor) { g.fillStyle = cor; g.fillRect(x, y, 1, 1); } } return telaDisco = c; }
function gatoNoite() {
  if (folhaGato) return folhaGato; const P0 = { o: '#3d2f60', k: '#ffc04a', w: '#ffb43a' }, F = [['..o......o..', '..oo....oo..', '..oooooooo..', '..okoooko...', '..ooowwoo..o', '...oooooo..o', '..oooooooo.o', '..owwooooooo', '..owwoooooo.', '..oo.oo.oo..'], ['..o......o..', '..oo....oo..', '..oooooooo..', '..okoooko.o.', '..ooowwoo.o.', '...oooooo.o.', '..oooooooo.o', '..owwooooooo', '..owwoooooo.', '...oo..oo...']].map(l => deTexto(l, P0, true)), e = F.map(espelhar), t = F.map(c => tex(c)), te = e.map(c => tex(c)), s = a => [a[0], a[1], a[0], a[1], a[0]];
  return folhaGato = { d: s(t), u: s(t), l: s(t), r: s(te), tela: F[0], w: 14, h: 12 };
}
// herói pronto para um quadrinho de 44 x 46, com os visuais escolhidos
function heroiLuxo(cls, el, ap, ks, dir = 'd', q = 0) { const c = tela(44, 46), g = c.getContext('2d'); const sk = SKINS[skinDos(ks, cls)]; if (ks.includes('disco')) g.drawImage(desenhoDisco(), 0, -2); if (sk && !NAFRENTE(cls, dir)) g.drawImage(costasSkin(cls), 0, 0); const b = boneco(vestir(cls, el, visualLuxo(ks, cls, ap), ap), dir === 'l' ? 'r' : dir, q); g.drawImage(dir === 'l' ? espelhar(b) : b, 9, 9); if (sk && NAFRENTE(cls, dir)) g.drawImage(costasSkin(cls), 0, 0); return c; }

// ---------- no mundo
function poeDisco(g, ks = S.luxo.usa) { if (g.disco) { g.remove(g.disco); g.disco = null; } if (!ks.includes('disco')) return; texDisco ||= tex(desenhoDisco()); const m = new THREE.Mesh(DISCO_GEO.clone(), new THREE.MeshBasicMaterial({ map: texDisco, alphaTest: .5 })); m.rotation.x = -.5; m.position.set(0, 1.17, -.79); g.add(m); g.disco = m; }
const novoPet = () => ({ g: null, x: 0, z: 0, trilha: [], anda: 0, dir: 'd' }), pet = novoPet();
// o gato de alguém: D é o dono (você ou outro jogador), com x e z
function passoGato(pet, D, tem, dt) {
  if (!tem) { if (pet.g) { sumir(pet.g); pet.g = null; } } else {
    if (!pet.g) { pet.g = sprite(gatoNoite()); pet.x = D.x; pet.z = D.z; pet.trilha = []; pet.ult = null; }
    const parado = Math.abs(pet.px - D.x) + Math.abs(pet.pz - D.z) < .004; // os outros chegam deslizando, então a conta tem folga
    // pisa onde você já pisou, então nunca atravessa parede
    const T = pet.trilha, u = pet.ult; if (Math.hypot(D.x - pet.x, D.z - pet.z) > 9) { pet.x = D.x; pet.z = D.z; pet.ult = [D.x, D.z]; T.length = 0; } else if (!u || Math.hypot(D.x - u[0], D.z - u[1]) > .25) T.push(pet.ult = [D.x, D.z]); let v = Math.hypot(D.x - pet.x, D.z - pet.z) > 1.3 || parado ? (3.4 + T.length * .35) * dt : 0; const x0 = pet.x, z0 = pet.z;
    while (v > 0 && T.length) { const [x, z] = T[0], d = Math.hypot(x - pet.x, z - pet.z); if (d <= v) { pet.x = x; pet.z = z; v -= d; T.shift(); } else { pet.x += (x - pet.x) / d * v; pet.z += (z - pet.z) / d * v; v = 0; } }
    // você parou: ele senta do seu lado, onde dá para ver
    if (v > 0 || pet.lado) { const s = [[1.25, .25], [-1.25, .25], [.95, .95], [-.95, .95], [.9, .6], [-.9, .6]].find(([a, b]) => !bate(D.x + a, D.z + b, .15) && !bate(D.x + a / 2, D.z + b / 2, .15)); if (!parado) pet.lado = 0; else if (s) { pet.lado = 1; const dx = D.x + s[0] - pet.x, dz = D.z + s[1] - pet.z, d = Math.hypot(dx, dz), k = Math.min(1, 2.6 * dt / (d || 1)); if (d > .02) { pet.x += dx * k; pet.z += dz * k; T.length = 0; } } } pet.px = D.x; pet.pz = D.z;
    const mx = pet.x - x0, andou = Math.hypot(mx, pet.z - z0) > .001; if (Math.abs(mx) > .004) pet.dir = mx > 0 ? 'r' : 'l'; pet.anda += andou ? dt * 9 : dt * 1.2; pose(pet.g, pet.x, pet.z - .05, pet.dir, Math.floor(pet.anda) % 2, andou ? Math.abs(Math.sin(pet.anda * 1.6)) * .12 : 0);
  }
}
function passoLuxo(dt) {
  const dentro = modo !== 'titulo' && modo !== 'criar'; passoGato(pet, P, dentro && usaLuxo('gato') && heroi, dt); luxoAmigos(dentro, dt);
  if (!dentro || !heroi?.visible) return; if (heroi.disco) heroi.disco.rotation.z = reduz ? 0 : Math.sin(tempo * .8) * .12;
  if (usaLuxo('arma') && Math.random() < dt * 9) faisca(P); passoSkin(P, heroi, skinDos(S.luxo.usa, S.cls), P.atq > .08, dt, 1);
}
// os outros jogadores: só perto de você e com um limite, para não pesar. Dentro de uma luta o gato deles some, para não confundir
function luxoAmigos(dentro, dt) {
  let gatos = 0; for (const a of amigos.values()) {
    const L = a.l; if (!L?.length) continue; const perto = dentro && a.vis && Math.abs(a.z - P.z) < 15 && Math.abs(a.x - P.x) < 18; if (a.g.disco) a.g.disco.rotation.z = reduz ? 0 : Math.sin(tempo * .8 + a.x) * .12;
    if (L.includes('gato')) passoGato(a.pet ||= novoPet(), a, perto && !torre && ++gatos < 7, dt); if (!perto) continue;
    if (L.includes('arma') && Math.random() < dt * 6) faisca(a); if (L.includes('golpe') && a.aq === 4 && a.aq0 !== 4) solta5(a, 1.2); if (!a.luta || !torre) passoSkin(a, a.g, skinDos(L, a.cls), a.aq === 4, dt, .6); a.aq0 = a.aq;
  }
}
const faisca = a => part(a.x + rnd(.75, -.75), rnd(.9, .3), a.z + .15, ['#ffe27a', '#ffc83a', '#fff'], 1, { vy: .8, g: -.4, vel: .15, vida: .5, tam: .09 });
const corGolpe = cor => usaLuxo('golpe') ? '#ff7a1e' : SKINS[skinDos(S.luxo.usa, S.cls)]?.golpe || cor;
const brasas = al => { if (usaLuxo('golpe')) solta5(P, al); };
function solta5(D, al) { for (let i = -2; i <= 2; i++) { const a = Math.atan2(D.fx, D.fz) + i * .42; part(D.x + Math.sin(a) * al * .8, .7, D.z + Math.cos(a) * al * .8, ['#ff7a1e', '#ffc83a', '#fff3a0', '#e0341e'], 3, { vel: 1.8, vy: 2, vida: .45 }); } }
function nomeLuxo() { if (!usaLuxo('nome') || modo !== 'jogo' || !heroi?.visible) return; const [x, y] = naTela(P.x, usaLuxo('disco') ? 2.95 : 2.3, P.z), b = Math.sin(tempo * 3) > .8; texto2(S.nome || nomeCls(S.cls, S.ap), x, y, b ? '#fff3c0' : '#ffc83a', 15); }

// ---------- telas: desenho de cada visual e a parte dele na mochila
function figuraLuxo(c, k, cls, el, ap) {
  const g = c.getContext('2d'); g.clearRect(0, 0, 44, 46); if (k === 'gato') { g.imageSmoothingEnabled = false; return void g.drawImage(gatoNoite().tela, 1, 5, 42, 36); }
  if (k === 'golpe') { const b = boneco(vestir(cls, el, {}, ap), 'r', 4); for (let y = 0; y < 46; y++) for (let x = 0; x < 44; x++) { const d = Math.hypot(x - 14, y - 26), a = Math.atan2(y - 26, x - 14); if (Math.abs(a) < 1.25 && d > 19 && d < 28) { g.fillStyle = d > 26 ? '#e0341e' : d > 22 ? '#ff7a1e' : '#ffe27a'; g.fillRect(x, y, 1, 1); } } g.drawImage(b, 0, 9); for (const [x, y] of [[34, 6], [40, 14], [41, 36], [33, 43]]) { g.fillStyle = '#ffc83a'; g.fillRect(x, y, 2, 2); } return; }
  g.drawImage(heroiLuxo(cls, el, ap, [k]), 0, 0); if (k === 'arma') { g.fillStyle = '#fff3a0'; for (const [x, y] of [[8, 27], [37, 25], [39, 36], [5, 37], [35, 41]]) { g.fillRect(x, y - 1, 1, 3); g.fillRect(x - 1, y, 3, 1); } }
}
// as figuras dos visuais grátis: cabelo violeta e aura
function figuraGratis(c, t, cls, el, apar) { const g = c.getContext('2d'), ap = APAR.de(cls, apar), cab = t === 'cabelo', A = PROVAS.AURAS.eclipse, o = vestir(cls, el, {}, cab ? [ap[0], ap[1], corViol('violeta'), ap[3]] : ap); g.clearRect(0, 0, 44, 46); if (cab) delete o.elmo, delete o.chapeu, delete o.capuz; g.drawImage(boneco(o, 'd', 0), 9, 9); if (!cab) for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 13 + i % 3 * 3; g.fillStyle = A.cor[i % 3]; g.fillRect(Math.round(22 + Math.sin(a) * r), 4 + i * 11 % 36, 2, 2); } }
const htmlFigLuxo = (k, nome) => k === 'nome' ? `<em class="dourado">${limpo(nome)}</em>` : k === 'moldura' ? '<span class="mold">3</span>' : `<canvas width="44" height="46" data-l="${k}"></canvas>`;
const pintaLuxo = (cx, cls, el, ap) => { for (const c of cx.querySelectorAll('canvas[data-l]')) figuraLuxo(c, c.dataset.l, cls, el, ap); };
const nomeMeu = () => S.nome || nomeCls(S.cls, S.ap);
// uma linha do ranking como os outros veriam
const linhaMold = () => `<ol class="forcas"><li class="eu${usaLuxo('moldura') ? ' moldado' : ''}"><span class="pos">3</span><canvas width="26" height="34" class="rmini"></canvas><span><b${usaLuxo('nome') ? ' class="dourado"' : ''}>${limpo(nomeMeu())}</b><small>${nomeCls(S.cls, S.ap)} de ${deEl(S.el)}, <i>nível ${S.nivel}</i></small></span><strong>1847</strong></li></ol>`;
// COLEÇÃO na mochila: uma capa por passe; dentro, o que veio dele. Um toque veste ou tira
const CURTO = { roupa: 'Eclipse', moldura: 'Moldura', gato: 'Gato', arma: 'Arma', disco: 'Disco', nome: 'Nome', golpe: 'Golpe', sol: 'Sol' }, NOME_GRATIS = { titulo: 'Título', cabelo: 'Cabelo', aura: 'Aura' }; let lxUlt = '', mPasse = 0;
const corViol = k => APAR.CORES[1][1].findIndex(l => l[2] === k) + 1, usaGratis = R => R.t === 'titulo' ? S.uso.t === R.k : R.t === 'aura' ? S.uso.v === R.k : APAR.de(S.cls, S.ap)[2] === corViol(R.k);
function colecao(C) {
  const pago = (rede ? rede.pago() : PASSE.vende === 'previa' && S.passe.pago ? PASSE.TEMPORADA : 0) === C.t, G = C.gratis.map(R => ({ id: R.k, i: R.i, nome: R.t === 'titulo' ? `Título ${PROVAS.TITULOS[R.k].nome}` : PREMIO_PASSE[R.t][1](R.k), curto: NOME_GRATIS[R.t], tem: S.provas.includes(R.k), usa: usaGratis(R), fig: R.t === 'titulo' ? img('coroa') : `<canvas width="44" height="46" data-g="${R.t}"></canvas>`, txt: PREMIO_PASSE[R.t][2] }));
  const L = Object.keys(LUXO).filter(k => LUXO[k].t === C.t && (pago || S.luxo.tem.includes(k))).map(k => ({ id: k, i: LUXO[k].i, nome: LUXO[k].nome, curto: CURTO[k], tem: S.luxo.tem.includes(k), usa: usaLuxo(k), fig: htmlFigLuxo(k, 'Nome'), txt: LUXO[k].txt })); return { G, L, todos: [...G, ...L] };
}
function htmlLuxo() { return `<div class="capas" data-lx>${PASSE.PASSES.map(C => { const l = colecao(C).todos; return `<button class="capa" id="cp-${C.t}" data-m="passe" data-v="${C.t}"><canvas class="cdisco" width="44" height="44"></canvas><span><b>${C.nome}</b><small>Temporada ${C.t}</small><small>${l.filter(x => x.tem).length} de ${l.length} visuais</small></span>${img('dir')}</button>`; }).join('')}</div>`; }
function htmlColecao() {
  const C = PASSE.PASSES.find(C => C.t === mPasse), { G, L, todos } = colecao(C), u = todos.find(x => x.id === lxUlt), q = l => `<div class="quad">${l.map(x => `<button id="lx-${x.id}" data-m="luxo" data-v="${x.id}" aria-pressed="${x.usa && x.tem}" class="${x.tem ? '' : 'falta'}" aria-label="${x.nome}, ${!x.tem ? x.i ? `nível ${x.i} do passe` : 'pegue no passe' : x.usa ? 'em uso' : 'guardado'}"><span class="fig">${x.fig}</span><b>${x.tem ? x.curto : x.i ? `Nível ${x.i}` : 'Pegar'}</b>${!x.tem ? img('cadeado') : x.usa ? img('feito') : ''}</button>`).join('')}</div>`;
  return `<div class="ptopo" data-lx><button class="b2" id="cp-volta" data-m="passe" data-v="0" aria-label="Voltar para Visual">${img('esq')}</button><span><b>${C.nome}</b><small>Temporada ${C.t}, ${todos.filter(x => x.tem).length} de ${todos.length} visuais</small></span></div><div class="mver"><canvas id="mcv" width="44" height="46" role="img" aria-label="Seu herói"></canvas><p role="status" class="lxs">${u ? `<b>${u.nome}</b><br>${!u.tem ? u.i ? `Libera no nível ${u.i} do passe` : 'Já é sua: pegue no passe, aba Pago' : u.txt}` : '<b>Sua coleção</b><br>Toque para usar ou tirar'}</p></div><h3>Grátis</h3>${q(G)}${L.length ? `<h3>Pago</h3>${q(L)}` : ''}${S.luxo.tem.includes('moldura') && !rede ? `<p>Exemplo de como fica a sua linha no ranking:</p>${linhaMold()}` : ''}`;
}
function pintaMochilaLuxo() {
  const cx = $('#painel'); pintaLuxo(cx, S.cls, S.el, S.ap); const r = cx.querySelector('.rmini'); if (r) r.getContext('2d').drawImage(boneco(vestir(S.cls, S.el, visualLuxo(S.luxo.usa, S.cls, S.ap), S.ap), 'd', 0), 0, 0); for (const c of cx.querySelectorAll('.cdisco')) c.getContext('2d').drawImage(desenhoDisco(), 0, 0);
  for (const c of cx.querySelectorAll('canvas[data-g]')) figuraGratis(c, c.dataset.g, S.cls, S.el, S.ap);
}
function clicaColecao(v) { mPasse = +v; lxUlt = ''; refazMochila(mPasse ? 'cp-volta' : 'cp-1'); $('#painel').scrollTop = 0; $('#painel .cx').scrollTop = 0; }
function clicaLuxo(k) {
  lxUlt = k; const R = PASSE.PASSES.flatMap(C => C.gratis).find(R => R.k === k); if (R ? !S.provas.includes(k) : !S.luxo.tem.includes(k)) return refazMochila('lx-' + k); if (torre || chefe.ativo) return aviso('Troque fora da luta');
  if (R) { if (R.t !== 'cabelo') return trocaUso(R.t === 'titulo' ? 'tit' : 'aura', k); const ap = [...APAR.de(S.cls, S.ap)]; ap[2] = usaGratis(R) ? 0 : corViol(k); return trocaApar(ap); }
  if (rede) return rede.envia({ t: 'luxo', o: 'usa', k }); trocaLuxo(k); som('bloqueio'); if (heroi) { criarHeroi(); desenharHeroi(); } salvar(); refazLoja('lx-' + k);
}
