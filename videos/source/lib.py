import http.server,threading,functools,json,base64,sys,os
from playwright.sync_api import sync_playwright
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
def serve():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory='/home/claude/v3'));threading.Thread(target=s.serve_forever,daemon=True).start();return s.server_port
def page(p,vid,port):
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':1920,'height':1080});g.on('console',lambda m:None if 'GPU stall' in m.text or 'GL Driver' in m.text else print('  >',m.text[:600]));g.on('pageerror',lambda e:print('  !!',str(e)[:600]))
    g.goto(f'http://127.0.0.1:{port}/play.html?v={vid}');g.wait_for_function('window.ready',timeout=60000)
    if g.evaluate('window.ready')==2:raise SystemExit('video did not start')
    return b,g
