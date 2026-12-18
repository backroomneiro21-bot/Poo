# recorta as palavras de um personagem (modo fala/palavras) das falas da série, com cortes conferidos
#   python3 tools/recorta_palavras.py <nome> <palavras.json>
#   LINGUA=en: o whisper confere em inglês (personagem que fala inglês, ex.: Four)
#   homófona: escreva "two|too" (o nome é a 1ª; o whisper pode ouvir qualquer uma, ele escolhe a grafia sozinho)
#   BURACO_MAX (ms, padrão 40) e CHEGA_MAX (ms, padrão 60), medidos na palavra como sai da classe Fala: reprova palavra com silêncio no meio ("o..kay", "Lolli..pop",
#   pedaço da vizinha antes do "be") ou que demora pra chegar na parte forte ("i-MMU-nity"): no cover viram gaguejo/falha
# palavras.json: [["ep02/vozes_v4/h04.mp3", 5.84, 6.60, "remédio"], ...]  (tempos aproximados: os do whisper)
#   5º campo "exato": tempos já conferidos no espectrograma (não procura a emenda; só tira o silêncio das pontas)
# Para cada palavra:
#   1. cada ponta do corte vai pro ponto MAIS SILENCIOSO perto do tempo do whisper (±0,12 s): é a emenda entre duas palavras;
#   2. tira o silêncio das pontas (fica 10 ms antes do som e 25 ms depois) e põe fade curto;
#   3. mede: tom natural, quanto da palavra tem voz, se estoura;
#   4. CONFERE DE OUVIDO: o whisper escuta a palavra recortada sozinha e tem que reconhecer a mesma palavra
#      (se ouviu outra coisa, o corte pegou pedaço de vizinha ou comeu parte da palavra).
# Saída: chromatic/fontes/<nome>_falaNN.wav (só as aprovadas, na ordem do json), chromatic/fontes/<nome>_origem.json,
#        conceito/pranchas/<nome>_palavras_cortes.png (onda + espectrograma de cada palavra, com o que o whisper ouviu)
import os, sys, json, glob, subprocess, unicodedata, numpy as np, soundfile as sf, pyworld as pw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from chromatic import Fala
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RAIZ = os.path.join(AQ, '..'); F = os.path.join(AQ, 'chromatic', 'fontes')
SR = 44100
nome, lista = sys.argv[1], json.load(open(sys.argv[2]))
_c = {}
def le(f):
    if f not in _c:
        _c[f] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(RAIZ, f), '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'],
                                             capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    return _c[f]
def rms(x, h):
    return np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) + 1e-9 for i in range(0, max(1, len(x) - h), h)])
def emenda(x, t, busca=0.12):   # ponto de menor volume (janela de 10 ms) perto de t
    h = int(0.005 * SR); a = max(0, int((t - busca) * SR)); b = min(len(x), int((t + busca) * SR))
    e = np.convolve(rms(x[a:b], h), np.ones(2) / 2, 'same'); return (a + int(np.argmin(e)) * h) / SR
def sem(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if c.isalpha() and unicodedata.category(c) != 'Mn')
from faster_whisper import WhisperModel
W = WhisperModel('medium', device='cpu', compute_type='int8')
def ouve(y):
    from scipy.signal import resample_poly
    z = resample_poly(np.r_[np.zeros(int(0.3 * SR)), y, np.zeros(int(0.3 * SR))], 16000, SR).astype(np.float32)
    seg, _ = W.transcribe(z, language=os.environ.get('LINGUA', 'pt'), beam_size=5, condition_on_previous_text=False, vad_filter=False)
    return ' '.join(s.text.strip() for s in seg).strip()
for f in glob.glob(os.path.join(F, f'{nome}_fala*.wav')): os.remove(f)
orig, res = {}, []
for item in lista:
    arq, a, b, pal = item[:4]; exato = len(item) > 4 and item[4] == 'exato'
    x = le(arq); a2 = a if exato else (emenda(x, a) if a > 0.02 else 0.0); b2 = b if exato else emenda(x, b)
    if b2 - a2 < 0.6 * (b - a): a2, b2 = a, b   # palavra curta colada na vizinha: a emenda encolheu o corte ("you go" do Four) -> tempos do whisper
    y = x[int(a2 * SR):int(b2 * SR)]
    # começo: 10 ms antes do 1º som (-38 dB do pico); fim: 40 ms depois do último trecho forte (-30 dB): sem cauda de respiração
    h = int(0.005 * SR); e = rms(y, h); on = np.where(e > e.max() * 10 ** (-38 / 20))[0]; fim = np.where(e > e.max() * 10 ** (-30 / 20))[0]
    s = max(0, on[0] * h - int(0.010 * SR)); t = min(len(y), (fim[-1] + 1) * h + int(0.040 * SR))
    y = y[s:t].copy(); n1, n2 = int(0.004 * SR), int(0.012 * SR); y[:n1] *= np.linspace(0, 1, n1); y[-n2:] *= np.linspace(1, 0, n2)
    f0, tt = pw.harvest(np.ascontiguousarray(y), SR, f0_floor=70, f0_ceil=800, frame_period=5); f0 = pw.stonemask(np.ascontiguousarray(y), f0, tt, SR)
    v = f0[f0 > 0]; midi = float(np.median(69 + 12 * np.log2(v / 440))) if len(v) else np.nan
    # whisper tem que ouvir A MESMA palavra: no máx. 1 letra a mais ou a menos ("gelo virou" e "Curat" reprovam)
    # palavra com som igual (homófona): "two|too" -> o nome é a 1ª, o whisper pode ouvir qualquer uma
    alts = pal.split('|'); pal = alts[0]; ouviu = ouve(y); o_ = sem(ouviu)
    ok = any((p_ in o_ and len(o_) <= len(p_) + 1) or (o_ in p_ and len(o_) >= len(p_) - 1 and len(o_) >= 2) for p_ in map(sem, alts))
    ok = ok and np.abs(y).max() < 0.99 and (f0 > 0).mean() > 0.3
    # buraco: depois de chegar perto do pico (-4 dB), trecho abaixo de -18 dB que volta acima de -8 dB; chega: ms até o -4 dB
    # medido na palavra COMO ELA SAI na chromatic/cover (Fala corta a entrada lenta e o que vem antes da parte forte)
    z = Fala(y, SR, pal).canta(round(midi), None, k=0.03, afina=False) if np.isfinite(midi) else y
    db = 20 * np.log10(rms(z, int(0.005 * SR)) / rms(z, int(0.005 * SR)).max()); i0 = int(np.argmax(db > -4)); chega = i0 * 5; bur = 0; j = i0
    while j < len(db):
        if db[j] < -18:
            k_ = j
            while k_ < len(db) and db[k_] < -18: k_ += 1
            if k_ < len(db) and (db[k_:] > -8).any(): bur = max(bur, (k_ - j) * 5)
            j = k_
        else: j += 1
    falha = (f'buraco de {bur} ms no meio' if bur > float(os.environ.get('BURACO_MAX', 40)) else '') or (f'demora {chega} ms pra chegar no forte' if chega > float(os.environ.get('CHEGA_MAX', 60)) else '')
    ok = ok and not falha
    r = dict(palavra=pal, arquivo=arq, de=round(a2 + s / SR, 3), ate=round(a2 + t / SR, 3), dur=round(len(y) / SR, 3),
             tom=round(midi, 1), voz=round(float((f0 > 0).mean()), 2), whisper_ouviu=ouviu, aprovada=bool(ok), y=y, falha=falha)
    res.append(r)
    print(f"  {pal:10s} {r['de']:.3f}-{r['ate']:.3f} ({r['dur']:.2f} s) tom {midi:5.1f} voz {100 * r['voz']:.0f}%  whisper ouviu: \"{ouviu}\"  {'ok' if ok else 'REPROVADA'}{' (' + falha + ')' if falha else ''}", flush=True)
n = 0
for r in res:
    if not r['aprovada']: continue
    n += 1; sf.write(os.path.join(F, f'{nome}_fala{n:02d}.wav'), r['y'], SR)
    orig[f'fala{n:02d}'] = {k: r[k] for k in ('palavra', 'arquivo', 'de', 'ate', 'tom', 'whisper_ouviu')}
orig['reprovadas'] = [{k: r[k] for k in ('palavra', 'arquivo', 'de', 'ate', 'whisper_ouviu', 'falha')} for r in res if not r['aprovada']]
json.dump(orig, open(os.path.join(F, f'{nome}_origem.json'), 'w'), indent=1, ensure_ascii=False)
# prancha dos cortes
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
nc = 5; nl = (len(res) + nc - 1) // nc
# 3 faixas por linha: espaço pro título, onda e espectrograma (sem o título de uma linha cair no espectrograma da de cima)
fig, ax3 = plt.subplots(nl * 3, nc, figsize=(4.4 * nc, 4.2 * nl), facecolor='#fff6e0', gridspec_kw=dict(height_ratios=[1.0, 1, 2.2] * nl, hspace=0.05), squeeze=False)
for a_ in ax3[0::3].flat: a_.axis('off')
ax = np.array([r for i in range(nl) for r in (ax3[3 * i + 1], ax3[3 * i + 2])])   # linhas: onda, espectrograma, onda, ...
for i in range(nl * nc):
    A, B = ax[2 * (i // nc), i % nc], ax[2 * (i // nc) + 1, i % nc]
    if i >= len(res): A.axis('off'); B.axis('off'); continue
    r = res[i]; y = r['y']; tt = np.arange(len(y)) / SR; cor = '#0a7a2a' if r['aprovada'] else '#b02020'
    A.plot(tt, y, color=cor, lw=0.6); A.set_xlim(0, tt[-1]); A.set_yticks([]); A.set_xticks([])
    A.set_title(f"{'fala%02d · ' % (sum(q['aprovada'] for q in res[:i + 1])) if r['aprovada'] else 'reprovada · '}\"{r['palavra']}\"  {r['dur']:.2f} s\nwhisper ouviu: \"{r['whisper_ouviu']}\"" + (f"\n{r['falha']}" if r['falha'] else ''),
                fontsize=11, color=cor, weight='bold')
    B.specgram(y, NFFT=1024, Fs=SR, noverlap=896, cmap='magma', vmin=-120); B.set_ylim(0, 5000); B.set_yticks([0, 2000, 4000])
fig.suptitle(f'{nome}: palavras recortadas das falas da série (corte na emenda mais silenciosa; verde = whisper reconheceu a palavra sozinha; tempo em segundos)', fontsize=15)
plt.subplots_adjust(left=0.03, right=0.99, top=0.93, bottom=0.04); plt.savefig(os.path.join(AQ, 'conceito', 'pranchas', f'{nome}_palavras_cortes.png'), dpi=60, facecolor=fig.get_facecolor())
print('ok:', n, 'palavras aprovadas de', len(res))
