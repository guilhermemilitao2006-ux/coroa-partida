// MIRA no celular: tocar no botão mira sozinho, segurar ataca sem parar, arrastar mostra a mira e soltar dispara.
// Voltar o dedo para o meio do botão cancela. Quem lê a mira é mirar(), em jogo.js.
let mira = null, mirando = null; const miras = {};
const comMira = (k, f) => { mira = miras[k] || null; delete miras[k]; try { f(); } finally { mira = null; } };
// o desenho no chão segue o alcance de verdade de cada golpe. linha: L comprimento, w meia largura; arco: R, a abertura; alvo: max distância, r raio; volta: r em torno do herói
function formaMira(k) {
  const c = S.cls, el = S.el, perto = eu().perto, linha = (L, w) => ({ t: 'linha', L, w }), arco = (R, a) => ({ t: 'arco', R, a }), alvo = (max, r) => ({ t: 'alvo', max, r }), volta = r => ({ t: 'volta', r });
  const M = MIRA2[c]; if (k === 'atq' && c === 'lanceira') return linha(GOLPES[c].al[0] + bonus('alc'), .8); if (k === 'atq' && P.urso > 0) return arco(2.5, 2.6); if (M && k === 'atq' && !colado()) return M.atq; if (M && (k === 'def' || k === 'esp')) return M[k];
  if (k === 'atq') return perto ? arco(GOLPES[c].al[0] + bonus('alc'), GOLPES[c].largo) : c === 'arqueira' ? linha(10.4, .4) : linha(8.6, .45);
  if (k === 'def') return { mago: linha(4.6, .4), arqueira: linha(4, .4), ladino: linha(3.6, .4) }[c] || null;
  if (k === 'esp') return { arqueira: alvo(10, 3.2), cavaleiro: volta(3), mago: volta(5.4), ladino: volta(5), barbaro: volta(6.2) }[c];
  if (el === 'vento' || el === 'fenice') return perto ? linha(6.2, 1.9) : linha(9.3, 1.9); if (el === 'cristal') return arco(9, .7); if (el === 'dragao') return arco(perto ? 4.2 : 6, 1.55); if (el === 'sonoro') return arco(perto ? 4.2 : 7, 1.55); if (PODER_EL[el]) return perto ? { t: 'alvo', max: 1, min: 1, r: 2.8 } : alvo(9, 2.8);
  return { cavaleiroraio: linha(4.6, 1.1), cavaleiroagua: volta(3), cavaleirofogo: volta(2.6), magoraio: linha(8, .7), magoagua: volta(4), magofogo: linha(8, .6), arqueiraraio: linha(10, .75), arqueiraagua: alvo(9, 2.8), arqueirafogo: arco(7.2, .9), ladinoraio: linha(7, .7), ladinoagua: volta(5), ladinofogo: volta(2.9), barbaroraio: linha(7.1, .8), barbaroagua: volta(3.4), barbarofogo: linha(6.1, 1.6) }[c + el] || M?.[el];
}
function desenhaMira() {
  if (!mirando?.on || modo !== 'jogo' || torre?.caido) return; const f = formaMira(mirando.k); if (!f) return; const { fx, fz, d } = mirando, cor = ELEM[S.el].cor, pts = [], p = (x, z) => pts.push(naTela(x, .1, z)), roda = (x, z, r, a = 0, b = PI * 2) => { for (let i = 0; i <= 28; i++) { const q = a + (b - a) * i / 28; p(x + Math.sin(q) * r, z + Math.cos(q) * r); } }, a = Math.atan2(fx, fz), g = G2;
  const pinta = () => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.globalAlpha = .35; g.fillStyle = cor; g.fill(); g.globalAlpha = .95; g.lineWidth = 5; g.strokeStyle = TINTA; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); pts.length = 0; }; g.save(); g.lineJoin = 'round';
  if (f.t === 'linha') { let L = .6; while (L < f.L && em(P.x + fx * L, P.z + fz * L) !== 1) L += .2; for (const [s, l] of [[-1, .5], [-1, L], [1, L], [1, .5]]) p(P.x + fx * l - fz * f.w * s, P.z + fz * l + fx * f.w * s); pinta(); }
  if (f.t === 'arco') { p(P.x, P.z); roda(P.x, P.z, f.R, a - f.a / 2, a + f.a / 2); pinta(); }
  if (f.t === 'volta') { roda(P.x, P.z, f.r); pinta(); }
  if (f.t === 'alvo') { const k = distMira(f.max, d, f.min), x = P.x + fx * k, z = P.z + fz * k; const [x0, y0] = naTela(P.x, .1, P.z), [x1, y1] = naTela(x, .1, z); g.setLineDash([7, 7]); g.lineWidth = 3; g.strokeStyle = '#fff'; g.globalAlpha = .8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]); roda(x, z, f.r); pinta(); }
  g.restore();
}
const distMira = (max, d, min = 1.2) => min + (max - min) * d;

for (const b of document.querySelectorAll('#botoes button')) {
  const k = b.dataset.k, MORTO = 15, CHEIO = 78, im = b.firstElementChild; let pid = null, x0 = 0, y0 = 0, espera = 0, eu_ = null;
  const direto = () => k === 'def' && !formaMira('def'), limpa = () => { clearTimeout(espera); pid = null; segura[k] = 0; if (mirando === eu_) mirando = null; eu_ = null; b.classList.remove('mirando', 'cancela'); im.style.transform = ''; };
  presos.push({ els: [b], pid: () => pid, solta: limpa });
  b.addEventListener('pointerdown', e => {
    e.preventDefault(); ligarSom(); if (pid !== null) limpa(); if (modo === 'fala') return avancarFala(); if (modo !== 'jogo') return; b.setPointerCapture(e.pointerId); pid = e.pointerId; x0 = e.clientX; y0 = e.clientY; eu_ = { k, on: 0, fx: P.fx, fz: P.fz, d: 0, saiu: 0 };
    if (direto()) { apert.def = .15; segura.def = 1; } else if (k === 'atq') espera = setTimeout(() => { if (pid !== null && !eu_.saiu) { segura.atq = 1; eu_.segurou = 1; } }, 170);
  });
  b.addEventListener('pointermove', e => {
    if (e.pointerId !== pid || direto()) return; const dx = e.clientX - x0, dy = e.clientY - y0, n = Math.hypot(dx, dy); if (n > MORTO) { const q = dy * 1.25, m = Math.hypot(dx, q); Object.assign(eu_, { on: 1, saiu: 1, fx: dx / m, fz: q / m, d: lim((n - MORTO) / (CHEIO - MORTO), 0, 1) }); mirando = eu_; segura[k] = 0; } else eu_.on = 0;
    if (eu_.saiu) { b.classList.toggle('mirando', !!eu_.on); b.classList.toggle('cancela', !eu_.on); const l = Math.min(1, 26 / (n || 1)); im.style.transform = `translate(${dx * l}px,${dy * l}px)`; }
  });
  b.addEventListener('pointerup', e => {
    if (e.pointerId !== pid) return; const m = eu_, d = direto(); limpa(); if (d || modo !== 'jogo' || (m.saiu && !m.on) || m.segurou && !m.on) return;
    if (m.on) { miras[k] = { fx: m.fx, fz: m.fz, d: m.d }; apert[k] = .5; } else { delete miras[k]; apert[k === 'atq' ? 'atq2' : k] = .15; }
  });
  for (const n of ['pointercancel', 'lostpointercapture']) b.addEventListener(n, e => { if (e.pointerId === pid) limpa(); }); b.addEventListener('contextmenu', e => e.preventDefault());
}
// avisa uma vez quem já jogava antes da mira existir
function ensinaMira() { try { if (!document.body.classList.contains('toque') || localStorage.getItem('coroa-mira-v1')) return; setTimeout(() => { if (modo !== 'jogo' || torre) return; localStorage.setItem('coroa-mira-v1', '1'); aviso('Novo: arraste os botões de golpe para mirar e solte para disparar'); }, 4200); } catch { } }
