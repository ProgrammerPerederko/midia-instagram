# Reels em HTML (modelo aprovado em 08/12/2026)

Visual da marca: fundo azul-marinho escuro, dourado de destaque, branco. Texto animado, ensinando algo real.

- `notebook.html` — modelo "notebook": 6 cenas, 15 s. Abertura "SITES PARA NEGÓCIOS", notebook acende com o site,
  3 benefícios (cada um com um print PARADO do site na tela, sem zoom) e CTA "Comente PALAVRA" com a tela apagando (loop).
  Configurações prontas em `CFGS`: `forno`, `barbearia`, `estetica` (prints em `telas/`). Para um negócio novo,
  tire 4 prints 1440×900 (JPEG 92) do site e acrescente uma configuração.
- `tipografia.html` — modelo "tipografia": 19,5 s, letras sorteando fontes até cair na fonte da marca e um texto de site
  consertado ao vivo, com medidor (vermelho/cinza fora do ideal, dourado dentro).
- `render.py` — `python3 render.py notebook.html forno saida.mp4` (ou `tipografia.html - saida.mp4`).
  Para conferir quadros: `python3 render.py notebook.html forno - 3.2 8.6`. Trilha: `trilha.mp4`.

Regras: varie fontes e cenas a cada peça (mesma paleta). Prints parados, nada de zoom, nada de linha diagonal na tela apagada.
Nunca invente números, clientes ou depoimentos. A prévia da Dra. Karla Lima (previas/clinica-lima) NÃO pode ser usada.
Se precisar de foto realista, peça ao Daniel para gerar no Gemini (mande o prompt pronto).
