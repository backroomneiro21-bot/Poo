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
        x = np.ascontiguousarray(x, dtype=np.float64); self.nome = nome
        # 1ª passada só para achar o tom típico; 2ª passada com a faixa travada perto dele (sem erro de oitava)
        f0a, _ = pw.harvest(x, SR, f0_floor=70, f0_ceil=1000, frame_period=FP); va = f0a[f0a > 0]
        if len(va) < 8: raise ValueError('sílaba sem voz: ' + nome)
        med = float(np.median(va))
        f0, t = pw.harvest(x, SR, f0_floor=max(60, med / 1.7), f0_ceil=med * 1.7, frame_period=FP)
        f0 = pw.stonemask(x, f0, t, SR)
        v = np.where(f0 > 0)[0]; self.v0, self.v1 = int(v[0]), int(v[-1])
        # preenche buracos sem voz no meio da vogal (para o envelope sair limpo)
        fi = f0.copy(); idx = np.arange(len(fi)); ok = fi > 0
        fi[self.v0:self.v1 + 1] = np.interp(idx[self.v0:self.v1 + 1], idx[ok], fi[ok])
        self.sp = pw.cheaptrick(x, fi, t, SR); self.ap = pw.d4c(x, fi, t, SR); self.f0 = fi
        n = self.v1 - self.v0 + 1; a = int(n * 0.3); b = max(a + 3, int(n * 0.75))
        self.est0, self.est1 = self.v0 + a, self.v0 + b
        # timbre estável da vogal: envelope médio (em log) do trecho estável + aperiodicidade limitada (menos chiado)
        Ls = np.log(self.sp[self.est0:self.est1] + 1e-16)
        self.vog_sp = np.exp(Ls.mean(0)); fr = np.linspace(0, SR / 2, self.sp.shape[1])
        apm = np.median(self.ap[self.est0:self.est1], 0); teto = np.where(fr < 4500, 0.08, np.where(fr < 8000, 0.35, 0.8))
        self.vog_ap = np.minimum(apm, teto)
        self.midi = float(69 + 12 * np.log2(med / 440))

    def canta(self, midi, dur, formante=None, scoop=0, vib=0, rel_ms=50, fim_fade=True, ataque_ms=45):
        """sílaba cantada na nota `midi` (tom reto) com duração total `dur` (s)."""
        nq = max(int(dur * 1000 / FP), 10)
        pre = list(range(0, self.v0))[-int(80 / FP):]          # consoante antes da vogal (no máx. 80 ms)
        na = min(int(ataque_ms / FP), max(1, self.est0 - self.v0))
        ata = list(np.linspace(self.v0, self.est0 - 1, na).astype(int))
        corpo_n = max(2, nq - len(pre) - len(ata))
        idx = np.r_[pre, ata, np.full(corpo_n, self.est0)].astype(int)
        sp = self.sp[idx].copy(); ap = self.ap[idx].copy(); nt = len(idx)
        # passa suavemente do ataque natural para o timbre estável da vogal
        k = np.zeros(nt); s0 = len(pre); k[s0:] = np.clip((np.arange(nt - s0)) / max(1, na), 0, 1)
        Lsp = np.log(sp + 1e-16) * (1 - k[:, None]) + np.log(self.vog_sp + 1e-16)[None] * k[:, None]; sp = np.exp(Lsp)
        ap = ap * (1 - k[:, None]) + self.vog_ap[None] * k[:, None]
        ap[s0:] = np.minimum(ap[s0:], np.maximum(self.vog_ap, 0.08)[None] * 1.5)
        alvo = hz(midi); f0 = np.full(nt, alvo); f0[:s0] = np.where(self.f0[idx[:s0]] > 0, alvo, 0)
        tt = np.arange(nt) * FP / 1000
        if scoop: f0[s0:] *= 2 ** (-scoop * np.clip(1 - (tt[s0:] - tt[s0]) / 0.03, 0, 1) / 12)
        if vib: f0[s0:] *= 2 ** ((vib / 100) * np.sin(2 * np.pi * 5.5 * tt[s0:]) * np.clip((tt[s0:] - 0.35) / 0.2, 0, 1) / 12)
        if formante is None: formante = np.clip((midi - self.midi) * 0.15, -2, 2)
        if abs(formante) > 0.05:
            kf = 2 ** (formante / 12); nb = sp.shape[1]; src = np.clip(np.arange(nb) / kf, 0, nb - 1)
            sp = np.array([np.interp(src, np.arange(nb), r) for r in sp])
        y = pw.synthesize(np.ascontiguousarray(f0), np.ascontiguousarray(sp), np.ascontiguousarray(ap), SR, FP)
        n = int(dur * SR); y = y[:n] if len(y) >= n else np.r_[y, np.zeros(n - len(y))]
        if fim_fade:
            f = min(len(y), int(rel_ms / 1000 * SR)); y[-f:] *= np.linspace(1, 0, f) ** 1.5
        a = min(len(y), int(0.004 * SR)); y[:a] *= np.linspace(0, 1, a)
        return y

def normaliza(y, pico=0.89):
    m = np.abs(y).max(); return y * (pico / m) if m > 0 else y

def gera_escala(silabas, notas, pasta, prefixo, dur=0.55, gap=0.12, **kw):
    """grava um WAV por nota/sílaba e um arquivo com a escala inteira (todas as notas subindo)."""
    import os
    os.makedirs(pasta, exist_ok=True); tudo = []
    for s in silabas:
        os.makedirs(f"{pasta}/{s.nome}", exist_ok=True); linha = []
        for m in notas:
            if m > getattr(s, 'max_midi', 999): continue
            y = normaliza(s.canta(m, dur, **kw)) * 0.8
            sf.write(f"{pasta}/{s.nome}/{prefixo}_{s.nome}_{nome_nota(m).replace('#', 's')}.wav", y, SR)
            linha += [y, np.zeros(int(gap * SR))]
        esc = np.concatenate(linha); sf.write(f"{pasta}/{prefixo}_escala_{s.nome}.wav", esc, SR)
        tudo += [esc, np.zeros(int(0.6 * SR))]
    sf.write(f"{pasta}/{prefixo}_chromatic_completa.wav", np.concatenate(tudo), SR)


class Fala:
    """chromatic "de fala": a palavra inteira como foi dita (consoantes, ritmo, timbre), só o tom vai pra nota.
    Fica uma parte (k) do sobe-e-desce natural da fala, pra soar falado e não robótico; trechos sem voz
    (consoantes, respiração) continuam sem voz — nada é colado por cima de pausas."""
    def __init__(self, x, sr=SR, nome='', cabeca_ms=18):
        if sr != SR:
            import scipy.signal as ss; x = ss.resample_poly(x, SR, sr)
        from scipy.signal import medfilt
        x = np.asarray(x, dtype=np.float64)
        # começa em cima da hora: corta o silêncio e a entrada lenta; sobra só `cabeca_ms` antes da parte forte
        # (sem isso a voz chega 40–110 ms depois da batida e parece atrasada)
        h = int(0.002 * SR); e = np.array([np.sqrt(np.mean(x[i:i + 2 * h] ** 2)) for i in range(0, len(x) - 2 * h, h)])
        on = int(np.argmax(e > e.max() * 0.05)) * h; forte = int(np.argmax(e > e.max() * 0.5)) * h
        ini = max(on, forte - int(cabeca_ms / 1000 * SR)); x = x[ini:].copy(); fi = int(0.003 * SR); x[:fi] *= np.linspace(0, 1, fi)
        self.lead = (forte - ini) / SR   # quanto tempo depois do começo do som vem a parte forte
        x = np.ascontiguousarray(x); self.nome = nome; self.n = len(x)
        f0a, _ = pw.harvest(x, SR, f0_floor=70, f0_ceil=1000, frame_period=FP); va = f0a[f0a > 0]
        if len(va) < 8: raise ValueError('fala sem voz: ' + nome)
        med = float(np.median(va))
        f0, t = pw.harvest(x, SR, f0_floor=max(60, med / 2), f0_ceil=med * 2, frame_period=FP); f0 = pw.stonemask(x, f0, t, SR)
        # buracos curtos sem voz no meio da palavra (até 60 ms, com volume alto) são erro de leitura: completa o tom
        hop = int(SR * FP / 1000); en = np.array([np.sqrt(np.mean(x[i * hop:i * hop + 2 * hop] ** 2)) for i in range(len(f0))])
        alto = en > en.max() * 0.12; i = 0
        while i < len(f0):
            if f0[i] == 0:
                j = i
                while j < len(f0) and f0[j] == 0: j += 1
                if i > 0 and j < len(f0) and j - i <= int(60 / FP) and alto[i:j].all(): f0[i:j] = np.geomspace(f0[i - 1], f0[j], j - i + 2)[1:-1]
                i = j
            else: i += 1
        self.sp = pw.cheaptrick(x, f0, t, SR); ap = pw.d4c(x, f0, t, SR, threshold=0.0)
        # aperiodicidade limitada onde tem voz (sem isso a voz vira chiado quando a análise "desiste" da fala)
        fr = np.linspace(0, SR / 2, ap.shape[1]); teto = np.where(fr < 3500, 0.12, np.where(fr < 7000, 0.45, 0.9))
        v = f0 > 0; ap[v] = np.minimum(ap[v], teto[None]); self.ap = ap
        m = np.full(len(f0), np.nan); m[v] = 69 + 12 * np.log2(f0[v] / 440)
        # contorno limpo: tira saltos de oitava/erros (mais de 5 st longe da mediana local) e alisa
        mv = m[v]; mv = medfilt(mv, 5) if len(mv) >= 5 else mv; mm = float(np.median(mv))
        mv = np.where(np.abs(mv - mm) > 5, mm, mv); m[v] = mv
        # referência = miolo da parte com voz (20–80%): é ele que cai em cima da nota
        iv = np.where(v)[0]; miolo = m[iv[int(len(iv) * 0.2):max(int(len(iv) * 0.2) + 1, int(len(iv) * 0.8))]]
        self.v = v; self.m = m; self.midi = float(np.median(miolo))
        idx = np.where(v)[0]; self.v0, self.v1 = int(idx[0]), int(idx[-1])

    def canta(self, midi, dur=None, k=0.12, rel_ms=30, bend=None, prox=None, vib=10, formante=0.1, formante_fixo=0.0, centra=False):
        """a fala afinada em `midi`; dur=None mantém a duração natural; dur maior estica só a vogal do meio.
        v2 (2026): a vogal esticada é interpolada quadro a quadro (sem "degrau"/zumbido de quadro repetido),
        vibrato leve só no fim das notas longas, formantes acompanham um pouco (10%) quando o tom vai longe
        da fala, e dá pra entortar a nota como o BF (bend = 'sobe' | 'cai' | 'desliza' | 'onda' | 'vem' | 'sobecai',
        ou uma função bend(t, L) -> cents, usada nas chromatics com slide)."""
        nt = len(self.v); pos = np.arange(nt, dtype=float)
        if dur is not None:
            alvo = max(int(dur * 1000 / FP), 4)
            if alvo > nt:   # segura a vogal: anda devagar (e suave) pelo trecho estável (40–75% da parte com voz)
                a = self.v0 + int((self.v1 - self.v0) * 0.4); b = max(a + 2, self.v0 + int((self.v1 - self.v0) * 0.75))
                extra = alvo - nt; meio = np.linspace(a, b, b - a + extra)
                pos = np.r_[np.arange(0, a), meio, np.arange(b, nt)].astype(float)
            else: pos = pos[:alvo]
        i0 = np.clip(np.floor(pos).astype(int), 0, nt - 1); i1 = np.minimum(i0 + 1, nt - 1); w = (pos - i0)[:, None]
        Ls = np.log(self.sp + 1e-16); sp = np.exp(Ls[i0] * (1 - w) + Ls[i1] * w); ap = self.ap[i0] * (1 - w) + self.ap[i1] * w
        if dur is not None and len(pos) > nt:   # na vogal segurada, alisa o timbre no tempo (25 ms): some o "chiado" que treme
            from scipy.ndimage import uniform_filter1d
            seg = slice(a, a + len(meio)); Lh = np.log(sp[seg] + 1e-16)
            sp[seg] = np.exp(uniform_filter1d(Lh, 5, axis=0, mode='nearest')); ap[seg] = uniform_filter1d(ap[seg], 7, axis=0, mode='nearest')
        v = self.v[np.rint(pos).astype(int).clip(0, nt - 1)]
        mi = np.nan_to_num(self.m[i0] - self.midi) * (1 - w[:, 0]) + np.nan_to_num(self.m[i1] - self.midi) * w[:, 0]
        dev = np.clip(mi, -2.5, 2.5); nq = len(pos); tt = np.arange(nq) * FP / 1000
        if centra and dur is not None and len(pos) > nt:   # o pedaço SEGURADO fica exatamente no tom (o sobe-e-desce gira em volta dele):
            dev = dev - np.median(dev[seg])                 # sem isso, se o miolo da vogal estava abaixo do tom médio da fala, a nota longa saía ~12 cents baixa
        c = k * dev * 100   # cents
        if bend:
            if not callable(bend): from voz_bf import curva
            iv = np.where(v)[0]; c2 = np.zeros(nq)
            if len(iv) > 4 and callable(bend):   # curva própria: bend(t, L) -> cents, t = segundos dentro da parte com voz, L = duração dela
                a, b = iv[0], iv[-1] + 1; tv = np.arange(b - a) * FP / 1000; c2[a:b] = bend(tv, (b - a) * FP / 1000)
            elif len(iv) > 4:   # o bend acontece na parte com voz
                a, b = iv[0], iv[-1] + 1; n_ = int((b - a) * FP / 1000 * SR)
                cc = curva(bend, n_, 100.0 * ((prox if prox is not None else midi) - midi))
                c2[a:b] = np.interp(np.arange(b - a) * FP / 1000 * SR, np.arange(n_), cc)
                if bend in ('desliza', 'vem') and prox is not None and abs(prox - midi) > 7: c2[:] = 0
            c = c + c2
        if vib and dur is not None and dur > 0.45 and (callable(bend) or bend not in ('onda', 'cai', 'sobecai')):
            c = c + vib * np.sin(2 * np.pi * 5.2 * tt) * np.clip((tt - 0.35) / 0.2, 0, 1)
        f0 = np.where(v, hz(midi) * 2 ** (c / 1200), 0.0)
        fs = float(np.clip((midi - self.midi) * formante, -1.2, 1.2)) if formante else 0
        fs += formante_fixo   # formante_fixo < 0: timbre mais "encorpado" (trato vocal maior), pra voz que saiu fina de grito
        if abs(fs) > 0.05:
            kf = 2 ** (fs / 12); nb = sp.shape[1]; src = np.clip(np.arange(nb) / kf, 0, nb - 1)
            sp = np.array([np.interp(src, np.arange(nb), r) for r in sp])
        y = pw.synthesize(np.ascontiguousarray(f0), np.ascontiguousarray(sp), np.ascontiguousarray(ap), SR, FP)
        if dur is not None:
            n = int(dur * SR); y = y[:n] if len(y) >= n else np.r_[y, np.zeros(n - len(y))]
        f = min(len(y), int((rel_ms if bend not in ('cai', 'sobecai') else 60) / 1000 * SR)); y[-f:] *= np.linspace(1, 0, f) ** 1.5
        a = min(len(y), int(0.003 * SR)); y[:a] *= np.linspace(0, 1, a)
        return y

    def forte(self, y, pre=None):
        """onde caiu a parte forte no som pronto (s): o lead medido de novo, corrigido no máx. 30 ms (ALINHA)"""
        pre = self.lead if pre is None else pre
        if len(y) <= (pre + 0.08) * SR: return pre
        w = y[:int((pre + 0.15) * SR)]; e = np.sqrt(np.convolve(w ** 2, np.ones(88) / 88, 'same'))
        return pre + float(np.clip(np.argmax(e > 0.5 * e.max()) / SR - pre, -0.03, 0.03))


def nivela(y, ini=0.06, fim=0.09, teto=2.0):
    # a vogal segurada não pode ir sumindo: sobe devagar o volume onde a fonte decai (no máx. +6 dB), sem mexer no ataque nem no release
    w = int(0.05 * SR); env = np.sqrt(np.convolve(y ** 2, np.ones(w) / w, 'same')) + 1e-9
    a, b = int(ini * SR), max(int(ini * SR) + 1, len(y) - int(fim * SR)); ref = env[a:a + int(0.2 * SR)].max()
    g = np.ones(len(y)); g[a:b] = np.clip((ref / env[a:b]) ** 0.8, 1, teto)
    g[b:] = g[b - 1] if b > a else 1; g = np.convolve(g, np.ones(w) / w, 'same'); g[:a] = np.minimum(g[:a], np.linspace(1, g[a], a)) if a else g[:a]
    return y * g


def gera_escala_fala(falas, notas, pasta, prefixo, gap=0.15, **kw):
    """como gera_escala, mas com falas inteiras (duração natural de cada uma)."""
    import os
    os.makedirs(pasta, exist_ok=True); tudo = []
    for s in falas:
        os.makedirs(f"{pasta}/{s.nome}", exist_ok=True); linha = []
        for m in notas:
            y = normaliza(s.canta(m, **kw)) * 0.8
            sf.write(f"{pasta}/{s.nome}/{prefixo}_{s.nome}_{nome_nota(m).replace('#', 's')}.wav", y, SR)
            linha += [y, np.zeros(int(gap * SR))]
        esc = np.concatenate(linha); sf.write(f"{pasta}/{prefixo}_escala_{s.nome}.wav", esc, SR)
        tudo += [esc, np.zeros(int(0.6 * SR))]
    sf.write(f"{pasta}/{prefixo}_chromatic_completa.wav", np.concatenate(tudo), SR)
