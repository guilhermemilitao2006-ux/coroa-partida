// REGRAS: controles, combate, inimigos, chefe, missões, interface e salvamento.
const $ = s => document.querySelector(s), PI = Math.PI, rnd = (a = 1, b = 0) => b + Math.random() * (a - b), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), lim = (v, a, b) => Math.max(a, Math.min(b, v));
// dois personagens no modo solo, cada um com o seu jogo salvo. vaga: qual está em uso agora
const CHAVES = ['coroa-partida-v1', 'coroa-partida-v1-b'], CHAVE_VAGA = 'coroa-vaga-v1'; let vaga = 0, vagaNova = 0; try { vaga = localStorage.getItem(CHAVE_VAGA) === '1' ? 1 : 0; } catch { }
const usaVaga = v => { vaga = v; try { localStorage.setItem(CHAVE_VAGA, v); } catch { } };
const NOVO = () => ({ ap: null, cls: 'cavaleiro', el: 'raio', nivel: 1, ren: 0, xp: 0, hp: 0, moedas: 0, pocoes: 1, arma: 0, vidaMax: 0, atk: 1, energia: 100, regen: 7, vel: 1, poder: 1, crit: .08, selos: [], feitos: [], falou: 0, gato: 0, chefe: 0, fim: 0, presos: [], golem: 0, fim2: 0, caldeiroes: [], cuca: 0, fim3: 0, retratos: [], rei: 0, fim4: 0, provas: [], uso: PROVAS.novoUso(), cp: 'vila', tempo: 0, mortes: 0, peixes: {}, dia: { d: 0, q: [0, 0, 0], c: [0, 0], ok: [0, 0, 0, 0], t: [0, 0, 0, 0] }, passe: PASSE.novo(), luxo: novoLuxo(), torre: { max: 0 }, pvp: null, gig: 0, sem: { n: 0, t: 0 }, tItens: [], azuis: 0, furias: 0, penas: 0, itens: [], eq: { arma: '', corpo: '', anel: '' }, pts: 0, st: { forca: 0, vital: 0, espirito: 0, elem: 0, agil: 0, sorte: 0 } });
let fantasma = null, recado = null; /* de quem é o golpe que está sendo desenhado, quando é de outro jogador; e o meu golpe, a caminho dos outros (junto.js) */
const agenda = [], depois = (s, f) => agenda.push({ s, f });   // ações marcadas para daqui a s segundos de jogo
let torre = null, rede = null;   // torre: luta em andamento; rede: conexão do modo online
let S = NOVO(), modo = 'titulo', tempo = 0, congelar = 0, tremor = 0, pausaIA = 0;
const lerSave = (v = vaga) => { try { return JSON.parse(localStorage.getItem(CHAVES[v])); } catch { return null; } };
const salvar = () => { if (rede) return rede.guarda(); /* online quem guarda é o servidor */ try { localStorage.setItem(CHAVES[vaga], JSON.stringify(S)); } catch { } };

// ---------- vídeo ----------
const cv = $('#jogo'), fx = $('#fx'), G2 = fx.getContext('2d');
const rd = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.BasicShadowMap;
const cam = new THREE.PerspectiveCamera(28, 1, 1, 90), INC = .92; let vw = 1, vh = 1, camD = 30, zLuta = 1.18; const foco = { x: 24, z: 76 };
function tamanho() {
  vw = innerWidth; vh = innerHeight; const dpr = Math.min(3, devicePixelRatio || 1), s = Math.max(1, Math.round(lim(Math.min(vw, vh) / 250, 1.5, 6) * dpr) / dpr);
  const w = Math.ceil(vw / s), h = Math.ceil(vh / s); rd.setPixelRatio(1); rd.setSize(w, h, false); cam.aspect = w / h; 
  // no celular a barra cobre a parte de baixo: sobe a imagem e afasta um pouco a câmera nas lutas, para o herói não sumir
  const cel = !document.body.classList.contains('toque') ? 0 : vh > vw && vw <= 700 ? .1 : vh <= 480 ? .07 : 0; zLuta = cel ? cel > .08 ? 1.3 : 1.42 : 1.18; if (cel) cam.setViewOffset(w, h, 0, Math.round(h * cel), w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix();
  camD = lim(h / 17, 12, 18) * .5 / Math.tan(14 * PI / 180); fx.width = vw * dpr; fx.height = vh * dpr; G2.setTransform(dpr, 0, 0, dpr, 0, 0);
}
const hemi = new THREE.HemisphereLight(0xffffff, 0x8a86b8, .62), sol = new THREE.DirectionalLight(0xfff2d0, .62);
sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 60 }); sol.shadow.bias = -.002;
cena.add(hemi, sol, sol.target); cena.fog = new THREE.Fog(0xbfe6ff, 30, 60); cena.background = new THREE.Color(0xbfe6ff);
const CLIMA = { outono: ['#fff0dc', '#ffe0a0', '#e8c890', .66, .6], praia: ['#ffffff', '#fff2c8', '#8fdcf2', .7, .64], castelo: ['#b8a8e8', '#ffd0a0', '#0e0918', .7, .46], casteloL: ['#fff0e0', '#ffe8b0', '#2a2040', .74, .62], pesadelo: ['#c8a8f0', '#ffb0c8', '#1a0c2c', .66, .5], torre: ['#ffffff', '#ffe8d0', '#120a22', .66, .5], vila: ['#ffffff', '#fff0cc', '#a9dcf5', .66, .6], mata: ['#a9d0e8', '#ffe2b0', '#2c5a63', .6, .5], arena: ['#b9a0ee', '#ffc0a0', '#2e2148', .62, .5], mina: ['#a9b8f0', '#c8d4ff', '#0a0f26', .72, .42], pantano: ['#b4d4b4', '#e4e0a8', '#34504a', .66, .46], pantanoL: ['#eaffe0', '#fff0c0', '#86bc9c', .68, .6], livre: ['#eaffea', '#fff0c0', '#8fd6c0', .68, .62] };
const alvoCor = new THREE.Color(), CENARIOS = {}; let cenAgora = '';
function trocarCenario() { const k = foco.z > RY - 10 ? 'praia' : foco.z > CY - 10 ? 'castelo' : foco.z > PY - 12 ? 'pantano' : foco.z > 97 ? 'mina' : 'sup'; if (k === cenAgora) return; cenAgora = k; for (const r in CENARIOS) for (const o of CENARIOS[r]) o.visible = r === k; }
function clima(dt) {
  trocarCenario();
  const k = pesa ? 'pesadelo' : foco.z > RY - 10 && !torre ? 'praia' : foco.z > CY - 10 && !torre ? S.fim4 ? 'casteloL' : 'castelo' : foco.z > PY - 12 ? S.cuca ? 'pantanoL' : 'pantano' : foco.z > TY - 4 ? 'torre' : foco.z > 97 ? 'mina' : foco.z > 57 ? 'vila' : foco.x > 47 ? 'outono' : S.chefe ? 'livre' : foco.z < 20.5 ? 'arena' : 'mata', c = CLIMA[k], a = 1 - Math.exp(-dt * 1.8);
  hemi.color.lerp(alvoCor.set(c[0]), a); sol.color.lerp(alvoCor.set(c[1]), a); cena.fog.color.lerp(alvoCor.set(c[2]), a); cena.background.copy(cena.fog.color); hemi.intensity += (c[3] - hemi.intensity) * a; sol.intensity += (c[4] - sol.intensity) * a;
}

// ---------- som ----------
let AC, mestre, mudo = false, musT = 0, musI = 0, musica = '';
function ligarSom() { if (AC) { AC.resume(); return; } try { AC = new (window.AudioContext || webkitAudioContext)(); mestre = AC.createGain(); mestre.gain.value = mudo ? 0 : .5; mestre.connect(AC.destination); musT = AC.currentTime + .1; } catch { } }
function nota(f, t, d, tipo = 'square', v = .1, f2) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(mestre); o.start(t); o.stop(t + d); }
function chiado(d, v, fq = 1200) { if (!AC) return; const b = AC.createBuffer(1, AC.sampleRate * d, AC.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length); const s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); f.frequency.value = fq; g.gain.value = v; s.buffer = b; s.connect(f).connect(g).connect(mestre); s.start(); }
const SOM = {
  golpe: () => chiado(.12, .25, 2600), flecha: () => { chiado(.07, .22, 5000); nota(900, AC.currentTime, .07, 'triangle', .08, 400); }, grito: () => { nota(150, AC.currentTime, .45, 'sawtooth', .16, 75); chiado(.35, .3, 900); }, acerto: () => { nota(220, AC.currentTime, .1, 'square', .12, 90); chiado(.08, .3); }, magia: () => nota(700, AC.currentTime, .16, 'triangle', .16, 1300), dano: () => nota(180, AC.currentTime, .25, 'sawtooth', .14, 60),
  moeda: () => { nota(988, AC.currentTime, .07, 'square', .06); nota(1319, AC.currentTime + .07, .15, 'square', .06); }, nivel: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, AC.currentTime + i * .09, .2, 'square', .09)), cura: () => [660, 880, 1175].forEach((f, i) => nota(f, AC.currentTime + i * .07, .2, 'triangle', .14)),
  raio: () => { chiado(.35, .5, 4000); nota(1400, AC.currentTime, .25, 'sawtooth', .08, 80); }, fogo: () => chiado(.5, .55, 700), agua: () => { chiado(.5, .3, 1500); nota(400, AC.currentTime, .4, 'sine', .15, 900); }, bloqueio: () => { nota(1200, AC.currentTime, .12, 'square', .1, 700); }, fala: () => nota(rnd(520, 440), AC.currentTime, .03, 'square', .025), some: () => nota(300, AC.currentTime, .2, 'sine', .2, 1200), quebra: () => { chiado(.6, .7, 500); nota(90, AC.currentTime, .4, 'square', .2, 40); }, porta: () => nota(110, AC.currentTime, .6, 'sawtooth', .12, 220), clique: () => nota(660, AC.currentTime, .05, 'square', .06),
  nota: () => { const f = [523, 587, 659, 784, 880][Math.random() * 5 | 0]; nota(f, AC.currentTime, .22, 'triangle', .16); nota(f * 1.5, AC.currentTime + .05, .18, 'triangle', .08); }, tiro: () => { chiado(.12, .45, 1800); nota(260, AC.currentTime, .09, 'square', .12, 70); }, estalo: () => { chiado(.05, .5, 6500); nota(1400, AC.currentTime, .05, 'square', .06, 300); },
};
const som = n => { if (fantasma && !ouveFantasma()) return; if (AC && !mudo) SOM[n](); };
const MUS = { // graus de escala; '.' = silêncio
  praia: { bpm: 116, m: 'g...e.g.a...g...e...d.e.g.......a...c5..a.g...e...d...c...d.......', b: 'c2..g2..a2..e2..f2..c2..d2..g2..' }, vila: { bpm: 104, m: 'e.g.a.g.e.d.c...d.e.g.e.d.....e.g.a.c5.a.g.e...d.c.d.e.c.....', b: 'c2..g2..a2..e2..f2..c2..g2..g2..' }, mata: { bpm: 88, m: 'a...c5...b...e...a...g...e.......f...a...g...d...e...........', b: 'a2..e2..f2..c2..d2..a2..e2..e2..' }, mina: { bpm: 76, m: 'd.....f...a.....g...e.....c.......d.....a4...c5.....b...a.........', b: 'd2..d2..c2..c2..d2..f2..g2..a2..' }, pantano: { bpm: 70, m: 'e...f...e.....b3....c...d...c.....a3....e...g...f.....d...e...........', b: 'e2..e2..f2..f2..a2..a2..b2..e2..' }, castelo: { bpm: 82, m: 'd...a...f...e...d...a4...a#', b: 'd2..a2..f2..a2..' }, chefe: { bpm: 150, m: 'a.a.c5.a.d5.c5.a.g.a.a.e5.d5.c5.b.a.g.', b: 'a2a2a2a2f2f2f2f2g2g2g2g2e2e2e2e2' },
};
const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, freq = (n, o) => 261.63 * 2 ** (SEMI[n] / 12 + o - 4);
for (const k in MUS) { MUS[k].M = [...MUS[k].m.matchAll(/([a-g])(\d)?|\./g)].map(x => x[1] ? freq(x[1], +(x[2] || 4)) : 0); MUS[k].B = [...MUS[k].b.matchAll(/([a-g])(\d)|\./g)].map(x => x[1] ? freq(x[1], +x[2]) : 0); }
function tocar() {
  if (!AC || AC.state !== 'running') return; const q = chefe.ativo || (torre && !torre.fim) ? 'chefe' : foco.z > RY - 10 && !torre ? reiP?.est && reiP.est !== 'calmo' && reiP.hp > 0 ? 'chefe' : 'praia' : foco.z > CY - 10 && !torre ? 'castelo' : foco.z > PY - 12 ? 'pantano' : foco.z > 97 ? 'mina' : foco.z > 57 || foco.x > 47 || S.chefe ? 'vila' : 'mata'; if (q !== musica) { musica = q; musI = 0; }
  if (musT < AC.currentTime - .3) musT = AC.currentTime; const m = MUS[musica], p = 30 / m.bpm;
  while (musT < AC.currentTime + .2) { const f = m.M[musI % m.M.length], b = m.B[musI % m.B.length]; if (f) nota(f, musT, p * 1.8, 'square', .035); if (b) nota(b, musT, p * 1.9, 'triangle', .13); musI++; musT += p; }
}

// ---------- partículas e efeitos ----------
const NP = 560, pm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), NP), PT = [], O3 = new THREE.Object3D(), C3 = new THREE.Color(); pm.frustumCulled = false; for (let i = 0; i < NP; i++) { PT.push({ v: 0 }); pm.setColorAt(i, C3.set('#fff')); } cena.add(pm); let pi = 0;
function part(x, y, z, cor, n = 8, o = {}) { if (fantasma) n = Math.ceil(n * .6); for (let i = 0; i < n; i++) { const p = PT[pi]; C3.set(Array.isArray(cor) ? cor[Math.random() * cor.length | 0] : cor); pm.setColorAt(pi, C3); pi = (pi + 1) % NP; const a = rnd(6.28), s = rnd(o.vel || 3); Object.assign(p, { x: x + rnd(o.area || .2, -(o.area || .2)), y: y + rnd(.2, -.2), z: z + rnd(o.area || .2, -(o.area || .2)), vx: Math.sin(a) * s, vz: Math.cos(a) * s, vy: o.vy ?? rnd(4, 1), g: o.g ?? 9, v: o.vida || rnd(.7, .3), t: o.tam || .13 }); p.m = p.v; } pm.instanceColor.needsUpdate = true; }
function atualizarPart(dt) { for (let i = 0; i < NP; i++) { const p = PT[i]; if (p.v > 0) { p.v -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y = Math.max(.05, p.y + p.vy * dt); p.z += p.vz * dt; O3.position.set(p.x, p.y, p.z); O3.scale.setScalar(p.v > 0 ? p.t * Math.min(1, p.v / p.m * 1.6) : 0); } else O3.scale.setScalar(0); O3.updateMatrix(); pm.setMatrixAt(i, O3.matrix); } pm.instanceMatrix.needsUpdate = true; }
const efeitos = [];
function anel(x, z, r, cor, vida = .4, o = {}) { const g = o.arco ? new THREE.RingGeometry(r * .55, r, 14, 1, -o.arco / 2, o.arco) : new THREE.RingGeometry(o.cheio ? 0 : r * .82, r, 24), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: o.op || .85, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -PI / 2; if (o.ang !== undefined) m.rotation.z = o.ang; m.position.set(x, o.y || .08, z); cena.add(m); const e = { m, v: vida, t: vida, cresce: o.cresce, op: o.op || .85, fim: o.fim, pisca: o.pisca, seg: o.seg, fixo: o.fixo }; efeitos.push(e); return e; }
function raioEntre(a, b, cor = '#fff6b8') { const n = 6; let p = [a.x, a.y ?? .9, a.z]; for (let i = 1; i <= n; i++) { const k = i / n, d = i < n ? .35 : 0, q = [a.x + (b.x - a.x) * k + rnd(d, -d), (a.y ?? .9) + ((b.y ?? .9) - (a.y ?? .9)) * k + rnd(d, -d), a.z + (b.z - a.z) * k + rnd(d, -d)]; const L = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), m = new THREE.Mesh(new THREE.BoxGeometry(.11, .11, L), new THREE.MeshBasicMaterial({ color: i % 2 ? cor : '#ffd83d' })); m.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); m.lookAt(...q); cena.add(m); efeitos.push({ m, v: .2, t: .2 }); p = q; } }
function sumir(m) { cena.remove(m); m.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
function atualizarEfeitos(dt) { for (let i = efeitos.length - 1; i >= 0; i--) { const e = efeitos[i]; e.v -= dt; const k = lim(e.v / e.t, 0, 1); if (e.passa) e.fant ? comoOutro(e.fant, () => e.passa(1 - k)) : e.passa(1 - k); if (e.cresce) e.m.scale.setScalar(1 + (1 - k) * e.cresce); if (e.seg) e.m.position.set(e.seg.x, e.m.position.y, e.seg.z); if (e.m.material.transparent && !e.passa) e.m.material.opacity = e.pisca ? e.op * (.55 + .45 * Math.sin(e.v * 26)) : e.fixo ? e.op : e.op * k; if (e.v <= 0) { sumir(e.m); efeitos.splice(i, 1); if (e.fim) daVezDe(e, e.fim); } } }
const textos = []; const flutua = (x, y, z, t, cor = '#fff', g = 18) => fantasma || textos.push({ x, y, z, t, cor, v: .9, g });
function naTela(x, y, z) { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * vw, (1 - v.y) / 2 * vh]; }

// ---------- sprites ----------
const geoS = {}, sombraG = new THREE.CircleGeometry(.42, 10), sombraM = new THREE.MeshBasicMaterial({ color: 0x120c20, transparent: true, opacity: .32, depthWrite: false });
function sprite(f, esc = 1) {
  const k = f.w + 'x' + f.h; const geo = geoS[k] || (geoS[k] = new THREE.PlaneGeometry(f.w / 16, f.h / 16).translate(0, f.h / 32 - .1, 0));
  const g = new THREE.Group(), m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: f.d[0], alphaTest: .5 })); m.rotation.x = -.5; m.scale.set(esc, esc * 1.06, esc); g.add(m);
  const s = new THREE.Mesh(sombraG, sombraM); s.rotation.x = -PI / 2; s.position.y = .03; s.scale.setScalar(esc * f.w / 26); g.add(s); g.corpo = m; g.f = f; g.sombra = s; cena.add(g); return g;
}
function pose(g, x, z, dir, q, y = 0) { g.position.set(x, 0, z); g.corpo.position.y = y; const t = g.f[dir][q]; if (g.corpo.material.map !== t) g.corpo.material.map = t; }
const dirDe = (x, z) => Math.abs(x) > Math.abs(z) * 1.05 ? (x > 0 ? 'r' : 'l') : z > 0 ? 'd' : 'u';

// ---------- movimento ----------
const bate = (x, z, r, voa) => { for (const a of [-r, r]) for (const b of [-r, r]) { const c = em(x + a, z + b); if (c === 1 || (c === 2 && !voa)) return true; } return false; };
function mover(e, dx, dz, r = .28) { if (!bate(e.x + dx, e.z, r)) e.x += dx; else if (dz === 0 && dx) for (const s of [.12, -.12]) if (!bate(e.x + dx, e.z + s * 3, r) && !bate(e.x, e.z + s, r)) { e.z += s * .5; break; } if (!bate(e.x, e.z + dz, r)) e.z += dz; else if (dx === 0 && dz) for (const s of [.12, -.12]) if (!bate(e.x + s * 3, e.z + dz, r) && !bate(e.x + s, e.z, r)) { e.x += s * .5; break; } }

// ---------- jogador ----------
const P = { x: 24, z: 80, fx: 0, fz: -1, inv: 0, hp: 1, en: 100, atq: 0, cdDef: 0, bolha: 0, chamas: 0, chuva: 0, bloq: 0, combo: 0, cdPoder: 0, esp: 0, anda: 0 };
let heroi, silhueta;
const vidaMax = () => torre?.num ? torre.num.hp : CLASSES[S.cls].hp + Math.round(S.vidaMax) + (S.nivel - 1) * 6 + Math.round(bonus('vida')), ataque = () => torre?.num ? torre.num.atk : CLASSES[S.cls].atk * (1 + (S.nivel - 1) * .08) * S.atk * (1 + S.arma * .22) * (1 + bonus('dano')) * (P.furia > 0 ? 1.35 : 1), xpProx = () => Math.round(30 * S.nivel ** 1.35);
let frenteK = '', frenteF = null; const deFrente = () => { const k = [S.cls, S.el, S.ap, usando('arma'), usando('corpo'), S.luxo.usa].join(); if (k !== frenteK) { frenteK = k; frenteF = boneco(vestir(S.cls, S.el, { ...visual(), ...visualLuxo(S.luxo.usa, S.cls, S.ap) }, S.ap), 'd', 0); } return frenteF; }; /* o herói de frente: o rosto do canto e o retrato da pausa */
function criarHeroi() {
  if (heroi) sumir(heroi); heroi = formaDe(P) ? sprite(folhaBicho(formaDe(P)), P.corvo > 0 ? 1.15 : 1.45) : sprite(folha(S.cls, S.el, { ...visual(), ...visualLuxo(S.luxo.usa, S.cls, S.ap) }, usando('arma') + usando('corpo') + chaveLuxo(S.luxo.usa), S.ap)); poeDisco(heroi); if (!formaDe(P)) poeCostas(heroi, skinDos(S.luxo.usa, S.cls));
  silhueta = new THREE.Mesh(heroi.corpo.geometry, new THREE.MeshBasicMaterial({ map: heroi.f.d[0], alphaTest: .5, color: 0x9fb8ff, transparent: true, opacity: .45, depthFunc: THREE.GreaterDepth, depthWrite: false })); silhueta.rotation.copy(heroi.corpo.rotation); silhueta.scale.copy(heroi.corpo.scale); silhueta.renderOrder = 5; heroi.add(silhueta); poeAura(heroi, S.uso.v);
}
const PONTOS = { praia: [40.4, RY + 37.6], castelo: [25.6, CY + 72.6], mina: [24, MY + 74], pantano: [27, PY + 28.6], vila: [24, 78], mata: [24, 37], bosque: [64.4, 48.4] };
function renascer() { [P.x, P.z] = PONTOS[S.cp] || PONTOS.vila; P.fx = 0; P.fz = -1; P.hp = vidaMax(); P.en = S.energia; P.inv = 1.5; limparVenenos(); P.atq = P.bolha = P.chamas = P.chuva = P.bloq = P.dash = P.furia = P.preso = P.dura = P.canto = P.urso = P.vx = P.vz = 0; foco.x = P.x; foco.z = P.z; }
const protegido = e => e.selo && e.guardas.some(g => g.hp > 0);
// ponto: golpes que caem num lugar aceitam o lugar escolhido na mira do celular
function mirar(alc, cone, ponto) { if (fantasma) return miraFantasma(); const m = escolheAlvo(alc, cone, ponto); return recado ? anotaMira(m) : m; }
function escolheAlvo(alc, cone, ponto) { if (mira) { P.fx = mira.fx; P.fz = mira.fz; if (ponto) { const d = distMira(alc, mira.d); return { x: P.x + P.fx * d, z: P.z + P.fz * d }; } cone = .93; } else if (torre?.duelo) cone = -1.1; let m = null, md = alc; for (const e of alvos()) { if (e.hp <= 0 || protegido(e)) continue; const d = dist(P, e) - (e.r || 0), c = ((e.x - P.x) * P.fx + (e.z - P.z) * P.fz) / (dist(P, e) || 1); if (d < md && c > cone) { md = d; m = e; } } if (m && !mira) { const d = dist(P, m) || 1; P.fx = (m.x - P.x) / d; P.fz = (m.z - P.z) / d; } return m; }
const enMax = () => torre?.num ? 100 : S.energia, ritmo = () => torre?.num ? 1 : (1 + TORRE.valePts('agil', S.st.agil) * .02) * (1 + bonus('rit'));
function atacar() {
  if (P.atq > 0 || ocupado()) return; P.bloq = 0; anuncia('atq'); const cl = colado(), qual = eu().perto && !cl ? 'tir' : 'atq'; if (tec('onda')) { mirar(cl ? 6 : 9, .2); soltaOnda(); } if (torre?.duelo) { if (!mira && !cl && antecipa()) { try { torreAcao(qual); return longeCls(); } finally { mira = null; } } mirar(cl ? 3 : 10, .4); torreAcao(qual); } if (P.urso > 0) return patada(); if (cl) return golpear(); longeCls();
}
function defender() {
  if (S.cls === 'cavaleiro') { if (P.bloq <= 0 && P.dash <= 0 && defesaPronta()) { P.bloq = .001; anel(P.x, P.z, .9, '#ffffff', .2, { y: .5, seg: P }); } }
  else if (!ocupado() && defesaPronta()) { P.tEsq = tempo; anuncia('def'); DEFESA[S.cls](); }
}
const semEnergia = () => { if (tempo - (P.av || -9) > .8) { P.av = tempo; flutua(P.x, 2.2, P.z, 'Sem energia', '#a9c4ff', 15); } };
function usarPoder() {
  if (P.cdPoder > 0 || ocupado()) return; if (P.en < 35) return semEnergia(); P.en -= 35; if (torre) torreAcao('pod'); anuncia('pod'); P.cdPoder = .6; P.atq = .3; conta('poder'); ecoDoPoder(); soltaPoder();
}
function soltaPoder() {
  if (S.ren && !torre?.num) brilhoRen(); const d = ataque() * poder(), E = ELEM[S.el]; som(E.som || S.el); curaClasse(); if (LENDA[S.el]) return poderLendario(d, E); if (PODER_EL[S.el]) return poderElemento(d, E);
  if (S.cls === 'cavaleiro') {
    if (S.el === 'raio') { mirar(6, .4); P.dash = .24; P.dashHit = new Set(); P.inv = Math.max(P.inv, .5); P.dDano = d * 2.1; }
    if (S.el === 'agua') { curar(vidaMax() * .22 * poder() * molhado()); P.bolha = Math.round(30 * poder() + S.nivel * 4); P.tBolha = 8; anel(P.x, P.z, 2.6, E.cor, .5, { cresce: .3 }); part(P.x, .6, P.z, [E.cor, E.claro], 30, { vel: 5 }); area(P.x, P.z, 3, d * .9, { el: 'agua', kb: 9, poder: 1, molha: 6 }); }
    if (S.el === 'fogo') { P.chamas = 7; anel(P.x, P.z, 2.3, E.cor, .5, { cresce: .3 }); part(P.x, .6, P.z, [E.cor, E.claro], 30, { vel: 5 }); area(P.x, P.z, 2.6, d * .8, { el: 'fogo', kb: 5, poder: 1, queima: 1 }); }
  } else if (S.cls !== 'mago') poderNovo(d, E); else {
    if (S.el === 'raio') { const m = mirar(8, -.3), v = new Set(); let de = P, al = m, n = 0; if (!m) { const f = { x: P.x + P.fx * 5, z: P.z + P.fz * 5 }; raioEntre(P, f); ligarPilar(f.x, f.z, 3.2); ligarPilar(P.x, P.z, 3); } while (al && n < 5) { raioEntre(de, al); ligarPilar(al.x, al.z, 3); ferir(al, d * (2 - n * .2), { el: 'raio', kb: 2, atordoa: .5, poder: 1 }); v.add(al); de = al; n++; al = [...inimigos, ...(torre ? torre.alvos : [])].filter(e => e.hp > 0 && !v.has(e) && dist(e, de) < 5).sort((a, b) => dist(a, de) - dist(b, de))[0]; } ligarPilar(P.x, P.z, 3); }
    if (S.el === 'agua') { P.chuva = 6; P.cx = P.x; P.cz = P.z; anel(P.x, P.z, 4, E.cor, 6, { op: .4, pisca: 0 }); }
    if (S.el === 'fogo') { mirar(8, .4); tiro(P.x + P.fx * .6, P.z + P.fz * .6, P.fx, P.fz, 9, { dono: 'p', dano: d * 1.3, cor: '#ff6a2b', cor2: '#ffd08a', el: 'fogo', r: .55, vida: .9, tam: .55, explode: 2.6, dEx: d * 1.7 }); }
  }
}
function usarEspecial() {
  if (ocupado()) return;
  if (!veterano()) { if (tempo - (P.av || -9) > .8) { P.av = tempo; flutua(P.x, 2.2, P.z, 'Libera no nível 3', '#ffe27a', 15); } return; } if (P.esp < 100) { if (tempo - (P.av || -9) > .8) { P.av = tempo; flutua(P.x, 2.2, P.z, 'Acerte inimigos para carregar', '#ffe27a', 15); } return; }
  P.esp = 0; if (torre) torreAcao('esp'); anuncia('esp'); P.inv = Math.max(P.inv, .9); tremor = .35; som('quebra'); soltaEspecial(ELEM[S.el]);
}
function soltaEspecial(E) {
  if (S.cls === 'cavaleiro') { P.giro = .8; P.tGiro = 0; } else if (ESPECIAL[S.cls]) ESPECIAL[S.cls](E); else { for (const [r, t] of [[2, .12], [3.6, .28], [5.4, .46]]) anel(P.x, P.z, r, E.cor, t, { cresce: .2, seg: P, fim: () => { part(P.x, .6, P.z, [E.cor, E.claro, '#fff'], 26, { vel: 9, area: r * .5 }); area(P.x, P.z, r, ataque() * 1.5 * poder(), { el: S.el, kb: 9, atordoa: .7, poder: 1 }); } }); }
}
const molhado = () => pisoEm(P.x, P.z) === 'poca' ? 1.4 : 1;
function curar(n) { if (torre || fantasma) return; const a = Math.min(vidaMax() - P.hp, n); P.hp += a; if (a >= 1) flutua(P.x, 2, P.z, '+' + Math.round(a), '#7dff9a'); }
function beber() { if (pesa) { if (!pesa.frascos) flutua(P.x, 2.2, P.z, 'Sem frascos', '#ffb0b8', 15); else if (P.hp < vidaMax()) { pesa.frascos--; pesa.bebeu++; curar(vidaMax() * .4); part(P.x, 1, P.z, ['#ff8a9a', '#fff'], 14, { vy: 3, g: 2 }); som('cura'); } return; } if (torre) { if (!torre.frascos) flutua(P.x, 2.2, P.z, 'Sem frascos', '#ffb0b8', 15); else if (P.hp < vidaMax()) torreAcao('poc'); return; } if (S.pocoes < 1) return flutua(P.x, 2.2, P.z, 'Sem poções', '#ffb0b8', 15); if (P.hp >= vidaMax()) return; S.pocoes--; curar(vidaMax() * .45); part(P.x, 1, P.z, ['#ff8a9a', '#fff'], 14, { vy: 3, g: 2 }); som('cura'); }
function ferirP(d, de) {
  if (torre || modo !== 'jogo') return; if (noDesvio()) desvioCerto(); if (P.inv > 0) return; /* na torre quem decide o dano são as regras */ { const r = seguraGolpe(de); if (r) return r; }
  if (P.bloq > 0 && de) { const k = ((de.x - P.x) * P.fx + (de.z - P.z) * P.fz) / (dist(P, de) || 1); if (k > -.1) { part(P.x + P.fx * .6, .9, P.z + P.fz * .6, ['#fff', '#ffe27a'], 10); som('bloqueio'); if (P.bloq < (tec('dupla') ? .42 : .26)) { desvioCerto(); flutua(P.x, 2.3, P.z, 'Perfeito!', '#ffe27a', 20); P.en = Math.min(S.energia, P.en + 20); P.esp = Math.min(100, P.esp + 15); P.inv = .4; congelar = .07; if (de.atordoa !== undefined) de.atordoa = 1.6; return 'aparou'; } d *= .2; } }
  if (P.dura > 0) d *= .4; if (P.bolha > 0) { const a = Math.min(P.bolha, d); P.bolha -= a; d -= a; part(P.x, 1, P.z, ['#c4ecff', '#3fa9f5'], 8); if (P.bolha <= 0) flutua(P.x, 2.3, P.z, 'A bolha estourou', '#c4ecff', 15); }
  d = Math.round(d * (1 - Math.min(.9, bonus('def'))) * (CLASSES[S.cls].casca || 1)); if (d > 0) { P.hp -= d; flutua(P.x, 2, P.z, '-' + d, '#ff7a7a'); P.flash = .18; tremor = Math.max(tremor, .15); som('dano'); perdeDanca(); if (pesa) pesa.golpes++; } P.inv = .65;
  if (P.hp <= 0 && seguraVida()) return;
  if (P.hp <= 0 && S.penas > 0 && !pesa) { S.penas--; P.hp = vidaMax() * .5; P.inv = 2.5; part(P.x, .8, P.z, ['#ff6a2b', '#ffc83a', '#fff3a0'], 70, { vel: 6, vy: 5 }); anel(P.x, P.z, 3, '#ffc83a', .6, { cresce: .5 }); som('nivel'); aviso('A pena de fênix trouxe você de volta'); salvar(); }
  if (P.hp <= 0) morrer();
}
function morrer() { P.hp = 0; modo = 'morto'; if (pesa) { part(P.x, .8, P.z, ['#fff', ELEM[S.el].cor], 40, { vel: 5 }); heroi.visible = false; return cairPesadelo(); } S.mortes++; if (chefe.ativo) quedasChefe[zonaDe(P.z)]++; const gg = pertoGig(), p = gg ? 0 : Math.floor(S.moedas * .15); /* contra um gigante se cai muito: não custa moedas */ S.moedas -= p; part(P.x, .8, P.z, ['#fff', ELEM[S.el].cor], 40, { vel: 5 }); heroi.visible = false; setTimeout(() => modo === 'morto' && painel('morto', `<h2>Você caiu</h2><p>${p ? `Perdeu ${p} moedas, mas o` : 'O'} seu progresso continua. ${gg ? 'O gigante continua lá, com a vida que tinha. Volte para a luta!' : chefe.ativo ? 'Fique atento aos círculos vermelhos no chão: eles mostram onde o golpe cai. O chefe também cansou um pouco nesta luta.' : 'Beba poções antes de a vida acabar.'}</p><button class="b1" data-a="voltar">Levantar</button>`), 900); }

// ---------- tiros ----------
const tiros = [];
function tiro(x, z, dx, dz, v, o) { const m = o.fig ? new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: figT(o.fig), alphaTest: .5, side: THREE.DoubleSide })) : new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: o.cor2 || o.cor })); const t = o.tam || .32; if (o.some) m.visible = false; if (o.fig) { m.scale.setScalar(t); m.rotation.x = heroi.corpo.rotation.x; } else if (o.lamina) { m.scale.set(1.7, .07, .26); m.rotation.y = Math.atan2(dx, dz); } else o.flecha ? (m.scale.set(.1, .1, .75), m.rotation.y = Math.atan2(dx, dz)) : m.scale.setScalar(t); m.position.set(x, .85, z); cena.add(m); const c = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), new THREE.MeshBasicMaterial({ color: o.cor, transparent: true, opacity: .45, depthWrite: false })); if (!o.fig) m.add(c); tiros.push({ x, z, dx, dz, v, m, ...o }); }
function atualizarTiros(dt) {
  for (let i = tiros.length - 1; i >= 0; i--) { const t = tiros[i]; if (t) daVezDe(t, () => umTiro(t, dt)); } /* a morte do chefe limpa a lista no meio do laço */
}
function umTiro(t, dt) {
  {
    const q = t.dono === 'e' ? dt * ritmoMundo() : dt; t.vida -= q; if (t.segue?.hp > 0) { const k = dist(t.segue, t) || 1, v = Math.min(1, q * (t.gira || 9)); t.dx += ((t.segue.x - t.x) / k - t.dx) * v; t.dz += ((t.segue.z - t.z) / k - t.dz) * v; } t.x += t.dx * t.v * q; t.z += t.dz * t.v * q; t.m.position.set(t.x, .85, t.z); if (t.passa) t.passa(t); if (!t.flecha && !t.fig && !t.lamina) { t.m.rotation.x += dt * 9; t.m.rotation.y += dt * 11; } if (t.pilar) ligarPilar(t.x, t.z, 1.8); if (Math.random() < .5) part(t.x, .85, t.z, t.cor, 1, { vel: .6, vy: .5, g: 1, vida: .3 });
    let fim = t.vida <= 0 || em(t.x, t.z) === 1 || t.dono === 'e' && barrado(t);
    if (t.dono === 'p') { for (const e of alvos()) if (e.hp > 0 && !t.ja?.has(e) && dist(t, e) < (protegido(e) ? .6 : t.r + (e.r || .4))) { ferir(e, t.dano, { el: t.el, kb: 4, poder: !!t.explode || t.poder, queima: !!t.explode, molha: t.molha, atordoa: t.atordoa, ...(t.aj ? { aj: 1, kb: .6 } : {}) }); if (e === golem && !fantasma && golem.arm > 0 && !t.explode && Math.random() < .3) tiro(t.x - t.dx, t.z - t.dz, (P.x - t.x) / (dist(P, t) || 1), (P.z - t.z) / (dist(P, t) || 1), 5, { dono: 'e', dano: 9 + S.nivel, cor: '#7fe0ff', cor2: '#fff', r: .2, vida: 2, tam: .26 }); if (t.acerta?.(t, e)) break; if (t.fura > 0 && !e.selo && e !== chefe) { t.fura--; t.ja.add(e); } else fim = true; break; } }
    else if (t.dono !== 'x' && dist(t, P) < t.r + .3) { const v0 = P.hp, r = ferirP(t.dano, { x: P.x - t.dx, z: P.z - t.dz }); if (t.veneno && P.hp < v0) envenenar(t.veneno); if (t.teia && P.hp < v0) { P.preso = t.teia; flutua(P.x, 2.4, P.z, 'Preso na teia!', '#e8fbff', 17); } if (r === 'aparou') { t.dono = 'p'; t.dx *= -1; t.dz *= -1; t.vida = 1; t.el = S.el; t.dano *= 2; return; } fim = true; }
    if (fim && t.dono === 'p' && t.vida > 0 && !fantasma) for (const o of objs) if (o.racha && !o.off && Math.hypot(o.x - t.x, o.z - t.z) < 1.4) o.reage({ corte: 1 });
    if (fim) { if (t.aoFim) t.aoFim(t); else if (t.explode) { if (!t.leve) { som('quebra'); tremor = .2; } anel(t.x, t.z, t.explode, '#ff8a3a', .35, { cheio: 1, op: .6 }); part(t.x, .7, t.z, ['#ff6a2b', '#ffd08a', '#fff3a0', '#7a3b2a'], t.leve ? 14 : 45, { vel: 7 }); area(t.x, t.z, t.explode, t.dEx, { el: 'fogo', kb: 7, poder: 1, queima: 1 }); } else part(t.x, .85, t.z, [t.cor, '#fff'], 7); sumir(t.m); const k = tiros.indexOf(t); if (k >= 0) tiros.splice(k, 1); }
  }
}

// ---------- inimigos ----------
const TIPOS = {
  gosma: { nome: 'Gosma', hp: 42, dano: 9, vel: 2.1, xp: 9, moedas: 3, el: 'agua', fraco: 'raio', f: () => gosma(), esc: .95, pula: 1 },
  goblin: { nome: 'Goblin da brasa', hp: 66, dano: 13, vel: 3.2, xp: 15, moedas: 6, el: 'fogo', fraco: 'agua', f: () => folha('goblin'), esc: .88 },
  esqueleto: { nome: 'Esqueleto musgoso', hp: 82, dano: 14, vel: 2.3, xp: 22, moedas: 9, el: 'mata', fraco: 'fogo', f: () => folha('esqueleto'), esc: 1, tiro: { cor: '#a7ff5a', cor2: '#efe9d6', v: 6.2 } },
};
const inimigos = [], ninhos = [], selos = [], objs = [];
const alvos = () => [...inimigos, ...(chefe.ativo ? [chefe] : []), ...(cuca.ativo ? cuca.copias.filter(k => k.hp > 0) : []), ...(torre ? torre.alvos : []), ...alvoGig(), ...selos.filter(s => !s.off)];
function nascer(tipo, x, z, ninho) { const T = TIPOS[tipo], g = sprite(T.f(), T.esc), q = desafio(z), n = q.vida * q.D.hp, pr = q.D.premio, e = { tipo, T: pr > 1 ? { ...T, xp: Math.round(T.xp * pr), moedas: Math.round(T.moedas * pr) } : T, x, z, cx: x, cz: z, hp: T.hp * n, max: T.hp * n, dano: T.dano * q.D.dano * q.golpe, g, est: 'calmo', t: rnd(2), dir: 'd', vx: 0, vz: 0, atordoa: 0, molha: 0, queima: 0, lento: 0, flash: 0, mostra: 0, ninho, r: .4, fase: rnd(6) }; inimigos.push(e); if (ninho && S.nivel > 2 && (rede ? ninho.sorte : Math.random()) < q.D.elite) virarElite(e); return e; }
function povoar() {
  for (const e of inimigos) sumir(e.g); inimigos.length = ninhos.length = 0; zeraMobs();
  for (const [t, x, z] of NINHOS.lista) ninhos.push({ t, x, z, e: null, cd: 0 });
}
function nascerGuardas() { for (const s of selos) if (!s.off) s.guardas = s.def.map(([t, x, z]) => nascer(t, x, z)); }
function ferir(e, d, o = {}) {
  if (e.hp <= 0 || fantasma) return; if (o.veneno) o = { ...o, queima: 1 }; if (!o.dot && !e.copia && !(e === cuca && cuca.some > 0)) { o = { ...o }; if (!o.aj) d = golpeTecnico(e, d, o); d = golpeClasse(e, d, o); } if (e.torre) return torreGolpe(e, d, o); if (e.gigante) return ferirGig(e, d, o); if (e.selo) return ferirSelo(e, d); if (e.copia) return o.dot ? 0 : estouraCopia(e); if (e === cuca && cuca.some > 0) return; if (e === chefe && !chefe.ativo) return;
  let cor = '#fff', tx = ''; const fraco = e === chefe ? chefe.fases[chefe.fase].fraco : e.T.fraco;
  const fm = fam(o.el); if (o.el && fm === fraco) { d *= 1.5; cor = ELEM[o.el].cor; tx = 'Fraqueza! '; } else if (o.el && e.T && fm === e.T.el) d *= .85;
  if (fm === 'raio' && (e.molha > 0 || (e !== chefe && /^(poca|raso)$/.test(pisoEm(e.x, e.z))))) { d *= 1.4; tx = 'Condutor! '; cor = '#fff27a'; raioEntre({ x: e.x, y: 2.6, z: e.z }, e); }
  if (Math.random() < critico()) { d *= 1.8; tx = 'Crítico! '; conta('critico'); }
  if (e === cuca) { if (!o.dot) cucaAcertada(); if (cuca.tonto > 0) d *= 1.25; } if (e === rei && rei.tonto > 0) d *= 1.3; if (e === golem) d = blindagem(d); if (e === golem && !golem.ativo) return; d = Math.max(1, Math.round(d * rnd(1.1, .9))); e.hp -= d; if (e.rede) batiMob(e, d); e.flash = .12; e.mostra = 3; const alt = e === chefe ? 3.2 : 1.7; flutua(e.x + rnd(.4, -.4), alt, e.z + (e === chefe ? 1.5 : 0), tx + d, cor, tx ? 20 : 17); if (o.aj) { P.esp = Math.min(100, P.esp + .8); som('acerto'); } else if (!o.dot) { part(e.x, .8, e.z + (e === chefe ? 1.6 : 0), ['#fff', o.el ? ELEM[o.el].cor : '#fff'], 6); som('acerto'); P.esp = Math.min(100, P.esp + 4); congelar = Math.max(congelar, .035); }
  if (o.queima) { e.queima = 3.2; e.qel = o.el; } if (o.molha) { e.molha = o.molha; e.queima = 0; } if (e === chefe) { if (e.hp <= 0) chefeMorre(); return; }
  if (o.atordoa) e.atordoa = Math.max(e.atordoa, o.atordoa); if (o.kb) { const k = dist(P, e) || 1; e.vx = (e.x - P.x) / k * o.kb; e.vz = (e.z - P.z) / k * o.kb; if (e.est !== 'bote') { e.est = 'persegue'; e.t = .25; } } if (e.est === 'calmo') e.est = 'persegue';
  if (e.hp <= 0) { if (e.rede) return esperaMob(e); estouraMob(e); pagaMob(e); if (e.ninho) { e.ninho.e = null; e.ninho.cd = 40; } sumir(e.g); inimigos.splice(inimigos.indexOf(e), 1); }
}
const estouraMob = e => part(e.x, .6, e.z, e.T.cores ? e.T.cores : e.tipo === 'gosma' ? ['#4fb3f6', '#c9f1ff'] : e.tipo === 'goblin' ? ['#f0793a', '#6a3b2a'] : ['#efe9d6', '#5fa83e'], 22, { vel: 5 });
function pagaMob(e) { soltar(e.x, e.z, e.T.moedas * (1 + bonus('moeda') + (eu().moeda || 0))); ganharXp(e.T.xp); morreu(e); if (e.elite || Math.random() < .12) soltar(e.x, e.z, 0, 'vida'); }
function area(x, z, r, d, o = {}) {
  if (fantasma) return;
  for (const e of alvos()) { const k = Math.hypot(e.x - x, e.z - z); if (k > r + (e.r || .4)) continue; if (o.arco !== undefined && k > .9 && ((e.x - x) * P.fx + (e.z - z) * P.fz) / k < o.arco && e !== chefe) continue; ferir(e, d, o); }
  for (const q of objs) if (!q.off && q.reage && Math.hypot(q.x - x, q.z - z) < r + 1) q.reage(o.el ? { ...o, el: fam(o.el) } : o);
  if (o.corte || o.queima) for (let j = Math.floor(z - r); j <= z + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) { if (Math.hypot(i - x, j - z) > r + .2 || (o.arco !== undefined && Math.hypot(i - x, j - z) > .9 && ((i - x) * P.fx + (j - z) * P.fz) < 0)) continue; if (matos.has(id(i, j))) { if (o.queima) fogoNoMato(i, j); else { tirarMato(i, j); part(i, .5, j, ['#8edc5c', '#2f7d40'], 7); if (Math.random() < .14) soltar(i, j, 1); } } }
}
const focos = []; function fogoNoMato(i, j) { if (tirarMato(i, j)) focos.push({ x: i, z: j, v: 1.6, esp: .22 }); }
function atualizarFocos(dt) { for (let k = focos.length - 1; k >= 0; k--) { const f = focos[k]; f.v -= dt; if (Math.random() < .5) part(f.x, .3, f.z, ['#ff6a2b', '#ffd08a', '#fff3a0'], 1, { vy: 3, g: 0, vel: .6, tam: .2, area: .4 }); if (f.esp > 0 && (f.esp -= dt) <= 0) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (matos.has(id(f.x + a, f.z + b))) fogoNoMato(f.x + a, f.z + b); for (const e of inimigos) if (dist(e, f) < .9 && !(e.queima > 0)) { e.queima = 2.5; e.qel = 'fogo'; e.est === 'calmo' && (e.est = 'persegue'); } if (f.v <= 0) focos.splice(k, 1); } }
const itens = [];
function soltar(x, z, n, tipo = 'moeda') { if (pesa && tipo === 'vida') return; const q = tipo === 'moeda' ? Math.min(6, Math.ceil(n / 2)) : 1; for (let i = 0; i < q; i++) { const m = new THREE.Mesh(tipo === 'moeda' ? new THREE.CylinderGeometry(.16, .16, .06, 8) : new THREE.BoxGeometry(.28, .28, .28), new THREE.MeshBasicMaterial({ color: tipo === 'moeda' ? 0xffc83a : 0xff4a68 })); m.rotation.x = PI / 2; cena.add(m); itens.push({ x, z, y: .6, vx: rnd(2.4, -2.4), vz: rnd(2.4, -2.4), vy: 4, m, tipo, n: tipo === 'moeda' ? n / q : 1, t: 0 }); } }
function atualizarItens(dt) { for (let i = itens.length - 1; i >= 0; i--) { const t = itens[i]; t.t += dt; t.vy -= 12 * dt; t.y = Math.max(.25, t.y + t.vy * dt); if (t.y <= .25) { t.vx *= .8; t.vz *= .8; } if (em(t.x + t.vx * dt, t.z + t.vz * dt) === 0) { t.x += t.vx * dt; t.z += t.vz * dt; } const d = dist(t, P); if (t.t > .4 && d < 2.6) { t.x += (P.x - t.x) * dt * 7; t.z += (P.z - t.z) * dt * 7; } t.m.position.set(t.x, t.y + .1, t.z); t.m.rotation.z += dt * 5; if (t.t > .35 && d < .6) { if (t.tipo === 'moeda') { t.v = t.n; S.moedas = Math.round((S.moedas + t.n) * 100) / 100; conta('moedas', t.n); som('moeda'); } else { curar(vidaMax() * .15); som('cura'); } sumir(t.m); itens.splice(i, 1); } else if (t.t > 40) { sumir(t.m); itens.splice(i, 1); } } }
function disparaMob(e, a0) { const q3 = e.T.tiro, nq = q3.leque || 1; for (let i = 0; i < nq; i++) { const a = a0 + (i - (nq - 1) / 2) * .3, sx = Math.sin(a), sz = Math.cos(a); tiro(e.x + sx * .5, e.z + sz * .5, sx, sz, q3.v, { dono: 'e', dano: e.dano * (q3.dano || 1), cor: q3.cor, cor2: q3.cor2, teia: q3.teia, veneno: q3.veneno, r: .22, vida: 1.6, tam: .3 }); } }
function vesteMob(e, q, y) { pose(e.g, e.x + (e.treme ? Math.sin(tempo * 70) * .05 : 0), e.z, e.dir, q, y + (e.T.voa ? e.T.voa + Math.sin(tempo * 5 + e.fase) * .15 : 0)); const M = e.g.corpo.material.color; e.flash > 0 ? M.setRGB(4, 4, 4) : e.treme ? M.setRGB(1.5, .9, .8) : e.molha > 0 ? M.setRGB(.65, .85, 1.2) : e.elite ? M.setRGB(1.45, 1.12, .55) : M.setRGB(1, 1, 1); if (e.elite && Math.random() < .08) part(e.x, 1, e.z, ['#ffc83a', '#fff3a0'], 1, { vy: 1.6, g: 0, vel: .4, area: .4 }); }
function atualizarInimigos(dt) {
  if (!rede) /* no online quem faz nascer é o servidor */ for (const n of ninhos) if (!n.e) { n.cd -= dt; const d = Math.hypot(n.x - P.x, n.z - P.z); if (n.cd <= 0 && (n.cd > -90 && n.novo === undefined || d > 13)) { n.novo = 1; n.e = nascer(n.t, n.x, n.z, n); } }
  for (const e of [...inimigos]) {
    if (e.cai) { if (tempo > e.cai) { e.pen = []; vidaMob(e); } continue; } const V = ondeVeem(), d = dist(e, V); if (d > 22) { e.g.visible = false; continue; } e.g.visible = true;
    e.t -= dt; e.flash -= dt; e.mostra -= dt; e.atordoa -= dt; e.molha -= dt; if (e.queima > 0) { e.queima -= dt; e.tq = (e.tq || 0) - dt; if (Math.random() < .3) part(e.x, 1, e.z, [ELEM[e.qel || 'fogo'].cor, ELEM[e.qel || 'fogo'].claro], 1, { vy: 2.5, g: 0, vel: .5 }); if (e.tq <= 0) { e.tq = .55; ferir(e, ataque() * .28, { el: e.qel || 'fogo', dot: 1 }); if (e.hp <= 0) continue; } }
    if (e.rede && !e.meu) { mobDeOutro(e, d, dt); continue; }
    if (e.T.fixo) e.vx = e.vz = 0; if (Math.abs(e.vx) + Math.abs(e.vz) > .1) { mover(e, e.vx * dt, e.vz * dt); const k = Math.exp(-dt * 8); e.vx *= k; e.vz *= k; }
    const nx = (V.x - e.x) / (d || 1), nz = (V.z - e.z) / (d || 1), casa = Math.hypot(e.cx - e.x, e.cz - e.z); let v = e.T.vel * (e.lento > 0 ? .5 : 1), mx = 0, mz = 0, q = 0, y = 0; e.lento -= dt; const vivo = modo === 'jogo';
    if (e.atordoa > 0) { if (Math.random() < .12) part(e.x, 1.9, e.z, '#ffe27a', 1, { vy: .5, g: 0 }); if (e.est !== 'persegue') { e.est = 'persegue'; e.t = .4; } }
    else if (e.est === 'calmo') { if (e.t <= 0) { e.t = rnd(3, 1.2); const a = rnd(6.28); e.px = casa > 2 ? (e.cx - e.x) / casa : Math.sin(a) * (Math.random() < .6); e.pz = casa > 2 ? (e.cz - e.z) / casa : Math.cos(a); } mx = (e.px || 0) * .35; mz = (e.pz || 0) * .35; if (d < 5.8 && vivo && (P.z < 58 || naMina() || naPantano() || naCastelo() || naPraia())) { e.est = 'persegue'; e.t = .3; flutua(e.x, 1.9, e.z, '!', '#ffe14a', 24); } }
    else if (e.est === 'persegue') {
      if ((d > 11 || casa > 12) && !e.lacaio || !vivo) { e.est = 'calmo'; e.t = 0; } else if (e.T.tiro && !(e.T.perto && d < 3.3)) { const q2 = d < 3 ? -1 : d > 5.5 ? 1 : 0; mx = nx * q2 + nz * .4 * Math.sin(tempo + e.fase); mz = nz * q2 - nx * .4 * Math.sin(tempo + e.fase); if (e.t <= 0 && d < 7.5) { e.est = 'prepara'; e.t = .55; e.atira = 1; } }
      else { mx = nx; mz = nz; if (e.t <= 0 && d < (e.T.pula ? 2.4 : 2.1)) { e.est = 'prepara'; e.atira = 0; e.t = e.T.pula || e.tipo === 'mineiro' ? .55 : .42; } }
      for (const o of inimigos) if (o !== e) { const k = dist(o, e); if (k < .85 && k > 0) { mx += (e.x - o.x) / k * .7; mz += (e.z - o.z) / k * .7; } }
    } else if (e.est === 'prepara') { q = 4; e.dir = dirDe(nx, nz); e.treme = 1; if (e.t <= 0) { e.treme = 0; if (e.atira) { const a0 = Math.atan2(nx, nz); disparaMob(e, a0); if (e.rede) mob.a.push([e.i, e.s, Math.round(a0 * 100)]); e.est = 'persegue'; e.t = rnd(2.4, 1.5); } else { e.est = 'bote'; e.t = e.T.pula ? .42 : .26; e.bx = nx; e.bz = nz; e.pegou = 0; } } }
    else if (e.est === 'bote') { v = e.T.fixo ? 0 : e.T.pula ? 6 : 9; mx = e.bx; mz = e.bz; q = 4; if (e.T.pula) y = Math.sin(lim(e.t / .42, 0, 1) * PI) * .9; if (!e.pegou && dist(e, P) < .85) { e.pegou = 1; ferirP(e.dano, e); } if (e.t <= 0) { e.est = 'persegue'; e.t = rnd(1.5, .8); } }
    const m = Math.hypot(mx, mz); if (m > .05) { const k = m > 1 ? v / m : v; mover(e, mx * k * dt, mz * k * dt); if (e.est !== 'prepara') e.dir = dirDe(mx, mz); if (!q) q = (Math.floor(tempo * (e.est === 'calmo' ? 4 : 8) + e.fase) % 4); if (e.T.pula && e.est !== 'bote') y = Math.abs(Math.sin(tempo * 6 + e.fase)) * .18; }
    vesteMob(e, q, y);
  }
}

// ---------- chefe ----------
const FASES = [{ fraco: 'fogo', cor: 0x7a4fb0, nome: 'Casca seca' }, { fraco: 'agua', cor: 0xd8502a, nome: 'Folhas em brasa' }, { fraco: 'raio', cor: 0x2f86b8, nome: 'Seiva encharcada' }];
const arvore = { nome: 'Árvore Ancestral', fases: FASES, x: 24, z: 8, r: 1.9, hp: 0, max: 760, fase: 0, ativo: false, t: 2, flash: 0, molha: 0, queima: 0 }; let chefe = arvore, mc;
function chefeComeca() { agenda.length = 0; chefe.ativo = true; chefe.max = vidaChefe(chefe.z); chefe.hp = chefe.max; chefe.fase = 0; chefe.t = 2; chefe.n = 0; chefe.molha = chefe.queima = 0; mc.copa.color.set(FASES[0].cor); BLOQ.arena.forEach(([x, y]) => chao[id(x, y)] = 1); portaoArena.position.y = 0; som('quebra'); tremor = .6; aviso('A Árvore Ancestral despertou'); $('#chefe').hidden = false; }
function chefeSai() { limpaPesadelo(); agenda.length = 0; golem.x = 24; golem.z = MY + 9; golem.mira = golem.corre = golem.tonto = 0; golem.m.g.rotation.z = 0; if (S.presos.length === 3) abrirMina(); cucaReseta(); reiReseta(); chefe.ativo = false; chefe.hp = 0; $('#chefe').hidden = true; for (const e of [...inimigos]) if (e.lacaio) { sumir(e.g); inimigos.splice(inimigos.indexOf(e), 1); } if (S.selos.length === 3) abrirArena(); }
function raiz(x, z, r, espera, dano) { anel(x, z, r, '#ff3b3b', espera, { cheio: 1, op: .5, pisca: 1, fim: () => { if (!chefe.ativo || chefe.hp <= 0) return; const m = new THREE.Mesh(new THREE.ConeGeometry(r * .6, 2.2, 6), MAT.casca.clone()); m.position.set(x, .9, z); m.castShadow = true; cena.add(m); efeitos.push({ m, v: .5, t: .5 }); part(x, .3, z, ['#8a5a38', '#6f6a7d', '#4e2d1f'], 14, { vel: 4 }); som('quebra'); if (Math.hypot(P.x - x, P.z - z) < r + .1) ferirP(dano, { x, z }); } }); }
function atualizarChefe(dt) { if (!chefe.ativo) chefe = naCastelo() ? rei : naPantano() ? cuca : naMina() ? golem : arvore; chefe === rei ? atualizarRei(dt) : chefe === cuca ? atualizarCuca(dt) : chefe === golem ? atualizarGolem(dt) : atualizarArvore(dt); }
function atualizarArvore(dt) {
  const b = Math.sin(tempo * 1.6); mc.g.scale.set(1 + b * .012, 1 - b * .016, 1 + b * .012); mc.bracos[0].rotation.z = 1.1 + b * .12; mc.bracos[1].rotation.z = -1.1 - b * .12;
  const c = chefe; mc.olho.color.set(S.chefe ? 0x9affa0 : c.ativo ? (c.flash > 0 ? 0xffffff : 0xff4a3a) : 0x55405a); if (!c.ativo) { if (!S.chefe && S.selos.length === 3 && P.z < 15.2 && modo === 'jogo') chefeComeca(); return; }
  c.flash -= dt; c.molha -= dt; c.t -= dt * (DESAFIO.mata.ritmo + c.fase * .1); if (c.queima > 0) { c.queima -= dt; c.tq = (c.tq || 0) - dt; if (c.tq <= 0) { c.tq = .55; ferir(c, ataque() * .28, { el: c.qel || 'fogo', dot: 1 }); if (c.hp <= 0) return; } } mc.g.position.x = c.x + (c.flash > 0 ? Math.sin(tempo * 80) * .07 : 0);
  const f = c.hp > c.max * .66 ? 0 : c.hp > c.max * .33 ? 1 : 2; if (f > c.fase) { c.fase = f; c.t = 2.2; mc.copa.color.set(FASES[f].cor); tremor = .6; som('quebra'); part(c.x, 4, c.z, ['#' + new THREE.Color(FASES[f].cor).getHexString(), '#fff'], 60, { vel: 8, area: 2 }); aviso(FASES[f].nome + ': agora é fraca contra ' + ELEM[FASES[f].fraco].nome.toLowerCase()); soltar(c.x + rnd(3, -3), c.z + 4, 0, 'vida'); }
  if (c.t > 0 || modo !== 'jogo') return; const D = golpeChefe(c.z), F = c.fase, k = c.n++ % 4;
  if (dist(P, c) < 3.6 && Math.random() < .5) { anel(c.x, c.z, 4.3, '#ff3b3b', 1.05, { cheio: 1, op: .4, pisca: 1, fim: () => { if (!c.ativo) return; tremor = .4; som('quebra'); anel(c.x, c.z, 4.3, '#ffd08a', .3, { cresce: .1 }); part(c.x, .4, c.z, ['#8a5a38', '#fff'], 50, { vel: 9, area: 2 }); if (dist(P, c) < 4.4) ferirP(D * 1.2, c); } }); c.t = 2.5 - F * .25; }
  else if (k === 0 || k === 3) { const n = 3 + F; for (let i = 0; i < n; i++) depois(i * .48, () => { if (c.ativo) raiz(ondeVeem().x + rnd(.4, -.4), ondeVeem().z + rnd(.4, -.4), 1.05, .85, D); }); c.t = 2.6 + n * .3 - F * .3; }
  else if (k === 1) { const n = 9 + F * 3; for (let j = 0; j < 1 + F; j++) depois(j * .65, () => { if (!c.ativo) return; som('golpe'); for (let i = 0; i < n; i++) { const a = -1.45 + 2.9 * (i + (j % 2) * .5) / (n - 1); tiro(c.x + Math.sin(a) * 2.1, c.z + Math.cos(a) * 2.1, Math.sin(a), Math.cos(a), 4.6, { dono: 'e', dano: D * .75, cor: ['#b06af0', '#ff7a3a', '#5ac8f5'][F], cor2: '#fff', r: .2, vida: 3, tam: .28 }); } }); c.t = 2.9; }
  else { const viv = inimigos.filter(e => e.lacaio).length; for (let i = 0; i < Math.min(2, 4 - viv); i++) { const e = nascer(F ? 'goblin' : 'gosma', 19 + i * 10, 13); e.lacaio = 1; e.est = 'persegue'; e.hp *= .7; part(e.x, .5, e.z, '#b06af0', 18); } const L = P.x; for (let i = 0; i < 6; i++) raiz(L, 11 + i * 1.5, .9, .8 + i * .12, D); c.t = 3; }
}
function chefeMorre() {
  contaPasse('chefe');  if (pesa) return venceuPesadelo();  if (chefe === rei) return reiMorre(); if (chefe === cuca) return cucaMorre(); if (chefe === golem) return golemMorre(); agenda.length = 0;
  chefe.hp = 0; chefe.ativo = false; $('#chefe').hidden = true; S.chefe = 1; modo = 'cena'; tremor = 1.2; som('quebra'); tiros.splice(0).forEach(t => sumir(t.m)); for (const e of [...inimigos]) if (e.lacaio) { sumir(e.g); inimigos.splice(inimigos.indexOf(e), 1); }
  for (let i = 0; i < 8; i++) depois(i * .18, () => part(24 + rnd(2, -2), rnd(5, 1), 9, ['#fff', '#ffe27a', '#7dff9a', '#ff8fb0'], 36, { vel: 8 })); depois(1.7, () => { mc.copa.color.set(0x5cc95a); som('nivel'); criarFragmento(); soltar(24, 12, 60); abrirArena(); salvar(); modo = 'jogo'; aviso('A corrupção se desfez. Pegue o fragmento da coroa'); });
}
function criarFragmento(fx0 = 24, fz0 = 13, fim = final) { const m = new THREE.Group(); for (const [x, h] of [[-.3, .5], [0, .8], [.3, .55]]) { const p = new THREE.Mesh(new THREE.ConeGeometry(.16, h, 4), MAT.ouro); p.position.set(x, .2 + h / 2, 0); m.add(p); } const b = caixa(.9, .22, .3, MAT.ouro); b.position.y = .12; m.add(b); const j = new THREE.Mesh(new THREE.OctahedronGeometry(.13), new THREE.MeshBasicMaterial({ color: 0xff4a68 })); j.position.set(0, .3, .2); m.add(j); m.position.set(fx0, .8, fz0); cena.add(m); objs.push({ tipo: 'frag', x: fx0, z: fz0, m, anima: t => { m.rotation.y = t * 1.6; m.position.y = .8 + Math.sin(t * 2) * .15; if (Math.random() < .15) part(fx0, 1, fz0, '#ffe27a', 1, { vy: 2, g: 0, area: .6 }); }, toca: o => { o.off = 1; sumir(m); fim(); } }); }

// ---------- objetos do mapa ----------
let portaoArena;
function objeto(o) { objs.push(o); return o; }
const feito = n => S.feitos.includes(n), fazer = n => { if (!feito(n)) S.feitos.push(n); salvar(); };
function ligarPilar(x, z, r) { if (fantasma) return; for (const q of objs) if (q.tipo === 'pilar' && !q.off && Math.hypot(q.x - x, q.z - z) < r) q.reage({ el: 'raio', poder: 1 }); }
function abrirArena() { liberar('arena'); portaoArena.position.y = -2.4; }
function montarObjetos() {
  objs.length = 0; for (const s of selos) sumir(s.m); selos.length = 0; const grupo = (x, z, y = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); cenario.add(g); return g; };
  // selos
  const cg = new THREE.OctahedronGeometry(.55, 0);
  [['B', 'Selo do Oeste', [['gosma', 9, 44], ['gosma', 13, 43], ['gosma', 11, 47], ['gosma', 12, 41]]], ['C', 'Selo do Leste', [['goblin', 35, 39], ['goblin', 39, 39], ['goblin', 37, 43]]], ['E', 'Selo das Ruínas', [['esqueleto', 10, 26], ['esqueleto', 14, 26], ['goblin', 12, 29]]]].forEach(([k, nome, def]) => {
    const [x, z] = LOCAIS[k], g = grupo(x, z), base = caixa(1.1, .4, 1.1, MAT.pedra); base.position.y = .2; g.add(base); const c = new THREE.Mesh(cg.clone(), new THREE.MeshLambertMaterial({ color: 0xc06af0, emissive: 0x5a1f8a, flatShading: true })); c.scale.y = 1.5; c.position.y = 1.35; g.add(c); const bo = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 1), new THREE.MeshBasicMaterial({ color: 0xd59aff, transparent: true, opacity: .25, depthWrite: false })); bo.position.y = 1.2; g.add(bo);
    const s = { selo: k, nome, def, x, z, m: g, c, bo, ...vidaSelo(90, 40), r: .6, guardas: [], off: S.selos.includes(k), mostra: 0, flash: 0 }; selos.push(s); if (s.off) { c.visible = bo.visible = false; } else chao[id(x, z)] = 1;
  });
  const mBau = lam(tex(TX.tabua()), 0xd88a4a);
  const bau = (n, x, z, dar) => { const g = grupo(x, z), b = caixa(.9, .5, .6, mBau), t = new THREE.Group(), k = caixa(.96, .26, .66, mBau), f = caixa(.18, .24, .08, MAT.ouro); b.position.y = .25; k.position.set(0, .13, .3); f.position.set(0, .05, .64); t.add(k, f); t.position.set(0, .5, -.3); g.add(b, t); chao[id(x, z)] = 1; const ab = feito(n); if (ab) t.rotation.x = -1.7; objeto({ tipo: 'bau', x, z, off: ab, rot: 'Abrir', usa: o => { o.off = 1; t.rotation.x = -1.7; som('nivel'); part(x, 1, z, ['#ffe27a', '#fff'], 24, { vy: 5 }); fazer(n); falar(null, [dar()]); salvar(); } }); };
  const segredo = [['Coração de carvalho', () => { S.vidaMax += 25; P.hp += 25; }, 'Vida máxima +25.'], ['Anel da maré', () => { S.regen += 3; }, 'Sua energia volta mais rápido.'], ['Pedra-trovão', () => { S.poder += .2; }, 'Seu poder elemental ficou 20% mais forte.'], ['Luva do gigante', () => { S.atk += .15; }, 'Ataque +15%.'], ['Botas de névoa', () => { S.vel += .1; }, 'Você anda 10% mais rápido.']];
  const premio = i => () => { segredo[i][1](); return `Você encontrou: ${segredo[i][0]}! ${segredo[i][2]}`; };
  bau('b1', 11, 34, premio(0)); bau('b2', 14, 36, premio(1)); bau('b3', 38, 51, premio(2)); bau('b4', 14, 51, premio(3)); bau('b5', 39, 25, premio(4)); bau('b6', 39, 29, () => { S.moedas += 25; S.pocoes++; return 'Você encontrou 25 moedas e uma poção.'; });
  // cipós: fogo
  bloquear('cipo', [[11, 38]]); if (feito('cipo')) liberar('cipo'); else { const g = grupo(11, 38); for (let i = 0; i < 7; i++) { const c = caixa(.16, 1.5 + (i % 3) * .2, .16, lam(null, i % 2 ? 0x3f8a3a : 0x5cb04a)); c.position.set(-.45 + i * .15, .7, (i % 2) * .2); c.rotation.z = (i % 3 - 1) * .3; g.add(c); if (i % 2) { const f = caixa(.24, .24, .24, lam(null, 0xff5f9a)); f.position.set(-.45 + i * .15, 1 + i * .06, .25); g.add(f); } } objeto({ tipo: 'cipo', x: 11, z: 38, reage(o) { if (o.el !== 'fogo' || !o.poder) return; this.off = 1; liberar('cipo'); fazer('cipo'); part(11, .8, 38, ['#ff6a2b', '#ffd08a', '#3b2a24'], 50, { vel: 4, vy: 4, g: 2 }); som('fogo'); sumir2(g); aviso('Os cipós viraram cinzas'); }, rot: 'Examinar', usa: () => falar(null, ['Cipós grossos fecham a passagem. Só o poder do fogo daria conta deles.']) }); }
  // chamas: água
  bloquear('chama', [[18, 36]]); if (feito('chama')) liberar('chama'); else { const g = grupo(18, 36), b = caixa(.9, .2, .9, MAT.pedra); b.position.y = .1; g.add(b); const fs = []; for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.3 - i * .04, 1.1 - i * .12, 5), new THREE.MeshBasicMaterial({ color: [0xff5a2b, 0xff8a3a, 0xffc04a, 0xfff3a0][i] })); f.position.set((i % 2 - .5) * .3, .65, (i > 1 ? .2 : -.1)); g.add(f); fs.push(f); } objeto({ tipo: 'chama', x: 18, z: 36, anima: t => fs.forEach((f, i) => f.scale.y = 1 + Math.sin(t * 9 + i * 2) * .22), reage(o) { if (o.el !== 'agua' || !o.poder) return; this.off = 1; liberar('chama'); fazer('chama'); part(18, .8, 36, ['#fff', '#c4ecff', '#9aa'], 40, { vy: 3, g: -1, vida: 1 }); som('agua'); fs.forEach(f => f.visible = false); aviso('As chamas mágicas se apagaram'); }, rot: 'Examinar', usa: () => falar(null, ['Uma chama mágica que nunca se apaga. Talvez com o poder da água...']) }); }
  // portão rúnico: raio
  bloquear('runa', [[38, 47]]); { const g = grupo(38, 47); for (let i = 0; i < 4; i++) { const c = caixa(.1, 1.5, .1, MAT.ferro); c.position.set(-.36 + i * .24, .75, 0); g.add(c); } const t = caixa(1, .14, .16, MAT.ferro); t.position.y = 1.4; g.add(t); const p = grupo(40, 45), c = caixa(.5, 1.5, .5, MAT.pedra); c.position.y = .75; p.add(c); const l = new THREE.Mesh(new THREE.OctahedronGeometry(.28), new THREE.MeshBasicMaterial({ color: 0x5b6480 })); l.position.y = 1.85; p.add(l); chao[id(40, 45)] = 1; const abre = () => { g.position.y = -1.5; l.material.color.set(0xffe14a); liberar('runa'); }; if (feito('runa')) abre(); objeto({ tipo: 'pilar', x: 40, z: 45, off: feito('runa'), reage(o) { if (o.el !== 'raio' || !o.poder) return; this.off = 1; raioEntre({ x: 40, y: 4, z: 45 }, { x: 40, y: 1.9, z: 45 }); abre(); fazer('runa'); som('porta'); aviso('O mecanismo antigo acordou'); }, rot: 'Examinar', usa: () => falar(null, ['Um pilar antigo, frio e apagado. Falta energia: o poder do raio poderia acordá-lo.']) }); }
  // pedra rachada: cavaleiro
  bloquear('pedra', [[18, 51]]); if (feito('pedra')) liberar('pedra'); else { const g = grupo(18, 51), c = new THREE.Mesh(new THREE.DodecahedronGeometry(.62, 0), MAT.pedra); c.position.y = .5; c.castShadow = true; g.add(c); const k = caixa(.06, .7, .06, lam(null, 0x3a3648)); k.position.set(.1, .6, .56); k.rotation.z = .5; g.add(k); let n = 3; objeto({ tipo: 'pedra', x: 18, z: 51, reage(o) { if (!o.corte) return; part(18, .7, 51, ['#a9a6b8', '#6c6982'], 12); som('bloqueio'); if (--n > 0) return; this.off = 1; liberar('pedra'); fazer('pedra'); sumir2(g); som('quebra'); tremor = .3; part(18, .6, 51, ['#a9a6b8', '#6c6982', '#fff'], 36, { vel: 5 }); aviso('A pedra se partiu'); }, rot: 'Examinar', usa: () => falar(null, ['A pedra está rachada. Uma arma de perto a quebraria com alguns golpes.']) }); }
  // portão da arena
  bloquear('arena', [[23, 19], [24, 19], [25, 19]]); portaoArena = grupo(24, 19); for (let i = 0; i < 9; i++) { const r = caixa(.26, 2.1 + (i % 3) * .3, .26, MAT.casca); r.position.set(-1.6 + i * .4, .9, 0); r.rotation.z = (i % 3 - 1) * .35; portaoArena.add(r); } if (S.selos.length === 3) abrirArena(); objeto({ tipo: 'porta', x: 24, z: 19.6, rot: 'Examinar', vale: () => S.selos.length < 3, usa: () => falar(null, [`Raízes vivas trancam a passagem. ${3 - S.selos.length === 1 ? 'Ainda falta 1 selo' : `Ainda faltam ${3 - S.selos.length} selos`} na floresta.`]) });
  // altar de descanso
  { const g = grupo(26.5, 35), b = caixa(1, .5, 1, MAT.pedra); b.position.y = .25; g.add(b); const c = new THREE.Mesh(new THREE.OctahedronGeometry(.35), new THREE.MeshBasicMaterial({ color: 0x7dffd0 })); c.position.y = 1.2; g.add(c); chao[id(27, 35)] = 1; chao[id(26, 35)] = 1; objeto({ tipo: 'altar', x: 26.5, z: 35, anima: t => { c.rotation.y = t; c.position.y = 1.2 + Math.sin(t * 2) * .1; }, rot: 'Descansar', usa: () => descansar('mata') }); }
  objeto({ tipo: 'fonte', x: 24, z: 74, alc: 2.6, rot: 'Descansar', usa: () => descansar('vila') });
  // placas
  const placa = (x, z, l) => { const g = grupo(x, z), p = caixa(.14, .8, .14, MAT.madeira), t = caixa(.9, .5, .1, MAT.tabua); p.position.y = .4; t.position.y = .85; g.add(p, t); chao[id(x, z)] = 1; objeto({ tipo: 'placa', x, z, rot: 'Ler', usa: () => falar('Placa', l) }); };
  placa(21, 62, ['Floresta Sussurrante, ao norte. Cuidado com monstros!', 'Gosmas temem raio. Goblins da brasa temem água. Esqueletos musgosos temem fogo.']); placa(27, 51, ['Oeste: Selo do Oeste. Leste: Selo do Leste. Noroeste: Ruínas.', 'Inimigos dentro de poças levam mais dano de raio. Mato alto pega fogo.']); placa(20, 24, ['Norte: a Árvore Ancestral. Quem passar daqui, leve poções.']);
  // moradores
  const pessoa = (tipo, x, z, nome, fala, o = {}) => { const g = sprite(folha(tipo)); cenario.add(g); chao[id(Math.round(x), Math.round(z))] = 1; pose(g, x, z, 'd', 0); objeto({ tipo: 'npc', nome, x, z, g, alc: o.alc, rot: o.rot || 'Falar', usa: fala, marca: o.marca, anima: () => { const d = dist(P, { x, z }); pose(g, x, z, d < 3.2 ? dirDe(P.x - x, P.z - z) : 'd', 0, Math.sin(tempo * 2 + x) > .6 ? .03 : 0); } }); };
  pessoa('ancia', 22, 71, 'Anciã Mirta', falaAncia, { marca: () => !S.falou || (S.fim && !feito('mirta')) || (S.fim2 && !feito('mirta2')) || (S.fim3 && !feito('mirta3')) || (S.fim4 && !feito('mirta4')) ? '!' : '' });
  pessoa('ferreiro', VILA.bento.x, VILA.bento.z, 'Bento, o ferreiro', () => falar('Bento, o ferreiro', [eu().forja], () => loja('arma')));
  objeto({ tipo: 'bigorna', x: VILA.oficina.x + .6, z: VILA.oficina.z + 1, alc: 2.2, rot: 'Forjar', usa: () => loja('arma') });
  pessoa('pocoes', VILA.loja.x, VILA.loja.z + .2, 'Dália', () => falar('Dália', [S.cls === 'mago' ? 'Boas-vindas à lojinha! Tem poção, cajado, manto... e nada de testar magia no balcão.' : 'Boas-vindas à lojinha! Tem poção, arma, roupa... é só escolher.'], () => abrirLoja()), { alc: 2.7, rot: 'Comprar', marca: () => '$' });
  pessoa('menino', VILA.tico.x, VILA.tico.z, 'Tico', falaTico, { marca: () => S.gato === 0 ? '?' : S.gato === 2 ? '!' : '' });
  pessoa('viajante', VILA.ravi.x, VILA.ravi.z, 'Ravi, o viajante', () => falar('Ravi, o viajante', S.fim && !feito('praia') ? ['O caminho do oeste abriu! No fim da rua do meio dá para descer até a Costa dos Corais.', 'Tem farol, navio naufragado e tesouro enterrado todo dia. Leve poções: os caranguejos não gostam de visita.'] : feito('mirta2') ? ['No pântano, fuja da lama e não pise na gosma verde. O veneno não derruba, mas abre caminho para quem derruba.', 'Vi uma moça de chapéu num casebre, no meio do pântano. Ela parecia precisar de ajuda.'] : S.chefe ? ['Nas minas, acenda as tochas pelo caminho. Dizem que quem acende todas fica mais forte.'] : [eu().dica, { raio: 'O seu elemento acorda coisas antigas. Procure um pilar apagado perto do Selo do Leste.', agua: 'Há uma chama que nunca se apaga a oeste do altar da floresta. Aposto que você consegue.', fogo: 'Um matagal de cipós fecha uma gruta ao norte do Selo do Oeste. O seu elemento resolve.' }[fam(S.el)]]));
  // gato
  { const casaG = S.gato >= 3, g = sprite(gato()); cenario.add(g); const p = casaG ? [VILA.gato.x, VILA.gato.z] : [34, 30]; if (S.gato === 2) g.visible = false; pose(g, ...p, 'd', 0); objeto({ tipo: 'gato', x: p[0], z: p[1], off: S.gato === 2, g, rot: 'Fazer carinho', usa: o => { if (S.gato >= 3) return falar('Mingau', ['Purrrr...']); S.gato = 2; o.off = 1; g.visible = false; part(p[0], .6, p[1], ['#ff8fb0', '#fff'], 14, { vy: 3, g: 1 }); som('cura'); falar('Mingau', ['Miau!', 'O gato pulou na sua mochila. Leve-o de volta para o Tico, na vila.'], salvar); }, anima: () => { g.corpo.position.y = Math.abs(Math.sin(tempo * 1.5)) * .05; } }); }
  if (S.chefe && !S.fim) criarFragmento();
  montarObjetosMina({ grupo, bau, pessoa, placa }); montarObjetosPantano({ grupo, bau, pessoa, placa }); montarObjetosCastelo({ grupo, bau, pessoa, placa }); montarObjetosPraia({ grupo, bau, pessoa, placa }); montarObjetosCampo({ grupo, bau, pessoa, placa });
  objetosDiario({ grupo, pessoa }); objetosMundo({ grupo }); objetosArena({ grupo }); objetosPesadelo({ grupo }); objetosSemana({ grupo }); objetosRenascer({ grupo });
  objeto({ tipo: 'torre', x: 18, z: 63.2, alc: 2.1, rot: 'Torre dos Ecos', usa: () => abrirTorre() });
}
const cenario = new THREE.Group(); cena.add(cenario); const sumir2 = g => { cenario.remove(g); };
function limparCenario() { while (cenario.children.length) cenario.remove(cenario.children[0]); for (const e of [...objs]) if (e.tipo === 'frag' && !e.off) sumir(e.m); }
function descansar(cp) { S.cp = cp; limparVenenos(); P.hp = vidaMax(); P.en = S.energia; part(P.x, .8, P.z, ['#7dffd0', '#fff'], 24, { vy: 4, g: 1 }); som('cura'); aviso('Vida e energia cheias. Jogo salvo'); salvar(); }
function ferirSelo(s, d) { if (s.guardas.some(g => g.hp > 0)) { s.mostra = 0; if (tempo - (s.av || -9) > 1) { s.av = tempo; flutua(s.x, 2.6, s.z, 'Protegido pelos guardas', '#e2b8ff', 15); som('bloqueio'); } return; } s.hp -= Math.round(d); s.flash = .12; if (s.hp <= 0 && s.mina) return libertar(s); if (s.hp <= 0 && s.pantano) return quebrarCaldeirao(s); if (s.hp <= 0 && s.castelo) return soltarRetrato(s); s.mostra = 3; part(s.x, 1.3, s.z, ['#c06af0', '#fff'], 8); som('bloqueio'); if (s.hp <= 0) { s.off = 1; s.c.visible = s.bo.visible = false; chao[id(s.x, s.z)] = 0; S.selos.push(s.selo); part(s.x, 1.3, s.z, ['#c06af0', '#fff', '#7a3ab0'], 60, { vel: 8 }); som('quebra'); tremor = .4; soltar(s.x, s.z + 1, 12); ganharXp(25); P.hp = Math.min(vidaMax(), P.hp + vidaMax() * .3); const n = S.selos.length; if (n === 3) { abrirArena(); som('porta'); } aviso(n === 3 ? 'O caminho para a Árvore Ancestral se abriu' : `${s.nome} quebrado: ${n} de 3`); salvar(); } }

// ---------- conversas ----------
const ordem = () => eu().ordem, rival = () => eu().rival;
function falaAncia() {
  const n = 'Anciã Mirta';
  if (S.fim && !feito('mirta')) return falar(n, ['Você voltou! E a floresta tem cor outra vez...', `Deixe-me ver o fragmento. Aqui, na borda: o brasão da Espada e o da Torre, lado a lado.`, `Nem a ${ordem()} nem ${rival()} quebraram a coroa sozinhos. Alguém quis esta guerra.`, 'Faltam três fragmentos. O próximo está nas Minas Congeladas. A entrada fica a nordeste da vila, e a neve que a fechava já cedeu.', 'Três mineiros estão presos lá. Traga-os para casa, por favor. E veja seu mapa quando se perder.'], () => { fazer('mirta'); S.moedas += 50; som('moeda'); aviso('Mirta entregou 50 moedas'); });
  if (S.fim2 && !feito('mirta2')) return falar(n, ['O segundo fragmento! E os mineiros em casa. A vila inteira canta o seu nome.', 'Esta marca... um rosto sem nada. É o sinal do Rei Sem Rosto. Achei que fosse só história para assustar criança.', `Foi ele quem fez a ${ordem()} e ${rival()} se odiarem. E ainda há dois fragmentos por aí.`, 'O próximo está no Pântano das Bruxas. O gelo derreteu e a água baixou: o caminho fica no sul da vila.', 'Lá mora a Cuca. A névoa dela sai de três caldeirões. Quebre os três e ela aparece.'], () => { fazer('mirta2'); S.moedas += 100; S.pts += 3; som('nivel'); aviso('Mirta entregou 100 moedas e 3 pontos de atributo'); salvar(); });
  if (S.fim3 && !feito('mirta3')) return falar(n, ['O terceiro fragmento! E ainda por cima a Cuca parou de assustar as crianças.', 'Escute... os pedaços sussurram um nome. É o nome que o Rei Sem Rosto perdeu.', `Ele não quer a coroa para reinar. Quer que ninguém se lembre de quem ele foi. Por isso pôs a ${ordem()} contra ${rival()}.`, 'O último fragmento está com ele, no castelo que ninguém acha no mapa.', 'Mas ontem à noite uma carruagem sem cocheiro parou a sudeste da vila. Acho que ela espera por você.'], () => { fazer('mirta3'); S.moedas += 150; S.pts += 3; som('nivel'); aviso('Mirta entregou 150 moedas e 3 pontos de atributo'); salvar(); });
  if (S.fim4 && !feito('mirta4')) return falar(n, ['A coroa... inteira. Achei que não viveria para ver este dia.', `A ${ordem()} e ${rival()} assinaram a paz hoje cedo, na praça. As crianças correram entre os soldados.`, 'E eu me lembrei! O nome dele era Artur. Vamos escrever esse nome na fonte, para ninguém esquecer de novo.', 'A coroa quer ficar com você. Não para reinar: para lembrar. E, se quiser um desafio de verdade, olhe no espelho roxo ao norte da praça.'], () => { fazer('mirta4'); S.moedas += 300; S.pts += 3; som('nivel'); aviso('Mirta entregou 300 moedas e 3 pontos de atributo'); salvar(); });
  if (S.fim4) return falar(n, ['O reino está em paz, e você é a lenda dele. Os pesadelos do espelho e o desafio da semana ainda esperam por gente corajosa.', S.nivel >= NIVEL_MAX ? 'E ao lado da horta há um altar. Dizem que a Fênix deixa os maiores heróis recomeçarem, por um preço.' : 'E continue treinando: no nível 40, o Altar da Fênix vai querer conhecer você.']);
  if (S.fim3) return falar(n, [S.rei ? 'Pegue o último fragmento, no trono!' : 'A carruagem sem cocheiro está a sudeste da vila. Ela leva ao castelo do Rei Sem Rosto. Liberte os três retratos para abrir a porta do trono.', 'E o espelho roxo, ao norte da praça, guarda os pesadelos dos chefes que você já venceu.']);
  if (S.fim2) return falar(n, [S.caldeiroes.length < 3 ? `O caminho do pântano fica no sul da vila. ${S.caldeiroes.length ? `Você já quebrou ${S.caldeiroes.length} de 3 caldeirões.` : 'Quebre os três caldeirões da névoa.'}` : 'A névoa sumiu! Falta a Cuca, ao sul do pântano. Ela faz cópias: procure a da fita dourada no chapéu.']);
  if (S.chefe) return falar(n, [S.presos.length < 3 ? `As Minas Congeladas ficam a nordeste da vila. ${S.presos.length ? `Você já salvou ${S.presos.length} de 3 mineiros.` : 'Três mineiros esperam por ajuda.'}` : 'Os três mineiros estão salvos! Falta o Golem. Quebre a armadura dele primeiro.']);
  if (!S.falou) return falar(n, [`Então a ${ordem()} mandou só você${S.nome ? ', ' + S.nome : ''}? Bem... é melhor que ninguém.`, 'Há cem anos a Espada e a Torre estão em guerra. Agora a coroa que protegia o reino se partiu em quatro.', 'Um fragmento caiu na Floresta Sussurrante e corrompeu a Árvore Ancestral.', 'Três selos trancam o caminho até ela. Vença os guardas de cada um e quebre os cristais.', 'Leve estas duas poções. E desconfie de quem disser que a culpa é só do outro lado.'], () => { S.falou = 1; S.pocoes += 2; som('cura'); aviso('Você recebeu 2 poções'); salvar(); });
  falar(n, [S.selos.length === 3 ? 'Os três selos caíram! A Árvore espera ao norte. A fraqueza dela muda conforme a luta: observe a cor das folhas.' : `Você quebrou ${S.selos.length} de 3 selos. A ponte ao norte leva à floresta. A fonte da praça cura suas feridas.`]);
}
function falaTico() {
  if (S.gato === 0) falar('Tico', ['Meu gato, o Mingau, correu para a floresta e não voltou...', 'Ele gosta de lugar com lago, lá para o nordeste. Você pode procurar?'], () => { S.gato = 1; salvar(); });
  else if (S.gato === 2) falar('Tico', ['MINGAU! Você achou ele!', 'Toma, eu guardei isto para quem ajudasse: minhas moedas e um amuleto que era do meu avô.'], () => { S.gato = 3; S.moedas += 40; S.crit += .1; som('nivel'); aviso('Ganhou 40 moedas e o Amuleto da Sorte: mais acertos críticos'); const o = objs.find(q => q.tipo === 'gato'); o.off = 0; o.x = 30; o.z = 80; o.g.visible = true; pose(o.g, 30, 80, 'd', 0); salvar(); });
  else falar('Tico', [S.gato === 3 ? 'O Mingau dormiu o dia inteiro. Acho que ele teve uma aventura e tanto!' : 'O Mingau é laranja e gosta de lago. Procure no nordeste da floresta!']);
}
let fala = null;
function falar(nome, linhas, fim) { modo = 'fala'; fala = { nome, linhas, i: 0, c: 0, fim }; P.bloq = 0; $('#fala').hidden = false; $('#fala b').textContent = nome || ''; $('#fala b').hidden = !nome; $('#fala p').textContent = ''; }
function avancarFala() { if (!fala) return; const l = fala.linhas[fala.i]; if (fala.c < l.length) { fala.c = l.length; $('#fala p').textContent = l; return; } if (++fala.i < fala.linhas.length) { fala.c = 0; return; } const f = fala.fim; fala = null; $('#fala').hidden = true; modo = 'jogo'; engole = .2; if (f) f(); }
let tAviso; function aviso(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('on'), 3400); }

// ---------- níveis, loja, painéis ----------
// LOJA. tipo 'uso' acumula na mochila; os outros são equipados (um por espaço). so: classe que pode usar
const ITENS = {
  vermelha: { tipo: 'uso', ico: 'pocao', nome: 'Poção vermelha', txt: 'Cura 45% da vida', tecla: '1', custo: 12, max: 9, campo: 'pocoes' },
  azul: { tipo: 'uso', ico: 'azul', nome: 'Poção azul', txt: 'Devolve 60 de energia', tecla: '2', custo: 10, max: 9, campo: 'azuis' },
  furia: { tipo: 'uso', ico: 'furia', nome: 'Elixir da fúria', txt: '+35% de dano por 20 segundos', tecla: '3', custo: 18, max: 5, campo: 'furias' },
  pena: { tipo: 'uso', ico: 'pena', nome: 'Pena de fênix', txt: 'Se você cair, levanta com metade da vida', custo: 45, max: 2, campo: 'penas' },
  espada: { tipo: 'arma', so: 'cavaleiro', ico: 'espada', nome: 'Espada de escudeiro', txt: 'Sua primeira espada', custo: 0 },
  sabre: { tipo: 'arma', so: 'cavaleiro', ico: 'sabre', nome: 'Sabre ligeiro', txt: 'Dano +10%, golpes 20% mais rápidos', custo: 45, b: { dano: .1, rit: .2 }, v: { lamina: '#9fe8d8', guarda: '#4a8f86' } },
  prata: { tipo: 'arma', so: 'cavaleiro', ico: 'prata', nome: 'Espada de prata', txt: 'Dano +30%, crítico +5%', custo: 85, b: { dano: .3, crit: .05 }, v: { lamina: '#ffffff', guarda: '#6f8fd8', longa: 1 } },
  montante: { tipo: 'arma', so: 'cavaleiro', ico: 'montante', nome: 'Montante do gigante', txt: 'Dano +65%, alcance maior, 15% mais lento', custo: 150, b: { dano: .65, rit: -.15, alc: .5 }, v: { lamina: '#f0b04a', guarda: '#a83a2a', longa: 3 } },
  cajado: { tipo: 'arma', so: 'mago', ico: 'cajado', nome: 'Cajado de aprendiz', txt: 'Seu primeiro cajado', custo: 0 },
  varinha: { tipo: 'arma', so: 'mago', ico: 'varinha', nome: 'Cajado de salgueiro', txt: 'Dano +10%, magias 20% mais rápidas', custo: 45, b: { dano: .1, rit: .2 }, v: { haste: '#d8b078', orbe: '#5fd0b0' } },
  cristal: { tipo: 'arma', so: 'mago', ico: 'cristal', nome: 'Cajado de cristal', txt: 'Dano +25%, poder elemental +20%', custo: 85, b: { dano: .25, poder: .2 }, v: { haste: '#8d95a6', orbe: '#7fd4ff' } },
  arqui: { tipo: 'arma', so: 'mago', ico: 'arqui', nome: 'Cajado do arquimago', txt: 'Dano +50%, a magia atravessa inimigos, 10% mais lento', custo: 150, b: { dano: .5, rit: -.1, fura: 3 }, v: { haste: '#e0a030', orbe: '#ff6fa8', coroa: 1 } },
  cota: { tipo: 'corpo', so: 'cavaleiro', ico: 'cota', nome: 'Cota de malha', txt: 'Você recebe 12% menos dano', custo: 60, b: { def: .12 } },
  placas: { tipo: 'corpo', so: 'cavaleiro', ico: 'placas', nome: 'Armadura dourada', txt: 'Você recebe 25% menos dano', custo: 130, b: { def: .25 }, v: { roupa: '#e8b84a', roupa2: '#b07a24', ombro: '#ffe08a', elmo: '#f0c860', elmo2: '#b8862c' } },
  manto: { tipo: 'corpo', so: 'mago', ico: 'manto', nome: 'Manto encantado', txt: 'Você recebe 12% menos dano', custo: 60, b: { def: .12 } },
  manto2: { tipo: 'corpo', so: 'mago', ico: 'manto2', nome: 'Manto das estrelas', txt: 'Você recebe 25% menos dano', custo: 130, b: { def: .25 }, v: { roupa: '#26345e', roupa2: '#141c3a', chapeu: '#26345e', chapeu2: '#141c3a' } },
  lamina: { tipo: 'arma', so: 'cavaleiro', req: 1, ico: 'lcristal', nome: 'Lâmina de cristal', txt: 'Dano +90%, crítico +10%', custo: 230, b: { dano: .9, crit: .1 }, v: { lamina: '#7fe8ff', guarda: '#5a4fc0', longa: 2 } },
  aurora: { tipo: 'arma', so: 'mago', req: 1, ico: 'caurora', nome: 'Cajado da aurora', txt: 'Dano +75%, poder elemental +35%, atravessa inimigos', custo: 230, b: { dano: .75, poder: .35, fura: 2 }, v: { haste: '#5a4fc0', orbe: '#8fffd8', coroa: 1 } },
  polar: { tipo: 'corpo', so: 'cavaleiro', req: 2, ico: 'apolar', nome: 'Armadura polar', txt: 'Você recebe 36% menos dano', custo: 210, b: { def: .36 }, v: { roupa: '#a8dcff', roupa2: '#5f8fc8', ombro: '#e8fbff', elmo: '#d8f0ff', elmo2: '#7fa8d8' } },
  mpolar: { tipo: 'corpo', so: 'mago', req: 2, ico: 'mpolar', nome: 'Manto polar', txt: 'Você recebe 36% menos dano', custo: 210, b: { def: .36 }, v: { roupa: '#d8f0ff', roupa2: '#7fa8d8', chapeu: '#d8f0ff', chapeu2: '#7fa8d8' } },
  cravos: { tipo: 'anel', req: 1, ico: 'cravos', nome: 'Botas com cravos', txt: 'Você não escorrega no gelo e anda 8% mais rápido', custo: 70, b: { cravo: 1, vel: .08 } },
  fortuna: { tipo: 'anel', ico: 'anel', nome: 'Anel da fortuna', txt: 'Inimigos soltam 50% mais moedas', custo: 50, b: { moeda: .5 } },
  vigor: { tipo: 'anel', ico: 'anelv', nome: 'Anel do vigor', txt: 'Recupera vida aos poucos', custo: 65, b: { cura: 1.2 } },
  foco: { tipo: 'anel', ico: 'anelf', nome: 'Anel do foco', txt: 'A energia volta bem mais rápido', custo: 65, b: { regen: 4 } },
};
Object.assign(ITENS, ITENS_NOVOS);
const base = () => BASE_NOVA[S.cls] || eu().ico, usando = t => S.eq[t] || (t === 'arma' ? base() : ''), possui = k => !ITENS[k].custo || S.itens.includes(k);
const bonus = c => { if (torre?.num) return 0; let n = 0; for (const t of ['arma', 'corpo', 'anel']) n += ITENS[usando(t)]?.b?.[c] || 0; return n + (TORRE.ELEMS[S.el]?.b[c] || 0) + (!torre && P.comida?.b[c] || 0); };
const poder = () => torre?.num ? 1 : S.poder + bonus('poder') + S.ren * TORRE.REN.poder;
const visual = () => ({ ...ITENS[usando('corpo')]?.v, ...ITENS[usando('arma')]?.v });
const ABAS = { uso: ['Poções', 'pocao'], arma: ['Armas', 'espada'], corpo: ['Vestes', 'cota'], anel: ['Anéis', 'anel'] };
function htmlLoja(aba) {
  const m = Math.floor(S.moedas), ks = Object.keys(ITENS).filter(k => { const I = ITENS[k]; return !I.torre && !I.caca && serve(I) && (!I.req || S.chefe) && I.tipo === aba; });
  const linha = k => { const I = ITENS[k]; let bt, q = ''; if (I.tipo === 'uso') { q = `<em>Você tem ${S[I.campo]}</em>`; const ch = S[I.campo] >= I.max, f = I.custo - m; bt = `<button id="i-${k}" data-b="${k}" ${ch || f > 0 ? 'disabled' : ''}>${ch ? 'Cheio' : f > 0 ? `Faltam ${f}` : `${img('moeda')} ${I.custo}`}</button>`; }
    else if (usando(I.tipo) === k) bt = I.tipo === 'arma' ? '<button disabled class="em">Em uso</button>' : `<button id="i-${k}" data-b="${k}" class="em">Tirar</button>`; else if (possui(k)) bt = `<button id="i-${k}" data-b="${k}" class="eq">Usar</button>`; else if (I.req > S.presos.length) bt = `<button disabled>Resgate ${I.req} ${I.req > 1 ? 'mineiros' : 'mineiro'}</button>`; else { const f = I.custo - m; bt = `<button id="i-${k}" data-b="${k}" ${f > 0 ? 'disabled' : ''}>${f > 0 ? `Faltam ${f}` : `${img('moeda')} ${I.custo}`}</button>`; }
    return `<div class="${usando(I.tipo) === k ? 'mudou' : ''}">${img(I.ico, 'g')}<span><b>${I.nome}</b><small>${I.txt}${I.tecla ? ` <kbd>${I.tecla}</kbd>` : ''}</small>${q}</span>${bt}</div>`; };
  return `<h2>Lojinha da Dália</h2><p class="bol">${img('moeda')} ${m} moedas</p><div class="abas" role="group" aria-label="Seções da loja">${['uso', 'arma', 'corpo', 'anel'].map(a => `<button id="aba-${a}" data-t="${a}" aria-pressed="${a === aba}">${img(a === 'arma' ? eu().ico : a === 'corpo' ? eu().roupa : ABAS[a][1])}<span>${ABAS[a][0]}</span></button>`).join('')}</div><div class="itens">${ks.map(linha).join('')}</div><button class="b2" data-a="fechar">Sair</button>`;
}
let abaLoja = 'uso';
function abrirLoja() { painel('loja', htmlLoja(abaLoja)); }
function refazLoja(i) { if (mochilaAberta()) return refazMochila(i); if ($('#hforja')) return refazForja(i); $('#painel .cx').innerHTML = htmlLoja(abaLoja); const e = document.getElementById(i); (e && !e.disabled ? e : $('#painel .itens button:not([disabled])') || $('#painel [data-a=fechar]')).focus({ preventScroll: true }); }
function comprar(k) {
  if (rede) return rede.compra(k);
  const I = ITENS[k], i = 'i-' + k;
  if (I.tipo === 'uso') { if (S.moedas < I.custo || S[I.campo] >= I.max) return; S.moedas -= I.custo; S[I.campo]++; som('moeda'); }
  else if (possui(k)) { S.eq[I.tipo] = usando(I.tipo) === k ? '' : k; som('bloqueio'); }
  else { if (S.moedas < I.custo || I.req > S.presos.length) return; S.moedas -= I.custo; S.itens.push(k); S.eq[I.tipo] = k; som('nivel'); }
  hudA = ''; if (I.tipo !== 'uso') { criarHeroi(); desenharHeroi(); } salvar(); refazLoja(i);
}
function beberAzul() { if (pesa) return aviso('No Pesadelo só vale o frasco vermelho'); if (torre?.semana) return aviso('No desafio só vale o frasco vermelho'); if (torre?.duelo) return aviso('No duelo só vale a poção vermelha'); if (S.azuis < 1) return flutua(P.x, 2.2, P.z, 'Sem poções azuis', '#a9c4ff', 15); if (P.en >= S.energia) return; S.azuis--; P.en = Math.min(S.energia, P.en + 60); flutua(P.x, 2, P.z, '+60 energia', '#8fc4ff'); part(P.x, 1, P.z, ['#3f8ff0', '#c4e2ff'], 14, { vy: 3, g: 2 }); som('cura'); }
function beberFuria() { if (pesa) return aviso('No Pesadelo só vale o frasco vermelho'); if (torre?.semana) return aviso('No desafio só vale o frasco vermelho'); if (torre?.duelo) return aviso('No duelo só vale a poção vermelha'); if (S.furias < 1) return flutua(P.x, 2.2, P.z, 'Sem elixir', '#ffc98a', 15); if (P.furia > 0) return; S.furias--; P.furia = 20; flutua(P.x, 2.2, P.z, 'Fúria!', '#ffb04a', 22); part(P.x, 1, P.z, ['#f08a2a', '#ffe2a0'], 24, { vy: 4, g: 2 }); som('fogo'); }

const PONTOS_NIVEL = 3, NIVEL_MAX = TORRE.NIVEL_MAX;
// cada atributo: ícone, nome, limite, o que um ponto faz e como mostrar o valor
const V = (k, n, v) => (TORRE.valePts(k, n) * v).toLocaleString('pt-BR');
const ATRIB = {
  forca: { ico: 'espada', nome: 'Força', por: { atk: .05 }, ver: n => `Dano dos ataques +${V('forca', n, 5)}%` },
  vital: { ico: 'vida', nome: 'Vitalidade', por: { vidaMax: 9 }, ver: n => `Vida máxima +${V('vital', n, 9)}` },
  espirito: { ico: 'cajado', nome: 'Espírito', por: { energia: 7, regen: .5 }, ver: n => `Energia +${V('espirito', n, 7)}, volta mais rápido` },
  elem: { ico: 'estrela', nome: 'Elemento', por: { poder: .08 }, ver: n => `Poder elemental +${V('elem', n, 8)}%` },
  agil: { ico: 'bota', nome: 'Agilidade', por: { vel: .02 }, ver: n => `Andar e atacar +${V('agil', n, 2)}%` },
  sorte: { ico: 'alvo', nome: 'Sorte', por: { crit: .025 }, ver: n => `Chance de crítico +${V('sorte', n, 2.5)}%` },
};
for (const k in ATRIB) ATRIB[k].max = TORRE.MAXST[k];
function gastar(k, n = 1) { if (rede) return rede.envia({ t: 'st', k, n }); const A = ATRIB[k]; n = Math.min(n, S.pts, A.max - S.st[k]); if (n <= 0) return; const q = TORRE.valePts(k, S.st[k] + n) - TORRE.valePts(k, S.st[k]); S.st[k] += n; S.pts -= n; for (const c in A.por) S[c] += A.por[c] * q; if (k === 'vital') P.hp += 9 * q; }
const tirarPontos = () => { for (const k in ATRIB) { const q = TORRE.valePts(k, S.st[k]); for (const a in ATRIB[k].por) S[a] -= ATRIB[k].por[a] * q; S.pts += S.st[k]; S.st[k] = 0; } };
const postos = () => Object.values(S.st).reduce((a, b) => a + b, 0);
function refazer() { // devolve todos os pontos em troca de moedas; os bônus de baús e missões ficam
  const c = TORRE.custoRefaz(S.nivel); if (torre || !postos() || S.moedas < c) return; if (rede) { rede.guarda(); return rede.envia({ t: 'refaz' }); }
  S.moedas -= c; tirarPontos(); P.hp = Math.min(P.hp, vidaMax()); P.en = Math.min(P.en, S.energia); hudA = ''; som('nivel'); salvar();
}
// jogos salvos antes dos atributos: devolve cada nível em pontos e mantém os bônus dos baús e do amuleto
function converter(s) {
  if (s.st) return Object.assign(NOVO(), s); const n = Object.assign(NOVO(), s), z = NOVO(), tem = b => n.feitos.includes(b);
  Object.assign(n, { vidaMax: tem('b1') ? 25 : 0, regen: z.regen + (tem('b2') ? 3 : 0), poder: z.poder + (tem('b3') ? .2 : 0), atk: z.atk + (tem('b4') ? .15 : 0), vel: z.vel + (tem('b5') ? .1 : 0), crit: z.crit + (n.gato >= 3 ? .1 : 0), energia: z.energia, pts: (n.nivel - 1) * PONTOS_NIVEL }); return n;
}
function ganharXp(n) {
  if (S.nivel >= NIVEL_MAX) return; if (rede) rede.xp(n); S.xp += n; let subiu = 0, aprendeu = 0; while (S.nivel < NIVEL_MAX && S.xp >= xpProx()) { S.xp -= xpProx(); S.nivel++; S.pts += PONTOS_NIVEL; subiu = 1; if (S.nivel === 3) aprendeu = 1; } if (!subiu) return;
  P.hp = vidaMax(); P.en = S.energia; som('nivel'); part(P.x, 1, P.z, ['#ffe27a', '#fff'], 40, { vy: 6 }); anel(P.x, P.z, 1.6, '#ffe27a', .6, { cresce: .8, seg: P }); flutua(P.x, 2.5, P.z, `Nível ${S.nivel}!`, '#ffe27a', 26);
  aviso(S.nivel >= NIVEL_MAX && avisoMax() ? avisoMax() : aprendeu && !S.ren ? `Nível ${S.nivel}: você aprendeu ${CLASSES[S.cls].especial} e tem ${S.pts} pontos` : `Nível ${S.nivel}: ${S.pts} pontos para distribuir`); salvar();
}
let pend = {}; const usados = () => Object.values(pend).reduce((a, b) => a + b, 0);
function htmlStats() {
  const r = S.pts - usados(); return topoTela('Atributos', `<span class="pts"><b>${r}</b> ${r === 1 ? 'ponto' : 'pontos'}</span>`) + `<div class="stats">${Object.keys(ATRIB).map(k => { const A = ATRIB[k], p = pend[k] || 0, n = S.st[k] + p; return `<div class="${p ? 'mudou' : ''}">${img(A.ico, 'g')}<span><b>${A.nome}</b><small>${A.ver(n)}${n >= A.max ? '. No máximo' : n >= TORRE.MEIO[k] ? '. O próximo ponto vale metade' : ''}</small></span><button id="m-${k}" data-s="${k}" data-d="-1" aria-label="Tirar ponto de ${A.nome}" ${p ? '' : 'disabled'}>-</button><strong>${n}</strong><button id="p-${k}" data-s="${k}" data-d="1" aria-label="Pôr ponto em ${A.nome}" ${r > 0 && n < A.max ? '' : 'disabled'}>+</button></div>`; }).join('')}</div><div class="spe">${usados() ? '<div class="dois"><button class="b2" data-a="fechar">Cancelar</button><button class="b1" id="conf" data-a="confirmar">Confirmar</button></div>' : `<p>Ganhe ${PONTOS_NIVEL} pontos a cada nível.</p><button class="b1" data-a="fechar">Voltar ao jogo</button>${postos() && !torre ? `<button class="b2" id="refaz" data-a="refazer" ${S.moedas < TORRE.custoRefaz(S.nivel) ? 'disabled' : ''}>Redistribuir pontos ${img('moeda')} ${TORRE.custoRefaz(S.nivel)}</button>` : ''}`}</div>`;
}
function abrirStats() { pend = {}; painel('stats', htmlStats()); }
function mexer(b) { const k = b.dataset.s, i = b.id; pend[k] = (pend[k] || 0) + +b.dataset.d; $('#painel .cx').innerHTML = htmlStats(); const e = document.getElementById(i); (e.disabled ? $('#conf') || $('#painel button:not([disabled])') : e).focus({ preventScroll: true }); }
function loja(t) {
  if (t === 'arma') abrirForja();
}
function painel(tipo, html) { modo = 'painel'; $('#passe').hidden = true; P.bloq = 0; const p = $('#painel'), nova = p.hidden || p.dataset.t !== tipo; p.hidden = false; p.dataset.t = tipo; p.innerHTML = `<div class="cx">${html}</div>`; if (nova) p.scrollTop = 0; /* o navegador guarda a rolagem da tela anterior */ painelT = performance.now(); setTimeout(() => (p.querySelector('[data-foco]') || p.querySelector('button:not([disabled])'))?.focus({ preventScroll: true }), 260); } let painelT = 0;
function fechar() { $('#painel').hidden = true; modo = 'jogo'; engole = .2; salvar(); }
const celular = () => document.body.classList.contains('toque');
function pausar(de) {
  if (modo !== 'jogo' && de !== 'pausa') return; const c = CLASSES[S.cls], pw = poderDe(S.cls, S.el);
  const acao = (a, i, t, x = '', id = '') => `<button class="b2"${id ? ` id="${id}"` : ''} data-a="${a}"${x}>${img(i)}<span>${t}</span></button>`, sair = pesa ? '<button class="b2 sai" data-a="sairpesa">Desistir do Pesadelo</button>' : torre ? `<button class="b2 sai" data-r="sair">Desistir e sair ${torre.semana ? 'do desafio' : torre.duelo ? 'do duelo' : torre.mundo ? 'da luta' : 'da torre'}</button>` : '';
  painel('pausa', topoTela('Pausa') + `<div class="pausa2"><div class="pficha"><div class="ficha"><canvas width="26" height="34" id="retrato"></canvas><div><b>${S.nome ? limpo(S.nome) : nomeCls(S.cls, S.ap)}</b><span>${nomeCls(S.cls, S.ap)} de ${deEl(S.el)}</span><span>Nível ${S.nivel}${S.ren ? ' ' + estrelasRen(S.ren) : ''}</span></div></div><ul><li>Ataque<b>${Math.round(ataque())}</b></li><li>Crítico<b>${Math.round(critico() * 100)}%</b></li><li>${raridade(S.el).nome}<b>${bonusEl(S.el)}</b></li></ul></div><div class="pacoes"><button class="b1" data-a="fechar" data-foco>Continuar</button>${acao('mochila', 'mochila', 'Mochila')}${acao('stats', 'estrela', `Atributos${S.pts ? ` <i>+${S.pts}</i>` : ''}`)}${botaoRank()}${celular() ? acao('som', mudo ? 'mudo' : 'som', mudo ? 'Ligar som' : 'Desligar som', '', 'p-som') + ($('#btela').hidden ? '' : acao('tela', 'tela', emTela() ? 'Sair da tela cheia' : 'Tela cheia', '', 'p-tela')) : ''}${sair}<button class="b2 sai" data-a="sair">${rede ? 'Sair do servidor' : 'Salvar e ir ao menu'}</button></div></div>${celular() ? '' : `<div class="teclas">${[['Andar', 'WASD'], ['Atacar', 'Espaço'], [c.defesa, 'Shift'], [pw[0], 'Q'], [c.especial, 'R'], ['Falar, abrir', 'E'], ['Poções', '1 2 3'], ['Atributos', 'C'], ['Mochila', 'I'], ['Mapa', 'M'], ['Passe', 'B'], ...(rede ? [['Frases', 'F'], ['Ranking', 'G']] : [])].map(l => `<span><kbd>${l[1]}</kbd>${l[0]}</span>`).join('')}</div>`}`); $('#retrato').getContext('2d').drawImage(deFrente(), 0, 0);
}
function final() { S.fim = 1; salvar(); som('nivel'); const m = Math.floor(S.tempo / 60); painel('final', `${img('coroa', 'gg')}<h2>Primeiro fragmento recuperado</h2><p>A Floresta Sussurrante voltou a ter cor. Mas o fragmento carrega dois brasões, o da Espada e o da Torre. Alguém mentiu sobre esta guerra.</p><p class="num">Nível ${S.nivel}, ${m < 1 ? 'menos de 1 minuto' : m === 1 ? '1 minuto' : m + ' minutos'} de jogo, ${S.feitos.filter(f => /^b\d/.test(f)).length} de 6 baús, ${S.mortes} ${S.mortes === 1 ? 'queda' : 'quedas'}</p><p>Fale com a Anciã Mirta na vila: o caminho para as Minas Congeladas se abriu.</p><button class="b1" data-a="fechar">Continuar explorando</button>`); }
$('#painel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || performance.now() - painelT < 250) return; som('clique');
  if (b.dataset.s) return mexer(b); if (b.dataset.b) return comprar(b.dataset.b); if (b.dataset.t) { abaLoja = b.dataset.t; return refazLoja(b.id); }
  if (b.dataset.cla) return clicaCla(b);
  const a = b.dataset.a; if (a === 'som') { $('#bsom').onclick({ currentTarget: $('#bsom') }); pausar('pausa'); return $('#p-som').focus(); } if (a === 'tela') return $('#btela').onclick({ currentTarget: $('#btela') }); if (a === 'fechar') fechar(); if (a === 'stats') abrirStats(); if (a === 'refazer') { const c = TORRE.custoRefaz(S.nivel); painel('stats', `<h2>Redistribuir pontos?</h2><p>Você recebe de volta ${postos()} pontos por ${c} moedas. Os bônus de baús e missões continuam.</p><button class="b1" data-a="refaz-sim">Pagar ${c} moedas</button><button class="b2" data-a="stats">Cancelar</button>`); } if (a === 'refaz-sim') { refazer(); abrirStats(); } if (a === 'mochila') abrirMochila(); if (a === 'rank') abrirRank(); if (a === 'rankmais') pedeRank(rankF?.l.length); if (a === 'pausa') { modo = 'jogo'; pausar(); } if (b.dataset.g) abrirMapa(b.dataset.g); if (b.dataset.pesa) return comecaPesadelo(b.dataset.pesa); if (a === 'sairpesa') return saiPesadelo(); if (a === 'vertec') { saiPesadelo(); return abrirMochila('tec'); } if (a === 'confirmar') { for (const k in pend) gastar(k, pend[k]); som('cura'); hudA = ''; fechar(); } if (a === 'sair') { salvar(); menu(); } if (a === 'voltar') { $('#painel').hidden = true; chefeSai(); tiros.splice(0).forEach(t => sumir(t.m)); heroi.visible = true; renascer(); modo = 'jogo'; engole = .2; salvar(); }
  if (a === 'forjar' && rede) { rede.guarda(); rede.envia({ t: 'forja' }); } else if (a === 'forjar') { S.moedas -= [30, 70, 130][S.arma]; S.arma++; som('bloqueio'); salvar(); refazLoja('forjar'); } 
});

// ---------- controles ----------
const tecla = {}, MAPA = { ShiftLeft: 'def', ShiftRight: 'def', KeyQ: 'pod', KeyR: 'esp', Digit1: 'poc', Numpad1: 'poc', Digit2: 'azul', Numpad2: 'azul', Digit3: 'furia', Numpad3: 'furia', /* para quem joga com as setas: */ KeyJ: 'atq', KeyZ: 'atq', KeyK: 'def', KeyX: 'def', KeyL: 'pod', KeyU: 'esp', KeyV: 'esp', KeyE: 'usar', Enter: 'usar', Space: 'atq2' }, apert = {}; let engole = 0, stick = { x: 0, y: 0 };
addEventListener('keydown', e => {
  if (modo === 'titulo' || modo === 'criar') return; if (/^(Arrow|Space)/.test(e.code) && modo !== 'painel') e.preventDefault(); if (e.repeat) return; ligarSom(); if (modo === 'painel' && !$('#passe').hidden) { if (/^(Escape|KeyB)$/.test(e.code)) sairPasse(); return; } if (e.target.matches?.('input')) { if (e.code === 'Escape') e.target.blur(); if (e.code === 'Enter') $(e.target.id === 'cl-cod' ? '#c-entra' : '#c-cria')?.click(); return; } tecla[e.code] = 1;
  if (modo === 'fala') { if (/Space|Enter|Key[EJZ]/.test(e.code)) { e.preventDefault(); avancarFala(); } return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { if (modo === 'jogo') pausar(); else if (modo === 'painel' && /pausa|loja|forja|stats|mapa|mochila|^torre$|frases|mural|nina|portal|^arena$|altar|semana$|^rank$|^skin$/.test($('#painel').dataset.t)) fechar(); return; }
  if (e.code === 'KeyF' && rede) { if (modo === 'jogo') rede.frases(); else if (modo === 'painel' && $('#painel').dataset.t === 'frases') fechar(); return; }
  if (e.code === 'KeyM') { if (modo === 'jogo') abrirMapa(); else if (modo === 'painel' && $('#painel').dataset.t === 'mapa') fechar(); return; }
  if (e.code === 'KeyB' && modo === 'jogo') return passeNoJogo();
  if (e.code === 'KeyL') { if (modo === 'jogo') abrirSkins(); else if (modo === 'painel' && $('#painel').dataset.t === 'skin') fechar(); return; }
  if (e.code === 'KeyG' && rede) { if (modo === 'jogo') abrirRank(); else if (rankAberto()) fechar(); return; }
  if (e.code === 'KeyI') { if (modo === 'jogo') abrirMochila(); else if (modo === 'painel' && mochilaAberta()) fechar(); return; }
  if (e.code === 'KeyT' || e.code === 'KeyC') { if (modo === 'jogo') abrirStats(); else if (modo === 'painel' && $('#painel').dataset.t === 'stats') fechar(); return; }
  if (modo === 'painel' && /^Arrow/.test(e.code)) { const b = [...document.querySelectorAll('#painel button:not([disabled])')], i = b.indexOf(document.activeElement); b[(i + (/Right|Down/.test(e.code) ? 1 : b.length - 1)) % b.length]?.focus(); return; }
  if (modo === 'jogo' && MAPA[e.code]) { apert[MAPA[e.code]] = .15; if (e.code === 'Enter') e.preventDefault(); }
});
addEventListener('keyup', e => { tecla[e.code] = 0; }); addEventListener('blur', () => { for (const k in tecla) tecla[k] = 0; stick = { x: 0, y: 0 }; segura.def = 0; segura.atq = 0; if (modo === 'jogo') pausar(); });
const segura = {}; fx.addEventListener('pointerdown', e => { ligarSom(); if (modo === 'fala') return avancarFala(); if (modo !== 'jogo') return; if (e.pointerType === 'mouse') ponteiro = 1; else toque(); });
// mousedown (e não pointerdown) porque só ele avisa quando os dois botões são usados juntos
let ponteiro = 0, rato = null;
fx.addEventListener('mousedown', e => { if (!ponteiro || modo !== 'jogo') return; mirarMouse(e); const k = e.button === 2 ? 'def' : e.button === 0 ? 'atq' : ''; if (k) { segura[k] = 1; apert[k] = .15; } });
addEventListener('mouseup', e => { if (!ponteiro) return; if (e.button === 0) segura.atq = 0; if (e.button === 2) segura.def = 0; if (!e.buttons) ponteiro = 0; });
fx.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; rato = { clientX: e.clientX, clientY: e.clientY, t: tempo }; if (segura.atq || segura.def) mirarMouse(e); }); fx.addEventListener('contextmenu', e => e.preventDefault());
function mirarMouse(e) { const [x, y] = naTela(P.x, .7, P.z), a = e.clientX - x, b = (e.clientY - y) * 1.25, n = Math.hypot(a, b) || 1; P.fx = a / n; P.fz = b / n; }
$('#fala').addEventListener('click', () => { ligarSom(); avancarFala(); });
function toque() { if (document.body.classList.contains('toque')) return; document.body.classList.add('toque'); tamanho(); }
if (matchMedia('(pointer:coarse)').matches) toque(); addEventListener('touchstart', toque, { once: true, passive: true });
// o iPhone às vezes não avisa que o dedo saiu (prévia de imagem, menu do sistema, ligação). Quem segura um controle se
// inscreve aqui e é solto quando o dedo já não está mais na tela, para nenhum botão ficar preso
const presos = [], soltaTudo = () => presos.forEach(p => p.solta());
addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && e.isPrimary) soltaTudo(); }, true); // primeiro dedo na tela: ninguém mais pode estar segurando
for (const n of ['touchend', 'touchcancel']) addEventListener(n, e => { const t = [...e.touches].map(q => q.target); for (const p of presos) { const id = p.pid(); if (id !== null && !t.some(q => p.els.some(x => x.contains(q)))) setTimeout(() => { if (p.pid() === id) p.solta(); }, 80); } }, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) soltaTudo(); }); addEventListener('pagehide', soltaTudo); addEventListener('blur', soltaTudo);
// sem isto o Safari trata o toque longo como prévia, lupa ou seleção, e o movimento de dois dedos como zoom
for (const a of [fx, $('#toques')]) a.addEventListener('touchstart', e => { if (e.cancelable && /^(jogo|fala|pesca)$/.test(modo)) e.preventDefault(); }, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault());
// com um dedo no joystick, o navegador não manda o clique do outro: os botões do alto (poções, mochila) respondem aqui
{ let d2 = null, ult = null, quando = 0;
  addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' || e.isPrimary || modo !== 'jogo') return; const b = e.target.closest?.('#hud button'); if (b) d2 = { id: e.pointerId, b }; }, true);
  addEventListener('pointerup', e => { if (d2?.id !== e.pointerId) return; const b = d2.b; d2 = null; if (!b.contains(document.elementFromPoint(e.clientX, e.clientY))) return; ult = b; quando = performance.now(); b.click(); }, true); addEventListener('pointercancel', () => { d2 = null; }, true);
  addEventListener('click', e => { if (e.isTrusted && ult?.contains(e.target) && performance.now() - quando < 500) { e.stopPropagation(); e.preventDefault(); } }, true); }
{ // joystick: funciona no lugar dele ou aparece onde o dedo encostar na metade esquerda da tela
  const z = $('#stick'), bola = z.firstElementChild; let pid = null, cx = 0, cy = 0, R = 66;
  const mv = e => { if (e.pointerId !== pid) return; let x = (e.clientX - cx) / R, y = (e.clientY - cy) / R; const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; } stick = n < .2 ? { x: 0, y: 0 } : { x, y }; bola.style.transform = `translate(${x * R * .55}px,${y * R * .55}px)`; };
  const fim = e => { if (pid === null || e.pointerId !== pid) return; pid = null; stick = { x: 0, y: 0 }; bola.style.transform = z.style.transform = ''; z.classList.remove('usa'); };
  const pega = (e, alvo, solto) => { if (pid !== null) return; ligarSom(); pid = e.pointerId; alvo.setPointerCapture(pid); const r = z.getBoundingClientRect(); R = r.width / 2; cx = r.left + R; cy = r.top + R; if (solto) { const nx = Math.max(R + 6, e.clientX), ny = lim(e.clientY, R + 6, vh - R - 6); z.style.transform = `translate(${nx - cx}px,${ny - cy}px)`; cx = nx; cy = ny; } z.classList.add('usa'); mv(e); };
  presos.push({ els: [z, fx], pid: () => pid, solta: () => fim({ pointerId: pid }) }); z.addEventListener('pointerdown', e => pega(e, z)); fx.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && modo === 'jogo' && e.clientX < vw * .45 && e.clientY > vh * .3) pega(e, fx, 1); });
  for (const a of [z, fx]) { a.addEventListener('pointermove', mv); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) a.addEventListener(n, fim); }
}
$('#mini').onclick = e => { e.currentTarget.blur(); if (modo === 'jogo') abrirMapa(); }; $('#nv').onclick = e => { e.currentTarget.blur(); if (modo === 'jogo') abrirStats(); }; $('#bpausa').onclick = e => { e.currentTarget.blur(); pausar(); }; $('#bsom').onclick = e => { e.currentTarget.blur(); ligarSom(); mudo = !mudo; if (mestre) mestre.gain.value = mudo ? 0 : .5; $('#bsom img').src = icone(mudo ? 'mudo' : 'som'); e.currentTarget.setAttribute('aria-label', mudo ? 'Ligar som' : 'Desligar som'); }; for (const [i, f] of [['#hazul', beberAzul], ['#hfuria', beberFuria]]) $(i).onclick = e => { e.currentTarget.blur(); if (modo === 'jogo') f(); }; $('#hpoc').onclick = e => { e.currentTarget.blur(); if (modo === 'jogo') beber(); };

// ---------- atualização ----------
let perto = null;
function atualizarJogador(dt) {
  const lig = c => tecla[c] ? 1 : 0; let x = lig('KeyD') + lig('ArrowRight') - lig('KeyA') - lig('ArrowLeft') + stick.x, z = lig('KeyS') + lig('ArrowDown') - lig('KeyW') - lig('ArrowUp') + stick.y; const n = Math.hypot(x, z); if (n > 1) { x /= n; z /= n; } if (P.troca > 0) { x = -x; z = -z; }
  for (const k of ['inv', 'atq', 'cdDef', 'cdPoder', 'tCombo', 'flash', 'tBolha', 'chamas', 'furia', 'preso', 'dura', 'canto', 'urso']) P[k] = Math.max(0, (P[k] || 0) - dt); if (P.tBolha <= 0 && !torre) P.bolha = 0; P.en = Math.min(enMax(), P.en + (torre?.num ? 7 : S.regen + bonus('regen')) * dt * (P.bloq > 0 ? .4 : 1)); S.tempo += dt; engole -= dt; if (bonus('cura') && !torre && !pesa) P.hp = Math.min(vidaMax(), P.hp + bonus('cura') * dt); if (P.furia > 0 && Math.random() < .2) part(P.x, .6, P.z, '#ffb04a', 1, { vy: 2.5, g: 0, vel: .5 });
  if (torre?.caido) { P.anda = 0; perto = null; return; }
  perto = null; let md = 9; for (const o of objs) if (!o.off && o.usa && (!o.vale || o.vale())) { const d = dist(o, P); if (d < (o.alc || 1.75) && d < md) { md = d; perto = o; } } for (const o of objs) if (!o.off && o.toca && (!o.vale || o.vale()) && dist(o, P) < 1) { o.toca(o); return; }
  for (const k in apert) apert[k] -= dt; const quer = k => apert[k] > 0 && engole <= 0;
  if (perto && (quer('usar') || (quer('atq2') && !inimigos.some(e => dist(e, P) < 4)))) { apert.usar = apert.atq2 = 0; perto.usa(perto); return; }
  const noAr = passoForma(dt); if (noAr) { /* o salto leva o herói sozinho */ }
  else if (P.dash > 0) { P.dash -= dt; mover(P, P.fx * 19 * dt, P.fz * 19 * dt); part(P.x, .7, P.z, ['#ffd83d', '#fff'], 3, { vel: 1.5 }); ligarPilar(P.x, P.z, 2.2); for (const e of alvos()) if (!P.dashHit.has(e) && dist(e, P) < 1.1 + (e.r || .4)) { P.dashHit.add(e); raioEntre({ x: e.x, y: 3.5, z: e.z }, e); ferir(e, P.dDano, { el: 'raio', kb: 5, atordoa: .8, poder: 1 }); } if (P.dash <= 0) ligarPilar(P.x, P.z, 3); }
  else {
    const def = (tecla.KeyK || tecla.KeyX || tecla.ShiftLeft || tecla.ShiftRight || segura.def) && S.cls === 'cavaleiro'; if (quer('def') || (def && P.bloq > 0)) { if (P.bloq > 0) P.bloq += dt; else { apert.def = 0; comMira('def', () => { if (mira) { P.fx = mira.fx; P.fz = mira.fz; } defender(); }); } } if (S.cls === 'cavaleiro' && P.bloq > 0 && !def) { P.bloq = 0; P.cdDef = .25; }
    const v = CLASSES[S.cls].vel * (torre?.num ? 1 : S.vel + bonus('vel')) * (P.bloq > 0 ? .4 : P.atq > 0 && !P.giro ? .35 : 1) * ({ mato: .8, atoleiro: .62 }[pisoEm(P.x, P.z)] || 1) * (P.preso > 0 ? .3 : 1) * (P.canto > 0 ? TORRE.CANTO.vel : 1) * (P.corvo > 0 ? 1.3 : P.alma > 0 ? 1.45 : P.postura > 0 ? .3 : 1), liso = pisoEm(P.x, P.z) === 'gelo' && !bonus('cravo') && !(P.corvo > 0);
    if (liso) { const k = 1 - Math.exp(-dt * (n > .05 ? 2.4 : 1.1)); P.vx = (P.vx || 0) + (x * v * 1.2 - (P.vx || 0)) * k; P.vz = (P.vz || 0) + (z * v * 1.2 - (P.vz || 0)) * k; const a = P.x, b = P.z; mover(P, P.vx * dt, P.vz * dt); if (dt > 0) { if (Math.abs(P.x - a) < Math.abs(P.vx * dt) * .3) P.vx = 0; if (Math.abs(P.z - b) < Math.abs(P.vz * dt) * .3) P.vz = 0; } if (Math.hypot(P.vx, P.vz) > 2 && Math.random() < .25) part(P.x, .1, P.z, '#e8fbff', 1, { vel: 1, vy: 1 }); } else { P.vx = x * v; P.vz = z * v; }
    if (P.preso > 0 && Math.random() < .3) part(P.x, .8, P.z, '#fff', 1, { vel: .5, vy: .3, area: .4 });
    if (n > .05) { if (P.corvo > 0) voar(x * v * dt, z * v * dt); else if (!liso) mover(P, x * v * dt, z * v * dt); if (P.atq <= 0 && P.bloq <= 0) { const m = Math.hypot(x, z); P.fx = x / m; P.fz = z / m; } P.anda += dt * 9; } else P.anda = 0;
    if (quer('atq') || quer('atq2') || tecla.KeyJ || tecla.KeyZ || segura.atq) { if (P.atq <= 0 && P.bloq <= 0 && !P.giro && engole <= 0) { apert.atq = apert.atq2 = 0; comMira('atq', atacar); } } if (quer('pod')) { apert.pod = 0; if (rato && tempo - rato.t < 3) mirarMouse(rato); comMira('pod', usarPoder); } if (quer('esp')) { apert.esp = 0; comMira('esp', usarEspecial); } if (quer('poc')) { apert.poc = 0; beber(); } if (quer('azul')) { apert.azul = 0; beberAzul(); } if (quer('furia')) { apert.furia = 0; beberFuria(); }
  }
  if (P.giro > 0) { P.giro -= dt; P.tGiro -= dt; const a = tempo * 22; P.fx = Math.sin(a); P.fz = Math.cos(a); if (P.tGiro <= 0) { P.tGiro = .16; som('golpe'); anel(P.x, P.z, 2.7, ELEM[S.el].cor, .2, { seg: P, y: .6 }); area(P.x, P.z, 2.7, ataque() * .85, { el: S.el, kb: 5, corte: 1, poder: 1, queima: fam(S.el) === 'fogo' }); } if (P.giro <= 0) P.giro = 0; }
  if (P.chuva > 0) { P.chuva -= dt; const c = { x: P.cx, z: P.cz }; for (let i = 0; i < 3; i++) part(c.x + rnd(3.6, -3.6), 4.5, c.z + rnd(3.6, -3.6), ['#8fd3ff', '#c4ecff'], 1, { vy: -9, g: 6, vel: .1, vida: .5, tam: .09 }); P.tChuva = (P.tChuva || 0) - dt; if (P.tChuva <= 0) { P.tChuva = .7; if (dist(P, c) < 4.2) curar(vidaMax() * .045 * poder() * molhado()); area(c.x, c.z, 4, ataque() * .5 * poder(), { el: 'agua', molha: 2, poder: 1 }); for (const e of inimigos) if (dist(e, c) < 4.4) e.lento = 1; } }
  if (P.chamas > 0 && Math.random() < .5) part(P.x + P.fx * .6, .9, P.z + P.fz * .6, ['#ff6a2b', '#ffd08a'], 1, { vy: 2, g: 0, vel: .4 });
}
function desenharHeroi() { if (!heroi) return; const d = dirDe(P.fx, P.fz), q = P.atq > .08 || P.bloq > 0 || P.dash > 0 || P.voo || P.postura > 0 || P.palma > 0 ? 4 : P.corvo > 0 ? Math.floor(tempo * 9) % 2 : P.anda ? Math.floor(P.anda) % 4 : 0; pose(heroi, P.x, P.z, d, q, P.alt || 0); silhueta.position.y = P.alt || 0; silhueta.material.map = heroi.corpo.material.map; const M = heroi.corpo.material.color; P.flash > 0 ? M.setRGB(3, 1.2, 1.2) : P.dura > 0 ? M.setRGB(1.5, 1.25, .9) : P.alma > 0 ? M.setRGB(.7, 1.5, .95) : P.bolha > 0 ? M.setRGB(.8, 1.05, 1.35) : P.chamas > 0 ? M.setRGB(1.35, 1.05, .8) : M.setRGB(1, 1, 1); if (modo === 'jogo') heroi.visible = !(P.inv > 0 && !ocupado() && !(P.fumaca > 0) && Math.floor(tempo * 18) % 3 === 0); { const C = heroi.corpo.material, o = P.alma > 0 ? .55 : P.fumaca > 0 ? .3 : 1; if (o < 1 || C.opacity < 1) { C.transparent = true; C.opacity = o; } } }
function texto2(t, x, y, cor, g) { G2.font = `${Math.round(g * 1.25)}px "Jersey 15",monospace`; G2.textAlign = 'center'; G2.lineWidth = Math.max(3, g / 4); G2.lineJoin = 'round'; G2.strokeStyle = TINTA; G2.strokeText(t, x, y); G2.fillStyle = cor; G2.fillText(t, x, y); }
function desenharFx(dt) {
  G2.clearRect(0, 0, vw, vh); if (modo === 'titulo' || modo === 'criar') return; escurecer(dt); nomeLuxo();
  desenhaMira(); if (rede) rede.desenha(); const barra = (e, alt) => { const [x, y] = naTela(e.x, alt, e.z), w = 38; G2.fillStyle = TINTA; G2.fillRect(x - w / 2 - 2, y - 2, w + 4, 8); G2.fillStyle = '#5a3148'; G2.fillRect(x - w / 2, y, w, 4); G2.fillStyle = e.selo ? '#c06af0' : '#ff5a6a'; G2.fillRect(x - w / 2, y, Math.round(w * Math.max(0, e.hp / e.max)), 4); };
  for (const e of inimigos) if (e.mostra > 0 && e.g.visible) { barra(e, e.caca || e.grande ? 3 : 2.1); if (e.caca || e.grande) { const [x, y] = naTela(e.x, 3, e.z); texto2(e.grande || e.caca.nome, x, y - 8, '#ffb0d8', 17); } } for (const s of selos) if (!s.off && s.mostra > 0) barra(s, 2.7); fxTorre(barra);
  for (const o of objs) if (o.marca && Math.abs(o.z - P.z) < 14) { const m = o.marca(); if (m && o !== perto) { const [x, y] = naTela(o.x, 2.5 + Math.sin(tempo * 4) * .1, o.z); texto2(m, x, y, '#ffe14a', 30); } }
  if (perto && modo === 'jogo') { const [x, y] = naTela(perto.x, perto.tipo === 'fonte' ? 2.4 : 2.5, perto.z); texto2(perto.rot, x, y, '#fff', 17); if (!document.body.classList.contains('toque')) texto2('[E]', x, y + 17, '#ffe27a', 14); }
  for (let i = textos.length - 1; i >= 0; i--) { const t = textos[i]; t.v -= dt; t.y += dt * 1.1; if (t.v <= 0) { textos.splice(i, 1); continue; } const [x, y] = naTela(t.x, t.y, t.z); G2.globalAlpha = Math.min(1, t.v * 3); texto2(t.t, lim(x, 60, vw - 60), y, t.cor, t.g); G2.globalAlpha = 1; }
}
const frascosJa = () => torre ? torre.frascos : pesa ? pesa.frascos : S.pocoes; let hudA = ''; function hud() {
  const np = esperaJogo();
  const mx = vidaMax(), o = torre ? torre.obj : pesa ? `Pesadelo: ${pesa.golpes} ${pesa.golpes === 1 ? 'golpe levado' : 'golpes levados'}` : rede?.objetivo() || missaoPraia() || (!S.falou ? 'Fale com a Anciã Mirta, na praça' : S.selos.length < 3 ? `Quebre os selos da floresta: ${S.selos.length} de 3` : !S.chefe ? 'Enfrente a Árvore Ancestral, ao norte' : !S.fim ? 'Pegue o fragmento da coroa' : !feito('mirta') ? 'Volte e fale com a Anciã Mirta' : S.presos.length < 3 ? (naMina() ? `Resgate os mineiros: ${S.presos.length} de 3` : 'Entre nas Minas Congeladas, a nordeste da vila') : !S.golem ? 'Enfrente o Golem de Cristal, ao norte da mina' : !S.fim2 ? 'Pegue o segundo fragmento' : !feito('mirta2') ? 'Volte e fale com a Anciã Mirta' : S.caldeiroes.length < 3 ? (naPantano() ? `Quebre os caldeirões da névoa: ${S.caldeiroes.length} de 3` : 'Entre no Pântano das Bruxas, no sul da vila') : !S.cuca ? 'Enfrente a Cuca, ao sul do pântano' : !S.fim3 ? 'Pegue o terceiro fragmento' : !feito('mirta3') ? 'Volte e fale com a Anciã Mirta' : S.retratos.length < 3 ? (naCastelo() ? `Liberte os retratos do rei: ${S.retratos.length} de 3` : 'Pegue a carruagem para o castelo, a sudeste da vila') : !S.rei ? 'Enfrente o Rei Sem Rosto, no trono ao norte' : !S.fim4 ? 'Pegue o último fragmento' : !feito('mirta4') ? 'Leve a coroa inteira para a Anciã Mirta' : 'Explore ou suba a Torre dos Ecos');
  const k = [Math.ceil(P.hp), mx, P.en | 0, S.energia, S.xp, S.nivel, Math.floor(S.moedas), frascosJa(), S.azuis, S.furias, S.penas, Math.ceil(P.furia || 0), S.pts, P.esp, P.cdDef > 0, P.bolha, Math.ceil(chefe.hp), chefe.fase, chefe.arm | 0, chefe.tonto > 0, np, o].join(); if (k === hudA) return; hudA = k;
  const bp = $('#bpasse'); bp.hidden = !np && !PASSE.aberta(hoje()); bp.querySelector('b').textContent = np || ''; bp.setAttribute('aria-label', `Passe do Eclipse${np ? `, ${np} ${np === 1 ? 'prêmio esperando' : 'prêmios esperando'}` : ''}`);
  $('#hp i').style.width = P.hp / mx * 100 + '%'; $('#hp span').textContent = Math.ceil(P.hp) + ' / ' + mx + (P.bolha > 0 ? ' +' + Math.round(P.bolha) : ''); $('#en i').style.width = P.en / enMax() * 100 + '%'; $('#xp i').style.width = (S.nivel >= NIVEL_MAX ? 100 : Math.min(100, S.xp / xpProx() * 100)) + '%'; $('#nv span').textContent = S.nivel; { const g = $('#rosto').getContext('2d'); g.clearRect(0, 0, 22, 20); g.drawImage(deFrente(), 2, 1, 22, 20, 0, 0, 22, 20); } $('#nv i').textContent = '+' + S.pts; $('#nv').classList.toggle('tem', S.pts > 0); $('#mo').textContent = Math.floor(S.moedas); $('#po').textContent = frascosJa(); $('#az').textContent = S.azuis; $('#hazul').classList.toggle('vazio', !S.azuis); $('#fu').textContent = P.furia > 0 ? Math.ceil(P.furia) + 's' : S.furias; $('#hfuria').classList.toggle('vazio', !S.furias && !(P.furia > 0)); $('#hpena').classList.toggle('vazio', !S.penas); $('#hpoc').classList.toggle('vazio', !frascosJa()); $('#pn').textContent = S.penas; $('#obj').textContent = o;
  $('[data-k=pod]').classList.toggle('off', P.en < 35); $('[data-k=esp]').classList.toggle('off', !veterano() || P.esp < 100); $('[data-k=esp]').style.setProperty('--c', (veterano() ? P.esp : 0) + '%'); $('#esp i').style.width = (veterano() ? P.esp : 0) + '%'; $('#esp').hidden = !veterano(); $('[data-k=def]').classList.toggle('off', P.cdDef > 0);
  if (chefe.ativo) { $('#vidac i').style.width = Math.max(0, chefe.hp / chefe.max * 100) + '%'; $('#chefe b').textContent = (pesa ? 'Pesadelo: ' : '') + chefe.nome; $('#fraq').innerHTML = chefe.tonto > 0 ? (chefe === rei ? 'Sem coroa!' : chefe === cuca ? 'Tonta!' : 'Sem armadura!') : `${chefe !== arvore ? 'Teme' : 'Fraca contra'} ${img(chefe.fases[chefe.fase].fraco)}`; $('#arm').hidden = chefe !== golem; $('#arm i').style.width = (chefe.arm || 0) / (chefe.armMax || 1) * 100 + '%'; }
}
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
let zoom = 32, ant = performance.now(), tAgua = 0;
function passo(dt) { // um passo da simulação (também usado nos testes)
  tempo += dt; if (congelar > 0) { congelar -= dt; if (!rede) return; } if (rede) rede.passo(dt); passoTecnicas(dt); passoDiario(dt); const dL = dt * ritmoMundo(); passoMundo(dt); passoPantano(dt); passoPraia(dt); passoCampo(dt); passoArena(dt); passoPesadelo(dL); passoGig(dt, dL);
  if (modo === 'jogo' || modo === 'cena') { const prontas = agenda.filter(a => (a.s -= dL) <= 0); for (const a of prontas) { const i = agenda.indexOf(a); if (i >= 0) { agenda.splice(i, 1); daVezDe(a, a.f); } } }
  if (modo === 'jogo') { atualizarJogador(dt); if (modo === 'jogo') { atualizarInimigos(dL); atualizarTiros(dt); atualizarPontas(dL); atualizarFocos(dt); } atualizarItens(dt); }
  if (modo === 'fala' && fala) { const l = fala.linhas[fala.i], a = Math.floor(fala.c); fala.c = Math.min(l.length, fala.c + dt * 48); if (Math.floor(fala.c) !== a) { $('#fala p').textContent = l.slice(0, fala.c | 0); if ((fala.c | 0) % 3 === 0) som('fala'); } }
  if (modo !== 'painel' || rede) atualizarTorre(dt);
  if (modo !== 'painel' || rede) { atualizarChefe(dL); atualizarEfeitos(dL); atualizarPart(dt); } for (const o of objs) if (o.anima && !o.off) o.anima(tempo);
  for (const s of selos) if (!s.off) { s.mostra -= dt; s.flash -= dt; if (!s.parado) s.c.rotation.y = tempo; s.c.material.emissive.set(s.flash > 0 ? 0xffffff : s.em || 0x5a1f8a); s.bo.visible = s.guardas.some(g => g.hp > 0); s.bo.rotation.y = -tempo * .5; }
  for (const a of animados) { if (a.fumaca && Math.abs(a.fumaca[2] - foco.z) < 14 && (a.t -= dt) <= 0) { a.t = .5; part(...a.fumaca, ['#fff', '#e6e2ee'], 1, { vy: .9, g: -.2, vel: .3, vida: 1.6, tam: .3 }); } if (a.brasa && Math.abs(a.brasa[2] - foco.z) < 14) { const [m, x, z] = a.brasa; m.color.setHSL(.06 + Math.sin(tempo * 7) * .012, 1, .56 + Math.sin(tempo * 5) * .05); if ((a.t -= dt) <= 0) { a.t = rnd(.5, .2); part(x - 1.25, .8, z + .7, ['#ffd86a', '#ff8a2a'], 1, { vel: .5, vy: 2.2, g: 1, vida: .8, tam: .22 }); } } if (a.fonte && Math.abs(74 - foco.z) < 14 && Math.random() < .5) part(24, 1.7, 74, ['#c4ecff', '#8fd3ff'], 1, { vel: 1.3, vy: 2.6 }); }
  passoAjuda(dt); desenharHeroi(); passoLuxo(dt);
}
function quadro(t) {
  requestAnimationFrame(quadro); // primeiro, para um erro isolado nunca congelar o jogo
  const dt = Math.min(.05, (t - ant) / 1000); ant = t; passo(dt);
  tAgua += dt; if (tAgua > .16) { tAgua = 0; matAgua.map.offset.x += 1 / 32; matAgua.map.offset.y += .5 / 32; }
  const tit = modo === 'titulo' || modo === 'criar', k = 1 - Math.exp(-dt * 7); if (tit) { foco.x = 24 + (reduz ? 0 : Math.sin(tempo * .12) * 4); foco.z = 73; } else { foco.x += (P.x + P.fx * .6 + (torre && !torre.fim ? (torre.chefe.x - P.x) * .3 : 0) - foco.x) * k; foco.z += (P.z + P.fz * .5 + (chefe.ativo ? (chefe.z - P.z) * .45 : torre && !torre.fim ? (torre.chefe.z - P.z) * .4 : pertoGig(8) ? (gig.z - P.z) * .42 : 0) - foco.z) * k; }
  tremor = Math.max(0, tremor - dt); const s = reduz ? 0 : tremor * .35, X = foco.x + rnd(s, -s), Z = foco.z + rnd(s, -s), D = zoom = zoom + ((tit ? camD * 1.05 : chefe.ativo || torre || pertoGig() ? camD * zLuta : camD) - zoom) * k; cam.position.set(X, Math.sin(INC) * D, Z + Math.cos(INC) * D); cam.lookAt(X, .4, Z); cam.updateMatrixWorld();
  const sx = Math.round(foco.x), sz = Math.round(foco.z); sol.position.set(sx - 9, 20, sz + 7); sol.target.position.set(sx, 0, sz); sol.target.updateMatrixWorld(); cena.fog.near = D + 6; cena.fog.far = D + 24; clima(dt);
  rd.render(cena, cam); desenharFx(dt); if (!tit) { hud(); minimapa(dt); } tocar();
}

// ---------- menus ----------
let esc = { cls: 'barbaro', el: '?', nome: '', ap: [0, 0, 0, 0] };
function menu() { limpaPesadelo(); pararPesca(); P.comida = null; limparTorre(); if (rede) rede.sai(); modo = 'titulo'; chefe.ativo = false; $('#chefe').hidden = true; $('#painel').hidden = $('#fala').hidden = true; document.body.classList.remove('jogando'); if (heroi) heroi.visible = false; $('#menu').hidden = false; $('#criar').hidden = $('#passe').hidden = $('#gente').hidden = true; if (!lerSave() && lerSave(1 - vaga)) usaVaga(1 - vaga); $('#aviso').classList.remove('on'); botaoPasse(); const s = lerSave(); $('#cont').hidden = !s; if (s) $('#cont span').textContent = `${s.nome ? s.nome + ', ' : ''}${s.nome ? nomeCls(s.cls, s.ap).toLowerCase() : nomeCls(s.cls, s.ap)} de ${deEl(s.el)}, nível ${s.nivel}`; $('#novo').className = s ? 'b2' : 'b1'; $('#novo').textContent = s ? 'Personagens' : 'Novo jogo'; }
// roleta de classes: um personagem por vez, e depois do último volta o primeiro. Serve para a tela solo e a online.
const ROLETA = ['barbaro', 'mago', 'arqueira', 'ladino', 'cavaleiro', ...TORRE.NOVAS], spritesPre = {}; let rol = null, preQ = 0;
const spritePre = (c, el, ap) => { const k = c + el + ap; if (!spritesPre[k]) { const l = Object.keys(spritesPre); if (l.length > 60) for (const v of l) delete spritesPre[v]; const o = vestir(c, el, {}, ap); spritesPre[k] = ['d', 'r', 'u'].map(d => [0, 1, 2, 3].map(q => boneco(o, d, q))); } return spritesPre[k]; };
function roleta(cx, e, mudou) {
  const seta = l => `<svg viewBox="0 0 7 9" aria-hidden="true"><path fill="#1d1626" d="${l ? 'M5 0h2v9h-2v-1h-1v-1h-1v-1h-1v-1h-1v-1h1v-1h1v-1h1v-1h1z' : 'M2 0h-2v9h2v-1h1v-1h1v-1h1v-1h1v-1h-1v-1h-1v-1h-1v-1h-1z'}"/></svg>`;
  cx.innerHTML = `<canvas width="72" height="36" aria-hidden="true"></canvas><div class="vez"><button class="ant" aria-label="Classe anterior">${seta(1)}</button><div aria-live="polite"><div class="nome"></div><div class="pontos" aria-hidden="true">${ROLETA.map(() => '<i></i>').join('')}</div></div><button class="prox" aria-label="Próxima classe">${seta(0)}</button></div><div class="apar"></div><p></p>`; coresAb = 0;
  const cv = cx.querySelector('canvas'), pinta = () => { const c = CLASSES[e.cls]; cx.dataset.v = e.cls; cx.querySelector('.nome').innerHTML = img(c.ico, 'g') + nomeCls(e.cls, e.ap); cx.querySelector('.apar').innerHTML = htmlApar(e); cx.closest('.cx')?.classList.toggle('cores', !!coresAb); cx.querySelector('p').textContent = c.texto; cx.querySelectorAll('.pontos i').forEach((p, i) => p.className = ROLETA[i] === e.cls ? 'on' : ''); desenharPre(); };
  const r = rol = { cv, e, des: 0, ir(n) { e.cls = ROLETA[(ROLETA.indexOf(e.cls) + n + ROLETA.length) % ROLETA.length]; preQ = 0; pinta(); mudou(); if (reduz) return; const t0 = performance.now(); r.t0 = t0; const anda = t => { if (r.t0 !== t0) return; const k = Math.min(1, Math.max(0, (t - t0) / 170)); r.des = Math.round(26 * n * (1 - k)); desenharPre(); if (k < 1) requestAnimationFrame(anda); }; requestAnimationFrame(anda); } };
  cx.querySelector('.ant').onclick = () => r.ir(-1); cx.querySelector('.prox').onclick = () => r.ir(1);
  cx.querySelector('.apar').onclick = q => { cliqueApar(q.target.closest('button'), e.ap, a => { e.ap = a; pinta(); mudou(); }); };
  let x0 = null; cv.onpointerdown = q => x0 = q.clientX; cv.onpointercancel = () => x0 = null; cv.onpointerup = q => { if (x0 === null) return; const d = q.clientX - x0, b = cv.getBoundingClientRect(), z = (q.clientX - b.left) / b.width; x0 = null; const n = Math.abs(d) > 24 ? -Math.sign(d) : z < .36 ? -1 : z > .64 ? 1 : 0; if (n) { ligarSom(); som('clique'); r.ir(n); } };
  pinta();
}
const rolVisivel = () => rol && rol.cv.isConnected && rol.cv.offsetParent;
function desenharPre() {
  if (!rol) return; const g = rol.cv.getContext('2d'), n = ROLETA.length, i = ROLETA.indexOf(rol.e.cls); g.clearRect(0, 0, 72, 36);
  for (const k of [-2, -1, 1, 2, 0]) { const s = spritePre(ROLETA[(i + k + n) % n], rol.e.el, rol.e.ap), x = 23 + k * 26 + rol.des, d = k ? 0 : Math.floor(preQ / 8) % 4, q = k ? 0 : preQ % 4; if (x < -26 || x > 72) continue; g.globalAlpha = Math.max(.3, 1 - Math.abs(x - 23) / 26); if (!k) { g.fillStyle = '#00000038'; g.fillRect(x + 5, 32, 16, 3); } if (d === 3) { g.save(); g.translate(x + 26, 0); g.scale(-1, 1); g.drawImage(s[1][q], 0, 1); g.restore(); } else g.drawImage(s[d][q], x, 1); }
  g.globalAlpha = 1;
}
setInterval(() => { if (!reduz && rolVisivel()) { preQ++; desenharPre(); } }, 170);
addEventListener('keydown', e => { if (!/^Arrow(Left|Right)$/.test(e.code) || !rolVisivel() || e.target.tagName === 'INPUT') return; e.preventDefault(); ligarSom(); som('clique'); rol.ir(e.code === 'ArrowLeft' ? -1 : 1); });
function telaCriar() { modo = 'criar'; $('#menu').hidden = true; $('#criar').hidden = false; $('#passo1').hidden = false; $('#passo2').hidden = true; preQ = 0; $('#nomes').value = esc.nome; roleta($('#cls'), esc, infoCriar); infoCriar(); }
function infoCriar() { const c = CLASSES[esc.cls]; $('#info').innerHTML = `<p><b>${c.defesa}.</b> ${c.dicaDef}</p><p><b>${c.especial}.</b> Golpe especial, a partir do nível 3.</p>`; }
function telaGiro() {
  $('#passo1').hidden = true; $('#passo2').hidden = false; $('#criar').scrollTop = 0; $('#comeca').hidden = true; $('#giro').className = 'giro'; delete $('#giro').dataset.el;
  montarGiro($('#giro'), { cls: esc.cls, ch: chancesSolo(), ja: lerSorte().vez, sorteia: sortearSolo, fim: el => { esc.sorte = el; $('#comeca').hidden = false; } });
}
$('#criar').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; ligarSom(); som('clique');
  if (b.id === 'volta') { menu(); if (lerSave()) telaGente(); } if (b.id === 'volta2') telaCriar();
  if (b.id === 'segue') { esc.nome = $('#nomes').value.replace(/[^\p{L}\p{N} _-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14); if (esc.nome.length < 2) { $('#nomes').focus(); $('#semnome').hidden = false; return; } $('#semnome').hidden = true; telaGiro(); }
  if (b.id === 'comeca') { usaVaga(vagaNova); S = NOVO(); S.cls = esc.cls; S.el = esc.sorte; S.nome = esc.nome; S.ap = [...esc.ap]; const s = lerSorte(); delete s.vez; guardarSorte(s); iniciar(true); }
});
// ---------- os dois personagens. O cartão é o mesmo no solo e no online: rosto, nome, classe, elemento e nível
const cartaoHeroi = (h, o = {}) => `<button class="heroi${o.on ? ' on' : ''}" data-o="${o.o}" data-v="${o.v}"><canvas width="26" height="34" data-rosto="${o.v}" aria-hidden="true"></canvas><span><b>${limpo(h.nome || nomeCls(h.cls, h.ap))}</b><small>${nomeCls(h.cls, h.ap)} de ${deEl(h.el)}, nível&nbsp;${h.nivel}</small></span><em>${o.on ? 'Aqui' : 'Jogar'}</em></button>`;
const cartaoVago = (o, v) => `<button class="heroi vaga" data-o="${o}" data-v="${v}"><i aria-hidden="true">+</i><span><b>Criar personagem</b><small>Outra classe, outro elemento</small></span></button>`;
function pintaRostos(cx, acha) { for (const c of cx.querySelectorAll('canvas[data-rosto]')) { const [h, v] = acha(c.dataset.rosto); c.getContext('2d').drawImage(boneco(vestir(h.cls, h.el, v, h.ap || null), 'd', 0), 0, 0); } }
ICONES.lixo = [['...rr...', '.rrrrrr.', '........', '.wwwwww.', '.wkwkww.', '.wkwkww.', '.wkwkww.', '..wwww..'], { r: '#e8415a', w: '#8d95a6', k: '#5a6078' }];
let apaga = -1; function telaGente() {
  modo = 'titulo'; $('#menu').hidden = true; const T = $('#gente'); T.hidden = false; const l = [0, 1].map(v => lerSave(v));
  T.innerHTML = `<div class="cx"><h2>Seus personagens</h2><div class="herois">${l.map((h, v) => !h ? cartaoVago('cria', v) : apaga === v ? `<div><div class="certeza"><p>Apagar ${limpo(h.nome || nomeCls(h.cls, h.ap))}, nível ${h.nivel}? Não dá para desfazer.</p><button class="b2" data-o="apagasim" data-v="${v}">Apagar</button><button class="b1" data-o="apaganao">Manter</button></div></div>` : `<div>${cartaoHeroi(converter(h), { o: 'joga', v })}<button class="tira" data-o="apaga" data-v="${v}" aria-label="Apagar ${limpo(h.nome || nomeCls(h.cls, h.ap))}">${img('lixo')}</button></div>`).join('')}</div><button class="b2" data-o="volta">Voltar</button></div>`;
  pintaRostos(T, v => { const S0 = S; try { S = converter(l[v]); return [S, { ...visual(), ...visualLuxo(S.luxo.usa, S.cls, S.ap) }]; } finally { S = S0; } });
}
$('#gente').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; ligarSom(); som('clique'); const o = b.dataset.o, v = +b.dataset.v; if (o === 'apaga') apaga = v; else if (o !== 'apagasim') apaga = -1;
  if (o === 'volta') return menu(); if (o === 'cria') { vagaNova = v; esc.nome = ''; $('#gente').hidden = true; return telaCriar(); } if (o === 'joga') { usaVaga(v); $('#gente').hidden = true; S = converter(lerSave()); return iniciar(false); }
  if (o === 'apagasim' && apaga === v) { apaga = -1; try { localStorage.removeItem(CHAVES[v]); } catch { } if (!lerSave(0) && !lerSave(1)) return menu(); if (!lerSave()) usaVaga(1 - vaga); } telaGente();
});
$('#novo').onclick = () => { ligarSom(); if (lerSave()) { apaga = -1; return telaGente(); } vagaNova = vaga; telaCriar(); }; $('#cont').onclick = () => { ligarSom(); S = converter(lerSave()); iniciar(false); };
let chao0; function iniciar(novo) {
  limparTorre(); limparPontas(); limpaAjud(); P.urso = P.canto = P.brasa = P.fluxo = 0; P.marca = null; limpaForma(); registrarItens();
  chao.set(chao0); limparCenario(); itens.splice(0).forEach(i => sumir(i.m)); tiros.splice(0).forEach(i => sumir(i.m)); focos.length = 0; P.esp = 0; for (const k in tecla) tecla[k] = 0; for (const k in apert) apert[k] = 0;
  limpaPesadelo(); agenda.length = 0; for (const k in quedasChefe) quedasChefe[k] = 0; chefe.ativo = golem.ativo = false; chefe.hp = 0; golem.x = 24; golem.z = MY + 9; golem.mira = golem.corre = golem.tonto = 0; S.caldeiroes ||= []; cuca.ativo = rei.ativo = false; tiraCopias(); for (let i = LUZES.length - 1; i >= 0; i--) if (LUZES[i].tmp) LUZES.splice(i, 1); povoar(); montarObjetos(); nascerGuardas(); criarHeroi(); renascer(); mc.copa.color.set(S.chefe ? 0x5cc95a : 0x7a4fb0); document.body.classList.add('jogando'); $('#menu').hidden = $('#criar').hidden = $('#painel').hidden = $('#fala').hidden = true; $('#b-pod').src = icone(S.el); $('#b-atq').src = icone(CLASSES[S.cls].ico); $('#b-def').src = icone(eu().icoDef); $('#b-esp').src = icone('estrela'); hudA = ''; modo = 'jogo'; engole = .2; salvar();
  if (novo) { try { localStorage.setItem('coroa-mira-v1', '1'); } catch { } } else ensinaMira();
  if (novo) falar(null, [eu().intro, document.body.classList.contains('toque') ? 'Use o direcional para andar e os botões para lutar. Toque para mirar sozinho, ou arraste o botão para mirar e solte para disparar. O botão maior também serve para falar.' : 'Ande com WASD. Clique esquerdo ataca, clique direito ' + eu().verbo + ', Q usa seu elemento e E conversa.', 'A Anciã Mirta espera na praça, ao norte.']);
}
