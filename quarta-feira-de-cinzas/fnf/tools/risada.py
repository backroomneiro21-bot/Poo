# risada do Coach Valdo.exe na Triple Trouble (no lugar da risada do Eggman, passos 2888, 3016 e 4040 do chart):
# "HA! HA! HA! HA!" em 4 colcheias, cada "HA" afinado na nota do MIDI e com a parte forte em cima da batida.
# Fonte: a risada de verdade do Valdo que já estava gravada em vozes_mod/valdo01.mp3 ([laughs], 7,3–8,0 s) — sem fala nova.
#   ha1 = 1º pulso (7,30–7,465 s), ha2 = 2º pulso (7,462–7,615 s), ha3 = o "hii" agudo que vem depois (7,70–7,97 s)
# Cada "HA" = "h" (a mesma vogal só com sopro, 38 ms antes do ataque) + o pulso com voz (método Fala: só o tom vai pra nota)
# + uma camada de sopro bem baixa por cima (a gargalhada é rouca) + o fim caindo de tom, curto, que nem gargalhada.
import os, subprocess, numpy as np, pyworld as pw
from chromatic import Fala, FP, SR

AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FONTE = os.path.join(AQ, 'vozes_mod', 'valdo01.mp3')
CORTES = {'ha1': (7.30, 7.465), 'ha2': (7.462, 7.615), 'ha3': (7.70, 7.97)}
H_MS = 38

class Risada:
    def __init__(self):
        x = subprocess.run(['ffmpeg', '-v', 'error', '-i', FONTE, '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        x = np.frombuffer(x, np.float32).astype(np.float64)
        self.F = {k: Fala(x[int(a * SR):int(b * SR)].copy(), SR, 'risada_' + k) for k, (a, b) in CORTES.items()}

    def qual(self, midi, i):
        # nota aguda (Mi4 pra cima) = o "hii" agudo; as outras alternam os dois pulsos, que nem risada de verdade
        return 'ha3' if midi >= 64 else ('ha1' if i % 2 == 0 else 'ha2')

    def ha(self, midi, dur, i=0, ultimo=False):
        """um "HA!" na nota `midi`; dur = tempo até a próxima colcheia (s). Devolve (som, pre): pre = quanto antes da batida ele começa."""
        s = self.F[self.qual(midi, i)]
        voz = min(dur * 0.62, 0.13) if not ultimo else min(dur * 1.6, 0.3)   # curto: entre um HA e outro fica um respiro
        queda = 600 if ultimo else 180                                       # o último despenca (gargalhada acabando)
        bend = lambda t, L: -queda * np.clip((t / L - 0.45) / 0.55, 0, 1) ** 1.6
        y = s.canta(midi, voz + s.lead, k=0.03, rel_ms=45 if not ultimo else 110, bend=bend, vib=0)
        # punch: ataque forte e decai (o "HA!" não é nota segurada)
        n = len(y); t = np.arange(n) / SR; a = int(s.lead * SR)
        env = np.ones(n); env[a:] = np.exp(-(t[a:] - s.lead) / (0.09 if not ultimo else 0.2)) * 0.75 + 0.25
        y = y * env
        # sopro: a mesma vogal sem voz, baixinho, acompanhando o volume (rouquidão da risada)
        iv = np.where(s.v)[0]; sp = s.sp[iv[min(3, len(iv) - 1)]]
        nq = int(n / SR * 1000 / FP) + 2
        sopro = pw.synthesize(np.zeros(nq), np.tile(sp, (nq, 1)), np.ones((nq, sp.shape[0])), SR, FP)[:n]
        e = np.sqrt(np.convolve(y ** 2, np.ones(441) / 441, 'same'))
        sopro = sopro / (np.sqrt(np.mean(sopro ** 2)) + 1e-9) * e * 0.22
        y = y + sopro
        # "h" antes do ataque
        nh = int(H_MS / FP)
        h = pw.synthesize(np.zeros(nh + 2), np.tile(sp, (nh + 2, 1)), np.ones((nh + 2, sp.shape[0])), SR, FP)[:int(H_MS / 1000 * SR)]
        h = h * np.linspace(0, 1, len(h)) ** 1.3
        ref = np.sqrt(np.convolve(y ** 2, np.ones(441) / 441, 'same')).max()   # o pico do HA (o "hii" agudo cresce devagar)
        h = h / (np.sqrt(np.mean(h ** 2)) + 1e-9) * ref * 0.24
        return np.r_[h, y], H_MS / 1000 + s.lead
