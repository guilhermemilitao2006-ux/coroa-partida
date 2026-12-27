// INÍCIO: monta o mundo e liga o jogo. Carrega por último, depois de todas as partes.
// guarda o que cada região montou, para só desenhar a região em que o jogador está
for (const [k, f] of [['sup', () => { montarMundo(); montarCampo(); }], ['mina', montarMina], ['pantano', montarPantano], ['castelo', montarCastelo], ['praia', montarPraia]]) { const n = cena.children.length; f(); CENARIOS[k] = cena.children.slice(n).filter(o => o.isInstancedMesh); } montarTorre(); prepararMapa(); telaChao.width = telaChao.height = 1; circulo(24, 8, 1.3, 'arena', SOLIDO); mc = modeloChefe(); mc.g.position.set(24, 0, 8); cena.add(mc.g); chao0 = chao.slice(); povoar(); montarObjetos();
for (const n in ICONES) document.querySelectorAll(`[data-i="${n}"]`).forEach(e => e.src = icone(n));
addEventListener('resize', () => { tamanho(); desenharMapao(); }); tamanho(); menu(); $('#carrega').remove(); requestAnimationFrame(quadro);
