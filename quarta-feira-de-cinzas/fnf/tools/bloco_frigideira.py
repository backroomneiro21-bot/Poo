# bloco da música 5 "Frigideira" (Vó Zefa) — executado no fim do monta_mod.py (exec), usa as funções e variáveis de lá:
# p, js, txt, ogg, copia_sheet, menu, B, RAIZ, AQUI, EXT, BG, POS, ESC, pos, np, sf, Image
# Dentro do baú do caminhão frigorífico "BOI BOM", na doca do shopping de Resende (Ep. 5): a porta de trás aberta pro amanhecer,
# a horda vindo atrás do som e congelando no meio do passo. Mecânica FRIO + "PÁ!":
#   - cada erro aumenta o gelo nas bordas da tela, que vai fechando a visão ("quem canta não congela": acertar esquenta)
#   - notas PÁ! (a frigideira): acertou = a Vó dá uma frigideirada num zumbi (ele voa pela porta) e o gelo quebra
#   - "Congela": a música congela (tela azul, nevasca); "Degela": a Vó quebra o gelo; "Esquenta": o baú esquenta no arrasta-pé
FR_ = os.path.join(B, 'musica_frigideira')
for n in ['Inst', 'Voices-Player', 'Voices-Opponent']: ogg(os.path.join(FR_, n + '.wav'), ('songs', 'frigideira', n + '.ogg'))
subprocess.run([sys.executable, os.path.join(AQUI, 'chart_frigideira.py'), os.path.dirname(p('data', 'frigideira', 'x'))], check=True)
MF = json.load(open(os.path.join(FR_, 'notas.json')))

# ---- camadas do cenário (recorta o que tem desenho) ----
CENF = os.path.join(RAIZ, 'cenario', 'frigideira'); CAMF = {}
for cam in ['fora', 'bau', 'carnes', 'nevoa']:
    for luz in ['frio', 'quente']:
        im = Image.open(os.path.join(CENF, f'{cam}_{luz}.png')).convert('RGBA')
        bb = (0, 0, 3300, 1500) if cam == 'bau' else im.getchannel('A').getbbox()
        bb = (max(0, bb[0] - 2), max(0, bb[1] - 2), min(3300, bb[2] + 2), min(1500, bb[3] + 2))
        im.crop(bb).save(p('images', 'qfc', f'frig_{cam}_{luz}.png')); CAMF[cam] = bb[:2]
# ---- imagens desenhadas aqui: gelo na tela, bloco de gelo, caco de gelo, floco, estrelinha ----
from PIL import ImageDraw, ImageFilter
_r = np.random.default_rng(55)
def gelo_tela(w=1280, h=720):
    """geada nas bordas da tela: transparente no meio, cristais brancos-azulados nas bordas (o jogo aumenta/encolhe)"""
    y, x = np.mgrid[0:h, 0:w]; dx = (x - w / 2) / (w / 2); dy = (y - h / 2) / (h / 2); d = np.sqrt(dx ** 2 + dy ** 2 * 0.72)
    ruido = np.zeros((h, w))
    for esc, peso in ((8, 0.5), (24, 0.3), (64, 0.2)):
        r = _r.random((h // esc + 2, w // esc + 2)); ruido += peso * np.array(Image.fromarray((r * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)) / 255
    a = np.clip((d - 0.55 + 0.25 * (ruido - 0.5)) / 0.45, 0, 1) ** 1.3
    rgb = np.stack([200 + 50 * ruido, 228 + 27 * ruido, 255 * np.ones_like(ruido)], -1)
    im = Image.fromarray(np.dstack([rgb, a * 235]).clip(0, 255).astype(np.uint8), 'RGBA'); dr = ImageDraw.Draw(im)
    for _ in range(110):   # cristais (galhinhos de gelo) entrando pelas bordas
        lado = _r.integers(4); t = _r.random()
        x0, y0 = [(t * w, 0), (t * w, h), (0, t * h), (w, t * h)][lado]; ang = [np.pi / 2, -np.pi / 2, 0, np.pi][lado] + _r.normal(0, 0.5)
        L = _r.uniform(50, 150) if lado >= 2 else _r.uniform(30, 80)
        for k in range(3):
            x1, y1 = x0 + np.cos(ang) * L, y0 + np.sin(ang) * L; dr.line([(x0, y0), (x1, y1)], fill=(255, 255, 255, 200), width=3)
            for sgn in (-1, 1): dr.line([((x0 + x1) / 2, (y0 + y1) / 2), ((x0 + x1) / 2 + np.cos(ang + sgn * 0.8) * L * 0.35, (y0 + y1) / 2 + np.sin(ang + sgn * 0.8) * L * 0.35)], fill=(240, 250, 255, 170), width=2)
            x0, y0, L = x1, y1, L * 0.5
    return im.filter(ImageFilter.GaussianBlur(0.6))
gelo_tela().save(p('images', 'qfc', 'frig_gelo_tela.png'))
bl = Image.new('RGBA', (280, 470)); d = ImageDraw.Draw(bl)   # bloco de gelo do tamanho do zumbi (vai por cima do congelado)
d.rounded_rectangle((4, 4, 276, 466), 26, fill=(190, 230, 255, 95), outline=(240, 252, 255, 230), width=6)
d.rounded_rectangle((14, 14, 266, 456), 20, outline=(255, 255, 255, 70), width=3)
d.rectangle((20, 20, 44, 440), fill=(255, 255, 255, 75)); d.rectangle((52, 20, 60, 300), fill=(255, 255, 255, 50))
for (x0, y0, x1, y1) in [(34, 40, 92, 150), (240, 360, 262, 250), (200, 60, 250, 110), (60, 420, 120, 380)]: d.line((x0, y0, x1, y1), fill=(255, 255, 255, 190), width=4)
bl.save(p('images', 'qfc', 'frig_bloco.png'))
ca = Image.new('RGBA', (40, 40)); d = ImageDraw.Draw(ca); d.polygon([(4, 30), (20, 2), (36, 22), (22, 38)], fill=(215, 240, 255, 235), outline=(120, 180, 220, 255)); ca.save(p('images', 'qfc', 'frig_caco.png'))
fl = Image.new('RGBA', (24, 24)); d = ImageDraw.Draw(fl)
for a in range(3): an = a * np.pi / 3; d.line((12 - 10 * np.cos(an), 12 - 10 * np.sin(an), 12 + 10 * np.cos(an), 12 + 10 * np.sin(an)), fill=(255, 255, 255, 230), width=2)
fl.save(p('images', 'qfc', 'frig_floco.png'))
es = Image.new('RGBA', (60, 60)); d = ImageDraw.Draw(es)
d.polygon([(30 + 28 * np.cos(np.pi / 2 + k * np.pi / 5) * (1 if k % 2 == 0 else 0.45), 30 - 28 * np.sin(np.pi / 2 + k * np.pi / 5) * (1 if k % 2 == 0 else 0.45)) for k in range(10)],
          fill='#ffd23a', outline='#2a1a14'); es.save(p('images', 'qfc', 'frig_estrela.png'))
vp_ = Image.new('RGBA', (128, 128)); px = vp_.load()   # vapor (o baú esquentando)
for yy in range(128):
    for xx in range(128):
        dd = ((xx - 64) ** 2 + (yy - 64) ** 2) ** 0.5 / 64
        if dd < 1: px[xx, yy] = (255, 250, 245, int(200 * (1 - dd) ** 1.6))
vp_.save(p('images', 'qfc', 'frig_vapor.png'))

# ---- a nota PÁ! (a frigideira): a pele de seta do Psych pintada de laranja-ferro, com uma frigideirinha no meio ----
PSY = '/opt/psych/PsychEngine/assets/shared/images/noteSkins/NOTE_assets'
if os.path.exists(PSY + '.png'):
    import re
    at = np.array(Image.open(PSY + '.png').convert('RGBA')).astype(float) / 255
    cor = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    R_, G_, B_ = cor('E8551E'), cor('FFE6C8'), cor('2A1208')   # (o shader de cor do Psych desliga com pele própria: as cores vão "assadas")
    rgb = np.minimum(at[..., :1] * R_ + at[..., 1:2] * G_ + at[..., 2:3] * B_, 1)
    sk = Image.fromarray((np.dstack([rgb, at[..., 3:]]) * 255).astype(np.uint8), 'RGBA'); d = ImageDraw.Draw(sk)
    xml = open(PSY + '.xml').read()
    for nome in ('purple0000', 'blue0000', 'green0000', 'red0000'):
        m = re.search(rf'name="{nome}" x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"', xml); x0, y0, w0, h0 = map(int, m.groups())
        cx, cy, r = x0 + w0 / 2 + 2, y0 + h0 / 2 + 4, w0 * 0.2
        d.ellipse((cx - r - 5, cy - r - 5, cx + r + 5, cy + r + 5), fill='#2a1208')                       # a frigideira de ferro
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill='#3a3a44'); d.ellipse((cx - r * 0.7, cy - r * 0.7, cx + r * 0.7, cy + r * 0.7), fill='#55555f')
        d.ellipse((cx - r * 0.45, cy - r * 0.55, cx - r * 0.05, cy - r * 0.2), fill='#9a9aa8')            # brilho
        d.line((cx + r * 0.7, cy + r * 0.7, cx + r * 1.55, cy + r * 1.55), fill='#2a1208', width=int(r * 0.62))   # o cabo
        d.line((cx + r * 0.8, cy + r * 0.8, cx + r * 1.5, cy + r * 1.5), fill='#6a3a1a', width=int(r * 0.36))
    os.makedirs(os.path.dirname(p('images', 'noteSkins', 'x')), exist_ok=True)
    sk.save(p('images', 'noteSkins', 'NOTE_assets-pa.png')); shutil.copy(PSY + '.xml', p('images', 'noteSkins', 'NOTE_assets-pa.xml'))

# ---- sons ----
def som_fr(nome, x):
    w = os.path.join(FR_, nome + '.wav'); sf.write(w, x.astype(np.float32), 44100); ogg(w, ('sounds', 'qfc', nome + '.ogg'))
def le_fr(src, de=0, ate=None):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(RAIZ, '..', src), '-ar', '44100', '-ac', '1', '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    x = x[int(de * 44100):int(ate * 44100) if ate else None]; f = int(0.01 * 44100); x[:f] *= np.linspace(0, 1, f); x[-3 * f:] *= np.linspace(1, 0, 3 * f); return x
def norm_fr(x, k=0.85): return x / (np.abs(x).max() + 1e-9) * k
from scipy import signal as _ssf
som_fr('frig_pa', norm_fr(le_fr('sfx/pa.mp3', 0, 1.3), 0.9))                                 # a frigideira (som da série)
som_fr('zefa_coisaruim', norm_fr(le_fr('ep02/vozes_v4/z02.mp3', 0, 1.95)))                   # "Sai pra lá, COISA RUIM!"
som_fr('toninho_regra2', norm_fr(le_fr('ep02/vozes_v4/t03.mp3', 0, 3.2)))                    # "Regra dois! Eles seguem o som mais alto!"
# ("Isso vai pro relatório." do Baltazar: usa o qfc/baltazar_relatorio que o monta_mod já faz pra Protocolo)
_g = np.random.default_rng(3); _n = int(0.9 * 44100); _t = np.arange(_n) / 44100; b_, a_ = _ssf.butter(2, [1200 / 22050, 9000 / 22050], 'band')
_x = _ssf.lfilter(b_, a_, _g.standard_normal(_n)) * np.exp(-_t * 8)
for _k in range(40): _i = int(_g.uniform(0.02, 0.7) * 44100); _m = int(0.02 * 44100); _x[_i:_i + _m] += _ssf.lfilter(b_, a_, _g.standard_normal(_m)) * np.exp(-np.arange(_m) / 44100 * 150) * 1.5
som_fr('frig_gelo', norm_fr(_x, 0.8))                                                         # o gelo quebrando
_n = int(1.2 * 44100); _t = np.arange(_n) / 44100; b_, a_ = _ssf.butter(2, 2500 / 22050, 'high')
som_fr('frig_vapor', norm_fr(_ssf.lfilter(b_, a_, _g.standard_normal(_n)) * np.minimum(1, _t * 4) * np.minimum(1, (1.2 - _t) * 3), 0.45))
_mv = sf.read(os.path.join(FR_, 'Voices-Player.wav'))[0].mean(1); _nb = [n for n in MF['notas'] if n['quem'] == 'B']
_bb = np.concatenate([_mv[int(n['t'] / 1000 * 44100):int((n['t'] + n['dur']) / 1000 * 44100)] for n in _nb[:3]]); som_fr('bf_frig_bip', norm_fr(_bb, 0.8))
# "Quem dança com a vó... dança no chão!" — a Vó canta a frase com as vogais dela (a chromatic de vogais), como na música
sys.path.insert(0, AQUI); from chromatic import Fala as _Fala, nivela as _niv
_VG = {v: _Fala(*sf.read(os.path.join(RAIZ, 'chromatic', 'fontes', 'vogais', f'zefa_{v}.wav')), nome=v) for v in 'aeiou'}
_q = 60 / 155 / 2   # colcheia a 155 BPM (o mesmo andamento da música)
_frase = [('e', 64, 1), ('a', 64, 1), ('a', 67, 1), ('o', 64, 1), ('a', 60, 1), ('o', 62, 3), None,
          ('a', 64, 1), ('a', 62, 1), ('o', 60, 1), ('a', 57, 4, 'cai')]
_y = np.zeros(int(9 * 44100)); _t0 = 0.08
for it in _frase:
    if it is None: _t0 += _q; continue
    v, m, n_ = it[:3]; bend = it[3] if len(it) > 3 else None; F = _VG[v]; dd = n_ * _q * (0.88 if n_ == 1 else 0.95)
    y = F.canta(m, dd + F.lead, k=0.0, formante=0, rel_ms=60 if bend else min(30, dd * 250), bend=bend, vib=0 if bend else 10)
    if dd > 0.3: y = _niv(y)
    y = y / (np.sqrt(np.mean(y[:int(min(len(y), 0.15 * 44100))] ** 2)) + 1e-6) * 0.16
    a = max(0, int((_t0 - F.forte(y)) * 44100)); _y[a:a + len(y)] += y; _t0 += n_ * _q
_y = _y[:int((_t0 + 0.3) * 44100)]
som_fr('zefa_danca', norm_fr(_y, 0.85))

# ---- palco: dentro do baú; a turma no meio do baú, encostada nas paredes ----
js({'directory': '', 'defaultZoom': 0.8, 'stageUI': '', 'isPixelStage': False, 'boyfriend': pos['bf'], 'girlfriend': pos['gf'], 'opponent': pos['dad'], 'hide_girlfriend': False,
    'camera_boyfriend': [0, 60], 'camera_opponent': [0, 60], 'camera_girlfriend': [0, 60], 'camera_speed': 1,
    'preload': {f'images/qfc/frig_{c}_{l}': 1 for c in CAMF for l in ('frio', 'quente')},
    '_editorMeta': {'dad': 'zefa-qfc', 'boyfriend': 'bf-qfc', 'gf': 'gf-qfc'}}, 'stages', 'frigorifico.json')
BGX, BGY = BG
VX, VY, YB_ = 1800, 650, 1100   # (a perspectiva do desenho: ponto de fuga e chão)
def chao(s): return VY + YB_ * s   # y do chão (na imagem) na profundidade s
S_PL = 0.42; E_PL = 1.63 * S_PL   # a turma: no meio do baú
PLAT_F = [('toninho', 1010), ('kaique', 1185), ('helena', 2415), ('baltazar', 2590)]
lua_plat_f = '\n'.join(f"\tplateia('{n}', {BGX + x - 180 * E_PL:.0f}, {BGY + chao(S_PL) - 485 * E_PL:.0f}, {E_PL:.3f})" for n, x in PLAT_F)
lua = r'''-- Frigorífico "BOI BOM" (Frigideira): dentro do baú do caminhão frigorífico, na doca de carga, de porta aberta pro amanhecer.
-- A horda vem atrás do som pela porta, entra dançando e congela no meio do passo (Ep. 5).
-- FRIO: cada erro aumenta o gelo nas bordas da tela (a visão vai fechando); acertar nota esquenta ("quem canta não congela").
-- PÁ!: nota da frigideira; acertou = a Vó dá uma frigideirada no zumbi mais perto (ele voa pela porta) e o gelo quebra.
-- Congela (a música congela), Degela (a Vó quebra o gelo), Esquenta (no arrasta-pé o baú esquenta: o gelo derrete e os congelados voltam a dançar).
local BGX, BGY = __BGX__, __BGY__
local VY, YB = __VY__, __YB__
local plat = {}
local especial = {}
local base = {}
local frio = 0
local quente = false
local congelado = false
local zumbis = {}
local nZ = 0
local nP = 0
local flocoAte = 0
local vaporAte = 0
local acertos = 0
local t = 0
local TIPOS = {'zumbi_abada', 'zumbi_pirata', 'zumbi_marinheiro'}
-- vagas dos zumbis no meio do baú (x na imagem); as 2 de fora já começam com um congelado
local VAGAS = {{x = 1640, s = 0.30}, {x = 2000, s = 0.30}, {x = 1255, s = 0.31}, {x = 2365, s = 0.31}}

local function chaoY(s) return VY + YB * s end
local function px(xi) return BGX + xi end
local function py(yi) return BGY + yi end

function plateia(n, x, y, e)
	makeAnimatedLuaSprite(n, 'qfc/' .. n, x, y)
	addAnimationByPrefix(n, 'danceLeft', n .. ' danceLeft', 24, false)
	addAnimationByPrefix(n, 'danceRight', n .. ' danceRight', 24, false)
	addAnimationByPrefix(n, 'hey', n .. ' hey', 24, false)
	addAnimationByPrefix(n, 'medo', n .. ' medo', 24, false)
	scaleObject(n, e, e)
	addLuaSprite(n, false)
	playAnim(n, 'danceLeft', true)
	table.insert(plat, n)
end

local function camada(nome, x, y, sf, frente)
	for _, luz in ipairs({'frio', 'quente'}) do
		local tag = nome .. '_' .. luz
		makeLuaSprite(tag, 'qfc/frig_' .. nome .. '_' .. luz, BGX + x, BGY + y)
		setScrollFactor(tag, sf, sf)
		if luz == 'quente' then setProperty(tag .. '.alpha', 0) end
		addLuaSprite(tag, frente)
	end
end

-- um zumbi: nasce na porta (longe, pequeno), anda até a vaga, dança; no frio congela no meio do passo
local function poeZumbi(z)
	local e = 2.6 * z.s
	scaleObject(z.tag, e, e)
	setProperty(z.tag .. '.x', px(z.x) - 210 * e)
	setProperty(z.tag .. '.y', py(chaoY(z.s)) - 552 * e)
	if z.bloco then
		scaleObject(z.bloco, e, e)
		setProperty(z.bloco .. '.x', px(z.x) - 140 * e)
		setProperty(z.bloco .. '.y', py(chaoY(z.s)) - 457 * e)
	end
end
local function novoZumbi(vaga, jaCongelado)
	nZ = nZ + 1
	local tipo = TIPOS[getRandomInt(1, #TIPOS)]
	local z = {tag = 'zb' .. nZ, tipo = tipo, vaga = vaga, estado = 'anda', k = 0, frioK = 0}
	makeAnimatedLuaSprite(z.tag, 'qfc/' .. tipo, 0, 0)
	addAnimationByPrefix(z.tag, 'danceLeft', tipo .. ' danceLeft', 24, false)
	addAnimationByPrefix(z.tag, 'danceRight', tipo .. ' danceRight', 24, false)
	addAnimationByPrefix(z.tag, 'medo', tipo .. ' medo', 24, false)
	addLuaSprite(z.tag, false)
	setObjectOrder(z.tag, getObjectOrder('bau_quente') + 1)
	local v = VAGAS[vaga]
	z.x0 = getRandomFloat(1480, 2120); z.s0 = 0.2; z.x1 = v.x; z.s1 = v.s
	if jaCongelado then z.k = 1 end
	z.x = z.x0 + (z.x1 - z.x0) * z.k; z.s = z.s0 + (z.s1 - z.s0) * z.k
	playAnim(z.tag, 'danceLeft', true)
	zumbis[vaga] = z
	poeZumbi(z)
	if jaCongelado then z.estado = 'gelo'; congela(z, true) end
	return z
end
function congela(z, ja)
	z.estado = 'gelo'
	setProperty(z.tag .. '.color', getColorFromHex('9FD4FF'))
	setProperty(z.tag .. '.animation.paused', true)
	z.bloco = z.tag .. 'b'
	makeLuaSprite(z.bloco, 'qfc/frig_bloco', 0, 0)
	addLuaSprite(z.bloco, false)
	setObjectOrder(z.bloco, getObjectOrder(z.tag) + 1)
	poeZumbi(z)
	if not ja then
		setProperty(z.bloco .. '.alpha', 0); doTweenAlpha(z.bloco .. 'A', z.bloco, 1, 0.5, 'quadOut')
		playSound('qfc/frig_gelo', 0.25)
	end
end
local function descongela(z)
	if z.estado ~= 'gelo' then return end
	z.estado = 'danca'
	doTweenColor(z.tag .. 'C', z.tag, 'FFFFFF', 1.2, 'quadOut')
	setProperty(z.tag .. '.animation.paused', false)
	if z.bloco then doTweenAlpha(z.bloco .. 'A', z.bloco, 0, 1.2, 'quadIn') end
end

local function particula(img, x, y, dx, dy, dur, esc, ang, cam)
	nP = nP + 1; local tag = 'pt' .. nP
	makeLuaSprite(tag, 'qfc/' .. img, x, y)
	scaleObject(tag, esc, esc)
	if cam then setObjectCamera(tag, cam) end
	addLuaSprite(tag, true)
	doTweenX(tag .. 'X', tag, x + dx, dur, 'quadOut'); doTweenY(tag .. 'Y', tag, y + dy, dur, 'quadIn')
	doTweenAngle(tag .. 'R', tag, ang or 0, dur, 'linear'); doTweenAlpha(tag .. 'A', tag, 0, dur, 'quadIn')
	return tag
end
local function pa(x, y, gelo)
	-- a frigideirada: estrelinhas, cacos de gelo e um "PÁ!" no lugar
	for i = 1, 7 do particula('frig_estrela', x, y, getRandomFloat(-260, 260), getRandomFloat(-320, 60), 0.8, getRandomFloat(0.6, 1.2), getRandomFloat(-300, 300)) end
	if gelo then for i = 1, 14 do particula('frig_caco', x, y, getRandomFloat(-380, 380), getRandomFloat(-260, 260), 0.9, getRandomFloat(0.6, 1.6), getRandomFloat(-500, 500)) end end
	nP = nP + 1; local tag = 'pt' .. nP
	makeLuaText(tag, 'PÁ!', 400, x - 200, y - 60); setTextSize(tag, 96); setTextColor(tag, 'FF7A1F'); setTextBorder(tag, 8, '2a1208')
	setObjectCamera(tag, 'game'); addLuaText(tag); setProperty(tag .. '.angle', getRandomFloat(-12, 12))
	setProperty(tag .. '.scale.x', 0.3); setProperty(tag .. '.scale.y', 0.3)
	doTweenX(tag .. 'SX', tag .. '.scale', 1.15, 0.18, 'backOut'); doTweenY(tag .. 'SY', tag .. '.scale', 1.15, 0.18, 'backOut')
	doTweenY(tag .. 'Y', tag, y - 160, 0.9, 'quadOut'); doTweenAlpha(tag .. 'A', tag, 0, 0.9, 'quadIn')
end

function onCreate()
	camada('fora', __X_fora__, __Y_fora__, 0.8, false)
	camada('bau', 0, 0, 1, false)
__PLATEIA__
	camada('carnes', __X_carnes__, __Y_carnes__, 1.2, true)
	camada('nevoa', __X_nevoa__, __Y_nevoa__, 1.05, true)
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'bf-qfc-dead')
end

function onCreatePost()
	for _, c in ipairs({'boyfriend', 'gf', 'dad'}) do base[c] = {getProperty(c .. '.x'), getProperty(c .. '.y')} end
	base.nevoaX = getProperty('nevoa_frio.x')
	-- os dois que já estavam congelados (Ep. 5: entraram dançando atrás da caixinha de som e congelaram)
	novoZumbi(3, true); novoZumbi(4, true)
	-- o gelo na tela (por cima de tudo, até das setas)
	makeLuaSprite('geloTela', 'qfc/frig_gelo_tela', 0, 0); setObjectCamera('geloTela', 'other'); setProperty('geloTela.alpha', 0); addLuaSprite('geloTela', true)
	makeLuaSprite('azul', '', -200, -200); makeGraphic('azul', 1680, 1120, '5AA8FF'); setObjectCamera('azul', 'hud'); setProperty('azul.alpha', 0); setBlendMode('azul', 'multiply'); addLuaSprite('azul', true)
	makeLuaSprite('falaBox', '', 140, 545); makeGraphic('falaBox', 1000, 52, '1a2a4a'); setObjectCamera('falaBox', 'other'); setProperty('falaBox.alpha', 0); addLuaSprite('falaBox', true)
	makeLuaText('falaTxt', '', 980, 150, 556); setTextSize('falaTxt', 26); setTextColor('falaTxt', '9ED8FF'); setTextBorder('falaTxt', 2, '000000')
	setObjectCamera('falaTxt', 'other'); setProperty('falaTxt.alpha', 0); addLuaText('falaTxt')
	makeLuaText('frioTxt', '', 300, 950, 640); setTextSize('frioTxt', 22); setTextColor('frioTxt', 'BFE6FF'); setTextBorder('frioTxt', 2, '000000')
	setTextAlignment('frioTxt', 'left'); setObjectCamera('frioTxt', 'hud'); addLuaText('frioTxt')
end

local function mexeFrio(d)
	frio = math.max(0, math.min(1, frio + d))
end

function onUpdate(e)
	t = t + e
	-- zumbis andando da porta até a vaga (cresce e desce conforme chega perto)
	for v, z in pairs(zumbis) do
		if z.estado == 'anda' then
			z.k = math.min(1, z.k + e / 2.6)
			local k = z.k * z.k * (3 - 2 * z.k)
			z.x = z.x0 + (z.x1 - z.x0) * k; z.s = z.s0 + (z.s1 - z.s0) * k
			poeZumbi(z)
			if z.k >= 1 then z.estado = 'danca'; z.frioK = 0 end
		elseif z.estado == 'voa' then   -- levou a frigideirada: voa de volta pela porta girando
			z.k = z.k + e / 0.75
			local k = math.min(1, z.k)
			z.x = z.vx0 + (z.vx1 - z.vx0) * k; z.s = z.vs0 + (0.12 - z.vs0) * k
			poeZumbi(z)
			setProperty(z.tag .. '.y', getProperty(z.tag .. '.y') - math.sin(k * math.pi) * 260)
			setProperty(z.tag .. '.angle', 900 * k * z.giro)
			setProperty(z.tag .. '.alpha', 1 - k * k)
			if z.k >= 1 then removeLuaSprite(z.tag, true); if z.bloco then removeLuaSprite(z.bloco, true) end; zumbis[v] = nil end
		end
	end
	-- o gelo da tela: cresce das bordas pra dentro
	if quente then frio = math.max(0, frio - e * 0.06) end
	if congelado then frio = math.min(0.45, frio + e * 0.05) end
	local f = frio
	setProperty('geloTela.alpha', math.min(1, f * 1.4))
	local es = 1.75 - 0.75 * f
	setProperty('geloTela.scale.x', es); setProperty('geloTela.scale.y', es)
	if f > 0.02 then setTextString('frioTxt', string.format('FRIO %d%%', math.floor(f * 100))) else setTextString('frioTxt', '') end
	-- muito frio: o BF treme
	if f > 0.7 and base.boyfriend then setProperty('boyfriend.x', base.boyfriend[1] + math.sin(t * 60) * 3 * f) end
	-- flocos de gelo caindo do teto (mais na hora que congela), vapor quando esquenta
	if not quente then
		flocoAte = flocoAte - e
		if flocoAte <= 0 then
			flocoAte = congelado and 0.04 or 0.18
			particula('frig_floco', px(getRandomFloat(900, 2700)), py(getRandomFloat(200, 500)), getRandomFloat(-80, 80), getRandomFloat(500, 800), getRandomFloat(2.0, 3.2), getRandomFloat(0.6, 1.4), getRandomFloat(-180, 180))
		end
	else
		vaporAte = vaporAte - e
		if vaporAte <= 0 then
			vaporAte = 0.22
			local tg = particula('frig_vapor', px(getRandomFloat(900, 2700)), py(getRandomFloat(1050, 1250)), getRandomFloat(-60, 60), -getRandomFloat(250, 420), 2.0, getRandomFloat(1.2, 2.2), 0)
			setProperty(tg .. '.alpha', 0.5)
		end
	end
	-- a névoa do chão anda devagar
	for _, l in ipairs({'frio', 'quente'}) do setProperty('nevoa_' .. l .. '.x', base.nevoaX + math.sin(t * 0.35) * 60) end
end

local function toca(n, a) playAnim(n, a, true); especial[n] = a end
function onBeatHit()
	local lado = (curBeat % 2 == 0) and 'danceLeft' or 'danceRight'
	for _, n in ipairs(plat) do
		if especial[n] == nil or getProperty(n .. '.animation.curAnim.finished') then especial[n] = nil; playAnim(n, lado, true) end
	end
	for _, z in pairs(zumbis) do
		if z.estado == 'anda' or z.estado == 'danca' then playAnim(z.tag, lado, true) end
		if z.estado == 'danca' and not quente then   -- dançando no frio: vai ficando devagar e congela no meio do passo
			z.frioK = z.frioK + 1
			setProperty(z.tag .. '.animation.timeScale', math.max(0.25, 1 - z.frioK * 0.12))
			if z.frioK >= 6 then setProperty(z.tag .. '.animation.timeScale', 1); congela(z) end
		end
	end
	-- chega zumbi novo pela porta a cada 2 compassos (atrás do som), se tiver vaga
	if curBeat % 8 == 4 and curBeat > 16 and not congelado and curBeat < __FIM__ then
		for v = 1, #VAGAS do if zumbis[v] == nil then novoZumbi(v, false); break end end
	end
end

local function maisPerto()
	local melhor, mv = nil, nil
	for v, z in pairs(zumbis) do
		if z.estado ~= 'voa' and z.estado ~= 'anda' then
			if melhor == nil or (z.estado == 'gelo' and melhor.estado ~= 'gelo') then melhor, mv = z, v end
		end
	end
	return melhor, mv
end
local function frigideirada()
	playAnim('dad', 'pa', true); setProperty('dad.specialAnim', true)
	cameraShake('game', 0.007, 0.22); triggerEvent('Add Camera Zoom', '0.045', '0.03')
	local z = maisPerto()
	if z then
		local gelo = z.estado == 'gelo'
		pa(px(z.x), py(chaoY(z.s)) - 300 * z.s * 2.6, gelo)
		z.estado = 'voa'; z.k = 0; z.vx0 = z.x; z.vx1 = getRandomFloat(1600, 2000); z.vs0 = z.s; z.giro = (getRandomInt(0, 1) == 0) and -1 or 1
		setProperty(z.tag .. '.animation.paused', false); playAnim(z.tag, 'medo', true)
		if gelo then playSound('qfc/frig_gelo', 0.6) end
	else
		pa(getMidpointX('dad') + 120, getMidpointY('dad') - 120, false)
	end
end

function goodNoteHit(id, dir, tipo, sustain)
	if sustain then return end
	if tipo == 'PA' then
		frigideirada(); mexeFrio(-0.35)
		if frio < 0.05 then setProperty('geloTela.alpha', 0) end
		toca('kaique', 'hey'); playAnim('gf', 'cheer', true)
		cameraFlash('game', 'FFE6C8', 0.2, true)
	else
		mexeFrio(-0.006)
	end
	acertos = acertos + 1
	if acertos % 40 == 0 then for _, n in ipairs(plat) do toca(n, 'hey') end end
end
function noteMiss(id, dir, tipo, sustain)
	acertos = 0
	local d = (tipo == 'PA') and 0.22 or 0.09
	if quente then d = d * 0.5 end
	mexeFrio(d)
	if tipo == 'PA' then cameraFlash('other', '9FD4FF', 0.3, true); for _, n in ipairs(plat) do toca(n, 'medo') end
	else toca(plat[getRandomInt(1, #plat)], 'medo') end
end
function onSpawnNote(id, dir, tipo)
	-- (a nota PÁ! já vem com a pele da frigideira, ver custom_notetypes/PA.lua)
end

function onEvent(nome, v1, v2)
	if nome == 'Congela' then   -- a música congela: tudo azul, nevasca, a câmera vai devagar
		congelado = true
		doTweenAlpha('azulA', 'azul', 0.45, tonumber(v1) or 0.6, 'quadOut')
		cameraFlash('game', 'CFEFFF', 0.6, true); playSound('qfc/frig_gelo', 0.5)
		for _, n in ipairs(plat) do toca(n, 'medo') end
		for _, z in pairs(zumbis) do if z.estado == 'danca' then congela(z) end end
	elseif nome == 'Degela' then   -- a Vó quebra o gelo com o PÁ! e a música volta
		congelado = false
		doTweenAlpha('azulA', 'azul', 0, 0.4, 'quadOut'); cameraFlash('game', 'FFFFFF', 0.5, true); cameraShake('game', 0.012, 0.35)
		playAnim('dad', 'pa', true); setProperty('dad.specialAnim', true); playSound('qfc/frig_gelo', 0.9)
		for i = 1, 26 do particula('frig_caco', 640, 360, getRandomFloat(-760, 760), getRandomFloat(-480, 480), 1.1, getRandomFloat(1, 2.6), getRandomFloat(-600, 600), 'other') end
		mexeFrio(-0.45)
		for _, n in ipairs(plat) do toca(n, 'hey') end
	elseif nome == 'Esquenta' then   -- o arrasta-pé esquenta o baú: o gelo derrete, luz quente, os congelados voltam a dançar
		quente = true
		for _, c in ipairs({'fora', 'bau', 'carnes', 'nevoa'}) do
			doTweenAlpha(c .. 'Q', c .. '_quente', 1, 1.6, 'quadOut'); doTweenAlpha(c .. 'F', c .. '_frio', 0, 1.6, 'quadIn')
		end
		cameraFlash('game', 'FFB060', 0.7, true); playSound('qfc/frig_vapor', 0.7)
		for _, z in pairs(zumbis) do descongela(z) end
		for _, n in ipairs(plat) do toca(n, 'hey') end
	elseif nome == 'Fala' then
		local tx = 'VO ZEFA: ' .. v1
		local longa = #tx > 58
		setTextSize('falaTxt', longa and 22 or 26); setTextString('falaTxt', tx)
		setGraphicSize('falaBox', 1000, longa and 64 or 52); updateHitbox('falaBox')
		setProperty('falaTxt.alpha', 1); setProperty('falaBox.alpha', 0.75)
		cancelTimer('falaSome'); runTimer('falaSome', tonumber(v2) or 2.5)
		if getProperty('dad.animation.curAnim.name') == 'idle' then playAnim('dad', 'singUP', true) end
	elseif nome == 'Hey!' then for _, n in ipairs(plat) do toca(n, 'hey') end
	end
end

function onTweenCompleted(tag)
	if tag:sub(1, 2) == 'pt' and tag:sub(-1) == 'A' then removeLuaSprite(tag:sub(1, -2), true); removeLuaText(tag:sub(1, -2), true) end
end

-- cutscene (Story Mode, só na primeira tentativa): a horda vem atrás do som, a Vó resolve na frigideira,
-- ela canta "quem dança com a vó, dança no chão" e o BF dança no chão, feliz. O Baltazar anota no relatório.
local liberado = false
local FORCAR_CUTSCENE = __FORCAR__
local function foco(quem, zoom, dx_, dy_)
	setProperty('isCameraOnForcedPos', true)
	setProperty('camFollow.x', getMidpointX(quem) + (dx_ or 0)); setProperty('camFollow.y', getMidpointY(quem) - 40 + (dy_ or 0))
	doTweenZoom('zfoco', 'camGame', zoom or 1.0, 0.6, 'quadOut')
end
local function legenda(tx, cor) setTextString('legenda', tx); setTextColor('legenda', cor); setProperty('legenda.alpha', 1) end
function onStartCountdown()
	if (isStoryMode or FORCAR_CUTSCENE) and getPropertyFromClass('states.PlayState', 'deathCounter') == 0 and not liberado then
		setProperty('camHUD.alpha', 0)
		makeLuaSprite('faixaA', '', 0, -80); makeGraphic('faixaA', 1280, 80, '000000'); setObjectCamera('faixaA', 'other'); addLuaSprite('faixaA', true)
		makeLuaSprite('faixaB', '', 0, 720); makeGraphic('faixaB', 1280, 80, '000000'); setObjectCamera('faixaB', 'other'); addLuaSprite('faixaB', true)
		doTweenY('fa', 'faixaA', 0, 0.5, 'quadOut'); doTweenY('fb', 'faixaB', 640, 0.5, 'quadOut')
		makeLuaText('legenda', '', 1200, 40, 648); setTextSize('legenda', 24); setTextBorder('legenda', 3, '000000'); setObjectCamera('legenda', 'other'); addLuaText('legenda')
		setProperty('isCameraOnForcedPos', true); setProperty('camFollow.x', px(1800)); setProperty('camFollow.y', py(700)); setProperty('camGame.zoom', 1.1)
		novoZumbi(1, false); novoZumbi(2, false)
		for i, tm in ipairs({0.8, 4.4, 5.6, 7.6, 9.4, 12.6, 14.2, 17.2}) do runTimer('c' .. i, tm) end
		return Function_Stop
	end
	return Function_Continue
end
function onTimerCompleted(tag)
	if tag == 'falaSome' then doTweenAlpha('flA', 'falaTxt', 0, 0.3, 'quadIn'); doTweenAlpha('fbA', 'falaBox', 0, 0.3, 'quadIn')
	elseif tag == 'c1' then foco('toninho', 1.0); legenda('TONINHO: Regra dois! Eles seguem o som mais alto!', 'F2A81D'); playSound('qfc/toninho_regra2', 1); toca('toninho', 'medo')
	elseif tag == 'c2' then foco('dad', 0.95, 160); legenda('VO ZEFA: Sai pra la, COISA RUIM!', '2F8FD0'); playSound('qfc/zefa_coisaruim', 1)
	elseif tag == 'c3' then playSound('qfc/frig_pa', 1); frigideirada()
	elseif tag == 'c4' then foco('boyfriend', 0.95, -160); legenda('BF: bip bop! (ja dancando no frio, sorrindo)', '31B0D1'); playSound('qfc/bf_frig_bip', 1); playAnim('boyfriend', 'singUP', true)
	elseif tag == 'c5' then foco('dad', 1.05, 160); legenda('VO ZEFA (cantando): Quem danca com a vo... danca no chao!', '2F8FD0'); playSound('qfc/zefa_danca', 1); playAnim('dad', 'singLEFT', true)
	elseif tag == 'c6' then foco('boyfriend', 0.85, -200, 40); legenda('(o BF danca no chao, feliz da vida)', 'FFD23A')
		doTweenAngle('bfGira', 'boyfriend', 360, 0.9, 'quadInOut'); doTweenY('bfDesce', 'boyfriend', base.boyfriend[2] + 60, 0.45, 'quadOut')
		playAnim('boyfriend', 'hey', true); playAnim('gf', 'cheer', true); for _, n in ipairs(plat) do toca(n, 'hey') end
	elseif tag == 'c7' then setProperty('boyfriend.angle', 0); doTweenY('bfSobe', 'boyfriend', base.boyfriend[2], 0.3, 'quadIn')
		foco('baltazar', 1.0); legenda('SGT. BALTAZAR: Isso vai pro relatorio.', 'E8302A'); playSound('qfc/baltazar_relatorio', 1); toca('baltazar', 'medo')
	elseif tag == 'c8' then
		liberado = true; setProperty('legenda.alpha', 0); playSound('qfc/frig_pa', 0.8); playAnim('dad', 'pa', true)
		doTweenZoom('zvolta', 'camGame', 0.8, 0.5, 'quadInOut'); cameraShake('game', 0.005, 0.4)
		doTweenY('fa2', 'faixaA', -80, 0.4, 'quadIn'); doTweenY('fb2', 'faixaB', 720, 0.4, 'quadIn'); doTweenAlpha('hudv', 'camHUD', 1, 0.5, 'linear')
		setProperty('isCameraOnForcedPos', false); startCountdown()
	end
end
'''
for k, (x0, y0) in CAMF.items(): lua = lua.replace(f'__X_{k}__', str(x0)).replace(f'__Y_{k}__', str(y0))
lua = lua.replace('__PLATEIA__', lua_plat_f).replace('__BGX__', str(BGX)).replace('__BGY__', str(BGY)).replace('__VY__', str(VY)).replace('__YB__', str(YB_))
lua = lua.replace('__FIM__', str(MF['secoes'][-1][1] * 4)).replace('__FORCAR__', 'true' if os.environ.get('QFC_TESTE_CUTSCENE') else 'false')
assert '__' not in lua.replace('__index', ''), [l for l in lua.split('\n') if '__' in l][:3]
txt(lua, 'stages', 'frigorifico.lua')

# nota PÁ! (a frigideira): pele própria (laranja-ferro com a frigideirinha); errar dá mais gelo, mas tira pouca vida
txt('''-- PA: a frigideira de ferro da Vo Zefa. Acertou = frigideirada num zumbi e o gelo quebra; errou = mais gelo na tela.
function onCreate()
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'PA' then
			setPropertyFromGroup('unspawnNotes', i, 'texture', 'noteSkins/NOTE_assets-pa')
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.enabled', false)
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.r', getColorFromHex('E8551E'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.g', getColorFromHex('FFE6C8'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.b', getColorFromHex('2A1208'))
			setPropertyFromGroup('unspawnNotes', i, 'missHealth', 0.1)
		end
	end
end
''', 'custom_notetypes', 'PA.lua')

# ---- semana 2 "Dutra": Saudade -> Frigideira (Uma Gota vem depois) ----
js({'songs': [['Saudade', 'mari-qfc', [31, 111, 74]], ['Frigideira', 'zefa-qfc', [47, 143, 208]]], 'weekCharacters': ['mari-qfc', 'bf-qfc', 'gf-qfc'], 'weekBackground': 'serra',
    'weekBefore': 'qfc', 'storyName': 'BF vs Mari e Vo Zefa - pela Dutra', 'weekName': 'Semana 2: Dutra', 'freeplayColor': [31, 111, 74],
    'startUnlocked': True, 'hiddenUntilUnlocked': False, 'hideStoryMode': False, 'hideFreeplay': False, 'difficulties': ''}, 'weeks', 'qfc-dutra.json')
