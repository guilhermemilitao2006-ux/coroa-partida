// CONTA: e-mail e senha do personagem online. Só o servidor usa este arquivo.
// A senha nunca é guardada: fica só o resultado do scrypt, com um sal por conta. Nada daqui vai para o console.
const crypto = require('crypto'), MAX = 4, JANELA = 15 * 60e3; let rodando = 0;
const texto = s => typeof s === 'string' ? s.normalize('NFC').slice(0, 200) : '';
const email = e => { e = texto(e).trim().toLowerCase(); return e.length <= 120 && /^[^\s@<>"',;:\\]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(e) ? e : ''; };
// o que aparece na tela: gu***@gmail.com
const disfarca = e => { const [a, b] = e.split('@'); return `${a.slice(0, a.length > 4 ? 2 : 1)}***@${b}`; };
const COMUNS = /^(12345678\d*|87654321|senha\d*|password\d*|qwerty\w*|abcd?1234\d*|coroapartida\d*|(.)\2+)$/i;
function fraca(s, e, nome) { if (s.length < 8) return 'A senha precisa de pelo menos 8 letras ou números.'; if (s.length > 72) return 'A senha pode ter até 72 letras.'; const l = s.toLowerCase(); return COMUNS.test(s) || l === e || l === e.split('@')[0] || l === String(nome).toLowerCase() ? 'Essa senha é muito fácil de adivinhar. Escolha outra.' : ''; }
// scrypt é lento de propósito. No máximo 4 contas ao mesmo tempo, para as lutas não travarem; além disso devolve null
const faz = (s, sal, N = 15, r = 8, p = 3) => new Promise((ok, no) => { if (rodando >= MAX) return ok(null); rodando++; crypto.scrypt(s, sal, 32, { N: 2 ** N, r, p, maxmem: 2 ** 26 }, (e, h) => { rodando--; e ? no(e) : ok(h); }); });
async function guarda(s) { const sal = crypto.randomBytes(16), h = await faz(s, sal); return h && ['15.8.3', sal.toString('base64'), h.toString('base64')].join('$'); }
// sem conta, faz a mesma força à toa: o tempo de resposta não conta quem existe
const NADA = ['15.8.3', crypto.randomBytes(16).toString('base64'), crypto.randomBytes(32).toString('base64')].join('$');
async function confere(s, g) { const [q, sal, h] = (g || NADA).split('$'), t = await faz(s, Buffer.from(sal, 'base64'), ...q.split('.').map(Number)); return t && crypto.timingSafeEqual(t, Buffer.from(h, 'base64')) && !!g; }
// tentativas por 15 minutos
const vezes = new Map(); setInterval(() => { const t = Date.now(); for (const [k, v] of vezes) if (v.ate < t) vezes.delete(k); }, 60e3).unref();
function pode(k, max) { const t = Date.now(); let v = vezes.get(k); if (!v || v.ate < t) vezes.set(k, v = { n: 0, ate: t + JANELA }); return ++v.n <= max; }
module.exports = { texto, email, disfarca, fraca, guarda, confere, pode, acertou: k => vezes.delete(k) };
