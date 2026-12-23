"""ساخت public/maqale.pdf و public/og.png از خروجی dist (اول: npm run build)."""
import http.server, threading, functools
from playwright.sync_api import sync_playwright

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 4555), functools.partial(H, directory='dist'))
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.goto('http://127.0.0.1:4555/matn/'); pg.evaluate('document.fonts.ready')
    pg.pdf(path='public/maqale.pdf', prefer_css_page_size=True, print_background=True, display_header_footer=True,
           header_template='<i></i>', footer_template='<div style="width:100%;text-align:center;font-size:9px"><span class="pageNumber"></span></div>')
    pg = b.new_page(viewport={'width': 1200, 'height': 630})
    pg.goto('http://127.0.0.1:4555/#top'); pg.wait_for_timeout(2700)
    pg.add_style_tag(content='.board-ctl,.bar{display:none!important}.hero{padding-top:0!important;min-height:630px!important}.board{width:940px!important}.street-in{padding:12px 0!important}.who,.street .cta{display:none!important}')
    pg.wait_for_timeout(300); pg.screenshot(path='public/og.png')
    b.close()
