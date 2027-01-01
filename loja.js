// LOJA: vende o passe pago, as skins épicas e lendárias e o Cartão de Reinício por Pix, pelo Mercado Pago (API de Orders; a de Payments vai ser aposentada). Nasce desligada: só abre com as três variáveis na Railway, nunca no código
//   MP_CHAVE = chave secreta (Access Token)   |   CONTATO = e-mail que atende quem comprou   |   LOJA = 1 abre para todos; um nome de personagem abre só para ele
// O aparelho nunca diz que pagou. Quem confirma é o próprio Mercado Pago, perguntado por este servidor com a chave secreta.
// Cada compra é um arquivo em DADOS/compras: { id, p: personagem, t: temporada (0 nas skins), k: skin ou cartão, v: centavos, s: cria|espera|pago|devolvido|fim|conferir, mp: número no Mercado Pago, de, ate, visto }
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const PRAZO = 60 * 60e3, DIA = 864e5, NA_RAILWAY = Object.keys(process.env).some(k => k.startsWith('RAILWAY_'));
const reais = v => (v / 100).toFixed(2), centavos = s => Math.round(Number(s) * 100);
module.exports = ({ dados, preco, temporada, nome, liso, aberta, libera, tira, skin = () => null, env = process.env }) => {
  const chave = String(env.MP_CHAVE || '').trim(), contato = /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(env.CONTATO || '') ? env.CONTATO : '', quem = String(env.LOJA || '').trim(), API = !NA_RAILWAY && env.MP_API || 'https://api.mercadopago.com'; // MP_API: só nos testes
  const pasta = path.join(dados, 'compras'), compras = new Map(), ocupado = new Set();
  if (fs.existsSync(pasta)) for (const f of fs.readdirSync(pasta)) if (f.endsWith('.json')) try { const c = JSON.parse(fs.readFileSync(path.join(pasta, f), 'utf8')); compras.set(c.id, c); } catch (e) { console.error('não li a compra', f, e.message); }
  function guarda(c) { compras.set(c.id, c); fs.mkdirSync(pasta, { recursive: true }); const a = path.join(pasta, c.id + '.json'); fs.writeFileSync(a + '.tmp', JSON.stringify(c)); fs.renameSync(a + '.tmp', a); }
  async function mp(metodo, u, corpo, idem) { const r = await fetch(API + u, { method: metodo, headers: { authorization: 'Bearer ' + chave, ...(corpo ? { 'content-type': 'application/json' } : {}), ...(idem ? { 'x-idempotency-key': idem } : {}) }, body: corpo && JSON.stringify(corpo), redirect: 'error', signal: AbortSignal.timeout(12e3) }); let j = null; try { j = await r.json(); } catch { } return { st: r.status, j }; }
  // k vazio é o passe; com k, uma skin ou o cartão. skin(k) diz { v, nome, tem } do que é vendido em dinheiro, ou null. tem(p), se vier, diz se a pessoa já tem um guardado
  const atende = p => !!(chave && contato && quem && (quem === '1' || liso(quem) === liso(p.nome))), tem = (p, k) => k ? skin(k)?.tem ? skin(k).tem(p) : !!p.luxo?.tem.includes(k) : p.pago === temporada, vende = (p, k = '') => atende(p) && !tem(p, k) && !!(k ? skin(k) : aberta());
  const minha = (p, k = '') => [...compras.values()].find(c => c.p === p.id && (c.k || '') === k && (k || c.t === temporada) && (c.s === 'espera' || c.s === 'cria'));
  const mostra = c => ({ cod: c.cod, img: c.img, ate: c.ate, v: c.v });
  // o que o Mercado Pago respondeu vira o estado da compra. Só libera se for esta compra, este valor e dinheiro de verdade
  function aplica(c, j) {
    if (!j || String(j.id) !== String(c.mp)) return; const st = j.status, det = j.status_detail, antes = c.s, voltou = st === 'refunded' || st === 'charged_back' || st === 'processed' && det === 'refunded'; c.visto = Date.now();
    if (st === 'processed' && det === 'accredited' && antes === 'espera') { const certo = j.external_reference === c.id && centavos(j.total_amount) === c.v && (j.total_paid_amount === undefined || centavos(j.total_paid_amount) >= c.v) && (!j.currency || j.currency === 'BRL') && !((/^ORDTST/.test(j.id) || j.live_mode === false) && NA_RAILWAY && quem === '1'); if (!certo) { c.s = 'conferir'; console.error('compra para conferir à mão', c.id); } else if (libera(c.p, c.t, c.k, c.id)) { c.s = 'pago'; c.pagoEm = Date.now(); console.log('compra confirmada', c.id); } else return console.error('compra paga sem personagem', c.id); }
    else if (voltou && antes === 'pago') { tira(c.p, c.t, c.k, c.id); c.s = 'devolvido'; console.log('compra devolvida', c.id); } else if ((voltou || ['canceled', 'cancelled', 'expired', 'failed'].includes(st)) && antes === 'espera') c.s = 'fim';
    if (c.s !== 'espera') { delete c.cod; delete c.img; } if (c.s !== antes || antes === 'pago') guarda(c);
  }
  async function olha(c) { if (!c.mp || ocupado.has(c.id)) return; ocupado.add(c.id); try { const { st, j } = await mp('GET', '/v1/orders/' + c.mp); if (st === 200) aplica(c, j); else console.error('Mercado Pago respondeu', st, 'na compra', c.id); } finally { ocupado.delete(c.id); } }
  async function compra(p, k = '') {
    if (!vende(p, k)) return { m: 'A venda está fechada agora.' }; if (!p.conta) return { m: 'Crie o login com e-mail e senha antes de comprar.' }; if (ocupado.has(p.id)) return { m: 'Espere um instante.' }; ocupado.add(p.id);
    try {
      let c = minha(p, k); if (c?.s === 'espera' && c.ate - Date.now() < 5 * 60e3) { await olha(c); if (c.s === 'pago') return {}; if (c.s === 'espera') { const { st, j } = await mp('POST', `/v1/orders/${c.mp}/cancel`, undefined, c.id + '-cancela'); if (st === 200) aplica(c, j); if (c.s === 'espera') await olha(c); if (c.s === 'pago') return {}; if (c.s === 'espera') return { m: 'O código antigo ainda está vencendo. Tente de novo em alguns minutos.' }; } c = null; }
      if (c?.s === 'cria' && c.ate - Date.now() < 35 * 60e3) { c.s = 'fim'; guarda(c); c = null; } if (c?.s === 'espera') return mostra(c);
      if (!c) { const de = Date.now(); c = { id: crypto.randomBytes(12).toString('hex'), p: p.id, ...(k ? { t: 0, k, v: skin(k).v } : { t: temporada, v: preco }), s: 'cria', de, ate: de + PRAZO }; guarda(c); } // guardada antes de pedir: se a resposta se perder, o mesmo pedido volta com o mesmo Pix
      const { st, j } = await mp('POST', '/v1/orders', { type: 'online', processing_mode: 'automatic', external_reference: c.id, description: k ? skin(k).nome : `${nome}, temporada ${c.t}`, total_amount: reais(c.v), payer: { email: p.conta.m }, transactions: { payments: [{ amount: reais(c.v), payment_method: { id: 'pix', type: 'bank_transfer' }, expiration_time: `PT${PRAZO / 60e3}M` }] } }, c.id), d = j?.transactions?.payments?.[0]?.payment_method;
      if (st >= 400 && st < 500 && st !== 429) { c.s = 'fim'; guarda(c); } if ((st !== 200 && st !== 201) || !/^[A-Za-z0-9_-]{6,64}$/.test(j?.id) || typeof d?.qr_code !== 'string' || d.qr_code.length > 1000) { console.error('Mercado Pago não criou o Pix', st, String(j?.errors?.[0]?.code || j?.message || '').slice(0, 120)); return { m: 'Não consegui gerar o Pix agora. Nada foi cobrado. Tente de novo daqui a pouco.' }; }
      c.mp = String(j.id); c.s = 'espera'; c.cod = d.qr_code; if (/^[A-Za-z0-9+/=]{20,60000}$/.test(d.qr_code_base64 || '')) c.img = d.qr_code_base64; guarda(c); return mostra(c);
    } catch (e) { console.error('falha na compra', e.name); return { m: 'Não consegui falar com o banco agora. Nada foi cobrado. Tente de novo daqui a pouco.' }; } finally { ocupado.delete(p.id); }
  }
  // de tempos em tempos pergunta das que esperam; as pagas são vistas duas vezes por dia, para saber se o dinheiro foi devolvido
  let rodando = 0; async function ronda() { if (!chave || rodando) return; rodando = 1; try { const t = Date.now(); for (const c of [...compras.values()]) { const idade = t - (c.visto || 0); if (c.s === 'espera' ? idade > (t < c.ate + 10 * 60e3 ? 0 : 30 * 60e3) : c.s === 'pago' && t - c.de < 120 * DIA && idade > DIA / 2) await olha(c).catch(e => console.error('não conferi a compra', c.id, e.name)); } } finally { rodando = 0; } }
  setInterval(ronda, +(!NA_RAILWAY && env.MP_RONDA) || 8e3).unref();
  return { vende, atende, contato, compra, pendente: (p, k = '') => { const c = minha(p, k); return c?.s === 'espera' && c.ate > Date.now() ? mostra(c) : undefined; }, confere: async (p, k = '') => { const c = minha(p, k); if (c) await olha(c).catch(() => { }); return tem(p, k); } };
};
