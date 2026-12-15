# Monta o projeto do Blender do Ep. 2 a partir do que o motor 3D exportou (engine3d/exportar_blender.mjs):
#   blender -b -P blender_ep02/montar_blend.py
# Resultado: blender_ep02/QuartaFeiraDeCinzas_Ep02.blend com
#   - uma cena por cenário (Rua do Bloco, Avenida Brasil, Quartel, Cabine, Via Dutra), com câmera animada quadro a quadro,
#     personagens em cartões 2D (sempre virados para a câmera, como no motor), objetos que se mexem e marcadores de cada plano;
#   - a cena "0 EPISÓDIO (montagem)" com a edição completa no Video Sequencer + o áudio final.
import bpy, json, math, os
from mathutils import Vector, Quaternion

DIR = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(DIR, 'dados_ep02.json'), encoding='utf-8'))
PLANOS = json.load(open(os.path.join(DIR, 'planos.json'), encoding='utf-8'))
FPS = D['fps']; TOTAL = D['total']
ORDEM = ['rua', 'avenida', 'quartel', 'cabine', 'dutra']
TAG = {'rua': 'Rua', 'avenida': 'Avenida', 'quartel': 'Quartel', 'cabine': 'Cabine', 'dutra': 'Dutra'}
NOMES = {'rua': '1 Rua do Bloco', 'avenida': '2 Avenida Brasil', 'quartel': '3 Quartel 2o GBM', 'cabine': '4 Cabine do ABT-12', 'dutra': '5 Via Dutra e Trevo'}
PERS = {'kaique': 'Kaique (live)', 'kaique2': 'Kaique', 'toninho': 'Toninho', 'helena': 'Dra. Helena', 'baltazar': 'Sgt. Baltazar', 'zefa': 'Vo Zefa', 'rose': 'Dona Rose', 'jussara': 'Cabo Jussara', 'z_abada3': 'Folia (zumbi)'}
UNIT = 2.46 / 900; CW = 680 * UNIT; Z0 = -60 * UNIT; Z1 = 980 * UNIT  # tamanho do cartão (pés na origem)

def bv(x, y, z): return Vector((x, -z, y))                 # three.js (Y pra cima) -> Blender (Z pra cima)
def bq(x, y, z, w): return Quaternion((w, x, -z, y))
def bs(x, y, z): return Vector((x, z, y))
def hexc(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c] + [a]

def curva(act, path, idx, pts, interp='LINEAR', grupo=None):
    fc = act.fcurves.new(path, index=idx, action_group=grupo or path)
    fc.keyframe_points.add(len(pts)); fc.keyframe_points.foreach_set('co', [v for p in pts for v in p[:2]])
    for kp, p in zip(fc.keyframe_points, pts): kp.interpolation = p[2] if len(p) > 2 else interp
    fc.update(); return fc

def anima(obj, chaves, data=None):  # chaves: {(path, idx): [(frame, valor[, interp])]}
    alvo = data or obj; alvo.animation_data_create(); act = bpy.data.actions.new(obj.name + ('_dados' if data else '_anim')); alvo.animation_data.action = act
    for (path, idx), pts in chaves.items(): curva(act, path, idx, pts, 'CONSTANT' if path.startswith('hide') else 'LINEAR')

# ---------- começa vazio ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
base = bpy.context.scene; base.name = 'importacao'
cortes = sorted(round(p['t0'] * FPS) for p in PLANOS)
def antes_do_corte(f, passo):  # a amostra f é a última antes de um corte de plano?
    return any(f < c <= f + passo for c in cortes)

# imagens dos cartões dos personagens + material sem luz (como no motor) com recorte pelo alfa
MAT_CARTAO = {}
EXPR = {'neutral': 'neutro', 'sad': 'triste', 'shock': 'em choque', 'scream': 'gritando', 'worried': 'preocupado', 'stern': 'serio', 'scared': 'com medo', 'angry': 'bravo',
        'nervous': 'nervoso', 'determined': 'determinado', 'gentle': 'gentil', 'grin': 'sorrisao', 'effort': 'esforco', 'cry': 'chorando', 'bored': 'entediado', 'beam': 'radiante',
        'smirk': 'sorriso de canto', 'think': 'pensando', 'holdtears': 'segurando o choro', 'sadsmile': 'sorriso triste', 'smile': 'sorrindo', 'laugh': 'rindo', 'smugsmile': 'sorriso convencido',
        'zumbiDanca': 'zumbi dancando', 'zumbiAtento': 'zumbi atento', 'zumbiQuieto': 'zumbi quieto', 'zumbi': 'zumbi'}
def rotulo(vk):
    p = vk.split('~'); r = EXPR.get(p[2], p[2]) + (', sentado' if p[1] == 'sit' else '')
    return r + (', lagrimas' if 'choro' in p else '') + (', corado' if 'rubor' in p else '')
def mat_cartao(vk):
    if vk in MAT_CARTAO: return MAT_CARTAO[vk]
    img = bpy.data.images.load(os.path.join(DIR, 'cartoes', 'variantes', vk + '.png')); img.alpha_mode = 'STRAIGHT'; c = vk.split('~')[0]
    m = bpy.data.materials.new(PERS.get(c, c) + ' - ' + rotulo(vk)); m.use_nodes = True; m.blend_method = 'CLIP'; m.shadow_method = 'CLIP'; m.alpha_threshold = 0.5
    nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = img
    em = nt.nodes.new('ShaderNodeEmission'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(tx.outputs['Color'], em.inputs['Color']); nt.links.new(tx.outputs['Alpha'], mx.inputs['Fac'])
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs['Surface'])
    tx.location = (-500, 0); em.location = (-200, 80); tr.location = (-200, -80); mx.location = (0, 0); o.location = (200, 0)
    MAT_CARTAO[c] = m; return m

MALHA = {}
def malha_cartao(vk):
    if vk in MALHA: return MALHA[vk]
    me = bpy.data.meshes.new('cartao ' + vk); w = CW / 2
    me.from_pydata([(-w, 0, Z0), (w, 0, Z0), (w, 0, Z1), (-w, 0, Z1)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', v) for i, v in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]
    me.materials.append(mat_cartao(vk)); MALHA[vk] = me; return me

def ceu(nome, L):  # céu em degradê (só a câmera vê) + luz ambiente suave do céu/chão (ilumina a cena)
    w = bpy.data.worlds.new('Ceu ' + nome); w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); N = nt.nodes.new
    out = N('ShaderNodeOutputWorld'); tc = N('ShaderNodeTexCoord'); sep = N('ShaderNodeSeparateXYZ'); rampa = N('ShaderNodeValToRGB')
    alt = N('ShaderNodeMath'); alt.operation = 'MULTIPLY_ADD'; alt.inputs[1].default_value = 0.5; alt.inputs[2].default_value = 0.5  # altura no céu: 0 chão, 0.5 horizonte, 1 topo
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], alt.inputs[0]); nt.links.new(alt.outputs[0], rampa.inputs[0])
    e = rampa.color_ramp.elements; e[0].position = 0.46; e[0].color = hexc(L.get('skyLow', L['ground'])); e[1].position = 0.78; e[1].color = hexc(L['skyTop'])
    m = e.new(0.51); m.color = hexc(L['skyHor'])
    bg_cam = N('ShaderNodeBackground'); nt.links.new(rampa.outputs['Color'], bg_cam.inputs['Color']); bg_cam.inputs['Strength'].default_value = 1.0
    amb = N('ShaderNodeValToRGB'); nt.links.new(alt.outputs[0], amb.inputs[0]); a = amb.color_ramp.elements; a[0].position = 0.42; a[0].color = hexc(L['ground']); a[1].position = 0.6; a[1].color = hexc(L['sky'])
    bg_luz = N('ShaderNodeBackground'); nt.links.new(amb.outputs['Color'], bg_luz.inputs['Color']); bg_luz.inputs['Strength'].default_value = 0.55 * L['hemi']
    lp = N('ShaderNodeLightPath'); mx = N('ShaderNodeMixShader'); nt.links.new(lp.outputs['Is Camera Ray'], mx.inputs['Fac'])
    nt.links.new(bg_luz.outputs[0], mx.inputs[1]); nt.links.new(bg_cam.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs['Surface'])
    for i, n in enumerate([tc, sep, alt, rampa, amb, lp, bg_cam, bg_luz, mx, out]): n.location = (-900 + i * 200, (i % 2) * 220)
    return w

cenas = {}
for cen in ORDEM:
    amostras = [q for q in D['quadros'] if q['cen'] == cen]
    if not amostras: continue
    scn = bpy.data.scenes.new(NOMES[cen]); cenas[cen] = scn
    scn.render.fps = FPS; scn.render.resolution_x, scn.render.resolution_y = 1280, 720
    f0 = amostras[0]['f'] + 1; f1 = amostras[-1]['f'] + 2; scn.frame_start, scn.frame_end = f0, f1
    scn.render.engine = 'BLENDER_EEVEE'; scn.eevee.taa_render_samples = 16
    scn.view_settings.view_transform = 'Standard'; scn.render.use_freestyle = True; scn.render.line_thickness = 1.3
    # importa o cenário (.glb) numa coleção própria e passa a coleção para a cena dele
    col = bpy.data.collections.new('Cenario ' + NOMES[cen][2:]); base.collection.children.link(col)
    bpy.context.view_layer.active_layer_collection = bpy.context.view_layer.layer_collection.children[col.name]
    antes = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(DIR, 'glb', cen + '.glb'))
    for ob in set(bpy.data.objects) - antes:  # o importador põe tudo na coleção principal: muda para a do cenário
        for uc in list(ob.users_collection): uc.objects.unlink(ob)
        col.objects.link(ob)
    base.collection.children.unlink(col); scn.collection.children.link(col)
    # luz do cenário: céu (mundo) + sol na direção usada no motor
    L = D['luz'][cen]; scn.world = ceu(NOMES[cen][2:], L)
    vl = scn.view_layers[0]; vl.use_freestyle = True; fs = vl.freestyle_settings
    ls = fs.linesets[0] if fs.linesets else fs.linesets.new('Contorno de tinta'); ls.linestyle.color = (0.04, 0.02, 0.05); ls.linestyle.thickness = 1.6
    ls.select_by_visibility = True; ls.select_silhouette = ls.select_border = ls.select_crease = True
    scn.eevee.use_soft_shadows = True; scn.eevee.shadow_cascade_size = '2048'
    az, el = math.radians(L['az']), math.radians(L['el']); d3 = (math.cos(el) * math.cos(az), math.sin(el), math.cos(el) * math.sin(az))
    sol = bpy.data.objects.new('Sol (' + TAG[cen] + ')', bpy.data.lights.new('Sol ' + cen, 'SUN')); sol.data.color = hexc(L['sun'])[:3]; sol.data.energy = 1.5 * L['sunI']; sol.data.angle = math.radians(1.5)
    sol.rotation_mode = 'QUATERNION'; sol.rotation_quaternion = (-bv(*d3)).to_track_quat('-Z', 'Y'); scn.collection.objects.link(sol)
    # câmera animada (posição, mira, lente e rolagem de cada quadro)
    cd = bpy.data.cameras.new('Camera ' + cen); cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24; cd.clip_start = 0.08; cd.clip_end = 1500
    cam = bpy.data.objects.new('Camera (' + NOMES[cen][2:] + ')', cd); scn.collection.objects.link(cam); scn.camera = cam; cam.rotation_mode = 'QUATERNION'
    ch = {('location', i): [] for i in range(3)}; ch.update({('rotation_quaternion', i): [] for i in range(4)}); lens = []; qa = None
    for q in amostras:
        x, y, z, lx, ly, lz, fov, roll = q['cam']; fr = q['f'] + 1; it = 'CONSTANT' if antes_do_corte(q['f'], D['passo']) else 'LINEAR'
        p = bv(x, y, z); quat = (bv(lx, ly, lz) - p).to_track_quat('-Z', 'Y') @ Quaternion((0, 0, 1), math.radians(roll))
        if qa is not None and qa.dot(quat) < 0: quat.negate()
        qa = quat
        for i in range(3): ch[('location', i)].append((fr, p[i], it))
        for i in range(4): ch[('rotation_quaternion', i)].append((fr, quat[i], it))
        lens.append((fr, 12 / math.tan(math.radians(fov) / 2), it))
    anima(cam, ch); anima(cam, {('lens', 0): lens}, data=cd)
    # objetos que se mexem (carro do ovo, portas, caminhão, capacetes, helicóptero...)
    for nome in D['moveis'][cen]:
        ob = bpy.data.objects.get(nome)
        if not ob: continue
        vals = [q['mov'].get(nome) for q in amostras]
        if not all(vals): continue
        ob.rotation_mode = 'QUATERNION'
        if len({tuple(v) for v in vals}) == 1:
            if not vals[0][10]: ob.hide_viewport = ob.hide_render = True
            continue
        ch = {}
        for q, v in zip(amostras, vals):
            fr = q['f'] + 1; it = 'CONSTANT' if antes_do_corte(q['f'], D['passo']) else 'LINEAR'
            for i, c in enumerate(bv(*v[0:3])): ch.setdefault(('location', i), []).append((fr, c, it))
            for i, c in enumerate(bq(*v[3:7])): ch.setdefault(('rotation_quaternion', i), []).append((fr, c, it))
            for i, c in enumerate(bs(*v[7:10])): ch.setdefault(('scale', i), []).append((fr, c, it))
            for pth in ('hide_viewport', 'hide_render'): ch.setdefault((pth, 0), []).append((fr, 0 if v[10] else 1))
        anima(ob, ch)
    # personagens: um "pivô" por personagem (anda com ele e gira para a câmera, como os cards do motor)
    # e, dentro dele, um cartão para cada pose/expressão usada; só o da vez fica visível
    pc = bpy.data.collections.new('Personagens ' + NOMES[cen][2:]); scn.collection.children.link(pc)
    usados = {}
    for q in amostras:
        cont = {}
        for a in q['atores']: k = (a[0], cont.get(a[0], 0)); cont[a[0]] = k[1] + 1; usados.setdefault(k, set()).add(a[7])
    for (c, n), vars_ in usados.items():
        nome = PERS.get(c, c) + ('' if n == 0 else ' ' + str(n + 1)) + ' (' + TAG[cen] + ')'
        piv = bpy.data.objects.new(nome, None); piv.empty_display_type = 'SINGLE_ARROW'; piv.empty_display_size = 0.6; pc.objects.link(piv)
        tc = piv.constraints.new('LOCKED_TRACK'); tc.target = cam; tc.track_axis = 'TRACK_NEGATIVE_Y'; tc.lock_axis = 'LOCK_Z'
        filhos = {}
        for vk in sorted(vars_):
            ob = bpy.data.objects.new(nome.split(' (')[0] + ' | ' + rotulo(vk) + ' (' + TAG[cen] + ')', malha_cartao(vk)); ob.parent = piv; pc.objects.link(ob); filhos[vk] = ob
        ch = {}; vis = {vk: [] for vk in filhos}; ult = None
        for q in amostras:
            fr = q['f'] + 1; it = 'CONSTANT' if antes_do_corte(q['f'], D['passo']) else 'LINEAR'
            lst = [a for a in q['atores'] if a[0] == c]; a = lst[n] if n < len(lst) else None
            if a: ult = a
            b = a or ult or [c, 0, 0, 0, 1, 0, 0, '']
            for i, v in enumerate(bv(b[1], b[2], b[3])): ch.setdefault(('location', i), []).append((fr, v, it))
            sx = -b[4] if b[5] else b[4]
            for i, v in enumerate((sx, b[4], b[4])): ch.setdefault(('scale', i), []).append((fr, v, it))
            for vk, pts in vis.items():
                h = 0 if (a and a[7] == vk) else 1
                if not pts or pts[-1][1] != h: pts.append((fr, h))
        anima(piv, ch)
        for vk, ob in filhos.items(): anima(ob, {('hide_viewport', 0): vis[vk], ('hide_render', 0): vis[vk]})
    # marcadores com o nome de cada plano (e troca de câmera)
    for p in PLANOS:
        fa = round(p['t0'] * FPS); fb = round(p['t1'] * FPS); meio = (fa + fb) // 2
        dono = min(D['quadros'], key=lambda q: abs(q['f'] - meio))['cen']
        if dono == cen: mk = scn.timeline_markers.new(p['id'], frame=fa + 1); mk.camera = cam
    for o in scn.objects: o.select_set(False)
    scn.frame_current = {'rua': 1919, 'avenida': 3437, 'quartel': 5525, 'cabine': 6289, 'dutra': 7089}[cen]
    print('cena pronta:', scn.name, f0, f1, len(amostras), 'amostras')

# ---------- montagem do episódio no Video Sequencer ----------
mont = bpy.data.scenes.new('0 EPISODIO (montagem)'); mont.render.fps = FPS; mont.render.resolution_x, mont.render.resolution_y = 1280, 720
mont.frame_start, mont.frame_end = 1, TOTAL; se = mont.sequence_editor_create(); mont.render.sequencer_gl_preview = 'MATERIAL'
for p in PLANOS:
    fa = round(p['t0'] * FPS) + 1; fb = min(TOTAL, round(p['t1'] * FPS)) + 1; meio = (fa + fb) // 2
    dono = min(D['quadros'], key=lambda q: abs(q['f'] + 1 - meio))['cen']; scn = cenas[dono]
    st = se.sequences.new_scene(p['id'], scn, channel=2, frame_start=scn.frame_start)
    st.frame_offset_start = max(0, fa - scn.frame_start); st.frame_final_end = fb
    mont.timeline_markers.new(p['id'], frame=fa)
audio = os.path.join(DIR, 'audio_ep02.mp3')
if os.path.exists(audio): se.sequences.new_sound('Audio final do Ep. 2', audio, channel=1, frame_start=1)
nota = bpy.data.texts.new('LEIA-ME')
nota.write('QUARTA-FEIRA DE CINZAS - Ep. 2 "Entrega Expressa" no Blender\n\n'
           'Cenas 1 a 5: um cenario 3D cada, com a camera do episodio animada quadro a quadro, personagens em cartoes 2D e os marcadores de cada plano.\n'
           'Cena "0 EPISODIO (montagem)": o episodio inteiro editado no Video Sequencer (aperte Play) com o audio final.\n'
           'O episodio original foi renderizado no motor proprio (three.js) com contorno de tinta, foco e efeitos; aqui o contorno e o Freestyle.\n'
           'As multidoes de zumbis e os efeitos (fumaca, ovos, confete) ficam so no motor.\n')
for win in bpy.context.window_manager.windows: win.scene = mont
bpy.data.scenes.remove(base)
bpy.ops.file.pack_all()
saida = os.path.join(DIR, 'QuartaFeiraDeCinzas_Ep02.blend'); bpy.ops.wm.save_as_mainfile(filepath=saida, compress=True)
print('salvo', saida)
