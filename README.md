# Coroa Partida

RPG de ação 3D em pixel art. A aventura inteira roda solo ou online, com uma torre de chefes para grupos de até 4 e um chefe do mundo a cada meia hora, que a sala inteira enfrenta junta, e uma arena de duelos um contra um.

## Rodar no seu computador

Precisa do Node.js 20 ou mais novo.

    npm install
    npm start

Abra http://localhost:3000 e clique em **Jogar online**. Quem estiver na mesma rede entra pelo endereço do seu computador.

## Colocar na internet

A hospedagem precisa ter três coisas:

1. Rodar Node.js (ou Docker) o tempo todo. Hospedagem só de páginas não serve.
2. Aceitar WebSocket.
3. Ter um **disco permanente**. Sem ele, os personagens somem a cada atualização.

| Ajuste | Valor |
| --- | --- |
| Instalar | `npm install` |
| Iniciar | `npm start` |
| `DADOS` | pasta do disco permanente, por exemplo `/dados` |
| `PORT` | quase toda hospedagem define sozinha |

Use uma única máquina: as salas ficam na memória dela. Faça cópia da pasta `DADOS` de vez em quando.

### Railway

1. **+ New**, **GitHub Repo**, e escolha este repositório. O `Dockerfile` já cuida da instalação.
2. **Settings**, **Volumes**, **Add Volume**, com **Mount Path** `/dados`.
3. **Deploy**.
4. **Settings**, **Networking**, **Generate Domain**: esse é o link do jogo.

## Arquivos

- `servidor.js`: salas, grupos, lutas e personagens salvos
- `jogo/three.min.js`: motor 3D Three.js r128 (licença MIT); `jogo/jersey15.woff2`: letra Jersey 15 (licença em `licencas/`). Nada é carregado de outros sites, e o servidor manda o navegador recusar o que vier de fora
- `loja.js`: venda do passe pago por Pix, pelo Mercado Pago. Fica fechada até existirem três variáveis na Railway: `MP_CHAVE` (chave secreta, nunca no código nem no GitHub), `CONTATO` (e-mail para dúvidas e devoluções, aparece na tela) e `LOJA` (`1` abre para todos; o nome de um personagem abre só para ele, para testar). O preço é `PRECO`, em centavos, em `jogo/passe.js`. O servidor pergunta ao Mercado Pago se o Pix caiu; devolver o dinheiro por lá tira os visuais sozinho em até 12 horas. Teste com um banco de mentira: `node teste-loja.js . servidor`
- `clas.js`: clãs do online (criar, convites, cargos, pontos, meta e prêmio da semana). Um arquivo por clã em `DADOS/clas`. As regras ficam em `jogo/cla.js` e as telas em `jogo/telacla.js`, abertas pelo troféu. Não dá força e não tem conversa livre, só frases prontas. Testes: `teste-cla.js`.
- `jogo/luxo.js`: visuais pagos do passe (só desenho) e a coleção da mochila, com uma capa por temporada (`PASSE.PASSES` em `jogo/passe.js`). O que é de cada um fica no servidor (`p.pago` e `p.luxo`); a venda é do `loja.js`. Para testar no computador: `PAGO_TESTE=1 npm start`, que nunca funciona na Railway
- `bando.js`: os monstros comuns do online, os mesmos para a sala toda (vida, morte, prêmio de quem ajudou e hora de voltar). `jogo/ninhos.js`: onde cada um nasce (servidor e solo usam a mesma lista). `jogo/junto.js`: no aparelho, a ligação com esses monstros e o desenho dos golpes dos outros jogadores. Testes: `teste-juntos.js`
- `conta.js`: e-mail e senha do personagem online (scrypt, tentativas limitadas; a senha nunca é guardada). A pasta `DADOS` passa a ter e-mails: não deixe cópia dela em lugar público
- `jogo/regras.js`: chefes, itens e luta (o servidor e o modo solo usam o mesmo arquivo)
- `jogo/desafio.js`: dificuldade de cada região da história
- `jogo/mochila.js`: mochila com o herói vestido, itens, técnicas, visual e poções
- `jogo/aparencia.js`: masculino ou feminino em todas as classes e as cores de pele, cabelo e roupa (só o desenho; o servidor usa o mesmo arquivo para conferir)
- `jogo/provas.js`: lista de técnicas, títulos e auras e o que cada um pede; `jogo/tecnicas.js`: o que elas fazem na luta
- `jogo/pesadelo.js`: Modo Pesadelo dos quatro chefes da história
- `jogo/castelo.js`: Castelo do Rei Sem Rosto (mapa, segredos, retratos e o Rei)
- `jogo/campo.js`: lado leste do mapa principal (Campos Dourados, com a fazenda da Dona Rosa, e Bosque de Outono)
- `jogo/terras.js`: as terras em volta da vila (Vale dos Cogumelos, Deserto Dourado, Terras de Cinza, Serra Branca e Lago do Coração), com monstros, moradores e o Guardião de Brasa
- `jogo/missoes.js`: missões secundárias e a aba de missões do mapa
- `jogo/surpresas.js`: achados do dia, mascate, estrela cadente, saqueador e bichinhos
- `jogo/praia.js`: Costa dos Corais, com a missão secundária do farol, o Rei Pinça e os tesouros do dia
- `jogo/semana.js`: tela do Desafio da semana (chefe, regras e prêmio ficam em `regras.js`; o ranking, em `servidor.js`)
- `jogo/renascer.js`: Altar da Fênix, onde quem chega ao nível 40 pode pagar moedas para renascer (preços e contas ficam em `regras.js`; no online quem cobra é o servidor)
- `jogo/ranking.js`: tela do ranking dos mais fortes, só no online (a conta da Força fica em `regras.js`; a ordem e os avisos, em `servidor.js`)
- `jogo/passe.js`: Passe do Eclipse (datas da temporada, luas, missões e prêmios; o servidor usa o mesmo arquivo); `jogo/luxo.js`: visuais do passe pago, desligados (`vende` em `passe.js`) até existir login, compra e a parte do online; `jogo/telapasse.js`: a tela dele, que abre pela tela inicial e pelo eclipse ao lado das moedas, durante o jogo. É de graça e não dá força. Para uma temporada nova, mude `INICIO`, `FIM` e os prêmios e zere o que cada personagem guardou
- `jogo/duelo.js`: regras da arena (servidor e treino solo usam o mesmo arquivo); `jogo/arena.js`: portão, telas e convite
- `jogo/torre.js`: desenho da torre
- `jogo/online.js`: telas e conexão do modo online
- `teste*.js`, `sim-torre.js`: testes (`teste-mochila.js`: mochila cheia e peso de cada um no Titã; `teste-aparencia.js`: criar o personagem, cores e o que os outros veem; `teste-lendario.js`: o teste de elementos lendários, só para o personagem do dono; `teste-passe.js`: luas, prêmios e telas do passe; `teste-ranking.js`: conta da Força, ordem e avisos; `teste-forja.js`: a forja melhora os itens da mochila; `teste-vila.js`: a vila arrumada (posições em `VILA`, no `mundo.js`); `teste-versao.js`: o jogo aberto se atualiza sozinho; `teste-renascer.js`: preço, contas e confirmação do renascimento; `teste-recomeco.js`: o recomeço geral tira os personagens antigos uma vez só e guarda cópia; `teste-aviso.js`: o aviso não cobre a luta em nenhuma tela)
