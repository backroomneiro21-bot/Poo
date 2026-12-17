# bloco da música 7 "Zona VIP" (Coach Valdo, a FINAL) — executado no fim do monta_mod.py (exec), usa as funções e variáveis de lá:
# p, js, txt, ogg, copia_sheet, menu, B, RAIZ, AQUI, EXT, BG, POS, ESC, pos, np, sf, Image
# A nova ZONA SEGURA VIP do Valdo, num shopping na entrada de São Paulo, domingo 18h. Palco do "Valdo Summit" no átrio;
# atrás, a fachada de vidro e, lá fora, a horda batendo. 3 minutos, 10 seções com ritmos diferentes, 3 cutscenes no meio.
# MECÂNICAS:
#   - PIX FALSO: notas douradas com "R$" no lado do BF. Não pode apertar: apertou = "−R$ 9.999", perde vida, o Valdo ri.
#   - SPRAY ZUMBI ZERO: quando o Valdo acerta uma nota Spray (verde), ele borrifa e uma nuvem verde com purpurina
#     cobre 1 ou 2 setas do BF por uns segundos.
#   - SOM DO SHOPPING: da fase 3 até o fim do clímax, cada nota do Valdo puxa um pouco da vida (nunca mata) e as caixas pulsam.
#   - A PORTA: a horda bate mais forte quando o jogador erra; o vidro trinca em 3 estágios (um por cutscene) e quebra no fim.
#   - TOM: depois do apagão a música sobe de Si menor pra Dó menor e a luz vira alarme vermelho.
# CUTSCENES: abertura (Story Mode), Corte 1 "O Som do Shopping", Corte 2 "O Helicóptero", Corte 3 "Apagão" (sempre, fazem parte
# da música) e o FINAL (Story Mode): a horda entra atrás do BF, atropela o Valdo, o helicóptero foge, "Chat... UM MILHÃO.",
# "Entrega concluída ★★★★★" e os créditos.
ZV_ = os.path.join(B, 'musica_zonavip')
for n in ['Inst', 'Voices-Player', 'Voices-Opponent']: ogg(os.path.join(ZV_, n + '.wav'), ('songs', 'zona-vip', n + '.ogg'))
subprocess.run([sys.executable, os.path.join(AQUI, 'chart_zonavip.py'), os.path.dirname(p('data', 'zona-vip', 'x'))], check=True)
MZ = json.load(open(os.path.join(ZV_, 'notas.json')))

# ---- sprites novos da final ----
for n in ['toninho_ferido', 'kaique_ferido', 'baltazar_ferido', 'zefa_ferido', 'mari_ferido', 'helena_ferido', 'horda_roupao', 'horda_polo', 'horda_abada',
          'horda_turista', 'vip_roupao', 'vip_polo', 'brutus', 'valdo_cenas']:
    copia_sheet(n, ('images', 'qfc', n))
copia_sheet('gf-vip', ('images', 'characters', 'gf-vip'))
js(base('gf-vip', 'gf-qfc', [168, 53, 42], False, ESC['gf-qfc'], [0, 0],
        [anim('danceLeft', 'gf-vip danceLeft'), anim('danceRight', 'gf-vip danceRight'), anim('cheer', 'gf-vip cheer'), anim('sad', 'gf-vip sad', True),
         anim('hairBlow', 'gf-vip hairBlow', True), anim('hairFall', 'gf-vip hairFall')]), 'characters', 'gf-vip.json')

# ---- camadas do cenário (recorta o que tem desenho) e as peças ----
CENZ = os.path.join(RAIZ, 'cenario', 'zonavip'); CAMZ = {}
for cam in ['fora', 'vidro', 'vidro_quebrado', 'grade', 'palco', 'frente']:
    im = Image.open(os.path.join(CENZ, cam + '.png')).convert('RGBA')
    bb = (0, 0, 3300, 1300) if cam == 'fora' else im.getchannel('A').getbbox()
    bb = (max(0, bb[0] - 2), max(0, bb[1] - 2), min(3300, bb[2] + 2), min(1500, bb[3] + 2))
    im.crop(bb).save(p('images', 'qfc', f'zv_{cam}.png')); CAMZ[cam] = bb[:2]
for pc in ['caixa', 'mesa', 'fader', 'trinca1', 'trinca2', 'trinca3', 'heli', 'rotor', 'feixe', 'nota', 'celular', 'caco', 'luz', 'faisca']:
    shutil.copy(os.path.join(CENZ, pc + '.png'), p('images', 'qfc', f'zv_{pc}.png'))
# a nuvem do spray ZUMBI ZERO (verde, com purpurina) que cobre as setas
from PIL import ImageDraw, ImageFilter, ImageFont
_rz = np.random.default_rng(77)
def nuvem_spray(w=330, h=330):
    y, x = np.mgrid[0:h, 0:w]; a = np.zeros((h, w))
    for _ in range(14):
        cx, cy, r = _rz.uniform(0.25, 0.75) * w, _rz.uniform(0.3, 0.72) * h, _rz.uniform(0.16, 0.3) * w
        a = np.maximum(a, np.clip(1 - ((x - cx) ** 2 + (y - cy) ** 2) / r ** 2, 0, 1) ** 0.6)
    ru = np.array(Image.fromarray((_rz.random((h // 10, w // 10)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)) / 255
    a = np.clip(a * (0.75 + 0.35 * ru), 0, 1)
    rgb = np.stack([70 + 60 * ru, 205 + 40 * ru, 95 + 50 * ru], -1)
    im = Image.fromarray(np.dstack([rgb, a * 235]).clip(0, 255).astype(np.uint8), 'RGBA').filter(ImageFilter.GaussianBlur(4)); d = ImageDraw.Draw(im)
    for _ in range(46):   # a purpurina
        px_, py_ = _rz.uniform(0.2, 0.8) * w, _rz.uniform(0.25, 0.75) * h
        if a[int(py_), int(px_)] < 0.5: continue
        cor = [(255, 120, 210), (255, 225, 90), (255, 255, 255), (140, 255, 230)][_rz.integers(4)]; s = _rz.uniform(2, 5)
        d.polygon([(px_, py_ - s * 2), (px_ + s * 0.6, py_), (px_, py_ + s * 2), (px_ - s * 0.6, py_)], fill=cor + (255,)); d.polygon([(px_ - s * 2, py_), (px_, py_ - s * 0.6), (px_ + s * 2, py_), (px_, py_ + s * 0.6)], fill=cor + (255,))
    return im
nuvem_spray().save(p('images', 'qfc', 'zv_nuvem.png'))
an = Image.new('RGBA', (256, 256)); d = ImageDraw.Draw(an)   # a onda de som saindo das caixas
d.ellipse((10, 10, 246, 246), outline=(255, 200, 255, 220), width=9); d.ellipse((26, 26, 230, 230), outline=(255, 255, 255, 90), width=4)
an.filter(ImageFilter.GaussianBlur(1.5)).save(p('images', 'qfc', 'zv_onda.png'))

# ---- as notas especiais: a pele de seta do Psych pintada (dourada com "R$" / verde com purpurina) ----
PSY = '/opt/psych/PsychEngine/assets/shared/images/noteSkins/NOTE_assets'
if os.path.exists(PSY + '.png'):
    import re
    at = np.array(Image.open(PSY + '.png').convert('RGBA')).astype(float) / 255
    cor = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    xml = open(PSY + '.xml').read(); FONTE = os.path.join(RAIZ, '..', 'engine3d', 'LilitaOne.ttf')
    def pele(nome, r_, g_, b_, marca):
        rgb = np.minimum(at[..., :1] * cor(r_) + at[..., 1:2] * cor(g_) + at[..., 2:3] * cor(b_), 1)
        sk = Image.fromarray((np.dstack([rgb, at[..., 3:]]) * 255).astype(np.uint8), 'RGBA'); d = ImageDraw.Draw(sk)
        for nm in ('purple0000', 'blue0000', 'green0000', 'red0000'):
            m = re.search(rf'name="{nm}" x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"', xml); x0, y0, w0, h0 = map(int, m.groups())
            marca(d, x0 + w0 / 2 + 1, y0 + h0 / 2 + 2, w0)
        os.makedirs(os.path.dirname(p('images', 'noteSkins', 'x')), exist_ok=True)
        sk.save(p('images', 'noteSkins', f'NOTE_assets-{nome}.png')); shutil.copy(PSY + '.xml', p('images', 'noteSkins', f'NOTE_assets-{nome}.xml'))
    def marca_pix(d, cx, cy, w0):
        f = ImageFont.truetype(FONTE, int(w0 * 0.36))
        d.text((cx, cy), 'R$', font=f, anchor='mm', fill='#fff8d8', stroke_width=6, stroke_fill='#5a3a08')
    def marca_spray(d, cx, cy, w0):
        r = w0 * 0.17
        for k, (dx, dy, s) in enumerate([(0, 0, 1), (-0.55, -0.6, 0.45), (0.6, -0.45, 0.4), (0.5, 0.65, 0.35), (-0.6, 0.55, 0.38)]):
            x, y, rr_ = cx + dx * r * 1.6, cy + dy * r * 1.6, r * s
            for c_, e_ in (('#0a4a1a', 5), ('#ffffff' if k == 0 else ['#ff7ad0', '#ffe14a', '#ffffff', '#8affe0'][k - 1], 0)):
                d.polygon([(x, y - rr_ * 1.6 - e_), (x + rr_ * 0.45 + e_ * 0.6, y), (x, y + rr_ * 1.6 + e_), (x - rr_ * 0.45 - e_ * 0.6, y)], fill=c_)
                d.polygon([(x - rr_ * 1.6 - e_, y), (x, y - rr_ * 0.45 - e_ * 0.6), (x + rr_ * 1.6 + e_, y), (x, y + rr_ * 0.45 + e_ * 0.6)], fill=c_)
    pele('pix', 'E8B83A', 'FFF0B0', '5A3A08', marca_pix)
    pele('spray', '2AD05A', 'E0FFE8', '0A4A1A', marca_spray)

# ---- sons ----
def som_zv(nome, x):
    w = os.path.join(ZV_, nome + '.wav'); sf.write(w, x.astype(np.float32), 44100); ogg(w, ('sounds', 'qfc', nome + '.ogg'))
def le_zv(src, de=0, ate=None):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(RAIZ, '..', src), '-ar', '44100', '-ac', '1', '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    x = x[int(de * 44100):int(ate * 44100) if ate else None]; f = int(0.01 * 44100); x[:f] *= np.linspace(0, 1, f); x[-3 * f:] *= np.linspace(1, 0, 3 * f); return x
def norm_zv(x, k=0.85): return x / (np.abs(x).max() + 1e-9) * k
V01 = 'fnf/vozes_mod/valdo01.mp3'
som_zv('zv_bemvindo', norm_zv(le_zv(V01, 0.04, 1.85)))      # "Bem-vindo à Zona VIP!"
som_zv('zv_seguro', norm_zv(le_zv(V01, 2.1, 4.05)))         # "Aqui é tudo seguro. TUDO!"
som_zv('zv_pix', norm_zv(le_zv(V01, 4.49, 7.0)))            # "Ingresso no Pix, meu querido... sem fila!"
som_zv('zv_risada', norm_zv(le_zv(V01, 7.3, 7.75), 0.75))   # a risada falsa (quando o jogador aperta um Pix Falso)
from scipy import signal as _ssz
_gz = np.random.default_rng(5)
def _kaching():   # caixa registradora: a gaveta, o sino e as moedas
    n = int(0.9 * 44100); t = np.arange(n) / 44100; x = np.zeros(n)
    b_, a_ = _ssz.butter(2, [300 / 22050, 1600 / 22050], 'band'); k = int(0.06 * 44100)
    x[:k] += _ssz.lfilter(b_, a_, _gz.standard_normal(k)) * np.exp(-np.arange(k) / 44100 * 60) * 0.8
    i = int(0.07 * 44100); tt = t[:n - i]
    x[i:] += (np.sin(2 * np.pi * 2637 * tt) + 0.6 * np.sin(2 * np.pi * 3520 * tt) + 0.3 * np.sin(2 * np.pi * 5274 * tt)) * np.exp(-tt * 5) * (1 - np.exp(-tt * 3000)) * 0.5
    b_, a_ = _ssz.butter(2, [3000 / 22050, 9000 / 22050], 'band')
    for j in range(7):
        i = int((0.1 + 0.05 * j + _gz.uniform(0, 0.03)) * 44100); m = int(0.05 * 44100)
        if i + m < n: x[i:i + m] += _ssz.lfilter(b_, a_, _gz.standard_normal(m)) * np.exp(-np.arange(m) / 44100 * 90) * 0.35
    return x
som_zv('zv_kaching', norm_zv(_kaching(), 0.7))
def _bate():   # a horda batendo no vidro (pancada grave + o vidro tremendo)
    n = int(0.5 * 44100); t = np.arange(n) / 44100
    x = np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 30)) * t) * np.exp(-t * 18)
    b_, a_ = _ssz.butter(2, [1800 / 22050, 6000 / 22050], 'band')
    return x + _ssz.lfilter(b_, a_, _gz.standard_normal(n)) * np.exp(-t * 14) * 0.25 * (1 + 0.5 * np.sin(2 * np.pi * 38 * t))
som_zv('zv_bate', norm_zv(_bate(), 0.8))
_mz = sf.read(os.path.join(ZV_, 'Voices-Player.wav'))[0]; _mz = _mz.mean(1) if _mz.ndim > 1 else _mz
_nbz = [n for n in MZ['notas'] if n['quem'] == 'B'][:3]
som_zv('zv_bip', norm_zv(np.concatenate([_mz[int(n['t'] / 1000 * 44100):int((n['t'] + n['dur']) / 1000 * 44100)] for n in _nbz]), 0.8))
_fz = sf.read(os.path.join(ZV_, 'final.wav'))[0]; som_zv('zv_final', (_fz.mean(1) if _fz.ndim > 1 else _fz) * 0.95)   # a cutscene final + créditos (50 s)

# ---- palco ----
js({'directory': '', 'defaultZoom': 0.8, 'stageUI': '', 'isPixelStage': False, 'boyfriend': pos['bf'], 'girlfriend': pos['gf'], 'opponent': pos['dad'], 'hide_girlfriend': False,
    'camera_boyfriend': [0, 40], 'camera_opponent': [0, 40], 'camera_girlfriend': [0, 40], 'camera_speed': 1,
    'preload': {f'images/qfc/zv_{c}': 1 for c in CAMZ},
    '_editorMeta': {'dad': 'valdo-qfc', 'boyfriend': 'bf-qfc', 'gf': 'gf-vip'}}, 'stages', 'zonavip.json')
BGX, BGY = BG
E_PZ = 0.66; Y_PZ = 1192   # a turma machucada, nos dois lados do palco (os da direita virados pro meio)
PLAT_Z = [('zefa', 620, False, 'pa'), ('toninho', 760, False, 'grita'), ('kaique', 900, False, 'filma'), ('baltazar', 2480, True, ''), ('mari', 2630, True, 'segura'), ('helena', 2780, True, '')]
lua_plat_z = '\n'.join(f"\tplateia('{n}', {x}, {'true' if fl else 'false'}, '{ex}')" for n, x, fl, ex in PLAT_Z)
FINAL = dict(MZ['final'])
lua = r'''-- ZONA VIP (a final): a nova Zona Segura VIP do Coach Valdo, shopping na entrada de São Paulo, domingo 18h.
-- PIX FALSO (não aperta!), SPRAY ZUMBI ZERO (nuvem verde nas setas), SOM DO SHOPPING (as notas do Valdo puxam vida),
-- a horda batendo no vidro (trinca em 3 estágios e quebra no fim), o tom sobe (Si menor -> Dó menor, luz de alarme).
-- 3 cutscenes no meio da música (eventos "ZV"), abertura e final com créditos (Story Mode).
local BGX, BGY = __BGX__, __BGY__
local SFV = 0.9    -- a fachada, a horda atrás do vidro e o mezanino
local SFF = 0.55   -- lá fora
local SFH = 0.9    -- o helicóptero (colado na fachada, aparece pelos vidros de cima)
local function px(x) return BGX + x end
local function py(y) return BGY + y end
local DIF = 1
local t = 0
local plat = {}
local platX = {}
local especial = {}
local horda = {}
local nP = 0
local pressao = 0
local dreno = false
local alarme = false
local apagado = false
local emCorte = false
local heli = 0          -- 0 = longe; 1 = chegando/pairando; 2 = indo embora
local heliT = 0
local quebrado = false
local pulso = 0
local caixaE = 0.95
local divida = 0
local feixes = {}
local FORCAR_CUTSCENE = __FORCAR__
local liberado = false
local acabou = false
local finalRodando = false
local VALDO = {x = 0, y = 0}
local HELIY = 236

local function fsc(tag, sf_) setScrollFactor(tag, sf_, sf_) end
local function img(tag, nome, x, y, sf_, frente)
	makeLuaSprite(tag, 'qfc/zv_' .. nome, px(x), py(y)); fsc(tag, sf_); addLuaSprite(tag, frente or false)
end
-- sprite animado com o "pé" (origem do quadro) em (x, y) da imagem do cenário
local function boneco(tag, sheet, anims, x, y, e, ox, oy, sf_, frente)
	makeAnimatedLuaSprite(tag, 'qfc/' .. sheet, 0, 0)
	for _, a in ipairs(anims) do addAnimationByPrefix(tag, a[1], sheet .. ' ' .. a[1], 24, a[2] or false) end
	scaleObject(tag, e, e); fsc(tag, sf_ or 1); addLuaSprite(tag, frente or false)
	setProperty(tag .. '.x', px(x) - ox * e); setProperty(tag .. '.y', py(y) - oy * e)
end
local function poeX(tag, x, ox, e) setProperty(tag .. '.x', px(x) - ox * e) end

function plateia(n, x, flip, extra)
	local tag = n
	local an = {{'danceLeft'}, {'danceRight'}, {'hey'}, {'medo'}, {'agacha', true}, {'levanta'}}
	if extra ~= '' then table.insert(an, {extra, extra == 'filma'}) end
	boneco(tag, n .. '_ferido', an, x, __YP__, __EP__, 190, 505)
	setProperty(tag .. '.flipX', flip)
	playAnim(tag, 'danceLeft', true)
	table.insert(plat, tag); platX[tag] = x
end
local function toca(n, a) playAnim(n, a, true); especial[n] = a end
local function todos(a) for _, n in ipairs(plat) do toca(n, a) end end

-- ---------------- a horda atrás do vidro ----------------
local VAGAS = {690, 870, 1060, 1560, 1720, 2060, 2390, 2580, 2770}
local TIPOS = {'horda_roupao', 'horda_abada', 'horda_polo', 'horda_turista'}
local EH = 0.85
local function zumbi(v, estado)
	local nome = TIPOS[(v - 1) % 4 + 1]
	local z = {tag = 'hz' .. v, v = v, x = VAGAS[v], estado = estado, k = 0}
	boneco(z.tag, nome, {{'bate', true}, {'corre', true}, {'idle', true}}, z.x, 1188, EH, 220, 560, SFV)
	setProperty(z.tag .. '.color', getColorFromHex('B4A8CE'))   -- atrás do vidro, no lusco-fusco
	setProperty(z.tag .. '.flipX', v % 2 == 0)
	setObjectOrder(z.tag, getObjectOrder('vidro'))
	if estado == 'idle' then playAnim(z.tag, 'idle', true) else setProperty(z.tag .. '.visible', false) end
	horda[v] = z
end
local function hordaVem()   -- os que faltam chegam correndo de trás das paredes
	for v, z in pairs(horda) do
		if z.estado == 'longe' then
			z.estado = 'chega'; z.k = 0; z.de = (z.x < 1700) and 380 or 3100; z.atraso = getRandomFloat(0, 1.0)
			setProperty(z.tag .. '.visible', true); playAnim(z.tag, 'corre', true); setProperty(z.tag .. '.flipX', z.de > z.x)
			poeX(z.tag, z.de, 220, EH)
		end
	end
end
local function hordaBate()
	for v, z in pairs(horda) do if z.estado ~= 'longe' and z.estado ~= 'chega' then z.estado = 'bate'; playAnim(z.tag, 'bate', true) end end
end

-- ---------------- partículas ----------------
local function particula(imgn, x, y, dx, dy, dur, esc, ang, cam, sf_, frente, ease)
	nP = nP + 1; local tag = 'pt' .. nP
	makeLuaSprite(tag, 'qfc/zv_' .. imgn, x, y)
	scaleObject(tag, esc, esc)
	if cam then setObjectCamera(tag, cam) end
	if sf_ then fsc(tag, sf_) end
	addLuaSprite(tag, frente ~= false)
	doTweenX(tag .. 'X', tag, x + dx, dur, ease or 'quadOut'); doTweenY(tag .. 'Y', tag, y + dy, dur, ease or 'quadOut')
	doTweenAngle(tag .. 'R', tag, ang or 0, dur, 'linear'); doTweenAlpha(tag .. 'A', tag, 0, dur, 'quadIn')
	return tag
end
local function ondaSom(x)   -- anel saindo da caixa de som
	nP = nP + 1; local tag = 'on' .. nP
	makeLuaSprite(tag, 'qfc/zv_onda', px(x) - 128, py(820) - 128); addLuaSprite(tag, false); setObjectOrder(tag, getObjectOrder('palco') + 1)
	scaleObject(tag, 0.5, 0.5); setBlendMode(tag, 'add')
	doTweenX(tag .. 'SX', tag .. '.scale', 2.6, 0.7, 'quadOut'); doTweenY(tag .. 'SY', tag .. '.scale', 2.6, 0.7, 'quadOut'); doTweenAlpha(tag .. 'A', tag, 0, 0.7, 'quadIn')
end
local function estrelas(x, y, n)
	for i = 1, n do particula('faisca', px(x) - 32, py(y) - 32, getRandomFloat(-260, 260), getRandomFloat(-300, 60), 0.9, getRandomFloat(0.6, 1.3), getRandomFloat(-200, 200)) end
end

-- ---------------- legendas ----------------
local CORFALA = {['COACH VALDO'] = 'F2D27A', TONINHO = 'F2A81D', ['VO ZEFA'] = '7AC8FF', MARI = '6AD08A', ['KAIQUE'] = 'B49CFF', BF = '31B0D1'}
local function legendaFala(tx, dur)
	local quem = tx:match('^(.-):') or ''
	local longa = #tx > 58
	setTextSize('falaTxt', longa and 22 or 26); setTextString('falaTxt', tx); setTextColor('falaTxt', CORFALA[quem] or 'FFFFFF')
	setGraphicSize('falaBox', 1000, longa and 64 or 52); updateHitbox('falaBox')
	setProperty('falaTxt.alpha', 1); setProperty('falaBox.alpha', 0.75)
	cancelTimer('falaSome'); runTimer('falaSome', dur or 2.5)
end

-- ---------------- câmera e cortes ----------------
local function foco(x, y, zoom, dur)
	setProperty('isCameraOnForcedPos', true)
	if dur and dur > 0 then
		doTweenX('cfx', 'camFollow', px(x), dur, 'sineInOut'); doTweenY('cfy', 'camFollow', py(y), dur, 'sineInOut')
	else
		cancelTween('cfx'); cancelTween('cfy'); setProperty('camFollow.x', px(x)); setProperty('camFollow.y', py(y))
	end
	if zoom then setProperty('defaultCamZoom', zoom); doTweenZoom('zfoco', 'camGame', zoom, (dur and dur > 0) and dur or 0.5, 'sineInOut') end
end
local function focoEm(quem, zoom, dx_, dy_)
	setProperty('isCameraOnForcedPos', true); cancelTween('cfx'); cancelTween('cfy')
	setProperty('camFollow.x', getMidpointX(quem) + (dx_ or 0)); setProperty('camFollow.y', getMidpointY(quem) - 40 + (dy_ or 0))
	if zoom then setProperty('defaultCamZoom', zoom); doTweenZoom('zfoco', 'camGame', zoom, 0.5, 'sineInOut') end
end
local function faixas(entra)
	doTweenY('fa', 'faixaA', entra and 0 or -90, 0.45, entra and 'quadOut' or 'quadIn'); doTweenY('fb', 'faixaB', entra and 630 or 720, 0.45, entra and 'quadOut' or 'quadIn')
	doTweenAlpha('hudA', 'camHUD', entra and 0 or 1, 0.45, 'linear')
end
local function valdoCena(a, x)   -- troca o Valdo do jogo pelo das cutscenes (mesmo quadro, mesmo pé)
	setProperty('dad.visible', false); setProperty('valdo_cenas.visible', true); setProperty('valdo_cenas.angle', 0)
	setProperty('valdo_cenas.x', VALDO.x + (x or 0)); setProperty('valdo_cenas.y', VALDO.y)
	playAnim('valdo_cenas', a, true)
end
local function valdoVolta()
	setProperty('valdo_cenas.visible', false); setProperty('valdo_cenas.flipX', false); setProperty('dad.visible', true); cancelTween('vcx')
end
local function trinca(n)
	local tg = 'trinca' .. n
	setProperty(tg .. '.alpha', 1); setProperty(tg .. '.scale.x', 0.55); setProperty(tg .. '.scale.y', 0.55)
	doTweenX(tg .. 'sx', tg .. '.scale', 1, 0.25, 'backOut'); doTweenY(tg .. 'sy', tg .. '.scale', 1, 0.25, 'backOut')
	cameraFlash('game', 'FFFFFF', 0.35, true); cameraShake('game', 0.012 + 0.004 * n, 0.5)
	todos('medo')
	for i = 1, 4 do if luaSpriteExists('vip' .. i) and getProperty('vip' .. i .. '.visible') then playAnim('vip' .. i, 'medo', true) end end
	pressao = pressao + 1.5
	local cx = ({1050, 2440, 1750})[n]; local cy = ({700, 690, 420})[n]
	for i = 1, 8 do local tg2 = particula('caco', px(cx) - 35, py(cy) - 35, getRandomFloat(-300, 300), getRandomFloat(-100, 400), 1.0, getRandomFloat(0.4, 0.9), getRandomFloat(-360, 360), nil, SFV); setObjectOrder(tg2, getObjectOrder('grade')) end
end

function onCreate()
	DIF = (difficulty or 1) + 1
	img('fora', 'fora', __X_fora__, __Y_fora__, SFF)
	-- o helicóptero lá fora (só aparece no Corte 2)
	img('heli', 'heli', 3500, -500, SFH); scaleObject('heli', 0.75, 0.75)
	img('rotor', 'rotor', 3500, -500, SFH); scaleObject('rotor', 0.75, 0.75)
	img('heliLuz', 'feixe', 3500, -500, SFH); scaleObject('heliLuz', 0.7, 0.62); setBlendMode('heliLuz', 'add'); setProperty('heliLuz.alpha', 0)
	setProperty('heliLuz.origin.x', 210); setProperty('heliLuz.origin.y', 0)
	img('vidro', 'vidro', __X_vidro__, __Y_vidro__, SFV)
	img('vidroQ', 'vidro_quebrado', __X_vidro_quebrado__, __Y_vidro_quebrado__, SFV); setProperty('vidroQ.alpha', 0)
	img('trinca1', 'trinca1', 1050 - 220, 700 - 200, SFV); img('trinca2', 'trinca2', 2440 - 220, 690 - 200, SFV); img('trinca3', 'trinca3', 1750 - 490, 420 - 360, SFV)
	for i = 1, 3 do setProperty('trinca' .. i .. '.alpha', 0) end
	-- os clientes VIP no mezanino (de roupão, com o drink)
	local VIPS = {{'vip_roupao', 720, false}, {'vip_polo', 960, false}, {'vip_roupao', 2540, true}, {'vip_polo', 2790, true}}
	for i, c in ipairs(VIPS) do
		boneco('vip' .. i, c[1], {{'relaxa', true}, {'medo', true}, {'corre', true}}, c[2], 522, 0.52, 220, 560, SFV)
		setProperty('vip' .. i .. '.flipX', c[3]); playAnim('vip' .. i, 'relaxa', true)
	end
	img('grade', 'grade', __X_grade__, __Y_grade__, SFV)
	img('palco', 'palco', __X_palco__, __Y_palco__, 1)
	-- as luzes da treliça (feixes que varrem o palco)
	for i, x in ipairs({760, 1360, 2140, 2740}) do
		local tg = 'feixe' .. i
		img(tg, 'feixe', x - 210, 150, 1); scaleObject(tg, 0.75, 0.82, false); setBlendMode(tg, 'add'); setProperty(tg .. '.alpha', 0.18)
		setProperty(tg .. '.origin.x', 210); setProperty(tg .. '.origin.y', 0)
		setProperty(tg .. '.color', getColorFromHex(i % 2 == 0 and 'D8A0FF' or 'FFE0A0'))
		feixes[i] = tg
	end
	-- as caixas de som do tamanho de geladeira
	img('caixaE', 'caixa', 430 - 140 * 0.95, 1250 - 620 * 0.95, 1); scaleObject('caixaE', 0.95, 0.95)
	img('caixaD', 'caixa', 3070 - 140 * 0.95, 1250 - 620 * 0.95, 1); scaleObject('caixaD', 0.95, 0.95); setProperty('caixaD.flipX', true)
__PLATEIA__
	-- a mesa de som e os faders (o Valdo empurra no Corte 1)
	img('mesa', 'mesa', 1105 - 165 * 0.78, 1238 - 230 * 0.78, 1); scaleObject('mesa', 0.78, 0.78)
	for k = 0, 7 do local tg = 'fader' .. k; img(tg, 'fader', 1105 - 165 * 0.78 + (58 + k * 30 - 17) * 0.78, 1238 - 230 * 0.78 + (140 - 11) * 0.78, 1); scaleObject(tg, 0.78, 0.78) end
	-- o Valdo das cutscenes e o Brutus (escondidos)
	boneco('valdo_cenas', 'valdo_cenas', {{'uhul'}, {'faders'}, {'pega', true}, {'tonto', true}, {'medo', true}}, 1380, 1245, 0.9, 410, 750); setProperty('valdo_cenas.visible', false)
	setObjectOrder('valdo_cenas', getObjectOrder('mesa'))
	boneco('brutus', 'brutus', {{'parado', true}, {'anda', true}, {'fala', true}}, 250, 1250, 0.95, 260, 620); setProperty('brutus.visible', false)
	img('frente', 'frente', __X_frente__, __Y_frente__, 1.25, true)
	setPropertyFromClass('substates.GameOverSubstate', 'characterName', 'bf-qfc-dead')
end

function onCreatePost()
	VALDO.x = getProperty('dad.x'); VALDO.y = getProperty('dad.y')
	setProperty('valdo_cenas.x', VALDO.x); setProperty('valdo_cenas.y', VALDO.y)
	for v = 1, #VAGAS do zumbi(v, (v == 2 or v == 6 or v == 8) and 'idle' or 'longe') end
	-- luz: alarme vermelho (fase 4) e o apagão (Corte 3), por cima de tudo no jogo
	makeLuaSprite('alarmeCor', '', -1500, -1200); makeGraphic('alarmeCor', 4600, 3400, 'FF2A3A'); fsc('alarmeCor', 0); setBlendMode('alarmeCor', 'multiply'); setProperty('alarmeCor.alpha', 0); addLuaSprite('alarmeCor', true)
	for i, x in ipairs({600, 2900}) do
		local tg = 'giro' .. i; img(tg, 'luz', x - 128, 200 - 128, 1, true); scaleObject(tg, 3.2, 3.2); setBlendMode(tg, 'add'); setProperty(tg .. '.color', getColorFromHex('FF2030')); setProperty(tg .. '.alpha', 0)
	end
	makeLuaSprite('escuro', '', -1500, -1200); makeGraphic('escuro', 4600, 3400, '05030A'); fsc('escuro', 0); setProperty('escuro.alpha', 0); addLuaSprite('escuro', true)
	for i, x in ipairs({1120, 2380}) do
		local tg = 'emerg' .. i; img(tg, 'luz', x - 128, 400 - 128, 1, true); scaleObject(tg, 2.6, 2.6); setBlendMode(tg, 'add'); setProperty(tg .. '.color', getColorFromHex('FF3020')); setProperty(tg .. '.alpha', 0)
	end
	-- HUD: a dívida do Pix, o aviso do Som do Shopping
	makeLuaText('dividaTxt', '', 520, 22, downscroll and 22 or 600); setTextSize('dividaTxt', 24); setTextColor('dividaTxt', 'F2D27A'); setTextBorder('dividaTxt', 3, '3A2006')
	setTextAlignment('dividaTxt', 'left'); setObjectCamera('dividaTxt', 'hud'); addLuaText('dividaTxt')
	makeLuaText('avisoTxt', '', 1280, 0, 300); setTextSize('avisoTxt', 44); setTextColor('avisoTxt', 'FF7AD0'); setTextBorder('avisoTxt', 4, '2A0A30')
	setObjectCamera('avisoTxt', 'hud'); setProperty('avisoTxt.alpha', 0); addLuaText('avisoTxt')
	criaCinema()
end
local cinemaPronto = false
function criaCinema()   -- as faixas pretas das cutscenes e as legendas (a abertura pode chamar antes do onCreatePost)
	if cinemaPronto then return end
	cinemaPronto = true
	makeLuaSprite('faixaA', '', 0, -90); makeGraphic('faixaA', 1280, 90, '000000'); setObjectCamera('faixaA', 'other'); addLuaSprite('faixaA', true)
	makeLuaSprite('faixaB', '', 0, 720); makeGraphic('faixaB', 1280, 90, '000000'); setObjectCamera('faixaB', 'other'); addLuaSprite('faixaB', true)
	makeLuaSprite('falaBox', '', 140, 545); makeGraphic('falaBox', 1000, 52, '2a1240'); setObjectCamera('falaBox', 'other'); setProperty('falaBox.alpha', 0); addLuaSprite('falaBox', true)
	makeLuaText('falaTxt', '', 980, 150, 556); setTextSize('falaTxt', 26); setTextBorder('falaTxt', 2, '000000')
	setObjectCamera('falaTxt', 'other'); setProperty('falaTxt.alpha', 0); addLuaText('falaTxt')
	makeLuaText('legenda', '', 1200, 40, 652); setTextSize('legenda', 24); setTextBorder('legenda', 3, '000000'); setObjectCamera('legenda', 'other'); setProperty('legenda.alpha', 0); addLuaText('legenda')
end

local function aviso(tx, cor)
	setTextString('avisoTxt', tx); setTextColor('avisoTxt', cor or 'FF7AD0'); setProperty('avisoTxt.alpha', 1); setProperty('avisoTxt.scale.x', 1.3); setProperty('avisoTxt.scale.y', 1.3)
	doTweenX('avx', 'avisoTxt.scale', 1, 0.3, 'backOut'); doTweenY('avy', 'avisoTxt.scale', 1, 0.3, 'backOut')
	cancelTimer('avisoSome'); runTimer('avisoSome', 1.6)
end

function onUpdate(e)
	t = t + e
	pressao = math.max(0, pressao - e * 0.25)
	pulso = math.max(0, pulso - e * 5)
	-- a horda: chega correndo até a vaga; depois bate (mais rápido quanto mais o jogador erra)
	for v, z in pairs(horda) do
		if z.estado == 'chega' then
			if z.atraso > 0 then z.atraso = z.atraso - e
			else
				z.k = math.min(1, z.k + e / 1.1)
				local x = z.de + (z.x - z.de) * z.k * (2 - z.k)
				poeX(z.tag, x, 220, EH); setProperty(z.tag .. '.y', py(1188) - 560 * EH - math.abs(math.sin(t * 15 + v)) * 10)
				if z.k >= 1 then z.estado = 'bate'; playAnim(z.tag, 'bate', true); setProperty(z.tag .. '.flipX', v % 2 == 0); setProperty(z.tag .. '.y', py(1188) - 560 * EH) end
			end
		elseif z.estado == 'bate' then
			setProperty(z.tag .. '.animation.timeScale', 1 + math.min(1.2, pressao * 0.3))
		elseif z.estado == 'sai' then   -- depois do KRAAACK: correm pra direita atrás do BF
			z.k = z.k + e; poeX(z.tag, z.x + z.k * 900, 220, EH)
		end
	end
	-- as luzes da treliça varrendo
	for i, tg in ipairs(feixes) do setProperty(tg .. '.angle', 18 * math.sin(t * (0.7 + 0.13 * i) + i * 1.7)) end
	-- as caixas de som pulsando (Som do Shopping)
	local k = caixaE * (1 + 0.05 * pulso)
	setProperty('caixaE.scale.x', k); setProperty('caixaE.scale.y', k); setProperty('caixaD.scale.x', k); setProperty('caixaD.scale.y', k)
	-- alarme: as luzes giratórias
	if alarme then
		local a = 0.35 + 0.35 * math.sin(t * 7)
		setProperty('giro1.alpha', math.max(0, a)); setProperty('giro2.alpha', math.max(0, 0.7 - a))
	end
	if apagado then
		local a = (math.sin(t * 4) > 0) and 0.75 or 0.35
		setProperty('emerg1.alpha', a); setProperty('emerg2.alpha', a)
	end
	-- o helicóptero: chega de cima, paira balançando e acende o farol varrendo o vidro
	if heli > 0 then
		heliT = heliT + e
		setProperty('rotor.scale.x', 0.75 * (0.25 + 0.75 * math.abs(math.sin(t * 38))))
		local hx, hy = getProperty('heli.x'), getProperty('heli.y')
		setProperty('rotor.x', hx - 82); setProperty('rotor.y', hy + 8)
		setProperty('rotor.angle', getProperty('heli.angle'))
		setProperty('heliLuz.x', hx - 92); setProperty('heliLuz.y', hy + 412); setProperty('heliLuz.angle', 25 + 14 * math.sin(t * 0.9))
		if heli == 1 and heliT > 2.2 then setProperty('heli.y', py(HELIY) + 10 * math.sin(t * 1.6)) end
	end
end

function onBeatHit()
	local lado = (curBeat % 2 == 0) and 'danceLeft' or 'danceRight'
	for _, n in ipairs(plat) do
		if especial[n] == nil or getProperty(n .. '.animation.curAnim.finished') then especial[n] = nil; playAnim(n, lado, true) end
	end
	if dreno then pulso = 1; if curBeat % 2 == 0 then ondaSom(430); ondaSom(3070) end end
	if alarme and curBeat % 2 == 0 then setProperty('alarmeCor.alpha', 0.3); doTweenAlpha('alarmeA', 'alarmeCor', 0.2, 0.3, 'quadOut') end
end

-- ---------------- as notas ----------------
local function pixFalso(dir)
	divida = divida + 9999
	local sx = getPropertyFromGroup('playerStrums', dir, 'x'); local sy = getPropertyFromGroup('playerStrums', dir, 'y')
	nP = nP + 1; local tg = 'px' .. nP
	local y0 = downscroll and (sy - 50) or (sy + 115)   -- aparece abaixo da seta (acima, no downscroll) e desce pelo caminho
	makeLuaText(tg, '-R$ 9.999', 400, sx - 145, y0); setTextSize(tg, 34); setTextColor(tg, 'FF3A3A'); setTextBorder(tg, 3, 'F2D27A')
	setObjectCamera(tg, 'hud'); addLuaText(tg)
	doTweenY(tg .. 'Y', tg, y0 + (downscroll and -90 or 90), 1.1, 'quadOut'); doTweenAlpha(tg .. 'A', tg, 0, 1.1, 'quadIn')
	for i = 1, 5 do particula('nota', sx + 20, sy + 40, getRandomFloat(-200, 200), getRandomFloat(-260, -60), 1.0, 0.6, getRandomFloat(-160, 160), 'hud') end
	local ds = tostring(math.floor(divida)):reverse():gsub('(%d%d%d)', '%1.'):reverse(); if ds:sub(1, 1) == '.' then ds = ds:sub(2) end
	setTextString('dividaTxt', 'PIX PRO VALDO: R$ ' .. ds)
	playSound('qfc/zv_kaching', 0.8); playSound('qfc/zv_risada', 0.7)
	playAnim('dad', 'singUP', true); cameraShake('hud', 0.006, 0.2)
end
local function spray()
	playAnim('dad', 'spray', true); setProperty('dad.specialAnim', true)
	local n = (DIF >= 3) and 2 or 1
	local ja = -1
	for i = 1, n do
		local l = getRandomInt(0, 3, tostring(ja))
		ja = l
		local sx = getPropertyFromGroup('playerStrums', l, 'x'); local sy = getPropertyFromGroup('playerStrums', l, 'y')
		nP = nP + 1; local tg = 'sp' .. nP
		local y0 = downscroll and (sy - 380) or (sy + 120)
		makeLuaSprite(tg, 'qfc/zv_nuvem', sx + 56 - 165, y0); setObjectCamera(tg, 'hud'); addLuaSprite(tg, true)
		setProperty(tg .. '.alpha', 0); setProperty(tg .. '.scale.x', 0.5); setProperty(tg .. '.scale.y', 0.5)
		doTweenAlpha(tg .. 'In', tg, 0.95, 0.15, 'quadOut'); doTweenX(tg .. 'SX', tg .. '.scale', 1.05, 0.25, 'backOut'); doTweenY(tg .. 'SY', tg .. '.scale', 1.05, 0.25, 'backOut')
		runTimer(tg .. 'f', ({1.6, 2.1, 2.6})[DIF] or 2.1)
	end
end
function goodNoteHit(id, dir, tipo, sustain)
	if not sustain and getRandomInt(1, 12) == 1 then toca(plat[getRandomInt(1, #plat)], 'hey') end
end
function opponentNoteHit(id, dir, tipo, sustain)
	if tipo == 'Spray' and not sustain then spray() end
	if dreno and not sustain then
		local h = getHealth()
		local dr = ({0.006, 0.010, 0.014})[DIF] or 0.01
		if h > 0.2 then setHealth(math.max(0.2, h - dr)) end
		pulso = 1
	end
end
function noteMiss(id, dir, tipo, sustain)
	if tipo == 'Pix Falso' then pixFalso(dir); return end
	pressao = pressao + 1
	if not sustain then
		toca(plat[getRandomInt(1, #plat)], 'medo')
		if pressao > 2 then playSound('qfc/zv_bate', 0.5); cameraShake('game', 0.004, 0.15) end
	end
end
function noteMissPress(dir) pressao = pressao + 0.5 end

-- ---------------- eventos da música ----------------
local function legenda(tx, cor) setTextString('legenda', tx); setTextColor('legenda', cor or 'FFE9A8'); setProperty('legenda.alpha', 1) end
local function luzAlarme(on)
	alarme = on
	doTweenAlpha('alarmeA', 'alarmeCor', on and 0.22 or 0, 0.5, 'linear')
	if not on then setProperty('giro1.alpha', 0); setProperty('giro2.alpha', 0) end
end
local ACOES = {}
ACOES.corte = function(v)
	emCorte = true; faixas(true)
	if v == '1' then focoEm('dad', 1.0, 60)
	elseif v == '2' then foco(1650, 540, 0.6, 0.7)
	elseif v == '3' then foco(1750, 900, 0.72) end
end
ACOES.valdo_uhul = function() valdoCena('uhul'); focoEm('dad', 1.05, 60); todos('hey') end
ACOES.faders = function()   -- o Valdo vira pra mesa de som e empurra os faders lá pra cima
	valdoCena('faders', -150); setProperty('valdo_cenas.flipX', true)
	foco(1180, 1000, 1.15, 0.4)
	for k = 0, 7 do doTweenY('fd' .. k, 'fader' .. k, getProperty('fader' .. k .. '.y') - 44 * 0.78, 0.25 + k * 0.06, 'quadOut') end
end
ACOES.som = function()   -- o SOM DO SHOPPING liga
	pulso = 1; cameraShake('game', 0.01, 0.6); cameraFlash('game', 'FF7AD0', 0.4, true)
	for i = 1, 3 do runTimer('ondaS' .. i, (i - 1) * 0.2) end
	foco(1750, 900, 0.68, 0.8)
end
ACOES.horda = function(v)
	if v == 'vem' then hordaVem(); foco(1750, 820, 0.66, 0.6)
	elseif v == 'bate' then hordaBate(); cameraShake('game', 0.006, 1.2); playSound('qfc/zv_bate', 0.6)
	elseif v == 'maos' then hordaBate(); pressao = pressao + 3; cameraShake('game', 0.008, 1.2) end
end
ACOES.trinca = function(v) trinca(tonumber(v)) end
ACOES.toninho_regra2 = function() focoEm('toninho', 1.15, 0, 20); toca('toninho', 'grita') end
ACOES.vips = function()   -- os clientes VIP saem correndo do mezanino
	for i = 1, 4 do
		local tg = 'vip' .. i; local esq = i <= 2
		playAnim(tg, 'corre', true); setProperty(tg .. '.flipX', esq)
		doTweenX(tg .. 'sai', tg, getProperty(tg .. '.x') + (esq and -900 or 900), 1.6 + i * 0.15, 'quadIn')
	end
	foco(1750, 560, 0.62, 0.5)
end
ACOES.volta = function(v)
	emCorte = false; faixas(false); valdoVolta()
	setProperty('isCameraOnForcedPos', false); setProperty('defaultCamZoom', 0.8); doTweenZoom('zfoco', 'camGame', 0.8, 0.5, 'sineInOut')
	if v == '2' then doTweenAlpha('brutSai', 'brutus', 0, 0.5, 'linear') end
	if v == '3' then todos('levanta') end
end
ACOES.helicoptero = function()   -- o helicóptero preto e roxo desce lá fora, com o farol varrendo o vidro
	heli = 1; heliT = 0
	setProperty('heli.x', px(3000)); setProperty('heli.y', py(-60)); setProperty('heliLuz.alpha', 0)
	doTweenX('heliX', 'heli', px(1420), 2.2, 'sineOut'); doTweenY('heliY', 'heli', py(HELIY), 2.2, 'sineOut')
	doTweenAlpha('heliLuzA', 'heliLuz', 0.55, 2.0, 'linear')
end
ACOES.brutus = function()   -- o Brutus entra com a mala de dinheiro, atrás do isopor
	setProperty('brutus.visible', true); setProperty('brutus.alpha', 1); setProperty('brutus.angle', 0); playAnim('brutus', 'anda', true)
	poeX('brutus', 250, 260, 0.95); setProperty('brutus.y', py(1250) - 620 * 0.95)
	doTweenX('brutAnda', 'brutus', px(690) - 260 * 0.95, 2.4, 'linear')
	foco(900, 1000, 0.9, 0.6)
end
ACOES.valdo_produto = function() valdoCena('pega'); focoEm('dad', 1.0, -120) end
ACOES.zefa_coisaruim = function() focoEm('zefa', 1.15, 40, 20); toca('zefa', 'medo'); playAnim('brutus', 'parado', true) end
ACOES.pa = function()   -- PÁ! a frigideira da Vó no Brutus
	toca('zefa', 'pa'); runTimer('paHit', 0.3)
end
ACOES.apagao = function()
	apagado = true; setProperty('escuro.alpha', 0.86); todos('agacha'); cameraFlash('game', 'FFFFFF', 0.15, true)
	for i = 1, 4 do if luaSpriteExists('vip' .. i) then setProperty('vip' .. i .. '.visible', false) end end
end
ACOES.mari_segura = function() focoEm('mari', 1.15, 0, 20); toca('mari', 'segura'); setProperty('escuro.alpha', 0.6) end
ACOES.levanta = function() todos('levanta'); foco(1750, 900, 0.72, 0.6); setProperty('escuro.alpha', 0.5) end
ACOES.luz = function()   -- a luz volta... em vermelho de alarme
	apagado = false; setProperty('escuro.alpha', 0); setProperty('emerg1.alpha', 0); setProperty('emerg2.alpha', 0)
	cameraFlash('game', 'FFFFFF', 0.6, true); luzAlarme(true)
end
ACOES.tom = function() aviso('O TOM SUBIU!', 'FF5A5A'); cameraFlash('game', 'FF2A3A', 0.5, true) end
ACOES.dreno = function(v)
	dreno = (v == 'on')
	if dreno then aviso('SOM DO SHOPPING!', 'FF7AD0') end
end
ACOES.secao = function(v) end
ACOES.final = function()   -- a última nota: a horda inteira empurra o vidro
	doTweenAlpha('hudFim', 'camHUD', 0, 1.0, 'linear'); foco(1750, 820, 0.66, 1.0); pressao = 6; hordaBate()
end
ACOES.quebra = function()   -- KRAAACK!
	quebrado = true
	setProperty('vidro.alpha', 0); setProperty('vidroQ.alpha', 1); for i = 1, 3 do setProperty('trinca' .. i .. '.alpha', 0) end
	cameraFlash('game', 'FFFFFF', 0.8, true); cameraShake('game', 0.03, 1.0)
	for i = 1, 36 do
		local x, y = getRandomFloat(700, 2800), getRandomFloat(250, 1100)
		local tg2 = particula('caco', px(x) - 35, py(y) - 35, (x - 1750) * getRandomFloat(0.5, 1.2), getRandomFloat(150, 650), 1.3, getRandomFloat(0.6, 1.6), getRandomFloat(-500, 500), nil, 1, true)
	end
	todos('medo'); playAnim('gf', 'sad', true)
	for v, z in pairs(horda) do if z.estado ~= 'longe' then z.estado = 'sai'; z.k = 0; playAnim(z.tag, 'corre', true); setProperty(z.tag .. '.flipX', false) end end
end

function onEvent(nome, v1, v2)
	if nome == 'ZV' then if ACOES[v1] then ACOES[v1](v2) end
	elseif nome == 'Fala' then legendaFala(v1, tonumber(v2) or 2.5)
	elseif nome == 'Hey!' then for _, n in ipairs(plat) do if especial[n] == nil then toca(n, 'hey') end end
	end
end

function onTweenCompleted(tag)
	local pre = tag:sub(1, 2)
	if (pre == 'pt' or pre == 'on' or pre == 'px') and tag:sub(-1) == 'A' then removeLuaSprite(tag:sub(1, -2), true); removeLuaText(tag:sub(1, -2), true)
	elseif pre == 'sp' and tag:sub(-3) == 'Out' then removeLuaSprite(tag:sub(1, -4), true)
	elseif tag == 'brutAnda' then playAnim('brutus', 'parado', true)
	elseif tag:sub(1, 3) == 'vip' and tag:sub(-3) == 'sai' then setProperty(tag:sub(1, -4) .. '.visible', false)
	elseif tag == 'heliSai' then heli = 0
	end
end

-- ================= ABERTURA (Story Mode, só na primeira tentativa) =================
function onStartCountdown()
	if (isStoryMode or FORCAR_CUTSCENE) and getPropertyFromClass('states.PlayState', 'deathCounter') == 0 and not liberado then
		criaCinema(); setProperty('camHUD.alpha', 0); faixas(true)
		foco(1750, 560, 0.6); setProperty('camGame.zoom', 0.6)
		for i, tm in ipairs({0.6, 4.4, 6.8, 9.6, 12.6, 15.6, 18.4}) do runTimer('ab' .. i, tm) end
		return Function_Stop
	end
	return Function_Continue
end

-- ================= FINAL (Story Mode): a horda entra, o Valdo é atropelado, o helicóptero foge, créditos =================
local CRED = {
	'QUARTA-FEIRA DE CINZAS', '- BRASIL Z -', 'o mod de Friday Night Funkin\'', '',
	'BF e GF', 'de Friday Night Funkin\' (ninjamuffin99, PhantomArcade,', 'evilsk8r e Kawai Sprite)', '',
	'Toninho * Kaique * Sgt. Baltazar * Mari', 'Vo Zefa * Dra. Helena * Coach Valdo * Brutus', 'da serie Quarta-Feira de Cinzas', '',
	'MUSICAS', 'Rapidinho * Ao Vivo * Protocolo', 'Saudade * Frigideira * Uma Gota', 'Zona VIP', '',
	'Voz do BF', 'Better BF Chromatic (MelodyTheFelony e Just Thigo)', '',
	'Vozes da turma', 'chromatics de fala e de vogais feitas', 'das vozes da serie', '',
	'Engine', 'Psych Engine (ShadowMario e equipe)', '',
	'Sprites, cenarios, charts, cutscenes', 'Turma da Quarta-Feira de Cinzas', '',
	'Obrigado por jogar!', 'o isopor chegou no Butantan.', 'a folia continua.'
}
local function creditos()
	makeLuaSprite('credFundo', '', 0, 0); makeGraphic('credFundo', 1280, 720, '1a0b2a'); setObjectCamera('credFundo', 'other'); setProperty('credFundo.alpha', 0); addLuaSprite('credFundo', true)
	doTweenAlpha('credFundoA', 'credFundo', 1, 1.2, 'linear')
	local y = 760
	local ys = {}
	for i, l in ipairs(CRED) do
		local titulo = (i == 1) or (l == 'MUSICAS') or (l == 'Obrigado por jogar!')
		ys[i] = y; y = y + (titulo and 58 or 36)
	end
	local sobe = y + 60   -- tudo sai por cima antes do acorde final (FIM)
	for i, l in ipairs(CRED) do
		local tg = 'cr' .. i
		local titulo = (i == 1) or (l == 'MUSICAS') or (l == 'Obrigado por jogar!')
		makeLuaText(tg, l, 1280, 0, ys[i]); setTextAlignment(tg, 'center'); setObjectCamera(tg, 'other')
		setTextSize(tg, titulo and 44 or 26); setTextColor(tg, titulo and 'F2D27A' or ((l:upper() == l and #l > 0) and 'FF9AE0' or 'FFFFFF')); setTextBorder(tg, 3, '000000')
		addLuaText(tg)
		doTweenY(tg .. 'Y', tg, ys[i] - sobe, 24.0, 'linear')
	end
end
function onEndSong()
	if (isStoryMode or FORCAR_CUTSCENE) and not acabou then
		if not finalRodando then
			finalRodando = true
			setProperty('camHUD.alpha', 0); faixas(true); setProperty('camHUD.alpha', 0)
			playSound('qfc/zv_final', 1, 'finalSom')
			foco(1750, 900, 0.66)
			for i, tm in ipairs({0.1, 0.5, 1.6, 3.0, 4.3, 5.0, __F_NAO__, 7.6, __F_HELI__, 11.9, __F_MILHAO__, __F_ENTREGA__, __F_CRED__, __F_ACORDE__, 46.5, 49.0}) do runTimer('fi' .. i, tm) end
		end
		return Function_Stop
	end
	return Function_Continue
end
local INV = {}
local function invasores()   -- a horda entra pelo vidro quebrado e atravessa o palco atrás do BF (na frente de tudo)
	for i = 1, 14 do
		local nome = TIPOS[(i - 1) % 4 + 1]; local tg = 'inv' .. i
		local x0, y = getRandomFloat(-600, 300), getRandomFloat(1300, 1460)
		boneco(tg, nome, {{'corre', true}}, x0, y, getRandomFloat(0.95, 1.1), 220, 560, 1, true)
		playAnim(tg, 'corre', true); setProperty(tg .. '.visible', false)
		INV[i] = tg; runTimer('inv' .. i, 0.15 * i + getRandomFloat(0, 0.2))
	end
end

function onTimerCompleted(tag)
	if tag == 'falaSome' then doTweenAlpha('flA', 'falaTxt', 0, 0.3, 'quadIn'); doTweenAlpha('fbA', 'falaBox', 0, 0.3, 'quadIn')
	elseif tag == 'avisoSome' then doTweenAlpha('avA', 'avisoTxt', 0, 0.4, 'quadIn')
	elseif tag:sub(1, 2) == 'sp' and tag:sub(-1) == 'f' then doTweenAlpha(tag:sub(1, -2) .. 'Out', tag:sub(1, -2), 0, 0.7, 'quadIn')
	elseif tag:sub(1, 5) == 'ondaS' then ondaSom(430); ondaSom(3070)
	elseif tag == 'paHit' then   -- o Brutus cai pra trás (o pé fica no chão)
		cameraFlash('game', 'FFFFFF', 0.25, true); cameraShake('game', 0.015, 0.3); estrelas(720, 820, 10)
		setProperty('brutus.origin.x', 260); setProperty('brutus.origin.y', 620); setProperty('brutus.y', getProperty('brutus.y') - 15)
		doTweenAngle('brutCai', 'brutus', 82, 0.45, 'bounceOut'); playAnim('brutus', 'parado', true); todos('hey')
		valdoCena('medo'); focoEm('dad', 0.9, -260)
	-- ---- abertura ----
	elseif tag == 'ab1' then legenda('(domingo, 18h, entrada de Sao Paulo: a nova ZONA SEGURA VIP do Coach Valdo. Ingresso: R$ 9.999)', 'FFE9A8')
		foco(1750, 900, 0.68, 3.6)
	elseif tag == 'ab2' then focoEm('dad', 1.0, 60); legenda('COACH VALDO: Bem-vindo a Zona VIP!', 'F2D27A'); playSound('qfc/zv_bemvindo', 1); playAnim('dad', 'singUP', true)
	elseif tag == 'ab3' then legenda('COACH VALDO: Aqui e tudo seguro. TUDO!', 'F2D27A'); playSound('qfc/zv_seguro', 1); playAnim('dad', 'singLEFT', true)
		runTimer('abBate', 1.4)
	elseif tag == 'abBate' then   -- ...e um zumbi bate no vidro lá atrás
		local z = horda[6]; playAnim(z.tag, 'bate', true); playSound('qfc/zv_bate', 0.9); cameraShake('game', 0.006, 0.3); todos('medo')
	elseif tag == 'ab4' then foco(800, 980, 1.0, 0.6); legenda('(a turma chega toda machucada depois da Dutra... e o isopor ainda tem gelo pra 4 horas)', 'FFE9A8')
		playAnim(horda[6].tag, 'idle', true)
	elseif tag == 'ab5' then focoEm('dad', 1.0, 60); legenda('COACH VALDO: Ingresso no Pix, meu querido... sem fila!', 'F2D27A'); playSound('qfc/zv_pix', 1); playAnim('dad', 'singRIGHT', true)
		runTimer('abRi', 2.6)
	elseif tag == 'abRi' then playSound('qfc/zv_risada', 0.9); playAnim('dad', 'spray', true)
	elseif tag == 'ab6' then focoEm('boyfriend', 1.0, -120); legenda('BF: bip bop! (pra ele, e o maior show da vida dele)', '31B0D1'); playSound('qfc/zv_bip', 1)
		playAnim('boyfriend', 'hey', true); playAnim('gf', 'cheer', true); todos('hey')
	elseif tag == 'ab7' then
		liberado = true; setProperty('legenda.alpha', 0); faixas(false); setProperty('isCameraOnForcedPos', false); setProperty('defaultCamZoom', 0.8)
		startCountdown()
	-- ---- final ----
	elseif tag == 'fi1' then cameraShake('game', 0.01, 1.0); luzAlarme(true); invasores()
	elseif tag == 'fi2' then playAnim('boyfriend', 'hey', true); playAnim('gf', 'cheer', true)
		valdoCena('medo'); legenda('(KRAAACK! a horda segue o som mais alto... e o som mais alto e o BF)', 'FFE9A8')
	elseif tag == 'fi3' then focoEm('boyfriend', 0.95, -100); runTimer('bfCanta', 0.3, 10)
	elseif tag == 'fi4' then   -- o BF sai correndo cantando, e a horda vai atrás
		doTweenX('bfSai', 'boyfriend', getProperty('boyfriend.x') + 1700, 2.6, 'quadIn'); foco(1750, 900, 0.62, 1.0)
	elseif tag == 'fi5' then   -- atropelaram o Valdo
		setProperty('valdo_cenas.origin.x', 410); setProperty('valdo_cenas.origin.y', 750); setProperty('valdo_cenas.y', VALDO.y - 34)
		doTweenAngle('vCai', 'valdo_cenas', 86, 0.35, 'quadIn'); playAnim('valdo_cenas', 'tonto', true)
		estrelas(1380, 1150, 12); cameraShake('game', 0.015, 0.4)
	elseif tag == 'fi6' then focoEm('dad', 0.95, 40, 120)
	elseif tag == 'fi7' then legenda('COACH VALDO: Naaao! O meu shopping!', 'F2D27A')
		doTweenAngle('vLev', 'valdo_cenas', 0, 0.5, 'backOut')
	elseif tag == 'fi8' then playAnim('valdo_cenas', 'medo', true); setProperty('valdo_cenas.flipX', true)
		doTweenX('vcx', 'valdo_cenas', getProperty('valdo_cenas.x') - 1500, 1.8, 'quadIn')
	elseif tag == 'fi9' then   -- o helicóptero sobe e vai embora com o Valdo, o Brutus e a mala de dinheiro
		foco(1500, 560, 0.6, 0.8); legenda('(o Valdo foge de helicoptero com o Brutus... e a mala de dinheiro)', 'FFE9A8')
		if heli == 0 then heli = 1; heliT = 9; setProperty('heli.x', px(1420)); setProperty('heli.y', py(HELIY)); setProperty('heliLuz.alpha', 0.55) end
		heli = 2; doTweenX('heliSaiX', 'heli', px(-900), 3.2, 'quadIn'); doTweenY('heliSaiY', 'heli', py(110), 3.2, 'quadIn'); doTweenAngle('heliSaiA', 'heli', -9, 1.2, 'sineOut'); doTweenAlpha('heliLuzOut', 'heliLuz', 0, 1.0, 'linear')
	elseif tag == 'fi10' then luzAlarme(false); foco(1750, 900, 0.72, 0.8)
	elseif tag == 'fi11' then focoEm('kaique', 1.2, 0, 20); toca('kaique', 'filma'); legenda('KAIQUE: Chat... UM MILHAO.', 'B49CFF')
		makeLuaText('aoVivo', '(o) AO VIVO   1.000.000 assistindo', 700, 30, 110); setTextSize('aoVivo', 28); setTextColor('aoVivo', 'FF4A4A'); setTextBorder('aoVivo', 3, '000000')
		setTextAlignment('aoVivo', 'left'); setObjectCamera('aoVivo', 'other'); addLuaText('aoVivo')
	elseif tag == 'fi12' then   -- "Entrega concluída ★★★★★"
		setProperty('legenda.alpha', 0); foco(1750, 900, 0.72, 0.6); todos('hey'); playAnim('gf', 'cheer', true)
		makeLuaSprite('cel', 'qfc/zv_celular', 470, 720); scaleObject('cel', 0.85, 0.85); setObjectCamera('cel', 'other'); addLuaSprite('cel', true); doTweenY('celSobe', 'cel', 54, 0.6, 'backOut')
		doTweenAlpha('aoVivoA', 'aoVivo', 0, 0.5, 'linear')
	elseif tag == 'fi13' then creditos(); doTweenY('celDesce', 'cel', 760, 0.8, 'quadIn')
	elseif tag == 'fi14' then   -- o acorde final: FIM
		makeLuaText('fim', 'FIM', 1280, 0, 250); setTextSize('fim', 120); setTextColor('fim', 'F2D27A'); setTextBorder('fim', 6, '2a1240')
		setTextAlignment('fim', 'center'); setObjectCamera('fim', 'other'); setProperty('fim.alpha', 0); addLuaText('fim'); doTweenAlpha('fimA', 'fim', 1, 0.6, 'quadOut')
		makeLuaText('fim2', 'Quarta-Feira de Cinzas - Brasil Z', 1280, 0, 400); setTextSize('fim2', 34); setTextColor('fim2', 'FFFFFF'); setTextBorder('fim2', 3, '000000')
		setTextAlignment('fim2', 'center'); setObjectCamera('fim2', 'other'); setProperty('fim2.alpha', 0); addLuaText('fim2'); doTweenAlpha('fim2A', 'fim2', 1, 1.2, 'quadOut')
	elseif tag == 'fi15' then
		makeLuaSprite('preto', '', 0, 0); makeGraphic('preto', 1280, 720, '000000'); setObjectCamera('preto', 'other'); setProperty('preto.alpha', 0); addLuaSprite('preto', true)
		doTweenAlpha('pretoA', 'preto', 1, 2.0, 'linear')
	elseif tag == 'fi16' then acabou = true; endSong()
	elseif tag == 'bfCanta' then
		local d = {'singLEFT', 'singUP', 'singRIGHT', 'singDOWN'}; playAnim('boyfriend', d[getRandomInt(1, 4)], true)
	elseif tag:sub(1, 3) == 'inv' then
		local tg = tag; setProperty(tg .. '.visible', true)
		doTweenX(tg .. 'X', tg, getProperty(tg .. '.x') + getRandomFloat(4300, 4800), getRandomFloat(2.6, 3.4), 'linear')
	end
end
'''
for k, (x0, y0) in CAMZ.items(): lua = lua.replace(f'__X_{k}__', str(x0)).replace(f'__Y_{k}__', str(y0))
lua = lua.replace('__PLATEIA__', lua_plat_z).replace('__BGX__', str(BGX)).replace('__BGY__', str(BGY)).replace('__YP__', str(Y_PZ)).replace('__EP__', str(E_PZ))
for k, v in [('NAO', 'nao'), ('HELI', 'helicoptero'), ('MILHAO', 'milhao'), ('ENTREGA', 'entrega'), ('CRED', 'creditos'), ('ACORDE', 'acorde')]: lua = lua.replace(f'__F_{k}__', f'{FINAL[v]:.2f}')
lua = lua.replace('__FORCAR__', 'true' if os.environ.get('QFC_TESTE_CUTSCENE') else 'false')
assert '__' not in lua.replace('__index', ''), [l for l in lua.split('\n') if '__' in l][:3]
txt(lua, 'stages', 'zonavip.lua')

# ---- notas especiais ----
txt('''-- Pix Falso: nota dourada com "R$". NAO aperta! Apertou = -R$ 9.999, perde vida e o Coach Valdo ri. Deixar passar nao conta erro.
function onCreate()
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'Pix Falso' then
			setPropertyFromGroup('unspawnNotes', i, 'texture', 'noteSkins/NOTE_assets-pix')
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.enabled', false)
			setPropertyFromGroup('unspawnNotes', i, 'ignoreNote', true)
			setPropertyFromGroup('unspawnNotes', i, 'hitCausesMiss', true)
			setPropertyFromGroup('unspawnNotes', i, 'lowPriority', true)
			setPropertyFromGroup('unspawnNotes', i, 'missHealth', ({0.2, 0.25, 0.3})[(difficulty or 1) + 1] or 0.25)
			setPropertyFromGroup('unspawnNotes', i, 'noteSplashData.disabled', true)
		end
	end
end
''', 'custom_notetypes', 'Pix Falso.lua')
txt('''-- Spray: nota verde do Coach Valdo. Quando ele acerta, borrifa o ZUMBI ZERO e uma nuvem verde com purpurina cobre setas do BF.
function onCreate()
	for i = 0, getProperty('unspawnNotes.length') - 1 do
		if getPropertyFromGroup('unspawnNotes', i, 'noteType') == 'Spray' then
			setPropertyFromGroup('unspawnNotes', i, 'texture', 'noteSkins/NOTE_assets-spray')
			setPropertyFromGroup('unspawnNotes', i, 'rgbShader.enabled', false)
			setPropertyFromGroup('unspawnNotes', i, 'noAnimation', true)
		end
	end
end
''', 'custom_notetypes', 'Spray.lua')

# ---- a SEMANA FINAL: só a Zona VIP ----
im_ = Image.open(os.path.join(CENZ, 'tudo.png')).convert('RGB'); im_.crop((420, 120, 3080, 120 + 2660 * 400 // 1280)).resize((1280, 400), Image.LANCZOS).save(p('images', 'menubackgrounds', 'menu_zonavip.png'))
menu('valdo-qfc', 330, 0, [('M valdo idle', ['idle'])])
js({'songs': [['Zona VIP', 'valdo-qfc', [201, 162, 58]]], 'weekCharacters': ['valdo-qfc', 'bf-qfc', 'gf-qfc'], 'weekBackground': 'zonavip',
    'weekBefore': 'qfc-dutra', 'storyName': 'A FINAL: BF vs Coach Valdo na Zona Segura VIP', 'weekName': 'Semana Final: Zona VIP', 'freeplayColor': [201, 162, 58],
    'startUnlocked': True, 'hiddenUntilUnlocked': False, 'hideStoryMode': False, 'hideFreeplay': False, 'difficulties': ''}, 'weeks', 'qfc-final.json')
txt('qfc\nqfc-dutra\nqfc-final\nqfc-2hot\nqfc-2hot-pencil\nqfc-2hot-kaique\nqfc-2hot-valdo\nqfc-previa-dutra\n', 'weeks', 'weekList.txt')
