import numpy as np, json, os, sys
import sky
from PIL import Image
os.makedirs('raw', exist_ok=True)
swap = lambda p: np.stack([p[:, 0], p[:, 2], -p[:, 1]], 1).astype(np.float32)
man = {}
def put(name, key, arr):
    arr.tofile(f'raw/{name}.{key}.bin'); man.setdefault(name, {})[key] = [str(arr.dtype), list(arr.shape)]
g = np.load('bk/geo.npz')
root = lambda c: np.clip(np.sqrt(np.clip(c, 0, 1)) * 255, 0, 255).round().astype(np.uint8)
rgba = lambda c, kind: np.concatenate([root(c), (kind.reshape(-1, 1) * 16).astype(np.uint8)], 1)
far = np.abs(g['static_p'][:, 0]) > 200
for name, keep in (('static', ~far), ('table', far)):
    index = np.cumsum(keep) - 1; tri = g['static_i'].reshape(-1, 3); tri = tri[keep[tri[:, 0]]]
    put(name, 'p', swap(g['static_p'][keep])); put(name, 'i', index[tri].astype(np.uint32).ravel()); put(name, 'c', rgba(g['static_c'][keep], g['static_k'][keep])); put(name, 'uv', g['static_uv'][keep])
put('win', 'p', swap(g['win_p'])); put('win', 'i', g['win_i']); put('win', 'state', g['win_a'][:, :3].copy()); put('win', 'uv', g['win_a'][:, 3:].copy())
for n in ('glass', 'water'): put(n, 'p', swap(g[n + '_p'])); put(n, 'i', g[n + '_i']); put(n, 'uv', g[n + '_a'])
put('glow', 'p', swap(g['glow_p'])); put('glow', 'i', g['glow_i']); put('glow', 'uv', g['glow_a'])
m = np.load('bk/movers.npz')
for n in sorted({k.rsplit('_', 1)[0] for k in m.files}):
    put(n, 'p', swap(m[n + '_p'])); put(n, 'i', m[n + '_i']); put(n, 'n', swap(m[n + '_n'])); put(n, 'c', rgba(m[n + '_c'], m[n + '_k']))
json.dump(man, open('raw/man.json', 'w'))
info = {}
THROUGH = np.array([.62, .66, .26], np.float32)
corners = np.load('bk/corners.npy').astype(np.float32)[..., :1]
for x, y, w, h in g['rects']:
    if h >= 5:
        P = np.pad(corners[y:y + h, x:x + w], ((2, 2), (2, 2), (0, 0)), 'edge')
        corners[y:y + h, x:x + w] = np.mean([P[2 + i:2 + i + h, 2 + j:2 + j + w] for i in range(-2, 3) for j in range(-2, 3)], 0)
CORNER = .58 + .5 * np.clip(corners, 0, 1) ** .8
for p in ('base', 'court', 'lamp'):
    f = f'bk/{p}.npy'
    if not os.path.exists(f): continue
    A = np.load(f).astype(np.float32)[..., :3]; top = {'base': 2.6, 'court': 2.0, 'lamp': 3.0}[p]
    behind = np.load(f'bk/{p}-through.npy').astype(np.float32)[..., :3]
    for x, y, w, h in g['rects'][g['through']]: A[y:y + h, x:x + w] += behind[y:y + h, x:x + w] * THROUGH
    if p == 'base': A *= CORNER
    for x, y, w, h in g['rects']:
        if h < 5: continue
        T = A[y:y + h, x:x + w]; P = np.pad(T, ((2, 2), (2, 2), (0, 0)), 'edge'); acc = np.zeros_like(T); wt = np.zeros(T.shape[:2] + (1,), np.float32); base = T.mean(-1, keepdims=True)
        med = np.median(np.stack([P[2 + i:2 + i + h, 2 + j:2 + j + w] for i in (-1, 0, 1) for j in (-1, 0, 1)]), 0); mb = med.mean(-1, keepdims=True)
        for i in range(-2, 3):
            for j in range(-2, 3):
                S = P[2 + i:2 + i + h, 2 + j:2 + j + w]; d = S.mean(-1, keepdims=True) - mb
                k = np.exp(-(i * i + j * j) / 3.0) * np.exp(-(d / (.12 * mb + .02)) ** 2); acc += S * k; wt += k
        A[y:y + h, x:x + w] = np.where(wt > .05, acc / np.maximum(wt, .05), med)
    R = g['rects'][g['leaf']]; C = g['centre'][g['leaf']]
    mean = np.stack([A[y:y + h, x:x + w].reshape(-1, 3).mean(0) for x, y, w, h in R]); soft = np.empty_like(mean)
    order = np.argsort(C[:, 0]); xs = C[order, 0]
    for i in range(0, len(C), 200):
        mine = order[i:i + 200]; near = order[np.searchsorted(xs, xs[i] - 1.4):np.searchsorted(xs, xs[min(i + 199, len(xs) - 1)] + 1.4)]
        d = ((C[mine, None] - C[near][None]) ** 2).sum(-1); k = (np.exp(-d / .5) * (d < 2)).astype(np.float32); soft[mine] = (k @ mean[near]) / k.sum(1, keepdims=True)
    for (x, y, w, h), v, m0 in zip(R, soft, mean): A[max(0, y - 1):y + h + 1, max(0, x - 1):x + w + 1] = v * .8 + m0 * .2
    info[p] = top; v = np.sqrt(np.clip(A / top, 0, 1))
    Image.fromarray((v * 255).round().astype(np.uint8)).save(f'raw/{p}.png'); print(p, 'clipped', (A.max(-1) > top).mean())
a = json.load(open('bk/anchors.json')); sw = lambda t: [round(t[0], 2), round(t[2], 2), round(-t[1], 2)]
json.dump(dict(range=info, sky=sky.TOP, anchors={k: sw(v) for k, v in a['anchors'].items()}, lamps=[[*sw(l), l[3]] for l in a['lamps']], courtLights=[sw(c) for c in a['court']]), open('raw/scene.json', 'w'))
