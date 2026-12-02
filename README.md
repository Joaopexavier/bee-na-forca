# Béé na Forca! 🐑

Jogo da forca interativo da Béé, feito a partir da apresentação. Site em Node.js, sem dependências externas.

## Como rodar

Precisa do [Node.js](https://nodejs.org) 18 ou mais novo.

```bash
npm start
```

Depois abra http://localhost:3000 no navegador.

Para mudar a porta: `PORT=8080 npm start`.
Durante o desenvolvimento, `npm run dev` reinicia o servidor sozinho quando um arquivo muda.

## Como jogar

- 3 rodadas, 6 vidas por palavra
- Jogue clicando nas letras ou pelo teclado
- Acentos e Ç contam como a letra simples
- Respostas com espaço aparecem uma palavra por linha
- O botão de tela cheia ajuda a apresentar no projetor

## Trocar as palavras

- **Para todo mundo:** edite `data/words.json` (uma palavra por item). O servidor entrega essa lista em `/api/words`.
- **Só no seu navegador:** use o lápis no canto superior direito do jogo.

## Estrutura

```
server.js           servidor HTTP (arquivos + /api/words)
data/words.json     palavras padrão
public/index.html   página do jogo
public/css/         estilos
public/js/game.js   lógica do jogo
public/img/         desenhos da Béé e da forca
```
