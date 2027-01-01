// CLÃS: regras que o navegador e o servidor usam. Só existem no online e não dão força. Quem soma os pontos e paga é o servidor (clas.js).
const CLA = (() => {
  const DESENHOS = [['eclipse', 'Eclipse'], ['lobo', 'Lobo'], ['dragao', 'Dragão'], ['fenix', 'Fênix'], ['coroa', 'Coroa'], ['caveira', 'Caveira'], ['gato', 'Gato'], ['espada', 'Espada'], ['machado', 'Machado'], ['arco', 'Arco'], ['cajado', 'Cajado'], ['estrela', 'Estrela'], ['vida', 'Coração'], ['raio', 'Raio'], ['fogo', 'Fogo'], ['gelo', 'Gelo']];
  // nome, lado claro, lado escuro, cor da sigla em cima do jogador
  const CORES = [['Roxo', '#6a3fa8', '#4d2a86', '#d3a8ff'], ['Vermelho', '#c0392b', '#8a2320', '#ff9a8a'], ['Azul', '#2c6bb8', '#1c4a8a', '#8fc4ff'], ['Verde', '#2f8a4a', '#1f6334', '#8fe8a0'], ['Laranja', '#d07a1a', '#9a5410', '#ffc07a'], ['Rosa', '#c8488a', '#8f2f62', '#ffa8d0'], ['Turquesa', '#1f8f8f', '#146464', '#7fe8e0'], ['Vinho', '#7a2040', '#54142c', '#f0a0b8'], ['Marrom', '#8a5a33', '#603c20', '#e8c090'], ['Cinza', '#5a6078', '#3b4056', '#c8d0e4'], ['Preto', '#33304a', '#201d30', '#b8b0d8'], ['Areia', '#b89a5a', '#8f7440', '#ffe8a8']];
  const RECADOS = ['Vamos subir a torre?', 'O Titã acordou!', 'Quem quer duelar?', 'Falta pouco para a meta!', 'Estou jogando, venham!', 'Preciso de ajuda', 'Boa, clã!', 'Bem-vindo ao clã!', 'Volto mais tarde', 'Obrigado!'];
  const PRECO = 500, MAX = 20, PREMIO = 300, TOPO = [500, 300, 200], MINIMO = 50, TETO = 200, TETO_MATA = 60;
  const PONTOS = { mata: 1, torre: 10, duelo: 5, vitoria: 10, titan: 20, gigante: 10, semana: 25, mural: 10, caca: 10 };
  // a meta cresce com o tamanho do clã. n é o maior número de membros que ele teve na semana, para ninguém tirar gente e baixar a meta
  const meta = n => 500 * Math.max(2, Math.min(MAX, n));
  const nome = n => String(n || '').normalize('NFC').replace(/[^\p{L}\p{N} '-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16), sigla = s => String(s || '').normalize('NFD').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  return { DESENHOS, CORES, RECADOS, PRECO, MAX, PREMIO, TOPO, MINIMO, TETO, TETO_MATA, PONTOS, meta, nome, sigla };
})();
if (typeof module !== 'undefined') module.exports = CLA;
