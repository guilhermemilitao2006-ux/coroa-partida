// VISUAIS PAGOS do passe: roupa, gato, disco, brilho, nome, moldura e golpe. Só mudam o desenho, nunca a força, o alcance ou o que se vê do perigo.
// Ainda sem venda: PASSE.vende (passe.js) fica desligado no jogo e só a prévia liga. Falta o online mostrar isto aos outros e o servidor guardar a compra.
const LUXO = {
  roupa: { nome: 'Roupa do Eclipse', i: 1, grupo: 'roupa', txt: 'Fica por cima da veste que você usa' }, moldura: { nome: 'Moldura no ranking', i: 3, txt: 'Destaca a sua linha' }, gato: { nome: 'Gato da Noite', i: 5, txt: 'Segue você por todo o reino' }, arma: { nome: 'Brilho na arma', i: 8, txt: 'A arma fica dourada e solta faíscas' },
  disco: { nome: 'Disco do Eclipse', i: 11, txt: 'Um eclipse atrás de você' }, nome: { nome: 'Nome dourado', i: 14, txt: 'O seu nome brilha em cima do herói' }, golpe: { nome: 'Golpe de brasa', i: 17, txt: 'O ataque comum solta brasas' }, sol: { nome: 'Roupa do Sol', i: 20, grupo: 'roupa', txt: 'A roupa clara de quem terminou o passe' },
};
const novoLuxo = () => ({ tem: [], usa: [] }), usaLuxo = k => S.luxo.usa.includes(k);
function trocaLuxo(k, liga = !usaLuxo(k)) { const L = S.luxo, g = LUXO[k].grupo; if (!L.tem.includes(k)) return; L.usa = L.usa.filter(q => q !== k && !(liga && g && LUXO[q].grupo === g)); if (liga) L.usa.push(k); }

// ---------- cores das roupas. Cada classe veste a sua
const PANO = {
  roupa: { t: { roupa: '#33264f', roupa2: '#1a1330', peito: '#ff9a2e', detalhe: '#ffc04a', det2: '#e0641e', bota: '#1a1330', calca: '#241a3c', ombro: '#4a3a70', capa: '#e0641e', capa2: '#8f3414', elmo: '#4a3a70', elmo2: '#2a1f48', chapeu: '#33264f', chapeu2: '#1a1330', capuz: '#3d2f60', capuz2: '#221838', mascara: '#ff9a2e' }, cavaleiro: { roupa: '#4a3a70', roupa2: '#2a1f48', ombro: '#ffb43a' }, barbaro: { peito: '#33264f', calca: '#33264f' } },
  sol: { t: { roupa: '#fff0c8', roupa2: '#e0b45a', peito: '#e8502a', detalhe: '#ffb01e', det2: '#e8502a', bota: '#b8641e', calca: '#d89a3a', ombro: '#ffd24a', capa: '#e8502a', capa2: '#a02c1a', elmo: '#ffd24a', elmo2: '#c8861e', chapeu: '#fff0c8', chapeu2: '#e0b45a', capuz: '#fff0c8', capuz2: '#e0b45a', mascara: '#e8502a' }, cavaleiro: {}, barbaro: { peito: '#fff0c8', calca: '#e8502a' } },
};
const ouroArma = { lamina: '#ffc83a', guarda: '#e0641e', haste: '#b8641e', orbe: '#ffe27a' };
// peças que mudam no desenho do herói. ks: quais visuais estão ligados
function visualLuxo(ks, cls, ap) { const r = ks.find(k => LUXO[k]?.grupo === 'roupa'), o = {}; if (r) { Object.assign(o, PANO[r].t, PANO[r][cls]); if (cls === 'barbaro' && !APAR.de(cls, ap)[0]) delete o.roupa, delete o.roupa2; } if (ks.includes('arma')) Object.assign(o, ouroArma); return o; }
const chaveLuxo = ks => ks.filter(k => k === 'arma' || LUXO[k].grupo === 'roupa').sort().join('+');

let telaDisco, texDisco, folhaGato; const DISCO_GEO = new THREE.PlaneGeometry(44 / 16, 44 / 16);
function desenhoDisco() { if (telaDisco) return telaDisco; const c = tela(44, 44), g = c.getContext('2d'); for (let y = 0; y < 44; y++) for (let x = 0; x < 44; x++) { const d = Math.hypot(x + .5 - 22, y + .5 - 22), a = Math.atan2(y - 21.5, x - 21.5), r = 15 + 1.8 * Math.sin(a * 9), cor = d < 12 ? '#120c22' : d < 13.4 ? '#fff3c0' : d < r + 1 ? '#ffb43a' : d < r + 3.2 && (x + y) % 2 ? '#e0641e' : ''; if (cor) { g.fillStyle = cor; g.fillRect(x, y, 1, 1); } } return telaDisco = c; }
function gatoNoite() {
  if (folhaGato) return folhaGato; const P0 = { o: '#3d2f60', k: '#ffc04a', w: '#ffb43a' }, F = [['..o......o..', '..oo....oo..', '..oooooooo..', '..okoooko...', '..ooowwoo..o', '...oooooo..o', '..oooooooo.o', '..owwooooooo', '..owwoooooo.', '..oo.oo.oo..'], ['..o......o..', '..oo....oo..', '..oooooooo..', '..okoooko.o.', '..ooowwoo.o.', '...oooooo.o.', '..oooooooo.o', '..owwooooooo', '..owwoooooo.', '...oo..oo...']].map(l => deTexto(l, P0, true)), e = F.map(espelhar), t = F.map(c => tex(c)), te = e.map(c => tex(c)), s = a => [a[0], a[1], a[0], a[1], a[0]];
  return folhaGato = { d: s(t), u: s(t), l: s(t), r: s(te), tela: F[0], w: 14, h: 12 };
}
// herói pronto para um quadrinho de 44 x 46, com os visuais escolhidos
function heroiLuxo(cls, el, ap, ks, dir = 'd', q = 0) { const c = tela(44, 46), g = c.getContext('2d'); if (ks.includes('disco')) g.drawImage(desenhoDisco(), 0, -2); const b = boneco(vestir(cls, el, visualLuxo(ks, cls, ap), ap), dir === 'l' ? 'r' : dir, q); g.drawImage(dir === 'l' ? espelhar(b) : b, 9, 9); return c; }

// ---------- no mundo
function poeDisco(g) { if (g.disco) { g.remove(g.disco); g.disco = null; } if (!usaLuxo('disco')) return; texDisco ||= tex(desenhoDisco()); const m = new THREE.Mesh(DISCO_GEO.clone(), new THREE.MeshBasicMaterial({ map: texDisco, alphaTest: .5 })); m.rotation.x = -.5; m.position.set(0, 1.17, -.79); g.add(m); g.disco = m; }
const pet = { g: null, x: 0, z: 0, trilha: [], anda: 0, dir: 'd' };
function passoLuxo(dt) {
  const dentro = modo !== 'titulo' && modo !== 'criar'; if (!dentro || !usaLuxo('gato') || !heroi) { if (pet.g) { sumir(pet.g); pet.g = null; } } else {
    if (!pet.g) { pet.g = sprite(gatoNoite()); pet.x = P.x; pet.z = P.z; pet.trilha = []; pet.ult = null; }
    // pisa onde você já pisou, então nunca atravessa parede
    const T = pet.trilha, u = pet.ult; if (Math.hypot(P.x - pet.x, P.z - pet.z) > 9) { pet.x = P.x; pet.z = P.z; pet.ult = [P.x, P.z]; T.length = 0; } else if (!u || Math.hypot(P.x - u[0], P.z - u[1]) > .25) T.push(pet.ult = [P.x, P.z]); let v = Math.hypot(P.x - pet.x, P.z - pet.z) > 1.3 || (pet.px === P.x && pet.pz === P.z) ? (3.4 + T.length * .35) * dt : 0; const x0 = pet.x, z0 = pet.z;
    while (v > 0 && T.length) { const [x, z] = T[0], d = Math.hypot(x - pet.x, z - pet.z); if (d <= v) { pet.x = x; pet.z = z; v -= d; T.shift(); } else { pet.x += (x - pet.x) / d * v; pet.z += (z - pet.z) / d * v; v = 0; } }
    // você parou: ele senta do seu lado, onde dá para ver
    if (v > 0 || pet.lado) { const s = [[1.25, .25], [-1.25, .25], [.95, .95], [-.95, .95], [.9, .6], [-.9, .6]].find(([a, b]) => !bate(P.x + a, P.z + b, .15) && !bate(P.x + a / 2, P.z + b / 2, .15)); if (pet.px !== P.x || pet.pz !== P.z) pet.lado = 0; else if (s) { pet.lado = 1; const dx = P.x + s[0] - pet.x, dz = P.z + s[1] - pet.z, d = Math.hypot(dx, dz), k = Math.min(1, 2.6 * dt / (d || 1)); if (d > .02) { pet.x += dx * k; pet.z += dz * k; T.length = 0; } } } pet.px = P.x; pet.pz = P.z;
    const mx = pet.x - x0, andou = Math.hypot(mx, pet.z - z0) > .001; if (Math.abs(mx) > .004) pet.dir = mx > 0 ? 'r' : 'l'; pet.anda += andou ? dt * 9 : dt * 1.2; pose(pet.g, pet.x, pet.z - .05, pet.dir, Math.floor(pet.anda) % 2, andou ? Math.abs(Math.sin(pet.anda * 1.6)) * .12 : 0);
  }
  if (!dentro || !heroi?.visible) return; if (heroi.disco) heroi.disco.rotation.z = reduz ? 0 : Math.sin(tempo * .8) * .12;
  if (usaLuxo('arma') && Math.random() < dt * 9) part(P.x + rnd(.75, -.75), rnd(.9, .3), P.z + .15, ['#ffe27a', '#ffc83a', '#fff'], 1, { vy: .8, g: -.4, vel: .15, vida: .5, tam: .09 });
}
const corGolpe = cor => usaLuxo('golpe') ? '#ff7a1e' : cor;
function brasas(al) { if (!usaLuxo('golpe')) return; for (let i = -2; i <= 2; i++) { const a = Math.atan2(P.fx, P.fz) + i * .42; part(P.x + Math.sin(a) * al * .8, .7, P.z + Math.cos(a) * al * .8, ['#ff7a1e', '#ffc83a', '#fff3a0', '#e0341e'], 3, { vel: 1.8, vy: 2, vida: .45 }); } }
function nomeLuxo() { if (!usaLuxo('nome') || modo !== 'jogo' || !heroi?.visible) return; const [x, y] = naTela(P.x, usaLuxo('disco') ? 2.95 : 2.3, P.z), b = Math.sin(tempo * 3) > .8; texto2(S.nome || nomeCls(S.cls, S.ap), x, y, b ? '#fff3c0' : '#ffc83a', 15); }

// ---------- telas: desenho de cada visual e a parte dele na mochila
function figuraLuxo(c, k, cls, el, ap) {
  const g = c.getContext('2d'); g.clearRect(0, 0, 44, 46); if (k === 'gato') { g.imageSmoothingEnabled = false; return void g.drawImage(gatoNoite().tela, 1, 5, 42, 36); }
  if (k === 'golpe') { const b = boneco(vestir(cls, el, {}, ap), 'r', 4); for (let y = 0; y < 46; y++) for (let x = 0; x < 44; x++) { const d = Math.hypot(x - 14, y - 26), a = Math.atan2(y - 26, x - 14); if (Math.abs(a) < 1.25 && d > 19 && d < 28) { g.fillStyle = d > 26 ? '#e0341e' : d > 22 ? '#ff7a1e' : '#ffe27a'; g.fillRect(x, y, 1, 1); } } g.drawImage(b, 0, 9); for (const [x, y] of [[34, 6], [40, 14], [41, 36], [33, 43]]) { g.fillStyle = '#ffc83a'; g.fillRect(x, y, 2, 2); } return; }
  g.drawImage(heroiLuxo(cls, el, ap, [k]), 0, 0); if (k === 'arma') { g.fillStyle = '#fff3a0'; for (const [x, y] of [[8, 27], [37, 25], [39, 36], [5, 37], [35, 41]]) { g.fillRect(x, y - 1, 1, 3); g.fillRect(x - 1, y, 3, 1); } }
}
const htmlFigLuxo = (k, nome) => k === 'nome' ? `<em class="dourado">${limpo(nome)}</em>` : k === 'moldura' ? '<span class="mold">3</span>' : `<canvas width="44" height="46" data-l="${k}"></canvas>`;
const pintaLuxo = (cx, cls, el, ap) => { for (const c of cx.querySelectorAll('canvas[data-l]')) figuraLuxo(c, c.dataset.l, cls, el, ap); };
const nomeMeu = () => S.nome || nomeCls(S.cls, S.ap);
// uma linha do ranking como os outros veriam
const linhaMold = () => `<ol class="forcas"><li class="eu${usaLuxo('moldura') ? ' moldado' : ''}"><span class="pos">3</span><canvas width="26" height="34" class="rmini"></canvas><span><b${usaLuxo('nome') ? ' class="dourado"' : ''}>${limpo(nomeMeu())}</b><small>${nomeCls(S.cls, S.ap)} de ${deEl(S.el)}, <i>nível ${S.nivel}</i></small></span><strong>1847</strong></li></ol>`;
function htmlLuxo() { const T = S.luxo.tem; return !T.length ? '' : `<h3>Visuais do passe</h3><div class="itens luxo">${Object.keys(LUXO).filter(k => T.includes(k)).map(k => { const e = usaLuxo(k); return `<div class="${e ? 'mudou' : ''}"><span class="fig">${htmlFigLuxo(k, 'Nome')}</span><span><b>${LUXO[k].nome}</b><small>${LUXO[k].txt}</small></span><button id="lx-${k}" data-m="luxo" data-v="${k}" class="${e ? 'em' : 'eq'}">${e ? 'Tirar' : 'Usar'}</button></div>`; }).join('')}</div>${T.includes('moldura') ? `<p>Exemplo de como fica a sua linha no ranking:</p>${linhaMold()}` : ''}`; }
function pintaMochilaLuxo() { const cx = $('#painel'); pintaLuxo(cx, S.cls, S.el, S.ap); const r = cx.querySelector('.rmini'); if (r) r.getContext('2d').drawImage(boneco(vestir(S.cls, S.el, visualLuxo(S.luxo.usa, S.cls, S.ap), S.ap), 'd', 0), 0, 0); }
function clicaLuxo(k) { if (torre || chefe.ativo) return aviso('Troque fora da luta'); trocaLuxo(k); som('bloqueio'); if (heroi) { criarHeroi(); desenharHeroi(); } salvar(); refazLoja('lx-' + k); }
