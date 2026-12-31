-- A luta inteira, em quadrados do mapa e sem depender do Roblox: quem mostra é o cliente, quem liga tudo é o Principal.
-- Assim dá para testar as regras fora do Studio.
local pasta = script.Parent.Parent
local comum = pasta:FindFirstChild("Comum") or game:GetService("ReplicatedStorage"):WaitForChild("Comum")
local D = require(comum:WaitForChild("Dados"))
local M = require(comum:WaitForChild("Mapa"))

local L = {}
local PI, sin, cos, floor, max, min = math.pi, math.sin, math.cos, math.floor, math.max, math.min
local function rnd(a, b)
	return a + math.random() * (b - a)
end
local function dist(a, b)
	return math.sqrt((a.x - b.x) ^ 2 + (a.z - b.z) ^ 2)
end

-- ops: junta(evento, x, z) manda para quem está perto; so(j, evento) manda só para um; leva(j, x, z, tempo) move o personagem;
--      mudou(j) avisa que a ficha mudou; caiu(j) quando a vida acaba; vida(j) quando a vida muda
function L.nova(ops)
	local J = {} -- jogadores em jogo
	local inimigos, ninhos, selos, tiros, agenda = {}, {}, {}, {}, {}
	local tempo, prox = 0, 0
	local G = { J = J, inimigos = inimigos, selos = selos, tiros = tiros, ninhos = ninhos }
	local chefe = { chefe = true, x = M.ARENA.x, z = M.ARENA.z, r = M.ARENA.r, ativo = false, hp = 0, max = 1, fase = 1, t = 2, n = 0, molha = 0, queima = 0, espera = 0, quem = {} }
	G.chefe = chefe

	local function depois(t, f)
		table.insert(agenda, { t = tempo + t, f = f })
	end
	local function anel(x, z, r, cor, vida, tipo)
		ops.junta({ "anel", x, z, r, cor, vida or 0.35, tipo or 0 }, x, z)
	end
	local function part(x, z, cores, n, vel, y)
		ops.junta({ "part", x, y or 0.8, z, cores, n, vel or 4 }, x, z)
	end
	local function som(nome, x, z)
		ops.junta({ "som", nome, x, z }, x, z)
	end
	local function numero(x, z, y, texto, cor, tam)
		ops.junta({ "num", x, y, z, texto, cor, tam or 17 }, x, z)
	end
	local function so(j, texto, cor)
		if tempo - (j.tAviso or -9) > 0.8 then
			j.tAviso = tempo
			ops.so(j, { "num", j.x, 2.3, j.z, texto, cor or "#ffe27a", 15 })
		end
	end
	G.depois, G.so = depois, so

	-- ---------- andar ----------
	local function bate(x, z, r)
		for _, a in { -r, r } do
			for _, b in { -r, r } do
				if M.em(x + a, z + b) ~= 0 then
					return true
				end
			end
		end
		return false
	end
	local function mover(e, dx, dz)
		if not bate(e.x + dx, e.z, 0.28) then
			e.x += dx
		end
		if not bate(e.x, e.z + dz, 0.28) then
			e.z += dz
		end
	end
	-- até onde dá para ir naquela direção. Com agua, passa por cima da água, mas nunca para nela
	local function ateOnde(j, fx, fz, maximo, agua)
		local d = maximo
		while d > 0.5 do
			local livre = not bate(j.x + fx * d, j.z + fz * d, 0.28)
			local q = 0.3
			while livre and q < d do
				local c = M.em(j.x + fx * q, j.z + fz * q)
				if c == 1 or (c == 2 and not agua) then
					livre = false
				end
				q += 0.3
			end
			if livre then
				return d
			end
			d -= 0.2
		end
		return 0
	end
	local function deslocar(j, fx, fz, k, cores, dur)
		if k <= 0 then
			return
		end
		part(j.x, j.z, cores, 12)
		j.x += fx * k
		j.z += fz * k
		part(j.x, j.z, cores, 12)
		ops.leva(j, j.x, j.z, dur or 0)
	end

	-- ---------- alvos ----------
	local function protegido(e)
		if e.selo then
			for _, g in e.guardas do
				if g.hp > 0 then
					return true
				end
			end
		end
		return false
	end
	local function alvos()
		local l = {}
		for _, e in inimigos do
			table.insert(l, e)
		end
		if chefe.ativo then
			table.insert(l, chefe)
		end
		for _, s in selos do
			if not s.off then
				table.insert(l, s)
			end
		end
		return l
	end
	-- vira o herói para o alvo mais perto dentro do cone
	local function mirar(j, alc, cone)
		local m, md = nil, alc
		for _, e in alvos() do
			if e.hp > 0 and not protegido(e) then
				local k = dist(j, e)
				local d, c = k - e.r, ((e.x - j.x) * j.fx + (e.z - j.z) * j.fz) / max(k, 0.01)
				if d < md and c > cone then
					md, m = d, e
				end
			end
		end
		if m then
			local d = max(dist(j, m), 0.01)
			j.fx, j.fz = (m.x - j.x) / d, (m.z - j.z) / d
		end
		return m
	end

	-- ---------- vida do herói ----------
	local function curar(j, n)
		if not j.vivo then
			return
		end
		local a = min(j.max - j.hp, n)
		if a > 0 then
			j.hp += a
			ops.vida(j)
			if a >= 1 then
				numero(j.x, j.z, 2.2, "+" .. floor(a + 0.5), "#7dff9a")
			end
		end
	end
	local function ganharXp(j, n)
		local S = j.S
		if S.nivel >= D.NIVEL_MAX then
			return
		end
		S.xp += n
		local subiu, aprendeu = false, false
		while S.nivel < D.NIVEL_MAX and S.xp >= D.xpProx(S.nivel) do
			S.xp -= D.xpProx(S.nivel)
			S.nivel += 1
			S.pts += D.PONTOS_NIVEL
			subiu = true
			aprendeu = aprendeu or S.nivel == D.NIVEL_ESPECIAL
		end
		if S.nivel >= D.NIVEL_MAX then
			S.xp = 0
		end
		if subiu then
			G.recalcular(j)
			j.hp, j.en = j.max, j.enMax
			ops.vida(j)
			part(j.x, j.z, { "#ffe27a", "#ffffff" }, 30, 6)
			anel(j.x, j.z, 1.8, "#ffe27a", 0.6)
			numero(j.x, j.z, 2.6, `Nível {S.nivel}!`, "#ffe27a", 26)
			som("nivel", j.x, j.z)
			ops.so(j, { "aviso", aprendeu and `Nível {S.nivel}: você aprendeu {D.CLASSES[S.cls].especial} e tem {S.pts} pontos` or `Nível {S.nivel}: {S.pts} pontos para distribuir` })
		end
		ops.mudou(j)
	end
	G.ganharXp, G.curar = ganharXp, curar

	-- de: de onde veio o golpe. Volta "aparou" quando o escudo sobe na hora certa
	local function ferirP(j, d, de)
		if not j.vivo or j.inv > 0 then
			return nil
		end
		if j.bloq > 0 and de then
			local k = ((de.x - j.x) * j.fx + (de.z - j.z) * j.fz) / max(dist(j, de), 0.01)
			if k > -0.1 then
				part(j.x + j.fx * 0.6, j.z + j.fz * 0.6, { "#ffffff", "#ffe27a" }, 8)
				som("bloqueio", j.x, j.z)
				if j.bloq < 0.3 then
					numero(j.x, j.z, 2.4, "Perfeito!", "#ffe27a", 20)
					j.en, j.esp, j.inv = min(j.enMax, j.en + 20), min(100, j.esp + 15), 0.4
					if de.atordoa then
						de.atordoa = 1.6
					end
					return "aparou"
				end
				d *= 0.2
			end
		end
		if j.dura > 0 then
			d *= 0.4
		end
		if j.bolha > 0 then
			local a = min(j.bolha, d)
			j.bolha -= a
			d -= a
			if j.bolha <= 0 then
				so(j, "A bolha estourou", "#c4ecff")
			end
		end
		d = floor(d * (1 - min(0.75, D.bonus(j.S, "def"))) + 0.5)
		j.inv = 0.65
		if d > 0 then
			j.hp = max(0, j.hp - d)
			numero(j.x, j.z, 2.2, "-" .. d, "#ff7a7a")
			ops.so(j, { "dor" })
			som("dano", j.x, j.z)
			ops.vida(j)
			if j.hp <= 0 then
				G.derrubar(j)
			end
		end
		return nil
	end
	function G.derrubar(j)
		if not j.vivo then
			return
		end
		j.vivo, j.hp = false, 0
		local p = floor(j.S.moedas * 0.15)
		j.S.moedas -= p
		j.S.quedas += 1
		part(j.x, j.z, { "#ffffff", D.ELEM[j.S.el].cor }, 26, 5)
		ops.mudou(j)
		ops.caiu(j, p, chefe.ativo and chefe.quem[j] ~= nil)
	end

	-- ---------- ferir inimigos ----------
	local function pegou(e, j)
		e.quem[j] = tempo
	end
	local function morreu(e)
		local cores = e.tipo == "gosma" and { "#4fb3f6", "#c9f1ff" } or e.tipo == "goblin" and { "#f0793a", "#6a3b2a" } or { "#efe9d6", "#5fa83e" }
		part(e.x, e.z, cores, 20, 5, 0.6)
		som("morre", e.x, e.z)
		-- todo mundo que ajudou ganha o prêmio inteiro
		for j, t in e.quem do
			if J[j.id] == j and tempo - t < 20 then
				j.S.moedas += e.moedas
				numero(e.x, e.z, 1.4, `+{e.moedas}`, "#ffc83a", 16)
				if e.elite or math.random() < 0.12 then
					curar(j, j.max * 0.15)
				end
				if e.guarda then
					e.guarda.quem[j] = tempo
				end
				ganharXp(j, e.xp)
			end
		end
		if e.ninho then
			e.ninho.e = nil
			local n = 0
			for _ in J do
				n += 1
			end
			e.ninho.cd = max(9, 26 / (1 + 0.35 * (n - 1)))
		end
		e.fim = true
		local i = table.find(inimigos, e)
		if i then
			table.remove(inimigos, i)
		end
	end
	local function quebraSelo(s)
		s.off, s.volta = true, 25
		part(s.x, s.z, { "#c06af0", "#ffffff", "#e2b8ff" }, 40, 7, 1.3)
		anel(s.x, s.z, 3, "#d59aff", 0.6, 1)
		som("quebra", s.x, s.z)
		for j, t in s.quem do
			if J[j.id] == j and tempo - t < 60 and dist(j, s) < 18 then
				if not table.find(j.S.selos, s.id) then
					table.insert(j.S.selos, s.id)
					local n = #j.S.selos
					ops.so(j, { "aviso", n == 3 and "Os três selos caíram! O caminho da Árvore está aberto" or `{s.nome} quebrado! {n} de 3` })
					ganharXp(j, 25)
				end
				ops.mudou(j)
			end
		end
		s.quem = {}
	end
	-- o: el, kb, atordoa, molha, queima, poder, dot
	local function ferir(j, e, d, o)
		if e.hp <= 0 or e.fim or not J[j.id] then
			return
		end
		o = o or {}
		if e.selo then
			if protegido(e) then
				if tempo - (e.av or -9) > 1 then
					e.av = tempo
					numero(e.x, e.z, 2.8, "Protegido pelos guardas", "#e2b8ff", 15)
				end
				return
			end
			pegou(e, j)
			e.hp -= d / j.dVida
			part(e.x, e.z, { "#c06af0", "#ffffff" }, 6, 4, 1.3)
			som("bloqueio", e.x, e.z)
			if e.hp <= 0 then
				quebraSelo(e)
			end
			return
		end
		if e == chefe and not chefe.ativo then
			return
		end
		local cor, tx = "#ffffff", ""
		local fraco = e == chefe and D.FASES[chefe.fase].fraco or D.TIPOS[e.tipo].fraco
		local E = o.el and D.ELEM[o.el]
		local fam = E and E.f
		if fam and fam == fraco then
			d *= 1.5
			cor, tx = E.cor, "Fraqueza! "
		elseif fam and e ~= chefe and fam == D.TIPOS[e.tipo].el then
			d *= 0.85
		end
		if fam == "raio" and (e.molha > 0 or (e ~= chefe and M.piso(e.x, e.z) == "p")) then
			d *= 1.4
			cor, tx = "#fff27a", "Condutor! "
		end
		if math.random() < D.critico(j.S) then
			d *= 1.8
			tx = "Crítico! "
		end
		d = max(1, d * rnd(0.9, 1.1))
		pegou(e, j)
		-- o golpe tira menos da vida guardada quanto mais forte é o herói: cada um enfrenta o monstro na sua medida
		e.hp -= d / (j.dVida * (e == chefe and D.CORPO[j.S.cls][1] * (1 - 0.08 * min(4, j.cansaco)) or 1))
		numero(e.x + rnd(-0.4, 0.4), e.z + (e == chefe and 2 or 0), e == chefe and 3.4 or 1.9, tx .. floor(d + 0.5), cor, tx ~= "" and 20 or 17)
		if not o.dot then
			part(e.x, e.z + (e == chefe and 2 or 0), { "#ffffff", E and E.cor or "#ffffff" }, 5)
			ops.junta({ "flash", e.id or 0 }, e.x, e.z)
			som("acerto", e.x, e.z)
			j.esp = min(100, j.esp + 4)
		end
		if o.queima then
			e.queima, e.qel, e.qj = 3.2, o.el, j
		end
		if o.molha then
			e.molha, e.queima = o.molha, 0
		end
		if e == chefe then
			if e.hp <= 0 then
				G.chefeMorre()
			end
			return
		end
		if o.atordoa then
			e.atordoa = max(e.atordoa, o.atordoa)
		end
		if o.kb then
			local k = max(dist(j, e), 0.01)
			e.vx, e.vz = (e.x - j.x) / k * o.kb, (e.z - j.z) / k * o.kb
			if e.est ~= "bote" then
				e.est, e.t = "persegue", 0.25
			end
		end
		if e.est == "calmo" then
			e.est = "persegue"
		end
		e.alvo = e.alvo or j
		if e.hp <= 0 then
			morreu(e)
		end
	end
	G.ferir = ferir
	-- tudo que estiver no círculo. arco: só o que está à frente
	local function area(j, x, z, r, d, o)
		for _, e in alvos() do
			local k = math.sqrt((e.x - x) ^ 2 + (e.z - z) ^ 2)
			if k <= r + e.r and not (o.arco and k > 0.9 and e ~= chefe and ((e.x - x) * j.fx + (e.z - z) * j.fz) / k < o.arco) then
				ferir(j, e, d, o)
			end
		end
	end

	-- ---------- tiros ----------
	local function tiro(x, z, dx, dz, v, o)
		prox += 1
		o.id, o.x, o.z, o.dx, o.dz, o.v = prox, x, z, dx, dz, v
		o.ja = {}
		table.insert(tiros, o)
		ops.junta({ "tiro", prox, x, z, dx, dz, v, o.vida, o.cor, o.cor2 or o.cor, o.tam or 0.32, o.flecha and 1 or 0 }, x, z)
		return o
	end
	local function atualizarTiros(dt)
		for i = #tiros, 1, -1 do
			local t = tiros[i]
			if not t then -- a queda da Árvore limpa os tiros no meio do laço
				continue
			end
			t.vida -= dt
			t.x += t.dx * t.v * dt
			t.z += t.dz * t.v * dt
			local fim = t.vida <= 0 or M.em(t.x, t.z) == 1
			if t.j then
				for _, e in alvos() do
					if e.hp > 0 and not t.ja[e] and dist(t, e) < (protegido(e) and 0.6 or t.r + e.r) then
						ferir(t.j, e, t.dano, { el = t.el, kb = 4, queima = t.explode ~= nil, molha = t.molha, atordoa = t.atordoa })
						t.ja[e] = true
						if (t.fura or 0) > 0 and not e.selo and e ~= chefe then
							t.fura -= 1
						else
							fim = true
						end
						break
					end
				end
			elseif not t.enfeite then
				for _, j in J do
					if j.vivo and dist(t, j) < t.r + 0.35 then
						if ferirP(j, t.dano * j.dGolpe, { x = j.x - t.dx, z = j.z - t.dz }) == "aparou" then
							-- devolve o tiro com o escudo
							tiro(t.x, t.z, -t.dx, -t.dz, t.v * 1.4, { j = j, dano = D.ataque(j.S) * 1.5, cor = "#ffe27a", el = j.S.el, r = 0.4, vida = 1 })
						end
						fim = true
						break
					end
				end
			end
			if fim then
				if t.explode then
					som("quebra", t.x, t.z)
					anel(t.x, t.z, t.explode, "#ff8a3a", 0.35, 1)
					part(t.x, t.z, { "#ff6a2b", "#ffd08a", "#fff3a0" }, t.leve and 8 or 26, 7)
					area(t.j, t.x, t.z, t.explode, t.dEx, { el = "fogo", kb = 7, queima = true })
				end
				ops.junta({ "fimtiro", t.id, t.x, t.z }, t.x, t.z)
				local k = table.find(tiros, t)
				if k then
					table.remove(tiros, k)
				end
			end
		end
	end

	-- ---------- golpes do herói ----------
	local function golpear(j)
		local S, g = j.S, D.GOLPES[j.S.cls]
		mirar(j, g.al[1] + 0.4, -0.2)
		j.combo = j.tCombo > 0 and j.combo % #g.t + 1 or 1
		local i = j.combo
		local ultimo, fogo = i == #g.t, j.chamas > 0
		j.atq = g.t[i] / D.ritmo(S)
		j.tCombo = 0.45 + g.t[i]
		local al, roda = g.al[i] + (fogo and 0.7 or 0) + D.bonus(S, "alc"), ultimo and g.volta
		local cor = fogo and "#ff8a3a" or ultimo and D.ELEM[S.el].claro or "#ffffff"
		ops.junta({ "golpe", j.id, j.x, j.z, j.fx, j.fz, al, cor, roda and 1 or 0 }, j.x, j.z)
		area(j, j.x, j.z, al, D.ataque(S) * g.m[i] * (fogo and 1.3 or 1), { arco = if roda then nil else -0.1, el = S.el, kb = g.kb[i], queima = fogo })
	end
	local function flechar(j)
		local S, E = j.S, D.ELEM[j.S.el]
		mirar(j, 10, 0.55)
		j.combo = (j.combo + 1) % 4
		j.atq = 0.36 / D.ritmo(S)
		local a, l = math.atan2(j.fx, j.fz), j.combo == 0 and { -0.16, 0, 0.16 } or { 0 }
		ops.junta({ "golpe", j.id, j.x, j.z, j.fx, j.fz, 0, E.cor, 2 }, j.x, j.z)
		for _, d in l do
			tiro(j.x + j.fx * 0.5, j.z + j.fz * 0.5, sin(a + d), cos(a + d), 16, { j = j, dano = D.ataque(S) * (#l > 1 and 0.62 or 1), cor = E.cor, cor2 = "#fff6e0", el = S.el, r = 0.4, vida = 0.65, flecha = true, fura = D.bonus(S, "fura") })
		end
		som("flecha", j.x, j.z)
	end
	local function magia(j)
		local S, E = j.S, D.ELEM[j.S.el]
		mirar(j, 8, 0.55)
		j.atq = 0.34 / D.ritmo(S)
		ops.junta({ "golpe", j.id, j.x, j.z, j.fx, j.fz, 0, E.cor, 2 }, j.x, j.z)
		tiro(j.x + j.fx * 0.5, j.z + j.fz * 0.5, j.fx, j.fz, 11.5, { j = j, dano = D.ataque(S), cor = E.cor, cor2 = E.claro, el = S.el, r = 0.45, vida = 0.75, fura = D.bonus(S, "fura") })
		som("magia", j.x, j.z)
	end
	-- lugar livre logo atrás do inimigo
	local function costas(j, m)
		local d = max(dist(j, m), 0.01)
		local fx, fz, k = (m.x - j.x) / d, (m.z - j.z) / d, d + m.r + 0.75
		if math.abs(ateOnde(j, fx, fz, k, false) - k) < 0.01 then
			return fx, fz, k
		end
		return nil
	end
	local DEFESA = {
		cavaleiro = function(j)
			if j.bloq <= 0 then
				j.bloq = 0.001
				anel(j.x, j.z, 0.9, "#ffffff", 0.2)
			end
		end,
		mago = function(j)
			deslocar(j, j.fx, j.fz, ateOnde(j, j.fx, j.fz, 4.6, true), { D.ELEM[j.S.el].cor, "#ffffff" })
			j.inv = max(j.inv, 0.4)
			som("some", j.x, j.z)
		end,
		arqueira = function(j)
			deslocar(j, j.fx, j.fz, ateOnde(j, j.fx, j.fz, 4, true), { "#d8c8a8", "#ffffff" }, 0.22)
			j.inv = max(j.inv, 0.45)
			som("golpe", j.x, j.z)
		end,
		ladino = function(j)
			local m = mirar(j, 5.2, -1.1)
			local fx, fz, k
			if m then
				fx, fz, k = costas(j, m)
			end
			local c = { "#4a3f6e", "#1d1626", D.ELEM[j.S.el].cor }
			if fx then
				deslocar(j, fx, fz, k, c)
				j.fx, j.fz = -fx, -fz
			else
				deslocar(j, j.fx, j.fz, ateOnde(j, j.fx, j.fz, 3.6, false), c)
			end
			j.inv = max(j.inv, 0.4)
			som("some", j.x, j.z)
		end,
		barbaro = function(j)
			j.dura = 1.3
			anel(j.x, j.z, 2.4, D.ELEM[j.S.el].claro, 0.35)
			part(j.x, j.z, { D.ELEM[j.S.el].cor, "#ffffff" }, 16, 6)
			area(j, j.x, j.z, 2.4, D.ataque(j.S) * 0.5, { el = j.S.el, kb = 9, atordoa = 0.5 })
			som("grito", j.x, j.z)
		end,
	}

	-- raio, água e fogo: um poder para cada classe
	local PODER = {}
	function PODER.cavaleiroraio(j, d)
		mirar(j, 6, 0.4)
		local fx, fz = j.fx, j.fz
		local k = ateOnde(j, fx, fz, 4.5, false)
		local ax, az = j.x, j.z
		j.inv = max(j.inv, 0.5)
		for _, e in alvos() do
			local x, z = e.x - ax, e.z - az
			local t = x * fx + z * fz
			if t > -0.6 and t < k + 1.1 and math.abs(x * fz - z * fx) < 1.1 + e.r then
				ferir(j, e, d * 2.1, { el = "raio", kb = 5, atordoa = 0.8 })
			end
		end
		deslocar(j, fx, fz, k, { "#ffd83d", "#ffffff" }, 0.2)
		ops.junta({ "raio", ax, az, j.x, j.z }, ax, az)
	end
	function PODER.cavaleiroagua(j, d, E, p)
		j.bolha, j.tBolha = floor(30 * p + j.S.nivel * 4), 8
		anel(j.x, j.z, 2.8, E.cor, 0.5)
		part(j.x, j.z, { E.cor, E.claro }, 24, 5)
		area(j, j.x, j.z, 3, d * 0.9, { el = "agua", kb = 9, molha = 6 })
	end
	function PODER.cavaleirofogo(j, d, E)
		j.chamas = 7
		anel(j.x, j.z, 2.5, E.cor, 0.5)
		part(j.x, j.z, { E.cor, E.claro }, 24, 5)
		area(j, j.x, j.z, 2.6, d * 0.8, { el = "fogo", kb = 5, queima = true })
	end
	-- salta de alvo em alvo
	local function corrente(j, alc, cone, n, forca)
		local al, de, v, ult = mirar(j, alc, cone), { x = j.x, z = j.z }, {}, nil
		if not al then
			ops.junta({ "raio", j.x, j.z, j.x + j.fx * 5, j.z + j.fz * 5 }, j.x, j.z)
		end
		for i = 0, n - 1 do
			if not al then
				break
			end
			ops.junta({ "raio", de.x, de.z, al.x, al.z }, al.x, al.z)
			local p = { x = al.x, z = al.z, r = al.r }
			ferir(j, al, forca(i), { el = "raio", kb = 2, atordoa = 0.5 })
			v[al] = true
			ult, de = p, p
			local melhor, md = nil, 5
			for _, e in alvos() do
				local k = dist(e, p)
				if e.hp > 0 and not v[e] and k < md and not protegido(e) then
					melhor, md = e, k
				end
			end
			al = melhor
		end
		return ult
	end
	function PODER.magoraio(j, d)
		corrente(j, 8, -0.3, 5, function(i) return d * (2 - i * 0.2) end)
	end
	function PODER.magoagua(j, _, E)
		j.chuva, j.cx, j.cz, j.tChuva = 6, j.x, j.z, 0
		anel(j.x, j.z, 4, E.cor, 6, 3)
	end
	function PODER.magofogo(j, d)
		mirar(j, 8, 0.4)
		tiro(j.x + j.fx * 0.6, j.z + j.fz * 0.6, j.fx, j.fz, 9, { j = j, dano = d * 1.3, cor = "#ff6a2b", cor2 = "#ffd08a", el = "fogo", r = 0.55, vida = 0.9, tam = 0.55, explode = 2.6, dEx = d * 1.7 })
	end
	function PODER.arqueiraraio(j, d)
		mirar(j, 10, 0.4)
		local C = 0
		while C < 10 and M.em(j.x + j.fx * (C + 0.3), j.z + j.fz * (C + 0.3)) ~= 1 do
			C += 0.3
		end
		ops.junta({ "raio", j.x, j.z, j.x + j.fx * C, j.z + j.fz * C }, j.x, j.z)
		for _, e in alvos() do
			local x, z = e.x - j.x, e.z - j.z
			local t = x * j.fx + z * j.fz
			if t > -0.3 and t < C + 0.8 and math.abs(x * j.fz - z * j.fx) < 0.75 + e.r then
				ferir(j, e, d * 2.4, { el = "raio", kb = 3, atordoa = 0.5 })
			end
		end
	end
	function PODER.arqueiraagua(j, d, E)
		local m = mirar(j, 9, 0.4)
		local x, z = m and m.x or j.x + j.fx * 3.6, m and m.z or j.z + j.fz * 3.6
		tiro(j.x + j.fx * 0.5, j.z + j.fz * 0.5, j.fx, j.fz, 18, { enfeite = true, cor = E.cor, cor2 = "#ffffff", r = 0, vida = max(0.05, dist(j, { x = x, z = z }) / 18), flecha = true })
		depois(0.22, function()
			anel(x, z, 2.8, E.cor, 0.5, 1)
			part(x, z, { E.cor, E.claro }, 26, 6)
			area(j, x, z, 2.8, d * 1.7, { el = "agua", kb = 7, molha = 6 })
		end)
	end
	function PODER.arqueirafogo(j, d)
		mirar(j, 8, 0.4)
		local a = math.atan2(j.fx, j.fz)
		for i = -2, 2 do
			tiro(j.x + j.fx * 0.5, j.z + j.fz * 0.5, sin(a + i * 0.17), cos(a + i * 0.17), 12, { j = j, dano = d * 0.3, cor = "#ff6a2b", cor2 = "#ffd08a", el = "fogo", r = 0.4, vida = 0.6, flecha = true, explode = 1.3, leve = true, dEx = d * 0.42 })
		end
	end
	function PODER.ladinoraio(j, d, E)
		j.inv = max(j.inv, 0.5)
		local ult = corrente(j, 7, -0.3, 4, function() return d * 0.95 end)
		if ult and dist(j, ult) < 9 then
			local fx, fz, k = costas(j, ult)
			if fx then
				deslocar(j, fx, fz, k, { E.cor, "#ffffff" })
				j.fx, j.fz = -fx, -fz
			end
		end
	end
	function PODER.ladinoagua(j, d, E)
		local a = math.atan2(j.fx, j.fz)
		for i = 0, 7 do
			tiro(j.x, j.z, sin(a + i * PI / 4), cos(a + i * PI / 4), 11, { j = j, dano = d * 0.8, cor = E.cor, cor2 = "#ffffff", el = "agua", r = 0.4, vida = 0.45, flecha = true, molha = 6 })
		end
		anel(j.x, j.z, 2.6, E.cor, 0.4)
		area(j, j.x, j.z, 2.6, d * 0.9, { el = "agua", kb = 5, molha = 6 })
	end
	function PODER.ladinofogo(j, d)
		local x, z = j.x, j.z
		anel(x, z, 2.9, "#ff8a3a", 0.5, 1)
		j.inv = max(j.inv, 0.3)
		deslocar(j, -j.fx, -j.fz, ateOnde(j, -j.fx, -j.fz, 2.8, false), { "#7a3b2a", "#ffffff" }, 0.18)
		depois(0.5, function()
			som("quebra", x, z)
			anel(x, z, 2.9, "#ff8a3a", 0.35, 1)
			part(x, z, { "#ff6a2b", "#ffd08a", "#fff3a0", "#7a3b2a" }, 32, 7)
			area(j, x, z, 2.9, d * 3, { el = "fogo", kb = 7, queima = true })
		end)
	end
	function PODER.barbaroraio(j, d, E)
		mirar(j, 8, 0.4)
		tiro(j.x + j.fx * 0.6, j.z + j.fz * 0.6, j.fx, j.fz, 9.5, { j = j, dano = d * 2.3, cor = E.cor, cor2 = "#ffffff", el = "raio", r = 0.8, vida = 0.75, tam = 0.6, fura = 9, atordoa = 0.7 })
	end
	function PODER.barbaroagua(j, d, E)
		anel(j.x, j.z, 3.4, E.cor, 0.5)
		part(j.x, j.z, { E.cor, E.claro }, 30, 7, 0.3)
		area(j, j.x, j.z, 3.4, d * 1.3, { el = "agua", kb = 10, molha = 6 })
	end
	function PODER.barbarofogo(j, d)
		mirar(j, 5, 0.2)
		local x, z, fx, fz = j.x, j.z, j.fx, j.fz
		for i = 0, 2 do
			depois(0.06 + i * 0.15, function()
				local a, b = x + fx * (1.3 + i * 1.6), z + fz * (1.3 + i * 1.6)
				som("fogo", a, b)
				anel(a, b, 1.6, "#ff8a3a", 0.35, 1)
				part(a, b, { "#ff6a2b", "#ffd08a", "#fff3a0" }, 18, 5, 0.4)
				area(j, a, b, 1.6, d * 1.1, { el = "fogo", kb = 5, queima = true })
			end)
		end
	end
	local function estacas(x, z, r, cores, n)
		for i = 1, n do
			local a, d = i / n * 2 * PI + rnd(0, 0.4), r * rnd(0.35, 0.95)
			ops.junta({ "ponta", x + sin(a) * d, z + cos(a) * d, cores[i % #cores + 1], rnd(0.8, 1.7), rnd(0.2, 0.34), 0.7 }, x, z)
		end
	end
	-- os outros nove elementos têm um poder só. Quem luta de perto usa em volta de si
	local function poderElemento(j, d, E)
		local S, perto = j.S, D.CLASSES[j.S.cls].perto
		local el = S.el
		local m = mirar(j, perto and 4 or 9, 0.1)
		local x = perto and j.x + j.fx or m and m.x or j.x + j.fx * 4
		local z = perto and j.z + j.fz or m and m.z or j.z + j.fz * 4
		local fx, fz, px, pz = j.fx, j.fz, j.x, j.z
		if D.CURA_EL[el] then
			local cura = D.CURA_EL[el] * D.poder(S)
			curar(j, j.max * cura)
			if el == "luz" then
				for _, k in J do
					if k ~= j and k.vivo and dist(k, j) < 6 then
						curar(k, k.max * cura)
					end
				end
			end
		end
		if el == "vento" then
			for i = 0, 7 do
				depois(i * 0.13, function()
					local k = 0.8 + i * (perto and 0.5 or 0.95)
					local a, b = px + fx * k, pz + fz * k
					ops.junta({ "tornado", a, b, E.cor, E.claro }, a, b)
					area(j, a, b, 1.9, d * 0.5, { el = el, kb = 2.5, atordoa = 0.25 })
				end)
			end
		elseif el == "gelo" then
			estacas(x, z, 2.7, { "#dff6ff", E.cor, "#ffffff" }, 14)
			anel(x, z, 2.9, E.cor, 0.6, 1)
			area(j, x, z, 2.9, d * 1.9, { el = el, atordoa = 1.5, molha = 2 })
		elseif el == "terra" then
			j.dura = max(j.dura, 2)
			estacas(x, z, 2.6, { E.cor2, E.cor, "#8a6a48" }, 12)
			anel(j.x, j.z, 1.1, E.cor, 2, 3)
			area(j, x, z, 2.8, d * 1.8, { el = el, kb = 7, atordoa = 0.5 })
		elseif el == "veneno" then
			anel(x, z, 2.8, E.cor, 3.4, 3)
			for i = 0, 7 do
				depois(0.05 + i * 0.42, function()
					part(x + rnd(-1.6, 1.6), z + rnd(-1.6, 1.6), { E.cor, E.claro, E.cor2 }, 8, 1.5, 0.4)
					area(j, x, z, 2.8, d * 0.38, { el = el, queima = true })
				end)
			end
		elseif el == "cristal" then
			local a = math.atan2(fx, fz)
			for i = -2, 2 do
				tiro(px + fx * 0.4, pz + fz * 0.4, sin(a + i * 0.15), cos(a + i * 0.15), 15, { j = j, dano = d * 0.45, cor = E.cor, cor2 = "#ffffff", el = el, r = 0.5, vida = 0.62, flecha = true, fura = 6 })
			end
			estacas(px, pz, 1.7, { E.cor, E.claro, E.cor2 }, 8)
			area(j, px, pz, 2.4, d * 0.7, { el = el, kb = 4 })
		elseif el == "magma" then
			for i = 0, 3 do
				depois(i * 0.17, function()
					local a, b = i > 0 and x + sin(i * 2.1) * 1.3 or x, i > 0 and z + cos(i * 2.1) * 1.3 or z
					som("quebra", a, b)
					anel(a, b, 2, E.cor, 0.4, 1)
					ops.junta({ "ponta", a, b, "#4a1c20", 1.1, 0.7, 0.6 }, a, b)
					part(a, b, { E.cor, E.claro, "#fff3a0" }, 18, 7)
					area(j, a, b, 2, d * 0.62, { el = el, kb = 3, queima = true })
				end)
			end
		elseif el == "luz" then
			anel(j.x, j.z, 2.2, E.cor, 0.6)
			for i = 0, 2 do
				depois(0.08 + i * 0.2, function()
					som("cura", x, z)
					ops.junta({ "feixe", x, z, 1.7, "#fff6c0" }, x, z)
					anel(x, z, 2.5, E.cor, 0.3, 1)
					area(j, x, z, 2.5, d * 0.95, { el = el, atordoa = 0.5 })
				end)
			end
		elseif el == "lua" then
			anel(x, z, 3, E.cor2, 0.9, 1)
			for i = 0, 3 do
				depois(i * 0.16, function()
					part(x, z, { E.cor, "#ffffff", E.cor2 }, 8, 2)
					for _, e in inimigos do
						local k = dist(e, { x = x, z = z })
						if k < 4.5 and k > 0.5 then
							e.vx, e.vz = (x - e.x) / k * 6, (z - e.z) / k * 6
						end
					end
					area(j, x, z, 3.2, d * 0.18, { el = el, atordoa = 0.4 })
				end)
			end
			depois(0.7, function()
				som("quebra", x, z)
				anel(x, z, 3.2, "#ffffff", 0.35, 1)
				part(x, z, { E.cor, "#ffffff", E.cor2 }, 32, 8)
				area(j, x, z, 3.2, d * 2.3, { el = el, kb = 5 })
			end)
		elseif el == "dragao" then
			local C = perto and 4.2 or 6
			j.atq = 0.5
			for i = 0, 8 do
				depois(i * 0.07, function()
					ops.junta({ "sopro", j.x, j.z, j.fx, j.fz, C }, j.x, j.z)
					area(j, j.x, j.z, C, d * 0.35, { arco = 0.7, el = el, kb = 1.5, queima = true })
				end)
			end
		end
	end
	local ESPECIAL = {}
	function ESPECIAL.cavaleiro(j, E)
		for i = 0, 4 do
			depois(i * 0.16, function()
				if j.vivo then
					ops.junta({ "golpe", j.id, j.x, j.z, j.fx, j.fz, 2.7, E.cor, 1 }, j.x, j.z)
					area(j, j.x, j.z, 2.7, D.ataque(j.S) * 0.85, { el = j.S.el, kb = 5, queima = E.f == "fogo" })
				end
			end)
		end
	end
	function ESPECIAL.mago(j, E)
		for _, q in { { 2, 0.12 }, { 3.6, 0.28 }, { 5.4, 0.46 } } do
			anel(j.x, j.z, q[1], E.cor, q[2])
			depois(q[2], function()
				part(j.x, j.z, { E.cor, E.claro, "#ffffff" }, 18, 9)
				area(j, j.x, j.z, q[1], D.ataque(j.S) * 1.5 * D.poder(j.S), { el = j.S.el, kb = 9, atordoa = 0.7 })
			end)
		end
	end
	function ESPECIAL.arqueira(j, E)
		local m = mirar(j, 10, -0.2)
		local x, z = m and m.x or j.x + j.fx * 4, m and m.z or j.z + j.fz * 4
		anel(x, z, 3.2, E.cor, 1.4, 3)
		for i = 0, 7 do
			depois(0.1 + i * 0.15, function()
				som("flecha", x, z)
				ops.junta({ "chuva", x, z, 2.8, "#fff6e0", 6 }, x, z)
				area(j, x, z, 3.2, D.ataque(j.S) * 0.6 * D.poder(j.S), { el = j.S.el, kb = 1.5, atordoa = 0.3 })
			end)
		end
	end
	function ESPECIAL.ladino(j, E)
		for i = 0, 9 do
			depois(i * 0.08, function()
				local m, md = nil, 5
				for _, e in alvos() do
					local k = dist(e, j) - e.r
					if e.hp > 0 and k < md and not protegido(e) then
						m, md = e, k
					end
				end
				local c = m or j
				ops.junta({ "corte", c.x, c.z, i % 2 == 0 and E.cor or "#ffffff" }, c.x, c.z)
				if m then
					ferir(j, m, D.ataque(j.S) * 0.52 * D.poder(j.S), { el = j.S.el, kb = 1, atordoa = 0.4, queima = E.f == "fogo" and i == 9 })
				end
			end)
		end
	end
	function ESPECIAL.barbaro(j, E)
		local x, z = j.x, j.z
		for _, q in { { 2.6, 0.1 }, { 4.4, 0.3 }, { 6.2, 0.5 } } do
			anel(x, z, q[1], E.cor, q[2])
			depois(q[2], function()
				som("quebra", x, z)
				part(x, z, { "#8a7a68", E.cor, "#ffffff" }, 20, 9, 0.3)
				area(j, x, z, q[1], D.ataque(j.S) * 1.3 * D.poder(j.S), { el = j.S.el, kb = 6, atordoa = 1 })
			end)
		end
	end

	-- ---------- comandos que chegam do jogador ----------
	local A = {}
	function A.atq(j)
		if j.atq > 0 then
			return
		end
		j.bloq = 0
		if D.CLASSES[j.S.cls].perto then
			golpear(j)
		elseif j.S.cls == "arqueira" then
			flechar(j)
		else
			magia(j)
		end
	end
	function A.def(j)
		if j.cdDef > 0 or j.bloq > 0 then
			return
		end
		if j.S.cls ~= "cavaleiro" then
			j.cdDef = D.ESPERA_DEF[j.S.cls]
		end
		DEFESA[j.S.cls](j)
	end
	function A.vira() end -- só muda para onde o escudo aponta
	function A.solta(j)
		if j.bloq > 0 then
			j.bloq, j.cdDef = 0, 0.25
		end
	end
	function A.pod(j)
		if j.cdPoder > 0 then
			return
		end
		if j.en < D.CUSTO_PODER then
			return so(j, "Sem energia", "#a9c4ff")
		end
		local S, p = j.S, D.poder(j.S)
		local E, d = D.ELEM[S.el], D.ataque(S) * p
		j.en -= D.CUSTO_PODER
		j.cdPoder, j.atq, j.bloq = 0.6, 0.3, 0
		som("poder", j.x, j.z)
		ops.junta({ "golpe", j.id, j.x, j.z, j.fx, j.fz, 0, E.cor, 2 }, j.x, j.z)
		if E.poder then
			return poderElemento(j, d, E)
		end
		if S.el == "agua" then
			curar(j, j.max * D.CURA[S.cls] * p * (M.piso(j.x, j.z) == "p" and 1.4 or 1))
		end
		PODER[S.cls .. S.el](j, d, E, p)
	end
	function A.esp(j)
		if j.S.nivel < D.NIVEL_ESPECIAL then
			return so(j, `Libera no nível {D.NIVEL_ESPECIAL}`)
		end
		if j.esp < 100 then
			return so(j, "Acerte inimigos para carregar")
		end
		j.esp = 0
		j.inv = max(j.inv, 0.9)
		som("especial", j.x, j.z)
		ops.so(j, { "treme", 0.35 })
		ESPECIAL[j.S.cls](j, D.ELEM[j.S.el])
	end
	function A.poc(j)
		if j.S.pocoes < 1 then
			return so(j, "Sem poções", "#ffb0b8")
		end
		if j.hp >= j.max then
			return so(j, "Vida cheia", "#7dff9a")
		end
		j.S.pocoes -= 1
		curar(j, j.max * 0.45)
		part(j.x, j.z, { "#ff8a9a", "#ffffff" }, 12, 4)
		som("cura", j.x, j.z)
		ops.mudou(j)
	end
	function A.azul(j)
		if j.S.azuis < 1 then
			return so(j, "Sem poções azuis", "#a9c4ff")
		end
		if j.en >= j.enMax then
			return so(j, "Energia cheia", "#a9c4ff")
		end
		j.S.azuis -= 1
		j.en = min(j.enMax, j.en + 60)
		part(j.x, j.z, { "#8fc4ff", "#ffffff" }, 12, 4)
		som("cura", j.x, j.z)
		ops.mudou(j)
	end
	function G.acao(j, qual, dx, dz)
		if not j.vivo or not A[qual] then
			return
		end
		if type(dx) == "number" and type(dz) == "number" and dx == dx and dz == dz then
			local k = math.sqrt(dx * dx + dz * dz)
			if k > 0.01 and k < 1e6 then
				j.fx, j.fz = dx / k, dz / k
			end
		end
		A[qual](j)
	end

	-- ---------- jogadores ----------
	function G.recalcular(j)
		j.max, j.enMax = D.vidaMax(j.S), D.energiaMax(j.S)
		j.dVida, j.dGolpe = D.desafio(j.S)
		j.hp = min(j.hp, j.max)
		ops.vida(j)
	end
	function G.entrar(id, S, extra)
		local j = extra or {}
		j.id, j.S = id, S
		j.x, j.z, j.fx, j.fz = M.VILA[1], M.VILA[2], 0, -1
		j.hp, j.max, j.en, j.enMax, j.esp, j.vivo = 1, 1, 100, 100, 0, true
		j.inv, j.atq, j.cdDef, j.cdPoder, j.bloq, j.combo, j.tCombo = 1.5, 0, 0, 0, 0, 0, 0
		j.dura, j.bolha, j.tBolha, j.chamas, j.chuva, j.tChuva, j.cansaco = 0, 0, 0, 0, 0, 0, 0
		J[id] = j
		G.recalcular(j)
		j.hp, j.en = j.max, j.enMax
		ops.vida(j)
		return j
	end
	function G.levantar(j, x, z)
		j.vivo, j.hp, j.en, j.inv = true, j.max, j.enMax, 2
		j.x, j.z, j.fx, j.fz = x, z, 0, -1
		j.atq, j.bloq, j.dura, j.bolha, j.chamas, j.chuva = 0, 0, 0, 0, 0, 0
		ops.vida(j)
	end
	function G.sair(id)
		local j = J[id]
		J[id] = nil
		if j then
			chefe.quem[j] = nil
			for _, e in inimigos do
				e.quem[j] = nil
				if e.alvo == j then
					e.alvo = nil
				end
			end
			for _, s in selos do
				s.quem[j] = nil
			end
		end
	end
	local function atualizarJogador(j, dt)
		for _, k in { "inv", "atq", "cdDef", "cdPoder", "tCombo", "dura", "tBolha", "chamas" } do
			j[k] = max(0, j[k] - dt)
		end
		if j.tBolha <= 0 then
			j.bolha = 0
		end
		if not j.vivo then
			return
		end
		if j.bloq > 0 then
			j.bloq += dt
		end
		j.en = min(j.enMax, j.en + D.regen(j.S) * dt * (j.bloq > 0 and 0.4 or 1))
		local c = D.bonus(j.S, "cura")
		if c > 0 and j.hp < j.max then
			j.hp = min(j.max, j.hp + c * dt)
			j.tVida = (j.tVida or 0) + dt
			if j.tVida > 0.5 then
				j.tVida = 0
				ops.vida(j)
			end
		end
		if j.chuva > 0 then
			j.chuva -= dt
			j.tChuva -= dt
			if j.tChuva <= 0 then
				j.tChuva = 0.7
				ops.junta({ "chuva", j.cx, j.cz, 3.6, "#8fd3ff", 14 }, j.cx, j.cz)
				local p = D.poder(j.S)
				if dist(j, { x = j.cx, z = j.cz }) < 4.2 then
					curar(j, j.max * 0.045 * p)
				end
				area(j, j.cx, j.cz, 4, D.ataque(j.S) * 0.5 * p, { el = "agua", molha = 2 })
				for _, e in inimigos do
					if dist(e, { x = j.cx, z = j.cz }) < 4.4 then
						e.lento = 1
					end
				end
			end
		end
	end

	-- ---------- inimigos ----------
	local function maisPerto(e, alc)
		local m, md = nil, alc
		for _, j in J do
			if j.vivo then
				local d = dist(e, j)
				if d < md then
					m, md = j, d
				end
			end
		end
		return m, md
	end
	local function nascer(tipo, x, z, o)
		local T = D.TIPOS[tipo]
		prox += 1
		local e = {
			id = prox, tipo = tipo, x = x, z = z, cx = x, cz = z, hp = T.hp * D.MATA.hp, dano = T.dano * D.MATA.dano, xp = T.xp, moedas = T.moedas,
			est = "calmo", t = rnd(0, 2), fx = 0, fz = 1, vx = 0, vz = 0, atordoa = 0, molha = 0, queima = 0, lento = 0, r = 0.45, fase = rnd(0, 6), quem = {}, px = 0, pz = 0,
		}
		for k, v in o or {} do
			e[k] = v
		end
		if e.ninho and math.random() < D.MATA.elite then
			e.elite, e.hp, e.dano, e.r, e.xp, e.moedas = true, e.hp * 2.4, e.dano * 1.3, 0.56, floor(e.xp * 2.5 + 0.5), e.moedas * 3
		end
		e.max = e.hp
		table.insert(inimigos, e)
		return e
	end
	G.nascer = nascer
	for _, n in M.NINHOS do
		table.insert(ninhos, { t = n[1], x = n[2], z = n[3], cd = 0 })
	end
	local function guardas(s)
		s.guardas = {}
		for _, q in s.def do
			table.insert(s.guardas, nascer(q[1], q[2], q[3], { guarda = s }))
		end
	end
	for _, s in M.SELOS do
		local q = { selo = true, id = s.id, nome = s.nome, x = s.x, z = s.z, def = s.guardas, r = 0.7, hp = 90, max = 90, off = false, quem = {}, guardas = {}, volta = 0 }
		table.insert(selos, q)
		guardas(q)
	end
	local function atualizarSelos(dt)
		for _, s in selos do
			if s.off then
				s.volta -= dt
				if s.volta <= 0 and not maisPerto(s, 2) then
					s.off, s.hp, s.quem = false, s.max, {}
					guardas(s)
				end
			elseif not protegido(s) then
				-- guardas vencidos e selo esquecido: tudo volta ao começo
				if maisPerto(s, 14) then
					s.volta = 20
				else
					s.volta -= dt
					if s.volta <= 0 then
						s.hp, s.quem, s.volta = s.max, {}, 20
						guardas(s)
					end
				end
			end
		end
	end
	local function atualizarInimigos(dt)
		for _, n in ninhos do
			if not n.e then
				n.cd -= dt
				if n.cd <= 0 and not maisPerto(n, 6) then
					n.e = nascer(n.t, n.x, n.z, { ninho = n })
				end
			end
		end
		for i = #inimigos, 1, -1 do
			local e = inimigos[i]
			if not e or e.fim then
				continue
			end
			if e.queima > 0 then
				e.queima -= dt
				e.tq = (e.tq or 0) - dt
				if e.tq <= 0 then
					e.tq = 0.55
					if e.qj and J[e.qj.id] == e.qj then
						ferir(e.qj, e, D.ataque(e.qj.S) * 0.28, { el = e.qel, dot = true })
						if e.fim then
							continue
						end
					end
				end
			end
			e.t -= dt
			e.atordoa -= dt
			e.molha -= dt
			e.lento -= dt
			-- segue quem já escolheu; troca se ele cair ou fugir
			local P = e.alvo
			if not P or not P.vivo or J[P.id] ~= P or dist(e, P) > 12 then
				P = maisPerto(e, 22)
				e.alvo = nil
			end
			if not P then
				if e.est ~= "calmo" then
					e.est, e.t = "calmo", 0
				end
				if e.lacaio and not chefe.ativo then
					e.fim = true
					table.remove(inimigos, i)
				end
				continue
			end
			local T = D.TIPOS[e.tipo]
			if math.abs(e.vx) + math.abs(e.vz) > 0.1 then
				mover(e, e.vx * dt, e.vz * dt)
				local k = math.exp(-dt * 8)
				e.vx *= k
				e.vz *= k
			end
			local d = dist(e, P)
			local nx, nz, casa = (P.x - e.x) / max(d, 0.01), (P.z - e.z) / max(d, 0.01), math.sqrt((e.cx - e.x) ^ 2 + (e.cz - e.z) ^ 2)
			local v, mx, mz = T.vel * (e.lento > 0 and 0.5 or 1), 0, 0
			if e.atordoa > 0 then
				if e.est ~= "persegue" then
					e.est, e.t = "persegue", 0.4
				end
			elseif e.est == "calmo" then
				if e.t <= 0 then
					e.t = rnd(1.2, 3)
					local a = rnd(0, 6.28)
					if casa > 2 then
						e.px, e.pz = (e.cx - e.x) / casa, (e.cz - e.z) / casa
					elseif math.random() < 0.6 then
						e.px, e.pz = sin(a), cos(a)
					else
						e.px, e.pz = 0, 0
					end
				end
				mx, mz = e.px * 0.35, e.pz * 0.35
				-- na vila ninguém persegue
				if d < 5.8 and P.z < 58 then
					e.est, e.t, e.alvo = "persegue", 0.3, P
					numero(e.x, e.z, 2.1, "!", "#ffe14a", 24)
				end
			elseif e.est == "persegue" then
				if (d > 11 or casa > 12) and not e.lacaio then
					e.est, e.t, e.alvo = "calmo", 0, nil
				elseif T.tiro then
					local q = d < 3 and -1 or d > 5.5 and 1 or 0
					local l = 0.4 * sin(tempo + e.fase)
					mx, mz = nx * q + nz * l, nz * q - nx * l
					if e.t <= 0 and d < 7.5 then
						e.est, e.t = "prepara", 0.55
					end
				else
					mx, mz = nx, nz
					if e.t <= 0 and d < (T.pula and 2.4 or 2.1) then
						e.est, e.t = "prepara", T.pula and 0.55 or 0.42
					end
				end
				for _, o in inimigos do
					if o ~= e then
						local k = dist(o, e)
						if k < 0.85 and k > 0 then
							mx += (e.x - o.x) / k * 0.7
							mz += (e.z - o.z) / k * 0.7
						end
					end
				end
			elseif e.est == "prepara" then
				e.fx, e.fz = nx, nz
				if e.t <= 0 then
					if T.tiro then
						tiro(e.x + nx * 0.5, e.z + nz * 0.5, nx, nz, T.tiro, { dano = e.dano, cor = "#a7ff5a", cor2 = "#efe9d6", r = 0.22, vida = 1.6, tam = 0.3 })
						e.est, e.t = "persegue", rnd(1.5, 2.4)
					else
						e.est, e.t, e.bx, e.bz, e.pegou = "bote", T.pula and 0.42 or 0.26, nx, nz, false
					end
				end
			elseif e.est == "bote" then
				v, mx, mz = T.pula and 6 or 9, e.bx, e.bz
				if not e.pegou then
					for _, j in J do
						if j.vivo and dist(e, j) < 0.95 then
							e.pegou = true
							ferirP(j, e.dano * j.dGolpe, e)
							break
						end
					end
				end
				if e.t <= 0 then
					e.est, e.t = "persegue", rnd(0.8, 1.5)
				end
			end
			local m = math.sqrt(mx * mx + mz * mz)
			if m > 0.05 then
				local k = m > 1 and v / m or v
				mover(e, mx * k * dt, mz * k * dt)
				if e.est ~= "prepara" then
					e.fx, e.fz = mx / m, mz / m
				end
			end
		end
	end

	-- ---------- a Árvore Ancestral ----------
	local function naArena(j)
		return j.z < 18.5 and j.z > 1 and j.x > 14 and j.x < 34
	end
	G.naArena = naArena
	local function lutando()
		local l = {}
		for _, j in J do
			if j.vivo and naArena(j) and #j.S.selos == 3 then
				table.insert(l, j)
			end
		end
		return l
	end
	local function limparLacaios()
		for i = #inimigos, 1, -1 do
			if inimigos[i].lacaio then
				inimigos[i].fim = true
				table.remove(inimigos, i)
			end
		end
	end
	local function raiz(x, z, r, espera, dano)
		anel(x, z, r, "#ff3b3b", espera, 2)
		depois(espera, function()
			if not chefe.ativo then
				return
			end
			ops.junta({ "ponta", x, z, "#5a3a28", 2.2, r * 0.6, 0.5 }, x, z)
			part(x, z, { "#8a5a38", "#6f6a7d" }, 8, 4, 0.3)
			som("quebra", x, z)
			for _, j in J do
				if j.vivo and dist(j, { x = x, z = z }) < r + 0.1 then
					ferirP(j, dano * j.dGolpe * D.CORPO[j.S.cls][2], { x = x, z = z })
				end
			end
		end)
	end
	local function avisar(l, texto)
		for _, j in l do
			ops.so(j, { "aviso", texto })
		end
	end
	local function atualizarChefe(dt)
		local c, l = chefe, lutando()
		c.espera -= dt
		if not c.ativo then
			for _, j in J do -- quem acabou de vencer precisa sair e voltar para lutar de novo
				if j.venceu and not naArena(j) then
					j.venceu = nil
				end
			end
			for _, j in l do
				if c.espera <= 0 and j.z < 15.2 and not j.venceu then
					c.ativo, c.max, c.hp, c.fase, c.t, c.n, c.vazio, c.quem, c.gente = true, D.MATA.chefe, D.MATA.chefe, 1, 2, 0, 0, {}, 1
					c.molha, c.queima = 0, 0
					som("quebra", c.x, c.z)
					avisar(l, "A Árvore Ancestral despertou")
					break
				end
			end
			return
		end
		-- quem chega depois também deixa a Árvore mais resistente
		if #l > c.gente then
			local novo = D.MATA.chefe * (1 + 0.7 * (#l - 1))
			c.hp += novo - c.max
			c.max, c.gente = novo, #l
		end
		for _, j in l do
			c.quem[j] = c.quem[j] or 0
		end
		if #l == 0 then
			c.vazio += dt
			if c.vazio > 4 then
				c.ativo, c.hp, c.espera = false, 0, 3
				limparLacaios()
			end
			return
		end
		c.vazio = 0
		c.molha -= dt
		c.t -= dt * (D.MATA.ritmo + (c.fase - 1) * 0.1)
		if c.queima > 0 then
			c.queima -= dt
			c.tq = (c.tq or 0) - dt
			if c.tq <= 0 then
				c.tq = 0.55
				if c.qj and J[c.qj.id] == c.qj then
					ferir(c.qj, c, D.ataque(c.qj.S) * 0.28, { el = c.qel, dot = true })
					if not c.ativo then
						return
					end
				end
			end
		end
		local f = c.hp > c.max * 0.66 and 1 or c.hp > c.max * 0.33 and 2 or 3
		if f > c.fase then
			c.fase, c.t = f, 2.2
			som("quebra", c.x, c.z)
			part(c.x, c.z, { D.FASES[f].cor, "#ffffff" }, 40, 8, 4)
			avisar(l, `{D.FASES[f].nome}: agora é fraca contra {string.gsub(string.lower(D.ELEM[D.FASES[f].fraco].nome), "Á", "á")}`)
			for _, j in l do
				curar(j, j.max * 0.15)
			end
		end
		if c.t > 0 then
			return
		end
		local dano, F, k = D.MATA.golpe, c.fase - 1, c.n % 4
		c.n += 1
		local perto = nil
		for _, j in l do
			if dist(j, c) < 3.8 then
				perto = j
			end
		end
		if perto and math.random() < 0.5 then
			anel(c.x, c.z, 4.3, "#ff3b3b", 1.05, 2)
			depois(1.05, function()
				if not c.ativo then
					return
				end
				som("quebra", c.x, c.z)
				anel(c.x, c.z, 4.6, "#ffd08a", 0.3, 1)
				part(c.x, c.z, { "#8a5a38", "#ffffff" }, 30, 9, 0.4)
				for _, j in J do
					if j.vivo and dist(j, c) < 4.4 then
						ops.so(j, { "treme", 0.4 })
						ferirP(j, dano * 1.2 * j.dGolpe * D.CORPO[j.S.cls][2], c)
					end
				end
			end)
			c.t = 2.5 - F * 0.25
		elseif k == 0 or k == 3 then
			local n = 3 + F
			for i = 0, n - 1 do
				depois(i * 0.48, function()
					if c.ativo then
						for _, j in lutando() do
							raiz(j.x + rnd(-0.4, 0.4), j.z + rnd(-0.4, 0.4), 1.05, 0.85, dano)
						end
					end
				end)
			end
			c.t = 2.6 + n * 0.3 - F * 0.3
		elseif k == 1 then
			local n = 9 + F * 3
			for q = 0, F do
				depois(q * 0.65, function()
					if not c.ativo then
						return
					end
					som("golpe", c.x, c.z)
					for i = 0, n - 1 do
						local a = -1.45 + 2.9 * (i + (q % 2) * 0.5) / (n - 1)
						tiro(c.x + sin(a) * 2.1, c.z + cos(a) * 2.1, sin(a), cos(a), 4.6, { dano = dano * 0.75, cor = ({ "#b06af0", "#ff7a3a", "#5ac8f5" })[F + 1], cor2 = "#ffffff", r = 0.2, vida = 3, tam = 0.28 })
					end
				end)
			end
			c.t = 2.9
		else
			local vivos = 0
			for _, e in inimigos do
				if e.lacaio then
					vivos += 1
				end
			end
			for i = 0, min(2, 4 - vivos) - 1 do
				local e = nascer(F > 0 and "goblin" or "gosma", 19 + i * 10, 13, { lacaio = true })
				e.est, e.hp = "persegue", e.hp * 0.7
				part(e.x, e.z, { "#b06af0" }, 12)
			end
			local alvo = l[math.random(#l)]
			for i = 0, 5 do
				raiz(alvo.x, 11 + i * 1.5, 0.9, 0.8 + i * 0.12, dano)
			end
			c.t = 3
		end
	end
	function G.chefeMorre()
		local c = chefe
		c.ativo, c.hp, c.espera = false, 0, 45
		limparLacaios()
		for i = #tiros, 1, -1 do
			if not tiros[i].j then
				ops.junta({ "fimtiro", tiros[i].id, tiros[i].x, tiros[i].z }, tiros[i].x, tiros[i].z)
				table.remove(tiros, i)
			end
		end
		som("quebra", c.x, c.z)
		for i = 0, 7 do
			depois(i * 0.18, function()
				part(c.x + rnd(-2, 2), c.z + 2, { "#ffffff", "#ffe27a", "#7dff9a", "#ff8fb0" }, 20, 8, rnd(1, 4))
			end)
		end
		for j, t in c.quem do
			if J[j.id] == j and t > 0 then
				local primeira = j.S.chefe == 0
				j.S.chefe += 1
				j.S.moedas += primeira and 60 or 30
				j.cansaco, j.venceu = 0, true
				ganharXp(j, primeira and 120 or 70)
				ops.mudou(j)
				ops.so(j, { "vitoria", primeira and 1 or 0, primeira and 60 or 30 })
			end
		end
		c.quem = {}
	end
	-- quem cai lutando contra a Árvore encontra ela um pouco mais cansada na próxima
	function G.cansar(j)
		j.cansaco = min(4, j.cansaco + 1)
	end

	function G.passo(dt)
		tempo += dt
		for i = #agenda, 1, -1 do
			local a = agenda[i]
			if a.t <= tempo then
				table.remove(agenda, i)
				a.f()
			end
		end
		for _, j in J do
			atualizarJogador(j, dt)
		end
		atualizarInimigos(dt)
		atualizarSelos(dt)
		atualizarChefe(dt)
		atualizarTiros(dt)
	end
	return G
end
return L
