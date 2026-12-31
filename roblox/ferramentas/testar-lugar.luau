-- Abre o arquivo montado e roda servidor e tela juntos, num Roblox de mentira:
-- lune run roblox/ferramentas/testar-lugar.luau <parte> [celular] [pasta das fotos]
local fs, luau, roblox, process, serde = require("@lune/fs"), require("@lune/luau"), require("@lune/roblox"), require("@lune/process"), require("@lune/serde")
local parte, celular, fotos = process.args[1] or "tudo", process.args[2] == "celular", process.args[3]
local Instance, Vector3, Vector2, CFrame, UDim2, Enum = roblox.Instance, roblox.Vector3, roblox.Vector2, roblox.CFrame, roblox.UDim2, roblox.Enum
local game = roblox.deserializePlace(fs.readFile("roblox/saida/CoroaPartida.rbxl"))
local falhas = 0
local function confere(ok, t) if ok then print("ok     " .. t) else falhas += 1 print("FALHA  " .. t) end end

-- ---------- relógio e tarefas ----------
local agora, dorme = 100, {}
local function retoma(co, ...)
	local r = table.pack(coroutine.resume(co, ...))
	if not r[1] then falhas += 1 print("ERRO   " .. tostring(r[2]) .. "\n" .. debug.traceback(co)) end
	return r
end
local task = {
	wait = function(t) table.insert(dorme, { em = agora + math.max(t or 0, 0.001), co = coroutine.running() }) return coroutine.yield() end,
	spawn = function(f, ...) local co = type(f) == "thread" and f or coroutine.create(f) retoma(co, ...) return co end,
	delay = function(t, f, ...) local a = table.pack(...) table.insert(dorme, { em = agora + t, co = coroutine.create(function() f(table.unpack(a)) end) }) end,
}
task.defer = task.spawn

-- ---------- sinais e o que o Roblox faz sozinho ----------
local sinais = setmetatable({}, { __mode = "k" })
local ids, prox = {}, 0
local function chave(i) local k = i:GetDebugId() return k end
local ok = pcall(function() return game:GetDebugId() end)
local tabela = {}
local function de(i) -- cada peça ganha a sua gaveta
	for _, q in tabela do if q[1] == i then return q[2] end end
	local g = {} table.insert(tabela, { i, g }) return g
end
local function sinal(nome)
	return function(i)
		local g = de(i)
		if not g[nome] then
			local l = {}
			g[nome] = { l = l, Connect = function(_, f) table.insert(l, f) return { Disconnect = function() end } end, dispara = function(...) for _, f in table.clone(l) do task.spawn(f, ...) end end }
		end
		return g[nome]
	end
end
for c, l in {
	Players = { "PlayerAdded", "PlayerRemoving" }, Player = { "CharacterAdded" }, Humanoid = { "Died" }, RunService = { "Heartbeat", "RenderStepped", "Stepped" }, RemoteEvent = { "OnServerEvent", "OnClientEvent" }, ProximityPrompt = { "Triggered" },
	UserInputService = { "InputBegan", "InputEnded", "WindowFocusReleased" }, GuiButton = { "Activated" }, GuiObject = { "InputBegan", "InputEnded" },
} do for _, n in l do roblox.implementProperty(c, n, sinal(n)) end end
local function guarda(c, n, padrao) roblox.implementProperty(c, n, function(i) local v = de(i)[n] if v == nil then return padrao end return v end, function(i, v) de(i)[n] = v end) end
guarda("Player", "xUserId", 1) guarda("Player", "xCharacter") guarda("Player", "xDisplayName", "Visitante")
guarda("Humanoid", "xMoveDirection", Vector3.zero) guarda("ProximityPromptService", "Enabled", true) guarda("BasePart", "xAssemblyLinearVelocity", Vector3.zero)
guarda("ViewportFrame", "xCurrentCamera")
local eu = Instance.new("Player") eu.Name = "Visitante"
roblox.implementProperty("Players", "xLocalPlayer", function() return eu end)
local tela = celular and Vector2.new(844, 390) or Vector2.new(1280, 720)
local cam = Instance.new("Camera")
local raio = { Origin = Vector3.new(0, 30, 200), Direction = Vector3.new(0, -0.3, -1) }
roblox.implementProperty("Workspace", "xCurrentCamera", function() return cam end)
roblox.implementProperty("Camera", "xViewportSize", function() return tela end)
roblox.implementMethod("Camera", "ViewportPointToRay", function() return raio end)
roblox.implementProperty("UserInputService", "xTouchEnabled", function() return celular end)
roblox.implementProperty("UserInputService", "xMouseEnabled", function() return not celular end)
roblox.implementProperty("UserInputService", "xGamepadEnabled", function() return false end)
roblox.implementMethod("UserInputService", "GetMouseLocation", function() return Vector2.new(600, 300) end)
roblox.implementMethod("UserInputService", "GetLastInputType", function() return Enum.UserInputType.Keyboard end)
roblox.implementMethod("StarterGui", "SetCoreGuiEnabled", function() end)
roblox.implementMethod("Instance", "WaitForChild", function(i, n) local c = i:FindFirstChild(n) assert(c, `WaitForChild ficaria esperando para sempre: {i:GetFullName()}.{n}`) return c end)
roblox.implementMethod("Instance", "GetPropertyChangedSignal", function() return { Connect = function() end } end)
roblox.implementMethod("Sound", "Play", function() end)
roblox.implementMethod("Players", "GetPlayers", function() return {} end)
local quadro = {}
roblox.implementMethod("DataModel", "BindToClose", function(_, f) de(game).fechar = f end)
roblox.implementMethod("TweenService", "Create", function(_, i, _, props)
	local l = {}
	return { Completed = { Connect = function(_, f) table.insert(l, f) end }, Play = function() task.delay(5, function() for k, v in props do i[k] = v end for _, f in l do f() end end) end }
end)
local cofre, cofreCai = {}, false
roblox.implementMethod("DataStoreService", "GetDataStore", function()
	return {
		GetAsync = function(_, k) if cofreCai then error("502: sem resposta") end return cofre[k] and serde.decode("json", cofre[k]) end,
		SetAsync = function(_, k, v) if cofreCai then error("502: sem resposta") end cofre[k] = serde.encode("json", v) end,
	}
end)
-- o que vai pela rede vira texto e volta: se algo não puder ser enviado, aparece aqui
local bytes = 0
local function rede(v) local s = serde.encode("json", v) bytes += #s return serde.decode("json", s) end
roblox.implementMethod("RemoteEvent", "FireClient", function(i, _, ...) local a = rede({ ... }) i.OnClientEvent.dispara(table.unpack(a)) end)
local function limpa(t) return t end
roblox.implementMethod("RemoteEvent", "FireServer", function(i, a, b, c) i.OnServerEvent.dispara(eu, a, b, c) end)

local carregados = {}
-- o simulador não deixa trocar propriedades que já existem: no código em teste elas ganham um "x" na frente
local TROCA = { "TouchEnabled", "MouseEnabled", "GamepadEnabled", "ViewportSize", "CurrentCamera", "LocalPlayer", "Character", "UserId", "DisplayName", "MoveDirection", "AssemblyLinearVelocity" }
local function fonte(s)
	local t = s.Source
	for _, n in TROCA do t = string.gsub(t, "%." .. n .. "%f[^%w_]", ".x" .. n) end
	t = string.gsub(t, "([ilbf])%[k%] = v\n", '%1[k] = v if k == "Font" then NOTA(%1, v.Name) end\n')
	return (string.gsub(t, "([^%w_])r%.Position%f[^%w_]", "%1r.CFrame.Position"))
end
local function roda(s)
	local env
	env = {
		game = game, workspace = game:GetService("Workspace"), script = s, task = task, warn = function(...) print("aviso  ", ...) end, print = print, Instance = Instance, Vector2 = Vector2, Vector3 = Vector3, CFrame = CFrame, Color3 = roblox.Color3, UDim = roblox.UDim, UDim2 = UDim2, Enum = Enum, TweenInfo = { new = function() return {} end }, typeof = typeof,
		NOTA = function(i, f) de(i).fonte = f end,
		os = { clock = function() return agora end, time = os.time },
		require = function(m)
			for _, q in carregados do if q[1] == m then return q[2] end end
			local r = roda(m) table.insert(carregados, { m, r }) return r
		end,
	}
	return luau.load(luau.compile(fonte(s)), { debugName = s.Name, environment = env })()
end
local RS = game:GetService("RunService")
local Players = game:GetService("Players")
local ws = game:GetService("Workspace")
local function nascer()
	local c = Instance.new("Model") c.Name = "Visitante"
	local h = Instance.new("Humanoid") h.Parent = c h.Health = 100
	for n, t in { HumanoidRootPart = Vector3.new(2, 2, 1), UpperTorso = Vector3.new(2, 1.6, 1), LeftHand = Vector3.new(1, 0.3, 1), RightHand = Vector3.new(1, 0.3, 1) } do
		local p = Instance.new("Part") p.Name = n p.Size = t p.CFrame = CFrame.new(0, 3, 132) p.Parent = c
	end
	c.Parent = ws eu.xCharacter = c
	eu.CharacterAdded.dispara(c)
	return c, h
end
local morto
local function passa(t, cada)
	local ate = agora + t
	while agora < ate do
		agora += 1 / 30
		for i = #dorme, 1, -1 do
			local d = dorme[i]
			if d and d.em <= agora then table.remove(dorme, i) retoma(d.co, 0.03) end
		end
		RS.Heartbeat.dispara(1 / 30)
		RS.RenderStepped.dispara(1 / 30)
		local h = eu.xCharacter and eu.xCharacter:FindFirstChildOfClass("Humanoid")
		if h and h.Health <= 0 then
			if not morto then morto = agora h.Died.dispara() elseif agora - morto > 4 then morto = nil eu.xCharacter:Destroy() nascer() end
		end
		if cada then cada() end
	end
end
-- ---------- fotos: a tela vira uma lista para o navegador desenhar ----------
local function foto(nome)
	if not fotos then return end
	local function c3(c) return { math.round(c.R * 255), math.round(c.G * 255), math.round(c.B * 255) } end
	local function u(v) return { v.X.Scale, v.X.Offset, v.Y.Scale, v.Y.Offset } end
	local function conta(g)
		local q = { cl = g.ClassName, n = g.Name, f = {} }
		if g:IsA("GuiObject") then
			q.pos, q.tam, q.anc, q.cor, q.tr, q.ver, q.z, q.corta = u(g.Position), u(g.Size), { g.AnchorPoint.X, g.AnchorPoint.Y }, c3(g.BackgroundColor3), g.BackgroundTransparency, g.Visible, g.ZIndex, g.ClipsDescendants
		end
		if g:IsA("TextLabel") or g:IsA("TextButton") then
			q.t, q.tt, q.tc, q.fonte, q.xa, q.ya, q.to, q.mv = g.Text, g.TextSize, c3(g.TextColor3), de(g).fonte or "GothamMedium", g.TextXAlignment.Name, g.TextYAlignment.Name, g.TextStrokeTransparency, g:IsA("TextLabel") and g.MaxVisibleGraphemes or -1
		end
		if g:IsA("UIStroke") then q.esp, q.cor = g.Thickness, c3(g.Color) end
		if g:IsA("UICorner") then q.raio = { g.CornerRadius.Scale, g.CornerRadius.Offset } end
		if g:IsA("UIScale") then q.esc = g.Scale end
		if g:IsA("UIPadding") then q.dir = g.PaddingRight.Offset end
		for _, f in g:GetChildren() do table.insert(q.f, conta(f)) end
		return q
	end
	fs.writeFile(`{fotos}/{nome}{celular and "-cel" or ""}.json`, serde.encode("json", { w = tela.X, h = tela.Y, r = conta(eu.PlayerGui.Coroa) }))
end
-- o mundo 3D vira uma lista de blocos para conferir com os olhos
local function mundo3d(nome)
	if not fotos or celular then return end
	local l = {}
	for _, p in ws:GetDescendants() do
		if p:IsA("BasePart") and p.Transparency < 0.95 and not string.find(p:GetFullName(), "Visitante") then
			local m = p:FindFirstChildOfClass("SpecialMesh")
			table.insert(l, { p.ClassName == "WedgePart" and "w" or p:IsA("Part") and p.Shape.Name or "Block", { p.CFrame:GetComponents() }, { p.Size.X, p.Size.Y, p.Size.Z }, "#" .. p.Color:ToHex(), p.Transparency, p.Material.Name == "Neon" and 1 or 0, p.Name })
		end
	end
	fs.writeFile(`{fotos}/mundo-{nome}.json`, serde.encode("json", l))
end
local function gui() return eu.PlayerGui.Coroa end
local function visivel(g) while g and g:IsA("GuiObject") do if not g.Visible then return false end g = g.Parent end return true end
local function achar(t, onde) for _, g in (onde or gui()):GetDescendants() do if (g:IsA("TextButton") or g:IsA("TextLabel")) and string.find(g.Text, t, 1, true) and visivel(g) then return g end end end
local function clica(t) local b = achar(t) if not b or not b:IsA("TextButton") then confere(false, "botão: " .. t) return end b.Activated.dispara() end
local function tecla(k, solta) local e = { KeyCode = Enum.KeyCode[k], UserInputType = Enum.UserInputType.Keyboard } if celular then return end game:GetService("UserInputService")[solta and "InputEnded" or "InputBegan"].dispara(e, false) end
local function toque(id) local b = gui().Botoes.Acoes:FindFirstChild(id) b.InputBegan.dispara({ UserInputType = Enum.UserInputType.Touch }) b.InputEnded.dispara({ UserInputType = Enum.UserInputType.Touch }) end
local function usa(acao, dado) for _, p in ws.Mapa:GetDescendants() do if p.Name == "Ponto" and p:GetAttribute("Acao") == acao and (not dado or p:GetAttribute("Dado") == dado) then p.ProximityPrompt.Triggered.dispara(eu) return end end error("ponto " .. acao) end

-- ---------- começa ----------
Instance.new("Folder", eu)
local pg = Instance.new("Folder") pg.Name = "PlayerGui" pg.Parent = eu
local D = roda(game.ReplicatedStorage.Comum.Dados)
local M = roda(game.ReplicatedStorage.Comum.Mapa)
if parte == "volta" then
	local S = D.novo() S.cls, S.el, S.nivel, S.moedas, S.itens, S.eq.arma, S.selos, S.falou, S.feitos, S.cp, S.pts = "barbaro", "dragao", 12, 340, { "machadoc", "pele" }, "machadoc", { "B", "C", "E" }, true, { "b1", "b3" }, "mata", 6 S.st.forca, S.st.vital, S.st.elem, S.arma, S.pocoes = 10, 10, 7, 2, 5
	cofre.j_1 = serde.encode("json", S)
elseif parte == "semcofre" then
	cofreCai = true
end
roda(game.ServerScriptService.Servidor.Principal)
nascer()
Players.PlayerAdded.dispara(eu)
roda(game.StarterPlayer.StarterPlayerScripts.Cliente.Cliente)
passa(0.3)
local function vaiPara(x, z) eu.xCharacter.HumanoidRootPart.CFrame = CFrame.new(M.mundo(x, z, 3)) passa(0.2) end
local function fechaFala() local n = 0 while gui().Conversa.Visible and n < 40 do n += 1 clica("Continuar") passa(0.1) end end
local function ficha() return serde.decode("json", cofre.j_1) end

if parte == "tudo" or parte == "telas" then
	confere(achar("ESCOLHA SUA CLASSE") ~= nil, "abre na escolha da classe")
	foto("1-classe")
	local vistos = {}
	for i = 1, 5 do vistos[achar("Quero ser").Text] = true if i == 5 then foto("1-classe5") end for _, b in gui().Inicio.Caixa:GetChildren() do if b:IsA("TextButton") and b.Position.X.Offset > 800 then b.Activated.dispara() break end end passa(0.1) end
	local n = 0 for _ in vistos do n += 1 end confere(n == 5, "a seta passa pelas 5 classes")
	clica("Quero ser Cavaleiro") confere(achar("Tem certeza") ~= nil, "pede confirmação") clica("Tem certeza") passa(0.2)
	confere(achar("ROLETA DO ELEMENTO") ~= nil, "abre a roleta") foto("2-roleta")
	clica("Girar a roleta") passa(6) confere(achar("Entrar no mundo") ~= nil, "a roleta para e mostra o elemento") foto("3-elemento")
	clica("Entrar no mundo") passa(0.5)
	confere(gui().Hud.Visible and not gui().Inicio.Visible, "entra no mundo")
	confere(achar("130 / 130", gui().Hud) ~= nil or achar("145 / 145", gui().Hud) ~= nil, "vida do cavaleiro na barra")
	confere(eu.xCharacter:FindFirstChild("ArmaCoroa") ~= nil and eu.xCharacter:FindFirstChild("RoupaCoroa") ~= nil, "arma na mão e capa nas costas")
	confere(math.abs(eu.xCharacter.Humanoid.WalkSpeed - 17.2) < 1.8, "velocidade de andar " .. eu.xCharacter.Humanoid.WalkSpeed)
	passa(1) foto("4-hud") mundo3d("vila")
	usa("mirta") passa(3) foto("5-conversa") fechaFala() passa(0.2)
	confere(achar("Quebre os selos da floresta (0 de 3)") ~= nil, "missão mudou depois da Mirta")
	usa("placa") passa(0.2) fechaFala() usa("tico") passa(0.2) fechaFala() usa("ravi") passa(0.2) fechaFala()
	usa("gato") passa(0.2) fechaFala() usa("tico") passa(0.2) fechaFala() passa(0.2)
	confere(achar("40", gui().Hud.Canto) ~= nil, "o gato rende 40 moedas")
	for i = 1, 6 do usa("bau", "b" .. i) passa(0.1) fechaFala() end usa("bau", "b6") passa(0.2)
	confere(not gui().Conversa.Visible and achar("65", gui().Hud.Canto) ~= nil, "baús abrem uma vez só")
	vaiPara(33, 74) usa("dalia") passa(0.2) fechaFala() passa(0.2) confere(achar("LOJINHA") ~= nil, "a loja abre depois da conversa") foto("6-loja")
	clica("Armas") passa(0.1) foto("7-armas") for _, b in gui().Janelas:GetDescendants() do if b:IsA("TextButton") and b.Text == "45" then b.Activated.dispara() break end end passa(0.3) confere(achar("Em uso") ~= nil and achar("20", gui().Janelas) ~= nil, "compra e já usa a arma")
	clica("Poções") passa(0.1) for _, b in gui().Janelas:GetDescendants() do if b:IsA("TextButton") and b.Text == "12" then b.Activated.dispara() break end end passa(0.3) clica("X") passa(0.1) confere(not gui().Janelas.Visible, "o X fecha")
	clica("Menu") passa(0.1) foto("8-mochila") clica("Golpes") passa(0.1) foto("9-golpes") clica("Atributos") passa(0.1) foto("10-atributos") clica("X")
	vaiPara(16, 74) usa("forja") passa(0.2) foto("11-forja") clica("X")
	usa("descansar") passa(1) confere(cofre.j_1 ~= nil and #ficha().feitos == 6 and ficha().gato == 3, "progresso salvo")
end
if parte == "tudo" or parte == "luta" then
	if parte == "luta" then clica("Quero ser") clica("Tem certeza") passa(0.2) clica("Girar") passa(6) clica("Entrar") passa(0.3) usa("mirta") passa(0.2) fechaFala() end
	-- entra na floresta e luta de verdade, com os botões
	local ini = #game.Workspace.Monstros:GetChildren()
	vaiPara(23, 48) passa(0.6) confere(#ws.Monstros:GetChildren() > 0, "monstros aparecem na floresta") foto("12-luta") mundo3d("mata")
	local t0, viu, maxP = 0, 0, 0
	passa(45, function()
		local h, r = eu.xCharacter:FindFirstChildOfClass("Humanoid"), eu.xCharacter.HumanoidRootPart
		if h.Health <= 0 then return end
		local md, al = 1e9, nil
		for _, m in ws.Monstros:GetChildren() do local s = m:FindFirstChild("Sombra") if s then local p = s.CFrame.Position local d = (Vector3.new(p.X, 3, p.Z) - r.CFrame.Position).Magnitude if d < md then md, al = d, p end end end
		viu = math.max(viu, #ws.Monstros:GetChildren()) maxP = math.max(maxP, #ws.Efeitos:GetChildren())
		if al then
			local p, q = r.CFrame.Position, Vector3.new(al.X, 3, al.Z)
			if md > 5 then r.CFrame = CFrame.lookAt(p + (q - p).Unit * 17 / 30, q) end
			de(h).xMoveDirection = (q - p).Unit
			raio = { Origin = Vector3.new(al.X, 40, al.Z), Direction = Vector3.new(0, -1, 0) }
			t0 += 1
			if t0 % 6 == 0 then if celular then toque("atq") else game:GetService("UserInputService").InputBegan.dispara({ KeyCode = Enum.KeyCode.World0, UserInputType = Enum.UserInputType.MouseButton1 }, false) game:GetService("UserInputService").InputEnded.dispara({ KeyCode = Enum.KeyCode.World0, UserInputType = Enum.UserInputType.MouseButton1 }, false) end end
			if t0 % 90 == 0 then if celular then toque("pod") else tecla("Q") tecla("Q", true) end end
			if t0 % 200 == 0 then if celular then toque("esp") toque("def") else tecla("R") tecla("R", true) tecla("LeftShift") tecla("LeftShift", true) end end
		end
	end)
	usa("descansar") passa(1)
	local f = ficha() print(`       nível {f.nivel}, xp {f.xp}, moedas {f.moedas}, até {viu} monstros e {maxP} efeitos na tela, {math.floor(bytes / (agora - 100) / 1024 * 10) / 10} KB/s`)
	confere(f.nivel >= 2 or f.xp > 0, "ganha experiência lutando")
	-- morrer e voltar
	eu.xCharacter.Humanoid.Health = 0 passa(1) foto("13-queda") confere(gui().Queda.Visible, "avisa que caiu") passa(5) confere(not gui().Queda.Visible and eu.xCharacter.Humanoid.Health > 50, "levanta com vida cheia")
	confere(eu.xCharacter:FindFirstChild("ArmaCoroa") ~= nil, "continua com a arma")
end
if parte == "volta" then
	confere(gui().Hud.Visible and not gui().Inicio.Visible, "quem já tem personagem entra direto")
	confere(achar("340", gui().Hud.Canto) ~= nil and achar("12", gui().Hud.Barras) ~= nil, "nível e moedas voltam")
	confere(ws.Mapa.Barreiras.PortaoArena.CanCollide == false, "com 3 selos o portão abre")
	local _, z = M.quadrado(eu.xCharacter.HumanoidRootPart.CFrame.Position) confere(math.abs(z - 37) < 2, "volta no altar da floresta")
	vaiPara(24, 13.5) passa(1) confere(gui().Hud.Alto:GetChildren()[2] ~= nil and achar("Árvore Ancestral: fraca", gui().Hud) ~= nil, "a Árvore desperta e mostra a vida") foto("14-chefe") mundo3d("arena")
	local t = 0
	passa(300, function()
		t += 1 if gui().Janelas.Visible then return end
		local r = eu.xCharacter.HumanoidRootPart
		if eu.xCharacter.Humanoid.Health <= 0 then return end
		if ficha().chefe == 0 and select(2, M.quadrado(r.CFrame.Position)) > 16 then r.CFrame = CFrame.new(M.mundo(24, 13, 3)) end
		-- foge dos círculos vermelhos, como um jogador atento
		if t % 10 == 0 then
			local px, pz = M.quadrado(r.CFrame.Position)
			local melhor, md = { 24, 11.4 }, 1e9
			for _, x in { 24, 23, 25, 22, 26 } do for _, z in { 11.4, 12.2, 15 } do
				local ruim = math.abs(x - 24) * 0.5 + math.abs(z - 11.4) * 2
				for _, d in ws.Efeitos:GetChildren() do if d.Name == "Disco" and string.lower(d.Color:ToHex()) == "ff3b3b" then local a, b = M.quadrado(d.CFrame.Position) if math.sqrt((a - x) ^ 2 + (b - z) ^ 2) < d.Size.Y / 8 + 0.4 then ruim += 100 end end end
				if ruim < md then melhor, md = { x, z }, ruim end
			end end
			r.CFrame = CFrame.new(M.mundo(melhor[1], melhor[2], 3))
		end
		de(eu.xCharacter.Humanoid).xMoveDirection = Vector3.new(0, 0, -1)
		raio = { Origin = Vector3.new(0, 40, -152), Direction = Vector3.new(0, -1, 0) }
		if t % 5 == 0 then if celular then toque("atq") else tecla("ButtonR2") tecla("ButtonR2", true) end end
		if t % 20 == 0 and eu.xCharacter.Humanoid.Health < 100 then if celular then toque("poc") else tecla("One") tecla("One", true) end end
		if t % 80 == 0 then if celular then toque("pod") toque("esp") else tecla("Q") tecla("Q", true) tecla("R") tecla("R", true) end end
	end)
	confere(achar("PRIMEIRO FRAGMENTO") ~= nil, "vencer a Árvore mostra o fragmento") foto("15-vitoria")
	if achar("X") then clica("X") end usa("mirta") passa(0.2) fechaFala()
	Players.PlayerRemoving.dispara(eu) passa(1) confere(ficha().chefe >= 1 and table.find(ficha().feitos, "mirta") ~= nil, "sair salva tudo")
	confere(pcall(function() task.spawn(de(game).fechar) passa(1) end), "fechar o servidor não quebra")
end
if parte == "semcofre" then
	passa(12) confere(achar("ESCOLHA SUA CLASSE") ~= nil, "sem o cofre o jogo abre mesmo assim")
	clica("Quero ser") clica("Tem certeza") passa(0.2) clica("Girar") passa(6) clica("Entrar") passa(3.5)
	confere(achar("não está sendo salvo") ~= nil, "avisa que não está salvando") cofreCai = false usa("descansar") passa(3) confere(cofre.j_1 == nil, "não grava por cima de um progresso que não leu")
end
if parte == "trapaca" then
	local A = game.ReplicatedStorage.Remotos.Acao
	for _, a in { { "classe", "chefão" }, { "classe", 5 }, { "entrar" }, { "forja" }, { "compra", "montante" }, { nil }, { 7 }, { "atq", 0 / 0, 1 }, { "pontos", { forca = 99 } }, { "__index" } } do A.OnServerEvent.dispara(eu, a[1], a[2], a[3]) end passa(1.2)
	clica("Quero ser") clica("Tem certeza") passa(0.2) A.OnServerEvent.dispara(eu, "classe", "mago") passa(0.2) clica("Girar") passa(6) clica("Entrar") passa(0.3)
	for _, a in { { "compra", "montante" }, { "compra", "varinha" }, { "forja" }, { "equipa", "arma", "montante" }, { "equipa", "x", "" }, { "pontos", { forca = 99, vital = -4, elem = 0.5 } }, { "atq", 1 / 0, 0 }, { "atq", "a", {} }, { "gosma" } } do A.OnServerEvent.dispara(eu, a[1], a[2], a[3]) end
	vaiPara(24, 12) passa(0.5) local _, z = M.quadrado(eu.xCharacter.HumanoidRootPart.CFrame.Position) confere(z > 19, "sem os selos ninguém fica na arena")
	usa("descansar") passa(1) local f = ficha() confere(f.cls == "cavaleiro" and #f.itens == 0 and f.st.forca == 0 and f.arma == 0 and f.moedas == 0, "pedidos falsos não rendem nada")
end
print(falhas == 0 and "TUDO CERTO" or falhas .. " falhas")
process.exit(falhas == 0 and 0 or 1)
