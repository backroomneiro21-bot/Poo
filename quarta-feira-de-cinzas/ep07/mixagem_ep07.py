import subprocess, json, wave, numpy as np
from PIL import Image, ImageDraw, ImageFont
R = '/home/user/Poo/quarta-feira-de-cinzas/'
TL = json.loads(subprocess.run(['node', '-e', 'import("./ep07/beats.mjs").then(m=>console.log(JSON.stringify({s:m.SHOTS.map(s=>[s.id,s.t0,s.t1,s.mus?s.mus[0]:null])})))'], cwd=R, capture_output=True, text=True).stdout)['s']
def lew(p):
    with wave.open(p) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; return x, w.getframerate()
W, H = 1920, 1080; im = Image.new('RGB', (W, H), '#1a1226'); d = ImageDraw.Draw(im)
F = lambda s: ImageFont.truetype(R + 'engine3d/LilitaOne.ttf', s); N = lambda s: ImageFont.truetype(R + 'engine3d/Nunito.ttf', s)
d.text((40, 24), 'MIXAGEM DO EP. 7 · "GAROA"', font=F(58), fill='#ffd23a')
d.text((40, 92), '4 camadas, 7:22 · vozes eleven v4 · guitarra do Jairzão, duelo da ponte, piano da Bia, despedida da Mari · 158 efeitos · a buzina de 25 s e depois só a garoa · master -14 LUFS', font=N(24), fill='#e8e0f4')
CAM = [('VOZES', '1_vozes', '#7ae0ff'), ('MÚSICA', '2_musica', '#ff6fb5'), ('AMBIENTE', '3_ambiente', '#5fe06a'), ('EFEITOS', '4_efeitos', '#ffb347')]
X0, X1 = 200, 1880; T = TL[-1][2]; px = lambda t: X0 + t / T * (X1 - X0)
y = 150
for i, (nome, f, cor) in enumerate(CAM):
    x, sr = lew(R + 'ep07/mix/stems/' + f + '.wav'); n = X1 - X0; b = len(x) // n
    env = np.array([np.sqrt(np.mean(x[k * b:(k + 1) * b] ** 2)) for k in range(n)]); env = env / (env.max() + 1e-9)
    h = 150; cy = y + h // 2; d.rounded_rectangle([X0 - 8, y - 6, X1 + 8, y + h + 6], 14, outline='#3a2a50', width=3)
    for k, v in enumerate(env): a = int(v * h * 0.47); d.line([(X0 + k, cy - a), (X0 + k, cy + a)], fill=cor)
    d.text((36, cy - 18), nome, font=F(29), fill=cor); y += h + 28
# planos e trilhas
COR = {'triste': '#8f9bff', 'estrada': '#c9a06a', 'tensao': '#c0c0c0', 'valdo': '#b04aff', 'acao': '#e0344a', 'piano': '#ff8ac0', 'jair': '#ffb347', 'esperanca': '#7ad8ff', 'ponte': '#f4e3a0', 'suspense': '#4fc0c0', 'mari': '#ff5a5f', 'luto': '#7f8cff', 'final': '#5fe06a', 'fim_mus': '#c78aff', 'nada': '#3a2a50'}
d.text((40, y + 6), 'TRILHA', font=F(30), fill='#fff')
for sid, a, b, m in TL:
    d.rectangle([px(a), y + 4, px(b), y + 40], fill=COR.get(m or 'nada', '#3a2a50'), outline='#120818', width=2)
y += 54
for sid, a, b, m in TL: d.line([(px(a), 150), (px(a), y - 10)], fill='#2a1e3a', width=1)
for k, (sid, a, b, m) in enumerate(TL):
    d.text((px((a + b) / 2), y + (k % 3) * 22), sid, font=N(15), fill='#cfc4e0', anchor='mt')
y += 80
x = 40
for k, c in COR.items():
    if k == 'nada': continue
    d.rectangle([x, y, x + 26, y + 26], fill=c, outline='#120818', width=2); d.text((x + 34, y + 2), k, font=N(20), fill='#e8e0f4'); x += 40 + len(k) * 10 + 10
for s in range(0, 443, 30): d.text((px(s), 1052), '%d:%02d' % (s // 60, s % 60), font=N(16), fill='#9a90aa', anchor='mt')
im.save(R + 'ep07/entrega_tmp/ep07_mixagem.png'); print('ok')
