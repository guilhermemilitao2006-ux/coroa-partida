-- O começo de tudo na tela do jogador: teclado, mouse, toque, câmera e as mensagens do servidor.
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local UIS = game:GetService("UserInputService")
local StarterGui = game:GetService("StarterGui")
local PPS = game:GetService("ProximityPromptService")
local Rep = game:GetService("ReplicatedStorage")
local comum = Rep:WaitForChild("Comum")
local D = require(comum:WaitForChild("Dados"))
local M = require(comum:WaitForChild("Mapa"))
local remotos = Rep:WaitForChild("Remotos")
local Acao, Evento, Estado = remotos:WaitForChild("Acao"), remotos:WaitForChild("Evento"), remotos:WaitForChild("Estado")
local E = require(script.Parent:WaitForChild("Efeitos"))
local T = require(script.Parent:WaitForChild("Telas"))
local B = require(script.Parent:WaitForChild("Bichos"))
local eu = Players.LocalPlayer
local S
local segura = {} -- botões que estão apertados agora

for _, q in { Enum.CoreGuiType.Health, Enum.CoreGuiType.Backpack, Enum.CoreGuiType.PlayerList, Enum.CoreGuiType.EmotesMenu } do
	pcall(function()
		StarterGui:SetCoreGuiEnabled(q, false)
	end)
end

local function corpo()
	local c = eu.Character
	local r, h = c and c:FindFirstChild("HumanoidRootPart"), c and c:FindFirstChildOfClass("Humanoid")
	if r and h and h.Health > 0 then
		return r, h, c
	end
	return nil
end
-- para onde o herói mira: o mouse no computador, o lado para onde olha no celular e no controle
local function mira()
	local r, h = corpo()
	if not r then
		return 0, -1
	end
	if UIS.MouseEnabled and not T.toque and not string.find(UIS:GetLastInputType().Name, "Gamepad") then
		local m = UIS:GetMouseLocation()
		local raio = workspace.CurrentCamera:ViewportPointToRay(m.X, m.Y)
		local y = r.Position.Y - 1
		if raio.Direction.Y < -0.02 then
			local t = (y - raio.Origin.Y) / raio.Direction.Y
			local p = raio.Origin + raio.Direction * t - r.Position
			if p.X * p.X + p.Z * p.Z > 1 then
				return p.X, p.Z
			end
		else
			return raio.Direction.X, raio.Direction.Z
		end
	end
	local v = h.MoveDirection
	if v.Magnitude < 0.1 then
		v = r.CFrame.LookVector
	end
	return v.X, v.Z
end
local travaGiro = 0
local function virar(fx, fz)
	local r, h = corpo()
	if r and fx * fx + fz * fz > 0.01 then
		h.AutoRotate = false
		travaGiro = os.clock() + 0.28
		local p = r.Position
		r.CFrame = CFrame.lookAt(p, p + Vector3.new(fx, 0, fz))
	end
end

local function envia(qual, a, b)
	Acao:FireServer(qual, a, b)
end
local function fazer(id)
	if T.ocupada() or not S or not corpo() then
		return
	end
	local x, z = mira()
	envia(id, x, z)
	if id == "def" and S.cls == "cavaleiro" then
		virar(x, z)
	end
end
local proximo = 0
T.aperta = function(id)
	if segura[id] then
		return
	end
	segura[id] = true
	if id == "atq" then
		proximo = 0
	else
		fazer(id)
	end
end
T.solta = function(id)
	segura[id] = nil
	if id == "def" then
		envia("solta")
	end
end
T.iniciar(envia)

local TECLA = {
	[Enum.KeyCode.LeftShift] = "def", [Enum.KeyCode.RightShift] = "def", [Enum.KeyCode.Q] = "pod", [Enum.KeyCode.R] = "esp", [Enum.KeyCode.One] = "poc", [Enum.KeyCode.Two] = "azul",
	[Enum.KeyCode.KeypadOne] = "poc", [Enum.KeyCode.KeypadTwo] = "azul",
	[Enum.KeyCode.ButtonR2] = "atq", [Enum.KeyCode.ButtonL2] = "def", [Enum.KeyCode.ButtonY] = "pod", [Enum.KeyCode.ButtonR1] = "esp", [Enum.KeyCode.ButtonL1] = "poc",
}
UIS.InputBegan:Connect(function(i, usado)
	if T.conversando() and (i.KeyCode == Enum.KeyCode.E or i.KeyCode == Enum.KeyCode.Return or i.KeyCode == Enum.KeyCode.Space or i.KeyCode == Enum.KeyCode.ButtonA) then
		return T.proxima()
	end
	if usado then
		return
	end
	if i.KeyCode == Enum.KeyCode.M and S then
		if T.aberta then
			T.fechar()
		elseif not T.ocupada() then
			T.abre(S.pts > 0 and "atributos" or "mochila")
		end
	elseif i.UserInputType == Enum.UserInputType.MouseButton1 then
		T.aperta("atq")
	elseif TECLA[i.KeyCode] then
		T.aperta(TECLA[i.KeyCode])
	end
end)
UIS.InputEnded:Connect(function(i)
	local id = i.UserInputType == Enum.UserInputType.MouseButton1 and "atq" or TECLA[i.KeyCode]
	if id and segura[id] then
		T.solta(id)
	end
end)
UIS.WindowFocusReleased:Connect(function()
	for id in segura do
		T.solta(id)
	end
end)

-- a pose do golpe é a do próprio Roblox para ferramentas
local function golpe()
	local _, _, c = corpo()
	local arma = c and c:FindFirstChild("ArmaCoroa")
	if arma and not arma:FindFirstChild("toolanim") then
		local v = Instance.new("StringValue")
		v.Name, v.Value, v.Parent = "toolanim", "Slash", arma
	end
end
local puxando
local OUVE = {
	anel = function(e) E.anel(e[2], e[3], e[4], e[5], e[6], e[7]) end,
	part = function(e) E.part(e[2], e[3], e[4], e[5], e[6], e[7]) end,
	som = function(e) E.som(e[2], e[3], e[4]) end,
	num = function(e) E.num(e[2], e[3], e[4], e[5], e[6], e[7]) end,
	tiro = function(e) E.tiro(e[2], e[3], e[4], e[5], e[6], e[7], e[8], e[9], e[10], e[11], e[12] == 1) end,
	fimtiro = function(e) E.fimtiro(e[2], e[3], e[4]) end,
	raio = function(e) E.raio(e[2], e[3], e[4], e[5]) end,
	ponta = function(e) E.ponta(e[2], e[3], e[4], e[5], e[6], e[7]) end,
	feixe = function(e) E.feixe(e[2], e[3], e[4], e[5]) end,
	tornado = function(e) E.tornado(e[2], e[3], e[4], e[5]) end,
	sopro = function(e) E.sopro(e[2], e[3], e[4], e[5], e[6]) end,
	chuva = function(e) E.chuva(e[2], e[3], e[4], e[5], e[6]) end,
	corte = function(e) E.golpe(e[2], e[3], math.random() - 0.5, math.random() - 0.5, 1.2, e[4], false) end,
	flash = function(e) B.flash(e[2]) end,
	golpe = function(e)
		if e[9] ~= 2 then
			E.golpe(e[3], e[4], e[5], e[6], e[7], e[8], e[9] == 1)
			E.som("golpe", e[3], e[4])
		end
		if e[2] == eu.UserId then
			virar(e[5], e[6])
			golpe()
		end
	end,
	dor = function() E.tremor = math.max(E.tremor, 0.15) end,
	treme = function(e) E.tremor = math.max(E.tremor, e[2]) end,
	leva = function(e)
		local r = corpo()
		if r then
			local p = r.Position
			puxando = { t = 0, v = e[4], de = p, para = M.mundo(e[2], e[3], p.Y) }
		end
	end,
	aviso = function(e) T.aviso(e[2]) end,
	fala = function(e) T.fala(e[2], e[3], e[4]) end,
	abre = function(e) T.abre(e[2]) end,
	ficha = function(e)
		S = e[2]
		T.ficha(S)
		B.ficha(S)
	end,
	escolher = function() T.escolher() end,
	sorteio = function(e) T.sorteio(e[2], e[3], e[4]) end,
	entrou = function() T.entrou() end,
	caiu = function(e) T.caiu(e[2], e[3] == 1) end,
	vitoria = function(e) T.vitoria(e[2] == 1, e[3]) end,
}
Evento.OnClientEvent:Connect(function(lista)
	for _, e in lista do
		local f = OUVE[e[1]]
		if f then
			f(e)
		end
	end
end)
Estado.OnClientEvent:Connect(function(meu, bichos, selos, chefe)
	T.eu(meu)
	T.chefe(chefe)
	B.estado(bichos, selos, chefe, S)
end)
eu.CharacterAdded:Connect(function()
	T.levantou()
end)

-- seta que mostra onde fica a missão
local alvo = E.peca("Alvo")
alvo.Transparency, alvo.Size, alvo.Parent = 1, Vector3.new(0.2, 0.2, 0.2), E.pasta
local placa = Instance.new("BillboardGui")
placa.Size, placa.AlwaysOnTop, placa.LightInfluence, placa.Enabled = UDim2.fromOffset(120, 46), true, 0, false
local seta = Instance.new("TextLabel")
seta.Size, seta.BackgroundTransparency, seta.Font, seta.TextSize, seta.TextColor3, seta.TextStrokeTransparency = UDim2.fromScale(1, 1), 1, Enum.Font.GothamBlack, 18, E.hex("#ffe14a"), 0.1
seta.Parent, placa.Parent = placa, alvo
local function destino(x, z)
	local _, a, b = D.missao(S)
	if a then
		return a, b
	end
	if S.falou and #S.selos < 3 then
		local md
		for _, s in M.SELOS do
			if not table.find(S.selos, s.id) then
				local d = (s.x - x) ^ 2 + (s.z - z) ^ 2
				if not md or d < md then
					md, a, b = d, s.x, s.z
				end
			end
		end
	end
	return a, b
end

local tMira = 0
RunService.RenderStepped:Connect(function(dt)
	local r, h = corpo()
	PPS.Enabled = not T.ocupada() and r ~= nil and S ~= nil
	if not r then
		placa.Enabled = false
		return
	end
	if puxando then
		puxando.t += dt
		local k = math.min(1, puxando.t / puxando.v)
		local p = puxando.de:Lerp(puxando.para, k) + Vector3.new(0, math.sin(k * math.pi) * 2, 0)
		r.CFrame = CFrame.new(p) * r.CFrame.Rotation
		r.AssemblyLinearVelocity = Vector3.zero
		if k >= 1 then
			puxando = nil
		end
	end
	if travaGiro > 0 and os.clock() > travaGiro and not (segura.def and S and S.cls == "cavaleiro") then
		travaGiro = 0
		h.AutoRotate = true
	end
	-- segurar o ataque continua batendo; segurar o escudo acompanha a mira
	if segura.atq and os.clock() > proximo then
		proximo = os.clock() + 0.09
		fazer("atq")
	end
	tMira -= dt
	if segura.def and S and S.cls == "cavaleiro" and tMira <= 0 then
		tMira = 0.12
		local x, z = mira()
		envia("vira", x, z)
		virar(x, z)
	end
	h.CameraOffset = E.tremor > 0 and Vector3.new(math.random() - 0.5, math.random() - 0.5, 0) * E.tremor * 2.4 or Vector3.zero
	local x, z = M.quadrado(r.Position)
	E.onde = { x = x, z = z }
	if S then
		local a, b = destino(x, z)
		local d = a and math.sqrt((a - x) ^ 2 + (b - z) ^ 2) or 0
		placa.Enabled = d > 4 and not T.ocupada()
		if a then
			alvo.CFrame = CFrame.new(M.mundo(a, b, 9))
			seta.Text = `▼\n{math.floor(d)} passos`
		end
	end
end)
envia("pronto")
