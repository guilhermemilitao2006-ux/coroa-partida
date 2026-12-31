-- Constrói a vila e a floresta em blocos. Roda uma vez, na montagem do arquivo: o mapa já vai pronto dentro do lugar.
local roblox = require("@lune/roblox")
local Instance, Vector3, CFrame, Color3, Enum, UDim2 = roblox.Instance, roblox.Vector3, roblox.CFrame, roblox.Color3, roblox.Enum, roblox.UDim2
local sin, cos, rad = math.sin, math.cos, math.rad

return function(M, D, workspace)
	local T = M.T
	-- sorteio com semente: o mapa sai sempre igual
	local semente = 31
	local function r()
		semente = (semente * 1103515245 + 12345) % 2147483648
		return semente / 2147483648
	end
	local function rnd(a, b)
		return a + r() * (b - a)
	end
	local function hex(c)
		return Color3.fromHex(c)
	end
	local function novo(classe, pai, props)
		local i = Instance.new(classe)
		for k, v in props or {} do
			i[k] = v
		end
		i.Parent = pai
		return i
	end
	local function pasta(nome, pai)
		return novo("Folder", pai or workspace, { Name = nome })
	end
	local function modelo(nome, pai)
		return novo("Model", pai, { Name = nome })
	end
	local total = 0
	local function bloco(pai, sx, sy, sz, cf, cor, o)
		total += 1
		local p = novo("Part", pai, {
			Size = Vector3.new(sx, sy, sz), CFrame = typeof(cf) == "Vector3" and CFrame.new(cf) or cf, Color = hex(cor), Anchored = true, CanCollide = false, CanTouch = false, CanQuery = false,
			Material = Enum.Material.SmoothPlastic, TopSurface = Enum.SurfaceType.Smooth, BottomSurface = Enum.SurfaceType.Smooth,
		})
		-- blocos altos podem tapar o herói: a câmera precisa enxergá-los para deixá-los transparentes
		p.CanQuery = sy > 1.2 or p.CFrame.Position.Y > 5
		for k, v in o or {} do
			p[k] = v
		end
		return p
	end
	local V = Vector3.new
	local NEON, SEM = { Material = Enum.Material.Neon, CastShadow = false }, { CastShadow = false }

	-- junta quadrados iguais em retângulos, para o mapa ter poucas peças
	local function juntar(vale, faz)
		local usado = {}
		for z = 0, M.H - 1 do
			for x = 0, M.W - 1 do
				local k = z * M.W + x
				if not usado[k] and vale(x, z) then
					local l = 1
					while x + l < M.W and not usado[k + l] and vale(x + l, z) do
						l += 1
					end
					local a = 1
					while z + a < M.H do
						local cabe = true
						for i = 0, l - 1 do
							if usado[(z + a) * M.W + x + i] or not vale(x + i, z + a) then
								cabe = false
								break
							end
						end
						if not cabe then
							break
						end
						a += 1
					end
					for q = 0, a - 1 do
						for i = 0, l - 1 do
							usado[(z + q) * M.W + x + i] = true
						end
					end
					faz(x, z, l, a)
				end
			end
		end
	end
	local function centro(x, z, l, a, y)
		return M.mundo(x + (l - 1) / 2, z + (a - 1) / 2, y)
	end

	local mapa = pasta("Mapa")
	-- ---------- chão ----------
	local chao = pasta("Chao", mapa)
	local COR = { grama = "#7ccb55", mata = "#4fa552", terra = "#e6c283", terraM = "#b89a68", pedra = "#c4c0cf", arena = "#6f6a7d", horta = "#8a5a38", ponte = "#a87a50", escuro = "#2f7048", campo = "#5fae48", agua = "#3f9ccc", poca = "#4d9fd6" }
	local function base(x, z)
		local p = M.piso(x, z)
		if p == "." then
			return z > 57 and "campo" or "escuro"
		end
		if p == "p" then
			return z < 20 and "arena" or "mata"
		end
		return ({ [","] = "grama", [":"] = "mata", [";"] = "terra", a = "agua", b = "terraM", c = "arena", d = "pedra", r = "pedra", f = "mata", h = "grama", i = "grama", j = "ponte", k = "mata", n = "horta" })[p]
	end
	for _, tipo in { "grama", "mata", "terra", "terraM", "pedra", "arena", "horta", "escuro", "campo", "ponte" } do
		juntar(function(x, z) return base(x, z) == tipo end, function(x, z, l, a)
			bloco(chao, l * T, 4, a * T, centro(x, z, l, a, -2), COR[tipo], { CanCollide = true, CanQuery = true, Material = tipo == "ponte" and Enum.Material.WoodPlanks or Enum.Material.SmoothPlastic })
		end)
	end
	-- a água fica mais baixa, com o fundo escuro
	juntar(function(x, z) return base(x, z) == "agua" end, function(x, z, l, a)
		bloco(chao, l * T, 3, a * T, centro(x, z, l, a, -2.7), COR.agua, { Name = "Agua", CanCollide = true, Material = Enum.Material.Glass, Reflectance = 0.08, CastShadow = false })
	end)
	-- poças rasas
	juntar(function(x, z) return M.piso(x, z) == "p" end, function(x, z, l, a)
		bloco(chao, l * T - 1, 0.12, a * T - 1, centro(x, z, l, a, 0.03), COR.poca, { Name = "Agua", Reflectance = 0.15, CastShadow = false })
	end)
	-- terreno em volta, para o mundo não acabar no nada
	bloco(chao, 900, 4, 900, V(0, -4.4, 0), "#357a4e", SEM)
	-- pontinhos de cor no chão, como os pixels do jogo do site
	local detalhe = pasta("Detalhes", mapa)
	local TINTA = { grama = { "#6ab848", "#8ad862" }, mata = { "#439247", "#5cb35a" }, terra = { "#d6ae6c", "#efd096" }, terraM = { "#a58656", "#c6a976" }, pedra = { "#aaa6b8", "#d6d3df" }, arena = { "#5f596e", "#7c778b" }, horta = { "#7a4d30", "#6fd050" } }
	for z = 0, M.H - 1 do
		for x = 0, M.W - 1 do
			local b, p = base(x, z), M.piso(x, z)
			local c, l = TINTA[b], M.mundo(x, z)
			if c and p ~= "p" and p ~= "r" and p ~= "i" and r() < (b == "horta" and 1 or 0.42) then
				local t = r() < 0.5 and 0.5 or 1
				bloco(detalhe, t, 0.1, t * (r() < 0.5 and 2 or 1), V(l.X + math.floor(rnd(-3, 3)) * 0.5, 0.05, l.Z + math.floor(rnd(-3, 3)) * 0.5), c[r() < 0.6 and 1 or 2], SEM)
			end
			if p == "h" then
				for _ = 1, 2 do
					local a, q = l.X + rnd(-1.4, 1.4), l.Z + rnd(-1.4, 1.4)
					bloco(detalhe, 0.2, 0.8, 0.2, V(a, 0.4, q), "#3f9440", SEM)
					bloco(detalhe, 0.7, 0.35, 0.7, V(a, 0.95, q), ({ "#ff6f91", "#ffffff", "#ffd83d", "#b88cff" })[math.floor(r() * 4) + 1], SEM)
				end
			elseif p == "k" then
				bloco(detalhe, 0.5, 0.8, 0.5, V(l.X, 0.4, l.Z), "#f3e6d0", SEM)
				bloco(detalhe, 1.3, 0.6, 1.3, V(l.X, 1, l.Z), r() < 0.5 and "#e8415a" or "#b06af0", SEM)
			elseif p == "f" then
				for i = -1, 1 do
					bloco(detalhe, 0.7, rnd(1.4, 2.4), 0.7, V(l.X + i * 1.2 + rnd(-0.3, 0.3), 0.8, l.Z + rnd(-1.2, 1.2)), i == 0 and "#6fc24e" or "#3f8f45", SEM)
				end
			end
		end
	end

	-- ---------- barreiras invisíveis ----------
	local barreira = pasta("Barreiras", mapa)
	juntar(function(x, z) return M.em(x, z) ~= 0 end, function(x, z, l, a)
		bloco(barreira, l * T, 44, a * T, centro(x, z, l, a, 21.5), "#ffffff", { Transparency = 1, CanCollide = true, CastShadow = false })
	end)
	bloco(barreira, 12, 44, 3, M.mundo(24, 19, 21.5), "#ffffff", { Name = "PortaoArena", Transparency = 1, CanCollide = true, CastShadow = false })

	-- ---------- árvores ----------
	local arvores = pasta("Arvores", mapa)
	local function arvore(x, z, cores, e)
		local l, g = M.mundo(x, z), CFrame.Angles(0, rad(math.floor(r() * 4) * 90 + rnd(-8, 8)), 0)
		local a = CFrame.new(l.X + rnd(-0.6, 0.6), 0, l.Z + rnd(-0.6, 0.6)) * g
		local h = 3.4 * e
		bloco(arvores, 1.3 * e, h, 1.3 * e, a * CFrame.new(0, h / 2, 0), "#7a5236")
		bloco(arvores, 6 * e, 2.6 * e, 6 * e, a * CFrame.new(0, h + 1 * e, 0), cores[1])
		bloco(arvores, 4.4 * e, 2.4 * e, 4.4 * e, a * CFrame.new(0.2, h + 3.4 * e, 0), cores[2], SEM)
		bloco(arvores, 2.4 * e, 1.8 * e, 2.4 * e, a * CFrame.new(0, h + 5.4 * e, 0.2), cores[3], SEM)
	end
	local VERDE = { mata = { "#1f5c44", "#2f7a54", "#3f9464" }, vila = { "#3f9440", "#58b04a", "#7ccb55" }, outono = { "#b0672a", "#d8892f", "#f0b04a" } }
	local dist = {}
	for z = 0, M.H - 1 do
		for x = 0, M.W - 1 do
			if M.piso(x, z) == "." then
				local d = 4
				for a = -3, 3 do
					for b = -3, 3 do
						local X, Z = x + a, z + b
						if X >= 0 and Z >= 0 and X < M.W and Z < M.H and M.piso(X, Z) ~= "." then
							d = math.min(d, math.max(math.abs(a), math.abs(b)))
						end
					end
				end
				dist[z * M.W + x] = d
			end
		end
	end
	for z = 0, M.H - 1 do
		for x = 0, M.W - 1 do
			local d = dist[z * M.W + x]
			local cores = z > 57 and VERDE.vila or (x > 42 and z > 34) and VERDE.outono or VERDE.mata
			if d == 1 then
				if (x + z) % 2 == 0 then
					arvore(x, z, cores, rnd(0.95, 1.25))
				else
					local l, t = M.mundo(x, z), rnd(2.4, 3.8)
					bloco(arvores, t, t * 0.8, t, CFrame.new(l.X, t * 0.35, l.Z) * CFrame.Angles(0, rnd(0, 1.5), 0), cores[r() < 0.5 and 1 or 2], SEM)
				end
			elseif d == 2 and (x + z) % 2 == 0 then
				arvore(x, z, cores, rnd(1.25, 1.55))
			end
		end
	end
	-- lá longe, só a copa em blocos grandes
	for _, zona in { { VERDE.vila, function(z) return z > 57 end }, { VERDE.mata, function(z) return z <= 57 end } } do
		for q = 0, 5 do
			juntar(function(x, z)
				return (dist[z * M.W + x] or 0) > 2 and zona[2](z) and (math.floor(x / 3) * 7 + math.floor(z / 3) * 5) % 6 == q
			end, function(x, z, l, a)
				local h = 8 + q * 1.1
				bloco(arvores, l * T, h, a * T, centro(x, z, l, a, h / 2), zona[1][q % 2 + 1], SEM)
			end)
		end
	end
	for lado = 0, 3 do -- colinas em volta
		for i = -5, 5 do
			local h, t, fora = rnd(14, 26), rnd(38, 52), rnd(24, 40)
			local x, z = lado < 2 and (lado == 0 and -96 - fora or 96 + fora) or i * 36, lado < 2 and i * 42 or (lado == 2 and -184 - fora or 184 + fora)
			bloco(arvores, t, h, t, V(x, h / 2 - 3, z), r() < 0.5 and "#2a6b48" or "#357a4e", SEM)
		end
	end
	-- pedras soltas onde o mapa bloqueia sem ter árvore
	local pedras = pasta("Pedras", mapa)
	local reservado = {}
	for _, s in M.SELOS do reservado[s.x .. "," .. s.z] = true end
	for _, b in M.BAUS do reservado[b[1] .. "," .. b[2]] = true end
	for _, q in { { 26, 35 }, { 27, 35 }, { 27, 51 }, { 20, 24 }, { 21, 62 }, { 40, 45 } } do reservado[q[1] .. "," .. q[2]] = true end
	for z = 0, M.H - 1 do
		for x = 0, M.W - 1 do
			local p = M.piso(x, z)
			if M.em(x, z) == 1 and not reservado[x .. "," .. z] and (z < 58) and p ~= "." and p ~= "a" and not (math.abs(x - 24) < 3 and math.abs(z - 8) < 3) then
				local l, t = M.mundo(x, z), rnd(2.6, 3.4)
				bloco(pedras, t, t * 0.8, t, CFrame.new(l.X, t * 0.35, l.Z) * CFrame.Angles(0, rnd(0, 1.5), 0), "#a9a6b8")
				bloco(pedras, t * 0.6, t * 0.4, t * 0.6, CFrame.new(l.X + 0.3, t * 0.85, l.Z) * CFrame.Angles(0, rnd(0, 1.5), 0), "#c4c0cf", SEM)
			end
		end
	end

	-- ---------- peças prontas ----------
	local vila = pasta("Vila", mapa)
	local function etiqueta(pai, nome, texto, y, cor)
		local ancora = bloco(pai, 0.2, 0.2, 0.2, y, "#ffffff", { Name = nome, Transparency = 1, CastShadow = false })
		local g = novo("BillboardGui", ancora, { Name = "Etiqueta", Size = UDim2.new(10, 0, 1.5, 0), MaxDistance = 90, LightInfluence = 0 })
		novo("TextLabel", g, { Name = "Texto", Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Text = texto, TextColor3 = hex(cor or "#ffffff"), TextScaled = true, FontFace = roblox.Font.new("rbxasset://fonts/families/GothamSSm.json", Enum.FontWeight.Bold), TextStrokeTransparency = 0.2, TextStrokeColor3 = hex("#241a30") })
		return ancora
	end
	local function ponto(pai, acao, pos, objeto, verbo, dado, alc)
		local p = bloco(pai, 1, 1, 1, pos, "#ffffff", { Name = "Ponto", Transparency = 1, CastShadow = false })
		p:SetAttribute("Acao", acao)
		p:SetAttribute("Dado", dado or "")
		novo("ProximityPrompt", p, { ObjectText = objeto, ActionText = verbo, KeyboardKeyCode = Enum.KeyCode.E, HoldDuration = 0, MaxActivationDistance = alc or 11, RequiresLineOfSight = false })
		return p
	end
	local function poste(x, z)
		local l = M.mundo(x, z)
		bloco(vila, 1.4, 0.8, 1.4, V(l.X, 0.4, l.Z), "#8b98bc")
		bloco(vila, 0.6, 8, 0.6, V(l.X, 4, l.Z), "#565b75")
		bloco(vila, 1.8, 0.4, 1.8, V(l.X, 7.9, l.Z), "#565b75", SEM)
		local f = bloco(vila, 1.2, 1.4, 1.2, V(l.X, 8.8, l.Z), "#ffe27a", NEON)
		bloco(vila, 1.8, 0.4, 1.8, V(l.X, 9.7, l.Z), "#565b75", SEM)
		novo("PointLight", f, { Color = hex("#ffd890"), Range = 16, Brightness = 0.7 })
	end
	local function barril(x, z)
		local l = M.mundo(x, z)
		bloco(vila, 2.4, 3, 2.4, V(l.X, 1.5, l.Z), "#9a6438")
		for _, y in { 0.7, 2.3 } do
			bloco(vila, 2.6, 0.3, 2.6, V(l.X, y, l.Z), "#565b75", SEM)
		end
	end
	local function placa(x, z, texto, pai)
		local l, m = M.mundo(x, z), modelo("Placa", pai or vila)
		bloco(m, 0.6, 3.4, 0.6, V(l.X, 1.7, l.Z), "#7a5236")
		local t = bloco(m, 4.4, 2.2, 0.5, V(l.X, 3.8, l.Z + 0.3), "#c08a54")
		bloco(m, 3.4, 0.25, 0.1, V(l.X, 4.2, l.Z + 0.58), "#7a5236", SEM)
		bloco(m, 2.6, 0.25, 0.1, V(l.X - 0.4, 3.6, l.Z + 0.58), "#7a5236", SEM)
		return ponto(m, "placa", t.CFrame.Position, "Placa", "Ler", texto, 9)
	end
	-- casa: paredes claras, vigas de madeira e telhado em degraus
	local function casa(c, telha, telha2, nome)
		local a, b = M.mundo(c[1] - 0.5, c[2] - 0.5), M.mundo(c[3] + 0.5, c[4] + 0.5)
		local w, d, x, z = b.X - a.X, b.Z - a.Z, (a.X + b.X) / 2, (a.Z + b.Z) / 2
		local m, h = modelo(nome or "Casa", vila), 9
		bloco(m, w, 1, d, V(x, 0.5, z), "#8b98bc")
		bloco(m, w - 0.8, h, d - 0.8, V(x, h / 2, z), "#f4e6c8")
		for _, sx in { -1, 1 } do
			for _, sz in { -1, 1 } do
				bloco(m, 1.1, h, 1.1, V(x + sx * (w / 2 - 0.5), h / 2, z + sz * (d / 2 - 0.5)), "#7a5236")
			end
		end
		bloco(m, w, 0.9, d, V(x, h, z), "#7a5236")
		for i = 0, 4 do
			bloco(m, w + 3 - i * 0.4, 1.5, d + 3 - i * 3, V(x, h + 1.1 + i * 1.5, z), i % 2 == 0 and telha or telha2)
		end
		bloco(m, 2, 4.5, 2, V(x + w / 2 - 4, h + 7, z - 2), "#8b98bc") -- chaminé
		bloco(m, 2.6, 0.7, 2.6, V(x + w / 2 - 4, h + 9.4, z - 2), "#6c6982", SEM)
		local f = z + d / 2 - 0.4
		bloco(m, 4, 6.2, 0.5, V(x, 3.1, f + 0.1), "#6a3f26")
		bloco(m, 3.2, 5.4, 0.3, V(x, 2.7, f + 0.4), "#9a6438")
		bloco(m, 0.4, 0.4, 0.3, V(x + 1.1, 2.8, f + 0.65), "#f4c542", SEM)
		for _, sx in { -1, 1 } do
			local jx = x + sx * (w / 2 - 4)
			bloco(m, 3.6, 3.4, 0.4, V(jx, 5, f + 0.1), "#6a3f26")
			bloco(m, 2.8, 2.6, 0.3, V(jx, 5, f + 0.25), "#ffe9a0", { Material = Enum.Material.Neon, CastShadow = false })
			bloco(m, 0.3, 2.6, 0.2, V(jx, 5, f + 0.45), "#6a3f26", SEM)
			bloco(m, 3.8, 0.7, 1, V(jx, 3, f + 0.5), "#9a6438")
			for q = -1, 1 do
				bloco(m, 0.6, 0.6, 0.6, V(jx + q * 1.1, 3.6, f + 0.5), ({ "#ff6f91", "#ffd83d", "#ffffff" })[q + 2], SEM)
			end
		end
		return m, x, z, f
	end
	-- morador de blocos
	local function gente(nome, x, z, o)
		local m, l = modelo(nome, vila), M.mundo(x, z)
		local e = o.esc or 1
		local base0 = CFrame.new(l.X, 0, l.Z) * CFrame.Angles(0, rad(180), 0)
		local function b(sx, sy, sz, px, py, pz, cor, op)
			return bloco(m, sx * e, sy * e, sz * e, base0 * CFrame.new(px * e, py * e, pz * e), cor, op)
		end
		b(0.95, 2, 1, -0.5, 1, 0, o.calca or "#4c3a52")
		b(0.95, 2, 1, 0.5, 1, 0, o.calca or "#4c3a52")
		b(2, 2, 1.1, 0, 3, 0, o.roupa)
		if o.saia then
			b(2.4, 1.8, 1.5, 0, 1.4, 0, o.roupa)
		end
		b(0.9, 2, 1, -1.45, 3, 0, o.manga or o.roupa)
		b(0.9, 2, 1, 1.45, 3, 0, o.manga or o.roupa)
		local cab = b(1.7, 1.6, 1.6, 0, 4.8, 0, o.pele or "#f2c79a", { Name = "Cabeca" })
		b(0.28, 0.4, 0.1, -0.36, 4.85, -0.82, "#241a30", SEM)
		b(0.28, 0.4, 0.1, 0.36, 4.85, -0.82, "#241a30", SEM)
		b(1.9, 0.6, 1.8, 0, 5.6, 0, o.cabelo)
		b(1.9, 1.4, 0.5, 0, 4.9, 0.75, o.cabelo)
		if o.chapeu then
			b(3, 0.35, 3, 0, 5.8, 0, o.chapeu)
			b(1.8, 1.4, 1.8, 0, 6.6, 0, o.chapeu)
			b(1.9, 0.35, 1.9, 0, 6.1, 0, o.fita or "#f4c542", SEM)
		end
		if o.avental then
			b(1.6, 2.4, 0.15, 0, 2.6, -0.62, o.avental, SEM)
		end
		if o.barba then
			b(1.5, 0.9, 0.3, 0, 4.2, -0.85, o.barba, SEM)
		end
		if o.cajado then
			b(0.35, 6, 0.35, 2, 3, -0.6, "#7a5236")
			b(0.9, 0.9, 0.9, 2, 6.2, -0.6, "#7dffd0", NEON)
		end
		if o.martelo then
			b(0.35, 2.6, 0.35, 1.5, 2.6, -1, "#7a5236")
			b(1.6, 1, 1, 1.5, 4, -1, "#8b98bc")
		end
		m.PrimaryPart = cab
		local y = 6.6 * e + (o.chapeu and 1.6 or 0)
		etiqueta(m, "Nome", nome, V(l.X, y, l.Z), "#ffffff")
		ponto(m, o.acao, V(l.X, 3, l.Z), nome, o.verbo or "Falar", nil, o.alc)
		return m
	end

	-- ---------- a vila ----------
	for _, p in M.POSTES do poste(p[1], p[2]) end
	for _, b in M.BARRIS do barril(b[1], b[2]) end
	for _, a in M.ARVORES do arvore(a[1], a[2], VERDE.vila, 1.1) end
	local _, ox, _, of = casa(M.CASAS[1], "#5a6a9a", "#4a5884", "Oficina")
	etiqueta(vila, "NomeOficina", "OFICINA DO BENTO", V(ox, 13.5, of + 2), "#ffe27a")
	do -- bigorna e forja ao lado da porta
		local l = M.mundo(14.6, 72)
		bloco(vila, 1.6, 1.4, 1.6, V(l.X + 3, 0.7, l.Z), "#7a5236")
		bloco(vila, 2.8, 0.9, 1.4, V(l.X + 3, 1.9, l.Z), "#565b75")
		ponto(vila, "forja", V(l.X + 3, 2, l.Z), "Bigorna", "Forjar", nil, 8)
	end
	local _, lx, _, lf = casa(M.CASAS[2], "#e0604a", "#c04a38", "Lojinha")
	etiqueta(vila, "NomeLoja", "LOJINHA DA DÁLIA", V(lx, 13.5, lf + 2), "#ffe27a")
	for i = -4, 4 do -- toldo listrado
		bloco(vila, 1.6, 0.4, 3.4, CFrame.new(lx + i * 1.6, 7.4, lf + 1.7) * CFrame.Angles(rad(14), 0, 0), i % 2 == 0 and "#ffffff" or "#e0604a")
	end
	casa(M.CASAS[3], "#5fa84a", "#4c8c3c")
	casa(M.CASAS[4], "#d8903a", "#b8742a")
	do -- horta cercada
		for z = 85, 86 do
			for x = 13, 17 do
				local l = M.mundo(x, z)
				bloco(vila, 1.2, 1.4, 1.2, V(l.X, 0.7, l.Z), (x + z) % 2 == 0 and "#6fd050" or "#ff7a3a", SEM)
			end
		end
		local a, b = M.mundo(12.5, 84.5), M.mundo(17.5, 86.5)
		for _, q in { a.Z, b.Z } do
			bloco(vila, b.X - a.X, 0.4, 0.4, V((a.X + b.X) / 2, 1.6, q), "#9a6438")
		end
		for _, q in { a.X, b.X } do
			bloco(vila, 0.4, 0.4, b.Z - a.Z, V(q, 1.6, (a.Z + b.Z) / 2), "#9a6438")
			for _, z in { a.Z, b.Z } do
				bloco(vila, 0.8, 2.4, 0.8, V(q, 1.2, z), "#7a5236")
			end
		end
	end
	do -- fonte da praça, com a coroa em cima
		local l, m = M.mundo(24, 74), modelo("Fonte", vila)
		bloco(m, 12, 1.4, 12, V(l.X, 0.7, l.Z), "#8b98bc")
		bloco(m, 10, 0.5, 10, V(l.X, 1.5, l.Z), "#5ac8f5", { Name = "Agua", Reflectance = 0.15, CastShadow = false })
		for _, q in { { 12, 1, 0, 5.5 }, { 12, 1, 0, -5.5 }, { 1, 12, 5.5, 0 }, { 1, 12, -5.5, 0 } } do
			bloco(m, q[1], 1, q[2], V(l.X + q[3], 1.8, l.Z + q[4]), "#c4c0cf")
		end
		bloco(m, 2.4, 5, 2.4, V(l.X, 3.5, l.Z), "#aaa6b8")
		bloco(m, 5, 0.8, 5, V(l.X, 5.6, l.Z), "#c4c0cf")
		bloco(m, 4, 0.4, 4, V(l.X, 6.1, l.Z), "#8fe0ff", SEM)
		for _, q in { { -2.6, 0 }, { 2.6, 0 }, { 0, -2.6 }, { 0, 2.6 } } do
			bloco(m, 0.6, 4, 0.6, V(l.X + q[1], 3.7, l.Z + q[2]), "#a8e4ff", { Transparency = 0.35, CastShadow = false })
		end
		bloco(m, 2.6, 0.8, 2.6, V(l.X, 7, l.Z), "#f4c542")
		for _, q in { { -1, -1 }, { 1, -1 }, { -1, 1 }, { 1, 1 } } do
			bloco(m, 0.7, 1.4, 0.7, V(l.X + q[1], 8, l.Z + q[2]), "#f4c542")
		end
		ponto(m, "descansar", V(l.X, 3, l.Z), "Fonte da praça", "Descansar", "vila", 15)
	end
	gente("Anciã Mirta", 22, 71, { acao = "mirta", roupa = "#7a5fb0", manga = "#6a4f9e", cabelo = "#e8e4f0", saia = true, cajado = true })
	gente("Bento, o ferreiro", 17, 72, { acao = "bento", roupa = "#8a4a3a", manga = "#e0a878", pele = "#e0a878", cabelo = "#5a3426", barba = "#5a3426", avental = "#6a4a34", martelo = true })
	gente("Dália", 34, 72, { acao = "dalia", verbo = "Comprar", roupa = "#e0607a", cabelo = "#a8502a", avental = "#ffffff", saia = true, alc = 12 })
	gente("Tico", 29, 79, { acao = "tico", roupa = "#4a9ad8", cabelo = "#6a4426", calca = "#a8703a", esc = 0.72 })
	gente("Ravi, o viajante", 20, 86, { acao = "ravi", roupa = "#4f8a5a", cabelo = "#2a2030", chapeu = "#8a6240", pele = "#c08a5a" })
	for _, p in { { 22, 71 }, { 17, 72 }, { 34, 72 }, { 29, 79 }, { 20, 86 } } do -- os moradores seguram o caminho
		bloco(barreira, 2.4, 10, 2.4, M.mundo(p[1], p[2], 5), "#ffffff", { Transparency = 1, CanCollide = true, CastShadow = false })
	end
	-- pedreira ao norte, com a torre e a entrada das minas: ficam para as próximas atualizações
	juntar(function(x, z) return M.piso(x, z) == "r" end, function(x, z, l, a)
		bloco(pedras, l * T, 9, a * T, centro(x, z, l, a, 4.5), "#8b98bc")
		bloco(pedras, l * T - 3, 3, a * T - 3, centro(x, z, l, a, 10), "#a9b4d0")
		bloco(pedras, l * T - 9, 2.4, a * T - 7, centro(x, z, l, a, 12.6), "#7ccb55")
	end)
	do
		local l = M.mundo(18, 60)
		for i = 0, 5 do
			local t = 13 - i * 0.9
			bloco(vila, t, 7, t, V(l.X, 14 + i * 7, l.Z), i % 2 == 0 and "#8d85a8" or "#7a7298")
			bloco(vila, t + 1, 0.9, t + 1, V(l.X, 17.4 + i * 7, l.Z), "#5a5478")
			for _, s in { -1, 1 } do
				bloco(vila, 1.4, 2.6, 0.3, V(l.X + s * 2.6, 14.4 + i * 7, l.Z + t / 2 + 0.1), "#ffe27a", NEON)
			end
		end
		for i = 0, 3 do
			bloco(vila, 9.6 - i * 2.6, 2.2, 9.6 - i * 2.6, V(l.X, 54 + i * 2.2, l.Z), i % 2 == 0 and "#5a3f8a" or "#6f50a8")
		end
		local f = M.mundo(18, 62.4)
		bloco(vila, 7, 8, 1.4, V(f.X, 4, f.Z), "#5a5478")
		bloco(vila, 4.6, 6.4, 0.6, V(f.X, 3.2, f.Z + 0.6), "#3a2f52")
		etiqueta(vila, "NomeTorre", "TORRE DOS ECOS: EM BREVE", V(f.X, 10, f.Z + 1.5), "#d8ccff")
		f = M.mundo(37, 62.4)
		bloco(vila, 9, 9, 1.4, V(f.X, 4.5, f.Z), "#6b7aa8")
		bloco(vila, 5.4, 6.6, 0.6, V(f.X, 3.3, f.Z + 0.6), "#1d2340")
		for _, s in { -1, 1 } do
			bloco(vila, 0.9, 7.2, 1, V(f.X + s * 3, 3.6, f.Z + 0.9), "#7a5236")
		end
		bloco(vila, 7.4, 1, 1, V(f.X, 7.4, f.Z + 0.9), "#7a5236")
		for i = -1, 1 do
			bloco(vila, 5.6, 0.7, 0.5, CFrame.new(f.X, 3.4, f.Z + 1.3) * CFrame.Angles(0, 0, rad(i * 32)), "#9a6438")
		end
		etiqueta(vila, "NomeMina", "MINAS CONGELADAS: EM BREVE", V(f.X, 11, f.Z + 1.5), "#a8dcff")
	end
	do -- saída sul fechada
		local l = M.mundo(24, 88.6)
		for i = -1, 1 do
			bloco(vila, 3.4, 0.7, 0.7, V(l.X + i * 4, 2.6, l.Z), "#9a6438")
			bloco(vila, 0.9, 4, 0.9, V(l.X + i * 4, 2, l.Z), "#7a5236")
		end
		etiqueta(vila, "NomeSul", "CAMINHO DO PÂNTANO: EM BREVE", V(l.X, 7, l.Z), "#b8e08a")
	end
	-- corrimão da ponte
	for _, x in { 22.45, 25.55 } do
		local a, b = M.mundo(x, 52.6), M.mundo(x, 58.4)
		bloco(vila, 0.5, 0.5, b.Z - a.Z, V(a.X, 2.6, (a.Z + b.Z) / 2), "#7a5236")
		for i = 0, 6 do
			bloco(vila, 0.8, 3, 0.8, V(a.X, 1.5, a.Z + (b.Z - a.Z) * i / 6), "#9a6438")
		end
	end

	-- ---------- a floresta ----------
	local mata = pasta("Floresta", mapa)
	placa(21, 62, "Floresta Sussurrante, ao norte. Cuidado com monstros!|Gosmas temem raio. Goblins da brasa temem água. Esqueletos musgosos temem fogo.", mata)
	placa(27, 51, "Oeste: Selo do Oeste. Leste: Selo do Leste. Noroeste: Ruínas.|Inimigos dentro de poças levam mais dano de raio.", mata)
	placa(20, 24, "Norte: a Árvore Ancestral. Quem passar daqui, leve poções.", mata)
	for _, s in M.SELOS do
		local m, l = modelo("Selo_" .. s.id, mata), M.mundo(s.x, s.z)
		bloco(m, 4.6, 1.2, 4.6, V(l.X, 0.6, l.Z), "#8b98bc")
		bloco(m, 3.4, 0.8, 3.4, V(l.X, 1.5, l.Z), "#c4c0cf")
		bloco(m, 2, 3.6, 2, CFrame.new(l.X, 4.6, l.Z) * CFrame.Angles(0, rad(45), 0), "#c06af0", { Name = "Cristal", Material = Enum.Material.Neon, CastShadow = false })
		for i = 0, 3 do
			local a = i * math.pi / 2 + 0.78
			bloco(m, 0.7, 1.8, 0.7, CFrame.new(l.X + sin(a) * 1.7, 2.6, l.Z + cos(a) * 1.7) * CFrame.Angles(0, a, rad(12)), "#d59aff", { Name = "Cristal", Material = Enum.Material.Neon, CastShadow = false })
		end
		bloco(m, 8, 8, 8, V(l.X, 4.4, l.Z), "#d59aff", { Name = "Bolha", Shape = Enum.PartType.Ball, Transparency = 0.78, Material = Enum.Material.ForceField, CastShadow = false })
		etiqueta(m, "Nome", s.nome, V(l.X, 10, l.Z), "#e2b8ff")
	end
	for i, b in M.BAUS do
		local m, l = modelo("Bau_" .. i, mata), M.mundo(b[1], b[2])
		bloco(m, 3.6, 2, 2.4, V(l.X, 1, l.Z), "#b0703a")
		bloco(m, 3.8, 1.1, 2.6, V(l.X, 2.5, l.Z), "#9a5a2a", { Name = "Tampa" })
		for _, q in { -1.3, 1.3 } do
			bloco(m, 0.4, 2.1, 2.6, V(l.X + q, 1, l.Z), "#f4c542", SEM)
		end
		bloco(m, 0.8, 0.9, 0.3, V(l.X, 1.9, l.Z + 1.3), "#f4c542", SEM)
		ponto(m, "bau", V(l.X, 2, l.Z), "Baú", "Abrir", "b" .. i, 8)
	end
	do -- altar de descanso
		local l, m = M.mundo(26.5, 35), modelo("Altar", mata)
		bloco(m, 6, 1.2, 4, V(l.X, 0.6, l.Z), "#8b98bc")
		bloco(m, 4, 1.4, 2.8, V(l.X, 1.8, l.Z), "#c4c0cf")
		local c = bloco(m, 1.5, 2.4, 1.5, CFrame.new(l.X, 4.6, l.Z) * CFrame.Angles(0, rad(45), 0), "#7dffd0", { Name = "Gira", Material = Enum.Material.Neon, CastShadow = false })
		novo("PointLight", c, { Color = hex("#7dffd0"), Range = 18, Brightness = 1 })
		ponto(m, "descansar", V(l.X, 2, l.Z + 1), "Altar da floresta", "Descansar", "mata", 11)
	end
	do -- pilar antigo e o gato Mingau
		local l = M.mundo(40, 45)
		bloco(mata, 2, 6, 2, V(l.X, 3, l.Z), "#8b98bc")
		bloco(mata, 2.6, 0.8, 2.6, V(l.X, 6.2, l.Z), "#c4c0cf")
		l = M.mundo(34, 30)
		local m = modelo("Mingau", mata)
		bloco(m, 1.1, 1.1, 2, V(l.X, 0.9, l.Z), "#f0a040")
		bloco(m, 1.1, 1, 1, V(l.X, 1.7, l.Z + 1.1), "#f0a040")
		for _, s in { -1, 1 } do
			bloco(m, 0.35, 0.4, 0.3, V(l.X + s * 0.35, 2.4, l.Z + 1.1), "#d8842a", SEM)
			bloco(m, 0.18, 0.22, 0.1, V(l.X + s * 0.25, 1.8, l.Z + 1.62), "#241a30", SEM)
		end
		bloco(m, 0.3, 1.6, 0.3, CFrame.new(l.X, 1.8, l.Z - 1.1) * CFrame.Angles(rad(-20), 0, 0), "#d8842a", SEM)
		ponto(m, "gato", V(l.X, 1.4, l.Z), "Gatinho", "Fazer carinho", nil, 8)
	end
	do -- raízes que fecham a arena
		local m, l = modelo("Portao", mata), M.mundo(24, 19)
		for i = 0, 8 do
			local h = 8 + (i % 3) * 1.6
			bloco(m, 1.2, h, 1.2, CFrame.new(l.X - 6.4 + i * 1.6, h / 2 - 0.4, l.Z) * CFrame.Angles(0, 0, (i % 3 - 1) * 0.3), i % 2 == 0 and "#5a3a28" or "#6f4a34")
		end
		for i = -1, 1 do
			bloco(m, 14, 0.9, 1, CFrame.new(l.X, 3 + (i + 1) * 2, l.Z + 0.4) * CFrame.Angles(0, 0, i * 0.12), "#4e2d1f")
		end
		etiqueta(m, "Nome", "Quebre os 3 selos", V(l.X, 11.5, l.Z + 1), "#e2b8ff")
	end
	for i = 0, 7 do -- colunas em volta da arena
		local a = 0.62 + i * (2 * math.pi - 1.24) / 7
		local l = M.mundo(24 + sin(a) * 8.6, 11.2 + cos(a) * 7.6)
		local h = i % 3 == 0 and 5 or 9
		bloco(mata, 3.2, 1, 3.2, V(l.X, 0.5, l.Z), "#8b98bc")
		bloco(mata, 2.2, h, 2.2, V(l.X, h / 2, l.Z), "#a9a6b8")
		if h > 6 then
			bloco(mata, 3, 0.9, 3, V(l.X, h, l.Z), "#c4c0cf")
		end
	end
	do -- a Árvore Ancestral
		local m, l = modelo("ArvoreAncestral", mata), M.mundo(M.ARENA.x, M.ARENA.z)
		local function b(sx, sy, sz, x, y, z, cor, o, g)
			return bloco(m, sx, sy, sz, CFrame.new(l.X + x, y, l.Z + z) * (g or CFrame.new()), cor, o)
		end
		b(11, 3, 10, 0, 1.5, 0, "#4e2d1f")
		b(9, 14, 8, 0, 8, 0, "#6f4a34")
		b(7.6, 13, 8.4, 0, 8, 0, "#5a3a28")
		for i = 0, 6 do -- raízes pelo chão
			local a = i / 7 * 2 * math.pi + 0.3
			b(1.8, 1.8, 7, sin(a) * 6.4, 0.7, cos(a) * 6, "#4e2d1f", nil, CFrame.Angles(0, a, 0) * CFrame.Angles(rad(14), 0, 0))
		end
		for _, s in { -1, 1 } do
			b(2.4, 9, 2.4, s * 7, 11, 1, "#5a3a28", { Name = "Braco" }, CFrame.Angles(0, 0, rad(s * -58)))
			b(3.4, 3.4, 3.4, s * 10.8, 13.4, 1, "#6f4a34", { Name = "Braco" })
			b(1.9, 1.5, 0.6, s * 2, 9.4, 4.2, "#241a30", SEM)
			b(1.2, 0.9, 0.6, s * 2, 9.4, 4.5, "#ff4a3a", { Name = "Olho", Material = Enum.Material.Neon, CastShadow = false })
			b(2.4, 0.7, 0.8, s * 2, 10.9, 4.3, "#4e2d1f", SEM, CFrame.Angles(0, 0, rad(s * 18)))
		end
		b(4.4, 1.6, 0.6, 0, 6, 4.2, "#241a30", SEM)
		for i = -1, 1 do
			b(0.7, 0.8, 0.5, i * 1.4, 6.6, 4.5, "#efe9d6", SEM)
		end
		local cor = D.FASES[1].cor
		for i, q in { { 24, 5, 20, 0, 17, -1 }, { 19, 5, 16, 0, 21.4, -1 }, { 12, 4.4, 11, 0, 25.6, -1 }, { 8, 5, 8, -11, 16, 3 }, { 8, 5, 8, 11, 16, 3 }, { 6, 4, 6, 4, 28.4, -2 } } do
			b(q[1], q[2], q[3], q[4], q[5], q[6], cor, { Name = "Copa", Color = hex(cor):Lerp(hex(i % 2 == 0 and "#ffffff" or "#241a30"), i % 2 == 0 and 0.12 or 0.1) })
		end
		local a = etiqueta(m, "Nome", "", V(l.X, 34, l.Z), "#ff9a8a")
		a:FindFirstChild("Etiqueta").Size = UDim2.new(26, 0, 3, 0)
	end
	-- onde todo mundo nasce
	local l = M.mundo(M.VILA[1], M.VILA[2])
	novo("SpawnLocation", mapa, { Name = "Nascimento", Size = V(8, 0.2, 8), CFrame = CFrame.new(l.X, 0.05, l.Z) * CFrame.Angles(0, 0, 0), Anchored = true, CanCollide = false, Transparency = 1, Neutral = true, Duration = 0, CastShadow = false })
	return total
end
