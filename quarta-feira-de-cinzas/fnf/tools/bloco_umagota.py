# bloco da música 6 "Uma Gota" (Dra. Helena) — executado no fim do monta_mod.py (exec), usa as funções e variáveis de lá:
# p, js, txt, ogg, copia_sheet, menu, B, RAIZ, AQUI, EXT, BG, POS, ESC, pos, np, sf, Image
# Em cima da PASSARELA DA FÉ, no Santuário de Aparecida (Ep. 6), meio-dia, 39 °C. Lá embaixo, na esplanada, a horda.
# Mecânica NÉVOA + GOTAS:
#   - a névoa entra no meio do caminho das setas (cada seção tem a sua densidade; errar engrossa a névoa)
#   - notas GOTA (azuis, a gota da cura): acertou = a Helena pinga uma gota, um zumbi lá embaixo vira folião de novo,
#     a névoa abre por 2 compassos e a vida sobe bem
#   - "Sinos" (os sinos da Basílica chamam a horda: eles CORREM), "Nuvem" (o Baltazar esguicha a neblina do extintor
#     sobre a esplanada), "Arco" (o sol na neblina faz o arco-íris: a luz muda pra "cura" e todo mundo lá embaixo é curado)
UG_ = os.path.join(B, 'musica_umagota')
for n in ['Inst', 'Voices-Player', 'Voices-Opponent']: ogg(os.path.join(UG_, n + '.wav'), ('songs', 'uma-gota', n + '.ogg'))
subprocess.run([sys.executable, os.path.join(AQUI, 'chart_umagota.py'), os.path.dirname(p('data', 'uma-gota', 'x'))], check=True)
MG = json.load(open(os.path.join(UG_, 'notas.json')))

# ---- camadas do cenário (recorta o que tem desenho; névoa e arco vão em meia resolução, são borrados mesmo) ----
CENG = os.path.join(RAIZ, 'cenario', 'umagota'); CAMG = {}
for cam, luzes in [('ceu', ('sol', 'cura')), ('basilica', ('sol', 'cura')), ('esplanada', ('sol', 'cura')), ('passarela', ('sol', 'cura')),
                   ('nevoa', ('sol',)), ('arco', ('sol',))]:
    for luz in luzes:
        im = Image.open(os.path.join(CENG, f'{cam}_{luz}.png')).convert('RGBA')
        bb = (0, 0, 3300, 1500) if cam == 'ceu' else im.getchannel('A').getbbox()
        bb = (max(0, bb[0] - 2), max(0, bb[1] - 2), min(3300, bb[2] + 2), min(1500, bb[3] + 2))
        im = im.crop(bb)
        if cam in ('nevoa', 'arco'): im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
        im.save(p('images', 'qfc', f'gota_{cam}_{luz}.png')); CAMG[cam] = bb[:2]
# ---- imagens desenhadas aqui: a névoa no caminho das setas, a gota, a fumacinha da cura, a onda do sino, o brilho ----
from PIL import ImageDraw, ImageFilter
_rg = np.random.default_rng(66)
def neblina(w=1700, h=400):
    """faixa de névoa pro meio da tela (por cima das setas): nuvem branca-azulada, some em cima e embaixo"""
    y, x = np.mgrid[0:h, 0:w]; ruido = np.zeros((h, w))
    for esc, peso in ((12, 0.35), (40, 0.4), (110, 0.25)):
        r = _rg.random((h // esc + 2, w // esc + 2)); ruido += peso * np.array(Image.fromarray((r * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)) / 255
    perfil = np.exp(-((y - h / 2) / (h * 0.27)) ** 2)
    borda = np.clip(np.minimum(x, w - 1 - x) / 140, 0, 1)
    a = np.clip(perfil * (0.55 + 0.75 * (ruido - 0.35)), 0, 1) * borda
    rgb = np.stack([226 + 22 * ruido, 236 + 16 * ruido, 248 + 7 * ruido], -1)
    return Image.fromarray(np.dstack([rgb, a * 255]).clip(0, 255).astype(np.uint8), 'RGBA').filter(ImageFilter.GaussianBlur(3))
neblina().save(p('images', 'qfc', 'gota_neblina.png'))
gt = Image.new('RGBA', (60, 84)); d = ImageDraw.Draw(gt)   # a gota da cura
d.polygon([(30, 2), (52, 46), (30, 80), (8, 46)], fill='#3aa8ff'); d.ellipse((7, 34, 53, 80), fill='#3aa8ff', outline='#0a2a5a', width=4)
d.line([(30, 2), (52, 46)], fill='#0a2a5a', width=4); d.line([(30, 2), (8, 46)], fill='#0a2a5a', width=4)
d.ellipse((17, 44, 29, 60), fill='#e8f8ff'); gt.save(p('images', 'qfc', 'gota_pingo.png'))
pf = Image.new('RGBA', (128, 128)); px_ = pf.load()   # fumacinha (a névoa da cura em volta do curado)
for yy in range(128):
    for xx in range(128):
        dd = ((xx - 64) ** 2 + (yy - 64) ** 2) ** 0.5 / 64
        if dd < 1: px_[xx, yy] = (240, 248, 255, int(215 * (1 - dd) ** 1.5))
pf.save(p('images', 'qfc', 'gota_puff.png'))
on = Image.new('RGBA', (256, 256)); d = ImageDraw.Draw(on)   # a onda do sino
d.ellipse((10, 10, 246, 246), outline=(255, 236, 170, 230), width=10); d.ellipse((24, 24, 232, 232), outline=(255, 255, 255, 110), width=5)
on.filter(ImageFilter.GaussianBlur(1.5)).save(p('images', 'qfc', 'gota_onda.png'))
br = Image.new('RGBA', (64, 64)); d = ImageDraw.Draw(br)   # brilhinho (estrela de 4 pontas)
d.polygon([(32, 0), (38, 26), (64, 32), (38, 38), (32, 64), (26, 38), (0, 32), (26, 26)], fill=(255, 255, 255, 240)); d.ellipse((24, 24, 40, 40), fill=(200, 236, 255, 255))
br.save(p('images', 'qfc', 'gota_brilho.png'))

# ---- a nota GOTA: a pele de seta do Psych pintada de azul-água, com uma gotinha branca no meio ----
PSY = '/opt/psych/PsychEngine/assets/shared/images/noteSkins/NOTE_assets'
if os.path.exists(PSY + '.png'):
    import re
    at = np.array(Image.open(PSY + '.png').convert('RGBA')).astype(float) / 255
    cor = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    R_, G_, B_ = cor('2E9BFF'), cor('E6F8FF'), cor('0A2A5A')
    rgb = np.minimum(at[..., :1] * R_ + at[..., 1:2] * G_ + at[..., 2:3] * B_, 1)
    sk = Image.fromarray((np.dstack([rgb, at[..., 3:]]) * 255).astype(np.uint8), 'RGBA'); d = ImageDraw.Draw(sk)
    xml = open(PSY + '.xml').read()
    for nome in ('purple0000', 'blue0000', 'green0000', 'red0000'):
        m = re.search(rf'name="{nome}" x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"', xml); x0, y0, w0, h0 = map(int, m.groups())
        cx, cy, r = x0 + w0 / 2 + 1, y0 + h0 / 2 + 8, w0 * 0.15
        pts = [(cx, cy - r * 2.3), (cx + r * 0.95, cy - r * 0.35), (cx - r * 0.95, cy - r * 0.35)]
        d.polygon(pts, fill='#0a2a5a'); d.ellipse((cx - r - 5, cy - r - 5, cx + r + 5, cy + r + 5), fill='#0a2a5a')   # contorno
        d.polygon([(cx, cy - r * 2.0), (cx + r * 0.8, cy - r * 0.3), (cx - r * 0.8, cy - r * 0.3)], fill='#ffffff'); d.ellipse((cx - r, cy - r, cx + r, cy + r), fill='#ffffff')
        d.ellipse((cx - r * 0.55, cy - r * 0.2, cx - r * 0.1, cy + r * 0.45), fill='#9ad6ff')                      # brilho
    os.makedirs(os.path.dirname(p('images', 'noteSkins', 'x')), exist_ok=True)
    sk.save(p('images', 'noteSkins', 'NOTE_assets-gota.png')); shutil.copy(PSY + '.xml', p('images', 'noteSkins', 'NOTE_assets-gota.xml'))

# ---- sons ----
def som_ug(nome, x):
    w = os.path.join(UG_, nome + '.wav'); sf.write(w, x.astype(np.float32), 44100); ogg(w, ('sounds', 'qfc', nome + '.ogg'))
def le_ug(src, de=0, ate=None):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(RAIZ, '..', src), '-ar', '44100', '-ac', '1', '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    x = x[int(de * 44100):int(ate * 44100) if ate else None]; f = int(0.01 * 44100); x[:f] *= np.linspace(0, 1, f); x[-3 * f:] *= np.linspace(1, 0, 3 * f); return x
def norm_ug(x, k=0.85): return x / (np.abs(x).max() + 1e-9) * k
from scipy import signal as _ssu
_hz = lambda m: 440 * 2 ** ((m - 69) / 12)
som_ug('helena_correm', norm_ug(le_ug('ep02/vozes_v4/h03.mp3', 2.0, 5.85)))       # "Nesse calor, eles não andam... Eles CORREM."
som_ug('helena_remedio', norm_ug(le_ug('ep02/vozes_v4/h04.mp3', 4.74, 8.1)))      # "E doença tem remédio... e o remédio tá aqui."
som_ug('baltazar_nuvem', norm_ug(le_ug('ep03/vozes/b02.mp3', 0, 2.85)))           # "Nunca se sabe quando vai precisar de uma nuvem."
_SP = ((0.5, 1.0, 0.35), (1.0, 0.8, 0.55), (1.183, 0.5, 0.9), (1.506, 0.35, 1.2), (2.0, 0.6, 1.0), (2.514, 0.25, 2.0),
       (2.662, 0.22, 2.2), (3.011, 0.2, 2.6), (4.166, 0.12, 3.5), (5.433, 0.08, 4.5))
_gu = np.random.default_rng(9)
def _sino(m, dur=5.0):
    n = int(dur * 44100); t = np.arange(n) / 44100; f0 = _hz(m)
    x = sum(a * np.sin(2 * np.pi * f0 * r * t + _gu.uniform(0, 6)) * np.exp(-t * d) for r, a, d in _SP)
    b_, a_ = _ssu.butter(2, [2000 / 22050, 7000 / 22050], 'band')
    return x * (1 - np.exp(-t * 900)) + 0.3 * _ssu.lfilter(b_, a_, _gu.standard_normal(n)) * np.exp(-t * 60)
_x = np.zeros(int(6.5 * 44100))
for k, m in enumerate((53, 60, 56, 65)): i = int(k * 0.1875 * 44100); s_ = _sino(m); _x[i:i + len(s_)] += s_ * (1.2 if k == 0 else 0.8)
som_ug('gota_sinos', norm_ug(_x, 0.8))                                              # os sinos da Basílica (Fá, Dó, Lá bemol)
_n = int(2.6 * 44100); _t = np.arange(_n) / 44100; b_, a_ = _ssu.butter(2, [1800 / 22050, 9000 / 22050], 'band')
som_ug('gota_spray', norm_ug(_ssu.lfilter(b_, a_, _gu.standard_normal(_n)) * np.sin(np.pi * _t / 2.6) ** 1.2, 0.5))   # o esguicho de neblina
_n = int(1.0 * 44100); _x = np.zeros(_n)
for k, m in enumerate((89, 93, 96, 101)):   # brilho de vidro subindo (a cura pegando)
    i = int(k * 0.05 * 44100); tt = np.arange(_n - i) / 44100
    _x[i:] += (np.sin(2 * np.pi * _hz(m) * tt) * np.exp(-tt * 7) + 0.3 * np.sin(2 * np.pi * _hz(m) * 2.76 * tt) * np.exp(-tt * 12)) * (1 - np.exp(-tt * 3000))
som_ug('gota_cura', norm_ug(_x, 0.45))
_mv = sf.read(os.path.join(UG_, 'Voices-Player.wav'))[0].mean(1); _nb = [n for n in MG['notas'] if n['quem'] == 'B']
_bb = np.concatenate([_mv[int(n['t'] / 1000 * 44100):int((n['t'] + n['dur']) / 1000 * 44100)] for n in _nb[:3]]); som_ug('bf_gota_bip', norm_ug(_bb, 0.8))

# ---- palco: em cima da passarela; a turma encostada no guarda-corpo ----
js({'directory': '', 'defaultZoom': 0.8, 'stageUI': '', 'isPixelStage': False, 'boyfriend': pos['bf'], 'girlfriend': pos['gf'], 'opponent': pos['dad'], 'hide_girlfriend': False,
    'camera_boyfriend': [0, 60], 'camera_opponent': [0, 60], 'camera_girlfriend': [0, 60], 'camera_speed': 1,
    'preload': {f'images/qfc/gota_{c}_{l}': 1 for c in CAMG for l in (('sol', 'cura') if c not in ('nevoa', 'arco') else ('sol',))},
    '_editorMeta': {'dad': 'helena-qfc', 'boyfriend': 'bf-qfc', 'gf': 'gf-qfc'}}, 'stages', 'passarela.json')
BGX, BGY = BG
E_PG = 0.7; Y_PG = 1125   # a turma: em pé no piso, encostada no guarda-corpo
PLAT_G = [('toninho', 1010), ('kaique', 1185), ('zefa', 2415), ('baltazar', 2610)]
lua_plat_g = '\n'.join(f"\tplateia('{n}', {BGX + x - 180 * E_PG:.0f}, {BGY + Y_PG - 485 * E_PG:.0f}, {E_PG:.3f})" for n, x in PLAT_G)
lua = r'''-- Passarela da Fé (Uma Gota): Santuário de Aparecida, meio-dia, 39 °C. Lá embaixo, na esplanada, a horda.
-- NÉVOA: uma faixa de névoa no meio do caminho das setas (cada seção tem a sua densidade; errar engrossa).
-- GOTA: nota azul; acertou = a Helena pinga a gota da cura, um zumbi lá embaixo vira folião de novo, a névoa abre e a vida sobe.
-- Sinos (a horda CORRE pra passarela), Nuvem (a neblina do extintor do Baltazar desce), Arco (o arco-íris: todo mundo curado).
local BGX, BGY = __BGX__, __BGY__
local SFZ = 0.75   -- a esplanada (e os zumbis lá embaixo) rola mais devagar que a passarela
local plat = {}
local especial = {}
local base = {}
local zumbis = {}
local nZ = 0
local nP = 0
local t = 0
local dens = 0
local neb = 0
local extra = 0
local limpa = 0
local curados = 0
local nuvem = false
local arco = false
local acordou = false
local puffAte = 0
local DIFM = 1
local TIPOS = {'abada', 'pirata', 'marinheiro'}
-- vagas dos zumbis lá embaixo (x e o pé, na imagem): atrás do vidro do guarda-corpo e no fundo
local VAGAS = {{x = 960, y = 1010}, {x = 1110, y = 925}, {x = 1590, y = 1045}, {x = 1610, y = 880}, {x = 2000, y = 1000}, {x = 2040, y = 860},
	{x = 2450, y = 965}, {x = 2620, y = 1050}, {x = 2720, y = 885}, {x = 1260, y = 835}, {x = 1880, y = 820}, {x = 2310, y = 825}, {x = 800, y = 905}, {x = 2860, y = 1000}}

local function escala(y) return 0.37 * (y - 640) * 1.3 / 406 end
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

local function camada(nome, x, y, sf, luzes, meia)
	for _, luz in ipairs(luzes) do
		local tag = nome .. '_' .. luz
		makeLuaSprite(tag, 'qfc/gota_' .. nome .. '_' .. luz, BGX + x, BGY + y)
		if meia then scaleObject(tag, 2, 2); updateHitbox(tag) end
		setScrollFactor(tag, sf, sf)
		if luz == 'cura' then setProperty(tag .. '.alpha', 0) end
		addLuaSprite(tag, false)
	end
end

-- um zumbi (ou folião, depois de curado) lá embaixo na esplanada
local function poe(z)
	local e = escala(z.y)
	scaleObject(z.tag, e, e)
	setProperty(z.tag .. '.x', px(z.x) - 210 * e)
	setProperty(z.tag .. '.y', py(z.y) - 552 * e - (z.pulo or 0))
end
local function sprite(tag, img)
	makeAnimatedLuaSprite(tag, 'qfc/' .. img, 0, 0)
	addAnimationByPrefix(tag, 'danceLeft', img .. ' danceLeft', 24, false)
	addAnimationByPrefix(tag, 'danceRight', img .. ' danceRight', 24, false)
	setScrollFactor(tag, SFZ, SFZ)
	addLuaSprite(tag, false)
	setObjectOrder(tag, getObjectOrder('nevoa_sol'))
	playAnim(tag, 'danceLeft', true)
end
local function novoZumbi(v, longe)
	nZ = nZ + 1
	local tipo = TIPOS[getRandomInt(1, #TIPOS)]
	local vg = VAGAS[v]
	local z = {tag = 'zb' .. nZ, tipo = tipo, vaga = v, k = 0, atraso = 0}
	z.x0 = vg.x + getRandomFloat(-260, 260); z.y0 = getRandomFloat(690, 750); z.x1 = vg.x; z.y1 = vg.y
	if longe then z.estado = 'longe'; z.x = z.x0; z.y = z.y0 else z.estado = 'corre'; z.x = z.x0; z.y = z.y0 end
	sprite(z.tag, 'zumbi_' .. tipo)
	setProperty(z.tag .. '.animation.timeScale', longe and 0.5 or 1.6)
	zumbis[v] = z
	poe(z)
	return z
end
local function correm(espalha)
	for v, z in pairs(zumbis) do
		if z.estado == 'longe' then z.estado = 'corre'; z.k = 0; z.atraso = getRandomFloat(0, espalha or 2.4); setProperty(z.tag .. '.animation.timeScale', 1.6) end
	end
end

local function particula(img, x, y, dx, dy, dur, esc, ang, cam, sfp)
	nP = nP + 1; local tag = 'pt' .. nP
	makeLuaSprite(tag, 'qfc/' .. img, x, y)
	scaleObject(tag, esc, esc)
	if cam then setObjectCamera(tag, cam) end
	if sfp then setScrollFactor(tag, sfp, sfp) end
	addLuaSprite(tag, true)
	doTweenX(tag .. 'X', tag, x + dx, dur, 'quadOut'); doTweenY(tag .. 'Y', tag, y + dy, dur, 'quadOut')
	doTweenAngle(tag .. 'R', tag, ang or 0, dur, 'linear'); doTweenAlpha(tag .. 'A', tag, 0, dur, 'quadIn')
	return tag
end

-- a cura: fumacinha branca, brilhos, e o zumbi vira folião (mesma fantasia) dançando
local function cura(z, forte)
	if z == nil or z.estado == 'curado' or z.estado == 'sai' then return end
	local cx, cy, e = px(z.x), py(z.y) - 250 * escala(z.y), escala(z.y)
	for i = 1, (forte and 9 or 6) do
		local tg = particula('gota_puff', cx - 64, cy - 64, getRandomFloat(-160, 160) * e * 2, getRandomFloat(-200, 40) * e * 2, 1.1, getRandomFloat(0.8, 1.6) * e * 2.2, 0, nil, SFZ)
		setObjectOrder(tg, getObjectOrder('passarela_sol'))
	end
	for i = 1, 5 do
		local tg = particula('gota_brilho', cx - 32, cy - 32, getRandomFloat(-220, 220) * e * 2, getRandomFloat(-260, 0) * e * 2, 0.9, getRandomFloat(0.4, 0.9), getRandomFloat(-180, 180), nil, SFZ)
		setObjectOrder(tg, getObjectOrder('passarela_sol'))
	end
	removeLuaSprite(z.tag, true)
	nZ = nZ + 1; z.tag = 'fo' .. nZ
	sprite(z.tag, 'foliao_' .. z.tipo)
	z.estado = 'curado'; z.batidas = 0; z.pulo = 0
	setProperty(z.tag .. '.animation.timeScale', 1)
	poe(z)
	curados = curados + 1
end

-- a gota: cai do tubinho da Helena até a cabeça do zumbi lá embaixo (a esplanada rola diferente: corrige pelo scroll)
local pendentes = {}
local function pinga(z)
	if z == nil then return end
	z.alvo = true
	nP = nP + 1; local tag = 'gp' .. nP
	local x0, y0 = getMidpointX('dad') + 110, getMidpointY('dad') - 170
	local sx, sy = getProperty('camGame.scroll.x'), getProperty('camGame.scroll.y')
	local x1 = px(z.x) + (1 - SFZ) * sx - 30
	local y1 = py(z.y) - 300 * escala(z.y) + (1 - SFZ) * sy
	makeLuaSprite(tag, 'qfc/gota_pingo', x0, y0); scaleObject(tag, 0.8, 0.8); addLuaSprite(tag, true)
	doTweenX(tag .. 'X', tag, x1, 0.38, 'linear'); doTweenY(tag .. 'Y', tag, y1, 0.38, 'quadIn')
	pendentes[tag] = z
	runTimer(tag, 0.38)
end
local function alvoGota()
	local lista = {}
	for v, z in pairs(zumbis) do if z.estado == 'espera' and not z.alvo then table.insert(lista, z) end end
	if #lista == 0 then for v, z in pairs(zumbis) do if z.estado == 'corre' and not z.alvo then table.insert(lista, z) end end end
	if #lista == 0 then return nil end
	return lista[getRandomInt(1, #lista)]
end

local function onda()   -- a onda dos sinos saindo da torre
	for i = 0, 2 do
		nP = nP + 1; local tag = 'on' .. nP
		makeLuaSprite(tag, 'qfc/gota_onda', px(2330) - 128, py(176) - 128); setScrollFactor(tag, 0.5, 0.5); addLuaSprite(tag, false)
		setObjectOrder(tag, getObjectOrder('basilica_cura') + 1)
		scaleObject(tag, 0.3, 0.3); setProperty(tag .. '.alpha', 0)
		runTimer(tag .. 'v', 0.01 + i * 0.28)
	end
end

function onCreate()
	camada('ceu', __X_ceu__, __Y_ceu__, 0.3, {'sol', 'cura'})
	camada('basilica', __X_basilica__, __Y_basilica__, 0.5, {'sol', 'cura'})
	camada('esplanada', __X_esplanada__, __Y_esplanada__, SFZ, {'sol', 'cura'})
	camada('nevoa', __X_nevoa__, __Y_nevoa__, 0.8, {'sol'}, true); setProperty('nevoa_sol.alpha', 0)
	camada('arco', __X_arco__, __Y_arco__, 0.8, {'sol'}, true); setProperty('arco_sol.alpha', 0)
	camada('passarela', __X_passarela__, __Y_passarela__, 1, {'sol', 'cura'})
__PLATEIA__
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'bf-qfc-dead')
	DIFM = ({0.6, 0.8, 1.0})[(difficulty or 1) + 1] or 1
end

function onCreatePost()
	for _, c in ipairs({'boyfriend', 'gf', 'dad'}) do base[c] = {getProperty(c .. '.x'), getProperty(c .. '.y')} end
	base.nevoaX = getProperty('nevoa_sol.x')
	for v = 1, #VAGAS do novoZumbi(v, true) end
	-- a névoa no caminho das setas (duas faixas, andando pra lados opostos)
	for i, nm in ipairs({'neblina', 'neblina2'}) do
		makeLuaSprite(nm, 'qfc/gota_neblina', -210, 160 + (i - 1) * 30); setObjectCamera(nm, 'hud'); setProperty(nm .. '.alpha', 0)
		if i == 2 then setProperty(nm .. '.flipX', true) end
		addLuaSprite(nm, true)
	end
	-- o calorão (39 °C): um brilho quente por cima do cenário que some quando vem a cura
	makeLuaSprite('calor', '', -500, -400); makeGraphic('calor', 2400, 1600, 'FFB870'); setScrollFactor('calor', 0, 0); setBlendMode('calor', 'add')
	setProperty('calor.alpha', 0.07); addLuaSprite('calor', true)
	makeLuaSprite('falaBox', '', 140, 545); makeGraphic('falaBox', 1000, 52, '3a1a2e'); setObjectCamera('falaBox', 'other'); setProperty('falaBox.alpha', 0); addLuaSprite('falaBox', true)
	makeLuaText('falaTxt', '', 980, 150, 556); setTextSize('falaTxt', 26); setTextColor('falaTxt', 'F7B6CF'); setTextBorder('falaTxt', 2, '000000')
	setObjectCamera('falaTxt', 'other'); setProperty('falaTxt.alpha', 0); addLuaText('falaTxt')
	makeLuaText('curaTxt', '', 320, 950, 640); setTextSize('curaTxt', 22); setTextColor('curaTxt', '9ED8FF'); setTextBorder('curaTxt', 2, '000000')
	setTextAlignment('curaTxt', 'left'); setObjectCamera('curaTxt', 'hud'); addLuaText('curaTxt')
end

function onUpdate(e)
	t = t + e
	-- os zumbis lá embaixo
	for v, z in pairs(zumbis) do
		if z.estado == 'corre' then   -- regra 3: no calor eles CORREM (do fundo da esplanada até o pé da passarela)
			if z.atraso > 0 then z.atraso = z.atraso - e
			else
				z.k = math.min(1, z.k + e / 1.3)
				local k = z.k * (2 - z.k)
				z.x = z.x0 + (z.x1 - z.x0) * k; z.y = z.y0 + (z.y1 - z.y0) * k; z.pulo = math.abs(math.sin(t * 16 + v)) * 14 * escala(z.y)
				poe(z)
				if z.k >= 1 then z.estado = 'espera'; z.pulo = 0; setProperty(z.tag .. '.animation.timeScale', nuvem and 0.6 or 1.25); poe(z) end
			end
		elseif z.estado == 'longe' then
			z.x = z.x0 + math.sin(t * 0.5 + v) * 20; poe(z)
		elseif z.estado == 'sai' then   -- o folião curado vai embora pro fundo (e chega outro zumbi correndo)
			z.k = math.min(1, z.k + e / 2.2)
			z.x = z.x1 + (z.x0 - z.x1) * z.k; z.y = z.y1 + (z.y0 - z.y1) * z.k
			poe(z); setProperty(z.tag .. '.alpha', 1 - z.k)
			if z.k >= 1 then removeLuaSprite(z.tag, true); zumbis[v] = nil end
		end
	end
	-- a névoa das setas: densidade da seção x dificuldade + o que os erros engrossaram; a Gota abre por 2 compassos
	extra = math.max(0, extra - e * 0.035)
	local alvo = math.min(0.82, dens * DIFM + extra)
	if limpa > 0 then limpa = limpa - e; alvo = alvo * 0.1 end
	neb = neb + (alvo - neb) * math.min(1, e * 2.5)
	setProperty('neblina.alpha', neb); setProperty('neblina2.alpha', neb * 0.7)
	setProperty('neblina.x', -210 + math.sin(t * 0.37) * 200); setProperty('neblina2.x', -210 - math.sin(t * 0.29 + 1) * 200)
	-- a nuvem do extintor anda devagar por cima da esplanada; soltando fumacinha
	setProperty('nevoa_sol.x', base.nevoaX + math.sin(t * 0.25) * 90)
	if nuvem and not arco then
		puffAte = puffAte - e
		if puffAte <= 0 then
			puffAte = 0.12
			local tg = particula('gota_puff', px(getRandomFloat(700, 2900)), py(getRandomFloat(820, 1060)), getRandomFloat(-90, 90), -getRandomFloat(60, 160), 2.2, getRandomFloat(1.5, 3.0), 0, nil, SFZ)
			setObjectOrder(tg, getObjectOrder('passarela_sol')); setProperty(tg .. '.alpha', 0.55)
		end
	end
	if not arco then setProperty('calor.alpha', 0.06 + 0.025 * math.sin(t * 2.1)) end
	if curados > 0 then setTextString('curaTxt', string.format('CURADOS: %d', curados)) end
end

local function toca(n, a) playAnim(n, a, true); especial[n] = a end
function onBeatHit()
	local lado = (curBeat % 2 == 0) and 'danceLeft' or 'danceRight'
	for _, n in ipairs(plat) do
		if especial[n] == nil or getProperty(n .. '.animation.curAnim.finished') then especial[n] = nil; playAnim(n, lado, true) end
	end
	for v, z in pairs(zumbis) do
		if z.estado ~= 'sai' then playAnim(z.tag, lado, true) end
		if z.estado == 'curado' and not arco then   -- dança 8 tempos curado e vai embora; outro zumbi vem correndo pro lugar
			z.batidas = z.batidas + 1
			if z.batidas >= 8 then z.estado = 'sai'; z.k = 0 end
		end
	end
	if acordou and not arco and curBeat % 2 == 0 then
		for v = 1, #VAGAS do if zumbis[v] == nil then local z = novoZumbi(v, false); z.atraso = 0; break end end
	end
end

function goodNoteHit(id, dir, tipo, sustain)
	if sustain then return end
	if tipo == 'Gota' then
		playAnim('dad', 'gota', true); setProperty('dad.specialAnim', true)
		playSound('qfc/gota_cura', 0.55)
		pinga(alvoGota())
		limpa = 3.0; extra = 0
		cameraFlash('game', 'BFE6FF', 0.18, true); triggerEvent('Add Camera Zoom', '0.03', '0.02')
		toca(plat[getRandomInt(1, #plat)], 'hey')
		if getRandomInt(0, 1) == 0 then playAnim('gf', 'cheer', true) end
	end
end
function noteMiss(id, dir, tipo, sustain)
	if tipo == 'Gota' then
		extra = math.min(0.5, extra + 0.18); cameraFlash('other', 'C8E6FF', 0.3, true)
		for _, n in ipairs(plat) do toca(n, 'medo') end
	else
		extra = math.min(0.5, extra + 0.045)
		toca(plat[getRandomInt(1, #plat)], 'medo')
	end
end

local function legendaFala(tx)
	local longa = #tx > 58
	setTextSize('falaTxt', longa and 22 or 26); setTextString('falaTxt', tx)
	setGraphicSize('falaBox', 1000, longa and 64 or 52); updateHitbox('falaBox')
	setProperty('falaTxt.alpha', 1); setProperty('falaBox.alpha', 0.75)
end
function onEvent(nome, v1, v2)
	if nome == 'Nevoa' then dens = tonumber(v1) or 0
	elseif nome == 'Sinos' then   -- os sinos da Basílica: a onda sai da torre e a horda vira pra passarela (e corre)
		onda(); cameraShake('game', 0.004, 0.5)
		if not acordou then acordou = true; correm(2.4)
		else for _, z in pairs(zumbis) do if z.estado == 'espera' then z.pulo = 0 end end end
		if arco then for _, n in ipairs(plat) do toca(n, 'hey') end else for _, n in ipairs(plat) do toca(n, 'medo') end end
	elseif nome == 'Nuvem' then   -- o Baltazar abre o esguicho de neblina do extintor: a nuvem desce sobre a esplanada
		nuvem = true
		doTweenAlpha('nevoaIn', 'nevoa_sol', 0.6, 2.5, 'quadOut')
		toca('baltazar', 'hey'); cameraFlash('game', 'FFFFFF', 0.4, true)
		for _, z in pairs(zumbis) do if z.estado == 'espera' then setProperty(z.tag .. '.animation.timeScale', 0.6) end end
	elseif nome == 'Arco' then   -- o sol bate na neblina: arco-íris, luz da cura, e todo mundo lá embaixo é curado
		arco = true
		doTweenAlpha('arcoIn', 'arco_sol', 1, 3.0, 'quadOut'); setProperty('defaultCamZoom', 0.72) doTweenAlpha('nevoaOut', 'nevoa_sol', 0, 4.0, 'quadIn'); doTweenAlpha('calorOut', 'calor', 0, 2.0, 'quadIn')
		for _, c in ipairs({'ceu', 'basilica', 'esplanada', 'passarela'}) do
			doTweenAlpha(c .. 'C', c .. '_cura', 1, 2.5, 'quadOut'); doTweenAlpha(c .. 'S', c .. '_sol', 0, 2.5, 'quadIn')
		end
		cameraFlash('game', 'FFFFFF', 0.8, true); playSound('qfc/gota_cura', 0.8)
		local i = 0
		for v, z in pairs(zumbis) do
			if z.estado == 'espera' or z.estado == 'corre' or z.estado == 'longe' then i = i + 1; z.alvo = true; runTimer('arcoCura' .. v, 0.15 * i) end
			if z.estado == 'sai' then z.estado = 'curado'; z.k = 0; z.x = z.x1; z.y = z.y1; poe(z); setProperty(z.tag .. '.alpha', 1) end
		end
		for _, n in ipairs(plat) do toca(n, 'hey') end
		playAnim('gf', 'cheer', true)
	elseif nome == 'Fala' then
		legendaFala('DRA. HELENA: ' .. v1)
		cancelTimer('falaSome'); runTimer('falaSome', tonumber(v2) or 2.5)
		if getProperty('dad.animation.curAnim.name') == 'idle' then playAnim('dad', 'singUP', true) end
	elseif nome == 'Hey!' then for _, n in ipairs(plat) do toca(n, 'hey') end
	end
end

function onTweenCompleted(tag)
	if (tag:sub(1, 2) == 'pt' or tag:sub(1, 2) == 'on') and tag:sub(-1) == 'A' then removeLuaSprite(tag:sub(1, -2), true); removeLuaText(tag:sub(1, -2), true) end
end

-- cutscene (Story Mode, só na primeira tentativa): meio-dia, os sinos chamam a horda, eles correm no calor;
-- a Helena mostra o remédio (uma gota cura um), o Baltazar abre a neblina, e o BF acha que é efeito do show.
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
		setProperty('isCameraOnForcedPos', true); setProperty('camFollow.x', px(1950)); setProperty('camFollow.y', py(80)); setProperty('camGame.zoom', 0.75)
		for i, tm in ipairs({0.8, 4.6, 8.2, 12.4, 14.6, 16.6, 20.2, 22.2}) do runTimer('c' .. i, tm) end
		return Function_Stop
	end
	return Function_Continue
end
function onTimerCompleted(tag)
	if pendentes[tag] then   -- a gota chegou na cabeça do zumbi
		local z = pendentes[tag]; pendentes[tag] = nil
		removeLuaSprite(tag, true); cura(z, false)
	elseif tag:sub(1, 8) == 'arcoCura' then cura(zumbis[tonumber(tag:sub(9))], true)
	elseif tag:sub(1, 2) == 'on' and tag:sub(-1) == 'v' then
		local o = tag:sub(1, -2); setProperty(o .. '.alpha', 1)
		doTweenX(o .. 'SX', o .. '.scale', 3.2, 1.6, 'quadOut'); doTweenY(o .. 'SY', o .. '.scale', 3.2, 1.6, 'quadOut'); doTweenAlpha(o .. 'A', o, 0, 1.6, 'quadIn')
	elseif tag == 'falaSome' then doTweenAlpha('flA', 'falaTxt', 0, 0.3, 'quadIn'); doTweenAlpha('fbA', 'falaBox', 0, 0.3, 'quadIn')
	elseif tag == 'c1' then
		legenda('(meio-dia em Aparecida, 39 graus: os sinos da Basilica tocam... e a horda inteira vira pra passarela)', 'FFE9A8')
		playSound('qfc/gota_sinos', 1); onda(); cameraShake('game', 0.004, 0.8)
		acordou = true; correm(2.2)
		doTweenY('cdesce', 'camFollow', py(900), 3.4, 'sineInOut'); doTweenZoom('zdesce', 'camGame', 0.85, 3.4, 'sineInOut')
	elseif tag == 'c2' then foco('toninho', 1.0); legenda('TONINHO: Regra dois! Eles seguem o som mais alto!', 'F2A81D'); playSound('qfc/toninho_regra2', 1); toca('toninho', 'medo')
	elseif tag == 'c3' then foco('dad', 0.95, 160); legenda('DRA. HELENA: Nesse calor, eles nao andam... Eles CORREM.', 'F7B6CF'); playSound('qfc/helena_correm', 1); playAnim('dad', 'singLEFT', true)
		for _, n in ipairs(plat) do toca(n, 'medo') end
	elseif tag == 'c4' then foco('dad', 1.05, 160); legenda('DRA. HELENA: E doenca tem remedio... e o remedio ta aqui.', 'F7B6CF'); playSound('qfc/helena_remedio', 1); playAnim('dad', 'singUP', true)
	elseif tag == 'c5' then   -- uma gota só, e um zumbi lá embaixo vira gente de novo
		foco('dad', 0.85, 300, 120); playAnim('dad', 'gota', true); setProperty('dad.specialAnim', true); playSound('qfc/gota_cura', 0.8)
		pinga(alvoGota()); limpa = 3
	elseif tag == 'c6' then foco('baltazar', 1.0); legenda('SGT. BALTAZAR: Nunca se sabe quando vai precisar de uma nuvem.', 'E8302A'); playSound('qfc/baltazar_nuvem', 1)
		toca('baltazar', 'hey'); playSound('qfc/gota_spray', 0.8); doTweenAlpha('nevoaCut', 'nevoa_sol', 0.45, 1.2, 'quadOut')
	elseif tag == 'c7' then foco('boyfriend', 0.95, -160); legenda('BF: bip bop! (ele acha que a neblina e efeito do show)', '31B0D1'); playSound('qfc/bf_gota_bip', 1)
		playAnim('boyfriend', 'hey', true); playAnim('gf', 'cheer', true); for _, n in ipairs(plat) do toca(n, 'hey') end
		doTweenAlpha('nevoaCut2', 'nevoa_sol', 0, 1.5, 'quadIn')
	elseif tag == 'c8' then
		liberado = true; setProperty('legenda.alpha', 0)
		doTweenZoom('zvolta', 'camGame', 0.8, 0.5, 'quadInOut')
		doTweenY('fa2', 'faixaA', -80, 0.4, 'quadIn'); doTweenY('fb2', 'faixaB', 720, 0.4, 'quadIn'); doTweenAlpha('hudv', 'camHUD', 1, 0.5, 'linear')
		setProperty('isCameraOnForcedPos', false); startCountdown()
	end
end
'''
for k, (x0, y0) in CAMG.items(): lua = lua.replace(f'__X_{k}__', str(x0)).replace(f'__Y_{k}__', str(y0))
lua = lua.replace('__PLATEIA__', lua_plat_g).replace('__BGX__', str(BGX)).replace('__BGY__', str(BGY))
lua = lua.replace('__FORCAR__', 'true' if os.environ.get('QFC_TESTE_CUTSCENE') else 'false')
assert '__' not in lua.replace('__index', ''), [l for l in lua.split('\n') if '__' in l][:3]
txt(lua, 'stages', 'passarela.lua')

# nota GOTA (a gota da cura): pele própria (azul-água com a gotinha); acertar dá bastante vida, errar tira mais
txt('''-- Gota: a gota da cura da Dra. Helena. Acertou = um zumbi la embaixo vira folião de novo e a nevoa abre; errou = a nevoa engrossa.
function onCreate()
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'Gota' then
			setPropertyFromGroup('unspawnNotes', i, 'texture', 'noteSkins/NOTE_assets-gota')
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.enabled', false)
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.r', getColorFromHex('2E9BFF'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.g', getColorFromHex('E6F8FF'))
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.b', getColorFromHex('0A2A5A'))
			if not getPropertyFromGroup('unspawnNotes', i, 'isSustainNote') then
				setPropertyFromGroup('unspawnNotes', i, 'hitHealth', 0.08)
				setPropertyFromGroup('unspawnNotes', i, 'missHealth', 0.12)
			end
		end
	end
end
''', 'custom_notetypes', 'Gota.lua')

# ---- semana 2 "Dutra": Saudade -> Frigideira -> Uma Gota (Zona VIP vem depois) ----
js({'songs': [['Saudade', 'mari-qfc', [31, 111, 74]], ['Frigideira', 'zefa-qfc', [47, 143, 208]], ['Uma Gota', 'helena-qfc', [199, 107, 143]]],
    'weekCharacters': ['mari-qfc', 'bf-qfc', 'gf-qfc'], 'weekBackground': 'serra',
    'weekBefore': 'qfc', 'storyName': 'BF vs Mari, Vo Zefa e Dra. Helena - pela Dutra', 'weekName': 'Semana 2: Dutra', 'freeplayColor': [31, 111, 74],
    'startUnlocked': True, 'hiddenUntilUnlocked': False, 'hideStoryMode': False, 'hideFreeplay': False, 'difficulties': ''}, 'weeks', 'qfc-dutra.json')
