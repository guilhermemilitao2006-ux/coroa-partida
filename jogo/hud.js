// HUD do celular: joystick e botões em pixels, barra de itens embaixo e tela cheia.
// controles de toque: discos desenhados em pixels, meio transparentes, para dar para ver o chão atrás
function discoPx(n, dentro, borda, luz, furo) { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), m = (n - 1) / 2, d = (x, y) => Math.hypot(x - m, y - m) > n / 2 - .1; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (d(x, y)) continue; const fora = d(x - 1, y) || d(x + 1, y) || d(x, y - 1) || d(x, y + 1), d2 = !fora && (d(x - 2, y) || d(x + 2, y) || d(x, y - 2) || d(x, y + 2)); g.fillStyle = fora ? borda : d2 ? luz : furo && Math.hypot(x - m, y - m) < n * .27 ? furo : dentro; g.fillRect(x, y, 1, 1); } return `url(${c.toDataURL()})`; }
for (const [n, ...a] of [['anel', 33, '#1d162659', '#120c18cc', '#ffffffb3', '#1d162626'], ['bola', 15, '#d9d4e0f2', '#120c18', '#ffffff'], ['disco', 16, '#1d162680', '#120c18cc', '#ffffffb3'], ['disco2', 16, '#ffffff99', '#120c18', '#ffffff'], ['discog', 22, '#1d162680', '#120c18cc', '#ffd84a']]) document.documentElement.style.setProperty('--' + n, discoPx(...a));

$('#hmoch').onclick = e => { e.currentTarget.blur(); if (modo === 'jogo') abrirMochila(); };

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
document.addEventListener('click', e => { if (document.body.classList.contains('toque') && prefTela() !== '0' && e.target.closest?.('#comeca,#cont,[data-o=joga],[data-o=sala]')) entrarTela(); }, true);
