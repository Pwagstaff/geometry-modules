"""Builds the Unit 2 notes: two web pages (unit2-notes.html, unit2-guided-notes.html) and two tagged PDFs.
Edit the text below, then run: python3 notes/make-notes.py [folder with @fontsource fonts]
[[answer|label]] is bold in the notes and a labeled blank in the guided notes."""
import re, sys, os, base64
HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = sys.argv[1] if len(sys.argv) > 1 else ''

def grid():
    g = ''.join(f'M{5+11*i} 5V115M5 {5+11*i}H115' for i in range(11))
    return f'<path d="{g}" stroke="#cfd8e1" stroke-width="1" fill="none"/><path d="M60 3V117M3 60H117" stroke="#15181d" stroke-width="1.4"/>'
X = lambda x: 60 + 11 * x
Y = lambda y: 60 - 11 * y
def tri(p, c, fill):
    return f'<path d="M' + 'L'.join(f'{X(a)} {Y(b)}' for a, b in p) + f'Z" stroke="{c}" stroke-width="2" fill="{c if fill else "none"}" fill-opacity=".16" stroke-linejoin="round"/>'
def lab(x, y, t, c): return f'<text x="{x}" y="{y}" font-size="12" font-weight="700" fill="{c}" text-anchor="middle">{t}</text>'
B, O = '#2049e0', '#c4380e'
def svg(alt, body, i):
    return f'<svg class="fig" viewBox="0 0 120 120" role="img" aria-label="{alt}"><defs><marker id="a{i}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#15181d"/></marker></defs>{grid()}{body}</svg>'
def line(a, b, i, dash='3 3'): return f'<path d="M{X(a[0])} {Y(a[1])}L{X(b[0])} {Y(b[1])}" stroke="#15181d" stroke-width="1.5" stroke-dasharray="{dash}" marker-end="url(#a{i})"/>'
F = [
 svg('Grid. A blue triangle in the lower left slides right 5 and up 3. A at (−4, −4) lands on A prime at (1, −1).',
     tri([(-4,-4),(-4,-2),(-2,-4)],B,0)+tri([(1,-1),(1,1),(3,-1)],O,1)+line((-4,-4),(1,-1),1)+lab(X(-4)-7,Y(-4)+9,'A',B)+lab(X(1)+4,Y(-1)+13,'A′',O),1),
 svg('Grid. A blue triangle on the left flips over the y-axis. A at (−4, 4) lands on A prime at (4, 4).',
     tri([(-4,4),(-4,1),(-1,1)],B,0)+tri([(4,4),(4,1),(1,1)],O,1)+'<path d="M60 3V117" stroke="#a3107c" stroke-width="3" stroke-dasharray="6 3"/>'+lab(X(-4)-6,Y(4)-3,'A',B)+lab(X(4)+7,Y(4)-3,'A′',O),2),
 svg('Grid. A blue triangle on the right turns 90 degrees counterclockwise around the origin. B at (4, 1) lands on B prime at (−1, 4).',
     tri([(1,1),(4,1),(1,3)],B,0)+tri([(-1,1),(-1,4),(-3,1)],O,1)+f'<path d="M{X(4)} {Y(1)}A45.4 45.4 0 0 0 {X(-1)+3} {Y(4)-1}" stroke="#15181d" stroke-width="1.5" stroke-dasharray="3 3" fill="none" marker-end="url(#a3)"/><circle cx="60" cy="60" r="3" fill="#15181d"/>'+lab(X(4)+8,Y(1)+5,'B',B)+lab(X(-1)-9,Y(4)+1,'B′',O),3),
 svg('Grid. A small blue triangle is dilated by 2 from the origin. A at (1, 2) lands on A prime at (2, 4). The new triangle is twice as big.',
     ''.join(f'<path d="M60 60L{X(a)} {Y(b)}" stroke="#4c535d" stroke-width="1" stroke-dasharray="2 2"/>' for a,b in [(2,4),(2,2),(4,2)])+tri([(1,2),(1,1),(2,1)],B,0)+tri([(2,4),(2,2),(4,2)],O,1)+'<circle cx="60" cy="60" r="3" fill="#15181d"/>'+lab(X(1)-7,Y(2)-1,'A',B)+lab(X(2)+1,Y(4)-5,'A′',O),4)]
R = lambda n, a: f'<p class="dt">{n}</p><p class="dd rule">(x, y) → {a}</p>'
SEC = [
 ('Translation','slide','#0f766e','#e3f3f1','<p>Slides every point the [[same|how far compared with other points]] distance in the [[same|which way compared with other points]] direction.</p><p>(x + 5, y + 3) means right 5, up 3.<br>A(−4, −4) → A′([[1|x of A prime]], [[−1|y of A prime]])</p>',
  '<div>'+R('Rule','[[(x + a, y + b)|translation rule|w]]')+'<p class="dt">Signs tell the direction</p><p class="dd two"><span>+ x → [[right|plus x direction]]</span><span>− x → [[left|minus x direction]]</span><span>+ y → [[up|plus y direction]]</span><span>− y → [[down|minus y direction]]</span></p></div>'),
 ('Reflection','flip','#6d28d9','#f0eafc','<p>Flips over a mirror line. Each point lands the [[same|distance from the line]] distance from the line, on the other side.</p><p>x = 3 is [[vertical|direction of the line x equals 3|m]].<br>y = −1 is [[horizontal|direction of the line y equals negative 1|m]].</p>',
  '<div>'+R('Over the x-axis','[[(x, −y)|rule over the x-axis|w]]')+R('Over the y-axis','[[(−x, y)|rule over the y-axis|w]]')+'<p class="dt">Over x = k or y = k</p><p class="dd">Count to the line. Go the same distance past it.</p></div>'),
 ('Rotation','turn','#a14f00','#fbefe2','<p>Turns every point around the origin. <b>Counterclockwise</b> is the [[positive|positive or negative|m]] direction.</p><p>90° counterclockwise:<br>B(4, 1) → B′([[−1|x of B prime]], [[4|y of B prime]])</p>',
  '<div>'+R('90° counterclockwise or 270° clockwise','[[(−y, x)|90 degrees counterclockwise rule|w]]')+R('180° (either direction)','[[(−x, −y)|180 degree rule|w]]')+R('90° clockwise or 270° counterclockwise','[[(y, −x)|90 degrees clockwise rule|w]]')+'</div>'),
 ('Dilation','resize','#0369a1','#e4f1f9','<p>Changes the size from the origin. Angles stay the [[same|what happens to angles]], so the image is [[similar|similar or congruent]].</p><p>k = 2: A(1, 2) → A′([[2|x of A prime]], [[4|y of A prime]])</p>',
  '<div>'+R('From the origin, scale factor k','[[(kx, ky)|dilation rule|w]]')+'<p class="sr">What k does</p><p class="dd two"><span>k &gt; 1: [[bigger|k greater than 1]]</span><span>0 &lt; k &lt; 1: [[smaller|k between 0 and 1]]</span></p><p class="sr">Finding k</p><p class="dd">k = <span class="frac"><span>image length</span><span class="sr"> over </span><span>original length</span></span></p></div>')]
def body():
    h = '<header><div><p class="kick">Geometry · Unit 2 notes</p><h1>Transformations</h1></div><p class="name">Name ~~name~~</p></header>'
    h += '<section aria-labelledby="w"><h2 id="w" class="sr">Words to know</h2><ul class="kws"><li><b>Original (pre-image)</b>: the shape before it moves (<b style="color:#2049e0">blue</b>). <b>Image</b>: the shape [[after|before or after]] it moves (<b style="color:#c4380e">orange</b>). A′ is “A prime.”</li><li><b>Rigid motions</b> (translation, reflection, rotation) keep size and shape. The image is [[congruent|congruent or similar|m]] (≅).</li><li><b>Dilations</b> change size but keep shape and angles. The image is [[similar|congruent or similar|m]] (~).</li></ul></section>'
    for i, (n, s, c, bg, a, b) in enumerate(SEC):
        h += f'<section class="card">{F[i]}<div class="txt"><h2 style="color:{c}">{i+1}. {n} <span>({s})</span></h2>{a}</div><div class="box" style="background:{bg}">{b}</div></section>'
    q = [('New size?','dilate'),('Flipped?','reflect'),('Turned?','rotate'),('Move into place?','translate')]
    h += '<section class="seq"><h2>5. Sequences <span>(sometimes called a series or a composition)</span></h2><p>Two or more moves in order. Each move starts where the last one ended. <b>Order</b> [[matters|does order matter]].</p><p class="sr">Ask four questions in order:</p><ol>' + ''.join(f'<li><b>{i+1}. {x}</b><br>→ [[{y}|move for: {x}|m]]</li>' for i, (x, y) in enumerate(q)) + '</ol></section>'
    return h
CSS = """*{box-sizing:border-box}body{margin:0;background:#fff;color:#15181d;font:16px/1.4 'Atkinson Hyperlegible Next',Verdana,sans-serif}
.pg{max-width:816px;margin:0 auto;padding:24px 20px;display:flex;flex-direction:column;gap:14px}p,ul,ol{margin:0;padding:0}ul,ol{list-style:none}
h1,h2{margin:0;font-family:'Space Grotesk',Verdana,sans-serif;line-height:1.15}h1{font-size:32px}h2{font-size:20px}h2 span{font-weight:500;font-size:15px;color:#3d434c}
header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:8px 20px;border-bottom:2px solid #1e40d8;padding-bottom:8px}.kick{font-size:14px;font-weight:700;color:#1e40d8}
.kws{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}.kws li{border:1.5px solid #d3d9e1;border-radius:8px;padding:8px 10px;font-size:15px}
.card{display:flex;flex-wrap:wrap;gap:14px;align-items:center;padding:10px 14px;border:1.5px solid #d3d9e1;border-radius:10px}.fig{width:130px;height:130px;flex:none}.txt{flex:1 1 240px;min-width:0;display:grid;gap:5px}
.box{flex:1 1 262px;border-radius:8px;padding:8px 12px}.dt{font-size:14px;color:#3d434c;margin-top:4px}.dt:first-child{margin-top:0}.rule{font-size:17px;font-weight:700}.two{display:grid;grid-template-columns:.85fr 1.15fr;white-space:nowrap;gap:0 8px}
.frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;font-size:14px;line-height:1.25}.frac span:first-child{border-bottom:1.5px solid #15181d;padding:0 4px}
.seq{background:#eef5e4;border-radius:10px;padding:10px 14px;display:grid;gap:8px}.seq h2,.seq li b:first-child{color:#3f6a0a}.seq ol{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.seq li{background:#fff;border:1.5px solid #c9dcb0;border-radius:8px;padding:8px 10px}
.blank{display:inline-block;width:46px;height:1.05em;border-bottom:1.5px solid #15181d;vertical-align:-3px;margin:0 2px}.blank.m{width:92px}.blank.w{width:120px}.blank.name{width:260px}
input{font:inherit;font-weight:700;color:#18298a;width:5.2em;height:28px;padding:0 4px;border:0;border-bottom:2px solid #15181d;background:#f4f7ff;border-radius:4px 4px 0 0}input.m{width:7.4em}input.w{width:8em}input.name{width:min(260px,70vw)}input:focus{outline:3px solid #c4380e;outline-offset:1px}
.bar{max-width:816px;margin:0 auto;padding:14px 20px 0;display:flex;flex-wrap:wrap;gap:6px 18px}a{color:#1e40d8;font-weight:700}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(max-width:360px){.two{grid-template-columns:1fr}.txt p input{width:4.2em}.txt p input.m{width:6.4em}}
@media print{.sr{clip-path:none;overflow:visible;width:auto;height:auto;font-size:1px;line-height:1;color:transparent}.frac,section,header{position:relative}@page{size:letter;margin:0}.bar{display:none}.pg{width:816px;height:1050px;padding:28px 44px;gap:8px;justify-content:space-between}.card,.kws,.seq ol{flex-wrap:nowrap}.kws{grid-template-columns:repeat(3,1fr)}.kws li,.txt p{font-size:14.7px;line-height:1.35}.seq ol{grid-template-columns:repeat(4,1fr)}.box{flex:none;width:272px;font-size:14.7px;line-height:1.3}.dt{font-size:14px;line-height:1.2;margin-top:3px}.card{padding:6px 14px}.fig{width:114px;height:114px}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}"""
def fill(h, mode):
    def f(m):
        a, l, w = (m.group(1).split('|') + [''])[:3]
        if mode == 'notes': return f'<b>{a}</b>'
        if mode == 'web': return f'<input class="{w}" aria-label="Blank: {l}" autocomplete="off" autocapitalize="off" spellcheck="false">'
        return f'<span class="blank {w}" role="img" aria-label="blank"></span>'
    h = re.sub(r'\[\[(.*?)\]\]', f, h)
    return h.replace('~~name~~', '<input class="name" aria-label="Name" autocomplete="name">' if mode == 'web' else '<span class="blank name" role="img" aria-label="blank"></span>')
def page(mode, fonts):
    t = 'Unit 2 notes: Transformations' if mode == 'notes' else 'Unit 2 guided notes: Transformations'
    me = 'unit2-notes' if mode == 'notes' else 'unit2-guided-notes'
    other = ('unit2-guided-notes.html', 'Guided notes (fill in the blanks)') if mode == 'notes' else ('unit2-notes.html', 'Finished notes')
    extra = '<p style="flex-basis:100%">Type in the blanks, or print the page. Your answers stay on this page only, so print it to keep them.</p>' if mode == 'web' else ''
    return f'<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>{t}</title>\n{fonts}\n<style>\n{CSS}\n</style>\n</head>\n<body>\n<nav class="bar" aria-label="Notes links"><a href="{me}.pdf">Print version (PDF)</a><a href="{other[0]}">{other[1]}</a>{extra}</nav>\n<main class="pg">{fill(body(), mode)}</main>\n</body>\n</html>\n'
G = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;700&amp;family=Space+Grotesk:wght@500;700&amp;display=swap" rel="stylesheet">'
open(f'{HERE}/unit2-notes.html', 'w').write(page('notes', G)); open(f'{HERE}/unit2-guided-notes.html', 'w').write(page('web', G))
def face(fam, pk, w):
    out = ''
    for sub in ('latin', 'latin-ext'):
        p = f'{FONTS}/node_modules/@fontsource/{pk}/files/{pk}-{sub}-{w}-normal.woff2'
        if os.path.exists(p): out += f"@font-face{{font-family:'{fam}';font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(p,'rb').read()).decode()})" + (";unicode-range:U+0100-02FF,U+1E00-1EFF" if sub == 'latin-ext' else '') + '}'
    return out
if FONTS:
    from playwright.sync_api import sync_playwright
    L = '<style>' + ''.join(face('Atkinson Hyperlegible Next', 'atkinson-hyperlegible-next', w) for w in (400, 700)) + ''.join(face('Space Grotesk', 'space-grotesk', w) for w in (500, 700)) + '</style>'
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); g = b.new_page()
        for mode, n in (('notes', 'unit2-notes'), ('print', 'unit2-guided-notes')):
            g.set_content(page(mode, L)); g.wait_for_timeout(500); g.evaluate('document.fonts.ready')
            g.pdf(path=f'{HERE}/{n}.pdf', prefer_css_page_size=True, print_background=True, tagged=True, outline=True)
        b.close()
    import pikepdf
    for n, t in (('unit2-notes', 'Unit 2 notes: Transformations'), ('unit2-guided-notes', 'Unit 2 guided notes: Transformations')):
        d = pikepdf.open(f'{HERE}/{n}.pdf', allow_overwriting_input=True)
        with d.open_metadata() as m: m['dc:title'] = t
        d.Root.ViewerPreferences = pikepdf.Dictionary(DisplayDocTitle=True); d.save(f'{HERE}/{n}.pdf')
