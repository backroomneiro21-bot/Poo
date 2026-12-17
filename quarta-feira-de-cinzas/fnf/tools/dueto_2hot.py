# dueto da 2hot: uma voz no lugar do Pico e outra no lugar do Darnell (cada uma feita antes com o cover_2hot.py)
#   python3 tools/dueto_2hot.py amigo_vogais eu_vogais_darnell dueto_amigo_eu
#     -> build/cover_2hot_<nome>/ (Inst, Voices-Player, Voices-Opponent, mix) e conceito/covers/2hot_<nome>.mp3
import os, sys, subprocess, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from cover_2hot import le
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); SRC = '/opt/psych/PsychEngine/assets/songs/2hot'; SR = 44100
tp, td, nome = sys.argv[1:4]
OUT = os.path.join(AQ, 'build', f'cover_2hot_{nome}'); os.makedirs(OUT, exist_ok=True)
inst = le(os.path.join(SRC, 'Inst.ogg')); N = len(inst)
fix = lambda z: np.r_[z, np.zeros((max(0, N - len(z)), 2))][:N]
pico0, darn0 = fix(le(os.path.join(SRC, 'Voices-Player.ogg'))), fix(le(os.path.join(SRC, 'Voices-Opponent.ogg')))
vp = fix(sf.read(os.path.join(AQ, 'build', f'cover_2hot_{tp}', 'Voices-Player.wav'))[0])
vd = fix(sf.read(os.path.join(AQ, 'build', f'cover_2hot_{td}', 'Voices-Opponent.wav'))[0])
rms = lambda z: np.sqrt(np.mean(z[np.abs(z) > 1e-4] ** 2))
# cada voz nova no mesmo volume da voz original que ela substitui
gp, gd = rms(pico0) / rms(vp), rms(darn0) / rms(vd)
mix = inst + vp * gp + vd * gd; mix = mix / np.abs(mix).max() * 0.95
for f, z in (('Inst.wav', inst), ('Voices-Player.wav', vp), ('Voices-Opponent.wav', vd), (f'cover_2hot_{nome}.wav', mix)):
    sf.write(os.path.join(OUT, f), z.astype(np.float32), SR)
os.makedirs(os.path.join(AQ, 'conceito', 'covers'), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(OUT, f'cover_2hot_{nome}.wav'), '-b:a', '192k', os.path.join(AQ, 'conceito', 'covers', f'2hot_{nome}.mp3')], check=True)
print('ok', nome, 'ganhos', round(gp, 2), round(gd, 2))
