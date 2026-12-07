# Modelos do @sitesprofissionaispnegocios

- `carrossel-template.html`: carrossel 4:5 (1080×1350), uma `<section class="s">` por slide. Renderizar cada seção com Playwright + /usr/bin/google-chrome e salvar em JPEG (qualidade 95, até 8 MB).
- `reels-template.html`: Reels 9:16 (1080×1920) animado por `setT(t)`; cenas `.sc` com `data-t0/data-t1`, elementos `.e` com `data-in`, digitação `data-type`, legendas palavra por palavra em `CAPS` (palavra-chave entre *asteriscos*).
- `render_reels.py`: `python3 render_reels.py prev` (quadros de teste) ou `full` (gera video_tmp.mp4 a 30 fps). Ajustar caminhos e TOTAL.
- Áudio: trilha sintetizada em numpy (acordes Am-F-C-G, batida leve, transições SUAVES: ruído filtrado baixo + sino leve, nunca impacto grave), mixado com ffmpeg `-c:v copy -c:a aac`.

Identidade: azul-marinho #0A1830→#050C19, dourado #C9A45C/#EBD3A0 só como destaque, Inter Display (títulos 600, tracking -0.045em) + Crimson Text itálico dourado nas palavras de destaque (classe `.g` já tem padding para não cortar "?"). Margens de 100 px, rodapé com @ e "NN / total". Sem banco de imagens, sem inventar clientes, números ou depoimentos.
