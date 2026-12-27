import sys, os, json, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, bpy
from mathutils import Vector
import society, sky
MODE = sys.argv[1]; SIZE = int(sys.argv[2]); SPP = int(sys.argv[3]); OUT = sys.argv[4]
PASSES = sys.argv[5].split(',') if len(sys.argv) > 5 else ['base']
os.makedirs(OUT, exist_ok=True)
k, anchors = society.build()

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP
sc.cycles.max_bounces = 5; sc.cycles.diffuse_bounces = 4; sc.cycles.sample_clamp_indirect = 4; sc.cycles.use_adaptive_sampling = False

letters = []
for s in society.SPOTS:
    kind, txt, x, y, z, deg, size = s
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = txt; cu.size = size; cu.align_x = 'CENTER'; cu.resolution_u = 3; cu.space_character = 1.12
    cu.font = bpy.data.fonts.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sign.ttf'))
    ob = bpy.data.objects.new('t', cu); sc.collection.objects.link(ob); bpy.context.view_layer.update()
    me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    a = math.radians(deg)
    for p in me.polygons:
        pts = []
        for vi in p.vertices:
            v = me.vertices[vi].co; lx, lz = v.x, v.y
            pts.append((x + lx * math.cos(a) + .04 * math.sin(a), y + lx * math.sin(a) - .04 * math.cos(a), z + lz))
        k.glow.append(dict(p=pts, c=(1, 1, 1), d=1, e=('sign', 1.0 if kind == 'sign' else .8)))
    bpy.data.objects.remove(ob)

polys = k.static
for q in polys: q['d'] *= .74 if q['d'] < 8 else .84
rects = []
for q in polys:
    P = np.array(q['p']); o = P[0]; e1 = P[1] - P[0]
    n = np.zeros(3)
    for i in range(len(P)): n += np.cross(P[i] - o, P[(i + 1) % len(P)] - o)
    L = np.linalg.norm(e1); u = e1 / L if L > 1e-6 else np.array([1., 0, 0]); n = n / (np.linalg.norm(n) + 1e-12); v = np.cross(n, u)
    c = np.stack([(P - o) @ u, (P - o) @ v], 1); mn = c.min(0); wh = c.max(0) - mn
    w = int(np.clip(math.ceil(wh[0] * q['d'] * SIZE / 2048), 2, SIZE - 2)); h = int(np.clip(math.ceil(wh[1] * q['d'] * SIZE / 2048), 2, SIZE - 2))
    rects.append([w, h, (c - mn) / np.maximum(wh, 1e-6), False])
for r in rects:
    if r[1] > r[0]: r[0], r[1] = r[1], r[0]; r[2] = r[2][:, ::-1]; r[3] = True
order = sorted(range(len(rects)), key=lambda i: (-rects[i][1], -rects[i][0]))
x = y = sh = 0; pos = [None] * len(rects)
for i in order:
    w, h = rects[i][0] + 2, rects[i][1] + 2
    if x + w > SIZE: y += sh; x = 0; sh = 0
    pos[i] = (x + 1, y + 1); x += w; sh = max(sh, h)
print('polys', len(polys), 'atlas rows', y + sh, 'of', SIZE, flush=True)
assert y + sh <= SIZE

def mesh(name, ps, colors=False, uv=False):
    V, F, C, U = [], [], [], []
    for i, q in enumerate(ps):
        b = len(V); V += q['p']; F.append(list(range(b, b + len(q['p']))))
        if colors: C += [(*q['c'], 1)] * len(q['p'])
        if uv:
            r = rects[i]; X, Y = pos[i]
            U += [((X + t[0] * r[0]) / SIZE, (Y + t[1] * r[1]) / SIZE) for t in r[2]]
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.update()
    if colors:
        a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); a.data.foreach_set('color', np.array(C, dtype=np.float32).ravel())
    if uv:
        l = me.uv_layers.new(name='UV'); l.data.foreach_set('uv', np.array(U, dtype=np.float32).ravel())
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    return ob, V, F, U
st, SV, SF, SU = mesh('static', polys, True, True)
m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
o = nt.nodes.new('ShaderNodeOutputMaterial'); d = nt.nodes.new('ShaderNodeBsdfDiffuse'); a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'
nt.links.new(a.outputs[0], d.inputs[0]); nt.links.new(d.outputs[0], o.inputs[0]); st.data.materials.append(m)
LEAVES = [i for i, q in enumerate(polys) if q['e'] in ('leaf', 'frond')]
if MODE != 'view':
    bv, bf, bu = [], [], []
    for i in LEAVES:
        q = polys[i]; n_ = len(q['p']); s0 = len(bv); bv += q['p'][::-1]; bf.append(list(range(s0, s0 + n_)))
        r = rects[i]; X, Y = pos[i]; bu += [((X + t[0] * r[0]) / SIZE, (Y + t[1] * r[1]) / SIZE) for t in r[2]][::-1]
    bm = bpy.data.meshes.new('backs'); bm.from_pydata(bv, [], bf); bm.update()
    bl = bm.uv_layers.new(name='UV'); bl.data.foreach_set('uv', np.array(bu, dtype=np.float32).ravel())
    ba = bm.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); ba.data.foreach_set('color', np.array([(*polys[i]['c'], 1) for i in LEAVES for _ in polys[i]['p']], dtype=np.float32).ravel())
    backs = bpy.data.objects.new('backs', bm); sc.collection.objects.link(backs); bm.materials.append(m); backs.hide_render = True

def emis(name, col, s):
    mm = bpy.data.materials.new(name); mm.use_nodes = True; n = mm.node_tree; n.nodes.clear()
    oo = n.nodes.new('ShaderNodeOutputMaterial'); e = n.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = s
    n.links.new(e.outputs[0], oo.inputs[0]); return mm
WARM = (1.0, .62, .32); SKY = .56
KEEP = ('static', 'backs')
def set_pass(p):
    for ob in [o for o in sc.objects if o.name not in KEEP]: bpy.data.objects.remove(ob)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld'); bg = nt.nodes.new('ShaderNodeBackground'); nt.links.new(bg.outputs[0], out.inputs[0])
    if p == 'base':
        view = sky.evening(); photo = bpy.data.images.new('sky', sky.W, sky.H, float_buffer=True, is_data=True)
        photo.pixels.foreach_set(np.concatenate([view, np.ones_like(view[..., :1])], -1).ravel())
        env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = photo; nt.links.new(env.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = SKY
        s = bpy.data.lights.new('sun', 'SUN'); s.energy = 1.15; s.angle = .22; s.color = (.62, .72, 1.0)
        so = bpy.data.objects.new('sun', s); so.rotation_euler = Vector((.62, .55, -.62)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(so)
        r = bpy.data.lights.new('rim', 'SUN'); r.energy = .75; r.angle = .16; r.color = (1.0, .66, .55)
        ro = bpy.data.objects.new('rim', r); ro.rotation_euler = Vector((-.8, .1, -.3)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(ro)
        for i, (x, y, z, pw, rad) in enumerate(society.LAMPS):
            l = bpy.data.lights.new('l', 'POINT'); l.energy = pw * 6.5; l.shadow_soft_size = rad * .5; l.color = WARM
            lo = bpy.data.objects.new('l', l); lo.location = (x, y, z); sc.collection.objects.link(lo)
        ob, *_ = mesh('win', [q for q in k.windows if q['e'][0] > .05]); ob.data.materials.append(emis('w', WARM, 1.5))
        ob, *_ = mesh('wat', k.water); ob.data.materials.append(emis('wa', (.16, .5, .75), 1.0))
    else:
        bg.inputs[1].default_value = 0; bg.inputs[0].default_value = (0, 0, 0, 1)
        if p == 'court':
            for (x, y, z, pw, t) in society.COURT_LIGHTS:
                l = bpy.data.lights.new('l', 'SPOT'); l.energy = pw * 40; l.spot_size = 1.35; l.spot_blend = .9; l.shadow_soft_size = .3; l.color = (.93, .96, 1.0)
                lo = bpy.data.objects.new('l', l); lo.location = (x, y, z); tx = t[0] + (x - t[0]) * .3
                lo.rotation_euler = (Vector((tx, t[1], 0)) - Vector((x, y, z))).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(lo)
        if p == 'lamp':
            l = bpy.data.lights.new('l', 'POINT'); l.energy = 260 * 6.5; l.shadow_soft_size = .25; l.color = WARM
            lo = bpy.data.objects.new('l', l); lo.location = anchors['lamp']; sc.collection.objects.link(lo)

if MODE == 'view':
    set_pass(PASSES[0]); cam = bpy.data.cameras.new('c'); cam.lens = 60; cam.clip_end = 1000
    co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    eye = Vector([float(v) for v in sys.argv[6].split(',')]); tgt = Vector([float(v) for v in sys.argv[7].split(',')])
    co.location = eye; co.rotation_euler = (tgt - eye).to_track_quat('-Z', 'Y').to_euler()
    dark = bpy.data.materials.new('dk'); dark.use_nodes = True; pb = dark.node_tree.nodes['Principled BSDF']; pb.inputs['Base Color'].default_value = (.01, .016, .04, 1); pb.inputs['Roughness'].default_value = .08
    ob, *_ = mesh('windark', [q for q in k.windows if q['e'][0] <= .05]); ob.data.materials.append(dark)
    ob, *_ = mesh('bulbs', [q for q in k.glow if q['e'][0] in ('base', 'sign')]); ob.data.materials.append(emis('b', (1.0, .8, .56), 5))
    from kit import Kit; import movers
    kk = Kit(3)
    def place(fn, x, y, z, deg, sx=1.0):
        kk.at(0, 0, 0, 0); n0 = len(kk.static); tmp = Kit(3); fn(tmp); a = math.radians(deg)
        for q in tmp.static:
            kk.static.append(dict(p=[(x + (px * sx) * math.cos(a) - py * math.sin(a), y + (px * sx) * math.sin(a) + py * math.cos(a), z + pz) for px, py, pz in q['p']], c=q['c'], d=1, e=None))
    for xx, dg in ((-9.45, 0), (-1.05, 180), (3.05, 0), (11.45, 180)): place(movers.leaf, xx, -39.2, 0, dg + (0 if len(sys.argv) < 9 else 0), 1.12)
    place(movers.boom, -1.25, -43.65, 1.05, 0, 1.6); place(movers.boom, 3.25, -43.65, 1.05, 180, 1.55); place(movers.van, -5.6, -47.2, .1, -90, 1)
    rects_, pos_ = rects, pos
    ob, *_ = mesh('mv', kk.static, True); ob.data.materials.append(m)
    cam.lens = float(sys.argv[8]) if len(sys.argv) > 8 else 60
    sc.render.resolution_x = SIZE and 1440; sc.render.resolution_y = int(os.environ.get('H', 900)); sc.render.resolution_x = int(os.environ.get('W', 1440)); sc.cycles.use_denoising = True; sc.view_settings.view_transform = 'AgX'
    sc.render.filepath = OUT + '/' + os.environ.get('NAME', 'view') + '.png'; bpy.ops.render.render(write_still=True)
else:
    def flat(ps, ext):
        pos_, idx, at = [], [], []
        for q in ps:
            b = len(pos_); n_ = len(q['p']); pos_ += q['p']; idx += [v for i in range(1, n_ - 1) for v in (b, b + i, b + i + 1)]
            at += ext(q, n_)
        return dict(p=np.array(pos_, np.float32).reshape(-1, 3), i=np.array(idx, np.uint32), a=np.array(at, np.float32))
    grp = {'base': 0, 'court': 1, 'lamp': 2, 'sign': 3, 'off': 4}
    Q = [(0, 0), (1, 0), (1, 1), (0, 1)]
    d = {}
    S = flat(polys, lambda q, n_: [q['c']] * n_); K = flat(polys, lambda q, n_: [society.surface(q)] * n_); d.update(static_k=K['a'].astype(np.uint8), static_p=S['p'], static_i=S['i'], static_c=S['a'], static_uv=np.array(SU, np.float32))
    W = flat(k.windows, lambda q, n_: [(*q['e'], *Q[i]) for i in range(4)]); d.update(win_p=W['p'], win_i=W['i'], win_a=W['a'])
    for nme, L in (('glass', k.glass), ('water', k.water)):
        G = flat(L, lambda q, n_: [Q[i] for i in range(n_)]); d.update({nme + '_p': G['p'], nme + '_i': G['i'], nme + '_a': G['a']})
    G = flat(k.glow, lambda q, n_: [(grp[q['e'][0]], q['e'][1])] * n_); d.update(glow_p=G['p'], glow_i=G['i'], glow_a=G['a'])
    np.savez(OUT + '/geo.npz', leaf=np.array([q['e'] == 'leaf' for q in polys]), through=np.array([q['e'] in ('leaf', 'frond') for q in polys]), centre=np.array([np.mean(q['p'], 0) for q in polys]), rects=np.array([[*pos[i], rects[i][0], rects[i][1]] for i in range(len(rects))]), **d); json.dump(dict(anchors=anchors, lamps=society.LAMPS, court=[c[:3] for c in society.COURT_LIGHTS]), open(OUT + '/anchors.json', 'w'))
    print({q: v.shape for q, v in d.items()})
    n = nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active = n
    def bake(name, ob, spp):
        t = time.time(); sc.cycles.samples = spp; backs.hide_render = ob is not backs
        im = bpy.data.images.new('L' + name, SIZE, SIZE, float_buffer=True, alpha=True); im.generated_color = (0, 0, 0, 0); n.image = im
        bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
        b = sc.render.bake; b.use_pass_direct = True; b.use_pass_indirect = True; b.use_pass_color = False; b.margin = 1; b.margin_type = 'EXTEND'
        if name == 'corners': bpy.ops.object.bake(type='AO')
        else: bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'})
        A = np.empty(SIZE * SIZE * 4, dtype=np.float32); im.pixels.foreach_get(A); A = A.reshape(SIZE, SIZE, 4)
        np.save(f'{OUT}/{name}.npy', A.astype(np.float16)); print(name, 'max', A[..., :3].max(), 'pct', np.percentile(A[..., :3], [50, 90, 99, 99.8]), round(time.time() - t), 's', flush=True)
        bpy.data.images.remove(im)
    for p in PASSES:
        set_pass(p)
        if p == 'base':
            sc.world.light_settings.distance = 3.5; bake('corners', st, SPP // 2)
        bake(p, st, SPP); bake(p + '-through', backs, SPP // 2)
