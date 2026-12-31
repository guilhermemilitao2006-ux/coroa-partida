// APARÊNCIA: masculino ou feminino em todas as classes, e as cores de pele, cabelo e roupa. Só muda o desenho, nunca a força.
// Guardada como [g, pele, cabelo, roupa]: g = 0 masculino, 1 feminino; nas cores, 0 = a original da classe. O servidor usa este mesmo arquivo para conferir.
const APAR = (() => {
  const NOMES = { cavaleiro: ['Cavaleiro', 'Cavaleira'], mago: ['Mago', 'Maga'], arqueira: ['Arqueiro', 'Arqueira'], ladino: ['Ladino', 'Ladina'], barbaro: ['Bárbaro', 'Bárbara'],
    domador: ['Domador', 'Domadora'], druida: ['Druida', 'Druidesa'], bardo: ['Bardo', 'Barda'], lanceira: ['Lanceiro', 'Lanceira'], inventora: ['Inventor', 'Inventora'], pirata: ['Pirata', 'Pirata'], sacerdote: ['Sacerdote', 'Sacerdotisa'], samurai: ['Samurai', 'Samurai'], necromante: ['Necromante', 'Necromante'], monge: ['Monge', 'Monja'] };
  const CORES = [
    ['Pele', [['Muito clara', '#ffe2cc'], ['Clara', '#f7c9a0'], ['Dourada', '#e0a878'], ['Morena', '#c08455'], ['Escura', '#8f5733'], ['Muito escura', '#5f3a26']]],
    ['Cabelo', [['Preto', '#2f2638'], ['Castanho-escuro', '#4a2c1c'], ['Castanho', '#7a4a2a'], ['Ruivo', '#c8502a'], ['Loiro', '#e8b84a'], ['Platinado', '#f2e8d0'], ['Cinza', '#9a98a8'], ['Vermelho', '#d8343a'], ['Laranja', '#f08a2a'], ['Rosa', '#f07ab0'], ['Roxo', '#8a4ad0'], ['Azul', '#3f7fe0'], ['Verde', '#3fa860'], ['Violeta do Eclipse', '#5a34a0', 'violeta']]],
    ['Roupa', [['Vermelho', '#cc3a3a'], ['Vinho', '#7f2a44'], ['Laranja', '#e0822a'], ['Amarelo', '#e8c040'], ['Verde-claro', '#7cc850'], ['Verde', '#3f8a50'], ['Turquesa', '#36b0a8'], ['Azul-claro', '#5aa8f0'], ['Azul', '#3558b8'], ['Roxo', '#7a48b8'], ['Rosa', '#e870a8'], ['Branco', '#ece8f0'], ['Preto', '#3a3546']]],
  ];
  const tom = (h, r, g = r, b = r) => '#' + [r, g, b].map((k, i) => Math.round(parseInt(h.slice(i * 2 + 1, i * 2 + 3), 16) * k).toString(16).padStart(2, '0')).join('');
  const DELAS = ['arqueira', 'lanceira', 'inventora'], padrao = cls => [DELAS.includes(cls) ? 1 : 0, 0, 0, 0], de = (cls, a) => a || padrao(cls), nome = (cls, a) => NOMES[cls][de(cls, a)[0]];
  // cor com um terceiro nome só abre para quem ganhou aquela prova
  const tranca = (i, v, provas = []) => { const k = v && CORES[i][1][v - 1]?.[2]; return !!k && !provas.includes(k); };
  // devolve a aparência se ela for válida; senão, null
  const limpa = (a, provas) => Array.isArray(a) && a.length === 4 && a.every((v, i) => Number.isInteger(v) && v >= 0 && v <= (i ? CORES[i - 1][1].length : 1) && !(i && tranca(i - 1, v, provas))) ? [...a] : null;
  const MULHER = { cavaleiro: { cabelo: '#a8481f', cabelo2: '#74300f', longo: 1 }, mago: { cabelo: '#7a4a2a', cabelo2: '#54301a', longo: 1 }, arqueira: {}, ladino: { cabelo: '#2f2638', cabelo2: '#1f1828', longo: 1 }, barbaro: { barba: 0, trancas: 1, roupa: '#8a5a3a', roupa2: '#6b4229' },
    domador: { tranca: 1, curto: 0 }, druida: { longo: 1, barba: 0 }, bardo: { longo: 1, curto: 0 }, lanceira: { tranca: 1, curto: 0, faixa: 0 }, inventora: { coque: 1, curto: 0 }, pirata: { barba: 0, longo: 1 }, sacerdote: { longo: 1 }, samurai: { longo: 1, coque: 0 }, necromante: { longo: 1 }, monge: { cabelo: '#2f2638', cabelo2: '#1f1828', coque: 1 } };
  function veste(cls, b, a) {
    if (!a && cls !== 'arqueira' && DELAS.includes(cls)) a = padrao(cls); if (!a || !MULHER[cls]) return b; const [g, p, c, r] = a, o = { ...b }, cor = (i, v) => CORES[i][1][v - 1][1];
    if (g) { Object.assign(o, MULHER[cls]); o.cilios = 1; } else if (cls === 'arqueira') { o.tranca = 0; o.faixa = o.curto = 1; }
    if (p) { o.pele = cor(0, p); o.pele2 = tom(o.pele, .8); o.rosa = tom(o.pele, .97, .74, .74); if (cls === 'barbaro' && !g) { o.roupa = o.pele2; o.roupa2 = tom(o.pele, .66); } }
    if (c) { o.cabelo = cor(1, c); o.cabelo2 = CORES[1][1][c - 1][2] ? '#ff9a3a' : tom(o.cabelo, .7); if ((o.elmo || o.capuz) && !g) o.franja = 1; }
    if (r) { const q = cor(2, r), s = tom(q, .7); if (cls === 'barbaro' && !g) Object.assign(o, { ombro: q, calca: s, peito: s }); else { o.roupa = q; o.roupa2 = s; if (cls === 'barbaro') { o.ombro = s; o.peito = s; } if (o.calca) o.calca = tom(q, .5); for (const k of ['chapeu', 'capuz', 'gorro']) if (o[k]) { o[k] = q; o[k + '2'] = s; } if (o.capa) { o.capa = tom(q, .85); o.capa2 = tom(q, .55); } } }
    return o;
  }
  return { NOMES, CORES, tranca, padrao, de, nome, limpa, veste };
})();
if (typeof module !== 'undefined') module.exports = APAR;

// ---------- escolha na tela de criar e na mochila (só no navegador)
let coresAb = 0;
const nomeCls = (cls, a) => APAR.nome(cls, a), corOriginal = (cls, a, i) => { const o = APAR.veste(cls, fantasia(cls, '?'), [a[0], 0, 0, 0]); return [o.pele, o.cabelo || o.elmo || o.capuz || o.pele, cls === 'barbaro' && !a[0] ? o.ombro : o.roupa][i]; };
const htmlSexo = a => `<div class="sexo" role="group" aria-label="Personagem">${['Masculino', 'Feminino'].map((t, g) => `<button id="ap-g${g}" data-ap="0" data-v="${g}" aria-pressed="${a[0] === g}">${t}</button>`).join('')}</div>`;
const htmlCores = (cls, a, provas) => `<div class="paleta">${APAR.CORES.map(([t, l], i) => `<div role="group" aria-label="${t}"><b>${t}</b><span>${[['Original', corOriginal(cls, a, i)], ...l].map(([n, h], v) => APAR.tranca(i, v, provas) ? '' : `<button id="ap-${i + 1}-${v}" data-ap="${i + 1}" data-v="${v}" style="--c:${h}" aria-label="${t}: ${n}" title="${n}" aria-pressed="${a[i + 1] === v}">${v ? '' : '★'}</button>`).join('')}</span></div>`).join('')}</div>`;
const htmlApar = e => `${htmlSexo(e.ap)}<button class="b2 abrecor" id="ap-cores" data-ap="abre" aria-expanded="${!!coresAb}">${[0, 1, 2].map(i => `<i style="background:${e.ap[i + 1] ? APAR.CORES[i][1][e.ap[i + 1] - 1][1] : corOriginal(e.cls, e.ap, i)}"></i>`).join('')}${coresAb ? 'Fechar cores' : 'Mudar cores'}</button>${coresAb ? htmlCores(e.cls, e.ap) : ''}`;
// devolve true se o clique era de aparência; troca(a) recebe a nova escolha
function cliqueApar(b, a, troca) { if (!b?.dataset.ap) return false; if (b.dataset.ap === 'abre') coresAb = coresAb ? 0 : 1; const n = [...a], raiz = b.closest('#criar,#online,#painel'); if (b.dataset.ap !== 'abre') n[+b.dataset.ap] = +b.dataset.v; troca(n); raiz?.querySelector('#' + b.id)?.focus({ preventScroll: true }); return true; }
