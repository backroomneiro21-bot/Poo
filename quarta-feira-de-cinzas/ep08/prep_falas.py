# corta o silêncio das falas do Ep. 8, mede a duração e gera a boca quadro a quadro (30 fps) pelo som:
# AB = abertura (volume), LA = boca larga (é, i: energia aguda), RE = boca redonda (ó, u: energia grave) -> dados.mjs
import json, os, re, subprocess, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); SR = 48000; os.makedirs(os.path.join(D, 'vozes_trim'), exist_ok=True)
F = json.load(open(os.path.join(D, 'falas.json')))
# falas de episódios antigos que voltam (o áudio da Mari e o começo da frase do Baltazar): id -> [quem, texto, mp3, corte em s]
PR = json.load(open(os.path.join(D, 'falas_prontas.json'))); R7 = os.path.dirname(D); CORTE = {'b06': 1.80}; PROV = {}
F += [[k, '', v[0], v[1], v[1]] for k, v in PR.items()]
AGUDO = {'bi01': 3.0}  # voz de criança: sobe em semitons
fator, dur, AB, LA, RE, txt, quem, falta = {}, {}, {}, {}, {}, {}, {}, []
dig = lambda v: ''.join(str(int(round(x * 9))) for x in np.clip(v, 0, 1))
def suaviza(v, k=(0.25, 0.5, 0.25)): return np.convolve(np.pad(v, 1, 'edge'), k, 'valid')
for lid, vid, spk, t, limpo in F:
    src = os.path.join(R7, PR[lid][2]) if lid in PR else os.path.join(D, 'vozes', lid + '.mp3'); out = os.path.join(D, 'vozes_trim', lid + '.wav'); txt[lid] = limpo; quem[lid] = spk
    if not os.path.exists(src):
        falta.append(lid); n = int(PROV.get(lid, 2) * 30); dur[lid] = PROV.get(lid, 2); k = np.arange(n); AB[lid] = dig(np.abs(np.sin(k * 0.62)) * 0.8); LA[lid] = dig(0.5 + 0.5 * np.sin(k * 0.21)); RE[lid] = dig(0.5 - 0.5 * np.sin(k * 0.21))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'anullsrc=r={SR}:cl=mono', '-t', str(dur[lid]), out], check=True); continue
    af = []
    if lid in AGUDO: f = 2 ** (AGUDO[lid] / 12); af = ['-af', f'asetrate={int(44100 * f)},aresample={SR},atempo={1 / f * 1.04:.5f}']
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, *(['-ar', '44100'] if False else []), *(['-af', 'aresample=44100,' + af[1]] if af else []), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    if lid in CORTE: a = a[:int(CORTE[lid] * SR)]
    w = int(SR * 0.02); r = np.sqrt(np.convolve(a * a, np.ones(w) / w, 'same')); thr = max(0.008, r.max() * 0.04)
    on = np.where(r > thr)[0]; i0 = max(0, on[0] - int(SR * 0.04)); i1 = min(len(a), on[-1] + int(SR * 0.12)); a = a[i0:i1].copy()
    fade = int(SR * 0.01); a[:fade] *= np.linspace(0, 1, fade); a[-fade:] *= np.linspace(1, 0, fade)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', out], input=a.astype(np.float32).tobytes(), check=True)
    hop = SR // 30; n = int(np.ceil(len(a) / hop)); N = 2048; win = np.hanning(N); fr = np.fft.rfftfreq(N, 1 / SR); p = np.pad(a, (N // 2, N + hop)); e = np.zeros(n); la = np.zeros(n); re_ = np.zeros(n); sib = np.zeros(n)
    for k in range(n):
        s = p[k * hop + hop // 2:k * hop + hop // 2 + N] * win; S = np.abs(np.fft.rfft(s)) ** 2; b = lambda x, y: S[(fr >= x) & (fr < y)].sum()
        e[k] = np.sqrt(np.mean(s * s)); L, M, H, X = b(220, 950), b(950, 1700), b(1700, 3300), b(4200, 11000); T = L + M + H + 1e-9
        la[k] = np.clip((H / T - 0.05) / 0.22, 0, 1); re_[k] = np.clip((L / T - 0.80) / 0.17, 0, 1) * (1 - la[k]); sib[k] = X / (T + X)
    e = np.clip(e / (np.percentile(e, 88) + 1e-6), 0, 1) ** 0.8; e = np.where(sib > 0.45, e * 0.35, e)
    AB[lid] = dig(suaviza(e)); LA[lid] = dig(suaviza(la)); RE[lid] = dig(suaviza(re_)); dur[lid] = round(len(a) / SR, 3)
J = lambda x: json.dumps(x, ensure_ascii=False)
open(os.path.join(D, 'dados.mjs'), 'w').write(f'// gerado por prep_falas.py\nexport const DUR = {J(dur)};\nexport const AB = {J(AB)};\nexport const LA = {J(LA)};\nexport const RE = {J(RE)};\nexport const TXT = {J(txt)};\nexport const QUEM = {J(quem)};\n')
print(round(sum(dur.values()), 1), 's de fala em', len(dur), 'falas; faltam', falta); print(dur)
