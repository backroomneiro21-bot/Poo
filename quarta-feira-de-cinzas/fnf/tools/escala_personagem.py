# chromatic scale de qualquer personagem a partir de sílabas recortadas da voz dele (chromatic/fontes/<nome>_<sílaba>.wav):
# uma nota por semitom, timbre natural (formantes intactos), como as chromatics do FNF.
# Arquivos <nome>_falaNN.wav = falas inteiras (modo fala: a palavra como foi dita, afinada na nota);
# os outros = sílabas com a vogal sustentada (modo antigo).
#   python3 tools/escala_personagem.py pencil 48 84      -> chromatic/pencil/, pencil_chromatic_scale.mp3, pencil_chromatic_wavs.zip
import os, sys, glob, shutil, subprocess, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from chromatic import Silaba, Fala, gera_escala, gera_escala_fala, nome_nota
nome, lo, hi = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); ch = os.path.join(AQ, 'chromatic'); PASTA = os.path.join(ch, nome)
shutil.rmtree(PASTA, ignore_errors=True)
sil = []
for f in sorted(glob.glob(os.path.join(ch, 'fontes', f'{nome}_*.wav'))):
    rot = os.path.basename(f)[len(nome) + 1:-4]; x, sr = sf.read(f)
    s = (Fala if rot.startswith('fala') else Silaba)(x, sr, rot); sil.append(s)
    print(f'  sílaba {s.nome}: tom natural {nome_nota(round(s.midi))} ({s.midi:.1f})')
# K=0.06 pra quem fala com o tom caindo muito no fim da palavra (guarda menos do sobe-e-desce, fica mais afinado)
kw = {'k': float(os.environ['K'])} if os.environ.get('K') else {}
if all(isinstance(s, Fala) for s in sil): gera_escala_fala(sil, list(range(lo, hi + 1)), PASTA, nome, **kw)
else: gera_escala(sil, list(range(lo, hi + 1)), PASTA, nome, formante=0)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(PASTA, f'{nome}_chromatic_completa.wav'), '-b:a', '192k', os.path.join(ch, f'{nome}_chromatic_scale.mp3')], check=True)
z = os.path.join(ch, f'{nome}_chromatic_wavs.zip'); os.path.exists(z) and os.remove(z)
subprocess.run(['zip', '-qr', z, nome], cwd=ch, check=True)
print('ok:', len(sil), 'sílabas x', hi - lo + 1, 'notas,', nome_nota(lo), 'a', nome_nota(hi))
