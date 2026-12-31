-- As armas e a roupa de cada classe, em blocos. O servidor põe na mão do personagem e a tela de escolha mostra girando.
local comum = script.Parent
local D = require(comum:WaitForChild("Dados"))
local A = {}

local function bloco(pai, base, sx, sy, sz, cf, cor, neon)
	local p = Instance.new("Part")
	p.Size, p.Color = Vector3.new(sx, sy, sz), Color3.fromHex(cor)
	p.Material = neon and Enum.Material.Neon or Enum.Material.SmoothPlastic
	p.CanCollide, p.CanTouch, p.CanQuery, p.Massless, p.CastShadow = false, false, false, true, false
	p.CFrame = base.CFrame * cf
	p.Parent = pai
	local w = Instance.new("Weld")
	w.Part0, w.Part1, w.C0 = base, p, cf
	w.Parent = p
	return p
end
local C, ang, rad = CFrame.new, CFrame.Angles, math.rad

-- monta em volta de "base" (o cabo). A lâmina sobe no eixo Y e corta para -Z
function A.montar(pai, base, cls, cor, el)
	local E = D.ELEM[el]
	local brilho = E and E.cor or "#ffd83d"
	if cls == "cavaleiro" then
		bloco(pai, base, 1.5, 0.3, 0.45, C(0, 0.75, 0), "#c8963a")
		bloco(pai, base, 0.55, 3.4, 0.22, C(0, 2.6, 0), cor or "#cfd6e6")
		bloco(pai, base, 0.18, 3.2, 0.28, C(0, 2.5, 0), brilho, true)
		bloco(pai, base, 0.35, 0.4, 0.2, C(0, 4.45, 0), cor or "#cfd6e6")
		bloco(pai, base, 0.45, 0.45, 0.45, C(0, -0.75, 0), "#f4c542")
	elseif cls == "mago" then
		bloco(pai, base, 0.3, 4.4, 0.3, C(0, 1.1, 0), "#8a5a34")
		bloco(pai, base, 1, 0.3, 0.3, C(0, 3.2, 0), "#c8963a")
		for _, s in { -1, 1 } do
			bloco(pai, base, 0.25, 0.9, 0.25, C(s * 0.5, 3.7, 0), "#c8963a")
		end
		bloco(pai, base, 0.72, 0.72, 0.72, C(0, 3.9, 0) * ang(0, rad(45), 0), cor or brilho, true)
	elseif cls == "arqueira" then
		for _, s in { -1, 1 } do
			bloco(pai, base, 0.3, 1.3, 0.35, C(0, s * 0.95, 0), cor or "#a8703a")
			bloco(pai, base, 0.3, 1.3, 0.3, C(0, s * 1.95, 0.35) * ang(rad(s * 32), 0, 0), cor or "#a8703a")
			bloco(pai, base, 0.35, 0.35, 0.35, C(0, s * 2.5, 0.72), brilho, true)
		end
		bloco(pai, base, 0.08, 5, 0.08, C(0, 0, 0.75), "#fff6e0")
	elseif cls == "ladino" then
		bloco(pai, base, 0.8, 0.2, 0.35, C(0, 0.5, 0), "#4a3f6e")
		bloco(pai, base, 0.38, 1.7, 0.18, C(0, 1.4, 0), cor or "#dfe7f2")
		bloco(pai, base, 0.14, 1.5, 0.22, C(0, 1.35, 0), brilho, true)
	else
		bloco(pai, base, 0.32, 4.6, 0.32, C(0, 1.3, 0), "#7a5236")
		for _, s in { -1, 1 } do
			bloco(pai, base, 0.35, 1.5, 0.9, C(0, 3, s * 0.6), cor or "#aab4cc")
			bloco(pai, base, 0.28, 2.1, 0.45, C(0, 3, s * 1.2), "#e8edf7")
		end
		bloco(pai, base, 0.45, 0.5, 0.45, C(0, 3, 0), brilho, true)
	end
end

local function cabo()
	local h = Instance.new("Part")
	h.Name, h.Size, h.Color = "Handle", Vector3.new(0.3, 1.2, 0.3), Color3.fromHex("#6a3f26")
	h.Material, h.CanCollide, h.CanTouch, h.CanQuery, h.Massless, h.CastShadow = Enum.Material.SmoothPlastic, false, false, false, true, false
	return h
end
A.cabo = cabo

-- a arma vira uma ferramenta do Roblox: a pose de segurar e o golpe já vêm prontos do próprio Roblox
function A.vestir(char, S)
	for _, n in { "ArmaCoroa", "RoupaCoroa" } do
		local v = char:FindFirstChild(n)
		if v then
			v:Destroy()
		end
	end
	local arma, corpo, E = D.IT[S.eq.arma], D.IT[S.eq.corpo], D.ELEM[S.el]
	local t = Instance.new("Tool")
	t.Name, t.CanBeDropped, t.RequiresHandle = "ArmaCoroa", false, true
	local h = cabo()
	h.Parent = t
	A.montar(t, h, S.cls, arma and arma.cor, S.el)
	t.Parent = char

	local roupa = Instance.new("Model")
	roupa.Name = "RoupaCoroa"
	local tronco = char:FindFirstChild("UpperTorso") or char:FindFirstChild("Torso")
	if tronco then
		local l, a, p = tronco.Size.X, tronco.Size.Y, tronco.Size.Z
		-- capa da cor do elemento
		bloco(roupa, tronco, l * 0.9, a * 1.5, 0.15, C(0, -a * 0.25, p / 2 + 0.22) * ang(rad(8), 0, 0), E.cor2)
		bloco(roupa, tronco, l * 0.9, 0.25, 0.3, C(0, a * 0.45, p / 2 + 0.12), E.cor)
		if corpo then
			bloco(roupa, tronco, l * 1.04, a * 0.75, p * 1.08, C(0, a * 0.08, 0), corpo.cor)
			for _, s in { -1, 1 } do
				bloco(roupa, tronco, 0.9, 0.55, p * 1.25, C(s * (l / 2 + 0.3), a * 0.42, 0) * ang(0, 0, rad(s * -12)), corpo.cor)
			end
		end
	end
	if S.cls == "ladino" or S.cls == "cavaleiro" then
		-- segunda adaga ou escudo, na mão esquerda
		local mao = char:FindFirstChild("LeftHand") or char:FindFirstChild("Left Arm")
		if mao then
			local desce = mao.Name == "Left Arm" and -1 or 0
			if S.cls == "ladino" then
				local g = cabo()
				g.CFrame = mao.CFrame * C(0, desce, 0) * ang(rad(-90), 0, 0)
				g.Parent = roupa
				local w = Instance.new("Weld")
				w.Part0, w.Part1, w.C0, w.Parent = mao, g, C(0, desce, 0) * ang(rad(-90), 0, 0), g
				A.montar(roupa, g, "ladino", arma and arma.cor, S.el)
			else
				local f = C(-0.65, desce + 0.35, 0)
				bloco(roupa, mao, 0.3, 2.3, 1.9, f, "#5f7fb8")
				bloco(roupa, mao, 0.36, 1.7, 1.3, f, "#8fb0e0")
				bloco(roupa, mao, 0.44, 0.7, 0.7, f, E.cor, true)
			end
		end
	end
	roupa.Parent = char
end
return A
