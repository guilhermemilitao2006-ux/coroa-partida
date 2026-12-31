-- Brilhos, círculos no chão, tiros e números de dano. Tudo só na tela de quem joga.
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")
local comum = game:GetService("ReplicatedStorage"):WaitForChild("Comum")
local M = require(comum:WaitForChild("Mapa"))
local E = {}
local T = M.T
local pasta = Instance.new("Folder")
pasta.Name = "Efeitos"
pasta.Parent = workspace
E.pasta = pasta
E.tremor = 0

local cores = {}
local function hex(c)
	local r = cores[c]
	if not r then
		r = Color3.fromHex(c)
		cores[c] = r
	end
	return r
end
E.hex = hex
local rnd = function(a, b)
	return a + math.random() * (b - a)
end
local function peca(nome, forma)
	local p = Instance.new("Part")
	p.Name, p.Anchored, p.CanCollide, p.CanTouch, p.CanQuery, p.CastShadow = nome, true, false, false, false, false
	p.Material = Enum.Material.Neon
	if forma then
		p.Shape = forma
	end
	return p
end
E.peca = peca

-- pedacinhos: um estoque fixo, para o celular não sofrer
local LONGE = CFrame.new(0, -400, 0)
local pedacos, vez = {}, 0
for i = 1, 150 do
	local p = peca("Pedaco")
	p.CFrame = LONGE
	p.Parent = pasta
	pedacos[i] = { p = p, v = 0 }
end
function E.part(x, y, z, lista, n, vel)
	for _ = 1, n do
		vez = vez % #pedacos + 1
		local q = pedacos[vez]
		local a, f = rnd(0, 6.28), rnd(0.3, 1) * vel * T * 0.5
		q.v = rnd(0.35, 0.7)
		q.m = q.v
		q.t = rnd(0.35, 0.8)
		q.pos = M.mundo(x, z, y * 3) + Vector3.new(rnd(-0.6, 0.6), 0, rnd(-0.6, 0.6))
		q.vel = Vector3.new(math.sin(a) * f, rnd(0.5, 1.3) * vel * 3, math.cos(a) * f)
		q.p.Color = hex(lista[math.random(#lista)])
	end
end

-- discos no chão. tipo 0: some crescendo. 1: cheio, some rápido. 2: aviso de perigo, vai enchendo. 3: fica aceso até o fim
local discos = {}
function E.anel(x, z, r, cor, vida, tipo)
	local p = peca("Disco", Enum.PartType.Cylinder)
	p.Color = hex(cor)
	p.CFrame = CFrame.new(M.mundo(x, z, 0.16 + (#discos % 6) * 0.02)) * CFrame.Angles(0, 0, math.pi / 2)
	p.Size = Vector3.new(0.12, r * 2 * T, r * 2 * T)
	p.Parent = pasta
	local d = { p = p, r = r, t = 0, v = vida, tipo = tipo }
	if tipo == 2 then
		p.Transparency = 0.72
		local m = peca("Disco", Enum.PartType.Cylinder)
		m.Color, m.Transparency, m.Size, m.CFrame, m.Parent = hex(cor), 0.45, Vector3.new(0.14, 0.2, 0.2), p.CFrame + Vector3.new(0, 0.05, 0), pasta
		d.m = m
	end
	table.insert(discos, d)
end
local soltos = {} -- peças que somem com o tempo: { p, t, v, f }
local function solto(p, v, f)
	p.Parent = pasta
	table.insert(soltos, { p = p, t = 0, v = v, f = f })
	return p
end
function E.ponta(x, z, cor, alt, raio, vida)
	local p = peca("Ponta")
	p.Material = Enum.Material.SmoothPlastic
	p.Color, p.Size = hex(cor), Vector3.new(raio * T * 1.3, alt * T, raio * T * 1.3)
	local b = CFrame.new(M.mundo(x, z, 0)) * CFrame.Angles(rnd(-0.2, 0.2), rnd(0, 3), rnd(-0.2, 0.2))
	p.CFrame = b
	solto(p, vida, function(k)
		p.CFrame = b * CFrame.new(0, alt * T * (math.min(1, k * 7) - 0.55 - math.max(0, k - 0.75) * 4), 0)
	end)
end
function E.feixe(x, z, raio, cor)
	local p = peca("Feixe", Enum.PartType.Cylinder)
	p.Color, p.Transparency = hex(cor), 0.35
	p.CFrame = CFrame.new(M.mundo(x, z, 20)) * CFrame.Angles(0, 0, math.pi / 2)
	solto(p, 0.35, function(k)
		local l = raio * 2 * T * (1 - k * 0.5)
		p.Size, p.Transparency = Vector3.new(40, l, l), 0.35 + k * 0.6
	end)
end
function E.raio(x1, z1, x2, z2)
	local a, b = M.mundo(x1, z1, 3), M.mundo(x2, z2, 3)
	local ant = a
	for i = 1, 7 do
		local q = a:Lerp(b, i / 7)
		if i < 7 then
			q += Vector3.new(rnd(-1.3, 1.3), rnd(-1.3, 1.3), rnd(-1.3, 1.3))
		end
		local l = (q - ant).Magnitude
		if l > 0.05 then
			local p = peca("Raio")
			p.Color, p.Size = hex(i % 2 == 0 and "#fff6b8" or "#ffd83d"), Vector3.new(0.5, 0.5, l)
			p.CFrame = CFrame.lookAt((ant + q) / 2, q)
			solto(p, 0.22, function(k)
				p.Transparency = k
			end)
		end
		ant = q
	end
end
function E.tornado(x, z, cor, claro)
	for i = 0, 3 do
		local p = peca("Vento", Enum.PartType.Cylinder)
		local l = (0.5 + i * 0.3) * 2 * T
		p.Color, p.Transparency, p.Size = hex(i % 2 == 0 and cor or claro), 0.45, Vector3.new(0.5, l, l)
		local b = CFrame.new(M.mundo(x, z, 0.8 + i * 2)) * CFrame.Angles(0, 0, math.pi / 2)
		p.CFrame = b
		solto(p, 0.28, function(k)
			p.Transparency = 0.45 + k * 0.5
			p.CFrame = b + Vector3.new(math.sin(k * 9 + i) * 0.8, 0, math.cos(k * 9 + i) * 0.8)
		end)
	end
end
function E.chuva(x, z, r, cor, n)
	for _ = 1, n do
		local p = peca("Gota")
		p.Color, p.Size = hex(cor), Vector3.new(0.25, 2, 0.25)
		local b = M.mundo(x + rnd(-r, r), z + rnd(-r, r), 0)
		solto(p, rnd(0.25, 0.5), function(k)
			p.CFrame = CFrame.new(b.X, 18 * (1 - k), b.Z)
		end)
	end
end
function E.sopro(x, z, fx, fz, C)
	for _ = 1, 4 do
		local q = rnd(0.7, C)
		local l = rnd(-0.42, 0.42) * q
		E.part(x + fx * q + fz * l, 0.9, z + fz * q - fx * l, { "#ff7a1a", "#ffe27a", "#ff3a2a", "#fff3a0" }, 2, 1.6)
	end
end
-- o rastro do golpe: blocos em arco à frente, ou em volta quando o golpe gira
function E.golpe(x, z, fx, fz, al, cor, volta)
	local a0, n = math.atan2(fx, fz), volta and 14 or 8
	local larg = volta and math.pi * 2 or 2.3
	for i = 0, n - 1 do
		local a = a0 - larg / 2 + larg * i / (n - (volta and 0 or 1))
		local p = peca("Golpe")
		p.Color = hex(cor)
		local b = CFrame.new(M.mundo(x + math.sin(a) * al * 0.82, z + math.cos(a) * al * 0.82, 2.6)) * CFrame.Angles(0, a, 0)
		p.CFrame = b
		solto(p, 0.2, function(k)
			p.Transparency = 0.25 + k * 0.75
			p.Size = Vector3.new(al * 1.5, 0.25, math.max(0.1, al * 1.3 * (1 - k)))
		end)
	end
end

-- tiros
local tiros = {}
function E.tiro(id, x, z, dx, dz, v, vida, cor, cor2, tam, flecha)
	local p = peca("Tiro")
	p.Color = hex(cor2)
	local s = tam * T
	p.Size = flecha and Vector3.new(0.35, 0.35, 3) or Vector3.new(s, s, s)
	local fora = peca("Tiro")
	fora.Color, fora.Transparency = hex(cor), 0.55
	fora.Size = flecha and Vector3.new(0.8, 0.8, 2.2) or Vector3.new(s * 1.6, s * 1.6, s * 1.6)
	p.Parent, fora.Parent = pasta, pasta
	tiros[id] = { p = p, fora = fora, x = x, z = z, dx = dx, dz = dz, v = v, vida = vida + 0.3, cor = cor, flecha = flecha }
end
local function tiraTiro(id, x, z)
	local t = tiros[id]
	if t then
		tiros[id] = nil
		t.p:Destroy()
		t.fora:Destroy()
		if x then
			E.part(x, 0.9, z, { t.cor, "#ffffff" }, 5, 3.5)
		end
	end
end
E.fimtiro = tiraTiro

-- números que sobem
local numeros = {}
for i = 1, 26 do
	local a = peca("Numero")
	a.Transparency, a.Size, a.CFrame = 1, Vector3.new(0.2, 0.2, 0.2), LONGE
	local g = Instance.new("BillboardGui")
	g.Size, g.AlwaysOnTop, g.LightInfluence, g.Enabled = UDim2.fromOffset(260, 40), true, 0, false
	local t = Instance.new("TextLabel")
	t.Size, t.BackgroundTransparency, t.Font, t.TextStrokeTransparency = UDim2.fromScale(1, 1), 1, Enum.Font.GothamBlack, 0.15
	t.TextStrokeColor3 = hex("#241a30")
	t.Parent, g.Parent, a.Parent = g, a, pasta
	numeros[i] = { a = a, g = g, t = t, v = 0 }
end
local vezN = 0
function E.num(x, y, z, texto, cor, tam)
	vezN = vezN % #numeros + 1
	local n = numeros[vezN]
	n.pos, n.v = M.mundo(x, z, y * 3.1), 0.95
	n.t.Text, n.t.TextColor3, n.t.TextSize = texto, hex(cor), tam + 4
	n.g.Enabled = true
end

-- sons que já vêm com o Roblox. Se um deles não existir mais, o jogo só fica sem aquele som
local SONS = {
	golpe = { "swordslash.wav", 0.35, 1.1 }, acerto = { "hit.wav", 0.35, 1 }, flecha = { "swordlunge.wav", 0.3, 1.6 }, magia = { "electronicpingshort.wav", 0.25, 1.5 }, poder = { "electronicpingshort.wav", 0.4, 0.7 }, especial = { "Rocket shot.wav", 0.35, 1.2 },
	some = { "swordlunge.wav", 0.35, 0.8 }, grito = { "Rocket whoosh 01.wav", 0.35, 0.8 }, bloqueio = { "unsheath.wav", 0.4, 1.2 }, dano = { "splat.wav", 0.35, 1.1 }, morre = { "splat.wav", 0.45, 0.8 }, quebra = { "collide.wav", 0.5, 0.7 }, fogo = { "Rocket whoosh 01.wav", 0.25, 1.6 },
	cura = { "electronicpingshort.wav", 0.35, 1.9 }, nivel = { "victory.wav", 0.4, 1.1 }, moeda = { "electronicpingshort.wav", 0.4, 2.2 }, clique = { "clickfast.wav", 0.5, 1 },
}
local prontos, ultimo = {}, {}
function E.som(nome, x, z)
	local s = SONS[nome]
	if not s or os.clock() - (ultimo[nome] or 0) < 0.06 then
		return
	end
	ultimo[nome] = os.clock()
	local som = prontos[nome]
	if not som then
		som = Instance.new("Sound")
		som.SoundId, som.PlaybackSpeed, som.Parent = "rbxasset://sounds/" .. s[1], s[3], pasta
		prontos[nome] = som
	end
	local v = s[2]
	if x and E.onde then
		local d = math.sqrt((x - E.onde.x) ^ 2 + (z - E.onde.z) ^ 2)
		v *= math.clamp(1.2 - d / 16, 0, 1)
	end
	if v > 0.02 then
		som.Volume = v
		som:Play()
	end
end

RunService.RenderStepped:Connect(function(dt)
	for _, q in pedacos do
		if q.v > 0 then
			q.v -= dt
			if q.v <= 0 then
				q.p.CFrame = LONGE
			else
				q.vel -= Vector3.new(0, 42 * dt, 0)
				q.pos += q.vel * dt
				if q.pos.Y < 0.3 then
					q.pos = Vector3.new(q.pos.X, 0.3, q.pos.Z)
				end
				local s = q.t * math.min(1, q.v / q.m * 1.6)
				q.p.Size = Vector3.new(s, s, s)
				q.p.CFrame = CFrame.new(q.pos)
			end
		end
	end
	for i = #discos, 1, -1 do
		local d = discos[i]
		d.t += dt
		local k = d.t / d.v
		if k >= 1 then
			d.p:Destroy()
			if d.m then
				d.m:Destroy()
			end
			table.remove(discos, i)
		elseif d.tipo == 0 then
			local l = d.r * 2 * T * (0.7 + 0.35 * k)
			d.p.Size, d.p.Transparency = Vector3.new(0.12, l, l), 0.45 + 0.55 * k
		elseif d.tipo == 1 then
			d.p.Transparency = 0.35 + 0.65 * k
		elseif d.tipo == 2 then
			local l = d.r * 2 * T * k
			d.m.Size = Vector3.new(0.14, l, l)
			d.p.Transparency = 0.7 + 0.12 * math.sin(d.t * 26)
		else
			d.p.Transparency = 0.72 + (k > 0.9 and (k - 0.9) * 2.8 or 0)
		end
	end
	for i = #soltos, 1, -1 do
		local s = soltos[i]
		s.t += dt
		local k = s.t / s.v
		if k >= 1 then
			s.p:Destroy()
			table.remove(soltos, i)
		else
			s.f(k)
		end
	end
	for id, t in tiros do
		t.vida -= dt
		if t.vida <= 0 then
			tiraTiro(id)
		else
			t.x += t.dx * t.v * dt
			t.z += t.dz * t.v * dt
			local p = M.mundo(t.x, t.z, 2.9)
			local c = t.flecha and CFrame.lookAt(p, p + Vector3.new(t.dx, 0, t.dz)) or CFrame.new(p) * CFrame.Angles(t.vida * 9, t.vida * 11, 0)
			t.p.CFrame, t.fora.CFrame = c, c
		end
	end
	for _, n in numeros do
		if n.v > 0 then
			n.v -= dt
			if n.v <= 0 then
				n.g.Enabled = false
			else
				local k = 1 - n.v / 0.95
				n.a.CFrame = CFrame.new(n.pos + Vector3.new(0, 1 + k * 3.4, 0))
				n.t.TextTransparency = math.max(0, k * 2 - 1)
				n.t.TextStrokeTransparency = 0.15 + math.max(0, k * 2 - 1) * 0.85
			end
		end
	end
	E.tremor = math.max(0, E.tremor - dt)
end)
E.Tween = TweenService
return E
