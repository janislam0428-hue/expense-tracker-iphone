"""Draws the city pictures as vector art (sharp at any size). Run: python3 scripts/city-art.py"""
import math, os

INK = "#5a3f37"
C = math.cos(math.radians(30))

def P(x, y, z=0):
    return (200 + (x - y) * C, 148 + (x + y) * 0.5 - z)

def shade(c, f):
    r, g, b = (int(c[i:i + 2], 16) for i in (1, 3, 5))
    t = 255 if f > 0 else 0
    return "#%02x%02x%02x" % tuple(round(v + (t - v) * abs(f)) for v in (r, g, b))

class S:
    def __init__(s, bg):
        s.o = [f'<rect x="-30" y="-45" width="462" height="350" fill="{bg}"/>']
    def raw(s, m): s.o.append(m)
    def poly(s, pts, fill, stroke=INK, w=1.1):
        d = " ".join(f"{a:.1f},{b:.1f}" for a, b in pts)
        s.raw(f'<polygon points="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{w}" stroke-linejoin="round"/>')
    def path(s, d, fill="none", stroke=INK, w=1.1):
        s.raw(f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>')
    def circle(s, x, y, r, fill, stroke=INK, w=1.1):
        s.raw(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{w}"/>')
    def ellipse(s, x, y, rx, ry, fill, stroke=INK, w=1.1):
        s.raw(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx}" ry="{ry}" fill="{fill}" stroke="{stroke}" stroke-width="{w}"/>')
    def rect(s, x, y, wd, h, fill, rx=2, stroke=INK, w=1.1):
        s.raw(f'<rect x="{x:.1f}" y="{y:.1f}" width="{wd}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{w}"/>')

    # --- isometric pieces ---
    def box(s, x, y, z, dx, dy, dz, col, top=None):
        s.poly([P(x, y + dy, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)], col)
        s.poly([P(x + dx, y, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z + dz), P(x + dx, y, z + dz)], shade(col, -0.16))
        s.poly([P(x, y, z + dz), P(x + dx, y, z + dz), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)], top or shade(col, 0.28))
    def left(s, y, x0, x1, z0, z1, fill, w=1.0):   # panel on the front-left wall
        s.poly([P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1)], fill, INK, w)
    def right(s, x, y0, y1, z0, z1, fill, w=1.0):  # panel on the front-right wall
        s.poly([P(x, y0, z0), P(x, y1, z0), P(x, y1, z1), P(x, y0, z1)], fill, INK, w)
    def windows(s, face, at, a, b, z, h, n, glass="#ffe7a8", arch=False):
        step = (b - a) / n
        for i in range(n):
            u, v = a + i * step + step * 0.16, a + (i + 1) * step - step * 0.16
            f = s.left if face == "L" else s.right
            f(at, u, v, z, z + h, glass)
            m = (u + v) / 2
            p, q = (P(m, at, z), P(m, at, z + h)) if face == "L" else (P(at, m, z), P(at, m, z + h))
            s.path(f"M{p[0]:.1f} {p[1]:.1f}L{q[0]:.1f} {q[1]:.1f}", stroke="#fffaf0", w=1)
            if arch:
                p, q = (P(u, at, z + h), P(v, at, z + h)) if face == "L" else (P(at, u, z + h), P(at, v, z + h))
                s.path(f"M{p[0]:.1f} {p[1]:.1f}Q{(p[0]+q[0])/2:.1f} {(p[1]+q[1])/2-8:.1f} {q[0]:.1f} {q[1]:.1f}Z", fill=glass)
            f(at, u - 1.5, v + 1.5, z - 3, z, "#d9b48f", 0.8)
    def awning(s, face, at, a, b, z, c1, c2="#fff6ec", n=7, out=13):
        step = (b - a) / n
        for i in range(n):
            u, v, col = a + i * step, a + (i + 1) * step, c1 if i % 2 == 0 else c2
            if face == "L":
                q = [P(u, at, z), P(v, at, z), P(v, at + out, z - 9), P(u, at + out, z - 9)]
            else:
                q = [P(at, u, z), P(at, v, z), P(at + out, v, z - 9), P(at + out, u, z - 9)]
            s.poly(q, col, INK, 0.8)
            (x1, y1), (x2, y2) = q[3], q[2]
            s.path(f"M{x1:.1f} {y1:.1f}Q{(x1+x2)/2:.1f} {(y1+y2)/2+8:.1f} {x2:.1f} {y2:.1f}Z", fill=col, w=0.8)

    # --- detail pieces ---
    def defs(s, m): s.o.insert(0, f"<defs>{m}</defs>")
    def glow(s, x, y, rx, ry, col="#ffbf66", a=0.55):
        i = "g%d" % len(s.o)
        s.raw(f'<radialGradient id="{i}"><stop offset="0" stop-color="{col}" stop-opacity="{a}"/><stop offset="1" stop-color="{col}" stop-opacity="0"/></radialGradient>'
              f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx}" ry="{ry}" fill="url(#{i})"/>')
    def cube(s, x, y, z, dx, dy, dz, col):  # box with soft thin edges for furniture
        n = len(s.o); s.box(x, y, z, dx, dy, dz, col)
        s.o[n:] = [m.replace(f'stroke="{INK}" stroke-width="1.1"', 'stroke="#1a100c" stroke-width="0.5"') for m in s.o[n:]]
    def plant(s, x, y, z=0, k=1.0):
        a, b = P(x, y, z)
        s.cube(x - 3.5, y - 3.5, z, 7, 7, 8 * k, "#8a5236")
        s.path(f"M{a:.1f} {b-8*k:.1f}v{-10*k}", stroke="#5b3d24", w=1.4)
        for i, (dx, dy) in enumerate(((-7, -16), (6, -15), (-3, -24), (5, -26), (0, -19), (-8, -23), (8, -21), (1, -31))):
            s.ellipse(a + dx * k, b + dy * k, 5.2 * k, 3.2 * k, ("#4f7a3c", "#6d9a4a", "#3c6232")[i % 3], "none", 0)
    def chair(s, x, y, col, back):
        s.cube(x, y, 6, 9, 9, 3, col)
        for dx, dy in ((1, 1), (8, 8), (1, 8), (8, 1)):
            a, b = P(x + dx, y + dy); s.path(f"M{a:.1f} {b:.1f}v-6", stroke="#171211", w=1)
        if back == "x": s.cube(x, y, 9, 2, 9, 10, col)
        else: s.cube(x, y, 9, 9, 2, 10, col)
    def dining(s, x, y, z=0, wood="#c48a50", seat="#4a3a33"):
        n = len(s.o)
        s.chair(x - 11, y + 3, seat, "x")
        a, b = P(x + 9, y + 9); s.path(f"M{a:.1f} {b:.1f}v-13", stroke="#171211", w=2.2)
        s.cube(x, y, 13, 19, 19, 2.5, wood)
        s.chair(x + 22, y + 5, seat, "x")
        if z: s.o[n:] = [f'<g transform="translate(0 {-z})">' + "".join(s.o[n:]) + "</g>"]
    def sofa(s, x, y, dx, dy, col, z=0, back="y"):
        s.cube(x, y, z, dx, dy, 9, col)
        if back == "y": s.cube(x, y, z + 9, dx, 5, 11, col)
        else: s.cube(x, y, z + 9, 5, dy, 11, col)
    def stool(s, x, y, col="#d9a066"):
        a, b = P(x, y)
        s.path(f"M{a-4:.1f} {b:.1f}L{a-2:.1f} {b-13:.1f}M{a+4:.1f} {b:.1f}L{a+2:.1f} {b-13:.1f}M{a-3:.1f} {b-5:.1f}h6", stroke="#141012", w=1.2)
        s.ellipse(a, b - 14, 5.5, 3, col, "#141012", 0.6)
    def pendant(s, x, y, top, drop, col="#1d1a1c"):
        a, b = P(x, y, top)
        s.path(f"M{a:.1f} {b:.1f}v{drop}", stroke="#15100e", w=0.8)
        s.glow(a, b + drop + 8, 17, 14, a=0.75)
        s.path(f"M{a-6:.1f} {b+drop+5:.1f}q6-11 12 0Z", col, "#000", 0.5)
        s.circle(a, b + drop + 6, 2, "#fff0c0", "none", 0)
    def bricks(s, face, at, a, b, z0, z1, col="#6e2f22"):
        f, q = (s.left, lambda u, z: P(u, at, z)) if face == "L" else (s.right, lambda u, z: P(at, u, z))
        f(at, a, b, z0, z1, col, 0.8)
        for r, z in enumerate(range(int(z0), int(z1), 6)):
            u = a + (r % 2) * 7
            while u < b:
                w = min(13, b - u)
                c = shade(col, (0.14, -0.06, 0.05, -0.14)[int(u * 3 + r * 5) % 4])
                pts = [q(u, z + .6), q(u + w - 1, z + .6), q(u + w - 1, min(z + 5.4, z1)), q(u, min(z + 5.4, z1))]
                s.poly(pts, c, "none", 0)
                u += 13
    def sign(s, text, y, x, z, bg="#2f2a33", fg="#ffffff", size=12):
        """A name board facing front-left, so every building reads at a glance."""
        a, b = P(x, y, z); w = len(text) * size * 0.68 + 14
        s.raw(f'<g transform="matrix({C:.3f} 0.5 0 1 {a:.1f} {b:.1f})"><rect x="{-w/2:.1f}" y="{-size:.1f}" width="{w:.1f}" height="{size*1.6:.1f}" rx="2" fill="{bg}" stroke="#1d1512" stroke-width="1"/>'
              f'<text x="0" y="{size*0.2:.1f}" text-anchor="middle" font-family="-apple-system,Helvetica,Arial,sans-serif" font-size="{size}" font-weight="700" letter-spacing="1" fill="{fg}">{text}</text></g>')

    # --- scenery ---
    def ground(s, col, tile=True, size=104):
        s.box(-size, -size, -12, 2 * size, 2 * size, 12, shade(col, -0.25), col)
        if tile:
            for k in range(-size + 26, size, 26):
                for a, b in ((P(k, -size), P(k, size)), (P(-size, k), P(size, k))):
                    s.path(f"M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}", stroke=shade(col, -0.12), w=0.7)
    def person(s, x, y, shirt, hair="#4a3128", z=0):
        a, b = P(x, y, z)
        s.ellipse(a, b, 6, 2.5, "#00000022", "none", 0)
        s.path(f"M{a-2.5:.1f} {b}v-6M{a+2.5:.1f} {b}v-6", stroke="#4b4560", w=2.6)
        s.path(f"M{a-5.5:.1f} {b-6}q0-11 5.500-11t5.500 11Z", fill=shirt)
        s.circle(a, b - 21, 5.6, "#f8d3b0")
        s.path(f"M{a-6:.1f} {b-20}q-1-9 6-9t6 9q-3-1-6-5q-2 4-6 5Z", fill=hair, w=0.8)
    def tree(s, x, y):
        a, b = P(x, y)
        s.box(x - 5, y - 5, 0, 10, 10, 8, "#b98562")
        s.path(f"M{a} {b-7}v-10", w=3)
        for dx, dy, r in ((-6, -22, 8), (6, -22, 8), (0, -30, 10)):
            s.circle(a + dx, b + dy, r, "#6fb06a")
        s.circle(a - 3, b - 33, 3, "#9ad08c", "none", 0)
    def table(s, x, y, top="#c98d5f"):
        a, b = P(x, y)
        for dx in (-13, 13):
            s.path(f"M{a+dx} {b}v-7", w=2)
            s.ellipse(a + dx, b - 8, 5, 3, "#a86f47")
        s.path(f"M{a} {b}v-12", w=2.4)
        s.ellipse(a, b - 13, 10, 5, top)
    def lamp(s, x, y):
        a, b = P(x, y)
        s.path(f"M{a} {b}v-42", stroke="#3c3440", w=2.6)
        s.circle(a, b - 46, 8, "#ffe9a0", "none", 0)
        s.circle(a, b - 46, 4.5, "#fff6c8")
    def board(s, x, y):
        a, b = P(x, y)
        s.path(f"M{a-8} {b}L{a-6} {b-20}M{a+8} {b+2}L{a+6} {b-18}", w=2)
        s.poly([(a - 9, b - 24), (a + 9, b - 19), (a + 9, b - 4), (a - 9, b - 9)], "#40554f")
        s.path(f"M{a-5} {b-18}l10 3M{a-5} {b-13}l7 2", stroke="#fff", w=1)

    def shop(s, wall, roof, z=72, floors=1, awn=None, sign=True):
        """The common shop: walls, lit windows, door, awnings and a parapet roof."""
        s.box(-62, -62, 0, 124, 124, z, wall)
        s.box(-66, -66, z, 132, 132, 10, roof)
        s.left(66, -56, 56, z + 10, z + 10, roof, 0)
        s.box(-52, -52, z + 10, 104, 104, 2, shade(roof, 0.15))
        s.windows("L", 62, -58, -16, 6, 28, 2)
        s.windows("L", 62, 16, 58, 6, 28, 2)
        s.windows("R", 62, -58, 58, 8, 28, 4)
        s.left(62, -13, 13, 0, 32, "#fff0c4")
        s.left(62, -0.6, 0.6, 0, 32, INK, 0)
        for f in range(1, floors):
            y = 6 + f * 36
            s.windows("L", 62, -58, 58, y, 20, 5, arch=True)
            s.windows("R", 62, -58, 58, y, 20, 5, arch=True)
        if awn:
            s.awning("L", 62, -60, 60, 46 if floors > 1 else 48, awn, n=11)
            s.awning("R", 62, -60, 60, 46 if floors > 1 else 48, shade(awn, -0.1), n=11)

    def save(s, name):
        # "<name>.svg" has its own sky; "<name>-lot.svg" is see-through, for the city map.
        head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-27 -40 453 340" width="1600" height="1200">'
        for file, parts in ((name, s.o), (name + "-lot", s.o[1:])):
            open(f"public/city/{file}.svg", "w").write(head + "".join(parts) + "</svg>")

def coffee():
    """Chill industrial cafe: two floors, cut open, brick, black steel and plants."""
    s = S("#f1e3cf"); s.ground("#9b948c")
    W, H = 72, 112
    steel = "#26211f"
    # back walls
    s.right(-W, -W, W, 0, H, "#8d857d"); s.bricks("L", -W, -W, W, 0, H, "#9a4a32")
    for y in range(-W, W + 1, 36): s.right(-W, y - 1, y + 1, 0, H, steel, 0)
    for y0 in (-62, -26, 10):
        s.right(-W, y0, y0 + 30, 66, 100, "#cfe6ee", 1.6)
        s.right(-W, y0 + 14, y0 + 16, 66, 100, steel, 0); s.right(-W, y0, y0 + 30, 82, 84, steel, 0)
    s.cube(-W, -W, H, 4, 2 * W, 4, steel); s.cube(-W, -W, H, 2 * W, 4, 4, steel)
    # framed prints and bookshelf upstairs
    for x, z, w, h in ((-6, 82, 16, 20), (14, 90, 14, 14), (32, 80, 18, 24), (54, 88, 12, 16)):
        s.left(-W, x, x + w, z, z + h, "#f4ead8", 1.6); s.left(-W, x + 3, x + w - 3, z + 3, z + h - 6, "#8c7a66", 0)
    for r in range(4):
        z = 62 + r * 11
        for i in range(12):
            u = -66 + i * 3.6
            s.left(-W, u, u + 3, z, z + 6 + (i * 7 + r) % 3, ("#c9503e", "#e7b34a", "#4f7a6c", "#e8ded0")[(i + r * 3) % 4], 0.3)
        s.left(-W, -68, -22, z - 2, z, "#c48a50", 0.4)
    # downstairs counter with espresso machine
    s.left(-W, -62, 6, 6, 40, "#2e2b2c"); s.sign("COFFEE", -W, -28, 30, "#2e2b2c", "#f6e7c8", 9)
    s.cube(-58, -46, 0, 62, 16, 20, "#b9803f"); s.cube(-60, -48, 20, 66, 20, 3, "#3a332f")
    s.cube(-48, -44, 23, 18, 10, 13, "#c9ccd0"); s.cube(-22, -42, 23, 8, 8, 9, "#2a2526")
    for x in (-48, -28, -8): s.stool(x, -18)
    s.person(-16, -52, "#3f5a4c")
    # mezzanine
    s.cube(-W, -W, 52, 2 * W, 58, 5, "#c79a6a")
    for x in (-18, 34, 68):
        a, b = P(x, -16); s.path(f"M{a:.1f} {b:.1f}v-52", stroke=steel, w=2.4)
    s.sofa(-14, -66, 66, 16, "#c97e45", 57)
    for x in (-58, -4, 38): s.dining(x, -46, 57)
    s.plant(-66, -20, 57, .9); s.plant(60, -26, 57, .9); s.plant(20, -52, 57, .8)
    for x in range(-W, W + 1, 18):
        a, b = P(x, -14, 57); s.path(f"M{a:.1f} {b:.1f}v-13", stroke=steel, w=1.3)
    a, b = P(-W, -14, 70); c, d = P(W, -14, 70); s.path(f"M{a:.1f} {b:.1f}L{c:.1f} {d:.1f}", stroke=steel, w=2)
    for x in (-40, 0, 40): s.pendant(x, -16, 52, 7)
    for x in (-30, 30): s.pendant(x, -50, 112, 14)
    # ground floor terrace
    s.glow(200, 186, 110, 46, a=0.45)
    s.sofa(-66, -2, 15, 48, "#c97e45", 0, "x")
    s.dining(-42, 4); s.dining(14, -2); s.dining(-30, 42); s.dining(26, 38)
    s.plant(54, -60, 0, 1.2); s.plant(62, -6, 0, 1.1); s.plant(-66, 60, 0, 1.3); s.plant(-2, 24)
    s.person(-4, 14, "#7fa8c9"); s.person(46, 16, "#d9705f", "#2d1d2a")
    # black steel entrance
    for y in (30, 70): s.cube(70, y, 0, 3, 3, 56, steel)
    s.cube(70, 30, 56, 3, 43, 12, steel)
    s.plant(76, 82, 0, 1.2); s.plant(10, 76); s.plant(-40, 78)
    s.sign("CAFE", 86, 40, 14, steel, "#ffe2a8", 13)
    s.save("coffee")

def bar():
    """Dark modern bar: back-lit bottle wall, marble counter, neon and booths."""
    s = S("#121017"); s.ground("#2a262f")
    W, H = 72, 112
    gold, black = "#d8a24a", "#17141b"
    s.right(-W, -W, W, 0, H, "#211d27"); s.left(-W, -W, W, 0, H, "#2b2632")
    for y in range(-66, 72, 9): s.right(-W, y, y + 3.5, 0, H, "#4a3328", 0)
    # lit bottle shelves
    s.left(-W, -62, 34, 18, 98, "#3a2410", 1.4)
    a, b = P(-14, -W, 58); s.glow(a, b, 62, 52, "#ffab3d", .7)
    for r in range(4):
        z = 22 + r * 19
        s.left(-W, -60, 32, z, z + 1.6, "#ffd58a", 0)
        for i in range(15):
            a, b = P(-57 + i * 6, -W + 2, z + 2)
            c = ("#e8a13c", "#7fc9b5", "#c4455f", "#eadfc6", "#8a5cc0")[(i * 3 + r) % 5]
            h = 8 + (i + r * 2) % 4
            s.rect(a - 2, b - h, 4, h, c, 1.2, "none", 0); s.rect(a - .8, b - h - 4, 1.6, 4, c, 0, "none", 0)
    a, b = P(52, -W, 80); s.glow(a, b, 34, 30, "#ff4fd0", .7)
    s.sign("BAR", -W, 52, 76, "#1a1420", "#ff8be4", 18)
    a, b = P(52, -W, 52)
    s.path(f"M{a-11:.1f} {b-16:.1f}h22L{a:.1f} {b-3:.1f}ZM{a:.1f} {b-3:.1f}v12M{a-7:.1f} {b+9:.1f}h14", stroke="#6ff0ff", w=2)
    s.cube(-W, -W, H, 4, 2 * W, 4, black); s.cube(-W, -W, H, 2 * W, 4, 4, black)
    s.person(-24, -54, "#f1ece4"); s.person(12, -54, "#f1ece4", "#1d1418")
    # counter
    s.cube(-58, -40, 0, 100, 18, 26, "#2f2a35")
    s.left(-22, -56, 40, 3, 5, "#ffb347", 0)
    for x in range(-48, 40, 12): s.left(-22, x, x + 1.2, 6, 25, gold, 0)
    s.cube(-61, -43, 26, 106, 24, 3.5, "#e6e1da")
    for x in (-40, -8, 22): 
        a, b = P(x, -28, 30); s.path(f"M{a-3.5:.1f} {b-9:.1f}h7L{a:.1f} {b-4:.1f}ZM{a:.1f} {b-4:.1f}v4", "#ff6f9c", "#cfefff", .9)
    for x in (-50, -30, -10, 10, 30): s.stool(x, -8, gold)
    for x in (-38, -6, 26): s.pendant(x, -30, 112, 40, gold)
    s.person(0, -4, "#b2304f", "#1d1418")
    # booths and low tables
    s.glow(200, 205, 100, 40, "#b04cff", .35)
    s.sofa(-68, 4, 16, 58, "#6d2138", 0, "x"); s.dining(-40, 22, 0, "#3b3440", "#8a2c47")
    s.dining(20, 30, 0, "#3b3440", "#8a2c47"); s.dining(30, -8, 0, "#3b3440", "#8a2c47")
    s.plant(60, -60, 0, 1.2); s.plant(-60, 74, 0, 1.2)
    s.person(16, 50, "#59b4c9"); s.person(56, 16, "#e3c9a0", "#2d1d2a")
    # entrance
    for y in (38, 72): s.cube(72, y, 0, 3, 3, 52, black)
    s.cube(72, 38, 52, 3, 37, 8, gold)
    s.save("bar")

def bottle(s, x, y, w, h, col, cap):
    s.rect(x - w / 2, y - h, w, h, col, 8); s.rect(x - w / 4, y - h - 9, w / 2, 10, cap)
    s.rect(x - w / 2 + 3, y - h * 0.65, w - 6, h * 0.35, "#fff", 3)

def skincare():
    s = S("#ffe3ec"); s.ground("#f6cfd8"); s.shop("#f8d0da", "#ee93ab", 72, 1, "#ef8aa5")
    a, b = P(0, 0, 84)
    bottle(s, a - 4, b + 2, 36, 62, "#ffb3c4", "#d9607f"); bottle(s, a + 36, b + 12, 22, 44, "#a9e0d8", "#fff")
    s.rect(a - 52, b - 14, 28, 24, "#bfe6ef", 6); s.rect(a - 54, b - 22, 32, 10, "#fff", 4)
    a, b = P(80, -40); bottle(s, a, b, 18, 40, "#fff0f3", "#e68aa3")
    a, b = P(-44, 90); s.rect(a - 14, b - 14, 28, 14, "#fff", 7); s.ellipse(a, b - 14, 14, 5, "#f7b7c6")
    s.person(24, 88, "#8ac3b4"); s.person(60, 84, "#f08fa6", "#6b4030"); s.sign("SKINCARE", 66, 0, 76, "#b9466a", "#fff6dd", 12); s.save("skincare")

def cosmetics():
    s = S("#fbd9e3"); s.ground("#f3c2cf"); s.shop("#ee9fb6", "#d96b8d", 72, 1, "#e3718f")
    a, b = P(0, 0, 84)
    s.rect(a - 14, b - 30, 28, 34, "#3a2a32", 3); s.rect(a - 11, b - 46, 22, 17, "#eac15c", 2)
    s.path(f"M{a-9} {b-46}v-22l18-12v34Z", "#d22a55")
    s.rect(a + 24, b - 22, 30, 28, "#f6b9d6", 9); s.rect(a + 33, b - 33, 12, 12, "#eac15c")
    s.rect(a - 42, b - 24, 11, 30, "#2f242b", 2); s.path(f"M{a-41} {b-24}l4-16l5 16Z", "#c2264c")
    a, b = P(-46, 94); s.ellipse(a, b - 20, 20, 21, "#2f242b"); s.ellipse(a, b - 20, 15, 16, "#dcebf5")
    s.path(f"M{a-8} {b-24}l10-8", stroke="#fff", w=3); s.ellipse(a, b + 2, 18, 8, "#f7a6b8")
    s.board(92, 8); s.person(26, 90, "#8a6fb5", "#2f2026"); s.person(80, 58, "#f4a15d"); s.sign("COSMETICS", 66, 0, 76, "#8e2246", "#fff6dd", 12); s.save("cosmetics")

def clothing():
    s = S("#ddf1e2"); s.ground("#cfe3d3"); s.shop("#8fc9b4", "#5da58c", 72, 1, None)
    a, b = P(0, 0, 84)
    s.path(f"M{a-18} {b-52}l12-6q6 10 12 0l12 6 20 18-14 14-7-6v32h-34v-32l-7 6-14-14Z", "#ffffff")
    a, b = P(-30, 96); s.path(f"M{a-36} {b}v-36l52 26v30", w=2.4)
    for i, c in enumerate(("#e4637c", "#5b86c4", "#f2c14e", "#7fb069", "#b07cc6", "#e8833a")):
        x, y = a - 32 + i * 9, b - 34 + i * 4.5
        s.path(f"M{x} {y}l-4 8h3v18h9v-18h3Z", c, w=0.8)
    for x, y, c in ((94, 14, "#6f9fd0"), (94, -22, "#e98aa0")):
        a, b = P(x, y); s.path(f"M{a} {b}v-14", w=2); s.path(f"M{a-10} {b-12}l5-22h10l5 22Z", c); s.circle(a, b - 38, 4, "#e9d3bd")
    s.person(30, 90, "#f08a4b"); s.person(78, 56, "#c9698b", "#2f2026"); s.sign("CLOTHING", 66, 0, 76, "#2f6b57", "#fff6dd", 12); s.save("clothing")

def bag(s, a, b, w, col):
    s.path(f"M{a-w*0.22} {b-w}v-{w*0.18}a{w*0.22} {w*0.22} 0 0 1 {w*0.44} 0v{w*0.18}", w=2.4)
    s.path(f"M{a-w/2} {b-w}h{w}l{w*0.1} {w}h-{w*1.2}Z", col)

def mall():
    s = S("#cfe2f8"); s.ground("#dbe3ee"); s.shop("#b9d3f2", "#6f9ad6", 100, 3, None)
    s.awning("L", 62, -30, 30, 44, "#6f9ad6", "#8fb3e6", 4, 20)
    a, b = P(0, 0, 112); bag(s, a, b + 4, 46, "#ffffff")
    a, b = P(62, 10, 80); bag(s, a + 6, b + 6, 14, "#ffffff")
    s.tree(-78, 84); s.tree(84, -78)
    a, b = P(86, 40); bag(s, a, b, 18, "#ef7f8f")
    a, b = P(-44, 94); bag(s, a, b, 16, "#f4bf4f")
    for x, y, c in ((-14, 88, "#e4637c"), (24, 92, "#4f9274"), (88, 8, "#8a6fb5"), (80, 80, "#3f6fb0")): s.person(x, y, c)
    s.sign("SHOPPING MALL", 66, 0, 104, "#33589a", "#fff6dd", 12)
    s.save("mall")

def food():
    s = S("#fde5c3"); s.ground("#cdb7a2")
    s.box(-58, -58, 0, 116, 116, 64, "#a86b45")
    s.left(58, -52, 52, 8, 46, "#ffcf7a"); s.right(58, -52, 52, 8, 46, "#f0b25c")
    for k in range(-52, 53, 26):
        s.left(58, k - 1.5, k + 1.5, 0, 52, "#6f432c", 0.6); s.right(58, k - 1.5, k + 1.5, 0, 52, "#6f432c", 0.6)
    s.awning("L", 58, -68, 68, 62, "#3f4a63", "#55617d", 12, 22); s.awning("R", 58, -68, 68, 62, "#353f55", "#4a5570", 12, 22)
    s.box(-64, -64, 62, 128, 128, 10, "#7b4a32"); s.box(-50, -50, 72, 100, 100, 12, "#8f5a3c")
    s.box(-56, 62, 0, 108, 10, 20, "#8a5537"); s.box(62, -56, 0, 10, 108, 20, "#8a5537")
    a, b = P(-6, -6, 86)
    s.path(f"M{a-46} {b-34}q2 46 46 46t46-46Z", "#fbf6ee"); s.path(f"M{a-40} {b-14}q40 16 80 0", stroke="#c9503e", w=4)
    s.ellipse(a, b - 34, 46, 17, "#fbf6ee"); s.ellipse(a, b - 34, 40, 13, "#e8a04a")
    for dx in (-22, -12, -2, 8): s.path(f"M{a+dx} {b-33}q6-10 12 0t12-2", stroke="#ffe08a", w=2.4)
    s.circle(a - 20, b - 36, 7, "#fff6e0"); s.circle(a - 20, b - 36, 3, "#f2a32c", "none", 0); s.ellipse(a + 18, b - 38, 10, 5, "#6fb06a")
    s.path(f"M{a+6} {b-38}L{a+56} {b-72}M{a+14} {b-34}L{a+66} {b-62}", stroke="#8a5537", w=4)
    for dx in (-18, 4):
        s.path(f"M{a+dx} {b-54}q-8-9 0-17t0-16", stroke="#fff", w=3)
    for x, y in ((-60, 70), (60, 70), (70, -60)):
        a, b = P(x, y, 42); s.path(f"M{a} {b-13}v-6"); s.ellipse(a, b, 9, 12, "#ef6a3f"); s.path(f"M{a-8} {b-4}h16M{a-8} {b+4}h16", stroke="#ffd28a", w=1)
    for x, y, c in ((-34, 90, "#5b86c4"), (2, 92, "#7fb069"), (90, 24, "#e4637c"), (90, -18, "#8a6fb5")):
        s.table(x, y); s.person(x - 4, y - 4, c)
    s.board(-86, 82); s.sign("FOOD COURT", 66, 0, 72, "#8c2f20", "#fff6dd", 12); s.save("food")

def mtr():
    s = S("#d9eff3"); s.ground("#c9d3d9", False)
    for k in range(-90, 100, 16): s.box(k, 24, 0, 6, 66, 2, "#8d7b6c")
    for y in (36, 74): s.box(-104, y, 2, 208, 4, 3, "#77818c")
    s.box(-104, -90, 0, 208, 92, 20, "#cfd4da", "#e8ebee")
    s.left(2, -104, 104, 14, 18, "#f2c531", 0.6)
    for x in (-84, -24, 36):
        s.box(x, -52, 20, 34, 9, 7, "#b47a4e"); s.box(x, -56, 27, 34, 4, 10, "#c98d5f")
    for y in (-78, -58): s.box(68, y, 20, 14, 8, 16, "#aeb9c4")
    for x in (-92, -20, 52): s.box(x, -82, 20, 5, 5, 58, "#5f7f8c")
    s.box(-104, -92, 78, 200, 46, 6, "#4f9aa8", "#7cc0cc")
    for k in range(-96, 90, 18):
        a, b = P(k, -92, 84.5); c, d = P(k, -46, 84.5); s.path(f"M{a:.1f} {b:.1f}L{c:.1f} {d:.1f}", stroke="#4f9aa8", w=1)
    a, b = P(8, -84, 62); s.rect(a - 4, b, 38, 16, "#2f3f55"); s.path(f"M{a+2} {b+6}h22M{a+2} {b+11}h14", stroke="#ffd76a", w=1.6)
    s.person(-60, -20, "#e4637c", z=20); s.person(24, -28, "#5b86c4", z=20)
    for x, ln in ((-100, 92), (0, 98)):
        s.box(x, 30, 10, ln, 50, 46, "#eef0f2", "#cfd6dd")
        s.box(x + 2, 34, 56, ln - 4, 42, 5, "#aeb9c4")
        s.left(80, x, x + ln, 14, 24, "#d9434b", 0.6)
        for i in range(4):
            u = x + 6 + i * (ln - 12) / 4
            s.left(80, u, u + (ln - 12) / 4 - 4, 30, 48, "#4d6b8a")
            s.left(80, u + 2, u + 6, 32, 46, "#a9cbe4", 0)
        for u in (x + 12, x + ln - 24):
            a, b = P(u, 80, 9); s.circle(a, b, 5.5, "#3b3b45"); a, b = P(u + 12, 80, 9); s.circle(a, b, 5.5, "#3b3b45")
    s.right(98, 36, 74, 30, 50, "#4d6b8a"); s.right(98, 30, 80, 14, 24, "#d9434b", 0.6)
    for y in (42, 68):
        a, b = P(98, y, 19); s.circle(a, b, 3, "#fff2b0")
    s.sign("MTR", -44, -20, 92, "#c5232f", "#fff6dd", 18)
    s.save("mtr")

def airport():
    s = S("#c9e6fb"); s.ground("#9ccf8c", False)
    s.box(-104, 8, 0, 208, 84, 1, "#666f7c", "#737c89")
    for k in range(-92, 96, 34): s.box(k, 48, 1, 18, 4, 0.5, "#ffffff", "#ffffff")
    s.box(-92, -96, 0, 128, 62, 38, "#dfe6ee")
    s.windows("L", -34, -88, 32, 8, 22, 7, "#9fd0ee"); s.windows("R", 36, -92, -38, 8, 22, 3, "#9fd0ee")
    a, b = P(-92, -65, 38); c, d = P(36, -65, 38)
    s.path(f"M{a:.1f} {b:.1f}Q{(a+c)/2:.1f} {(b+d)/2-34:.1f} {c:.1f} {d:.1f}Z", "#8fb3d6")
    s.box(62, -88, 0, 22, 22, 70, "#eef1f5"); s.box(54, -96, 70, 38, 38, 20, "#8ec3e8", "#c5d0db"); s.box(58, -92, 90, 30, 30, 4, "#e6ebf0")
    a, b = P(73, -77, 94); s.path(f"M{a} {b}v-18", w=2); s.circle(a, b - 19, 2.5, "#e4572e")
    s.ellipse(208, 232, 110, 13, "#00000030", "none", 0)
    s.path("M250 176L286 118h20l-12 56Z", "#e8edf3"); s.path("M286 122l-18-2v-8h54l6 8Z", "#fff")
    s.path("M205 178L154 136h24l72 36Z", "#cfd8e2")
    s.path("M92 214q2-22 36-32l88-20q50-10 92-8q-4 20-44 34l-90 28q-70 14-82-2Z", "#ffffff", w=1.4)
    s.path("M102 219q62 6 132-22l68-33", stroke="#d8ab3c", w=3.5)
    s.path("M104 203q12-14 30-16l8 12q-20 8-38 4Z", "#35597a")
    for i in range(5): s.ellipse(160 + i * 18, 190 - i * 5, 5, 6.5, "#35597a")
    s.path("M188 208l26 58h24l8-72Z", "#e8edf3"); s.path("M236 266l12-18", stroke="#d8ab3c", w=3)
    s.ellipse(264, 180, 22, 10, "#cfd8e2"); s.ellipse(244, 184, 4, 8, "#35597a")
    for x, y in ((128, 230), (226, 214)):
        s.path(f"M{x} {y-12}v12", w=3); s.circle(x, y + 3, 6, "#30303a")
    s.sign("TRAVEL", -32, -28, 40, "#1f5d8c", "#fff6dd", 12)
    s.save("airport")

def crate(s, x, y, fruit):
    s.box(x, y, 0, 30, 22, 14, "#b57b49")
    for i, (dx, dy) in enumerate(((6, 6), (15, 5), (24, 7), (8, 15), (18, 14), (25, 17))):
        a, b = P(x + dx, y + dy, 17); s.circle(a, b, 4.6, fruit, INK, 0.7)

def groceries():
    s = S("#dcefc4"); s.ground("#c9ab8d"); s.shop("#9fc765", "#6fa03f", 70, 1, None)
    s.awning("L", 62, -62, 62, 52, "#3f9a5a", n=11, out=24); s.awning("R", 62, -62, 62, 52, "#f08a3c", n=11, out=24)
    a, b = P(0, 0, 82)
    s.path(f"M{a-30} {b-26}q30-44 60 0", w=4, stroke="#a86f3f")
    for dx, dy, r, c in ((-18, -30, 13, "#f08a3c"), (4, -36, 15, "#e4572e"), (22, -28, 12, "#f6c445")): s.circle(a + dx, b + dy, r, c)
    s.path(f"M{a+16} {b-36}q0-26 22-30q4 22-22 30", "#5da34f")
    s.path(f"M{a-36} {b-24}h72l-12 30h-48Z", "#c98b4b"); s.path(f"M{a-32} {b-14}h64M{a-28} {b-4}h56", w=1)
    for i, x in enumerate((-60, -26, 12)): crate(s, x, 76, ("#e4572e", "#f08a3c", "#7fb04a")[i])
    for i, y in enumerate((-56, -18, 24)): crate(s, 74, y, ("#f6c445", "#b0518f", "#e4572e")[i])
    s.person(56, 90, "#5b86c4"); s.person(-82, 90, "#e4637c"); s.sign("GROCERIES", 66, 0, 74, "#3c6b24", "#fff6dd", 12); s.save("groceries")

def gathering():
    s = S("#e6dcf6"); s.ground("#d4cfdc")
    for x, y, dx, dy, z in ((-90, -90, 70, 120, 62), (-20, -90, 110, 66, 62), (-56, -56, 76, 76, 92)):
        s.box(x, y, 0, dx, dy, z, "#d9d4e4"); s.box(x - 3, y - 3, z, dx + 6, dy + 6, 6, "#aaa3bd")
        for row in range(int(z // 30)):
            s.windows("L", y + dy, x + 4, x + dx - 4, 8 + row * 28, 18, max(2, int(dx // 24)), "#ffe2a0" if row else "#a9d4ee")
            s.windows("R", x + dx, y + 4, y + dy - 4, 8 + row * 28, 18, max(2, int(dy // 24)), "#ffe2a0" if row else "#a9d4ee")
    a, b = P(58, 58)
    s.ellipse(a, b, 34, 17, "#eef2f6"); s.ellipse(a, b - 3, 27, 13, "#8fd0ee")
    s.path(f"M{a} {b-4}v-24", w=5, stroke="#dfe6ee"); s.ellipse(a, b - 28, 12, 5, "#eef2f6")
    for d in (-1, 1): s.path(f"M{a} {b-32}q{d*16}-10 {d*20} 18", stroke="#6fc0ea", w=2.4)
    s.tree(-86, 80); s.tree(84, -84)
    for x, y, c in ((0, 62, "#e4637c"), (20, 84, "#4f9274"), (-30, 76, "#5b86c4"), (78, 24, "#f2a33a"), (88, 70, "#8a6fb5"), (62, 0, "#c9503e"), (50, 92, "#3f6fb0")):
        s.person(x, y, c)
    s.sign("GATHERING", 22, -18, 98, "#5b4b85", "#fff6dd", 12)
    s.save("gathering")

def gift():
    s = S("#f9c4c0"); s.ground("#eda7a0"); s.shop("#5fb6bd", "#d9584f", 72, 1, "#e0574f")
    a, b = P(0, 0, 84)
    s.rect(a - 36, b - 44, 72, 50, "#f6c445", 4); s.rect(a - 41, b - 56, 82, 15, "#ffd86b", 4)
    s.rect(a - 8, b - 56, 16, 62, "#d9433f", 1)
    s.path(f"M{a} {b-56}q-38-36-42-10q8 16 42 10q34 6 42-10q-4-26-42 10", "#e4504a")
    s.circle(a, b - 58, 8, "#c9342f")
    for k in (-44, -18, 8, 34):
        a, b = P(k, 66, 66); s.path(f"M{a} {b-6}l2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z", "#ffe27a", w=0.7)
    s.board(94, 6)
    for x, y, c in ((-48, 90, "#e4637c"), (24, 92, "#8a6fb5"), (58, 88, "#4f9274"), (90, 52, "#f2a33a")): s.person(x, y, c)
    s.sign("GIFTS", 66, 0, 76, "#a8322c", "#fff6dd", 12)
    s.save("gift")

def bills():
    s = S("#fdf0c6"); s.ground("#dccfae")
    s.box(-64, -64, 0, 128, 128, 6, "#e7d9b0"); s.box(-58, -58, 6, 116, 116, 66, "#f2d384")
    s.windows("L", 58, -56, -18, 20, 30, 2, "#a9d4ee", True); s.windows("L", 58, 18, 56, 20, 30, 2, "#a9d4ee", True)
    s.windows("R", 58, -54, 54, 20, 30, 4, "#a9d4ee", True)
    s.left(58, -12, 12, 6, 40, "#8a5537")
    for x in (-20, -16, 16, 20):
        if abs(x) == 16 or abs(x) == 20: s.box(x - 1.5, 60, 6, 3, 4, 40, "#fff4d8")
    s.box(-64, -64, 72, 128, 128, 10, "#e3b64a"); s.box(-50, -50, 82, 100, 100, 6, "#f0cd6b")
    a, b = P(-24, 62, 50); c, d = P(24, 62, 50); s.path(f"M{a:.1f} {b:.1f}L{(a+c)/2:.1f} {(b+d)/2-20:.1f}L{c:.1f} {d:.1f}Z", "#fff0c9")
    a, b = P(0, 0, 88)
    s.path(f"M{a-28} {b+2}v-68q14-12 28 0t28 0v68l-7-5-7 5-7-5-7 5-7-5-7 5-7-5Z", "#ffffff")
    for i, w in enumerate((34, 40, 26, 36)): s.path(f"M{a-19} {b-52+i*13}h{w}", stroke="#c79a3a", w=3)
    a, b = P(88, -46); s.rect(a - 10, b - 36, 20, 36, "#d9433f", 9); s.rect(a - 6, b - 26, 12, 4, "#7a1f1c", 1)
    s.box(66, 30, 0, 24, 20, 16, "#c99a63"); s.box(72, 36, 16, 16, 14, 12, "#d8ac74")
    a, b = P(-70, 80); s.rect(a - 13, b - 18, 26, 18, "#fff"); s.path(f"M{a-13} {b-18}l13 10 13-10", w=1.2)
    s.person(10, 90, "#5b86c4"); s.person(44, 88, "#4f9274"); a, b = P(0, 0, 88)
    s.path(f"M{a-40} {b-52}l-16 30h10l-6 24 22-34h-11l9-20Z", "#ffd23f")
    s.path(f"M{a+46} {b-46}q18 24 0 32q-18-8 0-32Z", "#59b7ee")
    s.sign("BILLS", 66, 0, 80, "#8a6410", "#fff6dd", 12); s.save("bills")

def subscription():
    s = S("#d5dbe4"); s.ground("#c3cbd6"); s.shop("#a9b6ca", "#78879f", 100, 1, None)
    s.windows("L", 62, -56, 56, 58, 26, 4, "#3f4a63"); s.windows("R", 62, -56, 56, 58, 26, 4, "#3f4a63")
    s.box(-44, 60, 40, 88, 20, 14, "#f6ead0", "#d9584f")
    for k in range(-40, 44, 10):
        a, b = P(k, 80, 43); s.circle(a, b, 2, "#ffd54a", INK, 0.5)
    a, b = P(0, 0, 106)
    s.rect(a - 36, b - 58, 72, 50, "#2f3544", 9); s.path(f"M{a-10} {b-46}l26 13-26 13Z", "#ffffff")
    s.path(f"M{a-12} {b-58}l-10-9M{a+12} {b-58}l10-9", w=3); s.path(f"M{a} {b-8}v10M{a-18} {b+3}h36", w=4)
    s.path(f"M{a+52} {b-20}v-34l16-5v32", w=3); s.ellipse(a + 47, b - 20, 6, 4.5, "#2f3544"); s.ellipse(a + 63, b - 27, 6, 4.5, "#2f3544")
    for y in (-34, 30):
        s.right(62.5, y - 16, y + 16, 6, 40, "#c9503e"); s.right(63, y - 10, y + 10, 14, 32, "#ffd9a0", 0.6)
    for x, y, c in ((-42, 94, "#4f9274"), (4, 94, "#e4637c"), (34, 90, "#8a6fb5"), (90, 2, "#5b86c4")): s.person(x, y, c)
    s.sign("STREAMING", 66, 0, 104, "#232a3d", "#fff6dd", 12)
    s.save("subscription")

def vault():
    s = S("#332a20"); s.ground("#8a6a2c")
    g = "#e5ad33"
    s.box(-72, -72, 0, 144, 144, 8, "#c99327"); s.box(-60, -60, 8, 120, 120, 70, g)
    for k in (-54, -30, 30, 54):
        s.box(k - 4, 60, 8, 8, 8, 70, "#f6cf5c"); s.box(60, k - 4, 8, 8, 8, 70, "#f6cf5c")
    s.left(60, -18, 18, 8, 56, "#a9741c"); a, b = P(0, 60, 32); s.circle(a, b, 12, "#f6cf5c"); s.circle(a, b, 4, "#8a5f12")
    for y in (-12, 16):
        a, b = P(60, y, 44); s.circle(a, b, 9, "#f6cf5c"); s.circle(a, b, 3, "#8a5f12")
    s.box(-70, -70, 78, 140, 140, 12, "#f0bd42"); s.box(-52, -52, 90, 104, 104, 8, "#e5ad33")
    a, b = P(0, 0, 134)
    s.ellipse(a + 9, b + 3, 40, 40, "#b98620"); s.circle(a, b, 40, "#f8d465"); s.circle(a, b, 31, "#e9b63c")
    for ang in range(0, 360, 45):
        x, y = a + 27 * math.cos(math.radians(ang)), b + 27 * math.sin(math.radians(ang))
        s.path(f"M{a} {b}L{x:.1f} {y:.1f}", stroke="#9a6c16", w=4); s.circle(x, y, 4.5, "#f8d465")
    s.circle(a, b, 10, "#f8d465")
    for x, y, z in ((-60, 80, 0), (-36, 80, 0), (-48, 80, 10), (26, 84, 0), (50, 84, 0), (80, -30, 0), (80, -4, 0), (80, -17, 10)):
        s.box(x, y, z, 20, 11, 9, "#f2c24a", "#ffe58c")
    s.lamp(-92, 92); s.lamp(92, 92); s.lamp(92, -92)
    for x, y in ((150, 70), (262, 62), (300, 120), (96, 130)):
        s.path(f"M{x} {y-7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z", "#fff1a8", "none")
    s.sign("VAULT", 72, 0, 84, "#3a2a08", "#fff6dd", 12)
    s.save("vault")

os.makedirs("public/city", exist_ok=True)
for draw in (coffee, bar, skincare, cosmetics, clothing, mall, food, mtr, airport, groceries, gathering, gift, bills, subscription, vault):
    draw()
