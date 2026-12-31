"""App icon: warm, French-style Hong Kong with me in front. Run: python3 scripts/icon-art.py"""
import random

r = random.Random(7)
o = []
a = o.append
a('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>')
def grad(i, *stops):
    a(f'<linearGradient id="{i}" x1="0" y1="0" x2="0" y2="1">' + "".join(f'<stop offset="{p}" stop-color="{c}"/>' for p, c in stops) + "</linearGradient>")
grad("sky", (0, "#b98f6c"), (.45, "#d5b08a"), (.72, "#ecd2ae"), (.85, "#f8e8cc"))
grad("sea", (0, "#b58e6c"), (1, "#7a5a44"))
grad("glass", (0, "#9a7458"), (1, "#66483a"))
grad("coat", (0, "#fbf0d9"), (1, "#dfc49a"))
grad("hair", (0, "#4d3836"), (1, "#261b1d"))
a('<radialGradient id="moon"><stop offset="0" stop-color="#fff3cf" stop-opacity=".9"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient></defs>')
a('<rect width="512" height="512" fill="url(#sky)"/><circle cx="270" cy="92" r="74" fill="url(#moon)"/><circle cx="270" cy="92" r="30" fill="#fff0c8"/>')
for _ in range(45):
    a(f'<circle cx="{r.randrange(512)}" cy="{r.randrange(170)}" r="{r.choice((.8, 1.2, 1.7))}" fill="#fff" opacity="{r.uniform(.4, .9):.2f}"/>')
a('<path d="M0 290Q70 190 150 236Q215 160 300 232Q380 170 440 226Q480 196 512 214V360H0Z" fill="#b9987a"/>')
x = -6
while x < 512:
    w, h = r.randrange(22, 40), r.randrange(60, 130)
    a(f'<rect x="{x}" y="{368-h}" width="{w}" height="{h}" fill="#a98668"/>')
    for yy in range(376 - h, 362, 11):
        for xx in range(x + 4, x + w - 5, 8):
            if r.random() < .35: a(f'<rect x="{xx}" y="{yy}" width="3" height="4" fill="#ffd9a0" opacity=".65"/>')
    x += w + 1
def windows(x0, x1, top, col):
    for yy in range(top, 362, 10):
        for xx in range(x0, x1 - 5, 9):
            if r.random() < .55: a(f'<rect x="{xx}" y="{yy}" width="5" height="5" fill="{col}" opacity="{r.uniform(.55, 1):.2f}"/>')
def tower(x, w, top, col="#ffd97a"):
    a(f'<rect x="{x}" y="{top}" width="{w}" height="{372-top}" rx="3" fill="url(#glass)"/><rect x="{x+w-10}" y="{top}" width="10" height="{372-top}" fill="#4a3228" opacity=".6"/>')
    windows(x + 6, x + w - 8, top + 10, col)
tower(8, 50, 196); tower(150, 46, 214, "#fff3d6"); tower(322, 48, 182); tower(452, 52, 208, "#fff3d6")
# Bank of China style tower
a('<path d="M66 372V128L104 84L122 104V68h4V372Z" fill="url(#glass)"/><path d="M66 128L122 190L66 252L122 314L66 372M122 128L66 190L122 252L66 314L122 372M66 128H122M66 190H122M66 252H122M66 314H122M124 68V40" fill="none" stroke="#f6e3bd" stroke-width="3"/>')
# IFC style tower
a('<path d="M384 372V104Q384 70 396 58h36Q446 70 446 104V372Z" fill="url(#glass)"/><path d="M398 58V42M408 58V38M420 58V38M430 58V42" stroke="#e8ecff" stroke-width="3"/>')
for yy in range(82, 362, 13):
    a(f'<path d="M390 {yy}H440" stroke="#ffd97a" stroke-width="4" opacity="{r.uniform(.5, 1):.2f}" stroke-dasharray="9 3"/>')
# Central Plaza style spire
a('<path d="M204 372V168L226 128L248 168V372Z" fill="url(#glass)"/><path d="M226 128V92M204 168h44M214 168V372M238 168V372" stroke="#ffb45c" stroke-width="3" fill="none"/>')
windows(218, 240, 180, "#ffe7a8")
a('<rect y="368" width="512" height="144" fill="url(#sea)"/><rect y="366" width="512" height="6" fill="#ffd08a" opacity=".7"/>')
for _ in range(150):
    x, y = r.randrange(512), r.randrange(378, 508)
    a(f'<path d="M{x} {y}h{r.randrange(6, 30)}" stroke="{r.choice(("#ffd97a", "#f6e3bd", "#f0c3a8", "#fbe8c8"))}" stroke-width="2.4" stroke-linecap="round" opacity="{r.uniform(.2, .7):.2f}"/>')
# Star Ferry
a('<g transform="translate(30 408)"><path d="M0 26H112L98 46H14Z" fill="#4f6b52"/><rect x="10" y="10" width="92" height="17" rx="4" fill="#f4ead2"/><rect x="24" y="-2" width="64" height="13" rx="4" fill="#1f6b4f"/><rect x="50" y="-12" width="10" height="11" fill="#c9503e"/>')
for i in range(8): a(f'<rect x="{15+i*11}" y="14" width="6" height="7" rx="1" fill="#ffd97a"/>')
a('</g>')
a('<g stroke="#3b2a22" fill="none" stroke-linecap="round"><path d="M440 490V250" stroke-width="9"/><path d="M424 492h32M430 478h20" stroke-width="10"/><path d="M440 292q-30-2-30 22" stroke-width="4"/></g><circle cx="440" cy="232" r="42" fill="#ffe9b0" opacity=".35"/><path d="M424 218h32l-7 34h-18Z" fill="#fff0c4" stroke="#3b2a22" stroke-width="4"/><path d="M418 218l22-18 22 18Z" fill="#3b2a22"/>')
a('<g stroke="#3b2a22" stroke-width="5" fill="none"><path d="M128 436V488M104 490h48"/><ellipse cx="128" cy="432" rx="44" ry="9" fill="#f7ead2"/><path d="M118 424h22v-16h-22ZM140 412q12 2 0 9" fill="#fffaf0" stroke-width="3"/></g>')
# Me: beret, long wavy hair, belted trench coat (same look as the in-app character), bag and boots. No face.
a('<ellipse cx="318" cy="494" rx="78" ry="11" fill="#000" opacity=".35"/>')
a('<g transform="translate(316 494) scale(4.1)" stroke="#2a1c1c" stroke-width=".55" stroke-linejoin="round" stroke-linecap="round">')
a('<path d="M0-55C-13-55-17-45-16-37C-15-32-20-29-17-25C-15-22-20-18-15-16C-12-15-10-17-9-20H9C10-17 12-15 15-16C20-18 15-22 17-25C20-29 15-32 16-37C17-45 13-55 0-55Z" fill="url(#hair)"/>')
a('<path d="M-12-30Q-16-23-13-18M12-32Q16-25 13-19" fill="none" stroke="#7a5a52" stroke-width=".7"/>')
# legs and boots
a('<path d="M-5-9h3.4v7H-5ZM1.6-9H5v7H1.6Z" fill="#f2cfb2"/><path d="M-5.6-6h4.4v6h-6q0-2.4 1.6-3ZM1.2-6h4.4v3q1.6.6 1.6 3h-6Z" fill="#6e452e"/>')
# coat
a('<path d="M-7-25Q0-28 7-25L8-17L12-6Q0-3-12-6L-8-17Z" fill="url(#coat)"/>')
a('<path d="M-7-25Q-12-21-13-12L-10-11L-7-20M7-25Q12-21 13-12L10-11L7-20" fill="url(#coat)"/>')
a('<circle cx="-11.6" cy="-10" r="1.6" fill="#f2cfb2"/><circle cx="11.6" cy="-10" r="1.6" fill="#f2cfb2"/>')
a('<path d="M-6-25L-1-18L0-25ZM6-25L1-18L0-25Z" fill="#dfc397"/><path d="M0-18V-5" fill="none"/>')
a('<path d="M-8.3-17.5Q0-15.5 8.3-17.5L8.6-15.3Q0-13.3-8.6-15.3Z" fill="#8a6444"/><rect x="-1.6" y="-16.4" width="3.2" height="2.6" fill="#e8c35c"/><path d="M2-14l2 6-2 .5-1-6" fill="#8a6444"/>')
for bx, by in ((-3, -12), (3, -12), (-3, -8.5), (3, -8.5)): a(f'<circle cx="{bx}" cy="{by}" r=".8" fill="#6e4a32"/>')
# bag
a('<path d="M-6-24L10-12" fill="none" stroke="#3a2620" stroke-width="1"/><path d="M8-13h9v7q-4.5 2.6-9 0Z" fill="#4a2f28"/><path d="M8-13q4.5 5 9 0" fill="#5d3c31"/><circle cx="12.5" cy="-10" r=".7" fill="#e8c35c"/>')
# head, fringe, beret, scarf
a('<ellipse cx="0" cy="-36" rx="10.6" ry="10.8" fill="#f7d6bb"/>')
a('<path d="M-10.800-35C-13-50 11-51 11-37C7-39 4-42 3-46C0-40-5-37-10.800-35Z" fill="url(#hair)"/><path d="M-11-38Q-12-30-9-26M10.800-37Q12-30 9-26" fill="none" stroke="#2e2022" stroke-width="2.600"/>')
a('<path d="M-13.500-45C-15-56 9-61 15-51C17.500-45.500 11-43.500 4-46C-3-48.500-10-42-13.500-45Z" fill="#2b2224"/><path d="M-9-51Q-2-57 7-54" fill="none" stroke="#6a565a" stroke-width="1"/><path d="M3-57.500l1.500-2.800" fill="none" stroke-width="1.400"/>')
a('</g></svg>')
open("src/app/icon.svg", "w").write("".join(o))
