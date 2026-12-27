import math
from kit import Kit, srgb

WHITE = srgb('#EDEBE8'); PLASTER = srgb('#D9D6D2'); STONE = srgb('#A9A8AB'); SLATE = srgb('#59627C'); DEEP = srgb('#2C3654')
ROAD = srgb('#5F6473'); PAVE = srgb('#A6A6AA'); PAVE2 = srgb('#8E9098'); KERB = srgb('#C9C9CC'); LINE = srgb('#E8E8EA')
GRASS = srgb('#557060'); GRASS2 = srgb('#5F7866'); HEDGE = srgb('#44604A'); WOOD = srgb('#8A705C'); TRUNK = srgb('#6A5A4E')
METAL = srgb('#3A4052'); TANK = srgb('#23262F'); SOLAR = srgb('#1B2747'); COURT = srgb('#33539B'); COURTB = srgb('#64798C')
BASE = srgb('#20294A'); TABLE = srgb('#3A4468')

PLAIN, LEAF, GRASSY, ASPHALT, PAVED, METALLIC, PLAYING, WOODEN, PAINTED, DARK_GLASS, HEDGED, CONCRETE, MARKING = range(13)
SURFACE = {GRASS: GRASSY, GRASS2: GRASSY, ROAD: ASPHALT, PAVE: PAVED, PAVE2: PAVED, METAL: METALLIC, SOLAR: DARK_GLASS, COURT: PLAYING, COURTB: PLAYING, WOOD: WOODEN,
           HEDGE: HEDGED, KERB: CONCRETE, STONE: CONCRETE, TANK: CONCRETE, LINE: MARKING}

def surface(face):
    if face['e'] in ('leaf', 'frond'): return LEAF
    if isinstance(face['e'], int): return face['e']
    return SURFACE.get(face['c'], PLAIN)

LAMPS = []; COURT_LIGHTS = []; SPOTS = []

def window(k, a, b, c, d, lit, tone, seed):
    k.poly([a, b, c, d], WHITE, 1, k.windows, (lit, tone, seed))

def flat_state(k, p):
    r = k.rng
    lit = r.random() < p
    tone = r.choice([0.1, 0.25, 0.35, 0.5, 0.6]) if r.random() < .93 else 1.0
    return (r.uniform(.55, 1) if lit else 0, tone)

def tower(k, cx, cy, floors, w=23, d=15, deg=0, tint=PLASTER, letter=None, p=.46):
    k.at(cx, cy, 0, deg)
    fh = 3.1; hx, hy = w / 2, d / 2; z0 = 4.2; rec = .4
    k.box(-hx + 1.2, -hy + 1.6, 0, hx - 1.2, hy - 1.2, z0, SLATE, 4, skip='bt')
    for x in [-hx + .5, -hx * .62, -hx * .3, hx * .3, hx * .62, hx - .5]:
        k.box(x - .3, -hy + .1, 0, x + .3, -hy + .7, z0, WHITE, 5, skip='bt')
    k.box(-3.4, -hy - 2.6, 3.3, 3.4, -hy + .4, 3.65, WHITE, 6, skip='')
    for x in (-3.1, 3.1): k.box(x - .12, -hy - 2.4, 0, x + .12, -hy - 2.15, 3.3, METAL, 4)
    window(k, (-2.6, -hy + 1.55, .1), (2.6, -hy + 1.55, .1), (2.6, -hy + 1.55, 3.2), (-2.6, -hy + 1.55, 3.2), .95, .3, .5)
    LAMPS.append((*k.tf((0, -hy - 1, 3.1)), 60, .8))
    bays = [(-hx, -hx + 3.6, 'balc'), (-hx + 3.6, -hx + 6.6, 'win'), (-hx + 6.6, -hx + 9.2, 'win'),
            (hx - 9.2, hx - 6.6, 'win'), (hx - 6.6, hx - 3.6, 'win'), (hx - 3.6, hx, 'balc')]
    core0, core1 = -hx + 9.2, hx - 9.2
    for f in range(floors):
        z = z0 + f * fh; zt = z + fh
        k.box(-hx - .18, -hy - .18, z, hx + .18, hy + .18, z + .32, WHITE, 5, skip='')
        k.box(-hx + rec, -hy + rec, z + .32, hx - rec, hy - rec, zt, tint, 4, skip='bt')
        for sgn, nm in ((-1, 'f'), (1, 'r')):
            Y = lambda v: sgn * v
            yo, yi = hy, hy - rec
            left = flat_state(k, p); right = flat_state(k, p)
            for bi, (x0, x1, kind) in enumerate(bays):
                st = left if bi < 3 else right
                if k.rng.random() < .3: st = (0, 0)
                pw = .5
                def slab(xa, xb, za, zb, col=tint):
                    y0, y1 = sorted((Y(yo), Y(yi)))
                    k.box(xa, y0, za, xb, y1, zb, col, 5, skip='b' + ('n' if sgn < 0 else 's'))
                slab(x0, x0 + pw, z + .32, zt); slab(x1 - pw, x1, z + .32, zt)
                if kind == 'win':
                    slab(x0 + pw, x1 - pw, z + .32, z + 1.05)
                    a, b, za, zb = x0 + pw, x1 - pw, z + 1.05, zt
                else:
                    a, b, za, zb = x0 + pw, x1 - pw, z + .32, zt
                yy = Y(yi + .06)
                pts = [(a, yy, za), (b, yy, za), (b, yy, zb), (a, yy, zb)]
                if sgn > 0: pts = [pts[1], pts[0], pts[3], pts[2]]
                window(k, *pts, st[0] * k.rng.uniform(.75, 1), st[1], k.rng.random())
                mx = (a + b) / 2
                ys = sorted((Y(yi), Y(yi + .14)))
                k.box(mx - .04, ys[0], za, mx + .04, ys[1], zb, METAL, 2, skip='bt')
                if kind == 'balc':
                    ye = yo + 1.35
                    y0, y1 = sorted((Y(yo - .1), Y(ye)))
                    k.box(x0 + .05, y0, z, x1 - .05, y1, z + .24, WHITE, 6, skip='')
                    gy = Y(ye - .06)
                    k.poly([(x0 + .1, gy, z + .24), (x1 - .1, gy, z + .24), (x1 - .1, gy, z + 1.25), (x0 + .1, gy, z + 1.25)], SLATE, 1, k.glass)
                    for gx in (x0 + .1, x1 - .1):
                        k.poly([(gx, Y(yo), z + .24), (gx, gy, z + .24), (gx, gy, z + 1.25), (gx, Y(yo), z + 1.25)], SLATE, 1, k.glass)
                    r0, r1 = sorted((gy - .04, gy + .04))
                    k.box(x0 + .08, r0, z + 1.23, x1 - .08, r1, z + 1.3, METAL, 2)
            if sgn < 0:
                k.box(core0 + .1, -hy - .5, z, core0 + .55, -hy + rec, zt, SLATE, 5, skip='btn')
                k.box(core1 - .55, -hy - .5, z, core1 - .1, -hy + rec, zt, SLATE, 5, skip='btn')
                yy = -hy + .1
                window(k, (core0 + .55, yy, z + .32), (core1 - .55, yy, z + .32), (core1 - .55, yy, zt), (core0 + .55, yy, zt), .52 if f % 2 else .44, .75, .5)
        for sgn in (-1, 1):
            xo, xi = hx, hx - rec
            st = flat_state(k, p); n = 4; bw = d / n
            for i in range(n):
                y0, y1 = -hy + i * bw, -hy + (i + 1) * bw
                xs = sorted((sgn * xo, sgn * xi)); sk = 'b' + ('e' if sgn < 0 else 'w')
                k.box(xs[0], y0, z + .32, xs[1], y0 + .7, zt, tint, 5, skip=sk)
                k.box(xs[0], y1 - .7, z + .32, xs[1], y1, zt, tint, 5, skip=sk)
                k.box(xs[0], y0 + .7, z + .32, xs[1], y1 - .7, z + 1.1, SLATE if i in (1, 2) else tint, 5, skip=sk)
                X = sgn * (xi + .06)
                pts = [(X, y0 + .7, z + 1.1), (X, y1 - .7, z + 1.1), (X, y1 - .7, zt), (X, y0 + .7, zt)]
                if sgn < 0: pts = [pts[1], pts[0], pts[3], pts[2]]
                if i == 2: st = flat_state(k, p)
                window(k, *pts, st[0] * k.rng.uniform(.6, 1), st[1], k.rng.random())
    zt = z0 + floors * fh
    k.box(-hx - .18, -hy - .18, zt, hx + .18, hy + .18, zt + .35, WHITE, 5, skip='', top=STONE)
    for a in ((-hx - .18, -hy - .18, hx + .18, -hy + .1), (-hx - .18, hy - .1, hx + .18, hy + .18), (-hx - .18, -hy + .1, -hx + .1, hy - .1), (hx - .1, -hy + .1, hx + .18, hy - .1)):
        k.box(a[0], a[1], zt + .35, a[2], a[3], zt + 1.5, WHITE, 5)
    k.box(-3.6, -hy + .2, zt + .35, 3.6, 3.2, zt + 5.2, SLATE, 5, top=STONE)
    k.box(-3.9, -hy - .1, zt + 5.2, 3.9, 3.5, zt + 5.55, WHITE, 5, skip='')
    for tx, ty in ((-8.3, 3), (-5.8, 3.6), (7, 3.4)):
        k.prism(tx, ty, zt + .35, zt + 1, 1.15, 14, STONE); k.prism(tx, ty, zt + 1, zt + 2.7, 1.05, 14, TANK); k.prism(tx, ty, zt + 2.7, zt + 3.05, 1.05, 14, TANK, r1=.4)
    for i in range(4):
        for j in range(2):
            x = 5 + i * 1.6; y = -5 + j * 3
            k.poly([(x, y, zt + .6), (x + 1.45, y, zt + .6), (x + 1.45, y + 1.9, zt + 1.5), (x, y + 1.9, zt + 1.5)], SOLAR, 5)
    anchor = k.tf((0, -hy, zt + 6))
    if letter: SPOTS.append(('letter', letter, *k.tf((0, -hy - .02 + .2, zt + 1.3)), deg, 3.1))
    k.at()
    return anchor

def villa(k, cx, cy, deg=0, seed=0):
    k.at(cx, cy, 0, deg); r = k.rng
    k.flat(-6.2, -5.6, 6.2, 5.6, .05, GRASS2)
    k.flat(-5.6, -5.6, -1.4, -1, .08, PAVE)
    def win(x0, x1, y, z0, z1, lit=.9, tone=.3): window(k, (x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1), lit, tone, r.random())
    k.box(-1, -3.2, .05, 5, 4.6, 3.3, WHITE, 7, skip='b'); k.box(-5.4, -.8, .05, -1, 4.6, 3.3, PLASTER, 7, skip='b')
    k.box(-5.7, -4.6, 3.3, 5.3, 4.9, 3.62, WHITE, 7, skip='')
    for x in (-5.4, -1.3): k.box(x, -4.4, .05, x + .28, -4.1, 3.3, SLATE, 5)
    k.box(-2.6, -2.4, 3.62, 4.6, 4.4, 6.6, PLASTER, 7, skip='b'); k.box(-2.6, -2.62, 3.62, -.6, -2.4, 6.6, WOOD, 7, skip='bn')
    k.box(-3.1, -3.5, 6.6, 5.1, 4.8, 6.95, WHITE, 7, skip='', top=STONE)
    l = r.random() < .75
    win(-.2, 2.9, -3.23, .5, 2.9, .95 if l else 0, .3); win(3.4, 4.6, -3.23, .1, 2.6, .5, .5); win(.2, 3.9, -2.43, 4.2, 6.3, r.choice([.9, .7, 0]), .2)
    win(-4.6, -2.2, -.83, .3, 2.6, .4, .5)
    for s, z0, z1 in ((-1, 4.4, 6), (1, 4.4, 6)):
        X = 4.63 if s > 0 else -2.63
        pts = [(X, -.6, z0), (X, 2.6, z0), (X, 2.6, z1), (X, -.6, z1)]
        if s < 0: pts = [pts[1], pts[0], pts[3], pts[2]]
        window(k, *pts, r.choice([.8, .5, 0]), .3, r.random())
    k.poly([(-5.4, -4.4, 3.62), (-2.7, -4.4, 3.62), (-2.7, -4.4, 4.6), (-5.4, -4.4, 4.6)], SLATE, 1, k.glass)
    k.poly([(-5.4, -4.4, 3.62), (-5.4, 4.6, 3.62), (-5.4, 4.6, 4.6), (-5.4, -4.4, 4.6)], SLATE, 1, k.glass)
    for a in ((-6.2, -5.6, -6.0, 5.6), (6.0, -5.6, 6.2, 5.6), (-6, 5.4, 6, 5.6), (-1.2, -5.6, 6, -5.4)):
        k.box(*a[:2], .05, *a[2:], 1.0, HEDGE, 5)
    LAMPS.append((*k.tf((-3.4, -2.6, 3.1)), 28, .6)); LAMPS.append((*k.tf((1.3, -3.9, 3.1)), 14, .5))
    k.at()

def leafball(k, cx, cy, cz, rx, rz, n, size, color):
    r = k.rng
    for _ in range(n):
        u = r.uniform(-1, 1); t = r.uniform(0, 2 * math.pi); q = math.sqrt(1 - u * u); R = r.uniform(.72, 1.02)
        nx, ny, nz = q * math.cos(t), q * math.sin(t), u
        if nz < -.55: continue
        px, py, pz = cx + nx * rx * R, cy + ny * rx * R, cz + nz * rz * R
        nx += r.uniform(-.5, .5); ny += r.uniform(-.5, .5); nz += r.uniform(-.3, .6)
        L = math.sqrt(nx * nx + ny * ny + nz * nz) or 1; nx, ny, nz = nx / L, ny / L, nz / L
        ax, ay, az = (0, 0, 1) if abs(nz) < .9 else (1, 0, 0)
        ux, uy, uz = ay * nz - az * ny, az * nx - ax * nz, ax * ny - ay * nx
        L = math.sqrt(ux * ux + uy * uy + uz * uz); ux, uy, uz = ux / L, uy / L, uz / L
        vx, vy, vz = ny * uz - nz * uy, nz * ux - nx * uz, nx * uy - ny * ux
        a = r.uniform(0, math.pi); ca, sa = math.cos(a) * size * r.uniform(.7, 1.2), math.sin(a) * size * r.uniform(.7, 1.2)
        U = (ux * ca + vx * sa, uy * ca + vy * sa, uz * ca + vz * sa); V = (-ux * sa + vx * ca, -uy * sa + vy * ca, -uz * sa + vz * ca)
        pt = lambda s, t2: (px + U[0] * s + V[0] * t2, py + U[1] * s + V[1] * t2, pz + U[2] * s + V[2] * t2)
        k.poly([pt(-.6, 0), pt(0, -.42), pt(.6, 0), pt(0, .42)], k.jitter(color, .16), .1, extra='leaf')

def tree(k, x, y, s=1.0, color=None):
    r = k.rng; s *= r.uniform(.85, 1.15); h = 2.1 * s
    c = color or r.choice([srgb('#55704F'), srgb('#607A52'), srgb('#4A6650')])
    k.prism(x, y, 0, h + .8 * s, .17 * s, 6, TRUNK, 4, r1=.1 * s, cap=False)
    leafball(k, x, y, h + 1.75 * s, 1.75 * s, 1.75 * s, int(560 * s), .36, c)
    leafball(k, x + r.uniform(-.7, .7) * s, y + r.uniform(-.7, .7) * s, h + 2.7 * s, 1.15 * s, 1.1 * s, int(290 * s), .33, c)

def palm(k, x, y, h=7):
    r = k.rng; c = srgb('#59735A')
    k.prism(x, y, 0, h * .5, .24, 7, STONE, 4, r1=.17, cap=False); k.prism(x, y, h * .5, h, .17, 7, STONE, 4, r1=.13, cap=False)
    for i in range(13):
        a = 2 * math.pi * i / 13 + r.uniform(-.15, .15); L = r.uniform(2.4, 3.1); up = r.uniform(.5, 1.25)
        prof = [(0, 0), (.3 * L, .5 * up), (.62 * L, .42 * up), (.85 * L, -.15), (L, -.95)]; wid = [.14, .5, .5, .36, .06]
        ca, sa = math.cos(a), math.sin(a); col = k.jitter(c, .2)
        for j in range(4):
            for side in (-1, 1):
                q = lambda t, w, dz: (x + ca * t[0] - sa * w, y + sa * t[0] + ca * w, h + t[1] + dz)
                P = [q(prof[j], 0, .1), q(prof[j + 1], 0, .1), q(prof[j + 1], side * wid[j + 1], -.12), q(prof[j], side * wid[j], -.12)]
                k.poly(P if side > 0 else P[::-1], col, 2, extra='frond')

def car(k, x, y, deg, color, kind='car'):
    k.at(x, y, 0, deg)
    if kind == 'van':
        body = [(-2.1, .32), (-2.1, 1.0), (-1.95, 1.15), (1.95, 1.15), (2.05, 1.0), (2.05, .32)]
        top = [(-1.75, 1.15), (-1.05, 1.95), (1.9, 1.95), (1.95, 1.15)]
    else:
        body = [(-2.15, .3), (-2.2, .62), (-2.05, .82), (-1.0, .95), (1.55, .98), (2.1, .9), (2.15, .6), (2.1, .3)]
        top = [(-1.05, .95), (-.35, 1.46), (1.0, 1.48), (1.75, .97)]
    W = .88
    def extr(pr, w, w2, col, dens=5, kind=PAINTED):
        n = len(pr); zlo = pr[0][1]; zhi = max(p[1] for p in pr)
        ww = lambda z: w + (w2 - w) * (z - zlo) / (zhi - zlo + 1e-6)
        L = [(p[0], -ww(p[1]), p[1]) for p in pr]; R = [(p[0], ww(p[1]), p[1]) for p in pr]
        k.poly(L[::-1], col, dens, extra=kind); k.poly(R, col, dens, extra=kind)
        for i in range(n):
            j = (i + 1) % n
            k.poly([L[i], L[j], R[j], R[i]], col, dens, extra=kind)
    extr(body, W, W, color)
    gl = srgb('#0A0D18'); extr(top, W - .04, W - .2, gl, kind=DARK_GLASS)
    a = top[1]; b = top[2]
    k.poly([(a[0] + .05, -W + .17, a[1] + .02), (b[0] - .03, -W + .17, b[1] + .02), (b[0] - .03, W - .17, b[1] + .02), (a[0] + .05, W - .17, a[1] + .02)], color, extra=PAINTED)
    for wx in (-1.35, 1.35):
        for s in (-1, 1):
            n = 12; P = [(wx + .33 * math.cos(2 * math.pi * i / n), s * (W + .02), .33 + .33 * math.sin(2 * math.pi * i / n)) for i in range(n)]
            k.poly(P if s < 0 else P[::-1], srgb('#15171F'), 5)
    k.at()

def lamp(k, x, y, deg=0, h=5.6, group='base', power=260):
    k.at(x, y, 0, deg)
    k.prism(0, 0, 0, .3, .2, 8, METAL, 3); k.prism(0, 0, .3, h, .09, 6, METAL, 3, r1=.06, cap=False)
    k.box(-.05, -1.5, h - .02, .05, .1, h + .09, METAL, 3, skip=''); k.box(-.18, -1.75, h - .02, .18, -.85, h + .1, METAL, 4, skip='b')
    k.poly([(-.15, -.9, h - .04), (.15, -.9, h - .04), (.15, -1.7, h - .04), (-.15, -1.7, h - .04)], WHITE, 1, k.glow, (group, 1.0))
    P = k.tf((0, -1.3, h - .15)); k.at()
    if group == 'base': LAMPS.append((*P, power, .5))
    return P

def bollard(k, x, y):
    k.prism(x, y, 0, .8, .09, 6, METAL, 3); k.prism(x, y, .66, .76, .1, 6, WHITE, 3, cap=False)
    LAMPS.append((x, y, .95, 3.2, .1))

def gate(k):
    X0, X1 = -11, 13
    for x in (X0, X1 - 1.5): k.box(x, -44.2, 0, x + 1.5, -38.6, 6, SLATE, 7, skip='b')
    k.box(X0 - .8, -45, 5.3, X1 + .8, -37.8, 6.2, WHITE, 7, skip='')
    k.box(X0 + 1.5, -44.4, 4.9, X1 - 1.5, -38.4, 5.3, WOOD, 6, skip='t')
    k.box(-1, -43.6, 0, 3, -39.2, .22, KERB, 7)
    k.box(-.7, -43.2, .22, 2.7, -39.6, 1.1, WHITE, 8); k.box(-.7, -43.2, 2.85, 2.7, -39.6, 3.15, WHITE, 8, skip='')
    for x in (-.7, 2.58):
        for y in (-43.2, -39.72): k.box(x, y, 1.1, x + .12, y + .12, 2.85, METAL, 4)
    window(k, (-.58, -43.12, 1.1), (2.58, -43.12, 1.1), (2.58, -43.12, 2.85), (-.58, -43.12, 2.85), .9, .3, .5)
    window(k, (2.62, -43.0, 1.1), (2.62, -39.8, 1.1), (2.62, -39.8, 2.85), (2.62, -43.0, 2.85), .9, .3, .5)
    window(k, (-.62, -39.8, 1.1), (-.62, -43.0, 1.1), (-.62, -43.0, 2.85), (-.62, -39.8, 2.85), .9, .3, .5)
    window(k, (2.58, -39.68, 1.1), (-.58, -39.68, 1.1), (-.58, -39.68, 2.85), (2.58, -39.68, 2.85), .8, .3, .5)
    for x in (-7.5, -4, 6, 9.5):
        k.poly([(x - .5, -40.6, 4.88), (x + .5, -40.6, 4.88), (x + .5, -42.4, 4.88), (x - .5, -42.4, 4.88)], WHITE, 1, k.glow, ('base', 1.0))
        LAMPS.append((x, -41.5, 4.7, 95, .7))
    for x in (-1.25, 3.25): k.box(x - .22, -43.9, 0, x + .22, -43.4, 1.15, METAL, 5)
    SPOTS.append(('sign', 'SITARA GREENS', 1, -45.02, 5.42, 0, .78))
    SPOTS.append(('sign', 'GATE 1', -14.2, -42.33, 1.25, 0, .55))

def build():
    k = Kit(11)
    k.box(-62, -58, -2.4, 62, 48, 0, BASE, 5, skip='tb')
    k.flat(-62, -58, 62, 48, 0, PAVE2, 9)
    k.box(-62.7, -58.7, -3.0, 62.7, 48.7, -2.4, DEEP, 4, skip='b')
    k.poly([(-260, -260, -3), (260, -260, -3), (260, 260, -3), (-260, 260, -3)], TABLE, 1.15, extra='table')

    k.flat(-62, -57.5, 62, -47.6, .06, ROAD, 9)
    for i in range(20): k.flat(-60 + i * 6.2, -52.65, -57 + i * 6.2, -52.45, .1, LINE, 4)
    for x0, x1 in ((-62, -10), (12, 62)): k.box(x0, -47.6, 0, x1, -47.3, .18, KERB, 5)
    for x0, x1 in ((-10, -1.6), (3.6, 12)): k.flat(x0, -47.6, x1, -36, .09, ROAD, 10)
    for i in range(6): k.flat(-9.4 + i * 1.3, -46.9, -8.7 + i * 1.3, -44.9, .13, LINE, 5)
    for i in range(6): k.flat(4.3 + i * 1.3, -46.9, 5.0 + i * 1.3, -44.9, .13, LINE, 5)

    k.poly([(-10, -36, .09), (-1.6, -36, .09), (-1.6, -29, .09), (-5, -29, .09)], ROAD, 10); k.poly([(3.6, -36, .09), (12, -36, .09), (7, -29, .09), (3.6, -29, .09)], ROAD, 10)
    k.box(-1.6, -36, 0, 3.6, -29, .16, KERB, 7, top=GRASS)
    k.flat(-5, -29, 7, 1.5, .09, ROAD, 10)
    for i in range(7): k.flat(.9, -27 + i * 4, 1.1, -25 + i * 4, .13, LINE, 5)
    k.disc(1, 9, 11, .13, ROAD, 44, 9); k.disc(1, 9, 5.6, .2, KERB, 40, 8); k.prism(1, 9, 0, .2, 5.6, 40, KERB, 5, cap=False); k.disc(1, 9, 5.2, .24, GRASS, 40, 8)
    k.flat(-54, 5.2, -7, 12.4, .06, ROAD, 9); k.flat(9, 5.2, 55, 12.4, .06, ROAD, 9)
    k.flat(17, -37, 22.4, 5.4, .1, ROAD, 9)
    k.prism(1, 9, .24, .9, 2.5, 28, WHITE, 8); k.disc(1, 9, 2.2, .92, SLATE, 28, 6); k.prism(1, 9, .9, 2.3, .35, 12, WHITE, 6); k.prism(1, 9, 2.3, 2.5, .3, 16, WHITE, 6, r1=1.0)
    LAMPS.append((1, 6.9, 1.2, 14, .3)); LAMPS.append((1, 11.1, 1.2, 14, .3))

    lawns = [(-20.5, -40, -11.5, -13.5), (-60, -40, -47, -8), (8.5, -28, 16, 3), (42.5, -39, 60, 3), (-60, 14, -50, 46), (49, 14, 60, 46), (-20.5, -12.2, -7, 3.4), (-36, 38.5, 48, 46)]
    for a in lawns: k.box(a[0], a[1], 0, a[2], a[3], .14, KERB, 6, top=GRASS)
    for a in ((13.5, -40, 16, -30), ): k.box(a[0], a[1], 0, a[2], a[3], .14, KERB, 6, top=GRASS)

    for (x0, y0, x1, y1) in ((-60, -42, -11, -41.6), (13, -42, 60, -41.6), (-60, 46, 60, 46.4), (-60.4, -42, -60, 46.4), (60, -42, 60.4, 46.4)):
        k.box(x0, y0, 0, x1, y1, 2.1, PLASTER, 6)
        k.box(x0 - .08, y0 - .08, 2.1, x1 + .08, y1 + .08, 2.25, WHITE, 5, skip='')
    for x in list(range(-60, -12, 6)) + list(range(18, 61, 6)):
        k.box(x - .3, -42.15, 0, x + .3, -41.45, 2.55, SLATE, 6)
    for x in list(range(-57, -14, 6)) + list(range(21, 58, 6)):
        LAMPS.append((x, -43.1, .5, 5, .15))
        leaf = srgb('#4F6B50')
        for j in range(5): leafball(k, x - 2 + j, -42.9, .5, .55, .55, 16, .45, leaf)

    gate(k)
    anchors = {}
    a = tower(k, -26, 26, 11, deg=4, letter='A'); anchors['towerA'] = a
    a = tower(k, 3, 30.5, 14, deg=0, letter='B', tint=srgb('#D3D4DA')); anchors['towerB'] = a
    a = tower(k, 33, 26, 9, deg=-4, letter='C'); anchors['towerC'] = a

    for y in (-31.2, -19.2, -7.2): villa(k, 31.5, y, deg=-90)
    for x, y in ((25, -37.6), (40, -38), (24.2, .8), (38.5, .8)): tree(k, x, y, .8)

    k.box(-46, -38, 0, -21.5, -14.5, .12, KERB, 6, top=COURTB)
    for i, cx in enumerate((-39.8, -27.7)):
        x0, x1, y0, y1 = cx - 4.6, cx + 4.6, -35.6, -16.9
        k.flat(x0, y0, x1, y1, .17, COURT, 10)
        ly = lambda a, b, c, d: k.flat(a, b, c, d, .21, LINE, 6)
        X0, X1, Y0, Y1 = cx - 3.6, cx + 3.6, -34, -18.5; t = .11
        for x in (X0, X0 + .55, X1 - .55, X1): ly(x - t / 2, Y0, x + t / 2, Y1)
        for y in (Y0, Y0 + .9, -28.4, -24.1, Y1 - .9, Y1): ly(X0, y - t / 2, X1, y + t / 2)
        ly(cx - t / 2, Y0, cx + t / 2, -28.4); ly(cx - t / 2, -24.1, cx + t / 2, Y1)
        for x in (X0 - .3, X1 + .3): k.prism(x, -26.25, .12, 1.75, .06, 6, METAL, 4)
        k.box(X0 - .3, -26.28, 1.6, X1 + .3, -26.22, 1.72, WHITE, 4, skip='')
        k.poly([(X0 - .3, -26.25, .9), (X1 + .3, -26.25, .9), (X1 + .3, -26.25, 1.6), (X0 - .3, -26.25, 1.6)], WHITE, 1, k.glass)
    for x in (-45.6, -33.75, -21.9):
        for y in (-37.4, -15.1):
            k.prism(x, y, .1, 8, .12, 7, METAL, 3, r1=.08, cap=False)
            s = 1 if y < -26 else -1
            k.box(x - .9, y - .1, 7.9, x + .9, y + .1, 8.5, METAL, 4, skip='')
            for dx in (-.45, .45):
                yy = y + s * .12
                P = [(x + dx - .38, yy, 7.95), (x + dx + .38, yy, 7.95), (x + dx + .38, yy, 8.45), (x + dx - .38, yy, 8.45)]
                k.poly(P[::-1] if s > 0 else P, WHITE, 1, k.glow, ('court' if x > -40 and (x > -30 or dx > 0) else 'off', 1.0))
            if x > -40: COURT_LIGHTS.append((x, y + s * .5, 8.1, 150, (-27.7, -26.25)))
    for x in range(9): 
        for y in (-37.8, -14.7): k.prism(-45.7 + x * 2.99, y, .1, 1.3, .05, 5, METAL, 3)
    for y in (-37.8, -14.7): k.box(-45.8, y - .04, 1.24, -21.7, y + .04, 1.32, METAL, 3, skip='')
    for bx in (-19.4,): 
        for by in (-31, -22): k.box(bx - .3, by, .14, bx + .3, by + 2, .6, WOOD, 6)

    k.box(-50, -9.5, 0, -28, 3, .3, KERB, 7, top=PAVE)
    k.box(-48.5, -5.5, .3, -30, 1.8, 4.4, PLASTER, 6, skip='bt')
    k.box(-51, -9.6, 4.4, -27.4, 3.2, 4.95, WHITE, 7, skip='', top=STONE)
    k.box(-46, -4.6, 4.95, -36, 1.2, 8, WHITE, 6, skip='b'); k.box(-46.6, -5.6, 8, -35.4, 1.8, 8.4, WHITE, 6, skip='', top=STONE)
    for i in range(5):
        x = -48.2 + i * 3.64
        window(k, (x, -5.53, .4), (x + 3.2, -5.53, .4), (x + 3.2, -5.53, 4.2), (x, -5.53, 4.2), .95, .3, k.rng.random())
    window(k, (-29.97, -5.2, .4), (-29.97, 1.4, .4), (-29.97, 1.4, 4.2), (-29.97, -5.2, 4.2), .9, .3, .4)
    window(k, (-45.4, -4.63, 5.5), (-36.6, -4.63, 5.5), (-36.6, -4.63, 7.7), (-45.4, -4.63, 7.7), .7, .5, .6)
    for i in range(7): k.box(-50.2 + i * 3.6, -9.1, .3, -49.9 + i * 3.6, -8.8, 4.4, SLATE, 5, skip='bt')
    for i in range(4): LAMPS.append((-47 + i * 5, -7.4, 4.1, 30, .5))

    k.box(-27, -12, 0, -21, 3, .3, KERB, 6, top=WOOD)
    k.at(0, 0)
    px0, py0, px1, py1 = -19, -9.5, -9, 1
    k.box(px0 - 1.4, py0 - 1.4, .1, px1 + 1.2, py1 + 1.2, .32, KERB, 7, top=PAVE)
    k.poly([(px0, py0, .34), (px1, py0, .34), (px1, py1, .34), (px0, py1, .34)], srgb('#6FB2D8'), 5, k.water)
    for i in range(4):
        y = -10.6 + i * 3.1
        k.box(-25.8, y, .3, -23.6, y + .75, .62, WHITE, 6); k.poly([(-26.7, y, 1.1), (-25.8, y, .62), (-25.8, y + .75, .62), (-26.7, y + .75, 1.1)], WHITE, 6)
    for y in (-9, -2.8):
        k.prism(-22.4, y, .3, 2.7, .05, 6, METAL, 3); k.prism(-22.4, y, 2.4, 3.1, 1.7, 8, WHITE, 6, r1=.05, cap=False)

    for x, y in ((-18, -36), (-13.6, -33), (-17.4, -27.5), (-13.4, -23.5), (-17.8, -18.5), (-13.2, -15.4)): tree(k, x, y, 1.0)
    for x, y in ((-57, -36), (-52, -31), (-56.5, -25), (-51, -20), (-56, -13), (-50.5, -12)): tree(k, x, y, 1.15)
    for x, y in ((56, -36), (48, -34), (52, -27), (46.5, -21), (56.5, -19), (50, -12), (56, -6), (46, -3.5), (51.5, 0)): tree(k, x, y, 1.1)
    for x, y in ((12.3, -25), (11.2, -9.5), (13.6, -3)): tree(k, x, y, .95)
    for x, y in ((-55, 18), (-57, 27), (-53, 35), (-56, 42), (-44, 41.5), (-32, 42.5), (-20, 42), (54, 18), (56, 27), (52, 35), (56, 42), (44, 41.5), (24, 42.5), (-12.5, 22), (18.5, 21)): tree(k, x, y, 1.1)
    for i in range(4):
        palm(k, -7.2, -27 + i * 7.6, 7.2); 
    for y in (-34.8, -31.2): palm(k, 1, y, 6.4)
    for x in (-46, 14.5, 46): tree(k, x, 15.4, .85)
    for x0, y0, x1, y1 in ((-37.5, 14.2, -29.5, 15.2), (-22.5, 14.4, -14.6, 15.4), (22, 15, 30, 16), (37, 14.6, 44, 15.6)): k.box(x0, y0, 0, x1, y1, .9, HEDGE, 6)
    k.flat(-19.6, -38, -18.6, -14, .19, PAVE, 6); k.flat(43.6, -37, 44.8, 2, .19, PAVE, 6); k.flat(53.4, -37, 54.6, 2, .19, PAVE, 6); k.flat(44.8, -16.6, 53.4, -15.4, .22, PAVE, 6)

    cols = [srgb(c) for c in ('#E8E9EC', '#2B3A66', '#9DA3AF', '#D5D8DF', '#C8CBD2', '#B9BDC8', '#E8E9EC', '#8E97AB')]
    for i, x in enumerate((-50, -46.8, -43.6, -13.2, 19.5, 26, 47.5, 50.7)):
        k.flat(x - 1.45, 12.4, x + 1.45, 17.4 if abs(x) > 20 else 16.6, .1, PAVE, 6)
        if i not in (1, 4): car(k, x, 14.6, 90, cols[i])
    for y, c in ((-34.5, 4), (-22.5, 1), (-10.5, 0)): car(k, 28.4, y + 0, 180, cols[c])
    car(k, -40, -49.6, 0, cols[2]); car(k, 38, -55.2, 180, cols[1])

    for y in (-26, -2): lamp(k, -6, y, 90)
    lamp(k, 8, -26, -90); lamp(k, 8, -1.5, -90)
    anchors['lamp'] = lamp(k, 8, -14, -90, group='lamp')
    for x in (-46, -33, -20, 22, 35, 48): lamp(k, x, 4.4, 180)
    for y in (-30, -14): lamp(k, 16.3, y, 90, power=170)
    for x in (-48, -24, 26, 50): lamp(k, x, -46.6, 0, h=6.4, power=300)
    for x, y in ((-20.2, -34), (-20.2, -25), (-20.2, -16), (43, -30), (43, -18), (43, -8), (55.4, -24), (55.4, -10)): bollard(k, x, y)
    anchors.update(gate=(-5.6, -43.4, 3), court=(-33.75, -26.25, 1), club=(-38, -5, 5))
    return k, anchors
