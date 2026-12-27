import numpy as np, sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import society
from kit import Kit, srgb
def pack(k):
    P, N, C, I, K = [], [], [], [], []
    for q in k.static:
        p = np.array(q['p'], float); b = len(P); n = np.zeros(3)
        for i in range(len(p)): n += np.cross(p[i] - p[0], p[(i + 1) % len(p)] - p[0])
        n /= np.linalg.norm(n) + 1e-9
        P += list(p); N += [n] * len(p); C += [q['c']] * len(p); K += [society.surface(q)] * len(p); I += [v for i in range(1, len(p) - 1) for v in (b, b + i, b + i + 1)]
    return dict(p=np.array(P, np.float32), n=np.array(N, np.float32), c=np.array(C, np.float32), i=np.array(I, np.uint32), k=np.array(K, np.uint8))
out = {}
def add(name, fn):
    k = Kit(3); fn(k)
    for a, v in pack(k).items(): out[f'{name}_{a}'] = v
def van(k):
    society.car(k, 0, 0, 0, srgb('#EDEEF1'), 'van'); B = srgb('#24408F')
    for s in (-1, 1):
        y = s * .895; P = [(-1.95, y, .72), (1.95, y, .72), (1.95, y, .92), (-1.95, y, .92)]
        k.poly(P if s < 0 else P[::-1], B)
        y = s * .82; P = [(-.1, y, 1.2), (1.85, y, 1.2), (1.8, y * .9, 1.85), (-.1, y * .9, 1.85)]
        k.poly(P if s < 0 else P[::-1], srgb('#EDEEF1'))
def suv(k): society.car(k, 0, 0, 0, srgb('#2E4FB3'))
def bike(k):
    D = srgb('#1C2030'); R = srgb('#D8DAE0')
    for wx in (-.62, .62): 
        k.box(wx - .3, -.05, .02, wx + .3, .05, .6, D)
    k.box(-.75, -.16, .45, .5, .16, .8, R); k.box(-.7, -.05, .7, -.6, .05, 1.1, D); k.box(-.72, -.35, 1.05, -.62, .35, 1.12, D)
    k.box(.35, -.32, .85, .95, .32, 1.45, srgb('#24408F')); k.prism(.05, 0, .8, 1.45, .2, 8, srgb('#3D4A6E'), r1=.17); k.prism(.02, 0, 1.48, 1.8, .15, 10, srgb('#E8E9EC'), r1=.1)
def boom(k):
    n = 8; L = 5.0
    for i in range(n): k.box(-.35 - (i + 1) * L / n, -.06, -.07, -.35 - i * L / n, .06, .07, srgb('#EDEEF1') if i % 2 else srgb('#B3262E'), skip='')
    k.box(-.35, -.08, -.1, .5, .08, .1, srgb('#2A3044'), skip='')
def leaf(k):
    M = srgb('#5A6480'); W = 3.7
    for z in (.15, 1.15, 2.35): k.box(0, -.05, z, W, .05, z + .09, M, skip='')
    for i in range(19): x = .02 + i * (W - .08) / 18; k.box(x, -.025, .1, x + .045, .025, 2.55, M, skip='')
def person(shirt, short):
    def f(k):
        S = srgb('#9A6E54')
        for s in (-1, 1): k.prism(s * .1, 0, .05, .78, .075, 7, S, r1=.09); k.prism(s * .1, 0, .5, .85, .1, 7, srgb(short), r1=.12)
        k.prism(0, 0, .82, 1.4, .17, 10, srgb(shirt), r1=.2); k.prism(0, 0, 1.4, 1.46, .2, 10, srgb(shirt), r1=.08)
        k.prism(0, 0, 1.46, 1.6, .06, 8, S, r1=.1); k.prism(0, 0, 1.58, 1.76, .115, 10, srgb('#20222C'), r1=.07)
        k.prism(-.25, 0, .95, 1.4, .04, 6, S, r1=.05)
    return f
def arm(k):
    k.box(-.035, -.035, 0, .035, .035, .5, srgb('#9A6E54'), skip=''); k.box(-.012, -.012, .5, .012, .012, .82, srgb('#D8DAE0'), skip='')
    k.prism(0, 0, .9, .901, .1, 10, srgb('#EDEEF1')); k.box(-.1, -.01, .8, .1, .01, 1.06, srgb('#EDEEF1'), skip='')
if __name__ == '__main__':
    add('van', van); add('suv', suv); add('bike', bike); add('boom', boom); add('leaf', leaf); add('playerA', person('#E9EBF2', '#24408F')); add('playerB', person('#3A63D8', '#1C2030')); add('arm', arm)
    os.makedirs('bk', exist_ok=True); np.savez('bk/movers.npz', **out); print({q: v.shape for q, v in out.items() if q.endswith('_p')})
