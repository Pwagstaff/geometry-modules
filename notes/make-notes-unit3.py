"""Builds the Unit 3 notes: two web pages (unit3-notes.html, unit3-guided-notes.html) and two tagged PDFs.
Edit the text below, then run: python3 notes/make-notes-unit3.py [folder with @fontsource fonts]
[[answer|label|size]] is bold in the notes and a labeled blank in the guided notes. Labels must not give the answer away."""
import re, sys, os, base64, math
HERE = os.path.dirname(os.path.abspath(__file__)); FONTS = sys.argv[1] if len(sys.argv) > 1 else ''
INK, B, O, M = '#15181d', '#2049e0', '#c4380e', '#a3107c'
# ---------- drawing ----------
def P(c, r, a): return (c[0]+r*math.cos(a), c[1]+r*math.sin(a))
def A(a, b): return math.atan2(b[1]-a[1], b[0]-a[0])
def mid(a, b, t=.5): return (a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t)
f = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')
def ln(a, b, c=INK, w=2, x=''): return f'<path d="M{f(a[0])} {f(a[1])}L{f(b[0])} {f(b[1])}" stroke="{c}" stroke-width="{w}" fill="none" stroke-linecap="round" {x}/>'
def tx(p, t, c=INK, s=13): return f'<text x="{f(p[0])}" y="{f(p[1]+4.5)}" font-size="{s}" font-weight="700" fill="{c}" text-anchor="middle">{t}</text>'
def arc(c, r, a0, a1, k=INK, w=1.8, x=''):
    p, q = P(c, r, a0), P(c, r, a1); return f'<path d="M{f(p[0])} {f(p[1])}A{f(r)} {f(r)} 0 {1 if a1-a0>math.pi else 0} 1 {f(q[0])} {f(q[1])}" fill="none" stroke="{k}" stroke-width="{w}" {x}/>'
def span(a, b, c):
    s = A(b, a); d = (A(b, c)-s+math.pi) % (2*math.pi)-math.pi; return (s, s+d) if d > 0 else (s+d, s)
def ticks(a, b, n):
    m, u = mid(a, b), A(a, b); return ''.join(ln(P(P(m, (i-(n-1)/2)*4.5, u), 5.5, u+math.pi/2), P(P(m, (i-(n-1)/2)*4.5, u), 5.5, u-math.pi/2)) for i in range(n))
def arcs(a, b, c, n, r=13): s, e = span(a, b, c); return ''.join(arc(b, r+i*4, s, e) for i in range(n))
def sq(a, b, c, r=9):
    u, v = A(b, a), A(b, c); p = P(b, r, u); return ln(p, P(p, r, v), INK, 1.8)+ln(P(b, r, v), P(p, r, v), INK, 1.8)
def head(p, a, c=INK, r=7): return ln(p, P(p, r, a+2.6), c)+ln(p, P(p, r, a-2.6), c)
def par(a, b): u = A(a, b); return head(P(mid(a, b), 4, u), u)
def shp(p, c, L='', t=(), a=(), s=(), n=(), gap=11, at=None):
    g = (sum(q[0] for q in p)/len(p), sum(q[1] for q in p)/len(p)); k = len(p)
    h = f'<path d="M'+'L'.join(f'{f(x)} {f(y)}' for x, y in p)+f'Z" fill="{c}" fill-opacity=".13" stroke="{c}" stroke-width="2" stroke-linejoin="round"/>'
    h += ''.join(ticks(p[i], p[j], z) for i, j, z in t)+''.join(arcs(p[i-1], p[i], p[(i+1) % k], z) for i, z in a)+''.join(sq(p[i-1], p[i], p[(i+1) % k]) for i in s)
    for i, j, v in n:
        m = mid(p[i], p[j]); u = A(p[i], p[j])+math.pi/2
        if math.cos(u)*(m[0]-g[0])+math.sin(u)*(m[1]-g[1]) < 0: u += math.pi
        h += tx(P(m, 11+abs(math.cos(u))*len(v)*2.6, u), v, M if v == 'x' else INK)
    for i, l in enumerate(L):
        if l != ' ': h += tx((p[i][0]+at[i][0], p[i][1]+at[i][1]) if at and i in at else P(p[i], gap, A(g, p[i])), l)
    return h
def svg(w, h, alt, body, cls=''): return f'<svg class="fig {cls}" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{alt}">{body}</svg>'
def mv(p, dx=0, dy=0, fx=1, k=1, a=0):
    c = (sum(q[0] for q in p)/len(p), sum(q[1] for q in p)/len(p)); o = []
    for x, y in p:
        x, y = (x-c[0])*k*fx, (y-c[1])*k; o.append((c[0]+dx+x*math.cos(a)-y*math.sin(a), c[1]+dy+x*math.sin(a)+y*math.cos(a)))
    return o
# ---------- words that read aloud correctly ----------
sg = lambda t: f'<span class="sg">{t}</span>'
fr = lambda a, b: f'<span class="frac"><span>{a}</span><span class="sr"> over </span><span>{b}</span></span>'
SYM = {'≅': 'is congruent to', '~': 'is similar to', '△': 'triangle', '∠': 'angle', '→': 'goes to'}
def say(h): return re.sub('[≅~△∠→]', lambda m: f'<span role="img" aria-label="{SYM[m.group()]}">{m.group()}</span>', h)
# ---------- pictures ----------
seg = lambda: svg(92, 34, 'A segment with endpoints A and B.', ln((14, 24), (78, 24), INK, 2.4)+'<circle cx="14" cy="24" r="3"/><circle cx="78" cy="24" r="3"/>'+tx((14, 10), 'A')+tx((78, 10), 'B'))
def angp(): b = (18, 50); return svg(92, 62, 'An angle. A is on one side, B is where the sides meet, and C is on the other side.', ln(b, (66, 14))+ln(b, (76, 50))+arcs((66, 14), b, (76, 50), 1, 16)+tx((9, 52), 'B')+tx((76, 12), 'A')+tx((86, 50), 'C'))
MK = [svg(64, 34, 'Two segments, each with one tick mark.', ln((8, 28), (26, 6))+ticks((8, 28), (26, 6), 1)+ln((38, 6), (56, 28))+ticks((38, 6), (56, 28), 1)),
      svg(64, 34, 'Two angles, each with one arc.', ''.join(ln((x, 28), (x+16, 6))+ln((x, 28), (x+24, 28))+arcs((x+16, 6), (x, 28), (x+24, 28), 1, 11) for x in (6, 36))),
      svg(64, 34, 'Two lines, each with one arrow in the middle.', ln((6, 12), (58, 12))+par((6, 12), (58, 12))+ln((6, 26), (58, 26))+par((6, 26), (58, 26))),
      svg(64, 34, 'Two lines that meet with a small square.', ln((8, 28), (56, 28))+ln((32, 4), (32, 28))+sq((56, 28), (32, 28), (32, 4)))]
T0 = [(18, 82), (92, 82), (34, 20)]
f1 = svg(228, 104, 'A blue triangle A B C and an orange triangle D E F that is its mirror image. AB and DE have one tick mark. BC and EF have two. AC and DF have three.',
  shp(T0, B, 'ABC', [(0, 1, 1), (1, 2, 2), (0, 2, 3)])+shp([(210, 82), (136, 82), (194, 20)], O, 'DEF', [(0, 1, 1), (1, 2, 2), (0, 2, 3)]))
def th(k):
    p = [(7, 56), (61, 56), (22, 12)]; r = [(9, 56), (9, 10), (62, 56)]
    m = {'SSS': dict(t=[(0, 1, 1), (1, 2, 2), (0, 2, 3)]), 'SAS': dict(t=[(0, 1, 1), (0, 2, 2)], a=[(0, 1)]), 'ASA': dict(t=[(0, 1, 1)], a=[(0, 1), (1, 2)]), 'AAS': dict(t=[(1, 2, 1)], a=[(0, 1), (1, 2)]), 'HL': dict(t=[(1, 2, 2), (0, 1, 1)], s=[0])}[k]
    d = {'SSS': 'all three sides', 'SAS': 'two sides and the angle where they meet', 'ASA': 'two angles and the side that joins them', 'AAS': 'two angles and a side that does not join them', 'HL': 'the longest side and one leg of a right triangle'}[k]
    return svg(68, 64, f'A triangle with marks on {d}.', shp(r if k == 'HL' else p, B, **m))
Q = [(16, 84), (84, 84), (56, 20)]
f3 = svg(214, 106, 'Triangles A B C and D E F. AB and DE have one tick mark. Angles B and E have one arc. BC and EF have two tick marks.',
  shp(Q, B, 'ABC', [(0, 1, 1), (1, 2, 2)], [(1, 1)])+shp(mv(Q, dx=108), O, 'DEF', [(0, 1, 1), (1, 2, 2)], [(1, 1)]))
S1 = [(16, 96), (40, 40), (92, 96)]; S2 = [(116, 112), (116+24*1.45, 112-56*1.45), (116+76*1.45, 112)]
f4 = svg(244, 132, 'Two triangles with the same shape. In triangle A B C, AB is 10 and BC is 14. In triangle D E F, DE is 15 and EF is x.',
  shp(S1, B, 'ABC', n=[(0, 1, '10'), (1, 2, '14')])+shp(S2, O, 'DEF', n=[(0, 1, '15'), (1, 2, 'x')]))
def nest():
    a, b, c = (62, 16), (18, 112), (108, 112); d, e = mid(a, b, .45), mid(a, c, .45); sm = [(188, 26), (188-20, 26+43), (188+21, 26+43)]
    g = shp([a, b, c], B, 'ABC')+ln(d, e, O)+par(d, e)+par(b, c)+tx((d[0]-10, d[1]), 'D')+tx((e[0]+10, e[1]), 'E')
    return svg(150, 130, 'Triangle A D E sits inside triangle A B C. DE is parallel to BC. AD is 10, DB is 15, DE is 8, and BC is x.', '<g transform="translate(8 0)">'+g+tx(P(mid(a, d), 12, math.pi+.3), '10')+tx(P(mid(d, b), 13, math.pi+.3), '15')+tx((mid(d, e)[0], d[1]+13), '8')+tx((63, 123), 'x', M)+'</g>')
def nest2():
    a = [(40, 40), (22, 79), (58, 79)]; b = [(122, 16), (82, 103), (162, 103)]
    return svg(178, 122, 'The same two triangles, redrawn side by side. In triangle A D E, AD is 10 and DE is 8. In triangle A B C, AB is 25 and BC is x.',
      shp(a, O, 'ADE', n=[(1, 2, '8')])+tx((20, 56), '10')+shp(b, B, 'ABC', n=[(1, 2, 'x')])+tx((88, 52), '25'))
def bow():
    a, b, e = (20, 26), (68, 14), (60, 56); k = 1.32; d, c = (e[0]+(e[0]-a[0])*k, e[1]+(e[1]-a[1])*k), (e[0]+(e[0]-b[0])*k, e[1]+(e[1]-b[1])*k)
    return svg(150, 130, 'A bow tie. Triangle A B E and triangle D C E meet at point E. AE is 6, BE is 8, DE is 9, and CE is x.',
      '<g transform="translate(10 4)">'+shp([a, b, e], B, 'AB ')+shp([d, c, e], O, 'DC ')+par(a, b)+par(c, d)+tx((e[0]+13, e[1]-1), 'E')+tx((31, 48), '6')+tx((75, 34), '8')+tx((94, 70), '9')+tx((46, 84), 'x', M)+'</g>')
def bow2():
    return svg(178, 112, 'The bow tie redrawn. The triangles are apart, and one has a half turn, so both face the same way. In triangle A B E, AE is 6 and BE is 8. In triangle D C E, DE is 9 and CE is x.',
      shp([(18, 50), (62, 38), (55, 80)], B, 'ABE')+shp([(95, 44), (160, 28), (150, 88)], O, 'DCE')+tx((31, 73), '6')+tx((69, 61), '8')+tx((114, 74), '9')+tx((165, 61), 'x', M))
ARW = f'<svg class="fig" viewBox="0 0 40 18" width="40" height="18" role="img" aria-label="redrawn as">{ln((2, 9), (36, 9))}{head((37, 9), 0, INK, 9)}</svg>'
def person(x, y, h): r = h*.14; return f'<circle cx="{x}" cy="{y-h+r}" r="{r}" fill="none" stroke="{INK}" stroke-width="2"/>'+ln((x, y-h+2*r), (x, y-h*.4))+ln((x-h*.2, y-h*.62), (x+h*.2, y-h*.62))+ln((x, y-h*.4), (x-h*.15, y))+ln((x, y-h*.4), (x+h*.15, y))
tree = lambda x, y, h: f'<rect x="{x-3}" y="{y-h*.24}" width="6" height="{h*.24}" fill="#8a5a33"/><path d="M{x} {y-h}L{x+h*.22} {y-h*.2}H{x-h*.22}Z" fill="#5da37b" stroke="#0b5e33" stroke-width="1.4"/>'
f5a = svg(200, 104, 'A person stands between the tip of a shadow and a tree. The sunlight passes the top of the person and the top of the tree. The whole shadow is 40 m. The person is 35 m from the tree.',
  ln((6, 80), (194, 80), '#4c535d')+tree(166, 80, 72)+person(62, 80, 25)+ln((10, 80), (166, 8), INK, 1.5, 'stroke-dasharray="4 4"')+ln((62, 86), (166, 86), INK, 1.2)+tx((114, 92), '', INK)+'<g>'+tx((114, 93.5), '35 m', INK, 12)+'</g>'+tx((186, 44), 'x', M)+tx((40, 60), '', INK))
f5b = svg(200, 104, 'A person looks at a mirror on the ground and sees the top of a tree. The light makes the same angle with the ground on both sides of the mirror.',
  ln((6, 86), (194, 86), '#4c535d')+tree(166, 86, 76)+person(24, 86, 32)+f'<rect x="62" y="84" width="24" height="5" rx="2" fill="{B}"/>'+ln((74, 85), (24, 56), INK, 1.5, 'stroke-dasharray="4 4"')+ln((74, 85), (166, 10), INK, 1.5, 'stroke-dasharray="4 4"')+arcs((24, 56), (74, 86), (24, 86), 1, 15)+arcs((166, 10), (74, 86), (166, 86), 1, 15))
def perp():
    a, b = (34, 66), (126, 66); r = 62; h = math.acos(46/r); y = math.sqrt(r*r-46*46)
    return svg(160, 134, 'A segment from A to B. An arc from A and an arc from B cross above and below it. A line goes through both crossings and meets the segment with a small square.',
      ln(a, b, INK, 2.4)+arc(a, r, -h-.22, h+.22, '#4c535d', 1.6)+arc(b, r, math.pi-h-.22, math.pi+h+.22, '#4c535d', 1.6)+ln((80, 6), (80, 128), B, 2.4)+head((80, 6), -math.pi/2, B)+head((80, 128), math.pi/2, B)+sq(b, (80, 66), (80, 6))+ticks(a, (80, 66), 1)+ticks((80, 66), b, 1)
      +''.join(f'<circle cx="80" cy="{f(66+s*y)}" r="3.4" fill="{M}"/>'+tx((93, 66+s*(y+3)), n, M) for s, n in ((-1, '1'), (1, '2')))+tx((23, 66), 'A')+tx((138, 66), 'B'))
def bis():
    p = (22, 112); a0, a1 = -1.32, -.12; m = (a0+a1)/2; r = 58; u, v = P(p, r, a0), P(p, r, a1); r2 = 46; hh = math.dist(u, v)/2; far = P(p, r*math.cos((a1-a0)/2)+math.sqrt(r2*r2-hh*hh), m)
    return svg(160, 134, 'Angle P. One arc crosses both sides at points 1 and 2. Two more arcs from those points cross at point 3. A ray goes from P through point 3.',
      ln(p, P(p, 108, a0), INK, 2.4)+ln(p, P(p, 122, a1), INK, 2.4)+arc(p, r, a0-.16, a1+.16, '#4c535d', 1.6)+arc(u, r2, A(u, far)-.4, A(u, far)+.4, '#4c535d', 1.6)+arc(v, r2, A(v, far)-.4, A(v, far)+.4, '#4c535d', 1.6)+ln(p, P(p, 132, m), B, 2.4)+head(P(p, 132, m), m, B)
      +''.join(f'<circle cx="{f(q[0])}" cy="{f(q[1])}" r="3.4" fill="{M}"/>'+tx((q[0]+dx, q[1]+dy), n, M) for q, n, dx, dy in ((u, '1', -10, -6), (v, '2', 6, 14), (far, '3', 13, 8)))+tx((11, 118), 'P'))
AR3 = '<svg class="ar" viewBox="0 0 480 36" aria-hidden="true">'+''.join(ln(a, b)+head(b, A(a, b), INK, 9) for a, b in (((80, 2), (158, 33)), ((240, 2), (240, 33)), ((400, 2), (322, 33))))+'</svg>'
DN = '<svg class="dn" viewBox="0 0 16 18" width="16" height="18" aria-hidden="true"><path d="M8 1V16M3 11L8 16L13 11" stroke="#15181d" stroke-width="2" fill="none"/></svg>'
COL = {1: ('#0f766e', '#e3f3f1'), 2: ('#6d28d9', '#f0eafc'), 3: ('#a14f00', '#fbefe2'), 4: ('#0369a1', '#e4f1f9'), 5: ('#3f6a0a', '#eef5e4'), 6: ('#1e40d8', '#e8edfd')}
def sec(n, t, body): return f'<section class="card" aria-labelledby="s{n}" style="--c:{COL[n][0]};--b:{COL[n][1]}"><h2 id="s{n}">{n}. {t}</h2>{body}</section>'
def bx(s, r, c=''): return f'<div class="bx {c}"><p class="st">{s}</p><p class="rs">Reason: {r}</p></div>'
def body():
    L = []
    h = '<div class="pg"><header><div><p class="kick">Geometry · Unit 3 notes</p><h1>Geometric Arguments</h1></div><p class="name">Name ~~name~~</p></header>'
    h += '<section aria-labelledby="w"><h2 id="w" class="sr">Names and marks</h2><ul class="kws">'
    h += f'<li>{seg()}<div><b>Segment</b> {sg("AB")}: two letters, one for each [[endpoint|what each letter marks|m]].</div></li>'
    h += f'<li>{angp()}<div><b>Angle</b> ∠ABC: the [[vertex|the point where the sides meet|m]] goes in the middle. Write ∠B if only one angle is there.</div></li></ul>'
    h += '<ul class="mks">'+''.join(f'<li>{MK[i]}<span>{t}</span></li>' for i, t in enumerate(['[[congruent|what matching tick marks tell you|m]] sides', '[[congruent|what matching arcs tell you|m]] angles', '[[parallel|what matching arrows tell you|m]] lines', '[[90°|size of an angle with a small square]] angle']))+'</ul></section>'
    h += sec(1, 'Congruent figures', f'<div class="row">{f1}<div class="txt"><p><b>Congruent</b> (≅) means same shape and same [[size|the other thing that is the same]]. Slides, flips and turns keep both. A [[dilation|the move that changes size|m]] does not.</p><p>Letter order shows what matches:</p><p class="big">△ABC ≅ △DEF</p></div><div class="box"><p>A matches [[D|the vertex that matches A]]</p><p>{sg("BC")} ≅ {sg("[[EF|the side that matches BC]]")}</p><p>If AB = 9, then DE = [[9|length of DE]].</p><p>EF [[cannot be determined|can you find EF from AB|l]].</p></div></div>')
    D = [('SSS', '3 pairs of [[sides|what is marked]]'), ('SAS', '2 sides and the angle [[between|where the angle is|m]] them'), ('ASA', '2 angles and the side [[between|where the side is|m]] them'), ('AAS', '2 angles and a side [[not|is the side between them]] between them'), ('HL', '[[right|kind of triangle]] triangle: hypotenuse and a leg')]
    h += sec(2, 'Five theorems that prove triangles congruent', '<ul class="ths">'+''.join(f'<li>{th(k)}<b>{k}</b><span>{t}</span></li>' for k, t in D)+'</ul><div class="box line"><p><b>To choose:</b> count the marked sides, then the marked angles. Then ask what is [[between|the question to ask about position|m]] what.</p><p><b>Not enough:</b> [[SSA|two sides and an angle not between them]] and [[AAA|three angles]].</p></div>')
    h += sec(3, 'Flowchart proofs', f'<div class="row top"><div class="lft">{f3}<p><b>Prove:</b> ∠A ≅ ∠D</p><p><b>Given:</b> it is [[marked|how the diagram shows it]] or told to you.</p><p><b>CPCTC:</b> Corresponding Parts of Congruent Triangles are [[Congruent|the last word of CPCTC|m]]. Use it [[after|before or after]] the triangles are proven congruent.</p></div><div class="flow"><div class="g3">'
      + bx(f'{sg("AB")} ≅ {sg("DE")}', '[[Given|reason for the first box]]')+bx('∠B ≅ ∠[[E|the angle that matches B|s]]', 'Given')+bx(f'{sg("BC")} ≅ {sg("[[EF|in the proof, the side that matches BC|s]]")}', 'Given')+f'</div>{AR3}<div class="m1">{DN}</div>'+bx('△ABC ≅ △[[DEF|the triangle name in matching order]]', '[[SAS|the theorem that fits the givens]]', 'mid')+DN+bx('∠A ≅ ∠D', '[[CPCTC|reason for the last box|m]]', 'mid')+'</div></div>')
    h += '</div><div class="pg">'
    h += sec(4, 'Similar triangles', f'<div class="row">{f4}<div class="txt"><p><b>Similar</b> (~): same shape. Matching angles are [[congruent|how matching angles compare|m]]. Matching sides are [[proportional|how matching sides compare|m]].</p><p class="big">△ABC ~ △DEF</p><p>Use one complete ratio and one with [[x|the unknown|s]]. Keep the same triangle on top.</p></div><div class="box"><ol class="stp"><li>Set up: {fr("10","15")} = {fr("[[14|the side that matches x]]","x")}</li><li>Cross multiply: 10x = [[210|15 times 14]]</li><li>Divide both sides by [[10|the number with x]]: <span class="nw">{fr("10x","10")} = {fr("210","10")}</span></li><li>x = [[21|the answer]]</li></ol></div></div>'
      f'<h3>Redraw first, then match the sides</h3><div class="row nst">{nest()}{ARW}{nest2()}<div class="txt"><p><b>Nested:</b> △ADE ~ △ABC. Pull them apart.</p><p>Whole side: 10 + [[15|the other part of side AB]] = 25</p><p>{fr("10","[[25|the whole side]]")} = {fr("8","x")}, x = [[20|the answer for the nested triangles]]</p></div></div><div class="row nst">{bow()}{ARW}{bow2()}<div class="txt"><p><b>Bow tie:</b> △ABE ~ △DCE. Pull them apart. Then give one a [[half turn|how to turn it|m]].</p><p>{sg("AE")} matches {sg("[[DE|the side that matches AE]]")}</p><p>{fr("6","9")} = {fr("8","x")}, x = [[12|the answer for the bow tie]]</p></div></div>')
    h += sec(5, 'Real world and proof', f'<div class="two"><div class="row">{f5a}<div class="txt"><p><b>Shadow:</b> [[nested|nested or bow tie|m]] triangles. The whole shadow is 40 m.</p><p>Person: 40 − 35 = [[5|length of the person’s shadow|s]] m</p></div></div><div class="row">{f5b}<div class="txt"><p><b>Mirror:</b> light bounces at the [[same|how the two angles compare]] angle. Match heights with heights.</p></div></div></div><div class="box"><h3>Three ways to prove triangles similar</h3><ul class="g3 sim"><li><b>AA:</b> 2 pairs of congruent [[angles|sides or angles|m]]</li><li><b>SSS:</b> 3 pairs of [[proportional|how the sides compare|m]] sides</li><li><b>SAS:</b> 2 pairs of proportional sides, congruent angle [[between|for similar triangles, where the angle is|m]] them</li></ul><p>Missing an angle? The three angles add to [[180°|sum of the angles of a triangle]].</p></div>')
    h += sec(6, 'Constructions', f'<div class="two"><div><h3>Perpendicular bisector</h3><div class="row">{perp()}<ol class="num"><li>Compass on A. Open it past the [[middle|how far to open it|m]].</li><li>Draw an arc on both sides.</li><li>Move to B. Use the [[same|what to do with the width]] width. Draw an arc.</li><li>Draw a [[line|perpendicular bisector: line, ray or segment]] through both.</li></ol></div></div><div><h3>Angle bisector</h3><div class="row">{bis()}<ol class="num"><li>Compass on [[P|where to start|s]]. Draw an arc across both sides.</li><li>From 1, draw an arc inside the angle.</li><li>From 2, do the same. Keep the same [[width|what stays the same]].</li><li>Draw a [[ray|angle bisector: line, ray or segment]] from P through 3.</li></ol></div></div></div>')
    return h+'</div>'
CSS = """*{box-sizing:border-box}body{margin:0;background:#fff;color:#15181d;font:16px/1.45 'Atkinson Hyperlegible Next',Verdana,sans-serif}
main{max-width:816px;margin:0 auto;padding:24px 20px;display:grid;gap:14px}.pg{display:flex;flex-direction:column;gap:14px;min-width:0}p,ul,ol,h1,h2,h3{margin:0;padding:0}ul,ol{list-style:none}
h1,h2,h3{font-family:'Space Grotesk',Verdana,sans-serif;line-height:1.15}h1{font-size:32px}h2{font-size:20px;color:var(--c)}h3{font-size:16px;color:var(--c)}
header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:8px 20px;border-bottom:2px solid #1e40d8;padding-bottom:8px}.kick{font-size:15px;font-weight:700;color:#1e40d8}
.fig{flex:none;max-width:100%;height:auto;font-family:'Atkinson Hyperlegible Next',Verdana,sans-serif}.sg{text-decoration:overline;text-decoration-thickness:1.5px}
.kws{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:10px}.kws li{display:flex;gap:12px;align-items:center;border:1.5px solid #d3d9e1;border-radius:8px;padding:6px 12px}
.mks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,232px),1fr));gap:10px;margin-top:10px}.mks li{display:flex;gap:8px;align-items:center;border:1.5px solid #d3d9e1;border-radius:8px;padding:6px 8px}
.card{display:grid;gap:9px;padding:12px 14px;border:1.5px solid #d3d9e1;border-left:5px solid var(--c);border-radius:10px;min-width:0}.row{display:flex;flex-wrap:wrap;gap:12px;align-items:center;min-width:0}.row.top{align-items:flex-start}.txt{flex:1 1 200px;min-width:0;display:grid;gap:6px}
.box{flex:1 1 230px;background:var(--b);border-radius:8px;padding:9px 12px;display:grid;gap:6px;min-width:0}.big{font-weight:700;font-size:18px}
.ths{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,128px),1fr));gap:8px}.ths li{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;border:1.5px solid #d3d9e1;border-radius:8px;padding:7px 6px}.ths b:first-of-type{color:var(--c);font-size:18px}.ths span b,.ths span b:first-of-type{color:inherit;font-size:inherit}
.lft{flex:1 1 230px;display:grid;gap:6px;justify-items:start;min-width:0}.flow{flex:1.5 1 min(100%,330px);display:flex;flex-direction:column;align-items:center;min-width:0}.g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:100%}
.bx{border:2px solid #15181d;border-radius:8px;padding:6px 6px;text-align:center;background:#fff;width:100%}.bx.mid{max-width:290px}.st{font-weight:700}.rs{border-top:1px solid #aab3bf;margin-top:4px;padding-top:3px}.ar{width:100%;height:auto;display:block;margin:2px 0}.m1{display:none}.dn{display:block}
.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px 18px}.two>div{min-width:0}.two .txt{flex-basis:150px}.nst .txt{flex-basis:180px}.stp,.num{counter-reset:n;display:grid;gap:5px;min-width:0}.num{flex:1 1 150px}.stp li,.num li{counter-increment:n;padding-left:22px;position:relative}.stp li::before,.num li::before{content:counter(n) '.';position:absolute;left:0;font-weight:700;color:var(--c)}
.frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.2;font-size:.95em;margin:1px 2px}.frac>span:first-child{border-bottom:1.5px solid #15181d;padding:0 4px 1px}.frac>span:last-child{padding-top:1px}
.nw{white-space:nowrap}.blank{display:inline-block;width:46px;height:1.2em;border-bottom:1.5px solid #15181d;vertical-align:-3px;margin:0 2px}.blank.s{width:30px}.blank.m{width:88px}.blank.l{width:150px}.blank.name{width:260px}.frac .blank{border:1.4px dashed #4c535d;border-radius:4px;height:1.55em;width:44px;vertical-align:middle;margin:1px 0}.sg .blank{border-top:1.5px solid #15181d}
input{font:inherit;font-weight:700;color:#18298a;width:4.4em;max-width:100%;height:30px;padding:0 4px;border:0;border-bottom:2px solid #15181d;background:#f4f7ff;border-radius:4px 4px 0 0}input.s{width:2.6em}input.m{width:7.4em}input.l{width:11.5em}input.name{width:min(260px,70vw)}input:focus{outline:3px solid #c4380e;outline-offset:1px}.sg input{border-top:2px solid #15181d}
.bar{max-width:816px;margin:0 auto;padding:14px 20px 0;display:flex;flex-wrap:wrap;gap:6px 18px}a{color:#1e40d8;font-weight:700}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(max-width:520px){.g3{grid-template-columns:minmax(0,1fr)}.ar{display:none}.m1{display:block}.card{padding:12px 10px}}
@media print{.sr{clip-path:none;overflow:visible;width:auto;height:auto;font-size:1px;line-height:1;color:transparent}.frac{position:relative}@page{size:letter;margin:0}.bar{display:none}body{font-size:14.7px;line-height:1.36}main{display:block;padding:0;max-width:none}.pg{width:816px;height:1055px;padding:22px 38px 20px;gap:9px;justify-content:space-between}.pg+.pg{break-before:page}
.kws{grid-template-columns:.9fr 1.1fr}.mks{grid-template-columns:repeat(4,1fr);margin-top:8px}.mks li{gap:5px;padding:5px 6px}.ths{grid-template-columns:repeat(5,1fr)}.ths li{padding:5px 5px}.two{grid-template-columns:1fr 1fr}.row{flex-wrap:nowrap;gap:10px}.box{flex:none;width:236px;gap:4px;padding:7px 10px}.box.line,.card>.box{width:auto}.card{padding:8px 12px;gap:6px}.txt{gap:4px;flex:1 1 0}.lft{flex:0 0 244px}.flow{flex:1 1 0}.kick{font-size:14.7px}.num{flex:1 1 0;gap:3px}.stp{gap:3px}.mks .blank.m{width:74px}.ths .blank.m{width:76px}.blank.name{width:250px}.two .fig{max-width:150px}.nst .fig{zoom:.86}.sim .blank.m{width:74px}.nst .txt{padding-left:6px}
*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}"""
def fill(h, mode):
    n = [0]
    def g(m):
        a, l, w = (m.group(1).split('|')+[''])[:3]
        if mode == 'notes': return f'<b>{a}</b>'
        if mode == 'web': return f'<input class="{w}" aria-label="Blank: {l}" autocomplete="off" autocapitalize="off" spellcheck="false">'
        return f'<span class="blank {w}" role="img" aria-label="blank"></span>'
    h = re.sub(r'\[\[(.*?)\]\]', g, h)
    return h.replace('~~name~~', '<input class="name" aria-label="Name" autocomplete="name">' if mode == 'web' else '<span class="blank name" role="img" aria-label="blank"></span>')
def speak(h):  # symbols in text only, not inside tags
    return ''.join(p if p.startswith('<') else say(p) for p in re.split(r'(<[^>]+>)', h))
TITLE = {'notes': 'Unit 3 notes: Geometric Arguments', 'web': 'Unit 3 guided notes: Geometric Arguments'}; TITLE['print'] = TITLE['web']
def page(mode, fonts):
    me = 'unit3-notes' if mode == 'notes' else 'unit3-guided-notes'
    other = ('unit3-guided-notes.html', 'Guided notes (fill in the blanks)') if mode == 'notes' else ('unit3-notes.html', 'Finished notes')
    extra = '<p style="flex-basis:100%">Type in the blanks, or print the page. Your answers stay on this page only, so print it to keep them.</p>' if mode == 'web' else ''
    return f'<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>{TITLE[mode]}</title>\n{fonts}\n<style>\n{CSS}\n</style>\n</head>\n<body>\n<nav class="bar" aria-label="Notes links"><a href="{me}.pdf">Print version (PDF)</a><a href="{other[0]}">{other[1]}</a>{extra}</nav>\n<main>{speak(fill(body(), mode))}</main>\n</body>\n</html>\n'
G = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;700&amp;family=Space+Grotesk:wght@500;700&amp;display=swap" rel="stylesheet">'
open(f'{HERE}/unit3-notes.html', 'w').write(page('notes', G)); open(f'{HERE}/unit3-guided-notes.html', 'w').write(page('web', G))
def face(fam, pk, w):
    out = ''
    for s in ('latin', 'latin-ext'):
        p = f'{FONTS}/node_modules/@fontsource/{pk}/files/{pk}-{s}-{w}-normal.woff2'
        if os.path.exists(p): out += f"@font-face{{font-family:'{fam}';font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(open(p,'rb').read()).decode()})" + (";unicode-range:U+0100-02FF,U+1E00-1EFF" if s == 'latin-ext' else '') + '}'
    return out
if FONTS:
    from playwright.sync_api import sync_playwright
    L = '<style>'+''.join(face('Atkinson Hyperlegible Next', 'atkinson-hyperlegible-next', w) for w in (400, 700))+''.join(face('Space Grotesk', 'space-grotesk', w) for w in (500, 700))+'</style>'
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); g = b.new_page(viewport=dict(width=816, height=1056))
        for mode, n in (('notes', 'unit3-notes'), ('print', 'unit3-guided-notes')):
            g.set_content(page(mode, L)); g.wait_for_timeout(500); g.evaluate('document.fonts.ready'); g.emulate_media(media='print')
            print(n, 'space used on each side (limit 1055):', g.evaluate("[...document.querySelectorAll('.pg')].map(e=>{const k=[...e.children];return Math.round(k.reduce((s,c)=>s+c.getBoundingClientRect().height,0)+9*(k.length-1)+50)+(e.scrollWidth>e.clientWidth?' WIDE':'')})"))
            g.pdf(path=f'{HERE}/{n}.pdf', prefer_css_page_size=True, print_background=True, tagged=True, outline=True)
        b.close()
    import pikepdf
    for mode, n in (('notes', 'unit3-notes'), ('print', 'unit3-guided-notes')):
        d = pikepdf.open(f'{HERE}/{n}.pdf', allow_overwriting_input=True)
        with d.open_metadata() as m: m['dc:title'] = TITLE[mode]
        d.Root.ViewerPreferences = pikepdf.Dictionary(DisplayDocTitle=True); d.save(f'{HERE}/{n}.pdf')
