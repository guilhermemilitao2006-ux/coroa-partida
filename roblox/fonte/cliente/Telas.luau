-- Todas as telas: escolha da classe, roleta do elemento, barras, botões, conversa, menu, loja e forja.
local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local UIS = game:GetService("UserInputService")
local RunService = game:GetService("RunService")
local comum = game:GetService("ReplicatedStorage"):WaitForChild("Comum")
local D = require(comum:WaitForChild("Dados"))
local Icones = require(comum:WaitForChild("Icones"))
local Armas = require(comum:WaitForChild("Armas"))
local E = require(script.Parent:WaitForChild("Efeitos"))
local hex = E.hex
local eu = Players.LocalPlayer
local T = { aberta = nil }
local S, envia
local TINTA, CREME, OURO, PAPEL, ROXO, VERDE = "#241a30", "#fff8e6", "#ffc83a", "#f0dfb8", "#4a3a6e", "#4caf50"
local TIT, NEG, TXT = Enum.Font.Arcade, Enum.Font.GothamBold, Enum.Font.GothamMedium
local toque = UIS.TouchEnabled and not UIS.MouseEnabled

local function novo(classe, pai, props)
	local i = Instance.new(classe)
	for k, v in props or {} do
		i[k] = v
	end
	i.Parent = pai
	return i
end
local U, V2 = UDim2.fromOffset, Vector2.new
local gui = novo("ScreenGui", nil, { Name = "Coroa", ResetOnSpawn = false, ZIndexBehavior = Enum.ZIndexBehavior.Sibling, DisplayOrder = 5 })
gui.Parent = eu:WaitForChild("PlayerGui")
-- tudo cresce ou encolhe junto com a tela
local escalas = {}
local function escalar(q)
	table.insert(escalas, novo("UIScale", q, {}))
end
local function medir()
	local v = workspace.CurrentCamera.ViewportSize
	local k = math.clamp(math.min(v.X / 1100, (v.Y - 40) / 560), 0.66, 1.3)
	for _, e in escalas do
		e.Scale = k
	end
	T.escala = k
end

local function quadro(pai, x, y, w, h, cor, props)
	local f = novo("Frame", pai, { Position = U(x, y), Size = U(w, h), BackgroundColor3 = hex(cor or CREME), BorderSizePixel = 0 })
	for k, v in props or {} do
		f[k] = v
	end
	return f
end
local function borda(q, raio, cor, esp)
	novo("UICorner", q, { CornerRadius = UDim.new(0, raio or 8) })
	if cor then
		novo("UIStroke", q, { Color = hex(cor), Thickness = esp or 3, ApplyStrokeMode = Enum.ApplyStrokeMode.Border })
	end
	return q
end
local function texto(pai, x, y, w, h, t, tam, cor, props)
	local l = novo("TextLabel", pai, { Position = U(x, y), Size = U(w, h), BackgroundTransparency = 1, Text = t, TextSize = tam or 16, TextColor3 = hex(cor or TINTA), Font = TXT, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Center })
	for k, v in props or {} do
		l[k] = v
	end
	return l
end
local function icone(pai, nome, x, y, tam)
	local I = Icones[nome]
	local f = novo("Frame", pai, { Name = "Icone", Position = U(x, y), Size = U(tam, tam), BackgroundTransparency = 1 })
	if not I then
		return f
	end
	local n = math.max(I.w, I.h)
	local q, ox, oy = tam / n, (n - I.w) / 2, (n - I.h) / 2
	for _, l in I.f do
		novo("Frame", f, { Position = U((l[2] + ox) * q, (l[1] + oy) * q), Size = U(l[3] * q + 0.4, q + 0.4), BackgroundColor3 = hex(l[4]), BorderSizePixel = 0 })
	end
	return f
end
local function botao(pai, x, y, w, h, t, cor, faz, props)
	local b = novo("TextButton", pai, { Position = U(x, y), Size = U(w, h), BackgroundColor3 = hex(cor or OURO), Text = t, TextSize = 18, Font = NEG, TextColor3 = hex(TINTA), AutoButtonColor = true, BorderSizePixel = 0, TextWrapped = true })
	borda(b, 8, TINTA, 3)
	for k, v in props or {} do
		b[k] = v
	end
	b.Activated:Connect(function()
		E.som("clique")
		faz(b)
	end)
	return b
end
local function limpar(q)
	for _, c in q:GetChildren() do
		if not c:IsA("UICorner") and not c:IsA("UIStroke") and not c:IsA("UIScale") then
			c:Destroy()
		end
	end
end

-- ---------- fundo escuro e janelas ----------
local function camada(nome, ordem)
	local f = novo("Frame", gui, { Name = nome, Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, ZIndex = ordem, Visible = false })
	return f
end
local hud = camada("Hud", 1)
local botoes = camada("Botoes", 2)
local conversa = camada("Conversa", 4)
local janelas = camada("Janelas", 5)
local inicio = camada("Inicio", 6)
novo("Frame", janelas, { Name = "Escuro", Size = UDim2.new(1, 0, 1, 80), Position = U(0, -80), BackgroundColor3 = hex(TINTA), BackgroundTransparency = 0.45, BorderSizePixel = 0, Active = true })
novo("Frame", inicio, { Name = "Escuro", Size = UDim2.new(1, 0, 1, 80), Position = U(0, -80), BackgroundColor3 = hex("#1a1228"), BackgroundTransparency = 0.12, BorderSizePixel = 0, Active = true })
local function centro(pai, w, h, cor)
	local f = novo("Frame", pai, { Name = "Caixa", AnchorPoint = V2(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = U(w, h), BackgroundColor3 = hex(cor or CREME), BorderSizePixel = 0, Active = true })
	borda(f, 12, TINTA, 4)
	escalar(f)
	return f
end
local caixa = centro(janelas, 760, 470)
local function ocupada()
	return T.aberta ~= nil or conversa.Visible or inicio.Visible
end
T.ocupada = ocupada
local function fechar()
	T.aberta = nil
	janelas.Visible = false
end
T.fechar = fechar
-- título, moedas e o X, iguais em todas as janelas
local function topo(titulo, abas, atual)
	limpar(caixa)
	local t = quadro(caixa, 0, 0, 760, 56, ROXO)
	borda(t, 12)
	quadro(t, 0, 28, 760, 28, ROXO)
	texto(t, 22, 0, 420, 56, titulo, 22, "#ffffff", { Font = TIT })
	icone(t, "moeda", 556, 14, 28)
	texto(t, 592, 0, 90, 56, tostring(S and S.moedas or 0), 20, OURO, { Font = NEG })
	botao(t, 700, 8, 48, 40, "X", "#ff7a7a", fechar, { TextColor3 = hex("#ffffff") })
	for i, a in abas or {} do
		local sel = a[1] == atual
		botao(caixa, 22 + (i - 1) * 152, 70, 142, 38, a[2], sel and OURO or PAPEL, function()
			T.abre(a[1])
		end, { TextSize = 16 })
	end
end

-- ---------- barras da parte de baixo ----------
local barras = novo("Frame", hud, { Name = "Barras", AnchorPoint = V2(0.5, 1), Position = UDim2.new(0.5, 0, 1, toque and -10 or -84), Size = U(440, 62), BackgroundTransparency = 1 })
escalar(barras)
local function barra(x, y, w, h, cor, fundo)
	local f = borda(quadro(barras, x, y, w, h, fundo or "#3a2a48"), 6, TINTA, 3)
	local v = borda(quadro(f, 0, 0, w, h, cor), 6)
	local t = texto(f, 0, 0, w, h, "", 14, "#ffffff", { Font = NEG, TextXAlignment = Enum.TextXAlignment.Center, TextStrokeTransparency = 0.4, ZIndex = 3 })
	return function(k, s)
		v.Size = U(math.max(0, w * math.clamp(k, 0, 1)), h)
		v.Visible = k > 0.005
		t.Text = s or ""
	end
end
local vida, energia = barra(0, 6, 190, 24, "#f0485a"), barra(250, 6, 190, 24, "#4a9aff")
local xp = barra(0, 40, 440, 12, "#7ddc4a")
local nivel = borda(quadro(barras, 197, -4, 46, 40, OURO), 10, TINTA, 3)
local nivelT = texto(nivel, 0, 0, 46, 40, "1", 20, TINTA, { Font = TIT, TextXAlignment = Enum.TextXAlignment.Center })

-- missão e avisos no alto; a vida do chefe aparece embaixo da missão
local alto = novo("Frame", hud, { Name = "Alto", AnchorPoint = V2(0.5, 0), Position = UDim2.new(0.5, 0, 0, 6), Size = U(520, 130), BackgroundTransparency = 1 })
escalar(alto)
local missao = borda(quadro(alto, 60, 0, 400, 34, TINTA, { BackgroundTransparency = 0.25 }), 10)
local missaoT = texto(missao, 10, 0, 380, 34, "", 15, "#ffffff", { TextXAlignment = Enum.TextXAlignment.Center, Font = NEG })
local chefe = quadro(alto, 40, 40, 440, 34, TINTA, { BackgroundTransparency = 1, Visible = false })
local chefeN = texto(chefe, 0, -4, 440, 18, "Árvore Ancestral", 14, "#ffffff", { TextXAlignment = Enum.TextXAlignment.Center, Font = NEG, TextStrokeTransparency = 0.3 })
local chefeB = borda(quadro(chefe, 0, 18, 440, 12, "#3a2a48"), 6, TINTA, 3)
local chefeV = borda(quadro(chefeB, 0, 0, 440, 12, "#b06af0"), 6)
local avisoQ = borda(quadro(alto, 60, 82, 400, 36, CREME, { Visible = false }), 10, TINTA, 3)
local avisoT = texto(avisoQ, 8, 0, 384, 36, "", 15, TINTA, { TextXAlignment = Enum.TextXAlignment.Center, Font = NEG })
local filaAviso, mostrando = {}, false
function T.aviso(t)
	table.insert(filaAviso, t)
	if mostrando then
		return
	end
	mostrando = true
	task.spawn(function()
		while #filaAviso > 0 do
			avisoT.Text = table.remove(filaAviso, 1)
			avisoQ.Visible = true
			task.wait(2.6)
			avisoQ.Visible = false
			task.wait(0.15)
		end
		mostrando = false
	end)
end

-- menu e moedas no canto direito de cima
local canto = novo("Frame", hud, { Name = "Canto", AnchorPoint = V2(1, 0), Position = UDim2.new(1, -12, 0, 6), Size = U(150, 90), BackgroundTransparency = 1 })
escalar(canto)
local menuB = botao(canto, 40, 0, 110, 40, "Menu", OURO, function()
	T.abre(S and S.pts > 0 and "atributos" or "mochila")
end)
icone(menuB, "mochila", 8, 8, 24)
menuB.TextXAlignment = Enum.TextXAlignment.Right
novo("UIPadding", menuB, { PaddingRight = UDim.new(0, 12) })
local ponta = borda(quadro(canto, 134, -6, 24, 24, "#ff4a5a", { Visible = false, ZIndex = 4 }), 12, TINTA, 2)
local pontaT = texto(ponta, 0, 0, 24, 24, "", 13, "#ffffff", { Font = NEG, TextXAlignment = Enum.TextXAlignment.Center })
local moeQ = borda(quadro(canto, 40, 48, 110, 28, TINTA, { BackgroundTransparency = 0.25 }), 8)
icone(moeQ, "moeda", 8, 4, 20)
local moeT = texto(moeQ, 34, 0, 70, 28, "0", 16, OURO, { Font = NEG })
if not toque then
	texto(canto, 2, 8, 34, 24, "M", 14, "#ffffff", { Font = NEG, TextXAlignment = Enum.TextXAlignment.Center, TextStrokeTransparency = 0.4 })
end

-- ---------- botões de ação ----------
T.solta, T.aperta = function() end, function() end
local ICO_DEF = { cavaleiro = "escudo", barbaro = "grito" }
local ARMA = { cavaleiro = "espada", mago = "cajado", arqueira = "arco", ladino = "adaga", barbaro = "machado" }
local ACOES = {
	{ id = "atq", tecla = "Clique", cx = 152, cy = 62, t = 86 },
	{ id = "def", tecla = "Shift", cx = 238, cy = 48, t = 62 },
	{ id = "pod", tecla = "Q", cx = 214, cy = 122, t = 64 },
	{ id = "esp", tecla = "R", cx = 134, cy = 150, t = 64 },
	{ id = "poc", tecla = "1", cx = 58, cy = 134, t = 52 },
	{ id = "azul", tecla = "2", cx = 58, cy = 196, t = 52 },
}
local bt = {}
local painelB = novo("Frame", botoes, { Name = "Acoes", BackgroundTransparency = 1, AnchorPoint = toque and V2(1, 1) or V2(0.5, 1), Position = toque and UDim2.fromScale(1, 1) or UDim2.new(0.5, 0, 1, -10), Size = toque and U(300, 260) or U(420, 64) })
escalar(painelB)
local function montarBotoes()
	limpar(painelB)
	for i, a in ACOES do
		local lado = toque and a.t or 60
		local b = novo("TextButton", painelB, { Name = a.id, Text = "", AutoButtonColor = false, BackgroundColor3 = hex(a.id == "atq" and CREME or PAPEL), BackgroundTransparency = toque and 0.15 or 0, Size = U(lado, lado), AnchorPoint = V2(0.5, 0.5), BorderSizePixel = 0, Position = toque and UDim2.new(1, -a.cx, 1, -a.cy) or U(35 + (i - 1) * 70, 32), ClipsDescendants = true })
		borda(b, toque and lado / 2 or 10, TINTA, 3)
		local nome = a.id == "atq" and ARMA[S.cls] or a.id == "def" and (ICO_DEF[S.cls] or "salto") or a.id == "pod" and S.el or a.id == "esp" and "estrela" or a.id == "poc" and "pocao" or "azul"
		local ti = lado * 0.56
		icone(b, nome, (lado - ti) / 2, (lado - ti) / 2 - (toque and 0 or 4), ti)
		-- a sombra desce enquanto o golpe não volta
		local s = quadro(b, 0, 0, lado, 0, TINTA, { Name = "Sombra", BackgroundTransparency = 0.45, ZIndex = 3 })
		borda(s, toque and lado / 2 or 10)
		local t = texto(b, 0, lado - 18, lado, 16, toque and "" or a.tecla, 12, TINTA, { Font = NEG, TextXAlignment = Enum.TextXAlignment.Center, ZIndex = 4 })
		local n = texto(b, lado - 26, toque and 4 or 0, 22, 18, "", 14, TINTA, { Font = NEG, TextXAlignment = Enum.TextXAlignment.Center, ZIndex = 4 })
		b.InputBegan:Connect(function(e)
			if e.UserInputType == Enum.UserInputType.Touch or e.UserInputType == Enum.UserInputType.MouseButton1 then
				b.BackgroundColor3 = hex(OURO)
				T.aperta(a.id)
			end
		end)
		b.InputEnded:Connect(function(e)
			if e.UserInputType == Enum.UserInputType.Touch or e.UserInputType == Enum.UserInputType.MouseButton1 then
				b.BackgroundColor3 = hex(a.id == "atq" and CREME or PAPEL)
				T.solta(a.id)
			end
		end)
		bt[a.id] = { b = b, s = s, n = n, t = t, lado = lado }
	end
end
local function sombra(id, k)
	local q = bt[id]
	if q then
		q.s.Size = U(q.lado, q.lado * math.clamp(k, 0, 1))
	end
end

-- ---------- o que chega do servidor ----------
local ultimoEu
function T.eu(l)
	ultimoEu = l
	vida(l[1] / l[2], l[9] > 0 and `{l[1]} + {l[9]}` or `{l[1]} / {l[2]}`)
	energia(l[3] / l[4], `{l[3]} / {l[4]}`)
	if S and S.cls ~= "" then
		sombra("def", l[6] / D.ESPERA_DEF[S.cls])
		sombra("pod", l[3] < D.CUSTO_PODER and 1 - l[3] / D.CUSTO_PODER or l[7] / 0.6)
		sombra("esp", S.nivel < D.NIVEL_ESPECIAL and 1 or 1 - l[5] / 100)
	end
end
function T.chefe(c)
	chefe.Visible = c[1] == 1
	if c[1] == 1 then
		chefeV.Size = U(440 * math.clamp(c[2], 0, 1), 12)
		local F = D.FASES[c[3]]
		chefeV.BackgroundColor3 = hex(F.cor)
		chefeN.Text = `Árvore Ancestral: fraca contra {F.fraco == "agua" and "água" or F.fraco}`
	end
end
function T.ficha(s)
	S = s
	if S.cls == "" or S.el == "" then
		return
	end
	local troca = T.montada ~= S.cls .. S.el
	if troca then
		T.montada = S.cls .. S.el
		montarBotoes()
	end
	nivelT.Text = tostring(S.nivel)
	local p = D.xpProx(S.nivel)
	xp(S.nivel >= D.NIVEL_MAX and 1 or S.xp / p, "")
	moeT.Text = tostring(S.moedas)
	ponta.Visible = S.pts > 0
	pontaT.Text = S.pts > 99 and "99" or tostring(S.pts)
	bt.poc.n.Text, bt.azul.n.Text = tostring(S.pocoes), tostring(S.azuis)
	missaoT.Text = (D.missao(S))
	if ultimoEu then
		T.eu(ultimoEu)
	end
	if T.aberta then
		T.abre(T.aberta, true)
	end
end

-- ---------- conversa ----------
local balao = novo("Frame", conversa, { Name = "Caixa", AnchorPoint = V2(0.5, 1), Position = UDim2.new(0.5, 0, 1, -16), Size = U(660, 148), BackgroundColor3 = hex(CREME), BorderSizePixel = 0, Active = true })
borda(balao, 12, TINTA, 4)
escalar(balao)
local quemQ = borda(quadro(balao, 18, -20, 240, 36, OURO), 8, TINTA, 3)
local quemT = texto(quemQ, 0, 0, 240, 36, "", 16, TINTA, { Font = NEG, TextXAlignment = Enum.TextXAlignment.Center })
local falaT = texto(balao, 24, 24, 612, 74, "", 18, TINTA, { TextYAlignment = Enum.TextYAlignment.Top })
local linhas, vezF, abreDepois = {}, 1, ""
local function linha()
	falaT.Text = linhas[vezF]
	falaT.MaxVisibleGraphemes = 0
	local meu, n = vezF, utf8.len(linhas[vezF]) or #linhas[vezF]
	local lista = linhas
	task.spawn(function()
		local k = 0
		while k < n and conversa.Visible and meu == vezF and lista == linhas and falaT.MaxVisibleGraphemes >= 0 do
			k += 2
			falaT.MaxVisibleGraphemes = k
			task.wait(0.02)
		end
		if meu == vezF and lista == linhas then
			falaT.MaxVisibleGraphemes = -1
		end
	end)
end
local function proxima()
	if falaT.MaxVisibleGraphemes >= 0 then -- primeiro toque completa a frase
		falaT.MaxVisibleGraphemes = -1
		return
	end
	vezF += 1
	if vezF > #linhas then
		conversa.Visible = false
		if abreDepois ~= "" then
			T.abre(abreDepois)
		end
	else
		linha()
	end
end
T.proxima = proxima
local continuar = botao(balao, 500, 102, 142, 36, "Continuar", OURO, proxima, { TextSize = 16 })
function T.fala(nome, l, abre)
	fechar()
	linhas, vezF, abreDepois = l, 1, abre
	quemT.Text = nome
	conversa.Visible = true
	linha()
end
function T.conversando()
	return conversa.Visible
end

-- ---------- atributos ----------
local pend = {}
local function telaAtributos()
	local usados = 0
	for _, n in pend do
		usados += n
	end
	local resta = S.pts - usados
	texto(caixa, 26, 116, 460, 30, resta == 1 and "1 ponto para distribuir" or `{resta} pontos para distribuir`, 17, TINTA, { Font = NEG })
	local ico = { forca = "espada", vital = "vida", espirito = "cajado", elem = "estrela", agil = "bota", sorte = "alvo" }
	for i, a in D.ATRIB do
		local x, y = 22 + ((i - 1) % 2) * 364, 152 + math.floor((i - 1) / 2) * 82
		local n = S.st[a.id] + (pend[a.id] or 0)
		local q = borda(quadro(caixa, x, y, 352, 74, (pend[a.id] or 0) > 0 and "#fff0b0" or PAPEL), 8, "#c8b488", 2)
		icone(q, ico[a.id], 12, 19, 36)
		texto(q, 60, 8, 180, 22, a.nome, 17, TINTA, { Font = NEG })
		texto(q, 60, 30, 186, 38, a.ver(D.valePts(a.id, n)) .. (n >= a.max and ". No máximo" or n >= a.meio and ". O próximo vale metade" or ""), 13, "#5a4a68", { TextYAlignment = Enum.TextYAlignment.Top })
		botao(q, 248, 19, 34, 36, "-", (pend[a.id] or 0) > 0 and "#ffb0a0" or "#d8ccb0", function()
			if (pend[a.id] or 0) > 0 then
				pend[a.id] -= 1
				T.abre("atributos", true)
			end
		end)
		texto(q, 282, 19, 30, 36, tostring(n), 17, TINTA, { Font = NEG, TextXAlignment = Enum.TextXAlignment.Center })
		botao(q, 312, 19, 34, 36, "+", resta > 0 and n < a.max and "#a8e08a" or "#d8ccb0", function()
			if resta > 0 and n < a.max then
				pend[a.id] = (pend[a.id] or 0) + 1
				T.abre("atributos", true)
			end
		end)
	end
	if usados > 0 then
		botao(caixa, 384, 408, 170, 44, "Cancelar", PAPEL, function()
			pend = {}
			T.abre("atributos", true)
		end)
		botao(caixa, 566, 408, 172, 44, "Confirmar", VERDE, function()
			envia("pontos", pend)
			pend = {}
		end, { TextColor3 = hex("#ffffff") })
	else
		texto(caixa, 26, 408, 700, 40, resta > 0 and "Use o + para escolher e depois confirme." or "Suba de nível para ganhar mais 3 pontos.", 15, "#5a4a68")
	end
end

-- ---------- mochila ----------
local function telaMochila()
	local C, El = D.CLASSES[S.cls], D.ELEM[S.el]
	local q = borda(quadro(caixa, 22, 122, 250, 328, PAPEL), 8, "#c8b488", 2)
	icone(q, ARMA[S.cls], 16, 16, 44)
	texto(q, 70, 12, 176, 26, C.nome, 20, TINTA, { Font = NEG })
	texto(q, 70, 38, 176, 20, `Nível {S.nivel}`, 15, "#5a4a68")
	icone(q, S.el, 16, 72, 34)
	texto(q, 70, 68, 170, 22, El.nome .. " (" .. D.RAROS[El.r].nome .. ")", 16, TINTA, { Font = NEG })
	texto(q, 70, 90, 172, 32, El.bonus, 12, "#5a4a68", { TextYAlignment = Enum.TextYAlignment.Top })
	local n = { { "Vida", D.vidaMax(S) }, { "Ataque", math.floor(D.ataque(S) + 0.5) }, { "Poder", `{math.floor(D.poder(S) * 100 + 0.5)}%` }, { "Crítico", `{math.floor(D.critico(S) * 100 + 0.5)}%` }, { "Defesa", `{math.floor(D.bonus(S, "def") * 100 + 0.5)}%` }, { "Energia", D.energiaMax(S) } }
	for i, l in n do
		texto(q, 18, 128 + (i - 1) * 31, 120, 30, l[1], 15, "#5a4a68")
		texto(q, 130, 128 + (i - 1) * 31, 102, 30, tostring(l[2]), 16, TINTA, { Font = NEG, TextXAlignment = Enum.TextXAlignment.Right })
	end
	-- duas fileiras que arrastam para o lado
	for f, t in { { "arma", "Armas" }, { "corpo", "Roupas" } } do
		local y = 122 + (f - 1) * 168
		texto(caixa, 290, y, 300, 24, t[2], 17, TINTA, { Font = NEG })
		local r = novo("ScrollingFrame", caixa, { Position = U(288, y + 28), Size = U(450, 128), BackgroundTransparency = 1, BorderSizePixel = 0, ScrollingDirection = Enum.ScrollingDirection.X, ScrollBarThickness = 6, ScrollBarImageColor3 = hex(ROXO), CanvasSize = U(0, 0) })
		local lista = {}
		if t[1] == "arma" then
			table.insert(lista, { id = "", nome = C.arma, txt = "Sua primeira arma", ico = ARMA[S.cls] })
		end
		for _, i in D.ITENS do
			if i.tipo == t[1] and table.find(S.itens, i.id) then
				table.insert(lista, i)
			end
		end
		if #lista == 0 then
			texto(r, 4, 0, 430, 110, "Nenhuma ainda. A Dália vende na lojinha da vila.", 15, "#5a4a68")
		end
		for i, it in lista do
			local usa = S.eq[t[1]] == it.id
			local c = borda(quadro(r, 4 + (i - 1) * 150, 4, 140, 112, usa and "#fff0b0" or PAPEL), 8, usa and TINTA or "#c8b488", 2)
			icone(c, it.ico or (it.id == "cristal" and "cajado" or it.id), 52, 6, 36)
			texto(c, 6, 42, 128, 32, it.nome, 13, TINTA, { Font = NEG, TextXAlignment = Enum.TextXAlignment.Center })
			if usa and (t[1] == "arma") then
				texto(c, 6, 78, 128, 28, "Em uso", 14, "#3f8a3a", { Font = NEG, TextXAlignment = Enum.TextXAlignment.Center })
			else
				botao(c, 14, 76, 112, 28, usa and "Tirar" or "Usar", usa and PAPEL or OURO, function()
					envia("equipa", t[1], usa and "" or it.id)
				end, { TextSize = 14 })
			end
		end
		r.CanvasSize = U(8 + #lista * 150, 0)
	end
end

-- ---------- ajuda ----------
local function telaAjuda()
	local C, p = D.CLASSES[S.cls], D.poderDe(S.cls, S.el)
	local l = {
		{ ARMA[S.cls], toque and "Atacar" or "Atacar (clique)", "Segure para continuar batendo. Mire com " .. (toque and "o lado para onde você anda." or "o mouse.") },
		{ ICO_DEF[S.cls] or "salto", C.defesa .. (toque and "" or " (Shift)"), C.dicaDef },
		{ S.el, p[1] .. (toque and "" or " (Q)"), p[2] .. " Gasta 35 de energia." },
		{ "estrela", C.especial .. (toque and "" or " (R)"), S.nivel < 3 and "Você aprende no nível 3." or "Acerte inimigos para carregar." },
		{ "pocao", toque and "Poções" or "Poções (1 e 2)", "Vermelha cura a vida. Azul devolve energia." },
	}
	for i, q in l do
		local f = borda(quadro(caixa, 22, 120 + (i - 1) * 66, 716, 60, PAPEL), 8, "#c8b488", 2)
		icone(f, q[1], 14, 12, 36)
		texto(f, 66, 6, 630, 22, q[2], 16, TINTA, { Font = NEG })
		texto(f, 66, 28, 630, 26, q[3], 14, "#5a4a68")
	end
end

-- ---------- lojinha ----------
local function telaLoja(tipo)
	local n = 0
	for _, i in D.ITENS do
		if i.tipo == tipo and D.serve(i, S.cls) then
			local x = 22 + n * 242
			n += 1
			local tem = i.tipo == "uso" and S[i.campo] or table.find(S.itens, i.id)
			local usa = i.tipo ~= "uso" and S.eq[i.tipo] == i.id
			local c = borda(quadro(caixa, x, 124, 232, 324, usa and "#fff0b0" or PAPEL), 10, usa and TINTA or "#c8b488", 3)
			local f = borda(quadro(c, 66, 16, 100, 100, "#8d7fb8"), 12, "#c8b488", 2)
			icone(f, i.id == "vermelha" and "pocao" or i.id == "cristal" and "cajado" or i.id, 18, 18, 64)
			texto(c, 10, 124, 212, 44, i.nome, 18, TINTA, { Font = NEG, TextXAlignment = Enum.TextXAlignment.Center })
			texto(c, 14, 168, 204, 62, i.txt, 14, "#5a4a68", { TextXAlignment = Enum.TextXAlignment.Center, TextYAlignment = Enum.TextYAlignment.Top })
			if i.tipo == "uso" then
				texto(c, 10, 232, 212, 24, `Você tem {tem} de {i.max}`, 14, TINTA, { TextXAlignment = Enum.TextXAlignment.Center })
			end
			if i.tipo == "uso" and tem >= i.max then
				texto(c, 10, 266, 212, 42, "Mochila cheia", 16, "#3f8a3a", { Font = NEG, TextXAlignment = Enum.TextXAlignment.Center })
			elseif i.tipo ~= "uso" and tem then
				botao(c, 24, 266, 184, 42, usa and (tipo == "arma" and "Em uso" or "Tirar") or "Usar", usa and PAPEL or OURO, function()
					if not usa or tipo ~= "arma" then
						envia("equipa", i.tipo, usa and "" or i.id)
					end
				end)
			else
				local pode = S.moedas >= i.p
				local b = botao(c, 24, 266, 184, 42, pode and tostring(i.p) or `Faltam {i.p - S.moedas}`, pode and VERDE or "#d8ccb0", function()
					if S.moedas >= i.p then
						envia("compra", i.id)
					end
				end, { TextColor3 = hex(pode and "#ffffff" or "#7a6a58") })
				icone(b, "moeda", 14, 9, 24)
			end
		end
	end
end

-- ---------- forja ----------
local function telaForja()
	local c = D.FORJA[S.arma + 1]
	local f = borda(quadro(caixa, 40, 86, 260, 340, PAPEL), 10, "#c8b488", 3)
	local id = S.eq.arma
	icone(f, id == "" and ARMA[S.cls] or id == "cristal" and "cajado" or id, 80, 40, 100)
	texto(f, 10, 160, 240, 50, id == "" and D.CLASSES[S.cls].arma or D.IT[id].nome, 19, TINTA, { Font = NEG, TextXAlignment = Enum.TextXAlignment.Center })
	for i = 1, #D.FORJA do
		borda(quadro(f, 60 + (i - 1) * 50, 222, 40, 16, i <= S.arma and OURO or "#c8b488"), 5, TINTA, 2)
	end
	texto(f, 10, 250, 240, 60, `Forja {S.arma} de {#D.FORJA}`, 16, "#5a4a68", { TextXAlignment = Enum.TextXAlignment.Center })
	texto(caixa, 330, 96, 400, 40, "Fogo alto, martelo pesado", 20, TINTA, { Font = NEG })
	texto(caixa, 330, 140, 396, 80, "O Bento reforça todas as suas armas de uma vez. Cada forja deixa você 22% mais forte, e vale também para as armas que você comprar depois.", 16, "#5a4a68", { TextYAlignment = Enum.TextYAlignment.Top })
	local a = D.ataque(S)
	local depois = a / (1 + S.arma * 0.22) * (1 + (S.arma + 1) * 0.22)
	texto(caixa, 330, 240, 396, 36, c and `Ataque: {math.floor(a + 0.5)} agora, {math.floor(depois + 0.5)} depois` or `Ataque: {math.floor(a + 0.5)}`, 18, TINTA, { Font = NEG })
	if c then
		local pode = S.moedas >= c
		local b = botao(caixa, 330, 300, 260, 52, pode and `Forjar por {c}` or `Faltam {c - S.moedas} moedas`, pode and VERDE or "#d8ccb0", function()
			if S.moedas >= c then
				envia("forja")
			end
		end, { TextColor3 = hex(pode and "#ffffff" or "#7a6a58"), TextSize = 19 })
		icone(b, "martelo", 14, 12, 28)
	else
		texto(caixa, 330, 300, 380, 50, "Suas armas estão no máximo da forja!", 18, "#3f8a3a", { Font = NEG })
	end
end

local MENU = { { "mochila", "Mochila" }, { "atributos", "Atributos" }, { "ajuda", "Golpes" } }
local LOJA = { { "loja", "Poções" }, { "loja-arma", "Armas" }, { "loja-corpo", "Roupas" } }
function T.abre(qual, refaz)
	if not S or S.cls == "" or S.el == "" then
		return
	end
	if not refaz then
		pend = {}
	end
	T.aberta = qual
	janelas.Visible = true
	if qual == "atributos" then
		topo("ATRIBUTOS", MENU, qual)
		telaAtributos()
	elseif qual == "mochila" then
		topo("MOCHILA", MENU, qual)
		telaMochila()
	elseif qual == "ajuda" then
		topo("GOLPES", MENU, qual)
		telaAjuda()
	elseif qual == "forja" then
		topo("FORJA DO BENTO")
		telaForja()
	elseif qual == "vitoria" then
		topo("PRIMEIRO FRAGMENTO")
		icone(caixa, "coroa", 330, 84, 100)
		texto(caixa, 60, 200, 640, 60, "A Floresta Sussurrante voltou a ter cor!", 22, TINTA, { Font = NEG, TextXAlignment = Enum.TextXAlignment.Center })
		texto(caixa, 70, 260, 620, 90, "O fragmento carrega dois brasões, o da Espada e o da Torre. Alguém mentiu sobre esta guerra. Volte à vila e mostre à Anciã Mirta.", 17, "#5a4a68", { TextXAlignment = Enum.TextXAlignment.Center })
		botao(caixa, 260, 374, 240, 50, "Continuar", OURO, fechar)
	else
		topo("LOJINHA DA DÁLIA", LOJA, qual)
		telaLoja(qual == "loja" and "uso" or string.sub(qual, 6))
	end
end
function T.vitoria(primeira, moedas)
	if primeira then
		T.abre("vitoria")
	end
	T.aviso(`Você ganhou {moedas} moedas`)
end

-- ---------- caiu ----------
local queda = novo("Frame", gui, { Name = "Queda", Size = UDim2.new(1, 0, 1, 80), Position = U(0, -80), BackgroundColor3 = hex("#2a0f1c"), BackgroundTransparency = 0.35, BorderSizePixel = 0, Visible = false, ZIndex = 3 })
local quedaQ = novo("Frame", queda, { AnchorPoint = V2(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = U(620, 180), BackgroundTransparency = 1 })
escalar(quedaQ)
texto(quedaQ, 0, 0, 620, 70, "VOCÊ CAIU", 44, "#ffffff", { Font = TIT, TextXAlignment = Enum.TextXAlignment.Center })
local quedaT = texto(quedaQ, 0, 76, 620, 90, "", 18, "#ffe0e4", { TextXAlignment = Enum.TextXAlignment.Center, TextYAlignment = Enum.TextYAlignment.Top })
function T.caiu(perdeu, noChefe)
	fechar()
	conversa.Visible = false
	quedaT.Text = (perdeu > 0 and `Você perdeu {perdeu} moedas, mas o seu progresso continua. ` or "O seu progresso continua. ") .. (noChefe and "Fuja dos círculos vermelhos no chão. A Árvore também cansou um pouco." or "Beba poções antes de a vida acabar.")
	queda.Visible = true
end
function T.levantou()
	queda.Visible = false
end

-- ---------- escolha da classe ----------
local escolha = centro(inicio, 900, 480)
local vez, certeza = 1, false
local giro -- o boneco que gira na vitrine
local function boneco(pai, cls)
	local v = novo("ViewportFrame", pai, { Position = U(66, 74), Size = U(270, 320), BackgroundColor3 = hex(D.CLASSES[cls].cor), BorderSizePixel = 0, Ambient = hex("#c8c0d8"), LightColor = hex("#fff4dc"), LightDirection = Vector3.new(-1, -1.4, -1) })
	borda(v, 12, TINTA, 3)
	local cam = novo("Camera", v, { FieldOfView = 40, CFrame = CFrame.lookAt(Vector3.new(0, 4.2, -12), Vector3.new(0, 2.9, 0)) })
	v.CurrentCamera = cam
	local m = novo("Model", v, {})
	local function b(sx, sy, sz, cf, cor)
		return novo("Part", m, { Size = Vector3.new(sx, sy, sz), CFrame = cf, Color = hex(cor), Material = Enum.Material.SmoothPlastic, Anchored = true })
	end
	local C, c = CFrame.new, D.CLASSES[cls].cor
	local pele = "#f2c79a"
	for _, s in { -1, 1 } do
		b(0.95, 2, 1, C(s * 0.5, 1, 0), "#3a3048")
		b(0.9, 2, 1, C(s * 1.45, 3, s == 1 and -0.3 or 0), cls == "barbaro" and pele or c)
		b(0.28, 0.4, 0.1, C(s * 0.36, 4.85, -0.82), TINTA)
	end
	b(2, 2, 1.1, C(0, 3, 0), c)
	b(2.1, 0.4, 1.2, C(0, 2.1, 0), "#7a5236")
	b(1.7, 1.6, 1.6, C(0, 4.8, 0), pele)
	b(1.8, 2.6, 0.2, C(0, 2.6, 0.72), "#a83a4a")
	if cls == "mago" then
		b(2.8, 0.3, 2.8, C(0, 5.7, 0), c)
		b(1.7, 1, 1.7, C(0, 6.2, 0), c)
		b(1, 1, 1, C(0.2, 7, 0.2), c)
	elseif cls == "cavaleiro" then
		b(1.95, 0.9, 1.9, C(0, 5.5, 0), "#aab4cc")
		b(0.4, 1, 1.6, C(0, 6.2, 0), "#e0485a")
		b(0.35, 2.4, 2, C(-2.1, 3, 0), "#5f7fb8")
		b(0.45, 0.8, 0.8, C(-2.2, 3, 0), OURO)
	elseif cls == "arqueira" or cls == "ladino" then
		b(1.95, 0.8, 1.9, C(0, 5.5, 0.05), cls == "ladino" and "#2a2c44" or "#3f7a3a")
		b(1.95, 1.4, 0.4, C(0, 4.9, 0.85), cls == "ladino" and "#2a2c44" or "#3f7a3a")
		if cls == "ladino" then
			b(1.75, 0.6, 0.1, C(0, 4.35, -0.84), "#2a2c44")
		end
	else
		b(1.9, 0.6, 1.8, C(0, 5.6, 0), "#a8502a")
		b(1.4, 1, 0.3, C(0, 4.15, -0.86), "#a8502a")
		for _, s in { -1, 1 } do
			b(0.9, 0.5, 1.3, C(s * 1.45, 4, 0), "#8d8478")
		end
	end
	local h = Armas.cabo()
	h.Anchored, h.CFrame, h.Parent = true, C(1.45, 2, -1), m
	Armas.montar(m, h, cls, nil, nil)
	if cls == "ladino" then
		local h2 = Armas.cabo()
		h2.Anchored, h2.CFrame, h2.Parent = true, C(-1.45, 2, -0.8), m
		Armas.montar(m, h2, cls, nil, nil)
	end
	for _, p in m:GetDescendants() do
		if p:IsA("BasePart") then
			p.Anchored = true
		end
	end
	giro = { cam = cam, t = 0 }
end
local function telaClasse()
	limpar(escolha)
	local cls = D.ORDEM[vez]
	local C = D.CLASSES[cls]
	local t = borda(quadro(escolha, 0, 0, 900, 56, ROXO), 12)
	quadro(t, 0, 28, 900, 28, ROXO)
	texto(t, 0, 0, 900, 56, "ESCOLHA SUA CLASSE", 24, "#ffffff", { Font = TIT, TextXAlignment = Enum.TextXAlignment.Center })
	boneco(escolha, cls)
	local function troca(d)
		vez = (vez - 1 + d) % #D.ORDEM + 1
		certeza = false
		telaClasse()
	end
	local e = botao(escolha, 10, 204, 44, 60, "", OURO, function() troca(-1) end)
	icone(e, "esq", 10, 18, 24)
	local d = botao(escolha, 846, 204, 44, 60, "", OURO, function() troca(1) end)
	icone(d, "dir", 10, 18, 24)
	icone(escolha, ARMA[cls], 366, 78, 44)
	texto(escolha, 422, 72, 400, 40, C.nome, 30, TINTA, { Font = NEG })
	texto(escolha, 422, 108, 410, 24, C.texto, 15, "#5a4a68")
	for i, n in { { "vida", "Vida" }, { "dano", "Força" }, { "rapidez", "Rapidez" }, { "alcance", "Alcance" } } do
		local y = 146 + (i - 1) * 28
		texto(escolha, 366, y, 100, 24, n[2], 15, TINTA, { Font = NEG })
		for k = 1, 5 do
			borda(quadro(escolha, 470 + (k - 1) * 44, y + 4, 38, 15, k <= C.nota[n[1]] and OURO or "#dccfae"), 4, TINTA, 2)
		end
	end
	for i, q in { { ICO_DEF[cls] or "salto", C.defesa, C.dicaDef }, { "estrela", C.especial, "Golpe especial. Você aprende no nível 3." } } do
		local f = borda(quadro(escolha, 366, 270 + (i - 1) * 64, 466, 56, PAPEL), 8, "#c8b488", 2)
		icone(f, q[1], 12, 11, 34)
		texto(f, 58, 5, 400, 22, q[2], 16, TINTA, { Font = NEG })
		texto(f, 58, 26, 400, 26, q[3], 13, "#5a4a68")
	end
	botao(escolha, 480, 410, 352, 52, certeza and "Tem certeza? Toque de novo" or `Quero ser {C.nome}`, certeza and "#ff9a5a" or VERDE, function()
		if certeza then
			envia("classe", cls)
		else
			certeza = true
			telaClasse()
		end
	end, { TextSize = 20, TextColor3 = hex("#ffffff") })
	for i = 1, #D.ORDEM do -- bolinhas: em que classe você está
		borda(quadro(escolha, 148 + (i - 1) * 24, 408, 14, 14, i == vez and OURO or "#dccfae"), 7, TINTA, 2)
	end
	texto(escolha, 66, 430, 380, 36, "Um personagem por jogador: escolha com calma.", 13, "#5a4a68")
end
function T.escolher()
	inicio.Visible = true
	hud.Visible, botoes.Visible = false, false
	telaClasse()
end

-- ---------- roleta do elemento: uma fita que corre e para no sorteado ----------
local LADO = 104
function T.sorteio(cls, el, chances)
	inicio.Visible = true
	giro = nil
	limpar(escolha)
	local t = borda(quadro(escolha, 0, 0, 900, 56, ROXO), 12)
	quadro(t, 0, 28, 900, 28, ROXO)
	texto(t, 0, 0, 900, 56, "ROLETA DO ELEMENTO", 24, "#ffffff", { Font = TIT, TextXAlignment = Enum.TextXAlignment.Center })
	local jan = borda(quadro(escolha, 40, 96, 820, LADO + 24, TINTA, { ClipsDescendants = true }), 10, TINTA, 4)
	local N = 40
	local fita = quadro(jan, 0, 12, N * LADO, LADO, TINTA)
	-- a fita mostra os elementos na proporção da chance de verdade
	local ch = chances or D.chances()
	for i = 1, N do
		local k = i == N - 5 and el or D.sortear(ch, math.random())
		local q = borda(quadro(fita, (i - 1) * LADO + 4, 0, LADO - 8, LADO, D.ELEM[k].cor2), 8, D.RAROS[D.ELEM[k].r].cor, 4)
		icone(q, k, 22, 12, 52)
		texto(q, 0, 70, LADO - 8, 26, D.ELEM[k].nome, 15, "#ffffff", { Font = NEG, TextXAlignment = Enum.TextXAlignment.Center })
	end
	local marca = quadro(escolha, 446, 84, 8, LADO + 48, OURO, { ZIndex = 4 })
	borda(marca, 4, TINTA, 2)
	local info = quadro(escolha, 40, 244, 820, 220, CREME, { BackgroundTransparency = 1 })
	for i, R in D.RAROS do
		local q = borda(quadro(info, (i - 1) * 276, 0, 268, 118, PAPEL), 10, R.cor, 4)
		texto(q, 14, 8, 160, 26, R.nome, 18, R.cor, { Font = NEG })
		texto(q, 170, 8, 84, 26, `{math.floor(R.p * 100 + 0.5)}%`, 18, TINTA, { Font = NEG, TextXAlignment = Enum.TextXAlignment.Right })
		local n = 0
		for _, k in D.RODA do
			if D.ELEM[k].r == i then
				icone(q, k, 14 + n * 40, 56, 32)
				n += 1
			end
		end
	end
	local girando = false
	botao(info, 270, 146, 280, 56, "Girar a roleta", OURO, function(b)
		if girando then
			return
		end
		girando = true
		b.Visible = false
		local para = -((N - 6) * LADO + LADO / 2 - 410) + math.random(-30, 30)
		local tw = TweenService:Create(fita, TweenInfo.new(5, Enum.EasingStyle.Quart, Enum.EasingDirection.Out), { Position = U(para, 12) })
		tw.Completed:Connect(function()
			local X, p = D.ELEM[el], D.poderDe(cls, el)
			local R = D.RAROS[X.r]
			E.som("nivel")
			limpar(info)
			local q = borda(quadro(info, 0, 0, 820, 148, PAPEL), 10, R.cor, 4)
			local f = borda(quadro(q, 18, 18, 112, 112, X.cor2), 12, TINTA, 3)
			icone(f, el, 20, 20, 72)
			texto(q, 150, 10, 400, 34, X.nome, 28, TINTA, { Font = NEG })
			texto(q, 600, 10, 200, 34, R.nome, 20, R.cor, { Font = NEG, TextXAlignment = Enum.TextXAlignment.Right })
			texto(q, 150, 46, 650, 42, `{p[1]}. {p[2]}`, 16, TINTA, { TextYAlignment = Enum.TextYAlignment.Top })
			texto(q, 150, 92, 650, 20, "Bônus: " .. X.bonus .. ".", 15, "#5a4a68")
			if X.f ~= el then
				texto(q, 150, 114, 650, 20, `Vale como {X.f == "agua" and "água" or X.f} contra quem teme {X.f == "agua" and "água" or X.f}.`, 15, "#5a4a68")
			end
			botao(info, 270, 160, 280, 54, "Entrar no mundo", VERDE, function()
				envia("entrar")
			end, { TextColor3 = hex("#ffffff"), TextSize = 20 })
		end)
		tw:Play()
	end, { TextSize = 20 })
end
function T.entrou()
	inicio.Visible = false
	giro = nil
	limpar(escolha)
	hud.Visible, botoes.Visible = true, true
end

function T.iniciar(manda)
	envia = manda
	medir()
	workspace.CurrentCamera:GetPropertyChangedSignal("ViewportSize"):Connect(medir)
	RunService.RenderStepped:Connect(function(dt)
		if giro then
			giro.t += dt
			local a = math.sin(giro.t * 0.8) * 0.7
			giro.cam.CFrame = CFrame.lookAt(Vector3.new(math.sin(a) * 12, 4.6, -math.cos(a) * 12), Vector3.new(0, 3.3, 0))
		end
	end)
end
T.gui, T.toque, T.continuar = gui, toque, continuar
return T
