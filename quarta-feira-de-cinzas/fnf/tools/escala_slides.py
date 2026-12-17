# chromatic com SLIDE (portamento / glide) nas notas longas, nos dois modos (palavras e vogais).
# Cada nota longa (1 s) sai em 5 versões, como as "slide notes" do FL Studio e os bends dos cantores:
#   sobe        -> entra 3 semitons abaixo e desliza até a nota (scoop), ~0,22 s
#   cai         -> segura a nota e cai 7 semitons no fim (fall), últimos 0,3 s
#   onda        -> sobe 2 semitons e volta no meio da nota (bend)
#   slide_cima  -> começa na nota e desliza 1 tom acima no meio, e fica lá (slide note do FL)
#   slide_baixo -> começa na nota e desliza 1 tom abaixo no meio, e fica lá
# A parte segurada fica afinada (vibrato leve de ±10–12 cents depois de 0,35 s); a curva do slide é suave (smoothstep).
#   FALAS=01,02,03,05,06 python3 tools/escala_slides.py eu 36 72
#     -> chromatic/<nome>_slides/{vogais,fala}/..., <nome>_slides_{vogais,fala}_demo.mp3, <nome>_slides_{vogais,fala}_wavs.zip
import os, sys, glob, shutil, subprocess, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from chromatic import Fala, normaliza, nome_nota, SR, nivela
nome, lo, hi = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); DUR = float(os.environ.get('DUR', 1.0))
MODOS = os.environ.get('MODOS', 'vogais,fala').split(',')
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); ch = os.path.join(AQ, 'chromatic'); BASE = os.path.join(ch, f'{nome}_slides')

ss = lambda x: (lambda u: u * u * (3 - 2 * u))(np.clip(x, 0, 1))   # smoothstep: começa e termina devagar
TIPOS = {
    'sobe':        lambda t, L: -300 * (1 - ss(t / 0.22)),
    'cai':         lambda t, L: -700 * np.clip((t - (L - 0.3)) / 0.3, 0, 1) ** 2,
    'onda':        lambda t, L: 200 * np.sin(np.pi * np.clip((t - 0.25 * L) / (0.5 * L), 0, 1)) ** 2,
    'slide_cima':  lambda t, L: 200 * ss((t - 0.35 * L) / (0.2 * L)),
    'slide_baixo': lambda t, L: -200 * ss((t - 0.35 * L) / (0.2 * L)),
}
DEMO = [48, 52, 55, 60]   # C3 E3 G3 C4 em cada tipo, pra ouvir rápido

def fontes(modo):
    if modo == 'vogais':
        return [(vg, os.path.join(ch, 'fontes', 'vogais', f'{nome}_{vg}.wav')) for vg in 'aeiou' if os.path.exists(os.path.join(ch, 'fontes', 'vogais', f'{nome}_{vg}.wav'))]
    sel = os.environ.get('FALAS'); fs = sorted(glob.glob(os.path.join(ch, 'fontes', f'{nome}_fala*.wav')))
    if sel: fs = [f for f in fs if f[-6:-4] in sel.split(',')]
    return [(os.path.basename(f)[len(nome) + 1:-4], f) for f in fs]

for modo in MODOS:
    PASTA = os.path.join(BASE, modo); shutil.rmtree(PASTA, ignore_errors=True); demo = []
    for rot, f in fontes(modo):
        x, sr = sf.read(f); s = Fala(x, sr, rot); os.makedirs(os.path.join(PASTA, rot))
        for m in range(lo, hi + 1):
            for tipo, cv in TIPOS.items():
                if modo == 'vogais': y = nivela(s.canta(m, dur=DUR, k=0.08, rel_ms=70, vib=12, formante=0, bend=cv))
                else: y = s.canta(m, dur=DUR, k=0.06, rel_ms=60, vib=10, bend=cv)
                y = normaliza(y) * 0.8
                sf.write(os.path.join(PASTA, rot, f'{nome}_{rot}_{nome_nota(m).replace("#", "s")}_{tipo}.wav'), y, SR)
                if m in DEMO: demo += [y, np.zeros(int(0.15 * SR))]
        demo.append(np.zeros(int(0.5 * SR))); print(f'  {modo} {rot}: tom natural {nome_nota(round(s.midi))}, {hi - lo + 1} notas x {len(TIPOS)} slides')
    w = os.path.join(BASE, f'{nome}_slides_{modo}_demo.wav'); sf.write(w, np.concatenate(demo), SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-b:a', '192k', os.path.join(ch, f'{nome}_slides_{modo}_demo.mp3')], check=True)
    z = os.path.join(ch, f'{nome}_slides_{modo}_wavs.zip'); os.path.exists(z) and os.remove(z)
    subprocess.run(['zip', '-qr', z, os.path.join(f'{nome}_slides', modo)], cwd=ch, check=True)
print('ok')
