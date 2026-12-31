-- Joga a história inteira com um robô de cada classe, só com as regras: lune run roblox/ferramentas/testar-luta.luau
local fs, luau, roblox, process = require("@lune/fs"), require("@lune/luau"), require("@lune/roblox"), require("@lune/process")
local F = "roblox/fonte/"
local function carga(p, env)
	env.Vector3 = roblox.Vector3
	return luau.load(luau.compile(fs.readFile(F .. p)), { debugName = p, environment = env })()
end
local M, D = carga("comum/Mapa.luau", {}), carga("comum/Dados.luau", {})
local mods = { Mapa = M, Dados = D }
local comum = { WaitForChild = function(_, n) return n end }
local L = carga("servidor/Luta.luau", { script = { Parent = { Parent = { FindFirstChild = function() return comum end } } }, require = function(n) return mods[n] end })
local function dist(a, b) return math.sqrt((a.x - b.x) ^ 2 + (a.z - b.z) ^ 2) end
-- caminho a pé, quadrado por quadrado
local function caminho(ax, az, bx, bz)
	ax, az, bx, bz = math.round(ax), math.round(az), math.round(bx), math.round(bz)
	local de, fila, i = { [az * 100 + ax] = -1 }, { { ax, az } }, 1
	local melhor, md = { ax, az }, 1e9
	while fila[i] do
		local x, z = fila[i][1], fila[i][2]
		local d = math.abs(x - bx) + math.abs(z - bz)
		if d < md then melhor, md = fila[i], d end
		if d == 0 then break end
		for _, q in { { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 } } do
			local X, Z = x + q[1], z + q[2]
			if M.em(X, Z) == 0 and not de[Z * 100 + X] then
				de[Z * 100 + X] = z * 100 + x
				table.insert(fila, { X, Z })
			end
		end
		i += 1
	end
	local r, k = {}, melhor[2] * 100 + melhor[1]
	while k ~= -1 do table.insert(r, 1, { k % 100, k // 100 }) k = de[k] end
	return r
end
-- tem árvore ou parede no meio do caminho?
local function livre(a, b)
	local d = dist(a, b)
	for k = 0.5, d - (b.r or 0) - 0.6, 0.25 do if M.em(a.x + (b.x - a.x) * k / d, a.z + (b.z - a.z) * k / d) == 1 then return false end end
	return true
end
local falhas = 0
local function confere(ok, t) if not ok then falhas += 1 print("  FALHA: " .. t) end end
local function joga(cls, el, n)
	local conta, perigos, caidas = {}, {}, 0
	local G, js
	local relogio = 0
	G = L.nova({
		junta = function(e)
			conta[e[1]] = (conta[e[1]] or 0) + 1
			for _, v in e do assert(v == v and v ~= nil, "valor estranho em " .. e[1]) end
			if e[1] == "anel" and e[7] == 2 then table.insert(perigos, { x = e[2], z = e[3], r = e[4], ate = relogio + e[6] }) end
		end,
		so = function(_, e) conta[e[1]] = (conta[e[1]] or 0) + 1 end, leva = function(j, x, z) j.x, j.z = x, z end, mudou = function() end, vida = function() end,
		caiu = function(j, _, c) caidas += 1 j.volta = 4 if c then G.cansar(j) end end,
	})
	js = {}
	for i = 1, n do
		local S = D.novo()
		S.cls, S.el, S.falou, S.pocoes = cls, el, true, 3
		js[i] = G.entrar(i, S, {})
		js[i].x += i - 1
	end
	local dt, marcos, abates = 1 / 30, {}, 0
	local function vai(j, x, z, v)
		if not j.rota or j.rx ~= math.round(x) or j.rz ~= math.round(z) or relogio > (j.tr or 0) then
			j.rota, j.rx, j.rz, j.ri, j.tr = caminho(j.x, j.z, x, z), math.round(x), math.round(z), 2, relogio + 1.5
		end
		local p = j.rota[j.ri]
		if not p then return end
		local d = math.max(0.01, math.sqrt((p[1] - j.x) ^ 2 + (p[2] - j.z) ^ 2))
		if d < 0.2 then j.ri += 1 return end
		local X, Z = j.x + (p[1] - j.x) / d * math.min(d, v * dt), j.z + (p[2] - j.z) / d * math.min(d, v * dt)
		if M.em(X, Z) ~= 0 then j.rota = nil X, Z = math.round(j.x), math.round(j.z) end
		j.x, j.z = X, Z
	end
	while relogio < 900 do
		relogio += dt
		for i = #perigos, 1, -1 do if perigos[i].ate < relogio then table.remove(perigos, i) end end
		for _, j in js do
			local S = j.S
			if not j.vivo then
				j.volta -= dt
				if j.volta <= 0 then G.levantar(j, 24, 78) j.rota = nil S.pocoes = math.max(S.pocoes, 2) end
				continue
			end
			for _, a in { "forca", "vital", "elem" } do if S.pts > 0 then S.st[a] += 1 S.pts -= 1 G.recalcular(j) end end
			-- compra: poção e a primeira arma, como faria um jogador
			if S.moedas >= 57 and S.eq.arma == "" then for _, it in D.ITENS do if it.tipo == "arma" and it.p == 45 and D.serve(it, cls) then S.moedas -= 45 table.insert(S.itens, it.id) S.eq.arma = it.id G.recalcular(j) end end end
			if S.moedas >= 12 and S.pocoes < 3 and #S.selos < 3 then S.moedas -= 12 S.pocoes += 1 end
			local v = D.velocidade(S) / 4
			local alc = D.CLASSES[cls].perto and 1.7 or 6.5
			-- alvo: chefe, selo que falta e seus guardas, ou o monstro mais perto
			local alvo
			if #S.selos == 3 and S.nivel >= 5 then
				alvo = G.chefe.ativo and G.chefe or { x = 24, z = 12, r = 0, lugar = true }
			elseif S.nivel < 3 or #S.selos == 3 then
				local md = 1e9
				for _, e in G.inimigos do local d = dist(e, j) if d < md and not e.guarda then md, alvo = d, e end end
			else
				for _, s in G.selos do if not table.find(S.selos, s.id) and not alvo then
					alvo = s
					for _, g in s.guardas do if g.hp > 0 then alvo = g break end end
					if s.off then alvo = { x = s.x, z = s.z + 3, r = 0, lugar = true } end
				end end
			end
			if not alvo then alvo = { x = 24, z = 48, r = 0, lugar = true } end
			local md = 3.5
			for _, e in G.inimigos do local d = dist(e, j) if e.hp > 0 and d < md then md, alvo = d, e end end
			local d = dist(j, alvo)
			if j.hp < j.max * 0.4 and S.pocoes > 0 then G.acao(j, "poc") end
			local fuga
			for _, p in perigos do if dist(p, j) < p.r + 0.5 then fuga = p end end
			if fuga then
				local k = math.max(0.05, dist(fuga, j))
				local x, z = j.x + (j.x - fuga.x) / k * v * dt, j.z + (j.z - fuga.z) / k * v * dt
				if M.em(x, z) == 0 and M.em(x, j.z) == 0 then j.x, j.z = x, z end
			elseif d > (alvo.lugar and 0.6 or alc + alvo.r * 0.8) or not alvo.lugar and d > 1.2 and not livre(j, alvo) then vai(j, alvo.x, alvo.z, v) end
			if not alvo.lugar and d < alc + alvo.r + 0.7 then
				local x, z = alvo.x - j.x, alvo.z - j.z
				if S.nivel >= 3 and j.esp >= 100 then G.acao(j, "esp", x, z) end
				if j.en >= 35 and math.random() < 0.05 then G.acao(j, "pod", x, z) end
				if math.random() < 0.01 then G.acao(j, "def", x, z) G.acao(j, "solta") end
				G.acao(j, "atq", x, z)
			end
			if j.i == nil and G.chefe.ativo then j.i = relogio end
			if S.nivel >= 3 and not marcos.n3 then marcos.n3 = relogio end
			confere(M.em(j.x, j.z) == 0, `{cls} {el} parou em lugar bloqueado {j.x},{j.z}`)
			confere(j.hp == j.hp and j.hp <= j.max + 0.01, "vida estranha")
		end
		G.passo(dt)
		local fim = true
		for _, j in js do fim = fim and j.S.chefe > 0 end
		if fim then break end
	end
	for _, e in G.inimigos do confere(M.em(e.x, e.z) == 0, e.tipo .. " dentro da parede") end
	local S = js[1].S
	print(`{cls} {el} x{n}: {S.chefe > 0 and "venceu" or "NÃO venceu"} em {math.floor(relogio / 60)} min, nível 3 aos {math.floor((marcos.n3 or 0) / 60 * 10) / 10}, nível final {S.nivel}, selos {#S.selos}, quedas {caidas}, moedas {S.moedas}, luta com a Árvore {math.floor(relogio - (js[1].i or relogio))} s`)
	confere(S.chefe > 0, cls .. " " .. el .. " não terminou")
	return relogio
end
local parte = process.args[1] or "historia"
if parte == "historia" then
	for i, cls in D.ORDEM do joga(cls, ({ "fogo", "raio", "agua", "lua", "terra" })[i], 1) end
elseif parte == "elementos" then
	for i, el in D.RODA do joga(D.ORDEM[i % 5 + 1], el, 1) end
elseif parte == "grupo" then
	joga("cavaleiro", "agua", 3)
	joga("mago", "gelo", 3)
	joga("ladino", "magma", 5)
elseif parte == "poderes" then
	for _, cls in D.ORDEM do for _, el in { "raio", "agua", "fogo" } do joga(cls, el, 1) end end
elseif parte == "regras" then
	-- roleta: a proporção sorteada bate com a chance
	local r, ch = { 0, 0, 0 }, D.chances()
	for _ = 1, 60000 do local e = D.sortear(ch, math.random()) r[D.ELEM[e].r] += 1 end
	for i, R in D.RAROS do confere(math.abs(r[i] / 60000 - R.p) < 0.01, "roleta fora da chance") end
	local soma = 0 for _, v in D.chances({ raio = 3, luz = 1 }) do soma += v end confere(math.abs(soma - 1) < 1e-6, "chances não somam 1")
	-- ficha guardada estragada não quebra nada
	for _, g in { {}, { cls = "x", nivel = -5, st = { forca = 1e9 } }, { cls = "mago", el = "luz", nivel = 0 / 0, itens = { "sabre", 3, "nada" }, eq = { arma = "nada" }, selos = { "B", "B", "Z" } }, "texto" } do
		local S = D.arrumar(g) confere(S.nivel >= 1 and S.nivel <= 40 and #S.selos <= 3 and S.st.forca <= 40 and S.eq.arma == "", "arrumar deixou passar")
	end
	-- ida e volta não perde nada
	local S = D.novo() S.cls, S.el, S.nivel, S.xp, S.moedas, S.itens, S.eq.arma, S.selos, S.feitos, S.falou = "mago", "luz", 7, 40, 99, { "varinha" }, "varinha", { "B" }, { "b1" }, true
	local Z = D.arrumar(S) for k, v in S do if type(v) ~= "table" then confere(Z[k] == v, "perdeu " .. k) end end confere(Z.eq.arma == "varinha" and #Z.feitos == 1 and #Z.selos == 1, "perdeu lista")
	for _, cls in D.ORDEM do local s = D.novo() s.cls, s.el = cls, "raio" confere(D.vidaMax(s) == D.CLASSES[cls].hp, "vida inicial " .. cls) end
	print("regras conferidas")
end
print(falhas == 0 and "TUDO CERTO" or falhas .. " falhas")
process.exit(falhas == 0 and 0 or 1)
