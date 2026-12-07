import sys, subprocess
from playwright.sync_api import sync_playwright
mode=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome")
    pg=b.new_page(viewport={"width":1080,"height":1920})
    pg.goto("file:///home/claude/reel2/reel.html"); pg.wait_for_timeout(700)
    if mode=="prev":
        for t in [2.6,4.8,7.9,10.9,13.9,16.8,19.6,22.8]:
            pg.evaluate(f"setT({t})"); pg.screenshot(path=f"prev_{t}.jpg",type="jpeg",quality=85)
    else:
        FPS=30; N=int(23.6*FPS)
        ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","image2pipe","-framerate",str(FPS),"-c:v","mjpeg","-i","-","-c:v","libx264","-preset","veryfast","-crf","18","-pix_fmt","yuv420p","video_tmp.mp4"],stdin=subprocess.PIPE)
        for n in range(N):
            pg.evaluate(f"setT({n/FPS})")
            ff.stdin.write(pg.screenshot(type="jpeg",quality=92))
        ff.stdin.close(); ff.wait()
    b.close()
