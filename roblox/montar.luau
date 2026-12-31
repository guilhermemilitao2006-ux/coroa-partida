-- Monta o lugar do Roblox: lune run roblox/montar.luau
local fs = require("@lune/fs")
local luau = require("@lune/luau")
local roblox = require("@lune/roblox")
local Instance, Enum, Color3, Vector3 = roblox.Instance, roblox.Enum, roblox.Color3, roblox.Vector3
local AQUI = "roblox/"
local function ler(p)
	return fs.readFile(AQUI .. "fonte/" .. p)
end
local function novo(classe, pai, props)
	local i = Instance.new(classe)
	for k, v in props or {} do
		i[k] = v
	end
	i.Parent = pai
	return i
end
local function carregar(fonte, req)
	return luau.load(luau.compile(fonte), { debugName = "modulo", environment = { require = req, Vector3 = Vector3, script = nil } })()
end
local game = Instance.new("DataModel")
local workspace = game:GetService("Workspace")
workspace.StreamingEnabled = false
workspace.FallenPartsDestroyHeight = -300
local M = carregar(ler("comum/Mapa.luau"))
local D = carregar(ler("comum/Dados.luau"))
local n = require("./ferramentas/mundo")(M, D, workspace)

-- luz de fim de tarde, com névoa leve
local luz = game:GetService("Lighting")
for k, v in { ClockTime = 15.2, Brightness = 2.4, Ambient = Color3.fromHex("#6a6488"), OutdoorAmbient = Color3.fromHex("#9a94b0"), GlobalShadows = true, GeographicLatitude = 28, EnvironmentDiffuseScale = 0.4, EnvironmentSpecularScale = 0.3 } do
	luz[k] = v
end
novo("Atmosphere", luz, { Density = 0.28, Offset = 0.1, Color = Color3.fromHex("#c8dcf0"), Decay = Color3.fromHex("#8aa0c8"), Glare = 0, Haze = 1.2 })
novo("ColorCorrectionEffect", luz, { Saturation = 0.18, Contrast = 0.06, Brightness = 0.02 })
novo("BloomEffect", luz, { Intensity = 0.35, Size = 18, Threshold = 1.6 })

local rep = game:GetService("ReplicatedStorage")
local comum = novo("Folder", rep, { Name = "Comum" })
for _, a in { "Dados", "Mapa", "Icones", "Armas" } do
	novo("ModuleScript", comum, { Name = a, Source = ler(`comum/{a}.luau`) })
end
local remotos = novo("Folder", rep, { Name = "Remotos" })
for _, a in { "Acao", "Evento", "Estado" } do
	novo("RemoteEvent", remotos, { Name = a })
end
local serv = novo("Folder", game:GetService("ServerScriptService"), { Name = "Servidor" })
novo("ModuleScript", serv, { Name = "Luta", Source = ler("servidor/Luta.luau") })
novo("Script", serv, { Name = "Principal", Source = ler("servidor/Principal.server.luau") })

local sp = game:GetService("StarterPlayer")
sp.EnableMouseLockOption = false
sp.DevCameraOcclusionMode = Enum.DevCameraOcclusionMode.Invisicam
sp.CameraMinZoomDistance, sp.CameraMaxZoomDistance = 12, 46
sp.CharacterWalkSpeed, sp.CharacterJumpHeight, sp.CharacterUseJumpPower = 0, 6, false
local sps, scs = novo("StarterPlayerScripts", sp), novo("StarterCharacterScripts", sp)
local cli = novo("Folder", sps, { Name = "Cliente" })
for _, a in { "Efeitos", "Telas", "Bichos" } do
	novo("ModuleScript", cli, { Name = a, Source = ler(`cliente/{a}.luau`) })
end
novo("LocalScript", cli, { Name = "Cliente", Source = ler("cliente/Cliente.client.luau") })
-- desliga a vida que volta sozinha: aqui quem cuida da vida são as regras do jogo
novo("Script", scs, { Name = "Health", Source = "-- vazio de propósito: a vida é controlada pela Luta" })
local players = game:GetService("Players")
players.RespawnTime = 4
game:GetService("StarterGui")
game:GetService("ServerStorage")
game:GetService("SoundService")

if not fs.isDir(AQUI .. "saida") then
	fs.writeDir(AQUI .. "saida")
end
local b = roblox.serializePlace(game)
fs.writeFile(AQUI .. "saida/CoroaPartida.rbxl", b)
print(`pronto: {n} blocos, {math.floor(buffer and typeof(b) == "buffer" and buffer.len(b) / 1024 or #b / 1024)} KB`)
