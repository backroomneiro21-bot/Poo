# Gerador de chromatic scale (estilo FNF) com o vocoder WORLD (pyworld).
# Cada sílaba é analisada uma vez (f0, envelope espectral, aperiodicidade) e ressintetizada em
# qualquer nota/duração: o tom fica reto na nota (com uma "subidinha" no ataque e vibrato leve nas
# notas longas) e o timbre (formantes) é preservado, então a voz continua sendo a do personagem.
import numpy as np, pyworld as pw, soundfile as sf

SR = 44100
FP = 5.0  # ms por quadro
NOMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
def nome_nota(m): return f"{NOMES[m % 12]}{m // 12 - 1}"
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

class Silaba:
    def __init__(self, x, sr=SR, nome='', ataque_ms=None):
        if sr != SR:
            import scipy.signal as ss; x = ss.resample_poly(x, SR, sr)
        x = np.ascontiguousarray(x, dtype=np.float64)
        f0, t = pw.harvest(x, SR, f0_floor=70, f0_ceil=1000, frame_period=FP)
        self.sp = pw.cheaptrick(x, f0, t, SR); self.ap = pw.d4c(x, f0, t, SR); self.f0 = f0; self.nome = nome
        v = np.where(f0 > 0)[0]
        if len(v) < 8: raise ValueError('sílaba sem voz: ' + nome)
        self.v0, self.v1 = int(v[0]), int(v[-1])
        # parte estável da vogal: onde o envelope muda pouco (para esticar notas longas)
        L = np.log(self.sp[self.v0:self.v1 + 1] + 1e-12); d = np.r_[0, np.sqrt(((L[1:] - L[:-1]) ** 2).mean(1))]
        n = len(L); a = int(n * 0.25); b = max(a + 4, int(n * 0.8))
        self.est0, self.est1 = self.v0 + a, self.v0 + b
        # loudness de referência (média do trecho com voz)
        e = (self.sp[self.v0:self.v1 + 1].sum(1)); self.ref = float(np.median(e))
        self.midi = float(69 + 12 * np.log2(np.median(f0[v]) / 440))

    def canta(self, midi, dur, formante=None, scoop=0.6, vib=18, rel_ms=60, fim_fade=True):
        """devolve áudio da sílaba cantada na nota `midi` com duração total `dur` (s)."""
        nq = max(int(dur * 1000 / FP), 12)
        pre = list(range(0, self.v0))                       # consoante/respiração antes da vogal
        ata = list(range(self.v0, self.est0))                # ataque da vogal
        rel = list(range(self.est1, self.v1 + 1))            # final natural da vogal
        rel = rel[:max(4, int(rel_ms / FP))]
        corpo_n = max(2, nq - len(pre) - len(ata) - len(rel))
        est = np.arange(self.est0, self.est1)
        # corpo: estica o trecho estável da vogal em linha reta (funciona com ditongos: não, dois)
        corpo = np.round(np.linspace(self.est0, self.est1 - 1, corpo_n)).astype(int)
        idx = np.r_[pre, ata, corpo, rel].astype(int)
        sp = self.sp[idx].copy(); ap = self.ap[idx].copy(); f0o = self.f0[idx]
        nt = len(idx); tt = np.arange(nt) * FP / 1000
        alvo = hz(midi)
        # ataque com subidinha (scoop) de `scoop` semitons em 40 ms, vibrato depois de 250 ms
        semis = -scoop * np.clip(1 - (tt - len(pre) * FP / 1000) / 0.04, 0, 1)
        vibr = (vib / 100) * np.sin(2 * np.pi * 5.6 * tt) * np.clip((tt - 0.25) / 0.15, 0, 1)
        f0 = alvo * 2 ** ((semis + vibr) / 12)
        f0[f0o <= 0] = 0  # mantém as partes sem voz (consoantes) sem voz
        f0[len(pre):len(pre) + len(ata) + corpo_n] = np.where(f0[len(pre):len(pre) + len(ata) + corpo_n] > 0, f0[len(pre):len(pre) + len(ata) + corpo_n], alvo)
        # formantes: acompanham um pouco a mudança de tom (soa mais natural em saltos grandes)
        if formante is None: formante = np.clip((midi - self.midi) * 0.18, -2.5, 2.5)
        if abs(formante) > 0.05:
            k = 2 ** (formante / 12); nb = sp.shape[1]; src = np.clip(np.arange(nb) / k, 0, nb - 1)
            sp = np.array([np.interp(src, np.arange(nb), r) for r in sp])
        y = pw.synthesize(np.ascontiguousarray(f0), np.ascontiguousarray(sp), np.ascontiguousarray(ap), SR, FP)
        n = int(dur * SR)
        y = y[:n] if len(y) >= n else np.r_[y, np.zeros(n - len(y))]
        if fim_fade:
            f = min(len(y), int(0.03 * SR)); y[-f:] *= np.linspace(1, 0, f)
        return y

def normaliza(y, pico=0.89):
    m = np.abs(y).max(); return y * (pico / m) if m > 0 else y

def gera_escala(silabas, notas, pasta, prefixo, dur=0.55, gap=0.12):
    """grava um WAV por nota/sílaba e um arquivo com a escala inteira (todas as notas subindo)."""
    import os
    os.makedirs(pasta, exist_ok=True); tudo = []
    for s in silabas:
        os.makedirs(f"{pasta}/{s.nome}", exist_ok=True); linha = []
        for m in notas:
            y = normaliza(s.canta(m, dur)) * 0.8
            sf.write(f"{pasta}/{s.nome}/{prefixo}_{s.nome}_{nome_nota(m).replace('#', 's')}.wav", y, SR)
            linha += [y, np.zeros(int(gap * SR))]
        esc = np.concatenate(linha); sf.write(f"{pasta}/{prefixo}_escala_{s.nome}.wav", esc, SR)
        tudo += [esc, np.zeros(int(0.6 * SR))]
    sf.write(f"{pasta}/{prefixo}_chromatic_completa.wav", np.concatenate(tudo), SR)
