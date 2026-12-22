// HUD: corações, energia, armadura, nível e barra de espaços, tudo em pixels. Também cuida da tela cheia.
const HUDPX = {
  vida: ['..##.##..', '.#ab#ab#.', '#awbbbbb#', '#abbbbbb#', '#bbbbbbc#', '.#bbbbc#.', '..#bbc#..', '...#c#...', '....#....'],
  energia: ['....###..', '...#ab#..', '..#ab#...', '.#abb###.', '#wbbbbc#.', '.###bc#..', '..#bc#...', '..#c#....', '..##.....'],
  armadura: ['.##...##.', '#aa###bb#', '#abbbbbc#', '##abbbc##', '.#abbbc#.', '.#abbbc#.', '.#abbbc#.', '.#######.', '.........'],
};
const COR_VIDA = { a: '#ff7a84', b: '#e8283c', c: '#a81430', w: '#ffffff' }, COR_OURO = { a: '#ffe88a', b: '#f4b62c', c: '#b8761a', w: '#ffffff' }, COR_EN = { a: '#a5d8ff', b: '#3f8ff0', c: '#2458b0', w: '#ffffff' }, COR_ARM = { a: '#eef3fb', b: '#aab6cc', c: '#6f7c98', w: '#ffffff' };
const vitG = $('#vit').getContext('2d');
// cheio: 2 inteiro, 1 metade, 0 vazio. O lado diz qual metade fica acesa
function iconeVital(tipo, x, y, cor, cheio, dir, borda = '#120c18') { HUDPX[tipo].forEach((l, j) => [...l].forEach((c, i) => { if (c === '.') return; const aceso = cheio === 2 || (cheio === 1 && (dir ? i >= 4 : i <= 4)); vitG.fillStyle = c === '#' ? borda : aceso ? cor[c] : '#3b3040'; vitG.fillRect(x + i, y + j, 1, 1); })); }
function vitais(mx) {
  const meio = v => v <= 0 ? 0 : Math.max(1, Math.round(v * 20)), g = vitG; g.clearRect(0, 0, 182, 28);
  const v = meio(P.hp / mx), en = Math.floor(P.en / S.energia * 20 + .01), b = Math.min(8, P.bolha > 0 ? meio(P.bolha / mx) : 0), d = Math.min(20, Math.round(bonus('def') * 25)), fraco = v <= 5 && !reduz, borda = P.flash > 0 ? '#ffffff' : undefined;
  for (let i = 0; i < 10; i++) { iconeVital('vida', i * 8, 11 + (fraco && Math.random() < .5 ? -1 : 0), COR_VIDA, Math.max(0, Math.min(2, v - i * 2)), 0, borda); iconeVital('energia', 173 - i * 8, 11, COR_EN, Math.max(0, Math.min(2, en - i * 2)), 1); if (d > 0) iconeVital('armadura', 173 - i * 8, 1, COR_ARM, Math.max(0, Math.min(2, d - i * 2)), 1); }
  for (let i = 0; i < Math.ceil(b / 2); i++) iconeVital('vida', 48 + i * 8, 1, COR_OURO, Math.min(2, b - i * 2), 0);
  const xp = S.nivel >= NIVEL_MAX ? 1 : Math.min(1, S.xp / xpProx()), w = Math.round(180 * xp); g.fillStyle = '#120c18'; g.fillRect(0, 22, 182, 6); g.fillStyle = '#3b4a34'; g.fillRect(1, 23, 180, 4); g.fillStyle = '#6fd63a'; g.fillRect(1, 23, w, 4); g.fillStyle = '#c4ff8a'; g.fillRect(1, 23, w, 1); g.fillStyle = '#120c18'; for (let x = 10; x < 181; x += 9) g.fillRect(x, 23, 1, 4);
}

// ---------- espaços: no computador também dá para clicar neles
for (const b of document.querySelectorAll('#slots [data-u]')) b.onclick = () => { b.blur(); if (modo !== 'jogo') return; ligarSom(); if (b.dataset.u === 'moch') abrirLoja(true); else apert[b.dataset.u] = .15; };
const usou = {}; function piscaSlot(k) { const b = document.querySelector(`#slots [data-s=${k}]`); if (!b) return; b.classList.add('usou'); clearTimeout(usou[k]); usou[k] = setTimeout(() => b.classList.remove('usou'), 160); }

// ---------- tela cheia. No iPhone o navegador não deixa: lá o caminho é pôr o jogo na Tela de Início
const raizT = document.documentElement, pedeTela = raizT.requestFullscreen || raizT.webkitRequestFullscreen, podeTela = !!pedeTela && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? false), appSolto = matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || navigator.standalone === true, ehIphone = /iPhone|iPod/.test(navigator.userAgent) && window.top === window;
const emTela = () => !!(document.fullscreenElement || document.webkitFullscreenElement), CHAVE_TELA = 'coroa-tela-v1', prefTela = v => { try { if (v === undefined) return localStorage.getItem(CHAVE_TELA); localStorage.setItem(CHAVE_TELA, v); } catch { } };
function entrarTela() { if (!podeTela || emTela() || appSolto) return; try { const r = pedeTela.call(raizT, { navigationUI: 'hide' }); r?.catch?.(() => { }); } catch { } }
function trocarTela() { if (emTela()) { prefTela('0'); (document.exitFullscreen || document.webkitExitFullscreen).call(document); } else { prefTela('1'); entrarTela(); } }
function rotuloTela() { const t = emTela() ? 'Sair da tela cheia' : 'Tela cheia'; $('#btela').setAttribute('aria-label', t); $('#btela').title = t; $('#mtela').textContent = t; }
for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { rotuloTela(); setTimeout(() => dispatchEvent(new Event('resize')), 120); });
$('#btela').hidden = appSolto || !(podeTela || ehIphone); $('#mtela').hidden = appSolto || !podeTela; $('#miphone').hidden = appSolto || podeTela || !ehIphone; rotuloTela();
$('#mtela').onclick = trocarTela;
$('#btela').onclick = e => { e.currentTarget.blur(); if (podeTela) return trocarTela(); if (modo === 'jogo') painel('tela', '<h2>Tela cheia no iPhone</h2><p>O iPhone só abre em tela cheia pela Tela de Início:</p><ol class="passos"><li>Toque em <b>Compartilhar</b> no Safari.</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Abra o jogo pelo ícone novo.</li></ol><p>O ícone pode abrir sem o seu personagem. No modo online, copie antes o código dele para entrar de novo.</p><button class="b1" data-a="fechar">Entendi</button>'); };
// no celular a tela cheia liga sozinha ao começar, a não ser que a pessoa tenha saído dela pelo botão
document.addEventListener('click', e => { if (document.body.classList.contains('toque') && prefTela() !== '0' && e.target.closest?.('#comeca,#cont,[data-o=sala]')) entrarTela(); }, true);
