"""Renderiza um Reels a partir de uma página HTML com window.render(t).

Uso:
  python3 render.py notebook.html forno saida.mp4          # modelo do notebook (forno | barbearia | estetica)
  python3 render.py tipografia.html - saida.mp4             # modelo de tipografia
  python3 render.py notebook.html forno - 3.2 8.6           # só quadros de conferência (jpg)

Precisa de Playwright + Chrome e ffmpeg. A trilha vem de --audio (padrão: trilha.mp4 nesta pasta, se existir).
"""
import os, sys, subprocess
from playwright.sync_api import sync_playwright

D = os.path.dirname(os.path.abspath(__file__)) + '/'
# cenas (início, fim) em segundos de cada modelo
CENAS = {
    'notebook.html': [[0, 2], [2, 4.4], [4.4, 7], [7, 10], [10, 13], [13, 15]],
    'tipografia.html': [[0, 2.9], [2.9, 7.3], [7.3, 11.6], [11.6, 15.9], [15.9, 19.5]],
}
html, cfg, out = sys.argv[1], sys.argv[2], sys.argv[3]
stills = sys.argv[4:]
S = CENAS[html]
url = 'file://' + D + html + ('' if cfg == '-' else '?c=' + cfg)
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 1080, 'height': 1920})
    pg.goto(url); pg.wait_for_timeout(1500)
    if out == '-':
        for t in stills:
            pg.evaluate(f'render({t})'); pg.screenshot(path=D + f'quadro_{cfg}_{t}.jpg', type='jpeg', quality=88)
        sys.exit(0)
    parts = []
    for i, (s0, s1) in enumerate(S):
        tmp, fin = D + f'_cena{i}.tmp.mp4', D + f'_cena{i}.mp4'
        ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '30', '-i', '-',
                               '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30', tmp], stdin=subprocess.PIPE)
        for f in range(int(round((s1 - s0) * 30))):
            pg.evaluate(f'render({s0 + f / 30})')
            ff.stdin.write(pg.screenshot(type='jpeg', quality=92))
        ff.stdin.close(); ff.wait()
        if ff.returncode: sys.exit('falhou na cena %d' % i)
        os.rename(tmp, fin); parts.append(fin)
    b.close()

lst = D + '_lista.txt'
open(lst, 'w').write(''.join(f"file '{x}'\n" for x in parts))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', D + '_video.mp4'], check=True)
audio = os.environ.get('AUDIO', D + 'trilha.mp4')
dur = S[-1][1]
if os.path.exists(audio):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', D + '_video.mp4', '-stream_loop', '-1', '-i', audio, '-map', '0:v', '-map', '1:a',
                    '-c:v', 'copy', '-af', f'atrim=0:{dur},afade=t=out:st={dur - 1.2}:d=1.2', '-c:a', 'aac', '-b:a', '192k', '-t', str(dur), out], check=True)
else:
    os.replace(D + '_video.mp4', out)
for x in parts + [lst, D + '_video.mp4']:
    if os.path.exists(x): os.remove(x)
print('ok', out)
