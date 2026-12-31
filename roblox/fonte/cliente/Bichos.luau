-- Os monstros em blocos, os selos e a Árvore. O servidor diz onde cada um está; aqui eles andam macio e mexem as pernas.
local RunService = game:GetService("RunService")
local comum = game:GetService("ReplicatedStorage"):WaitForChild("Comum")
local D = require(comum:WaitForChild("Dados"))
local M = require(comum:WaitForChild("Mapa"))
local E = require(script.Parent:WaitForChild("Efeitos"))
local hex, peca = E.hex, E.peca
local B = {}
local vivos = {}
local C, ang = CFrame.new, CFrame.Angles
local pasta = Instance.new("Folder")
pasta.Name, pasta.Parent = "Monstros", workspace

-- f: função que diz onde a peça fica, dado o passo da animação
local MODELO = {}
function MODELO.gosma(p)
	p(3.2, 2.2, 3.2, C(0, 1.1, 0), "#3f9fe8", { Transparency = 0.18 })
	p(2.4, 0.7, 2.4, C(0, 2.5, 0), "#6fc2f8", { Transparency = 0.18 })
	p(1.4, 1, 1.4, C(0, 1, 0), "#1f6fb8")
	p(0.9, 0.35, 0.5, C(-0.7, 2.75, -0.4), "#e6f8ff")
	for _, s in { -1, 1 } do
		p(0.5, 0.7, 0.2, C(s * 0.7, 1.4, -1.65), "#241a30")
		p(0.2, 0.25, 0.1, C(s * 0.7 + 0.1, 1.6, -1.78), "#ffffff")
	end
	p(0.8, 0.2, 0.2, C(0, 0.75, -1.65), "#241a30")
end
local function gente(p, c)
	for _, s in { -1, 1 } do
		p(0.75, 1.3, 0.8, C(s * 0.5, 0.65, 0), c.calca, nil, s)
		p(0.65, 1.5, 0.7, C(s * 1.25, 2.1, 0), c.pele, nil, -s)
	end
	p(1.7, 1.6, 1, C(0, 2.1, 0), c.roupa)
	p(1.8, 0.35, 1.1, C(0, 1.4, 0), c.detalhe)
	p(1.9, 1.7, 1.7, C(0, 3.75, 0), c.pele)
	for _, s in { -1, 1 } do
		p(0.42, 0.42, 0.15, C(s * 0.42, 3.8, -0.88), c.olho, { Material = Enum.Material.Neon })
	end
end
function MODELO.goblin(p)
	gente(p, { pele = "#f0793a", roupa = "#6a3b2a", calca = "#4c2c22", detalhe = "#f4c542", olho = "#fff3a0" })
	for _, s in { -1, 1 } do
		p(1, 0.5, 0.3, C(s * 1.35, 4, 0) * ang(0, 0, s * 0.45), "#f0793a")
	end
	for i = -1, 1 do
		p(0.6, 0.9 + (i == 0 and 0.5 or 0), 0.6, C(i * 0.55, 4.9, 0), i == 0 and "#ffcf4a" or "#f28a2a", { Material = Enum.Material.Neon })
	end
	p(0.35, 2.2, 0.35, C(1.3, 2, -0.9) * ang(-0.9, 0, 0), "#7a5236")
	p(0.9, 1.2, 0.9, C(1.3, 2.8, -1.9) * ang(-0.9, 0, 0), "#9a6438")
end
function MODELO.esqueleto(p)
	gente(p, { pele = "#efe9d6", roupa = "#4a4458", calca = "#bdb397", detalhe = "#5fa83e", olho = "#a7ff5a" })
	for i = 0, 2 do
		p(1.5, 0.22, 0.2, C(0, 1.75 + i * 0.42, -0.55), "#efe9d6")
	end
	p(0.9, 0.3, 0.15, C(0, 3.15, -0.88), "#4a4458")
	p(1.2, 0.4, 1.2, C(-0.3, 4.75, 0.1), "#5fa83e")
	p(0.5, 0.7, 0.4, C(-1.2, 2.9, 0), "#5fa83e")
end

local function criar(e)
	local m = Instance.new("Model")
	m.Name = e.tipo
	local pecas = {}
	MODELO[e.tipo](function(sx, sy, sz, cf, cor, o, perna)
		local p = peca("P")
		p.Material, p.Size, p.Color, p.CastShadow = Enum.Material.SmoothPlastic, Vector3.new(sx, sy, sz) * e.esc, hex(cor), sy > 1
		for k, v in o or {} do
			p[k] = v
		end
		if e.elite then
			p.Color = p.Color:Lerp(hex("#ffc83a"), 0.45)
		end
		p.Parent = m
		table.insert(pecas, { p = p, c = C(cf.Position * e.esc) * (cf - cf.Position), cor = p.Color, perna = perna })
	end)
	local som = peca("Sombra", Enum.PartType.Cylinder)
	som.Material, som.Color, som.Transparency, som.Size, som.Parent = Enum.Material.SmoothPlastic, hex("#120c20"), 0.6, Vector3.new(0.05, 3 * e.esc, 3 * e.esc), m
	local g = Instance.new("BillboardGui")
	g.Size, g.StudsOffset, g.LightInfluence, g.MaxDistance, g.Enabled = UDim2.new(4.4, 0, 0.6, 0), Vector3.new(0, (e.tipo == "gosma" and 4.4 or 6.6) * e.esc, 0), 0, 110, false
	g.AlwaysOnTop = true
	g.Adornee = pecas[1].p
	local f, v = Instance.new("Frame"), Instance.new("Frame")
	f.Size, f.BackgroundColor3, f.BorderSizePixel, f.Parent = UDim2.fromScale(1, 1), hex("#241a30"), 0, g
	v.Position, v.Size, v.BackgroundColor3, v.BorderSizePixel, v.Parent = UDim2.fromScale(0.03, 0.2), UDim2.fromScale(0.94, 0.6), hex(e.elite and "#ffc83a" or "#ff5a5a"), 0, f
	g.Parent = m
	m.Parent = pasta
	e.m, e.pecas, e.som, e.g, e.barra = m, pecas, som, g, v
end
local function tirar(e)
	vivos[e.id] = nil
	e.m:Destroy()
end

function B.estado(lista, selos, chefe, S)
	local agora = os.clock()
	for _, l in lista do
		local e = vivos[l[1]]
		if not e then
			local elite = l[9] % 2 == 1
			e = { id = l[1], tipo = D.NUM_TIPO[l[2]], x = l[3], z = l[4], a = 0, passo = 0, elite = elite, esc = elite and 1.3 or 1, flash = 0, y = 0 }
			criar(e)
			vivos[e.id] = e
		end
		e.tx, e.tz, e.fx, e.fz, e.est, e.tonto, e.visto = l[3], l[4], l[5], l[6], l[7], l[9] >= 2, agora
		if l[8] ~= e.vida then
			e.vida = l[8]
			e.barra.Size = UDim2.fromScale(0.94 * l[8], 0.6)
			e.g.Enabled = l[8] < 1
		end
	end
	for _, e in vivos do
		if agora - e.visto > 0.35 then
			tirar(e)
		end
	end
	B.selos, B.chefe, B.S = selos, chefe, S
end
function B.flash(id)
	local e = vivos[id]
	if e then
		e.flash = 0.12
	elseif id == 0 then
		B.flashChefe = 0.12
	end
end
-- o alvo mais perto na direção em que o herói olha, para o golpe do celular
function B.lista()
	return vivos
end

-- ---------- selos, portão, baús, gato e a Árvore ----------
local mapa = workspace:WaitForChild("Mapa")
local mata = mapa:WaitForChild("Floresta")
local arvore = mata:WaitForChild("ArvoreAncestral")
local copas, olhos, gira = {}, {}, {}
for _, p in arvore:GetChildren() do
	if p.Name == "Copa" then
		table.insert(copas, { p = p, base = p.Color, cf = p.CFrame })
	elseif p.Name == "Olho" then
		table.insert(olhos, p)
	end
end
for _, s in M.SELOS do
	local m = mata:WaitForChild("Selo_" .. s.id)
	local c = {}
	for _, p in m:GetChildren() do
		if p.Name == "Cristal" then
			table.insert(c, { p = p, cf = p.CFrame })
		end
	end
	gira[s.id] = { c = c, bolha = m:FindFirstChild("Bolha"), nome = m:FindFirstChild("Nome") }
end
local altar = mata:WaitForChild("Altar"):FindFirstChild("Gira")
local altarCF = altar and altar.CFrame
local corAntes
-- mostra no mapa o que este jogador já fez: cada um tem a sua história
function B.ficha(S)
	B.S = S
	local aberto = #S.selos >= 3
	local parede = mapa:WaitForChild("Barreiras"):FindFirstChild("PortaoArena")
	if parede then
		parede.CanCollide = not aberto
	end
	local portao = mata:FindFirstChild("Portao")
	if portao then
		for _, p in portao:GetDescendants() do
			if p:IsA("BasePart") and p.Name ~= "Nome" then
				p.Transparency = aberto and 1 or 0
			elseif p:IsA("BillboardGui") then
				p.Enabled = not aberto
			end
		end
	end
	for i = 1, #D.BAUS do
		local b = mata:FindFirstChild("Bau_" .. i)
		if b then
			local feito = D.feito(S, "b" .. i)
			local t, pt = b:FindFirstChild("Tampa"), b:FindFirstChild("Ponto")
			if t and feito and not t:GetAttribute("Aberta") then
				t:SetAttribute("Aberta", true)
				t.CFrame = t.CFrame * C(0, 0.9, -1.3) * ang(-1.2, 0, 0)
			end
			local pr = pt and pt:FindFirstChild("ProximityPrompt")
			if pr then
				pr.Enabled = not feito
			end
		end
	end
	local gato = mata:FindFirstChild("Mingau")
	if gato then
		for _, p in gato:GetDescendants() do
			if p:IsA("BasePart") and p.Name ~= "Ponto" then
				p.Transparency = S.gato >= 2 and 1 or 0
			elseif p:IsA("ProximityPrompt") then
				p.Enabled = S.gato < 2
			end
		end
	end
end

local tempo = 0
RunService.RenderStepped:Connect(function(dt)
	tempo += dt
	local k = 1 - math.exp(-dt * 13)
	for _, e in vivos do
		local dx, dz = e.tx - e.x, e.tz - e.z
		e.x += dx * k
		e.z += dz * k
		local anda = math.min(1, math.sqrt(dx * dx + dz * dz) * 6)
		e.passo += dt * (5 + anda * 9)
		local alvo = math.atan2(-e.fx, -e.fz)
		local dif = (alvo - e.a + math.pi) % (2 * math.pi) - math.pi
		e.a += dif * math.min(1, dt * 12)
		e.flash -= dt
		local y, amassa = 0, 1
		if e.tipo == "gosma" then
			local s = math.abs(math.sin(e.passo * 0.55))
			y, amassa = s * (0.4 + anda * 0.9), 0.9 + s * 0.16
			if e.est == 1 then
				amassa = 0.72
			elseif e.est == 2 then
				y = 3
			end
		end
		local base = C(M.mundo(e.x, e.z, y)) * ang(e.est == 2 and -0.35 or 0, e.a, 0) * C(e.est == 1 and math.sin(tempo * 70) * 0.18 or 0, 0, 0)
		if e.tonto then
			base *= ang(0, 0, math.sin(tempo * 12) * 0.12)
		end
		for _, q in e.pecas do
			local c = q.c
			if q.perna then
				local g = math.sin(e.passo) * q.perna * 0.7 * anda
				c = c * C(0, q.p.Size.Y / 2, 0) * ang(g, 0, 0) * C(0, -q.p.Size.Y / 2, 0)
			elseif amassa ~= 1 then
				c = C(c.Position * Vector3.new(1, amassa, 1)) * (c - c.Position)
			end
			q.p.CFrame = base * c
			local cor = e.flash > 0 and hex("#ffffff") or e.est == 1 and q.cor:Lerp(hex("#ff5a3a"), 0.4) or q.cor
			if q.p.Color ~= cor then
				q.p.Color = cor
			end
		end
		e.som.CFrame = C(M.mundo(e.x, e.z, 0.12)) * ang(0, 0, math.pi / 2)
	end
	-- selos: o cristal some quando quebra e volta depois. Quem já quebrou vê o nome em verde
	if B.selos and B.S then
		for i, s in M.SELOS do
			local q, g = B.selos[i], gira[s.id]
			local off, meu = q[1] == 1, table.find(B.S.selos, s.id) ~= nil
			for _, c in g.c do
				c.p.Transparency = off and 1 or meu and 0.6 or 0
				c.p.CFrame = c.cf * ang(0, tempo * 0.8, 0) + Vector3.new(0, math.sin(tempo * 1.7 + i) * 0.35, 0)
			end
			if g.bolha then
				g.bolha.Transparency = (off or q[3] == 0) and 1 or 0.78
			end
			if g.nome then
				local t = g.nome.Etiqueta.Texto
				t.Text = off and not meu and `{s.nome}: volta em {q[4]} s` or meu and s.nome .. " (quebrado)" or q[3] > 0 and `{s.nome}: vença os {q[3]} guardas` or s.nome .. ": quebre o cristal!"
				t.TextColor3 = hex(meu and "#9affa0" or "#e2b8ff")
			end
		end
	end
	if altar then
		altar.CFrame = altarCF * ang(0, tempo, 0) + Vector3.new(0, math.sin(tempo * 2) * 0.3, 0)
	end
	local c = B.chefe
	if c then
		local ativo = c[1] == 1
		B.flashChefe = math.max(0, (B.flashChefe or 0) - dt)
		local calma = B.S and B.S.chefe > 0 and not ativo
		local cor = calma and "#5cc95a" or D.FASES[ativo and c[3] or 1].cor
		local chave = B.flashChefe > 0 and "#ffffff" or cor
		for i, q in copas do
			if chave ~= corAntes then
				q.p.Color = hex(chave):Lerp(hex(i % 2 == 0 and "#ffffff" or "#241a30"), 0.11)
			end
			q.p.CFrame = q.cf * C(math.sin(tempo * 1.4 + i) * 0.3 + (B.flashChefe > 0 and math.sin(tempo * 80) * 0.4 or 0), math.sin(tempo * 1.1 + i) * 0.2, 0)
		end
		corAntes = chave
		for _, o in olhos do
			o.Color = hex(calma and "#9affa0" or ativo and "#ff4a3a" or "#55405a")
		end
		local t = arvore.Nome.Etiqueta.Texto
		t.Text = (not ativo and B.S and #B.S.selos >= 3 and c[4] > 3) and `A Árvore desperta de novo em {c[4]} s` or ""
	end
end)
return B
