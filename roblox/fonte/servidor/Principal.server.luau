-- Liga o Roblox às regras da Luta: jogadores, progresso salvo, moradores, loja e o que cada tela recebe.
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local DataStoreService = game:GetService("DataStoreService")
local Rep = game:GetService("ReplicatedStorage")
local comum = Rep:WaitForChild("Comum")
local D = require(comum:WaitForChild("Dados"))
local M = require(comum:WaitForChild("Mapa"))
local Armas = require(comum:WaitForChild("Armas"))
local Luta = require(script.Parent:WaitForChild("Luta"))
local remotos = Rep:WaitForChild("Remotos")
local Acao, Evento, Estado = remotos:WaitForChild("Acao"), remotos:WaitForChild("Evento"), remotos:WaitForChild("Estado")

local G
local quem = {} -- jogador do Roblox -> { S, j, carregou, podeSalvar, ... }
local fila = {}

-- ---------- progresso salvo ----------
local cofre
do
	local ok, r = pcall(function()
		return DataStoreService:GetDataStore("CoroaPartida_v1")
	end)
	if ok then
		cofre = r
	else
		warn("[Coroa Partida] O progresso não será salvo nesta sessão: " .. tostring(r))
	end
end
local function tentar(f)
	local erro
	for i = 1, 3 do
		local ok, r = pcall(f)
		if ok then
			return true, r
		end
		erro = r
		task.wait(i)
	end
	return false, erro
end
local function carregar(p)
	if not cofre then
		return nil, false
	end
	local ok, r = tentar(function()
		return cofre:GetAsync("j_" .. p.UserId)
	end)
	if not ok then
		warn("[Coroa Partida] Não consegui ler o progresso: " .. tostring(r))
	end
	return ok and r or nil, ok
end
local gravando = 0
local function salvar(q, espera)
	-- sem ter lido direito não grava, para nunca apagar o progresso de ninguém
	if not (q and q.podeSalvar and cofre and q.S.cls ~= "") then
		return
	end
	gravando += 1
	while q.salvando and espera do -- na saída, espera a gravação anterior e grava de novo
		task.wait(0.1)
	end
	if q.salvando then
		gravando -= 1
		return
	end
	q.salvando = true
	local ok, r = tentar(function()
		return cofre:SetAsync("j_" .. q.p.UserId, q.S)
	end)
	q.salvando = false
	gravando -= 1
	q.salvo = os.clock()
	if not ok then
		warn("[Coroa Partida] Não consegui salvar: " .. tostring(r))
	end
end

-- ---------- o que a Luta pede ----------
local function raizDe(q)
	local c = q.p.Character
	return c and c:FindFirstChild("HumanoidRootPart"), c and c:FindFirstChildOfClass("Humanoid")
end
local function manda(q, ev)
	table.insert(q.fila, ev)
end
local ops = {}
function ops.junta(ev, x, z)
	table.insert(fila, { ev, x, z })
end
function ops.so(j, ev)
	manda(j.q, ev)
end
function ops.leva(j, x, z, dur)
	local raiz = raizDe(j.q)
	if raiz then
		j.levando = os.clock() + dur + 0.12
		if dur > 0 then
			manda(j.q, { "leva", x, z, dur })
		else
			raiz.CFrame = CFrame.new(M.mundo(x, z, raiz.CFrame.Position.Y)) * CFrame.Angles(0, math.atan2(-j.fx, -j.fz), 0)
		end
	end
end
function ops.vida(j)
	local _, hum = raizDe(j.q)
	if hum and j.vivo and hum.Health > 0 then
		hum.MaxHealth = j.max
		hum.Health = math.max(1, j.hp)
	end
end
function ops.mudou(j)
	j.q.ficha = true
end
function ops.caiu(j, perdeu, noChefe)
	manda(j.q, { "caiu", perdeu, noChefe and 1 or 0 })
	if noChefe then
		G.cansar(j)
	end
	local _, hum = raizDe(j.q)
	if hum then
		hum.Health = 0
	end
end
G = Luta.nova(ops)

-- ---------- entrar no mundo ----------
local function lugar(S)
	local c = S.cp == "mata" and M.ALTAR or M.VILA
	return c[1] + math.random() * 2 - 1, c[2] + math.random() - 0.5
end
local function velocidade(q)
	local _, hum = raizDe(q)
	if hum then
		local v = q.j and D.velocidade(q.S) * (q.j.bloq > 0 and 0.45 or 1) or 0
		if math.abs(hum.WalkSpeed - v) > 0.05 then
			hum.WalkSpeed = v
		end
	end
end
local function vestir(q)
	local _, hum = raizDe(q)
	if hum and q.j then
		Armas.vestir(q.p.Character, q.S)
	end
end
local function posicionar(q)
	local raiz = raizDe(q)
	if raiz then
		local x, z = lugar(q.S)
		raiz.CFrame = CFrame.new(M.mundo(x, z, 4))
		if q.j then
			G.levantar(q.j, x, z)
		end
	end
end
local function entrar(q)
	if q.j or q.S.cls == "" or q.S.el == "" then
		return
	end
	q.j = G.entrar(q.p.UserId, q.S, { q = q })
	q.ficha = true
	posicionar(q)
	vestir(q)
	velocidade(q)
	manda(q, { "entrou" })
	manda(q, { "aviso", q.S.falou and "Boas-vindas de volta" or "Boas-vindas à Vila do Vale" })
	if not q.podeSalvar then
		manda(q, { "aviso", "O progresso não está sendo salvo nesta sessão" })
	end
end
local function nasceu(q, char)
	local hum = char:WaitForChild("Humanoid", 10)
	local raiz = char:WaitForChild("HumanoidRootPart", 10)
	if not hum or not raiz or q.p.Character ~= char then
		return
	end
	hum.HealthDisplayType = Enum.HumanoidHealthDisplayType.AlwaysOff
	hum.BreakJointsOnDeath = false
	hum.Died:Connect(function()
		-- botão de reiniciar do Roblox também conta como queda
		if q.j and q.j.vivo then
			G.derrubar(q.j)
		end
	end)
	if q.carregou then
		posicionar(q)
		vestir(q)
	end
	velocidade(q)
end
local function chegou(p)
	local q = { p = p, S = D.novo(), fila = {}, golpes = 0, salvo = os.clock() }
	quem[p] = q
	p.CharacterAdded:Connect(function(c)
		nasceu(q, c)
	end)
	if p.Character then
		task.spawn(nasceu, q, p.Character)
	end
	local g, ok = carregar(p)
	if quem[p] ~= q then
		return
	end
	q.S, q.podeSalvar, q.carregou = D.arrumar(g), ok, true
	if q.S.cls ~= "" and q.S.el ~= "" then
		entrar(q)
	end
end
local function saiu(p)
	local q = quem[p]
	quem[p] = nil
	if q then
		if q.j then
			G.sair(p.UserId)
		end
		salvar(q, true)
	end
end
Players.PlayerAdded:Connect(chegou)
Players.PlayerRemoving:Connect(saiu)
for _, p in Players:GetPlayers() do
	task.spawn(chegou, p)
end
game:BindToClose(function()
	for _, q in quem do
		task.spawn(salvar, q, true)
	end
	task.wait(0.5)
	local ate = os.clock() + 20
	while gravando > 0 and os.clock() < ate do
		task.wait(0.1)
	end
end)

-- ---------- moradores e lugares ----------
local function fala(q, nome, linhas, abre)
	manda(q, { "fala", nome, linhas, abre or "" })
end
local USA = {}
function USA.placa(q, dado)
	fala(q, "Placa", string.split(dado, "|"))
end
function USA.descansar(q, dado)
	local j = q.j
	q.S.cp = dado
	j.en = j.enMax
	G.curar(j, j.max)
	manda(q, { "som", "cura" })
	manda(q, { "aviso", "Vida e energia cheias. Você volta para cá se cair" })
	q.ficha = true
	task.spawn(salvar, q)
end
function USA.mirta(q)
	local S, C, n = q.S, D.CLASSES[q.S.cls], "Anciã Mirta"
	if S.chefe > 0 and not D.feito(S, "mirta") then
		table.insert(S.feitos, "mirta")
		S.moedas += 50
		q.ficha = true
		return fala(q, n, { "Você voltou! E a floresta tem cor outra vez...", "Deixe-me ver o fragmento. Aqui, na borda: o brasão da Espada e o da Torre, lado a lado.", `Nem a {C.ordem} nem {C.rival} quebraram a coroa sozinhos. Alguém quis esta guerra.`, "Faltam três fragmentos. O próximo está nas Minas Congeladas, mas a neve ainda fecha a entrada. Tome estas 50 moedas e prepare-se." })
	elseif S.chefe > 0 then
		return fala(q, n, { "A neve das Minas Congeladas ainda não cedeu. Enquanto isso, treine e ajude quem está começando.", "A Árvore volta a escurecer de tempos em tempos. Quem a acalma ganha boas moedas." })
	elseif not S.falou then
		S.falou = true
		S.pocoes = math.min(9, S.pocoes + 2)
		q.ficha = true
		return fala(q, n, { `Então a {C.ordem} mandou só você, {q.p.DisplayName}? Bem... é melhor que ninguém.`, "Há cem anos a Espada e a Torre estão em guerra. Agora a coroa que protegia o reino se partiu em quatro.", "Um fragmento caiu na Floresta Sussurrante e corrompeu a Árvore Ancestral.", "Três selos trancam o caminho até ela. Vença os guardas de cada um e quebre os cristais.", "Leve estas duas poções. E desconfie de quem disser que a culpa é só do outro lado." })
	end
	fala(q, n, { #S.selos == 3 and "Os três selos caíram! A Árvore espera ao norte. A fraqueza dela muda conforme a luta: observe a cor das folhas." or `Você quebrou {#S.selos} de 3 selos. A ponte ao norte leva à floresta. A fonte da praça cura suas feridas.` })
end
function USA.bento(q)
	fala(q, "Bento, o ferreiro", { D.CLASSES[q.S.cls].forja }, "forja")
end
function USA.forja(q)
	manda(q, { "abre", "forja" })
end
function USA.dalia(q)
	fala(q, "Dália", { q.S.cls == "mago" and "Boas-vindas à lojinha! Tem poção, cajado, manto... e nada de testar magia no balcão." or "Boas-vindas à lojinha! Tem poção, arma, roupa... é só escolher." }, "loja")
end
function USA.tico(q)
	local S = q.S
	if S.gato == 0 then
		S.gato = 1
		fala(q, "Tico", { "Meu gato, o Mingau, correu para a floresta e não voltou...", "Ele gosta de lugar com lago, lá para o nordeste. Você pode procurar?" })
	elseif S.gato == 1 then
		fala(q, "Tico", { "Achou o Mingau? Ele gosta de ficar perto do lago da floresta, no nordeste." })
	elseif S.gato == 2 then
		S.gato = 3
		S.moedas += 40
		G.recalcular(q.j)
		manda(q, { "som", "nivel" })
		fala(q, "Tico", { "MINGAU! Você achou ele!", "Toma, eu guardei isto para quem ajudasse: 40 moedas e o Amuleto da Sorte, que era do meu avô. Agora você acerta mais críticos." })
	else
		fala(q, "Tico", { "O Mingau dorme no meu pé toda noite agora. Obrigado!" })
	end
	q.ficha = true
end
function USA.gato(q)
	local S = q.S
	if S.gato < 2 then
		S.gato = 2
		q.ficha = true
		manda(q, { "som", "cura" })
		fala(q, "Mingau", { "Miau!", "O gato pulou na sua mochila. Leve-o de volta para o Tico, na vila." })
	end
end
function USA.ravi(q)
	local n = 0
	for i = 1, #D.BAUS do
		n += D.feito(q.S, "b" .. i) and 0 or 1
	end
	fala(q, "Ravi, o viajante", { "Já andei o reino inteiro. Quer um conselho? Olhe a cor do monstro antes de atacar.", "Gosma teme raio, goblin teme água, esqueleto teme fogo. O golpe certo dói bem mais.", n > 0 and `E tem seis baús escondidos na floresta. Ainda faltam {n} para você.` or "E você já achou os seis baús da floresta! Nada mal." })
end
function USA.bau(q, dado)
	local S, n = q.S, tonumber(string.sub(dado, 2))
	if D.feito(S, dado) or not D.BAUS[n] then
		return
	end
	table.insert(S.feitos, dado)
	if n == 6 then
		S.moedas += 25
		S.pocoes = math.min(9, S.pocoes + 1)
	end
	G.recalcular(q.j)
	q.ficha = true
	manda(q, { "som", "nivel" })
	fala(q, D.BAUS[n][1], { D.BAUS[n][2] })
	task.spawn(salvar, q)
end
local function ligarPontos()
	for _, prompt in workspace:WaitForChild("Mapa"):GetDescendants() do
		if prompt:IsA("ProximityPrompt") then
			local parte = prompt.Parent
			local acao, dado = parte:GetAttribute("Acao"), parte:GetAttribute("Dado")
			prompt.Triggered:Connect(function(p)
				local q = quem[p]
				if q and q.j and q.j.vivo and USA[acao] then
					USA[acao](q, dado)
				end
			end)
		end
	end
end
ligarPontos()

-- ---------- pedidos que chegam das telas ----------
local function perto(q, x, z)
	return math.sqrt((q.j.x - x) ^ 2 + (q.j.z - z) ^ 2) < 9
end
local PEDE = {}
-- a classe e o elemento valem para sempre: o servidor sorteia e guarda antes de mostrar
function PEDE.classe(q, cls)
	if q.j or not q.carregou or type(cls) ~= "string" or not D.CLASSES[cls] then
		return
	end
	if q.S.el == "" then
		local cont = {}
		for _, o in quem do
			if o ~= q and o.S.el ~= "" then
				cont[o.S.el] = (cont[o.S.el] or 0) + 1
			end
		end
		local ch = D.chances(cont)
		q.S.cls, q.S.el = cls, D.sortear(ch, math.random())
		q.chances = ch
		task.spawn(salvar, q)
	end
	manda(q, { "sorteio", q.S.cls, q.S.el, q.chances })
end
function PEDE.entrar(q)
	entrar(q)
end
function PEDE.pronto(q)
	-- a tela acabou de abrir: conta em que pé está
	task.spawn(function()
		while not q.carregou and quem[q.p] == q do
			task.wait(0.1)
		end
		if q.j then
			manda(q, { "entrou" })
			q.ficha = true
		else
			manda(q, { "escolher" })
		end
	end)
end
function PEDE.pontos(q, pend)
	if not q.j or type(pend) ~= "table" then
		return
	end
	local S = q.S
	for _, a in D.ATRIB do
		local n = pend[a.id]
		if type(n) == "number" and n == math.floor(n) and n > 0 then
			n = math.min(n, S.pts, a.max - S.st[a.id])
			S.st[a.id] += n
			S.pts -= n
		end
	end
	G.recalcular(q.j)
	q.ficha = true
	manda(q, { "som", "nivel" })
	task.spawn(salvar, q)
end
function PEDE.compra(q, id)
	local i, S = D.IT[id], q.S
	if not q.j or not i or not D.serve(i, S.cls) or not perto(q, 34, 72) or S.moedas < i.p then
		return
	end
	if i.tipo == "uso" then
		if S[i.campo] >= i.max then
			return
		end
		S[i.campo] += 1
	else
		if table.find(S.itens, id) then
			return
		end
		table.insert(S.itens, id)
		S.eq[i.tipo] = id
		vestir(q)
	end
	S.moedas -= i.p
	G.recalcular(q.j)
	q.ficha = true
	manda(q, { "som", "moeda" })
	task.spawn(salvar, q)
end
function PEDE.equipa(q, tipo, id)
	if not q.j or (tipo ~= "arma" and tipo ~= "corpo") then
		return
	end
	if id ~= "" and not (table.find(q.S.itens, id) and D.IT[id].tipo == tipo) then
		return
	end
	q.S.eq[tipo] = id
	G.recalcular(q.j)
	vestir(q)
	q.ficha = true
	manda(q, { "som", "bloqueio" })
end
function PEDE.forja(q)
	local S = q.S
	local c = D.FORJA[S.arma + 1]
	if q.j and c and S.moedas >= c and perto(q, 16, 72) then
		S.moedas -= c
		S.arma += 1
		G.recalcular(q.j)
		q.ficha = true
		manda(q, { "som", "bloqueio" })
		task.spawn(salvar, q)
	end
end
Acao.OnServerEvent:Connect(function(p, qual, a, b)
	local q = quem[p]
	if not q or type(qual) ~= "string" then
		return
	end
	q.golpes += 1
	if q.golpes > 40 then -- ninguém aperta 40 botões por segundo
		return
	end
	if PEDE[qual] then
		PEDE[qual](q, a, b)
	elseif q.j then
		if qual ~= "vira" or q.j.bloq > 0 then
			G.acao(q.j, qual, a, b)
		end
	end
end)

-- ---------- o relógio do mundo ----------
local tEstado, tSegundo = 0, 0
local r2 = function(n)
	return math.floor(n * 100 + 0.5) / 100
end
local function estado()
	local todos = {}
	for _, e in G.inimigos do
		table.insert(todos, e)
	end
	local s = {}
	for _, o in G.selos do
		local g = 0
		for _, e in o.guardas do
			g += e.hp > 0 and 1 or 0
		end
		table.insert(s, { o.off and 1 or 0, r2(o.hp / o.max), g, o.off and math.max(0, math.ceil(o.volta)) or 0 })
	end
	local c = G.chefe
	local ch = { c.ativo and 1 or 0, r2(math.max(0, c.hp) / c.max * 100) / 100, c.fase, math.max(0, math.ceil(c.espera)) }
	for _, q in quem do
		local j = q.j
		if j then
			local l = {}
			for _, e in todos do
				if math.abs(e.x - j.x) < 24 and math.abs(e.z - j.z) < 24 then
					table.insert(l, { e.id, table.find(D.NUM_TIPO, e.tipo), r2(e.x), r2(e.z), r2(e.fx), r2(e.fz), e.est == "prepara" and 1 or e.est == "bote" and 2 or 0, r2(e.hp / e.max), (e.elite and 1 or 0) + (e.atordoa > 0 and 2 or 0) })
				end
			end
			Estado:FireClient(q.p, { math.ceil(j.hp), j.max, math.floor(j.en), j.enMax, math.floor(j.esp), r2(j.cdDef), r2(j.cdPoder), j.bloq > 0 and 1 or 0, math.ceil(j.bolha) }, l, s, ch)
		end
	end
end
local function passo(dt)
	dt = math.min(dt, 0.1)
	for _, q in quem do
		local j = q.j
		if j then
			local raiz = raizDe(q)
			if raiz and j.vivo and os.clock() > (j.levando or 0) then
				local x, z = M.quadrado(raiz.CFrame.Position)
				-- a arena só abre com os três selos
				if G.naArena({ x = x, z = z }) and #q.S.selos < 3 then
					raiz.CFrame = CFrame.new(M.mundo(24, 22, 4))
					x, z = 24, 22
				end
				j.x, j.z = x, z
			end
			velocidade(q)
		end
	end
	G.passo(dt)
	for _, q in quem do
		if q.j then
			for _, f in fila do
				if math.abs(f[2] - q.j.x) < 26 and math.abs(f[3] - q.j.z) < 26 then
					table.insert(q.fila, f[1])
				end
			end
			if q.ficha then
				q.ficha = false
				table.insert(q.fila, 1, { "ficha", q.S })
			end
		end
		if #q.fila > 0 then
			Evento:FireClient(q.p, q.fila)
			q.fila = {}
		end
	end
	table.clear(fila)
	tEstado += dt
	if tEstado > 0.08 then
		tEstado = 0
		estado()
	end
	tSegundo += dt
	if tSegundo > 1 then
		tSegundo = 0
		for _, q in quem do
			q.golpes = 0
			if os.clock() - q.salvo > 120 then
				q.salvo = os.clock()
				task.spawn(salvar, q)
			end
		end
	end
end
RunService.Heartbeat:Connect(passo)
