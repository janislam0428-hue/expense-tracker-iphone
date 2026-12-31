"""Furnished interiors seen from the side, with me seated. Run: python3 scripts/room-art.py"""
o = []
def a(m): o.append(m)
def R(x, y, w, h, f, rx=0, s="none", sw=1.2):
    a(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}" stroke="{s}" stroke-width="{sw}"/>')
def C(x, y, r, f, s="none", sw=1.2): a(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" stroke="{s}" stroke-width="{sw}"/>')
def E(x, y, rx, ry, f, s="none", sw=1): a(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{f}" stroke="{s}" stroke-width="{sw}"/>')
def P(d, f="none", s="none", sw=1.2): a(f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>')
def T(x, y, t, f, size=12): a(f'<text x="{x}" y="{y}" text-anchor="middle" font-family="-apple-system,Helvetica,Arial,sans-serif" font-size="{size}" font-weight="700" letter-spacing="1.5" fill="{f}">{t}</text>')

def room(wall, floor="#e9eaec", line="#ffffff"):
    o.clear()
    R(0, 0, 480, 300, wall); R(0, 222, 480, 78, floor); R(0, 218, 480, 5, "#00000022")
    for y in (244, 270): P(f"M0 {y}H480", s=line, sw=1.6)
    for x in range(-60, 520, 60): P(f"M{x+60} 223L{x} 300", s=line, sw=1.6)

def pendant(x, drop, col="#2b2422"):
    P(f"M{x} 0V{drop}", s="#2b2422", sw=1.4); E(x, drop+18, 34, 22, "#ffd98a40"); P(f"M{x-13} {drop+12}Q{x} {drop-12} {x+13} {drop+12}Z", col); C(x, drop+13, 3.5, "#fff1c4")
def plant(x, y, k=1.0):
    R(x-10*k, y-18*k, 20*k, 18*k, "#a8674a", 3)
    for dx, dy, c in ((-12,-30,"#4f7a3c"),(10,-32,"#6d9a4a"),(0,-46,"#3c6232"),(-8,-40,"#6d9a4a"),(12,-44,"#4f7a3c"),(2,-58,"#6d9a4a")):
        E(x+dx*k, y+dy*k, 11*k, 7*k, c)
def shelf(x, y, w, items, step=16):
    R(x, y, w, 5, "#7a5a44", 1)
    for i, px in enumerate(range(x+6, x+w-10, step)):
        kind, col = items[i % len(items)]
        if kind == "bottle": R(px, y-24, 9, 24, col, 3); R(px+2.5, y-32, 4, 9, col)
        elif kind == "jar": R(px, y-16, 12, 16, col, 4); R(px+1, y-20, 10, 5, "#8a7a6a", 2)
        elif kind == "box": R(px, y-18, 13, 18, col, 2); R(px+2, y-12, 9, 4, "#ffffffaa")
        elif kind == "book": R(px, y-26+(i%3)*3, 8, 26-(i%3)*3, col, 1)
        elif kind == "fruit": C(px+6, y-7, 7, col); C(px+12, y-14, 6, col)
        elif kind == "cup": R(px, y-11, 11, 11, col, 2); P(f"M{px+11} {y-9}q6 3 0 6", s=col, sw=2)

def girl(x, y, hold=None, face=1):
    """Seated in profile. (x, y) is the seat under her; face=1 looks right."""
    a(f'<g transform="translate({x} {y}) scale({face*1.0} 1)" stroke="#3a2a22" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round">')
    a('<path d="M-6-6H34Q42-5 40 4L36 46H27L28 8H-8Z" fill="#4a332b"/>')
    a('<path d="M26 40h12v7q8 1 9 8H26Z" fill="#7a4f36"/>')
    a('<path d="M-16 2Q-18-34-8-52Q4-60 12-50Q16-30 14-10L26-4L24 6H-12Z" fill="#e3c9a0"/>')
    a('<path d="M-13-14Q0-10 14-13V-8Q0-5-14-9Z" fill="#8a6444"/>')
    a('<path d="M0-42Q4-24 18-20L36-26L39-19L18-9Q2-10-6-30Z" fill="#dcbf93"/>')
    a('<circle cx="39" cy="-23" r="4.2" fill="#f7d6bb"/>')
    a('<path d="M-3-56h9v9h-9Z" fill="#f2cdb0" stroke="none"/>')
    a('<ellipse cx="3" cy="-68" rx="13" ry="14.5" fill="#f7d6bb"/>')
    a('<path d="M13-79C2-92-22-84-19-64C-18-52-28-46-22-36C-20-30-26-22-16-22C-8-23-10-34-4-44C-8-58-4-70 4-72Q10-73 13-79Z" fill="#3b2b2b"/>')
    a('<path d="M-19-76C-19-92 14-95 18-83C19-77 10-77 2-79C-6-81-17-70-19-76Z" fill="#2b2224"/><path d="M2-91l2-4" fill="none" stroke-width="2"/>')
    if hold == "bread": a('<path d="M33-30q12-10 22-2q3 8-6 9l-14 1q-6-3-2-8Z" fill="#d9a05b"/><path d="M40-31l3 6M47-32l3 6" fill="none" stroke="#a66f35"/>')
    if hold == "cup": a('<rect x="36" y="-34" width="13" height="14" rx="3" fill="#fff"/><path d="M40-40q-4-5 0-9M46-40q-4-5 0-9" fill="none" stroke="#b9a99c"/>')
    if hold == "glass": a('<path d="M36-40h20L46-29ZM46-29v10M39-19h14" fill="#ff8fb0aa"/>')
    if hold == "flute": a('<path d="M40-44h9q1 16-4.5 17Q39-28 40-44ZM44.500-27v10M39-17h11" fill="#f6d98acc"/>')
    if hold == "book": a('<path d="M32-40l14 4l14-6v18l-14 6l-14-4Z" fill="#fff8ea"/><path d="M46-36v18" fill="none"/>')
    if hold == "brush": a('<path d="M39-24l16-20" fill="none" stroke="#2b2224" stroke-width="3"/><ellipse cx="57" cy="-47" rx="4" ry="6" fill="#e48aa0" transform="rotate(38 57 -47)"/>')
    if hold == "phone": a('<rect x="37" y="-38" width="10" height="18" rx="2" fill="#26262e" transform="rotate(12 42 -29)"/>')
    a('</g>')

def chair(x, y, col="#6b5a50", face=1):
    R(x-22, y+4, 46, 9, col, 4); R(x-28 if face > 0 else x+20, y-44, 9, 52, col, 4)
    for dx in (-18, 16): P(f"M{x+dx} {y+13}L{x+dx*1.15} {y+56}", s="#2b2422", sw=3.5)
def table(x, y, w=78, top="#b9854f"):
    R(x, y, w, 8, top, 4); R(x+w/2-4, y+8, 8, 40, "#2b2422"); R(x+w/2-22, y+46, 44, 5, "#2b2422", 2)
def sign(x, y, text, bg="#2b2422", fg="#ffffff"):
    w = len(text)*10+22; R(x-w/2, y-16, w, 24, bg, 5); T(x, y+1, text, fg)
def seated(hold, chaircol="#6b5a50", tx=196, topcol="#b9854f", item=None):
    chair(150, 196, chaircol); table(tx, 188, 92, topcol); girl(150, 196, hold)
    if item: item(tx)
def plate(tx): E(tx+50, 188, 24, 5, "#fff", "#c9c2b8"); E(tx+46, 183, 9, 6, "#d9a05b"); E(tx+58, 184, 8, 5, "#c48a45"); R(tx+70, 172, 12, 16, "#f2a04b", 3)

def save(name):
    open(f"public/city/{name}-room.svg", "w").write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300" width="1440" height="900">' + "".join(o) + "</svg>")

def coffee():
    room("#9a5139", "#d8d5d1")
    for y in range(0, 218, 14):
        P(f"M0 {y}H480", s="#e9d9cf55", sw=1.4)
        for x in range((y//14 % 2)*18, 480, 36): P(f"M{x} {y}v14", s="#e9d9cf55", sw=1.4)
    R(22, 34, 116, 118, "#cfe6ee", 2, "#26211f", 6); P("M80 34V152M22 92H138", s="#26211f", sw=4)
    shelf(300, 74, 150, [("cup","#f4ead2"),("jar","#6b4430"),("cup","#ffffff")], 22); shelf(300, 114, 150, [("jar","#c9a476"),("bottle","#4f6b4a")], 20)
    R(312, 156, 156, 68, "#2b2624", 4); R(306, 150, 168, 9, "#c9a476", 3)
    R(330, 112, 56, 38, "#c9ced4", 6, "#26211f"); R(338, 132, 10, 12, "#26211f"); R(362, 132, 10, 12, "#26211f"); E(430, 140, 22, 11, "#d9a05b")
    for x, d in ((170, 34), (262, 48)): pendant(x, d)
    plant(280, 224, 1.2); sign(398, 196, "CAFE", "#1d1917", "#ffe2a8")
    seated("cup", "#4a3a33", item=plate); save("coffee")

def bar():
    room("#211d27", "#2e2a33", "#45404c")
    for x in range(8, 480, 26): R(x, 0, 9, 218, "#4a3328")
    R(232, 30, 226, 126, "#3a2410", 6); E(345, 92, 130, 72, "#ffab3d33")
    for y in (70, 110, 150): shelf(240, y, 210, [("bottle","#e8a13c"),("bottle","#7fc9b5"),("bottle","#c4455f"),("bottle","#eadfc6"),("bottle","#8a5cc0")], 17)
    sign(110, 62, "BAR", "#1a1420", "#ff8be4"); P("M84 92h52L110 122ZM110 122v24M94 146h32", s="#6ff0ff", sw=3)
    for x in (180, 300, 420): pendant(x, 26, "#d8a24a")
    chair(150, 196, "#6d2138"); R(196, 180, 290, 12, "#e6e1da", 4); R(206, 192, 280, 66, "#2f2a35"); R(206, 236, 280, 5, "#ffb347")
    girl(150, 196, "glass"); C(300, 172, 7, "#9ad08c"); R(330, 154, 12, 26, "#c4455f", 4); save("bar")

def food():
    room("#f4dcc0", "#e9e4dd")
    for x, c, name in ((18, "#c94f3d", "NOODLES"), (176, "#3f7f6b", "BAKERY"), (334, "#d98a2b", "DIM SUM")):
        R(x, 44, 130, 104, "#fff8ee", 6, "#8a5a3c"); R(x, 44, 130, 26, c, 4); T(x+65, 62, name, "#fff", 11)
        for i in range(7): P(f"M{x+i*19} 70q9 14 19 0Z", c if i % 2 == 0 else "#fff6ec")
        shelf(x+10, 134, 110, [("jar","#d9a05b"),("fruit","#e8833a"),("box","#c48a45")], 24)
        R(x, 148, 130, 30, "#8a5a3c", 3)
    for x in (100, 260, 420): pendant(x, 8, c)
    chair(150, 196, "#3f7f6b"); table(196, 188, 108, "#d9b48f"); girl(150, 196, "bread"); plate(204)
    chair(352, 196, "#c94f3d", -1); plant(440, 232); save("food")

def mtr():
    room("#dfe6ea", "#b9c2c8", "#cfd6db")
    R(0, 0, 480, 22, "#c3ccd2"); R(0, 40, 480, 8, "#c5232f")
    for x in (16, 176, 336):
        R(x, 60, 128, 86, "#26344a", 16, "#8b979f", 5); P(f"M{x+14} {96}h60M{x+30} {118}h82", s="#ffd76a88", sw=3); C(x+96, 82, 3, "#8ff3ff")
    R(150, 24, 180, 14, "#fff", 4); P("M162 31H318", s="#c5232f", sw=3)
    for x in range(168, 320, 30): C(x, 31, 4, "#fff", "#c5232f", 2)
    for x in range(40, 470, 62): P(f"M{x} 22v26", s="#8b979f", sw=2); C(x, 56, 8, "none", "#8b979f", 3)
    R(8, 154, 464, 34, "#4f9aa8", 8); R(8, 196, 464, 14, "#3f8290", 6); R(20, 210, 440, 14, "#8b979f")
    for x in (246, 462): P(f"M{x} 22V230", s="#9aa6ae", sw=6)
    girl(150, 196, "phone"); R(98, 190, 22, 26, "#4a2f28", 4); sign(394, 176, "MTR", "#c5232f"); save("mtr")

def airport():
    room("#efe6da", "#cbb89a", "#d8c9ae")
    P("M0 0H480V26Q240 58 0 26Z", "#d9cbb8")
    for x in (60, 180, 300, 420):
        E(x, 98, 34, 46, "#8cc4f0", "#b9a68b", 6); E(x-8, 112, 20, 9, "#ffffff"); E(x+10, 106, 14, 8, "#ffffff")
    R(0, 160, 480, 6, "#b9a68b")
    P("M96 150q-4-28 20-26q16 4 16 40v34H104Z", "#f7efe2", "#b9a68b", 2); R(116, 196, 70, 22, "#f7efe2", 8, "#b9a68b"); R(130, 218, 40, 30, "#8a7a66", 3)
    table(214, 188, 96, "#7a5238"); girl(150, 196, "flute"); plate(222)
    P("M392 150q4-28 -20-26q-16 4-16 40v34h28Z", "#f7efe2", "#b9a68b", 2); R(316, 196, 70, 22, "#f7efe2", 8, "#b9a68b"); R(332, 218, 40, 30, "#8a7a66", 3); save("airport")

def groceries():
    room("#e6efd8")
    for y in (70, 116, 162): shelf(200, y, 270, [("fruit","#e8833a"),("fruit","#7fb069"),("fruit","#c4455f"),("jar","#f2c14e"),("box","#b98562")], 28)
    for x, c in ((300, "#e8833a"), (380, "#7fb069")):
        R(x, 200, 66, 40, "#b98562", 4); [C(x+10+i*12, 198, 8, c) for i in range(5)]
    sign(92, 70, "FRESH MARKET", "#4f7a3c")
    plant(52, 232, 1.2); chair(150, 196, "#8a5a3c"); girl(150, 196, "bread"); R(196, 214, 46, 28, "#c9a476", 6, "#8a5a3c"); P("M200 214q19-26 38 0", s="#8a5a3c", sw=3); P("M208 214l8-18M224 214l6-20", s="#d9a05b", sw=7); save("groceries")

def mall():
    room("#dbe7f4")
    sign(110, 48, "DAILY ESSENTIALS", "#33589a")
    for y in (86, 134, 176): shelf(228, y, 240, [("bottle","#7fa8d9"),("box","#f4bf4f"),("jar","#ef8a9a"),("box","#8fc9b4"),("bottle","#b9a0d8")], 20)
    for x in (30, 58): R(x, 90, 24, 60, "#fff", 4, "#9ab"); 
    chair(150, 196, "#5a7ab0"); girl(150, 196, "phone")
    for x, c, h in ((216, "#ef7f8f", 40), (252, "#f4bf4f", 32), (86, "#8fc9b4", 36)):
        R(x, 250-h, 30, h, c, 3); P(f"M{x+8} {250-h}q7-18 14 0", s="#4a332b", sw=2)
    plant(440, 236); save("mall")

def clothing():
    room("#e3efe8", "#d9d2c5")
    R(24, 28, 84, 184, "#e8f4fa", 40, "#b8935f", 5); P("M44 80l34-30", s="#fff", sw=5)
    P("M230 62H462M236 62V222M456 62V222", s="#b8935f", sw=4)
    for i, c in enumerate(("#e4637c","#5b86c4","#e3c9a0","#4a3a33","#7fb069","#b07cc6","#f2c14e")):
        x = 244+i*30; P(f"M{x+12} 62v10M{x} 86l12-14l12 14", s="#4a3a33", sw=2); P(f"M{x+2} 84h20l8 76H{x-6}Z", c)
    R(200, 30, 90, 10, "#2f6b57", 3); sign(345, 34, "BOUTIQUE", "#2f6b57")
    R(116, 156, 22, 64, "#c9698b", 10); R(122, 198, 66, 24, "#c9698b", 8); P("M128 222v26M182 222v26", s="#4a332b", sw=4)
    girl(150, 196, "book"); plant(204, 246, .9); save("clothing")

def cosmetics():
    room("#f4d3dc", "#e9e4e4")
    R(226, 40, 150, 128, "#dcebf5", 14, "#8e2246", 7)
    for x in range(238, 372, 22): C(x, 40, 5, "#fff6c8", "#c9a476")
    for y in range(62, 166, 22): C(226, y, 5, "#fff6c8", "#c9a476"); C(376, y, 5, "#fff6c8", "#c9a476")
    P("M252 120l50-52", s="#fff", sw=5)
    chair(150, 196, "#8e2246"); R(204, 188, 214, 10, "#fff", 4, "#c9a0ab"); R(224, 198, 8, 52, "#c9a476"); R(394, 198, 8, 52, "#c9a476")
    for x, c in ((246, "#c2264c"), (262, "#d9607f"), (278, "#8e2246")): R(x, 172, 9, 16, "#2f242b", 2); P(f"M{x+1} 172l2-12l5 4v8Z", c)
    R(306, 168, 30, 20, "#eac15c", 4); E(360, 182, 20, 7, "#f6b9d6"); R(388, 160, 14, 28, "#f0b8c6", 5)
    shelf(398, 110, 74, [("jar","#f6b9d6"),("bottle","#eac15c")], 18); sign(92, 56, "COSMETICS", "#8e2246"); plant(56, 236)
    girl(150, 196, "brush"); save("cosmetics")

def skincare():
    room("#fbe4ea", "#eeeaea")
    for y in (78, 124): shelf(280, y, 184, [("jar","#ffffff"),("bottle","#f7b7c6"),("jar","#a9e0d8"),("bottle","#ffffff")], 22)
    E(84, 96, 48, 58, "#dcebf5", "#c9a476", 5); R(36, 178, 96, 12, "#fff", 4, "#c9a0ab"); R(58, 190, 52, 40, "#f0c6d0", 4); E(84, 178, 26, 6, "#bfe6ef")
    for i in range(3): R(320, 170+i*12-12, 74, 11, ("#fff","#f7b7c6","#fff")[i], 5, "#c9a0ab")
    R(308, 184, 100, 8, "#c9a476", 3); P("M316 192v56M400 192v56", s="#c9a476", sw=4)
    sign(184, 46, "SKIN STUDIO", "#b9466a")
    chair(150, 196, "#ee93ab"); table(196, 188, 70, "#ffffff"); R(212, 162, 14, 26, "#ffb3c4", 5); R(236, 170, 18, 18, "#bfe6ef", 5)
    girl(150, 196, "cup"); plant(446, 240, 1.1); save("skincare")

def gathering():
    room("#e4dcf2")
    P("M0 26Q120 62 240 30Q360 62 480 26", s="#4a3a5a", sw=1.5)
    for x, y in ((30,35),(70,42),(112,46),(160,43),(205,36),(270,37),(320,45),(366,46),(412,40),(452,33)): C(x, y+5, 4.5, "#ffd76a")
    R(40, 76, 110, 74, "#fff8ee", 4, "#8a6fb5", 4); R(300, 70, 130, 84, "#cfe6ee", 4, "#8a6fb5", 4)
    for x, c, h in ((250, "#d9705f", "#2d1d2a"), (328, "#5b86c4", "#4a3128"), (406, "#7fb069", "#6b4030")):
        R(x-17, 148, 34, 52, c, 14); C(x, 132, 15, "#f2cdb0"); P(f"M{x-15} 132q-2-20 15-20t15 20q-8-4-14-12q-6 8-16 12Z", h)
    chair(150, 196, "#6b4f8a"); R(194, 186, 270, 10, "#b9854f", 4); R(208, 196, 8, 54, "#6b4a30"); R(442, 196, 8, 54, "#6b4a30")
    girl(150, 196, "glass"); E(262, 184, 24, 5, "#fff"); E(262, 178, 14, 8, "#d9a05b"); E(344, 184, 24, 5, "#fff"); C(338, 178, 7, "#c4455f"); C(352, 179, 6, "#7fb069"); R(392, 162, 12, 24, "#4f6b4a", 4); save("gathering")

def misc():
    room("#d5d7dc", "#c5c8cd", "#dfe1e5")
    for y in (80, 128, 176): shelf(236, y, 228, [("box","#b98562"),("box","#8b8e96"),("jar","#c9a476"),("box","#a7aab2")], 30)
    sign(110, 56, "MISC", "#5a5d66")
    R(40, 182, 54, 46, "#b98562", 3); P("M40 196h54M67 182v46", s="#e3c9a0", sw=3); R(52, 150, 36, 32, "#c9a476", 3)
    seated("phone", "#7c7f88", topcol="#9a9da6", item=lambda tx: (R(tx+38, 164, 34, 24, "#c9a476", 3), P(f"M{tx+38} 174h34M{tx+55} 164v24", s="#c5455f", sw=3)))
    plant(440, 240); save("misc")

def bills():
    room("#f3e6bd", "#dcd4c2")
    R(30, 30, 96, 100, "#fff", 6, "#8a7a4a", 3); R(30, 30, 96, 22, "#c5455f", 4)
    for x in range(44, 120, 18):
        for y in range(66, 124, 18): R(x, y, 10, 10, "#e9e2cc", 2)
    for x in (330, 398):
        R(x, 90, 62, 134, "#a9966a", 4)
        for y in (100, 142, 184): R(x+6, y, 50, 34, "#c2b084", 3); R(x+21, y+12, 20, 5, "#6b5a3a", 2)
    sign(228, 52, "BILLS OFFICE", "#6b5a3a"); pendant(232, 74)
    seated("phone", "#6b5a3a", item=lambda tx: (R(tx+30, 178, 34, 10, "#fff", 1, "#aaa"), R(tx+34, 172, 34, 8, "#fff8ea", 1, "#aaa"), R(tx+72, 166, 14, 22, "#4f6b8a", 2)))
    save("bills")

def subscription():
    room("#dde2ef")
    R(318, 24, 148, 196, "#8a6a4a", 4)
    for y in (70, 118, 166, 214): shelf(322, y, 140, [("book","#c5455f"),("book","#3f7f6b"),("book","#d98a2b"),("book","#4a5a9a"),("book","#8a5cc0")], 10)
    R(24, 38, 112, 92, "#cfe6ee", 4, "#5a6488", 4); sign(226, 52, "LEARN AND GYM", "#38446b")
    for y, x in ((190, 30), (206, 58)): P(f"M{x} {y+38}h44", s="#3c3f4a", sw=6); R(x-8, y+22, 14, 32, "#3c3f4a", 4); R(x+38, y+22, 14, 32, "#3c3f4a", 4)
    E(236, 262, 60, 12, "#9aa8d055")
    seated("book", "#38446b", item=lambda tx: (R(tx+40, 160, 42, 28, "#3a3a44", 3), R(tx+44, 164, 34, 20, "#8ff3ff"), R(tx+34, 186, 54, 4, "#c9ced4", 2)))
    save("subscription")

def vault():
    room("#3a3022", "#4a4030", "#6a5a3a")
    C(96, 108, 82, "#b9913f", "#e8c766", 8); C(96, 108, 58, "#a57f32", "#e8c766", 3)
    for dx, dy in ((0,-44),(0,44),(-44,0),(44,0),(-31,-31),(31,31),(-31,31),(31,-31)): P(f"M96 108l{dx} {dy}", s="#e8c766", sw=4)
    C(96, 108, 14, "#e8c766")
    for r, (y, n, x0) in enumerate(((204, 5, 320), (182, 4, 336), (160, 3, 352), (138, 2, 368))):
        for i in range(n): P(f"M{x0+i*31} {y+20}l6-20h18l6 20Z", "#e8c766", "#8a6a20")
    for x, c in ((210, "#b5202c"), (262, "#17171b"), (314, "#1d6b5a")): R(x, 46, 46, 30, c, 5, "#e8c766"); R(x+6, 56, 9, 7, "#e8c766", 1)
    pendant(232, 8, "#e8c766")
    seated("book", "#7a2f2a", topcol="#c9a476", item=lambda tx: (R(tx+34, 180, 40, 8, "#fff8ea", 1), [E(tx+80, 186-i*4, 10, 3.5, "#e8c766", "#8a6a20") for i in range(4)]))
    save("vault")

for f in (coffee, bar, food, mtr, airport, groceries, mall, clothing, cosmetics, skincare, gathering, misc, bills, subscription, vault): f()
