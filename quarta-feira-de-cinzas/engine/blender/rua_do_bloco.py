# QUARTA-FEIRA DE CINZAS — cenário "Rua do Bloco" (Centro do Rio, sábado de Carnaval, 44 °C)
# Mundo 3D de verdade com contorno de tinta (casco invertido) e luz cel-shading; só os personagens são cards 2D (regra do kit).
# Uso:
#   blender -b -P rua_do_bloco.py -- --tex ../../cenarios/tex --cards ../../cenarios/cards --out OUT --mode still  [--res 1920x1080] [--samples 16]
#   blender -b -P rua_do_bloco.py -- ... --mode teaser --frames 0-719
import bpy, bmesh, math, os, sys, random
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(k, d): return argv[argv.index(k) + 1] if k in argv else d
TEX = os.path.abspath(arg('--tex', 'tex')); CARDS = os.path.abspath(arg('--cards', 'cards')); OUT = os.path.abspath(arg('--out', 'out'))
MODE = arg('--mode', 'still'); RES = arg('--res', '1920x1080'); SAMPLES = int(arg('--samples', '16'))
os.makedirs(OUT, exist_ok=True)
rnd = random.Random(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.render.engine = 'BLENDER_EEVEE'
S.render.resolution_x, S.render.resolution_y = map(int, RES.split('x')); S.render.resolution_percentage = 100
S.render.fps = 30
S.view_settings.view_transform = 'Standard'; S.view_settings.look = 'None'
S.render.image_settings.file_format = 'JPEG'; S.render.image_settings.quality = 93
ee = S.eevee; ee.taa_render_samples = SAMPLES; ee.use_soft_shadows = True; ee.shadow_cube_size = '1024'; ee.shadow_cascade_size = '2048'
ee.use_gtao = True; ee.gtao_distance = 1.5; ee.use_bloom = True; ee.bloom_intensity = 0.03; ee.bloom_threshold = 0.95

def hexc(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (a,)

# ---------------- céu / mundo ----------------
W = bpy.data.worlds.new('W'); S.world = W; W.use_nodes = True; nt = W.node_tree; nt.nodes.clear()
o = nt.nodes.new('ShaderNodeOutputWorld'); tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = hexc('#d8f0ff')
ramp.color_ramp.elements[1].position = 0.55; ramp.color_ramp.elements[1].color = hexc('#3d9be0')
bgc = nt.nodes.new('ShaderNodeBackground'); bga = nt.nodes.new('ShaderNodeBackground'); bga.inputs[0].default_value = hexc('#b9d8ff'); bga.inputs[1].default_value = 0.35
lp = nt.nodes.new('ShaderNodeLightPath'); mx = nt.nodes.new('ShaderNodeMixShader')
nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], ramp.inputs[0]); nt.links.new(ramp.outputs[0], bgc.inputs[0])
nt.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); nt.links.new(bga.outputs[0], mx.inputs[1]); nt.links.new(bgc.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs[0])

# ---------------- materiais (cel-shading: luz -> 2 tons, sombra violeta) ----------------
MATS = {}
SHADOW = (0.60, 0.56, 0.78)
def cel(col, tex=None, rep=(1, 1), emit=0.0, key=None):
    k = key or (col, tex, rep, emit)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new('m_%d' % len(MATS)); m.use_nodes = True; n = m.node_tree; n.nodes.clear()
    out = n.nodes.new('ShaderNodeOutputMaterial'); dif = n.nodes.new('ShaderNodeBsdfDiffuse'); s2r = n.nodes.new('ShaderNodeShaderToRGB')
    bw = n.nodes.new('ShaderNodeRGBToBW'); rp = n.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.interpolation = 'LINEAR'
    rp.color_ramp.elements[0].position = 0.10; rp.color_ramp.elements[0].color = SHADOW + (1,)
    rp.color_ramp.elements[1].position = 0.22; rp.color_ramp.elements[1].color = (1, 1, 1, 1)
    mul = n.nodes.new('ShaderNodeMixRGB'); mul.blend_type = 'MULTIPLY'; mul.inputs[0].default_value = 1.0
    em = n.nodes.new('ShaderNodeEmission')
    n.links.new(dif.outputs[0], s2r.inputs[0]); n.links.new(s2r.outputs[0], bw.inputs[0]); n.links.new(bw.outputs[0], rp.inputs[0])
    if tex:
        t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, tex), check_existing=True)
        if rep != (1, 1):
            tcn = n.nodes.new('ShaderNodeTexCoord'); mp = n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (rep[0], rep[1], 1)
            n.links.new(tcn.outputs['UV'], mp.inputs[0]); n.links.new(mp.outputs[0], t.inputs[0])
        n.links.new(t.outputs[0], mul.inputs[1])
    else: mul.inputs[1].default_value = hexc(col)
    n.links.new(rp.outputs[0], mul.inputs[2]); n.links.new(mul.outputs[0], em.inputs[0]); em.inputs[1].default_value = 1.0 + emit
    n.links.new(em.outputs[0], out.inputs[0]); MATS[k] = m; return m
def glow(col, s=2.0):
    k = ('glow', col, s)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new('g'); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); out = n.nodes.new('ShaderNodeOutputMaterial'); em = n.nodes.new('ShaderNodeEmission')
    em.inputs[0].default_value = hexc(col); em.inputs[1].default_value = s; n.links.new(em.outputs[0], out.inputs[0]); MATS[k] = m; return m
INK = bpy.data.materials.new('ink'); INK.use_nodes = True; n = INK.node_tree; n.nodes.clear(); _o = n.nodes.new('ShaderNodeOutputMaterial'); _e = n.nodes.new('ShaderNodeEmission')
_e.inputs[0].default_value = hexc('#1c1410'); n.links.new(_e.outputs[0], _o.inputs[0]); INK.use_backface_culling = True

# ---------------- geometria ----------------
COL = bpy.data.collections.new('mundo'); S.collection.children.link(COL)
def obj_from_bm(name, bm, mat, loc=(0, 0, 0), rot=(0, 0, 0), ink=0.03, scale=(1, 1, 1)):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); COL.objects.link(ob)
    ob.location = loc; ob.rotation_euler = rot; ob.scale = scale
    for p in me.polygons: p.use_smooth = False
    ob.data.materials.append(mat)
    if ink:
        ob.data.materials.append(INK); md = ob.modifiers.new('ink', 'SOLIDIFY'); md.thickness = ink; md.offset = 1.0; md.use_flip_normals = True; md.use_rim = False; md.material_offset = 1
    return ob
def box(sx, sy, sz, loc, mat, rot=(0, 0, 0), ink=0.05):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0); bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(0, 0, 0), verts=bm.verts); uv_box(bm, sx, sy, sz); return obj_from_bm('box', bm, mat, loc, rot, ink)
def uv_box(bm, sx, sy, sz, t=None):
    uvl = bm.loops.layers.uv.new()
    for f in bm.faces:
        nrm = f.normal
        for l in f.loops:
            v = l.vert.co
            if abs(nrm.z) > 0.5: u, w = v.x + sx / 2, v.y + sy / 2; du, dw = sx, sy
            elif abs(nrm.x) > 0.5: u, w = v.y + sy / 2, v.z + sz / 2; du, dw = sy, sz
            else: u, w = v.x + sx / 2, v.z + sz / 2; du, dw = sx, sz
            l[uvl].uv = (u / du, w / dw) if t is None else (u / t, w / t)
def cyl(r, h, loc, mat, seg=12, r2=None, rot=(0, 0, 0), ink=0.035):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h); return obj_from_bm('cyl', bm, mat, loc, rot, ink)
def sph(r, loc, mat, scale=(1, 1, 1), ink=0.045, seg=16):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2 + 2, radius=r)
    ob = obj_from_bm('sph', bm, mat, loc, (0, 0, 0), ink, scale)
    for p in ob.data.polygons: p.use_smooth = True
    return ob
def plane(sx, sz, loc, mat, rot=(math.pi / 2, 0, 0), ink=0.0):
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5); bmesh.ops.scale(bm, vec=(sx, sz, 1), verts=bm.verts)
    uvl = bm.loops.layers.uv.new()
    for f in bm.faces:
        for l in f.loops: l[uvl].uv = (l.vert.co.x / sx + 0.5, l.vert.co.y / sz + 0.5)
    return obj_from_bm('pl', bm, mat, loc, rot, ink)

# ---------------- chão: rua, calçadão de ondas, meio-fio ----------------
L0, L1 = -60, 80
box(L1 - L0, 8, 0.2, ((L0 + L1) / 2, 0, -0.1), cel('#5c5c66', 'asfalto.png', (24, 3)), ink=0)
for s in (-1, 1):
    box(L1 - L0, 3.4, 0.3, ((L0 + L1) / 2, s * 5.7, 0.0), cel('#eeeeee', 'calcadao.png', (30, 1.2)), ink=0)
    box(L1 - L0, 0.25, 0.34, ((L0 + L1) / 2, s * 4.05, 0.0), cel('#d8d2c4'), ink=0.035)
for x in range(L0, L1, 6): box(3, 0.16, 0.02, (x, 0, 0.005), cel('#f5c84a'), ink=0)

# ---------------- casarões coloniais ----------------
CORES = ['#f28c8c', '#f5c84a', '#6fb7e0', '#8fd18a', '#f29a4a', '#c79ae0', '#f2efe4', '#7fd1c4']
LOJAS = ['padaria.png', 'acai.png', 'bar.png', 'farmacia.png']
WHITE = cel('#f6f3ea'); GLASS = cel('#34405e'); SHUT = cel('#2f7a52'); DOOR = cel('#5a3a24'); TELHA = cel('#b5532e'); IRON = cel('#2a2a30'); VASO = cel('#b8663a'); PLANTA = cel('#4f9a3a')
balcony_spots = []
SHOPS = []
def casarao(x0, w, side, idx):
    floors = 2 if rnd.random() < 0.65 else 3; fh = 3.6; h = floors * fh + 0.8; d = 9
    y_face = side * 7.4; yc = side * (7.4 + d / 2); col = CORES[idx % len(CORES)]
    box(w, d, h, (x0 + w / 2, yc, h / 2), cel(col), ink=0.09)
    fy = y_face - side * 0.06  # plano da fachada (lado da rua)
    # cornijas e platibanda
    for f in range(1, floors): box(w + 0.2, 0.35, 0.22, (x0 + w / 2, fy - side * 0.12, f * fh), WHITE, ink=0.035)
    box(w + 0.4, 0.6, 0.35, (x0 + w / 2, fy - side * 0.2, h - 0.15), WHITE)
    box(w, d - 1, 0.5, (x0 + w / 2, yc + side * 0.6, h + 0.2), TELHA, rot=(side * 0.12, 0, 0))
    nwin = max(2, int(w // 2.1))
    xs = [x0 + w * (i + 0.5) / nwin for i in range(nwin)]
    # térreo: portas / loja
    if idx % 3 == 0:
        box(w * 0.8, 0.1, 2.7, (x0 + w / 2, fy - side * 0.02, 1.55), GLASS, ink=0.035)
        for xx in xs: box(0.12, 0.2, 2.8, (xx - w / nwin / 2 + 0.06, fy - side * 0.08, 1.55), WHITE, ink=0.028)
        sg = plane(w * 0.84, w * 0.84 * 0.25, (x0 + w / 2, fy - side * 0.3, 3.15), cel('#fff', LOJAS[(idx // 3) % 4]), rot=(math.pi / 2, 0, 0 if side > 0 else math.pi), ink=0.0)
        sg.rotation_euler = (math.pi / 2, 0, 0) if side > 0 else (math.pi / 2, 0, math.pi)
        SHOPS.append({'loja': LOJAS[(idx // 3) % 4], 'x': x0 + w / 2, 'y': fy, 'w': w, 'side': side})
        box(w * 0.86, 0.08, w * 0.86 * 0.27, (x0 + w / 2, fy - side * 0.25, 3.15), cel('#2b1f1c'), ink=0)
    else:
        for i, xx in enumerate(xs):
            if i == len(xs) // 2: box(1.2, 0.14, 2.5, (xx, fy - side * 0.02, 1.4), DOOR, ink=0.035); box(1.5, 0.2, 0.2, (xx, fy - side * 0.06, 2.75), WHITE, ink=0.028)
            else: box(0.9, 0.12, 1.5, (xx, fy - side * 0.02, 1.6), GLASS, ink=0.035); box(1.1, 0.18, 0.16, (xx, fy - side * 0.05, 2.45), WHITE, ink=0.028)
    # andares de cima: janelas, venezianas, sacadas
    for f in range(1, floors):
        z = f * fh + 1.6
        for xx in xs:
            box(0.95, 0.12, 1.9, (xx, fy - side * 0.02, z), GLASS, ink=0.035)
            box(1.2, 0.2, 0.18, (xx, fy - side * 0.06, z + 1.05), WHITE, ink=0.028); box(1.2, 0.2, 0.12, (xx, fy - side * 0.06, z - 1.0), WHITE, ink=0.028)
            for s2 in (-1, 1): box(0.48, 0.06, 1.8, (xx + s2 * 0.78, fy - side * 0.25, z), SHUT, rot=(0, 0, s2 * side * 0.5), ink=0.028)
        if (idx + f) % 2 == 0:  # sacada de ferro
            bz = f * fh + 0.55; bx0, bx1 = xs[0] - 0.8, xs[-1] + 0.8; by = fy - side * 0.6
            box(bx1 - bx0, 1.1, 0.12, ((bx0 + bx1) / 2, fy - side * 0.55, bz), WHITE, ink=0.035)
            box(bx1 - bx0, 0.06, 0.06, ((bx0 + bx1) / 2, fy - side * 1.08, bz + 1.0), IRON, ink=0.022)
            for bx in [bx0 + 0.25 * k for k in range(int((bx1 - bx0) / 0.25) + 1)]: box(0.035, 0.035, 1.0, (bx, fy - side * 1.08, bz + 0.5), IRON, ink=0)
            balcony_spots.append(((bx0 + bx1) / 2, fy - side * 0.6, bz + 0.06, side))
            for k in range(2): cyl(0.18, 0.3, (bx0 + 0.4 + k * (bx1 - bx0 - 0.8), fy - side * 0.75, bz + 0.21), VASO, r2=0.24); sph(0.32, (bx0 + 0.4 + k * (bx1 - bx0 - 0.8), fy - side * 0.75, bz + 0.62), PLANTA)
        if rnd.random() < 0.6:  # ar-condicionado
            box(0.8, 0.5, 0.5, (xs[0] + 0.1, fy - side * 0.3, f * fh + 2.9), cel('#f2f2f2'), ink=0.035)
    return h
x = L0
for i in range(30):
    w = rnd.choice([5.5, 6.0, 6.5, 7.0, 7.5])
    for s in (-1, 1):
        if not (8 <= x <= 14 and s < 0): casarao(x, w, s, i * 2 + (s > 0))
    x += w + 0.25
    if x > L1 - 8: break

# ---------------- mobiliário urbano ----------------
POSTE = cel('#3b4b5c'); LARANJA = cel('#f27a1a'); VERDE = cel('#2f7a52')
poles = []
for px_ in range(L0 + 4, L1, 12):
    for s in (-1, 1):
        cyl(0.11, 7.5, (px_, s * 4.5, 3.75), POSTE); box(1.6, 0.12, 0.12, (px_, s * 3.8, 7.3), POSTE, ink=0.028)
        sph(0.3, (px_, s * 3.1, 7.15), glow('#fff4cf', 1.2), scale=(1.2, 1.2, 0.6), ink=0.028); poles.append((px_, s * 4.5))
# fios bagunçados de poste a poste (cidade de verdade)
for (ax, ay), (bx_, by) in zip(poles[::2], poles[2::2]):
    for k in range(3):
        mid = ((ax + bx_) / 2, (ay + by) / 2, 6.6 - k * 0.25 - 0.6)
        for a, b in (((ax, ay, 7.0 - k * 0.25), mid), (mid, (bx_, by, 7.0 - k * 0.25))):
            va, vb = Vector(a), Vector(b); dvec = vb - va
            c = cyl(0.015, dvec.length, (va + vb) / 2, IRON, seg=5, ink=0); c.rotation_euler = dvec.to_track_quat('Z', 'Y').to_euler()
# lixeiras laranjas, banca de jornal, relógio-termômetro
for px_ in range(L0 + 9, L1, 15): cyl(0.28, 0.9, (px_, -4.6, 0.6), LARANJA, r2=0.3); box(0.5, 0.5, 0.06, (px_, -4.6, 1.08), cel('#d8641a'), ink=0.028)
box(3.0, 1.8, 2.6, (2, 5.7, 1.45), VERDE); box(3.4, 2.2, 0.15, (2, 5.7, 2.85), cel('#245f40'))
for k in range(5): box(0.5, 0.04, 0.7, (1.0 + k * 0.5, 4.78, 1.3 + (k % 2) * 0.2), cel(['#e0413a', '#f5c84a', '#3d8fd6', '#ffffff', '#8fd18a'][k]), ink=0.01)
cyl(0.09, 4.2, (-3.0, -4.5, 2.1), POSTE)
RC = box(0.25, 1.4, 1.4, (-3.0, -4.5, 4.6), cel('#20202a'))
plane(1.3, 1.3, (-3.13, -4.5, 4.6), glow('#ffffff', 1.0), rot=(math.pi / 2, 0, -math.pi / 2)).data.materials[0] = cel('#fff', 'relogio.png', emit=0.4)
# placa de rua azul
cyl(0.05, 3.0, (-8, 4.4, 1.5), POSTE); plane(1.4, 0.3, (-8.06, 4.4, 2.9), cel('#fff', 'rua.png'), rot=(math.pi / 2, 0, -math.pi / 2))
# faixa da prefeitura atravessando a rua
for s in (-1, 1): cyl(0.08, 6.5, (40, s * 4.3, 3.25), POSTE)
plane(8.0, 0.9, (40, 0, 5.9), cel('#fff', 'faixa.png'), rot=(math.pi / 2, 0, -math.pi / 2))
# bandeirinhas (fios cruzando a rua com triângulos 3D)
FLAG_COLS = ['#e0413a', '#f5c84a', '#3d8fd6', '#58a845', '#c05bd6', '#ffffff', '#f29a4a']
flags = []
for fx in range(L0 + 8, L1 - 4, 5):
    za, zb = 6.2 + rnd.random() * 0.8, 6.2 + rnd.random() * 0.8
    for k in range(24):
        t = k / 23; y = -7.0 + 14 * t; z = za + (zb - za) * t - 1.1 * math.sin(math.pi * t); xx = fx + 1.2 * math.sin(t * 2.5)
        bm = bmesh.new(); v1 = bm.verts.new((-0.0, -0.2, 0)); v2 = bm.verts.new((0, 0.2, 0)); v3 = bm.verts.new((0, 0, -0.45)); bm.faces.new((v1, v2, v3))
        f = obj_from_bm('flag', bm, cel(FLAG_COLS[(k + fx) % 7]), (xx, y, z), (0, 0, 0), ink=0.022)
        f.modifiers['ink'].use_rim = False; flags.append((f, xx, y, z, k))
# palmeiras imperiais lá no fim da rua
def palmeira(x, y, h=11):
    cyl(0.28, h, (x, y, h / 2), cel('#b8a48a'), r2=0.22)
    for k in range(9):
        a = k / 9 * 2 * math.pi; leaf = box(3.2, 0.5, 0.05, (x + math.cos(a) * 1.5, y + math.sin(a) * 1.5, h - 0.3), cel('#4f9a3a'), rot=(0, 0.45, a), ink=0.035)
for (px_, py) in [(62, -9), (66, 9), (72, -12), (76, 11), (58, 12)]: palmeira(px_, py, 10 + rnd.random() * 3)

# ---------------- morros: Pão de Açúcar e Corcovado ----------------
GRANITO = cel('#9aa3b2'); MATA = cel('#5f9a4a')
sph(30, (200, 30, -2), GRANITO, scale=(0.8, 0.9, 1.7)); sph(28, (200, 30, 8), MATA, scale=(0.84, 0.94, 1.1), ink=0)
sph(22, (170, -20, -4), GRANITO, scale=(0.9, 1.0, 1.25)); sph(21, (170, -20, 3), MATA, scale=(0.93, 1.03, 0.8), ink=0)
sph(45, (230, -70, -10), MATA, scale=(1.0, 0.8, 1.6)); cyl(0.9, 8, (230, -70, 66), cel('#f2efe4'), ink=0.08); box(7, 1.2, 1.2, (230, -70, 68.5), cel('#f2efe4'), ink=0.08)
for k in range(10):  # nuvens
    cx, cy, cz = 150 + rnd.random() * 120, -120 + rnd.random() * 240, 45 + rnd.random() * 30
    for j in range(4): sph(6 + rnd.random() * 5, (cx + j * 6, cy + rnd.random() * 4, cz + rnd.random() * 3), cel('#ffffff'), ink=0.0)

# ---------------- trio elétrico ----------------
TX = 26
box(13, 3.0, 3.2, (TX + 6.5, 0, 2.4), cel('#fff', 'listras.png', (2, 1)))
for s in (-1, 1): plane(13, 3.2, (TX + 6.5, s * 1.52, 2.4), cel('#fff', 'listras.png', (2, 1)), rot=(math.pi / 2, 0, 0 if s < 0 else math.pi))
plane(2.9, 3.0, (TX - 0.02, 0, 2.4), cel('#fff', 'caixas.png'), rot=(math.pi / 2, 0, -math.pi / 2))
box(14, 3.4, 0.25, (TX + 7, 0, 4.1), cel('#2b2f3d'))
for k in range(15): box(0.07, 0.07, 1.0, (TX + k, -1.6, 4.7), IRON, ink=0); box(0.07, 0.07, 1.0, (TX + k, 1.6, 4.7), IRON, ink=0)
for s in (-1, 1): box(14, 0.08, 0.08, (TX + 7, s * 1.6, 5.2), IRON, ink=0)
box(4, 3.2, 3.0, (TX + 15.5, 0, 2.0), cel('#e0413a')); box(0.1, 2.6, 1.2, (TX + 17.5, 0, 2.8), GLASS, ink=0.035)
for s in (-1, 1):
    for xx in (TX + 2, TX + 11, TX + 15.5): cyl(0.65, 0.5, (xx, s * 1.4, 0.65), cel('#22232b'), rot=(math.pi / 2, 0, 0), seg=18)
box(0.3, 3.6, 1.2, (TX + 0.3, 0, 5.6), cel('#1e1430'))
plane(3.5, 0.44, (TX + 0.12, 0, 5.6), cel('#fff', 'led_trio.png', emit=0.6), rot=(math.pi / 2, 0, -math.pi / 2))
trio_lights = []
for k in range(12):
    lt = sph(0.14, (TX + 0.2 + k * 1.15, (-1) ** k * 1.6, 5.35), glow(FLAG_COLS[k % 7], 3.0), ink=0.01); trio_lights.append(lt)

# ---------------- confete 3D (no chão e no ar) ----------------
conf_air = []
for k in range(900):
    x, y = rnd.uniform(-20, 40), rnd.uniform(-7, 7)
    c = box(0.08, 0.06, 0.006, (x, y, 0.02 if abs(y) < 4 else 0.17), cel(FLAG_COLS[k % 7]), rot=(0, 0, rnd.random() * 6.28), ink=0)
for k in range(260):
    x, y, z = rnd.uniform(-16, 36), rnd.uniform(-6, 6), rnd.uniform(0.3, 8)
    c = box(0.1, 0.07, 0.008, (x, y, z), cel(FLAG_COLS[k % 7]), rot=(rnd.random() * 6.28, rnd.random() * 6.28, 0), ink=0); conf_air.append((c, x, y, z, rnd.random() * 6.28))
# serpentinas penduradas (fitinhas 3D)
for k in range(40):
    x, y = rnd.uniform(-12, 36), rnd.uniform(-6.5, 6.5)
    pts = [Vector((x + 0.1 * math.sin(j), y + 0.1 * math.cos(j * 1.3), 0.02 + 0.0 * j)) for j in range(8)]
    for a, b in zip(pts, pts[1:]):
        d = b - a; d.z = 0; d.x += 0.25; cc = cyl(0.02, 0.3, a, cel(FLAG_COLS[k % 7]), seg=5, ink=0); cc.rotation_euler = (math.pi / 2, 0, rnd.random() * 6.28)

# ---------------- luz ----------------
sun = bpy.data.lights.new('sol', 'SUN'); sun.energy = 3.4; sun.color = hexc('#fff1d6')[:3]; sun.angle = math.radians(3)
so = bpy.data.objects.new('sol', sun); S.collection.objects.link(so); so.rotation_euler = (math.radians(42), math.radians(18), math.radians(-35))

# ---------------- personagens (cards 2D, sem luz: rosto sempre branco) ----------------
CARD_W, CARD_H, FOOT = 1.64, 2.46, 0.0547
def card_mat(name):
    k = ('card', name)
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new('c_' + name); m.use_nodes = True; n = m.node_tree; n.nodes.clear()
    out = n.nodes.new('ShaderNodeOutputMaterial'); t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(CARDS, name + '.png'), check_existing=True)
    em = n.nodes.new('ShaderNodeEmission'); tr = n.nodes.new('ShaderNodeBsdfTransparent'); mx_ = n.nodes.new('ShaderNodeMixShader')
    n.links.new(t.outputs['Color'], em.inputs[0]); n.links.new(t.outputs['Alpha'], mx_.inputs[0]); n.links.new(tr.outputs[0], mx_.inputs[1]); n.links.new(em.outputs[0], mx_.inputs[2]); n.links.new(mx_.outputs[0], out.inputs[0])
    m.blend_method = 'CLIP'; m.shadow_method = 'CLIP'; m.alpha_threshold = 0.5; MATS[k] = m; return m
class Card:
    def __init__(s, name, loc, scale=1.0):
        bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5); bmesh.ops.scale(bm, vec=(CARD_W, CARD_H, 1), verts=bm.verts)
        bmesh.ops.translate(bm, vec=(0, CARD_H / 2 - FOOT, 0), verts=bm.verts)
        uvl = bm.loops.layers.uv.new()
        for f in bm.faces:
            for l in f.loops: l[uvl].uv = (l.vert.co.x / CARD_W + 0.5, (l.vert.co.y + FOOT) / CARD_H)
        me = bpy.data.meshes.new('card'); bm.to_mesh(me); bm.free(); s.ob = bpy.data.objects.new('card', me); COL.objects.link(s.ob)
        s.ob.data.materials.append(card_mat(name)); s.name = name; s.base = Vector(loc); s.scale = scale; s.ob.location = loc; s.ob.scale = (scale, scale, scale)
        s.ob.rotation_euler = (math.pi / 2, 0, 0)
    def set(s, name=None, loc=None, flip=False, roll=0.0, bob=0.0, cam=None):
        if name and name != s.name: s.ob.data.materials[0] = card_mat(name); s.name = name
        p = Vector(loc) if loc is not None else s.base.copy(); p.z += bob; s.ob.location = p
        yaw = math.atan2(cam.x - p.x, -(cam.y - p.y)) if cam is not None else 0
        s.ob.rotation_euler = (math.pi / 2, roll, yaw - math.pi / 2 + math.pi / 2)
        s.ob.scale = (-s.scale if flip else s.scale, s.scale, s.scale)

# multidão de zumbis foliões em volta do trio
ZT = ['z_abada', 'z_pirata', 'z_marinheiro', 'z_turista', 'z_crianca']
crowd = []
for k in range(34):
    x = rnd.uniform(10, 25.5); y = rnd.uniform(-3.4, 3.4)
    if k < 6: x = rnd.uniform(15, 24)
    zt = ZT[k % 5]; crowd.append({'card': Card(zt + '_a', (x, y, 0.0)), 'type': zt, 'ph': rnd.random() * 6.28, 'x': x, 'y': y, 'flip': rnd.random() < 0.5})
for k in range(6):  # alguns na calçada
    x = rnd.uniform(6, 22); s = rnd.choice((-1, 1)); zt = ZT[(k + 2) % 5]
    crowd.append({'card': Card(zt + '_c', (x, s * 5.6, 0.15)), 'type': zt, 'ph': rnd.random() * 6.28, 'x': x, 'y': s * 5.6, 'flip': s > 0, 'z0': 0.15})
# heróis e participações
toninho = Card('toninho_grin', (-1.5, -1.0, 0.0)); helena = Card('helena_stern', (-0.6, -2.0, 0.0))
bal = balcony_spots[min(range(len(balcony_spots)), key=lambda i: abs(balcony_spots[i][0] - 4) + (0 if balcony_spots[i][3] > 0 else 50))]
kaique = Card('kaique_live', (bal[0], bal[1], bal[2]))
zefa = Card('zefa_pan', (-6.5, 5.0, 0.15)); baltazar = Card('baltazar_axe', (8.5, -3.6, 0.0))

# ---------------- câmera ----------------
camd = bpy.data.cameras.new('cam'); camd.lens = 26; camd.clip_end = 900; camd.dof.use_dof = True; camd.dof.aperture_fstop = 4.0
cam = bpy.data.objects.new('cam', camd); S.collection.objects.link(cam); S.camera = cam
def look(pos, tgt, roll=0.0, focus=None):
    cam.location = Vector(pos); d = Vector(tgt) - Vector(pos); q = d.to_track_quat('-Z', 'Y'); cam.rotation_euler = q.to_euler()
    cam.rotation_euler.rotate_axis('Z', math.radians(roll)); camd.dof.focus_distance = focus or d.length

def animate(f):
    t = f / 30.0
    for c in crowd:  # zumbis ainda dançam o último refrão (regra 4)
        ph = c['ph'] + t * 2 * math.pi * 1.1
        pose = '_a' if math.sin(ph) > 0.35 else ('_b' if math.sin(ph) < -0.35 else '_c')
        c['card'].set(c['type'] + pose, (c['x'], c['y'], c.get('z0', 0.0)), flip=c['flip'], roll=0.07 * math.sin(ph), bob=0.05 * abs(math.sin(ph)), cam=cam.location)
    for (fo, xx, y, z, k) in flags: fo.rotation_euler = (0.25 * math.sin(t * 3 + k * 0.7 + xx), 0, 0.2 * math.sin(t * 2 + k))
    for (c, x, y, z, ph) in conf_air:
        zz = z - (t * 0.6) % 8.0; zz = zz if zz > 0.2 else zz + 8.0
        c.location = (x + 0.3 * math.sin(t * 1.5 + ph), y + 0.3 * math.cos(t * 1.3 + ph), zz); c.rotation_euler = (t * 3 + ph, t * 2 + ph, 0)
    for k, lt in enumerate(trio_lights): lt.hide_render = ((int(t * 6) + k) % 3 == 0)

def render_to(path):
    S.render.filepath = path; bpy.ops.render.render(write_still=True)


# ---------------- GLB: exporta o cenário para o motor 3D (three.js) com materiais simples ----------------
if MODE == 'glb':
    for ob in list(bpy.data.objects):
        if ob.name.startswith('card') or ob.type in ('CAMERA', 'LIGHT'): bpy.data.objects.remove(ob, do_unlink=True)
    for ob in bpy.data.objects:
        for md in list(ob.modifiers):
            if md.name == 'ink': ob.modifiers.remove(md)
        if ob.type == 'MESH' and len(ob.data.materials) > 1 and ob.data.materials[-1] == INK: ob.data.materials.pop()
    for k, m in list(MATS.items()):
        n = m.node_tree; n.nodes.clear(); out = n.nodes.new('ShaderNodeOutputMaterial'); pb = n.nodes.new('ShaderNodeBsdfPrincipled')
        n.links.new(pb.outputs[0], out.inputs[0]); pb.inputs['Roughness'].default_value = 1.0
        if k[0] == 'glow':
            pb.inputs['Base Color'].default_value = hexc(k[1]); pb.inputs['Emission Color' if 'Emission Color' in pb.inputs else 'Emission'].default_value = hexc(k[1]); pb.inputs['Emission Strength'].default_value = 1.0
            m.name = 'glow_' + k[1]; continue
        if k[0] == 'card': continue
        col, tex, rep, emit = k
        if tex:
            t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(TEX, tex), check_existing=True)
            if rep != (1, 1):
                tcn = n.nodes.new('ShaderNodeTexCoord'); mp = n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (rep[0], rep[1], 1)
                n.links.new(tcn.outputs['UV'], mp.inputs[0]); n.links.new(mp.outputs[0], t.inputs[0])
            n.links.new(t.outputs[0], pb.inputs['Base Color'])
        else: pb.inputs['Base Color'].default_value = hexc(col)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'rua.glb'), export_format='GLB', export_apply=False, export_cameras=False, export_lights=False, export_yup=True)
    print('GLB ok'); sys.exit(0)

# ---------------- STILLS de concept ----------------
if MODE == 'still':
    shots = [
        ('rua_wide', (-14, -2.6, 2.3), (14, 0.8, 3.2), -2, None, {}),
        ('herois', (-5.2, -3.9, 1.55), (-1.0, -1.2, 1.45), 2, 4.6, {'toninho': 'toninho_talk', 'helena': 'helena_point'}),
        ('trio_multidao', (7.5, 2.6, 1.6), (22, -0.6, 3.0), 3, 11, {}),
        ('alto', (-10, 0.3, 8.0), (20, -0.5, 2.2), -2, None, {}),
    ]
    for name, pos, tgt, roll, foc, sw in shots:
        look(pos, tgt, roll, foc); animate(37)
        for who, cn in [('toninho', 'toninho_grin'), ('helena', 'helena_stern'), ('kaique', 'kaique_live'), ('zefa', 'zefa_pan'), ('baltazar', 'baltazar_axe')]:
            globals()[who].set(sw.get(who, cn), cam=cam.location)
        render_to(os.path.join(OUT, name + '.jpg'))
    sys.exit(0)

# ---------------- PLATES: fundos sem personagens + câmera exportada (para o motor 2D do episódio) ----------------
if MODE == 'plates':
    import json
    for ob in bpy.data.objects:
        if ob.name.startswith('card'): ob.hide_render = True
    specs = json.load(open(arg('--spec', ''))) if arg('--spec', '') else []
    info = {'balcony': balcony_spots, 'shops': SHOPS, 'kaique': list(kaique.base), 'plates': {}}
    for sp in specs:
        camd.lens = sp.get('lens', 26); look(sp['pos'], sp['tgt'], sp.get('roll', 0), sp.get('focus')); animate(sp.get('frame', 37))
        S.render.resolution_x, S.render.resolution_y = sp.get('res', [1920, 1080])
        bpy.context.view_layer.update()
        info['plates'][sp['name']] = {'M': [list(r) for r in cam.matrix_world], 'lens': camd.lens, 'sensor': camd.sensor_width,
                                      'W': S.render.resolution_x, 'H': S.render.resolution_y, 'pos': sp['pos'], 'tgt': sp['tgt']}
        if not sp.get('skip'): render_to(os.path.join(OUT, sp['name'] + '.jpg'))
    json.dump(info, open(os.path.join(OUT, 'plates.json'), 'w'), indent=1)
    sys.exit(0)

# ---------------- TEASER (uma câmera contínua, ver teaser.md) ----------------
def ease(u): u = max(0, min(1, u)); return u * u * u * (u * (u * 6 - 15) + 10)
def lerp(a, b, u): return [a[i] + (b[i] - a[i]) * u for i in range(3)]
KEYS = [  # (frame, pos, alvo, roll) — sincronizado com as falas (ver teaser/roteiro_teaser.md)
    (0, (-16, -2.0, 1.4), (10, 0.4, 2.6), -3), (100, (-4, -1.0, 1.9), (18, 0.2, 2.8), 2),          # mergulho pelo confete até o bloco
    (118, (3, 2.4, 1.7), (16, -0.8, 2.4), 3), (175, (7, 2.6, 1.8), (18, -1.2, 2.2), -2),            # órbita: os foliões... são zumbis
    (192, (9.0, -3.0, 1.45), (15, 0.6, 2.0), -4), (258, (9.5, -3.4, 1.55), (17, 0.8, 2.3), 2),        # close dos zumbis dançando
    (278, (-4.8, -4.5, 1.5), (-1.0, -1.4, 1.4), 3), (375, (-4.3, -4.0, 1.5), (-1.0, -1.3, 1.45), -1), # chicote: Toninho e Helena
    (392, (-4.4, -3.3, 1.55), (-1.2, -1.4, 1.5), 0), (500, (-3.5, -2.9, 1.55), (-1.1, -1.3, 1.45), 1), # "pedido aceito"
    (520, (-7.5, -1.5, 1.6), (0, -1.0, 1.4), -2), (605, (-14, -0.8, 2.2), (-6, -1.0, 1.4), 2),        # fuga: a câmera recua com eles
    (625, (-20, 0, 8), (6, 0, 3), 0), (720, (-24, 0, 15), (10, 0, 6), 0),                              # sobe: título
]
def camAt(f):
    for (fa, pa, ta, ra), (fb, pb, tb, rb) in zip(KEYS, KEYS[1:]):
        if fa <= f <= fb:
            u = ease((f - fa) / (fb - fa)); return lerp(pa, pb, u), lerp(ta, tb, u), ra + (rb - ra) * u
    return KEYS[-1][1], KEYS[-1][2], KEYS[-1][3]
fa_, fb_ = map(int, arg('--frames', '0-719').split('-'))
for f in range(fa_, fb_ + 1):
    p = os.path.join(OUT, 'f%04d.jpg' % f)
    if os.path.exists(p): continue
    pos, tgt, roll = camAt(f)
    # tremidinha de mão
    pos = [pos[0] + 0.02 * math.sin(f * 0.21), pos[1] + 0.02 * math.sin(f * 0.17 + 1), pos[2] + 0.015 * math.sin(f * 0.23 + 2)]
    # zumbis avançando no fim (determinístico por frame: dá para renderizar em pedaços paralelos)
    for i, c in enumerate(crowd[:14]):
        c.setdefault('x0', c['x'])
        c['x'] = max(c['x0'] - 0.06 * (1 + (i % 3) * 0.3) * max(0, f - 480), -2 + i * 0.6)
    look(pos, tgt, roll + 0.6 * math.sin(f * 0.05)); animate(f)
    # atuação dos heróis
    if f < 290: tn, hn, tp, hp = 'toninho_think', 'helena_stern', (-1.5, -1.0, 0), (-0.6, -2.0, 0)
    elif f < 375: tn, hn, tp, hp = 'toninho_shock', ('helena_shock' if f < 340 else 'helena_point'), (-1.5, -1.0, 0), (-0.6, -2.0, 0)
    elif f < 495: tn, hn, tp, hp = ('toninho_talk' if (f // 4) % 2 else 'toninho_grin'), ('helena_point' if f < 440 else 'helena_stern'), (-1.5, -1.0, 0), (-0.6, -2.0, 0)
    elif f < 506: tn, hn, tp, hp = 'toninho_wink', 'helena_shock', (-1.5, -1.0, 0), (-0.6, -2.0, 0)
    else:
        u = (f - 506) / 30.0; i = int(f / 3) % 8
        tn, hn = 'toninho_run%d' % i, 'helena_run%d' % i; tp, hp = (-1.5 - u * 2.6, -1.0, 0), (-0.6 - u * 2.5, -2.0, 0)
    toninho.set(tn, tp, flip=False, bob=0.04 * abs(math.sin(f * 0.5)) if f >= 506 else 0, cam=cam.location)
    helena.set(hn, hp, flip=False, bob=0.04 * abs(math.sin(f * 0.5 + 1)) if f >= 506 else 0, cam=cam.location)
    kaique.set('kaique_live' if f < 300 else 'kaique_shock', cam=cam.location); zefa.set('zefa_pan' if f < 470 else 'zefa_angry', cam=cam.location)
    baltazar.set('baltazar_axe' if f < 300 else 'baltazar_shock', cam=cam.location)
    render_to(p)
