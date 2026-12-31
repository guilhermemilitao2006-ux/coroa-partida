# Coroa Partida no Roblox

Primeira versão: a Vila do Vale, a Floresta Sussurrante e a Árvore Ancestral, para um ou vários jogadores no mesmo mundo.
O jogo do site não usa nada desta pasta.

| Pasta | O que tem |
| --- | --- |
| `fonte/comum` | números do jogo, mapa, armas e ícones |
| `fonte/servidor` | regras da luta e salvamento |
| `fonte/cliente` | telas, botões, monstros e efeitos |
| `ferramentas` | constrói o mundo e testa tudo sem abrir o Roblox |
| `montar.luau` | junta tudo em `saida/CoroaPartida.rbxl` |

Precisa do [lune](https://github.com/lune-org/lune). Rode sempre na raiz do repositório:

```bash
lune run roblox/montar.luau
lune run roblox/ferramentas/testar-luta.luau historia   # ou elementos, poderes, grupo, regras
lune run roblox/ferramentas/testar-lugar.luau tudo      # ou volta, semcofre, trapaca; junte "celular" para testar o toque
```

Os testes rodam num Roblox de mentira. Animação, câmera, som e o salvamento de verdade só dá para conferir no Roblox Studio.
