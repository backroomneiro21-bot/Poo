# Voz do BF "normal" (2026): a amostra da chromatic do GameBanana como ela é (sem vocoder, sem mexer no timbre),
# que já é estável (oscila só 3–14 cents). Em algumas notas a voz "entorta" do jeito dos mods modernos:
#   sobe    — entra de baixo e sobe pra nota (scoop)
#   cai     — no fim da frase a voz despenca (fall)
#   desliza — no fim da nota escorrega até a próxima (portamento / slide)
#   onda    — nota longa que sobe um tom e volta ("alta e baixa")
#   vem     — "slide note" do FL Studio: a nota chega escorregando a partir do tom da nota anterior
#   sobecai — sobe até a nota e no fim despenca, na mesma sílaba (scoop + fall)
# Como nos mods e no pop: é enfeite, não vício. Só em alguns momentos (refrão, ponte, final), no máximo um por compasso.
# O bend é feito como o slide de sampler do FL Studio (velocidade de leitura variando), então a voz continua sendo a mesma.
import os, json, numpy as np, soundfile as sf

SR = 44100
BFGB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'build', 'bf_gb')
_ini = json.load(open(os.path.join(BFGB, 'inicio.json'))); _cache = {}
TIPOS = ('sobe', 'cai', 'desliza', 'onda')

def amostra(m):
    m = int(min(83, max(36, m)))
    if m not in _cache:
        x = sf.read(os.path.join(BFGB, f'bf_gb_{m}.wav'))[0].astype(np.float64)
        if x.ndim > 1: x = x.mean(1)
        _cache[m] = x[int(_ini[str(m)] * SR):]
    return _cache[m]

def _longa(x, n):
    """se a nota for maior que a amostra, emenda o miolo de novo (cruzando 60 ms)"""
    if len(x) >= n: return x
    a, b = int(0.45 * len(x)), int(0.9 * len(x)); f = int(0.06 * SR); y = x.copy()
    while len(y) < n:
        seg = x[a:b].copy(); r = np.linspace(0, 1, f)
        y[-f:] = y[-f:] * (1 - r) + seg[:f] * r; y = np.r_[y, seg[f:]]
    return y

def curva(tipo, n, alvo_prox=0.0):
    """bend em cents ao longo da nota (n amostras)"""
    t = np.arange(n) / SR; d = n / SR; c = np.zeros(n)
    if tipo == 'sobe':     # entra 2 semitons abaixo e chega na nota em ~90 ms (curva suave)
        k = np.clip(t / 0.09, 0, 1); c = -200 * (1 - k) ** 2
    elif tipo == 'cai':    # segura a nota e nos últimos ~180 ms despenca 5 semitons
        L = min(0.18, d * 0.45); k = np.clip((t - (d - L)) / L, 0, 1); c = -500 * k ** 2
    elif tipo == 'desliza':  # escorrega até a próxima nota nos últimos ~90 ms
        L = min(0.09, d * 0.4); k = np.clip((t - (d - L)) / L, 0, 1); c = alvo_prox * (3 * k ** 2 - 2 * k ** 3)
    elif tipo == 'vem':    # slide note do FL: sai do tom da nota anterior e chega na nota em ~110 ms
        k = np.clip(t / min(0.11, d * 0.5), 0, 1); c = alvo_prox * (1 - (3 * k ** 2 - 2 * k ** 3))
    elif tipo == 'sobecai':
        k1 = np.clip(t / 0.08, 0, 1); L = min(0.16, d * 0.4); k2 = np.clip((t - (d - L)) / L, 0, 1); c = -200 * (1 - k1) ** 2 - 400 * k2 ** 2
    elif tipo == 'onda':   # sobe um tom no meio da nota e volta
        a = d * 0.35; L = d * 0.4; k = np.clip((t - a) / L, 0, 1); c = 200 * np.sin(np.pi * k) ** 2
    return c

def canta(m, dur, bend=None, prox=None, vib=True):
    """a nota `m` com duração `dur` s; bend = um dos TIPOS; prox = midi da próxima nota (pro 'desliza')"""
    n = int(dur * SR)
    c = curva(bend, n, 100.0 * ((prox if prox is not None else m) - m)) if bend else np.zeros(n)
    if bend in ('desliza', 'vem') and prox is not None and abs(prox - m) > 7: c[:] = 0
    # vibrato bem leve só no fim das notas longas (cantor de verdade); antes a voz fica parada na nota
    if vib and dur > 0.5 and bend not in ('onda', 'cai', 'sobecai'):
        t = np.arange(n) / SR; c = c + 12 * np.sin(2 * np.pi * 5.3 * t) * np.clip((t - 0.38) / 0.2, 0, 1)
    # usa a amostra mais perto do ponto médio do bend (o timbre muda menos)
    base = m + int(round(np.median(c) / 100)) if bend in ('onda',) else m
    x = _longa(amostra(base), int(n * 1.3) + 10); c = c - 100 * (base - m)
    if np.any(c):
        r = 2 ** (c / 1200); ph = np.r_[0, np.cumsum(r)[:-1]]
        y = np.interp(ph, np.arange(len(x)), x)
    else:
        y = x[:n].copy()
    a = int(0.004 * SR); y[:a] *= np.linspace(0, 1, a)
    rel = 0.06 if bend in ('cai', 'sobecai') else 0.03; r_ = min(n, int(rel * SR)); y[-r_:] *= np.linspace(1, 0, r_) ** 1.5
    return y

def marca_bends(notas, quem='B', momento=None, por_compasso=1):
    """escolhe as notas que entortam, só nos `momento(bar)` (ex.: refrão, ponte, final) e no máximo `por_compasso`
    por compasso: fim de frase = cai / onda / sobecai, salto pra cima = sobe, nota colada na próxima = desliza,
    nota que vem logo depois de outra perto = vem (slide note). Escreve nt['bend'] (e nt['prox'] = tom de referência)."""
    ns = sorted([n for n in notas if n['quem'] == quem], key=lambda n: n['step']); cont = 0; lc = 0; usado = {}
    for nt in ns: nt.pop('bend', None); nt.pop('prox', None)
    for passo in (1, 2):   # 1º os fins de frase (o enfeite que mais aparece), depois o resto onde ainda cabe
        for i, nt in enumerate(ns):
            if 'bend' in nt or (momento is not None and not momento(nt['bar'])) or usado.get(nt['bar'], 0) >= por_compasso: continue
            ant = ns[i - 1] if i else None; prx = ns[i + 1] if i + 1 < len(ns) else None
            fim = nt['step'] + nt['len']; pausa = (prx['step'] - fim) if prx else 99
            colado = ant and nt['step'] - (ant['step'] + ant['len']) <= 0
            if passo == 1:
                if (nt['len'] >= 3 and pausa >= 1) or (nt['len'] >= 2 and pausa >= 3): nt['bend'] = ('cai', 'onda', 'sobecai', 'cai', 'onda')[lc % 5]; lc += 1
            elif ant and colado and 2 <= abs(nt['midi'] - ant['midi']) <= 5 and nt['len'] >= 2: nt['bend'] = 'vem'; nt['prox'] = ant['midi']
            elif nt['len'] >= 2 and pausa == 0 and prx and 1 <= abs(prx['midi'] - nt['midi']) <= 5: nt['bend'] = 'desliza'; nt['prox'] = prx['midi']
            elif ant and nt['midi'] - ant['midi'] >= 5 and nt['len'] >= 2 and nt['step'] - (ant['step'] + ant['len']) <= 1: nt['bend'] = 'sobe'
            if 'bend' in nt: cont += 1; usado[nt['bar']] = usado.get(nt['bar'], 0) + 1
    return cont
