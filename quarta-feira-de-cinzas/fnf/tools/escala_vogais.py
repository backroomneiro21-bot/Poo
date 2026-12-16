# chromatic no MODO VOGAIS (a, e, i, o, u): uma pasta por vogal, cada nota é o personagem cantando só aquela vogal.
# Fonte: chromatic/fontes/vogais/<nome>_<vogal>.wav = a vogal recortada de UM trecho contínuo de voz (sem colar pedaços).
# Mesma análise da Fala (harvest 2 passadas + stonemask, buracos tapados, d4c threshold 0, teto de aperiodicidade);
# a nota pega o miolo estável, guarda 8% do sobe-e-desce natural e ganha vibrato leve só depois de ~0,35 s.
# formante=0: o timbre da vogal não acompanha o tom (com 10% o "o" agudo virava "a" e o "a" grave virava "o").
#   python3 tools/escala_vogais.py eu 36 72   -> chromatic/eu_vogais/<v>/eu_<v>_<Nota>.wav, eu_vogais_chromatic_scale.mp3, eu_vogais_chromatic_wavs.zip
import os, sys, glob, shutil, subprocess, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from chromatic import Fala, normaliza, nome_nota, SR
nome, lo, hi = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); DUR = float(os.environ.get('DUR', 0.7))
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); ch = os.path.join(AQ, 'chromatic')
PASTA = os.path.join(ch, f'{nome}_vogais'); shutil.rmtree(PASTA, ignore_errors=True); os.makedirs(PASTA)
def nivela(y, ini=0.06, fim=0.09, teto=2.0):
    # a vogal segurada não pode ir sumindo: sobe devagar o volume onde a fonte decai (no máx. +6 dB), sem mexer no ataque nem no release
    w = int(0.05 * SR); env = np.sqrt(np.convolve(y ** 2, np.ones(w) / w, 'same')) + 1e-9
    a, b = int(ini * SR), max(int(ini * SR) + 1, len(y) - int(fim * SR)); ref = env[a:a + int(0.2 * SR)].max()
    g = np.ones(len(y)); g[a:b] = np.clip((ref / env[a:b]) ** 0.8, 1, teto)
    g[b:] = g[b - 1] if b > a else 1; g = np.convolve(g, np.ones(w) / w, 'same'); g[:a] = np.minimum(g[:a], np.linspace(1, g[a], a)) if a else g[:a]
    return y * g

tudo = []
for vg in 'aeiou':
    f = os.path.join(ch, 'fontes', 'vogais', f'{nome}_{vg}.wav')
    if not os.path.exists(f): continue
    x, sr = sf.read(f); s = Fala(x, sr, vg)
    print(f'  vogal {vg}: tom natural {nome_nota(round(s.midi))} ({s.midi:.1f}), {s.n / SR:.2f} s, lead {s.lead * 1000:.0f} ms')
    os.makedirs(os.path.join(PASTA, vg)); linha = []
    for m in range(lo, hi + 1):
        y = normaliza(nivela(s.canta(m, dur=DUR, k=0.08, rel_ms=70, vib=12, formante=0))) * 0.8
        sf.write(os.path.join(PASTA, vg, f'{nome}_{vg}_{nome_nota(m).replace("#", "s")}.wav'), y, SR)
        linha += [y, np.zeros(int(0.12 * SR))]
    esc = np.concatenate(linha); sf.write(os.path.join(PASTA, f'{nome}_escala_{vg}.wav'), esc, SR); tudo += [esc, np.zeros(int(0.6 * SR))]
sf.write(os.path.join(PASTA, f'{nome}_vogais_chromatic_completa.wav'), np.concatenate(tudo), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(PASTA, f'{nome}_vogais_chromatic_completa.wav'), '-b:a', '192k',
                os.path.join(ch, f'{nome}_vogais_chromatic_scale.mp3')], check=True)
z = os.path.join(ch, f'{nome}_vogais_chromatic_wavs.zip'); os.path.exists(z) and os.remove(z)
subprocess.run(['zip', '-qr', z, f'{nome}_vogais'], cwd=ch, check=True)
print('ok: vogais x', hi - lo + 1, 'notas,', nome_nota(lo), 'a', nome_nota(hi))
