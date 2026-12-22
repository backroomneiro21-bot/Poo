# pôster da mixagem do Ep. 8: python3 ep08/mixagem_ep08.py -> ep08/mixagem_ep08.jpg
import subprocess, json, wave, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
TL = json.loads(subprocess.run(['node', '-e', 'import("./ep08/beats.mjs").then(m=>console.log(JSON.stringify(m.SHOTS.map(s=>[s.id,s.t0,s.t1]))))'], cwd=R, capture_output=True, text=True).stdout); T0 = {a: b for a, b, c in TL}; T1 = {a: c for a, b, c in TL}
W, H = 2880, 1620; im = Image.new('RGB', (W, H), '#1a1226'); d = ImageDraw.Draw(im)
F = lambda s: ImageFont.truetype(R + 'engine3d/LilitaOne.ttf', s); 
def N(s):
    f = ImageFont.truetype(R + 'engine3d/Nunito.ttf', s)
    try: f.set_variation_by_axes([700])
    except Exception: pass
    return f
d.text((60, 34), 'MIXAGEM DO EP. 8 · O FINAL', font=F(88), fill='#ffd23a')
d.text((60, 140), '4 camadas em estéreo · 10:52 · 25 músicas compostas para o episódio · 85 falas · 295 efeitos · master -14 LUFS', font=N(38), fill='#e8e0f4')
X0, X1 = 290, 2820; T = TL[-1][2]; px = lambda t: X0 + t / T * (X1 - X0); y = 226
for nome, f, cor in (('VOZES', '1_vozes', '#7ae0ff'), ('MÚSICA', '2_musica', '#ff6fb5'), ('AMBIENTE', '3_ambiente', '#5fe06a'), ('EFEITOS', '4_efeitos', '#ffb347')):
    with wave.open(R + 'ep08/mix/stems/' + f + '.wav') as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32).reshape(-1, 2) / 32768
    n = X1 - X0; b = int(T * 48000) // n; h = 262; cy = y + h // 2; e = np.array([[np.sqrt(np.mean(x[k * b:(k + 1) * b, c] ** 2)) for c in (0, 1)] for k in range(n)]); e = (e / np.quantile(e, .998)).clip(0, 1) ** .8
    d.rounded_rectangle([X0 - 10, y - 8, X1 + 10, y + h + 8], 18, outline='#3a2a50', width=4)
    for k, (l, r) in enumerate(e): d.line([(X0 + k, cy - l * h * .48), (X0 + k, cy + r * h * .48)], fill=cor)
    d.text((54, cy - 26), nome, font=F(42), fill=cor); y += h + 36
CUE = [('fio', 'grade', 'danca', 'O fio'), ('anil8', 'filha', 'demitido', 'A filha'), ('fio2', 'pega', 'internet', ''), ('abre', 'titulo', 'titulo', ''), ('gotas', 'abraco', 'vinteum', 'Gotas'), ('alivio8', 'ainda', 'aguenta', 'Alívio'), ('vidro', 'silencio', 'dorme', 'Marchinha de vidro'), ('luto8', 'fila', 'endereco', 'O boné'), ('oper', 'patio', 'semgelo', 'Operação'), ('ti1', 'rapidinho', 'rapidinho', ''), ('tiao', 'portao', 'corrente', 'Pé-de-Chumbo'), ('vilao', 'veneno', 'porta', 'Veneno'), ('derrota', 'portas', 'facil', 'Portas'), ('live', 'live1', 'live5', 'Oi. Meu nome é Helena'), ('janela', 'astronauta', 'astronauta', ''), ('caixa_rufa', 'trio', 'trio', ''), ('marcha', 'folioes', 'clientes', 'A Marchinha'), ('mordida8', 'mordem', 'karma', 'Karma'), ('caixinha', 'valdoz', 'valdoz', ''), ('vo8', 'cabe', 'porque', 'Cabe todo mundo'), ('xote', 'forro', 'concluir', 'Xote da Vó Zefa'), ('mari', 'play', 'play', ''), ('tema', 'mae', 'jussara', 'Mãe'), ('tapioca', 'barraca', 'pedido', 'Tapioca'), ('final8', 'vai', 'creditos', 'Créditos')]
CO = ['#e0344a', '#ff8ac0', '#4fc0c0', '#ffd23a', '#7ad8ff', '#ffb347', '#9a7cff', '#5fe06a', '#c9a06a']
d.text((54, y + 6), 'TRILHA', font=F(42), fill='#fff'); d.rectangle([X0, y, X1, y + 62], fill='#2a1e3a')
for k, (c, a, b, n) in enumerate(CUE):
    A, B = px(T0[a]), px(T1[b]); d.rectangle([A, y, B, y + 62], fill=CO[k % 9], outline='#120818', width=3)
    if n: fz = 30; f = F(fz)
    while n and d.textlength(n, font=f) > B - A - 10 and fz > 15: fz -= 1; f = F(fz)
    if n and d.textlength(n, font=f) <= B - A - 4: d.text(((A + B) / 2, y + 31), n, font=f, fill='#120818', anchor='mm')
A, B = px(T0['abraca']), px(T0['mae']); d.text(((A + B) / 2, y + 31), 'NENHUMA MÚSICA', font=F(20), fill='#cfc4e0', anchor='mm'); y += 92
CENAS = [('Portão', 'grade'), ('Laboratório', 'abraco'), ('Museu', 'silencio'), ('Gelo do Tião', 'patio'), ('Veneno', 'veneno'), ('A live', 'live1'), ('Paulista', 'trio'), ('Cabe todo mundo', 'ultima'), ('Xote', 'xote'), ('Guarulhos', 'guarulhos'), ('A volta', 'volta'), ('Rio', 'mae'), ('Barraca', 'barraca'), ('Créditos', 'creditos')]
for k, (n, s) in enumerate(CENAS):
    a = px(T0[s]); b = px(T0[CENAS[k + 1][1]]) if k < 13 else X1; d.line([(a, 220), (a, y + 40)], fill='#5a4a78', width=2); fz = 27
    while d.textlength(n, font=F(fz)) > b - a - 8 and fz > 14: fz -= 1
    d.text(((a + b) / 2, y + 16), n, font=F(fz), fill='#e8e0f4', anchor='mm')
y += 60
for s in range(0, 653, 60): d.text((px(s), y), '%d:%02d' % (s // 60, s % 60), font=N(24), fill='#9a90aa', anchor='mt')
im.save(R + 'ep08/mixagem_ep08.jpg', quality=93); print(y, H)
