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
        # quanto o fim da palavra cai/sobe em relação ao miolo (semitons): "NÃO!" despenca ~3 st no fim
        self.fim = float(np.clip(np.median(m[iv[len(iv) // 3:]]) - self.midi, -2.5, 2.5)) if len(iv) >= 3 else 0.0
        idx = np.where(v)[0]; self.v0, self.v1 = int(idx[0]), int(idx[-1])
        # trecho que a nota longa segura = o miolo da VOGAL mais forte e parada da palavra:
        # quadros com voz, volume alto (até 8 dB do pico) e timbre parado (o envelope muda pouco de um quadro pro outro).
        # Antes era 40–75% entre o 1º e o último quadro com voz: em "doen-te" caía no silêncio do "t", em "á-gua" no "gu",
        # em "tem-po" no "m" — a nota longa ficava com buraco no meio.
        from scipy.fft import dct
        fr = np.linspace(0, SR / 2, self.sp.shape[1]); C = dct(np.log(self.sp[:, fr < 5000] + 1e-16), norm='ortho', axis=1)[:, 1:16]
        flux = np.r_[0, np.linalg.norm(np.diff(C, axis=0), axis=1)]; flux = np.convolve(flux, np.ones(3) / 3, 'same')
        db = 20 * np.log10(en / en.max() + 1e-9)
        bom = v & (db > -8) & (flux <= np.median(flux[v]) * 1.3)
        runs, i = [], 0
        while i < len(bom):
            if bom[i]:
                j = i
                while j < len(bom) and (bom[j] or (j + 1 < len(bom) and bom[j + 1] and v[j])): j += 1   # tolera 1 quadro
                runs.append((j - i, float((en[i:j] ** 2).sum()), i, j - 1)); i = j
            else: i += 1
        runs = [r for r in runs if r[0] >= 4]
        if runs:
            _, _, r0, r1 = max(runs, key=lambda r: r[0] * r[1] ** 0.25)   # comprido e forte
            self.s0 = r0 + int((r1 - r0) * 0.25); self.s1 = max(self.s0 + 2, r0 + int((r1 - r0) * 0.75))
        else:
            self.s0 = self.v0 + int((self.v1 - self.v0) * 0.4); self.s1 = max(self.s0 + 2, self.v0 + int((self.v1 - self.v0) * 0.75))

    def canta(self, midi, dur=None, k=0.12, rel_ms=30, bend=None, prox=None, vib=10, formante=0.1, formante_fixo=0.0, centra=True, afina=True):
        """a fala afinada em `midi`; dur=None mantém a duração natural; dur maior estica só a vogal do meio.
        v2 (2026): a vogal esticada é interpolada quadro a quadro (sem "degrau"/zumbido de quadro repetido),
        vibrato leve só no fim das notas longas, formantes acompanham um pouco (10%) quando o tom vai longe
        da fala, e dá pra entortar a nota como o BF (bend = 'sobe' | 'cai' | 'desliza' | 'onda' | 'vem' | 'sobecai',
        ou uma função bend(t, L) -> cents, usada nas chromatics com slide)."""
        nt = len(self.v); pos = np.arange(nt, dtype=float)
        if dur is not None:
            alvo = max(int(dur * 1000 / FP), 4)
            if alvo > nt:   # segura a vogal: anda devagar (e suave) pelo trecho estável (40–75% da parte com voz)
                a, b = self.s0, self.s1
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
        if centra and dur is not None and len(pos) > nt:   # nota LONGA: a vogal segurada fica exatamente no tom; o sobe-e-desce gira em volta dela.
            # Sem isso, se a vogal estava acima/abaixo do tom médio da palavra, a nota longa saía 12–17 cents fora ("Ele", "Não").
            # (na duração natural a referência continua o miolo da palavra inteira: é o que o ouvido pega numa palavra falada)
            nuc = np.clip(np.nan_to_num(self.m[self.s0:self.s1 + 1] - self.midi), -2.5, 2.5)
            dev = dev - (np.median(nuc) if len(nuc) else 0)
        # k adaptativo: o sobe-e-desce que sobra no fim da palavra não passa de 8 cents (senão a palavra inteira soa
        # desafinada, como o "Não" da Helena: -20 cents em todas as notas com k=0,06)
        if abs(k * self.fim * 100) > 8: k = 8 / abs(self.fim * 100)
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
        if afina: y = self._afina(y, f0, sp, ap, midi)
        if dur is not None:
            n = int(dur * SR); y = y[:n] if len(y) >= n else np.r_[y, np.zeros(n - len(y))]
        f = min(len(y), int((rel_ms if bend not in ('cai', 'sobecai') else 60) / 1000 * SR)); y[-f:] *= np.linspace(1, 0, f) ** 1.5
        a = min(len(y), int(0.003 * SR)); y[:a] *= np.linspace(0, 1, a)
        return y

    def _afina(self, y, f0, sp, ap, midi, passadas=2):
        """afinação em malha fechada: mede o tom que SAIU e corrige o pedido, quadro a quadro.
        Quando o formante anda rápido (n→ã→o em "Não"), a fase de cada harmônico muda de um pulso pro outro e o WORLD
        entrega os harmônicos ~15–20 cents abaixo do pedido (o espaçamento dos harmônicos no espectro confirma: não é
        erro de medida). Medindo e compensando 2 vezes, a nota cai no tom em qualquer palavra."""
        from scipy.signal import medfilt
        alvo = f0.copy(); g0 = f0.copy()
        for _ in range(passadas):
            g, t = pw.harvest(y, SR, f0_floor=max(50, hz(midi) / 2.5), f0_ceil=min(1600, hz(midi) * 2.5), frame_period=FP)
            g = pw.stonemask(y, g, t, SR); n = min(len(g), len(alvo))
            ok = np.zeros(len(alvo), bool); ok[:n] = (alvo[:n] > 0) & (g[:n] > 0)
            err = np.full(len(alvo), np.nan); err[ok] = 1200 * np.log2(g[:n][ok[:n]] / alvo[:n][ok[:n]])
            err[np.abs(np.nan_to_num(err)) > 80] = np.nan        # salto de oitava / leitura ruim: não corrige com isso
            vz = alvo > 0; idx = np.where(vz & np.isfinite(err))[0]
            if len(idx) < 5: break
            e = np.interp(np.arange(len(alvo)), idx, err[idx])  # tapa buracos com os vizinhos
            e = np.convolve(medfilt(e, 5), np.ones(7) / 7, 'same')
            if np.max(np.abs(e[vz])) < 3: break                 # já está no tom
            g0 = np.where(vz, g0 * 2 ** (-e / 1200), 0.0)
            y = pw.synthesize(np.ascontiguousarray(g0), np.ascontiguousarray(sp), np.ascontiguousarray(ap), SR, FP)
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
