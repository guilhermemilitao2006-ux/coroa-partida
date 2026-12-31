-- Regras do jogo: classes, elementos, itens e contas. Os números são os mesmos do jogo do site.
local D = {}

D.ORDEM = { "cavaleiro", "mago", "arqueira", "ladino", "barbaro" }
D.CLASSES = {
	cavaleiro = {
		nome = "Cavaleiro", hp = 130, atk = 14, vel = 4.3, perto = true, cor = "#5f8fd8",
		texto = "Resistente, luta de perto com espada e escudo.",
		defesa = "Escudo", dicaDef = "Segure para bloquear. No instante certo, atordoa.",
		especial = "Giro de aço", arma = "Espada de escudeiro", ordem = "Ordem da Espada", rival = "os magos da Torre",
		forja = "Espada cega é pior que inimigo! Quer que eu dê um jeito?",
		nota = { vida = 4, dano = 3, rapidez = 2, alcance = 1 },
	},
	mago = {
		nome = "Mago", hp = 90, atk = 13, vel = 4.5, cor = "#8a5fd8",
		texto = "Frágil, ataca de longe com o cajado.",
		defesa = "Teleporte", dicaDef = "Some e reaparece à frente, sem levar dano.",
		especial = "Estouro arcano", arma = "Cajado de aprendiz", ordem = "Torre dos Magos", rival = "os cavaleiros da Ordem",
		forja = "Cajado também se forja, sabia? Quer um engaste melhor?",
		nota = { vida = 1, dano = 3, rapidez = 3, alcance = 4 },
	},
	arqueira = {
		nome = "Arqueiro", hp = 100, atk = 12, vel = 4.8, cor = "#5fae5a",
		texto = "Ágil, acerta de muito longe. A cada quarto tiro, três flechas.",
		defesa = "Salto", dicaDef = "Pula para a frente, por cima do perigo.",
		especial = "Tempestade de flechas", arma = "Arco de caça", ordem = "Guarda da Mata", rival = "a Ordem da Espada",
		forja = "Arco bom canta quando solta a flecha. Quer que eu afine o seu?",
		nota = { vida = 2, dano = 2, rapidez = 4, alcance = 5 },
	},
	ladino = {
		nome = "Ladino", hp = 100, atk = 10, vel = 5.1, perto = true, crit = 0.12, cor = "#4a4f6e",
		texto = "Muito rápido, com duas adagas e muitos acertos críticos.",
		defesa = "Passo das sombras", dicaDef = "Aparece nas costas do inimigo mais perto.",
		especial = "Mil cortes", arma = "Adagas gêmeas", ordem = "Irmandade das Sombras", rival = "a Torre dos Magos",
		forja = "Adaga sem fio só faz cócegas. Quer que eu afie as duas?",
		nota = { vida = 2, dano = 3, rapidez = 5, alcance = 1 },
	},
	barbaro = {
		nome = "Bárbaro", hp = 150, atk = 20, vel = 3.9, perto = true, cor = "#c0683a",
		texto = "Lento e muito forte. O machado acerta tudo em volta.",
		defesa = "Grito de guerra", dicaDef = "Empurra os inimigos e reduz muito o dano por um instante.",
		especial = "Terremoto", arma = "Machado de guerra", ordem = "Tribo do Trovão", rival = "a Ordem da Espada",
		forja = "Que machado! Quer que eu deixe ainda mais pesado?",
		nota = { vida = 5, dano = 5, rapidez = 1, alcance = 2 },
	},
}
D.GOLPES = {
	cavaleiro = { t = { 0.3, 0.3, 0.42 }, m = { 1, 1, 1.6 }, al = { 1.85, 1.85, 2.15 }, kb = { 4, 4, 7 } },
	ladino = { t = { 0.21, 0.21, 0.21, 0.3 }, m = { 1, 1, 1, 1.8 }, al = { 1.65, 1.65, 1.65, 1.95 }, kb = { 2, 2, 2, 5 } },
	barbaro = { t = { 0.48, 0.48, 0.62 }, m = { 1, 1, 1.7 }, al = { 2.25, 2.25, 2.7 }, kb = { 6, 6, 10 }, volta = true },
}
-- segundos até a defesa voltar
D.ESPERA_DEF = { cavaleiro = 0.25, mago = 1.1, arqueira = 1, ladino = 1.1, barbaro = 2.8 }

-- r: raridade (1 raro, 2 épico, 3 lendário). f: conta como raio, água ou fogo nas fraquezas. b: bônus fixo
D.RODA = { "raio", "veneno", "agua", "luz", "fogo", "cristal", "vento", "lua", "gelo", "magma", "terra", "dragao" }
D.ELEM = {
	raio = { nome = "Raio", r = 1, f = "raio", b = { rit = 0.05 }, bonus = "Ataques 5% mais rápidos", cor = "#ffd83d", cor2 = "#c98a14", claro = "#fff6b8" },
	agua = { nome = "Água", r = 1, f = "agua", b = { cura = 0.4 }, bonus = "Recupera vida aos poucos", cor = "#3fa9f5", cor2 = "#1f5fa8", claro = "#c4ecff" },
	fogo = { nome = "Fogo", r = 1, f = "fogo", b = { dano = 0.05 }, bonus = "Dano +5%", cor = "#ff6a2b", cor2 = "#a83214", claro = "#ffd08a" },
	vento = { nome = "Vento", r = 1, f = "raio", b = { vel = 0.08 }, bonus = "Anda 8% mais rápido", cor = "#8fe8c0", cor2 = "#3a9a78", claro = "#e6fff4", poder = { "Tornado", "Um redemoinho anda para a frente e acerta tudo no caminho." } },
	gelo = { nome = "Gelo", r = 1, f = "agua", b = { def = 0.06 }, bonus = "Recebe 6% menos dano", cor = "#8fd8ff", cor2 = "#4a7fc0", claro = "#ffffff", poder = { "Nevasca", "Estacas de gelo congelam os inimigos por um instante." } },
	terra = { nome = "Terra", r = 1, f = "fogo", b = { vida = 15 }, bonus = "Vida máxima +15", cor = "#d09a5a", cor2 = "#7a5230", claro = "#f4dcb0", poder = { "Muralha de pedra", "Pedras saltam do chão e você recebe bem menos dano por 2 segundos." } },
	cristal = { nome = "Cristal", r = 2, f = "raio", b = { crit = 0.08 }, bonus = "Crítico +8%", cor = "#f08ae8", cor2 = "#9a3fb0", claro = "#ffe0ff", poder = { "Prisma", "Cinco lascas atravessam os inimigos à frente." } },
	veneno = { nome = "Veneno", r = 2, f = "agua", b = { dano = 0.08 }, bonus = "Dano +8%", cor = "#9ada3a", cor2 = "#4f7a1c", claro = "#e4ffa8", poder = { "Névoa tóxica", "Uma nuvem fica no chão e envenena quem estiver dentro." } },
	magma = { nome = "Magma", r = 2, f = "fogo", b = { poder = 0.15 }, bonus = "Poder +15%", cor = "#ff4a3a", cor2 = "#6a1f24", claro = "#ffb060", poder = { "Vulcão", "Quatro erupções seguidas, que queimam." } },
	luz = { nome = "Luz", r = 3, f = "raio", b = { cura = 1, poder = 0.12 }, bonus = "Recupera vida e poder +12%", cor = "#fff0a0", cor2 = "#d8a830", claro = "#ffffff", poder = { "Raio de sol", "Um feixe cai do céu três vezes e cura você e os aliados perto." } },
	lua = { nome = "Lua", r = 3, f = "agua", b = { rit = 0.1, crit = 0.06 }, bonus = "Ataques 10% mais rápidos e crítico +6%", cor = "#a8a0ff", cor2 = "#3f3a8c", claro = "#eceaff", poder = { "Eclipse", "Puxa os inimigos, explode e devolve vida a você." } },
	dragao = { nome = "Dragão", r = 3, f = "fogo", b = { dano = 0.12, def = 0.06 }, bonus = "Dano +12% e recebe 6% menos dano", cor = "#ff7a1a", cor2 = "#8c1430", claro = "#ffe27a", poder = { "Sopro do dragão", "Um jato de fogo enorme à sua frente." } },
}
D.RAROS = { { nome = "Raro", p = 0.66, cor = "#2f7fe0" }, { nome = "Épico", p = 0.26, cor = "#a03fd0" }, { nome = "Lendário", p = 0.08, cor = "#f0a020" } }
-- raio, água e fogo têm um poder para cada classe
D.PODER = {
	cavaleiro = { raio = { "Investida elétrica", "Atravessa os inimigos num relâmpago." }, agua = { "Escudo de água", "Cura e cria uma bolha que absorve dano." }, fogo = { "Espada em chamas", "Por 7 segundos, golpes maiores e que queimam." } },
	mago = { raio = { "Corrente de raios", "Salta entre até cinco inimigos." }, agua = { "Chuva", "Cura você, molha e deixa os inimigos lentos." }, fogo = { "Bola de fogo", "Explode e queima tudo em volta." } },
	arqueira = { raio = { "Flecha-relâmpago", "Um tiro que atravessa tudo em linha reta." }, agua = { "Flecha da maré", "Cura você e estoura uma onda no alvo." }, fogo = { "Leque de brasas", "Cinco flechas que explodem e queimam." } },
	ladino = { raio = { "Rastro do trovão", "Quatro cortes num piscar, pulando entre inimigos." }, agua = { "Lâminas da maré", "Cura você e lança adagas para todos os lados." }, fogo = { "Bomba de fogo", "Deixa uma bomba no chão e pula para trás." } },
	barbaro = { raio = { "Machado trovejante", "Arremessa o machado, que atravessa os inimigos." }, agua = { "Pisão da maré", "Cura você e empurra todos em volta." }, fogo = { "Erupção", "Abre uma linha de fogo no chão." } },
}
D.CURA = { cavaleiro = 0.22, mago = 0, arqueira = 0.16, ladino = 0.17, barbaro = 0.2 }
D.CURA_EL = { luz = 0.14, lua = 0.12 }

D.TIPOS = {
	gosma = { nome = "Gosma", hp = 42, dano = 9, vel = 2.1, xp = 9, moedas = 3, el = "agua", fraco = "raio", pula = true },
	goblin = { nome = "Goblin da brasa", hp = 66, dano = 13, vel = 3.2, xp = 15, moedas = 6, el = "fogo", fraco = "agua" },
	esqueleto = { nome = "Esqueleto musgoso", hp = 82, dano = 14, vel = 2.3, xp = 22, moedas = 9, el = "mata", fraco = "fogo", tiro = 6.2 },
}
D.NUM_TIPO = { "gosma", "goblin", "esqueleto" }
D.FASES = {
	{ fraco = "fogo", cor = "#7a4fb0", nome = "Casca seca" },
	{ fraco = "agua", cor = "#d8502a", nome = "Folhas em brasa" },
	{ fraco = "raio", cor = "#2f86b8", nome = "Seiva encharcada" },
}
-- quem luta colado bate muito mais por segundo: o chefe aguenta mais, para a luta durar parecido em todas as classes
D.CORPO = { cavaleiro = { 1.4, 0.8 }, ladino = { 1.5, 0.74 }, barbaro = { 1.6, 0.85 }, mago = { 1.4, 0.9 }, arqueira = { 1.75, 1 } }
D.MATA = { f = 1.6, v = 150, hp = 1.15, dano = 1.1, chefe = 4200, golpe = 22, ritmo = 1.05, elite = 0.05 }

D.ATRIB = {
	{ id = "forca", nome = "Força", max = 40, meio = 20, ver = function(n) return `Dano dos ataques +{n * 5}%` end },
	{ id = "vital", nome = "Vitalidade", max = 40, meio = 20, ver = function(n) return `Vida máxima +{n * 9}` end },
	{ id = "espirito", nome = "Espírito", max = 40, meio = 20, ver = function(n) return `Energia +{n * 7}, volta mais rápido` end },
	{ id = "elem", nome = "Elemento", max = 40, meio = 20, ver = function(n) return `Poder elemental +{n * 8}%` end },
	{ id = "agil", nome = "Agilidade", max = 30, meio = 15, ver = function(n) return `Andar e atacar +{n * 2}%` end },
	{ id = "sorte", nome = "Sorte", max = 40, meio = 20, ver = function(n) return `Chance de crítico +{string.gsub(tostring(n * 2.5), "%.", ",")}%` end },
}
D.AT = {}
for _, a in D.ATRIB do
	D.AT[a.id] = a
end

-- itens da loja
D.ITENS = {
	{ id = "vermelha", tipo = "uso", campo = "pocoes", max = 9, p = 12, nome = "Poção vermelha", txt = "Cura 45% da vida", cor = "#ff4a68" },
	{ id = "azul", tipo = "uso", campo = "azuis", max = 9, p = 10, nome = "Poção azul", txt = "Devolve 60 de energia", cor = "#4a9aff" },
	{ id = "sabre", tipo = "arma", so = { "cavaleiro" }, p = 45, b = { dano = 0.1, rit = 0.2 }, nome = "Sabre ligeiro", txt = "Dano +10%, golpes 20% mais rápidos", cor = "#9fe8d8" },
	{ id = "prata", tipo = "arma", so = { "cavaleiro" }, p = 85, b = { dano = 0.3, crit = 0.05 }, nome = "Espada de prata", txt = "Dano +30%, crítico +5%", cor = "#ffffff" },
	{ id = "montante", tipo = "arma", so = { "cavaleiro" }, p = 150, b = { dano = 0.65, rit = -0.15, alc = 0.5 }, nome = "Montante do gigante", txt = "Dano +65%, alcance maior, 15% mais lento", cor = "#f0b04a" },
	{ id = "varinha", tipo = "arma", so = { "mago" }, p = 45, b = { dano = 0.1, rit = 0.2 }, nome = "Cajado de salgueiro", txt = "Dano +10%, magias 20% mais rápidas", cor = "#5fd0b0" },
	{ id = "cristal", tipo = "arma", so = { "mago" }, p = 85, b = { dano = 0.25, poder = 0.2 }, nome = "Cajado de cristal", txt = "Dano +25%, poder elemental +20%", cor = "#7fd4ff" },
	{ id = "arqui", tipo = "arma", so = { "mago" }, p = 150, b = { dano = 0.5, rit = -0.1, fura = 3 }, nome = "Cajado do arquimago", txt = "Dano +50%, a magia atravessa inimigos, 10% mais lento", cor = "#ff6fa8" },
	{ id = "arcoc", tipo = "arma", so = { "arqueira" }, p = 45, b = { dano = 0.1, rit = 0.2 }, nome = "Arco curto", txt = "Dano +10%, tiros 20% mais rápidos", cor = "#5fd0b0" },
	{ id = "arcop", tipo = "arma", so = { "arqueira" }, p = 85, b = { dano = 0.25, crit = 0.08 }, nome = "Arco de prata", txt = "Dano +25%, crítico +8%", cor = "#dfe7f2" },
	{ id = "arcog", tipo = "arma", so = { "arqueira" }, p = 150, b = { dano = 0.55, rit = -0.1, fura = 3 }, nome = "Arco do gigante", txt = "Dano +55%, a flecha atravessa inimigos, 10% mais lento", cor = "#f0b04a" },
	{ id = "adagal", tipo = "arma", so = { "ladino" }, p = 45, b = { dano = 0.1, rit = 0.2 }, nome = "Adagas ligeiras", txt = "Dano +10%, golpes 20% mais rápidos", cor = "#9fe8d8" },
	{ id = "adagap", tipo = "arma", so = { "ladino" }, p = 85, b = { dano = 0.25, crit = 0.1 }, nome = "Presas de prata", txt = "Dano +25%, crítico +10%", cor = "#ffffff" },
	{ id = "adagav", tipo = "arma", so = { "ladino" }, p = 150, b = { dano = 0.5, crit = 0.08, alc = 0.3 }, nome = "Ferrões da víbora", txt = "Dano +50%, crítico +8%, alcance maior", cor = "#8fe04a" },
	{ id = "machadoc", tipo = "arma", so = { "barbaro" }, p = 45, b = { dano = 0.1, rit = 0.2 }, nome = "Machadinha", txt = "Dano +10%, golpes 20% mais rápidos", cor = "#9fe8d8" },
	{ id = "machadop", tipo = "arma", so = { "barbaro" }, p = 85, b = { dano = 0.35, alc = 0.25 }, nome = "Machado de prata", txt = "Dano +35%, alcance maior", cor = "#ffffff" },
	{ id = "machadog", tipo = "arma", so = { "barbaro" }, p = 150, b = { dano = 0.7, rit = -0.15, alc = 0.5 }, nome = "Machado do gigante", txt = "Dano +70%, alcance maior, 15% mais lento", cor = "#f0b04a" },
	{ id = "cota", tipo = "corpo", so = { "cavaleiro" }, p = 60, b = { def = 0.12 }, nome = "Cota de malha", txt = "Você recebe 12% menos dano", cor = "#aab4cc" },
	{ id = "placas", tipo = "corpo", so = { "cavaleiro" }, p = 130, b = { def = 0.25 }, nome = "Armadura dourada", txt = "Você recebe 25% menos dano", cor = "#e8b84a" },
	{ id = "manto", tipo = "corpo", so = { "mago" }, p = 60, b = { def = 0.12 }, nome = "Manto encantado", txt = "Você recebe 12% menos dano", cor = "#8a5fd8" },
	{ id = "manto2", tipo = "corpo", so = { "mago" }, p = 130, b = { def = 0.25 }, nome = "Manto das estrelas", txt = "Você recebe 25% menos dano", cor = "#26345e" },
	{ id = "gibao", tipo = "corpo", so = { "arqueira", "ladino" }, p = 60, b = { def = 0.12 }, nome = "Gibão de couro", txt = "Você recebe 12% menos dano", cor = "#9a6438" },
	{ id = "gibaos", tipo = "corpo", so = { "arqueira", "ladino" }, p = 130, b = { def = 0.25 }, nome = "Gibão das sombras", txt = "Você recebe 25% menos dano", cor = "#3a3f5e" },
	{ id = "pele", tipo = "corpo", so = { "barbaro" }, p = 60, b = { def = 0.12 }, nome = "Pele de lobo", txt = "Você recebe 12% menos dano", cor = "#8d8478" },
	{ id = "peleu", tipo = "corpo", so = { "barbaro" }, p = 130, b = { def = 0.25 }, nome = "Pele de urso", txt = "Você recebe 25% menos dano", cor = "#6a4630" },
}
D.IT = {}
for _, i in D.ITENS do
	D.IT[i.id] = i
end
D.FORJA = { 30, 70, 130 }
D.NIVEL_MAX = 40
D.PONTOS_NIVEL = 3
D.CUSTO_PODER = 35
D.NIVEL_ESPECIAL = 3
D.BAUS = {
	{ "Coração de carvalho", "Vida máxima +25." },
	{ "Anel da maré", "Sua energia volta mais rápido." },
	{ "Pedra-trovão", "Seu poder elemental ficou 20% mais forte." },
	{ "Luva do gigante", "Ataque +15%." },
	{ "Botas de névoa", "Você anda 10% mais rápido." },
	{ "Bolsa esquecida", "Você encontrou 25 moedas e uma poção." },
}

-- ---------- a ficha do personagem ----------
function D.novo()
	return {
		v = 1, cls = "", el = "", nivel = 1, xp = 0, moedas = 0, pts = 0, arma = 0,
		st = { forca = 0, vital = 0, espirito = 0, elem = 0, agil = 0, sorte = 0 },
		pocoes = 1, azuis = 0, itens = {}, eq = { arma = "", corpo = "" },
		selos = {}, feitos = {}, falou = false, gato = 0, chefe = 0, cp = "vila", quedas = 0,
	}
end
local function numero(v, min, max, padrao)
	if type(v) ~= "number" or v ~= v then
		return padrao
	end
	return math.clamp(v, min, max)
end
local function lista(v, vale)
	local r = {}
	if type(v) == "table" then
		for _, k in v do
			if type(k) == "string" and vale(k) and not table.find(r, k) then
				table.insert(r, k)
			end
		end
	end
	return r
end
-- arruma uma ficha guardada: completa o que falta e joga fora o que não existe
function D.arrumar(g)
	local S = D.novo()
	if type(g) ~= "table" then
		return S
	end
	S.cls = D.CLASSES[g.cls] and g.cls or ""
	S.el = D.ELEM[g.el] and g.el or ""
	S.nivel = math.floor(numero(g.nivel, 1, D.NIVEL_MAX, 1))
	S.xp = math.floor(numero(g.xp, 0, D.xpProx(S.nivel), 0))
	S.moedas = math.floor(numero(g.moedas, 0, 1e9, 0))
	S.arma = math.floor(numero(g.arma, 0, #D.FORJA, 0))
	local usados = 0
	for _, a in D.ATRIB do
		S.st[a.id] = math.floor(numero(type(g.st) == "table" and g.st[a.id], 0, a.max, 0))
		usados += S.st[a.id]
	end
	S.pts = math.floor(numero(g.pts, 0, 1000, 0))
	S.pocoes = math.floor(numero(g.pocoes, 0, 9, 1))
	S.azuis = math.floor(numero(g.azuis, 0, 9, 0))
	S.itens = lista(g.itens, function(k) return D.IT[k] ~= nil end)
	if type(g.eq) == "table" then
		for t in S.eq do
			S.eq[t] = table.find(S.itens, g.eq[t]) and g.eq[t] or ""
		end
	end
	S.selos = lista(g.selos, function(k) return k == "B" or k == "C" or k == "E" end)
	S.feitos = lista(g.feitos, function(k) return #k < 12 end)
	S.falou = g.falou == true
	S.gato = math.floor(numero(g.gato, 0, 3, 0))
	S.chefe = math.floor(numero(g.chefe, 0, 1e6, 0))
	S.cp = g.cp == "mata" and "mata" or "vila"
	S.quedas = math.floor(numero(g.quedas, 0, 1e6, 0))
	return S
end
function D.feito(S, k)
	return table.find(S.feitos, k) ~= nil
end
-- depois da metade, cada ponto vale meio
function D.valePts(id, n)
	local m = D.AT[id].meio
	return n <= m and n or m + (n - m) / 2
end
function D.bonus(S, c)
	local n = 0
	for _, t in { "arma", "corpo" } do
		local i = D.IT[S.eq[t]]
		if i and i.b[c] then
			n += i.b[c]
		end
	end
	local e = D.ELEM[S.el]
	return n + (e and e.b[c] or 0)
end
function D.xpProx(nivel)
	return math.floor(30 * nivel ^ 1.35 + 0.5)
end
function D.vidaMax(S)
	return math.floor(D.CLASSES[S.cls].hp + D.valePts("vital", S.st.vital) * 9 + (D.feito(S, "b1") and 25 or 0) + (S.nivel - 1) * 6 + D.bonus(S, "vida") + 0.5)
end
function D.ataque(S)
	local atk = 1 + D.valePts("forca", S.st.forca) * 0.05 + (D.feito(S, "b4") and 0.15 or 0)
	return D.CLASSES[S.cls].atk * (1 + (S.nivel - 1) * 0.08) * atk * (1 + S.arma * 0.22) * (1 + D.bonus(S, "dano"))
end
function D.energiaMax(S)
	return 100 + math.floor(D.valePts("espirito", S.st.espirito) * 7)
end
function D.regen(S)
	return 7 + D.valePts("espirito", S.st.espirito) * 0.5 + (D.feito(S, "b2") and 3 or 0) + D.bonus(S, "regen")
end
function D.poder(S)
	return 1 + D.valePts("elem", S.st.elem) * 0.08 + (D.feito(S, "b3") and 0.2 or 0) + D.bonus(S, "poder")
end
function D.ritmo(S)
	return (1 + D.valePts("agil", S.st.agil) * 0.02) * (1 + D.bonus(S, "rit"))
end
function D.critico(S)
	return 0.08 + D.valePts("sorte", S.st.sorte) * 0.025 + (S.gato == 3 and 0.1 or 0) + D.bonus(S, "crit") + (D.CLASSES[S.cls].crit or 0)
end
-- em studs por segundo
function D.velocidade(S)
	return D.CLASSES[S.cls].vel * 4 * (1 + D.valePts("agil", S.st.agil) * 0.02 + (D.feito(S, "b5") and 0.1 or 0)) * (1 + D.bonus(S, "vel"))
end
-- quanto os monstros aguentam e batem contra este herói: bom equipamento ajuda, mas a luta não perde a graça
function D.desafio(S)
	local forca = D.ataque(S) / D.CLASSES[S.cls].atk * D.ritmo(S) * (1 + 0.8 * D.critico(S)) * (0.6 + 0.4 * D.poder(S))
	local resist = D.vidaMax(S) / (1 - math.min(0.75, D.bonus(S, "def")))
	return math.max(1, forca / D.MATA.f) ^ 0.92, math.max(1, resist / D.MATA.v) ^ 0.8
end
function D.poderDe(cls, el)
	return D.ELEM[el].poder or D.PODER[cls][el]
end
function D.serve(i, cls)
	return i.so == nil or table.find(i.so, cls) ~= nil
end

-- ---------- a roleta ----------
-- cont: quantos jogadores deste servidor já têm cada elemento. Os mais repetidos ficam menos prováveis
function D.chances(cont)
	cont = cont or {}
	local l = {}
	for r, R in D.RAROS do
		local els, min = {}, math.huge
		for _, k in D.RODA do
			if D.ELEM[k].r == r then
				table.insert(els, k)
				min = math.min(min, cont[k] or 0)
			end
		end
		local soma = 0
		for _, k in els do
			soma += 1 / (1 + 0.5 * ((cont[k] or 0) - min))
		end
		for _, k in els do
			l[k] = R.p / (1 + 0.5 * ((cont[k] or 0) - min)) / soma
		end
	end
	return l
end
function D.sortear(ch, sorte)
	local v = sorte
	for _, k in D.RODA do
		v -= ch[k]
		if v < 0 then
			return k
		end
	end
	return D.RODA[1]
end

-- o que fazer agora: texto e lugar no mapa
function D.missao(S)
	if S.chefe > 0 then
		if not D.feito(S, "mirta") then
			return "Volte à vila e fale com a Anciã Mirta", 22, 71
		end
		return "O caminho das Minas Congeladas abre em breve. Fique mais forte!", nil, nil
	end
	if not S.falou then
		return "Fale com a Anciã Mirta, na praça", 22, 71
	end
	if #S.selos < 3 then
		return `Quebre os selos da floresta ({#S.selos} de 3)`, nil, nil
	end
	return "Derrote a Árvore Ancestral, ao norte", 24, 16
end
return D
