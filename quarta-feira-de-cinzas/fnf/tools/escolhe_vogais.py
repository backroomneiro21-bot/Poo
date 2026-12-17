# escolhe as 5 vogais (a, e, i, o, u) de um personagem entre vários trechos candidatos das falas dele (modo vogais)
#   python3 tools/escolhe_vogais.py <nome> <candidatos.json> <nota_de> <nota_ate>
# candidatos.json: {"a": [["ep03/vozes/z04.mp3", 0.80, 1.00, "Anil"], ...], "e": [...], ...}  (tempos aproximados, da palavra)
# Para cada candidato:
#   1. acha o NÚCLEO da vogal dentro da janela: o maior trecho contínuo com voz, volume alto (até 15 dB do pico)
#      e timbre parado (o cepstro do envelope do WORLD muda pouco de um quadro pro outro): tira as consoantes e as passagens;
#   2. gera notas de teste (uma a cada 3 semitons na extensão pedida, 0,7 s, igual à escala) e mede o "engasgo"
#      (volume que cai e volta no meio da nota) e se a nota fica 100% com voz;
#   3. calcula o timbre (cepstro, coeficientes 1–15 até 5 kHz) do núcleo.
# Depois escolhe UMA versão de cada vogal: entre as que passam (engasgo ≤ 4,5 dB, voz ≥ 97%, núcleo ≥ 0,09 s,
# e nenhuma queda de volume > 6 dB dentro da própria vogal — soluço de glote, tipo o "É" que trava no meio),
# a combinação em que as 5 vogais ficam mais longe umas das outras (a menor distância entre duas vogais é a maior possível).
# Teste de OUVIDO pelos formantes (F1/F2, Praat, mediana com 5 tetos): a combinação tem que ter as 5 vogais no lugar certo
# do "mapa das vogais" do português (cada uma mais perto da sua categoria que de qualquer outra), depois de ajustar UMA escala
# pro tamanho do trato vocal do personagem (normalização do falante: voz grave/aguda, criança/idosa). Tira as que são outra vogal
# disfarçada (ex.: "GOSta" recortado que soa "a", "viu" que soa "u").
# ESC=0.85 pra voz masculina (tetos e categorias 15% mais baixos); padrão 1.0 (feminina).
# Saída: chromatic/fontes/vogais/<nome>_<v>.wav, chromatic/fontes/<nome>_vogais_origem.json e conceito/pranchas/<nome>_vogais_escolha.png
import os, sys, json, itertools, subprocess, numpy as np, soundfile as sf, pyworld as pw, parselmouth   # pip install praat-parselmouth
from scipy.fft import dct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from chromatic import Fala, normaliza, nivela, nome_nota, hz, SR
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); RAIZ = os.path.join(AQ, '..')
nome, cand_f, lo, hi = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
CAND = json.load(open(cand_f)); FP = 5.0
_c = {}
def le(f):
    if f not in _c:
        _c[f] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(RAIZ, f), '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'],
                                             capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    return _c[f]
def ceps_q(sp):   # cepstro do envelope por quadro (até 5 kHz)
    fr = np.linspace(0, SR / 2, sp.shape[1]); return dct(np.log(sp[:, fr < 5000] + 1e-12), norm='ortho', axis=1)[:, 1:16]
def nucleo(f, a, b):
    x = np.ascontiguousarray(le(f)[int(a * SR):int(b * SR)])
    f0, t = pw.harvest(x, SR, f0_floor=60, f0_ceil=900, frame_period=FP); f0 = pw.stonemask(x, f0, t, SR); sp = pw.cheaptrick(x, f0, t, SR)
    hop = int(SR * FP / 1000); en = np.array([np.sqrt(np.mean(x[i * hop:i * hop + 2 * hop] ** 2)) + 1e-9 for i in range(len(f0))])
    db = 20 * np.log10(en / en.max()); C = ceps_q(sp)
    flux = np.r_[0, np.linalg.norm(np.diff(C, axis=0), axis=1)]; fl = np.convolve(flux, np.ones(5) / 5, 'same')
    ok = (f0 > 0) & (db > -15)
    lim = np.median(fl[ok]) * 1.6 if ok.any() else 0
    bom = ok & (fl <= lim)
    # maior trecho bom (tolera 1 quadro ruim no meio)
    best = (0, 0); i = 0
    while i < len(bom):
        if bom[i]:
            j = i; ruins = 0
            while j < len(bom) and (bom[j] or (ruins < 1 and j + 1 < len(bom) and bom[j + 1])): ruins += (not bom[j]); j += 1
            if j - i > best[1] - best[0]: best = (i, j)
            i = j
        else: i += 1
    i0, i1 = best
    s = a + max(0, i0 - 1) * FP / 1000; e = a + min(len(f0), i1 + 1) * FP / 1000
    return s, e, C[i0:i1].mean(0) if i1 > i0 else C.mean(0)
def recorta(f, s, e):
    y = le(f)[int(s * SR):int(e * SR)].copy(); n1, n2 = int(0.004 * SR), int(0.008 * SR)
    y[:n1] *= np.linspace(0, 1, n1); y[-n2:] *= np.linspace(1, 0, n2); return y
def queda_fonte(y):   # soluço/glote dentro da própria vogal: volume (janelas de 10 ms) que cai e volta, sem contar as pontas
    h = int(0.01 * SR); e = np.array([np.sqrt(np.mean(y[i:i + h] ** 2)) for i in range(0, len(y) - h, h)]) + 1e-12; mid = e[1:-2]
    return max((20 * np.log10(min(mid[:i].max(), mid[i + 1:].max()) / mid[i]) for i in range(1, len(mid) - 1)), default=0)
def engasgo(y):
    h = int(0.02 * SR); e = np.array([np.sqrt(np.mean(y[i:i + h] ** 2)) for i in range(0, len(y) - h, h)]); mid = e[3:-4]
    return max(20 * np.log10(min(mid[:i].max(), mid[i + 1:].max()) / (mid[i] + 1e-12)) for i in range(1, len(mid) - 1)) if len(mid) > 2 else 0
ESC = float(os.environ.get('ESC', 1.0))
def bark(f): return 26.81 * f / (1960 + f) - 0.53
# médias de F1/F2 de vogais orais do português brasileiro, voz feminina (e/o têm a versão fechada e a aberta: ê/é, ô/ó)
PROTO = {'i': [(320, 2600)], 'e': [(430, 2350), (620, 2150)], 'a': [(900, 1550)], 'o': [(460, 950), (660, 1080)], 'u': [(350, 820)]}
def formantes(f, s, e):
    x = le(f)[int((s - 0.03) * SR):int((e + 0.03) * SR)]; snd = parselmouth.Sound(x, SR); r = []
    for teto in (4500, 5000, 5500, 6000, 6500):
        fm = snd.to_formant_burg(0.005, 5, teto * ESC, 0.025); ts = np.arange(0.03, snd.duration - 0.03, 0.005)
        r.append([np.nanmedian([fm.get_value_at_time(k, t) for t in ts]) for k in (1, 2)])
    return np.median(np.array(r), 0)
def margens(F, alfa):   # quanto cada vogal está mais perto da sua categoria do que da vizinha (bark), com a escala do falante alfa
    # e/o têm 2 variantes (ê/é, ô/ó). Numa combinação com o "o" e o "e" já escolhidos, só a variante que eles REALMENTE são
    # concorre com as outras vogais: se o "o" é um "ó" aberto, o "u" não pode ser confundido com um "ô" que não está no conjunto.
    P = {w: [(p1 * alfa, p2 * alfa) for p1, p2 in PROTO[w]] for w in PROTO}
    def d(f, p): return np.hypot(bark(f[0]) - bark(p[0]), bark(f[1]) - bark(p[1]))
    for w in 'eo':
        if w in F and len(F) > 1: P[w] = [min(P[w], key=lambda p: d(F[w], p))]
    out = {}
    for v, f in F.items():
        dd = {w: min(d(f, p) for p in P[w]) for w in 'aeiou'}
        out[v] = min(dd[w] for w in 'aeiou' if w != v) - dd[v]
    return out
ALFAS = np.linspace(0.8, 1.25, 19) * ESC
TESTE = list(range(lo, hi + 1, 3))
INFO = {}
for v, lst in CAND.items():
    INFO[v] = []
    for item in lst:
        f, a, b, rot = item[:4]; marca = item[4] if len(item) > 4 else ''   # marca: 'nasal' (vogal anasalada, tipo "sim", "mundo")
        s, e, cc = nucleo(f, a, b)
        if e - s < 0.06: print(f'  {v} {rot:14s} núcleo curto demais ({e - s:.2f} s): descartado'); continue
        y = recorta(f, s, e)
        try: F = Fala(y, SR, f'{v}:{rot}')
        except Exception as ex: print('  descartado', v, rot, ex); continue
        engs, vozes = [], []
        for m in TESTE:
            z = normaliza(nivela(F.canta(m, dur=0.7, k=0.08, rel_ms=70, vib=12, formante=0, centra=True))) * 0.8
            engs.append(engasgo(z))
            # voz: vale o detector que ouviu voz (dio ou Praat). No "i" agudo o 4º harmônico fica mais forte que a fundamental
            # e o dio "perde" a voz numa nota limpa (C6 do "faRInha": dio 60%, Praat 100%)
            f0, _ = pw.dio(np.ascontiguousarray(z), SR, f0_floor=hz(m) / 2.5, f0_ceil=1600, frame_period=5)
            pp = parselmouth.Sound(z, SR).to_pitch_ac(0.005, hz(m) / 2, 15, False, 0.03, 0.45, 0.01, 0.35, 0.14, 2000).selected_array['frequency']
            vozes.append(max((f0[10:-14] > 0).mean(), (pp[8:-16] > 0).mean()))
        d = dict(v=v, rot=rot, f=f, s=round(s, 3), e=round(e, 3), dur=round(e - s, 3), midi=round(F.midi, 1), voz_fonte=round(float(F.v.mean()), 3), queda=round(float(queda_fonte(y)), 1),
                 eng=round(float(max(engs)), 1), voz=round(float(min(vozes)), 3), ceps=cc, y=y, nasal='nasal' in marca,
                 tremido=round(float(np.nanstd(F.m[F.v]) * 100), 0),   # quanto o tom balança dentro da vogal (cents)
                 F=formantes(f, s, e))
        INFO[v].append(d)
# escala do falante (tamanho do trato vocal): a que põe mais candidatos no lugar certo (soma das margens limitadas)
ALFA = max(ALFAS, key=lambda al: sum(np.clip(margens({d['v']: d['F']}, al)[d['v']], -2, 2) for v in INFO for d in INFO[v]))
TOM = np.median([d['midi'] for v in INFO for d in INFO[v]])   # tom típico da fala do personagem (grito = tom bem mais alto)
print(f'escala do falante {ALFA:.2f}, tom típico {nome_nota(round(TOM))}')
for v in INFO:
    for d in INFO[v]:
        F, rot, s, e = None, d['rot'], d['s'], d['e']
        d['marg_solo'] = max(margens({v: d['F']}, al)[v] for al in (ALFA * 0.95, ALFA, ALFA * 1.05))   # é essa vogal mesmo, nessa voz?
        # sozinha só reprova a vogal CLARAMENTE disfarçada (margem < -0,8 bark); a fronteira ô/u e ê/i quem decide é a combinação
        d['passa'] = d['eng'] <= 4.5 and d['voz'] >= 0.965 and d['dur'] >= 0.09 and d['voz_fonte'] >= 0.9 and d['queda'] <= 6 and d['marg_solo'] > -0.8
        print(f"  {v} {rot:14s} núcleo {s:.2f}-{e:.2f} ({e - s:.2f} s) tom {nome_nota(round(d['midi']))} tremido {d['tremido']:3.0f} c{' nasal' if d['nasal'] else ''} engasgo {d['eng']:4.1f} dB voz {100 * d['voz']:.0f}% (fonte {100 * d['voz_fonte']:.0f}%, queda {d['queda']} dB) F1 {d['F'][0]:4.0f} F2 {d['F'][1]:4.0f} margem {d['marg_solo']:+.1f} {'ok' if d['passa'] else '--'}", flush=True)
# melhor combinação: a menor distância entre duas vogais é a maior possível (só candidatos que passam; se nenhum passa, usa todos)
opc = {v: [d for d in INFO[v] if d['passa']] or INFO[v] for v in INFO}
falta = [v for v in 'aeiou' if not opc.get(v)]
if falta: sys.exit(f'sem nenhum candidato com voz pra: {", ".join(falta)} — precisa de mais falas do personagem com essa(s) vogal(is)')
melhor, best = None, -1e9; ranking = []
for comb in itertools.product(*[opc[v] for v in 'aeiou']):
    dm = min(np.linalg.norm(p['ceps'] - q['ceps']) for p, q in itertools.combinations(comb, 2))
    # formantes: a melhor escala do falante pra combinação inteira; vale a PIOR vogal (a mais perto de virar outra)
    fm = max(min(margens({d['v']: d['F'] for d in comb}, al).values()) for al in (ALFA * 0.95, ALFA, ALFA * 1.05))
    dm += 12 * min(fm, 1.5) - (40 if fm <= 0 else 0)   # combinação com uma vogal fora do lugar só entra se não houver outra
    # desempates: menos engasgo, vogal oral (a anasalada soa "im"/"um"), tom firme (grito balança) e vogal mais longa (estica menos)
    # + mesma "força" de voz nas 5 (uma vogal gritada no meio de vogais faladas destoa): 0,8 por semitom além de ±3 do tom típico
    pena = sum(0.3 * d['eng'] + 6 * d['nasal'] + 0.03 * d['tremido'] - 20 * min(d['dur'], 0.25) + 0.8 * max(0, abs(d['midi'] - TOM) - 3) for d in comb)
    ranking.append((dm - pena, dm, pena, '/'.join(d['rot'] for d in comb) + f'  (formantes: pior margem {fm:+.1f} bark)'))
    if dm - pena > best: best, melhor = dm - pena, comb
for r in sorted(ranking, reverse=True)[:8]: print(f'   nota {r[0]:6.1f} = distância {r[1]:5.1f} - pena {r[2]:5.1f}  {r[3]}')
os.makedirs(os.path.join(AQ, 'chromatic', 'fontes', 'vogais'), exist_ok=True); orig = {}
for d in melhor:
    sf.write(os.path.join(AQ, 'chromatic', 'fontes', 'vogais', f"{nome}_{d['v']}.wav"), d['y'], SR)
    orig[d['v']] = dict(de_onde=d['rot'], arquivo=d['f'], de=d['s'], ate=d['e'], tom=nome_nota(round(d['midi'])), engasgo_teste_dB=d['eng'],
                        F1=round(float(d['F'][0])), F2=round(float(d['F'][1])))
dists = {f"{p['v']}-{q['v']}": round(float(np.linalg.norm(p['ceps'] - q['ceps'])), 1) for p, q in itertools.combinations(melhor, 2)}
orig['distancias_entre_vogais'] = dists
json.dump(orig, open(os.path.join(AQ, 'chromatic', 'fontes', f'{nome}_vogais_origem.json'), 'w'), ensure_ascii=False, indent=1)
print('escolhidas:', {d['v']: d['rot'] for d in melhor}, '| menor distância entre vogais', min(dists.values()), dists)
# prancha: todos os candidatos (espectrograma do núcleo) com a escolhida marcada
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
nmax = max(len(INFO[v]) for v in INFO)
fig, ax = plt.subplots(5, nmax, figsize=(4.2 * nmax, 15), facecolor='#fff6e0', squeeze=False)
for r, v in enumerate('aeiou'):
    for c in range(nmax):
        A = ax[r, c]
        if c >= len(INFO[v]): A.axis('off'); continue
        d = INFO[v][c]; esc = d is next(m for m in melhor if m['v'] == v)
        A.specgram(d['y'], NFFT=1024, Fs=SR, noverlap=960, cmap='magma', vmin=-120); A.set_ylim(0, 4000); A.set_yticks([0, 1000, 2000, 3000])
        A.set_title(f"\"{v}\" ← {d['rot']}  {d['dur']:.2f} s\neng {d['eng']} dB · voz {100 * d['voz']:.0f}% · queda {d['queda']}\nF1 {d['F'][0]:.0f} F2 {d['F'][1]:.0f} · margem {d['marg_solo']:+.1f}", fontsize=11,
                    color='#0a7a2a' if esc else ('#333' if d['passa'] else '#b02020'), weight='bold' if esc else None)
        if esc:
            for s_ in A.spines.values(): s_.set_color('#0a7a2a'); s_.set_linewidth(5)
fig.suptitle(f'{nome}: candidatos de cada vogal (verde = escolhida: as 5 mais diferentes entre si, sem engasgo; vermelho = reprovada)', fontsize=16)
plt.tight_layout(); plt.savefig(os.path.join(AQ, 'conceito', 'pranchas', f'{nome}_vogais_escolha.png'), dpi=55, facecolor=fig.get_facecolor())
print('ok')
