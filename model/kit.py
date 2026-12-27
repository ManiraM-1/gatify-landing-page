import math, random
import numpy as np

def srgb(h):
    h = h.lstrip('#')
    return tuple((int(h[i:i+2], 16) / 255) ** 2.2 for i in (0, 2, 4))

class Kit:
    def __init__(self, seed=7):
        self.rng = random.Random(seed)
        self.static, self.windows, self.glass, self.water, self.glow = [], [], [], [], []
        self.frame = (0, 0, 0, 1, 0)

    def at(self, x=0, y=0, z=0, deg=0):
        a = math.radians(deg)
        self.frame = (x, y, z, math.cos(a), math.sin(a))

    def tf(self, p):
        x, y, z, c, s = self.frame
        return (x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c, z + p[2])

    def poly(self, pts, color, dens=5, layer=None, extra=None):
        pts = [self.tf(p) for p in pts]
        (self.static if layer is None else layer).append(dict(p=pts, c=color, d=dens, e=extra))

    def box(self, x0, y0, z0, x1, y1, z1, color, dens=5, skip='b', top=None):
        a, b, c, d = (x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0)
        e, f, g, h = (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)
        if 't' not in skip: self.poly([e, f, g, h], top or color, dens)
        if 'b' not in skip: self.poly([d, c, b, a], color, dens)
        if 's' not in skip: self.poly([a, b, f, e], color, dens)
        if 'n' not in skip: self.poly([c, d, h, g], color, dens)
        if 'e' not in skip: self.poly([b, c, g, f], color, dens)
        if 'w' not in skip: self.poly([d, a, e, h], color, dens)

    def prism(self, cx, cy, z0, z1, r, n, color, dens=5, r1=None, cap=True, phase=0):
        r1 = r if r1 is None else r1
        lo = [(cx + r * math.cos(phase + 2 * math.pi * i / n), cy + r * math.sin(phase + 2 * math.pi * i / n), z0) for i in range(n)]
        hi = [(cx + r1 * math.cos(phase + 2 * math.pi * i / n), cy + r1 * math.sin(phase + 2 * math.pi * i / n), z1) for i in range(n)]
        for i in range(n):
            j = (i + 1) % n
            self.poly([lo[i], lo[j], hi[j], hi[i]], color, dens)
        if cap: self.poly(hi, color, dens)

    def flat(self, x0, y0, x1, y1, z, color, dens=8):
        self.poly([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], color, dens)

    def disc(self, cx, cy, r, z, color, n=40, dens=8, r0=0):
        P = lambda q, i: (cx + q * math.cos(2 * math.pi * i / n), cy + q * math.sin(2 * math.pi * i / n), z)
        if r0 == 0:
            self.poly([P(r, i) for i in range(n)], color, dens)
        else:
            for i in range(n):
                self.poly([P(r0, i), P(r, i), P(r, i + 1), P(r0, i + 1)], color, dens)

    def jitter(self, color, k=0.12):
        f = 1 + self.rng.uniform(-k, k)
        return tuple(min(1, max(0, v * f)) for v in color)
