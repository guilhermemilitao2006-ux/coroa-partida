// Transforma o mapa do jogo do site (dump.json, tirado do navegador) no módulo Mapa do Roblox.
// Só a floresta e a vila entram (z de 0 a 91). O resto do mundo fica fechado com árvores.
const fs = require('fs'), path = require('path'), d = JSON.parse(fs.readFileSync(process.argv[2]));
const W = 48, H = 92, g = d.g.map(r => [...r]), c = d.c.map(r => [...r].map(Number));
const L = { arvore: '.', grama: ',', mata: ':', terra: ';', agua: 'a', terraM: 'b', arena: 'c', pedra: 'd', rochaV: 'r', mato: 'f', poca: 'p', flor: 'h', casa: 'i', ponte: 'j', cogu: 'k', outono: ':', horta: 'n' };
for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
  const fecha = z >= 58 ? x < 9 || x > 39 || z > 88 : x > 44;
  if (fecha && g[z][x] !== 'agua') { g[z][x] = 'arvore'; c[z][x] = 1; }
  else if (z > 62 && z < 89 && x > 8 && x < 40) c[z][x] = g[z][x] === 'agua' ? 2 : g[z][x] === 'casa' ? 1 : 0;
}
const abre = [[11, 38], [18, 36], [38, 47], [18, 51], [23, 19], [24, 19], [25, 19]]; for (const [x, z] of abre) c[z][x] = 0;
for (const x of [36, 37]) { g[25][x] = 'ponte'; c[25][x] = 0; } // passarela até a ilhota do lago
for (const [x, z] of [[24, 89], [23, 89], [25, 89]]) { g[z][x] = 'terra'; c[z][x] = 1; }
const bau = [[11, 34], [14, 36], [38, 51], [14, 51], [39, 25], [39, 29]], casas = [[12, 69, 16, 71], [32, 69, 36, 71], [12, 78, 16, 80], [32, 78, 36, 80]];
for (const [a, b, e, f] of casas.slice(2)) for (let z = b; z <= f; z++) for (let x = a; x <= e; x++) { g[z][x] = 'casa'; c[z][x] = 1; }
const V = d.VILA, solido = (x, z) => c[Math.round(z)][Math.round(x)] = 1;
for (let z = 73; z <= 75; z++) for (let x = 23; x <= 25; x++) solido(x, z); // fonte
const postes = V.postes, arvores = [[10, 68], [38, 68], [10, 76], [38, 76], [18, 80], [30, 81]], barris = [[17, 70], [31, 71], [37, 71], [11, 80], [37, 80]];
[...postes, ...arvores, ...barris].forEach(([x, z]) => solido(x, z)); for (let z = 85; z <= 86; z++) for (let x = 13; x <= 17; x++) solido(x, z);
const linhas = g.map(r => r.map(t => { if (!L[t]) throw t; return L[t]; }).join('')), chao = c.map(r => r.join(''));
// confere: tudo que importa precisa ser alcançável a pé a partir do nascimento
const vis = new Set(['24,78']), fila = [[24, 78]]; while (fila.length) { const [x, z] = fila.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Z = z + b, k = X + ',' + Z; if (c[Z]?.[X] === 0 && !vis.has(k)) { vis.add(k); fila.push([X, Z]); } } }
const perto = (x, z) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (vis.has((Math.round(x) + a) + ',' + (Math.round(z) + b))) return 1; };
const ninhos = d.ninhos.map(n => [n[3], n[1], n[2]]);
for (const [n, l] of Object.entries({ bau, ninhos: ninhos.map(n => n.slice(1)), selos: d.selos.map(s => [s.x, s.z]), guardas: d.selos.flatMap(s => s.def.map(q => q.slice(1))), arena: [[24, 14]], mirta: [[22, 71]] })) for (const [x, z] of l) if (!perto(x, z)) throw new Error('fora de alcance: ' + n + ' ' + x + ',' + z);
const lua = v => Array.isArray(v) ? '{ ' + v.map(lua).join(', ') + ' }' : typeof v === 'string' ? JSON.stringify(v) : String(v);
fs.writeFileSync(path.join(__dirname, '../fonte/comum/Mapa.luau'), `-- Feito por ferramentas/mapa.js a partir do mapa do jogo do site. Um caractere por quadrado.
local M = {}
M.T = 4 -- um quadrado do mapa do site vale 4 studs
M.W, M.H = ${W}, ${H}
M.PISO = {
${linhas.map(l => `\t"${l}",`).join('\n')}
}
-- 0 livre, 1 bloqueado, 2 água
M.CHAO = {
${chao.map(l => `\t"${l}",`).join('\n')}
}
M.NINHOS = ${lua(ninhos)}
M.SELOS = {
${d.selos.map(s => `\t{ id = "${s.selo}", nome = "${s.nome}", x = ${s.x}, z = ${s.z}, guardas = ${lua(s.def)} },`).join('\n')}
}
M.BAUS = ${lua(bau)}
M.CASAS = ${lua(casas)}
M.POSTES = ${lua(postes)}
M.ARVORES = ${lua(arvores)}
M.BARRIS = ${lua(barris)}
M.ARENA = { x = 24, z = 8, r = 1.9 }
M.PORTAO = { { 23, 19 }, { 24, 19 }, { 25, 19 } }
M.VILA = { 24, 79 }
M.ALTAR = { 24, 37 }

function M.piso(x: number, z: number): string
	x, z = math.floor(x + 0.5), math.floor(z + 0.5)
	if x < 0 or z < 0 or x >= M.W or z >= M.H then
		return "."
	end
	return string.sub(M.PISO[z + 1], x + 1, x + 1)
end
function M.em(x: number, z: number): number
	x, z = math.floor(x + 0.5), math.floor(z + 0.5)
	if x < 0 or z < 0 or x >= M.W or z >= M.H then
		return 1
	end
	return string.byte(M.CHAO[z + 1], x + 1) - 48
end
-- do quadrado do mapa para o mundo do Roblox, e de volta
function M.mundo(x: number, z: number, y: number?): Vector3
	return Vector3.new((x - 24) * M.T, y or 0, (z - 46) * M.T)
end
function M.quadrado(p: Vector3): (number, number)
	return p.X / M.T + 24, p.Z / M.T + 46
end
return M
`);
console.log('ok', vis.size, 'quadrados livres');
