// NINHOS: onde nasce cada monstro comum do mapa. A mesma lista vale no solo e no servidor, que usa a posição dela como número do monstro: só acrescente no fim de cada região.
const NINHOS = (() => {
  const desce = (l, y0) => l.map(([t, x, y]) => [t, x, y + y0]);
  const mata = [['gosma', 23, 47], ['gosma', 26, 50], ['gosma', 21, 50], ['goblin', 31, 44], ['gosma', 17, 46], ['goblin', 25, 41], ['goblin', 21, 34], ['gosma', 27, 34], ['esqueleto', 30, 31], ['goblin', 34, 28], ['esqueleto', 35, 23], ['goblin', 18, 31], ['esqueleto', 24, 25], ['goblin', 22, 25], ['esqueleto', 18, 25]];
  const mina = desce([['morcego', 36, 57], ['morcego', 33, 61], ['aranha', 38, 62], ['mineiro', 24, 47], ['morcego', 21, 52], ['aranha', 27, 52], ['mineiro', 25, 32], ['aranha', 21, 33], ['morcego', 31, 44], ['morcego', 17, 47], ['aranha', 31, 35]], 104);
  const pantano = desce([['sapo', 13, 20], ['planta', 13, 14], ['sapo', 35, 17], ['planta', 40, 23], ['bruxinha', 34, 21], ['sapo', 27, 24], ['sapo', 10, 27], ['planta', 17, 32], ['bruxinha', 38, 29], ['sapo', 32, 32], ['planta', 31, 41], ['sapo', 17, 41], ['bruxinha', 32, 48]], 230);
  const castelo = desce([['oco', 20, 67], ['livro', 28, 67], ['oco', 19, 48], ['espectro', 29, 47], ['oco', 28, 55], ['livro', 20, 55], ['livro', 11, 48], ['livro', 6, 55], ['oco', 42, 55], ['espectro', 37, 48], ['espectro', 28, 37], ['oco', 20, 36], ['espectro', 39, 33], ['oco', 14, 71]], 322);
  const praia = desce([['caranguejo', 27, 48], ['caranguejo', 23, 43], ['caranguejo', 30, 50], ['caranguejo', 21, 31], ['caranguejo', 27, 29], ['aguaviva', 28, 57], ['aguaviva', 33, 59], ['caranguejo', 24, 61], ['aguaviva', 18, 64], ['aguaviva', 20, 59], ['caranguejo', 7, 25], ['aguaviva', 12, 19], ['pirata', 6, 50], ['pirata', 13, 53], ['pirata', 8, 57], ['pirata', 11, 48]], 422);
  const campo = [['javali', 58, 43], ['javali', 65, 43], ['raposa', 60, 49], ['raposa', 74, 39], ['javali', 76, 44], ['raposa', 56, 31], ['javali', 53, 33], ['javali', 64, 29], ['raposa', 72, 35], ['goblin', 60, 23], ['raposa', 55, 19], ['goblin', 74, 13], ['goblin', 76, 17], ['javali', 71, 17]];
  return { mata, mina, pantano, castelo, praia, campo, lista: [...mata, ...mina, ...pantano, ...castelo, ...praia, ...campo] };
})();
if (typeof module !== 'undefined') module.exports = NINHOS;
