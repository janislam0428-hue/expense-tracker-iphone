"""Draws the city pictures as vector art (sharp at any size). Run: python3 scripts/city-art.py"""
import math, os

INK = "#7c7a80"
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
    def ground(s, col=None, tile=True, size=104):
        """Every lot shares one modern floor: light grey slab, large white-lined tiles."""
        s.box(-size, -size, -10, 2 * size, 2 * size, 10, "#cfd2d7", "#eceef0")
        if tile:
            for k in range(-size + 52, size, 52):
                for a, b in ((P(k, -size), P(k, size)), (P(-size, k), P(size, k))):
                    s.path(f"M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}", stroke="#ffffff", w=1.6)
    def person(s, x, y, shirt, hair="#4a3128", z=0):
        return  # minimalist look: no crowds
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

def modern(name, accent, text, h=70, w=60, floors=1, bg="#f4f4f5", extra=None):
    """A clean white block: flat roof, accent band, wide glass and one hint of what it sells."""
    s = S(bg); s.ground()
    s.box(-w, -w, 0, 2 * w, 2 * w, h, "#f3f2f0", "#ffffff")
    for f in range(floors):
        z = 8 + f * (h / floors)
        tall = h / floors - 22
        for face, x in (("L", w), ("R", w)):
            panel = s.left if face == "L" else s.right
            panel(x, -w + 8, w - 8, z, z + tall, "#cfe3ee", 0.9)
            for k in range(-w + 36, w - 8, 28):
                panel(x, k, k + 1.2, z, z + tall, "#ffffff", 0)
    s.box(-w - 4, -w - 4, h, 2 * w + 8, 2 * w + 8, 9, accent)
    s.box(-w + 10, -w + 10, h + 9, 2 * w - 20, 2 * w - 20, 3, "#e9eaec", "#f7f7f8")
    if extra: extra(s, h + 12)
    s.sign(text, w + 4, 0, h + 4, "#ffffff", "#2c2b30", 12)
    s.save(name)

def tree_pair(s): s.plant(78, -40, 0, 1.3); s.plant(-44, 80, 0, 1.3)

def skincare():
    def x(s, z):
        for dx, ht, col in ((-18, 44, "#f4c9d3"), (6, 30, "#cfe7e1"), (24, 20, "#ffffff")):
            a, b = P(dx, -dx / 3, z); s.rect(a - 9, b - ht, 18, ht, col, 7); s.rect(a - 4, b - ht - 7, 8, 8, "#d8d9dd", 2)
        tree_pair(s)
    modern("skincare", "#eeb4c2", "SKINCARE", 66, 56, extra=x)

def cosmetics():
    def x(s, z):
        a, b = P(0, 0, z); s.rect(a - 9, b - 28, 18, 28, "#35323a", 2); s.rect(a - 7, b - 40, 14, 13, "#d9bd7a", 1)
        s.path(f"M{a-6} {b-40}v-16l12-9v25Z", "#c4455f"); tree_pair(s)
    modern("cosmetics", "#d98aa3", "COSMETICS", 82, 46, extra=x)

def clothing():
    def x(s, z):
        a, b = P(-18, 92); s.path(f"M{a-34} {b}v-34l50 25v30", w=2)
        for i, c in enumerate(("#9fb6a8", "#e8e2d6", "#c9a58b", "#8f9bb0")):
            u, v = a - 28 + i * 11, b - 30 + i * 5.5
            s.path(f"M{u} {v}l-4 8h3v18h9v-18h3Z", c, w=0.8)
        s.plant(78, -40, 0, 1.3)
    modern("clothing", "#9fc2b2", "CLOTHING", 62, 62, extra=x)

def mall():
    def x(s, z):
        for k, c in ((-30, "#f2b86b"), (26, "#9cc3e0")):
            a, b = P(k, 90); s.path(f"M{a-5} {b-18}a5 6 0 0 1 10 0", w=1.6); s.path(f"M{a-9} {b-18}h18l2 18h-22Z", c)
        s.awning("L", 58, -40, 40, 40, "#7fa8cf", "#ffffff", 8, 16); tree_pair(s)
    modern("mall", "#8fb3d6", "DAILY ESSENTIALS", 58, 58, extra=x)

def food():
    def x(s, z):
        for k in (-34, 22):
            a, b = P(k, 88); s.path(f"M{a} {b}v-30", w=1.8); s.path(f"M{a-18} {b-28}q18-18 36 0Z", "#f2a65a"); s.ellipse(a, b - 10, 10, 4.5, "#ffffff")
        a, b = P(0, 0, z); s.path(f"M{a-26} {b-24}q2 24 26 24t26-24Z", "#ffffff"); s.ellipse(a, b - 24, 26, 9, "#f4c57a")
        s.path(f"M{a+4} {b-28}l30-20M{a+12} {b-24}l30-15", w=2.4, stroke="#8a5f45")
    modern("food", "#eaa15f", "FOOD", 52, 62, extra=x)

def groceries():
    def x(s, z):
        for k, c in ((-46, "#e4735a"), (-12, "#f0b04f"), (22, "#86b265")):
            s.cube(k, 74, 0, 26, 18, 12, "#e6d3b8")
            for dx in (6, 14, 21):
                a, b = P(k + dx, 83, 15); s.circle(a, b, 4.4, c, INK, 0.6)
        s.awning("L", 58, -54, 54, 46, "#86b265", "#ffffff", 9, 18); s.plant(78, -40, 0, 1.3)
    modern("groceries", "#9cc07d", "GROCERIES", 56, 58, extra=x)

def gathering():
    def x(s, z):
        a, b = P(34, 86); s.ellipse(a, b, 24, 11, "#ffffff"); s.ellipse(a, b - 2, 17, 7, "#cfe3ee")
        s.plant(-48, 84, 0, 1.3); s.plant(84, -52, 0, 1.3); s.plant(84, 30, 0, 1.1)
    modern("gathering", "#b3a6d1", "GATHERING", 112, 48, 3, extra=x)

def misc():
    def x(s, z):
        s.cube(-26, -18, z, 30, 30, 26, "#c9cbd0"); s.cube(8, 2, z, 22, 22, 16, "#dfe0e3"); tree_pair(s)
    modern("misc", "#9a9da5", "MISC", 60, 52, bg="#ececee", extra=x)

def bills():
    def x(s, z):
        a, b = P(0, 0, z); s.path(f"M{a-16} {b+2}v-48q8-7 16 0t16 0v48l-8-5-8 5-8-5Z", "#ffffff")
        for i in range(4): s.path(f"M{a-10} {b-36+i*9}h{(20,14,18,11)[i]}", stroke="#c9a24a", w=2)
        tree_pair(s)
    modern("bills", "#e3c46f", "BILLS", 76, 50, extra=x)

def subscription():
    def x(s, z):
        for i, c in enumerate(("#8fa9c9", "#e7b7a0", "#a9c9b4")):
            s.cube(-30 + i * 2, -10, z + i * 8, 34, 24, 8, c)
        a, b = P(26, -20, z + 14); s.path(f"M{a-20} {b}h40", w=5, stroke="#4a4950")
        for d in (-20, -14, 14, 20): s.rect(a + d - 3, b - (13 if abs(d) == 14 else 9), 6, 26 if abs(d) == 14 else 18, "#4a4950", 2)
        a, b = P(58, 92); s.path(f"M{a-18} {b-2}h36", stroke="#4a4950", w=3)
        for d in (-18, 18): s.circle(a + d, b - 2, 7, "#4a4950")
        s.plant(-48, 84, 0, 1.3)
    modern("subscription", "#7f8fb5", "SUBS · GYM · BOOKS", 90, 54, 2, extra=x)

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
for draw in (coffee, bar, skincare, cosmetics, clothing, mall, food, mtr, airport, groceries, gathering, misc, bills, subscription, vault):
    draw()
