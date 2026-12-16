# chromatic scale do Toninho: uma nota por semitom de Mi2 a Mi4 (faixa da voz dele: ele fala em volta de Ré#3),
# com o timbre natural (formantes intactos), como as chromatics de verdade do FNF
import os, sys, shutil, subprocess, soundfile as sf
sys.path.insert(0, os.path.dirname(__file__)); from chromatic import Silaba, gera_escala
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); PASTA = os.path.join(AQ, 'chromatic', 'toninho')
shutil.rmtree(PASTA, ignore_errors=True)
sil = []
for n in ['nao', 'dois', 'o', 'vai', 'mais', 'de']:
    x, sr = sf.read(os.path.join(AQ, 'chromatic', 'fontes', f'toninho_{n}.wav')); sil.append(Silaba(x, sr, n))
gera_escala(sil, list(range(40, 65)), PASTA, 'toninho', formante=0)
ch = os.path.join(AQ, 'chromatic')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(PASTA, 'toninho_chromatic_completa.wav'), '-b:a', '192k', os.path.join(ch, 'toninho_chromatic_scale.mp3')], check=True)
z = os.path.join(ch, 'toninho_chromatic_wavs.zip'); os.path.exists(z) and os.remove(z)
subprocess.run(['zip', '-qr', z, 'toninho'], cwd=ch, check=True); print('ok')
