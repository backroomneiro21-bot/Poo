# cover da 2hot com o Toninho no lugar do Pico, a partir dos MIDIs da música (fontes/2hot_midi/):
#   Pico.mid          -> as notas cantadas (camada tonal): é a melodia exata, nota por nota
#   Pico_atonals.mid  -> as amostras faladas que tocam junto (a tecla escolhe a amostra/palavra, não a altura)
# Toninho canta cada nota do Pico.mid com a chromatic dele; a tecla do atonal escolhe a sílaba do Toninho
# (a mesma palavra do Pico vira sempre a mesma sílaba do Toninho). Darnell e o instrumental ficam os originais.
import os, sys, json, subprocess, numpy as np, soundfile as sf, mido
from scipy.signal import butter, sosfilt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from chromatic import Silaba, Fala, FP
# outra voz: VOZ=pencil OITAVA=-12 python3 tools/cover_2hot.py  (usa chromatic/fontes/<voz>_*.wav, sai em build/cover_2hot_<voz>/)
VOZ = os.environ.get('VOZ', 'toninho')
# MODO=vogais: canta só a, e, i, o, u (chromatic/fontes/vogais/<voz>_<vogal>.wav), sai em build/cover_2hot_<voz>_vogais/
MODO = os.environ.get('MODO', 'fala'); VG = MODO == 'vogais'
# PARTE=darnell: a voz entra no lugar do Darnell (Darnell.mid + Darnell_atonals.mid, sai no Voices-Opponent.wav)
PARTE = os.environ.get('PARTE', 'pico'); DARN = PARTE == 'darnell'
# SLIDES=1: slide (portamento) só nas notas longas (>= LONGA s): cai no fim de frase, sobe depois de salto pra cima,
# desliza até a próxima nota quando ela vem colada e perto (até 5 st), onda nas outras; a nota bem longa ganha sobe + vibrato + cai
SLIDES = os.environ.get('SLIDES', '0') == '1'; LONGA = float(os.environ.get('LONGA', 0.2))
TAG = VOZ + ('_vogais' if VG else '') + ('_darnell' if DARN else '') + ('_slides' if SLIDES else '') + os.environ.get('SUFIXO', '')   # SUFIXO=_grave: versão separada
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = os.path.join(AQ, 'build', 'cover_2hot' + ('' if TAG == 'toninho' else '_' + TAG)); os.makedirs(OUT, exist_ok=True)
MID = os.path.join(AQ, 'fontes', '2hot_midi')
SRC = sys.argv[1] if len(sys.argv) > 1 else '/opt/psych/PsychEngine/assets/songs/2hot'
SR = 44100
# o MIDI do Pico vai de C#4 a D6 (61–86); duas oitavas abaixo fica C#2–D4, a região da voz do Toninho
# (ele fala em torno de D#3); a melodia é a mesma, nota por nota, só na oitava dele
OITAVA = int(os.environ.get('OITAVA', -24))
AMAX = float(os.environ.get('AMAX', 0.03)); AMAX_SIL = os.environ.get('AMAX_SIL', '').split(',')   # AMAX só nessas palavras (ex.: AMAX_SIL=fala05)
FFIX = float(os.environ.get('FFIX', 0))   # vogais: desloca o timbre em semitons (FFIX=-1.5 = mais encorpado/grave)
KF = float(os.environ.get('KF', 0.06))   # quanto do sobe-e-desce da fala fica no cover (KF=0.03 pra fala que começa bem abaixo, tipo "Hello")
# PISO/TETO: dobra de oitava a nota que cair fora da voz (o Darnell repete C#/D em 4 oitavas: 61/62, 73/74, 85/86, 97/98)
PISO = int(os.environ.get('PISO', 0)); TETO = int(os.environ.get('TETO', 200))
# ALINHA=1: confere no som pronto onde caiu a parte forte de cada palavra e acerta a posição (usado a partir do Kaíque)
ALINHA = os.environ.get('ALINHA', '0') == '1'

def le(f):
    x = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ar', str(SR), '-f', 'f32le', '-ac', '2', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(x, np.float32).reshape(-1, 2).astype(np.float64)

def notas_midi(f):
    m = mido.MidiFile(f); tempo = 500000; t_s = 0.0; on = {}; out = []
    for msg in mido.merge_tracks(m.tracks):
        t_s += mido.tick2second(msg.time, m.ticks_per_beat, tempo)
        if msg.type == 'set_tempo': tempo = msg.tempo
        elif msg.type == 'note_on' and msg.velocity > 0: on.setdefault(msg.note, []).append((t_s, msg.velocity))
        elif msg.type in ('note_off', 'note_on') and on.get(msg.note):
            a, v = on[msg.note].pop(0); out.append(dict(t=a, dur=t_s - a, midi=msg.note, vel=v))
    return sorted(out, key=lambda n: (n['t'], n['midi']))

if __name__ == '__main__':
    inst = le(os.path.join(SRC, 'Inst.ogg')); pico = le(os.path.join(SRC, 'Voices-Player.ogg')); darn = le(os.path.join(SRC, 'Voices-Opponent.ogg'))
    N = len(inst); fix = lambda z: np.r_[z, np.zeros((max(0, N - len(z)), 2))][:N]; pico, darn = fix(pico), fix(darn)
    if DARN: pico, darn = darn, pico   # daqui pra frente: pico = voz que é trocada, darn = a outra voz (fica a original)

    QUEM = 'Darnell' if DARN else 'Pico'
    TON = notas_midi(os.path.join(MID, f'{QUEM}.mid')); ATO = notas_midi(os.path.join(MID, f'{QUEM}_atonals.mid'))
    # cada nota tonal pega a(s) tecla(s) atonal(is) que começam junto com ela
    for n in TON: n['ato'] = sorted(a['midi'] for a in ATO if abs(a['t'] - n['t']) < 0.01)
    # amostras faladas sem nota tonal junto (poucas): o Toninho fala a sílaba no tom natural dele
    so_fala = [a for a in ATO if all(abs(a['t'] - n['t']) > 0.01 for n in TON)]
    so_fala = [a for i, a in enumerate(so_fala) if i == 0 or abs(a['t'] - so_fala[i - 1]['t']) > 0.01]

    # duração de cada sílaba: o sampler do Pico deixa a amostra soar além do fim da nota no MIDI; o fim real vem do
    # volume da voz original (quando cai 18 dB abaixo do pico da sílaba), sem passar da próxima nota
    xp = pico.mean(1); hf = 220; Ef = np.sqrt(np.convolve(xp ** 2, np.ones(882) / 882, 'same')[::hf]); dBp = 20 * np.log10(Ef + 1e-6)
    inicios = sorted({round(n['t'], 4) for n in TON} | {round(a['t'], 4) for a in so_fala})
    for n in TON + so_fala:
        prox = next((t for t in inicios if t > n['t'] + 0.01), n['t'] + 1.0)
        i0 = int(n['t'] * SR / hf); i1 = int((prox - 0.004) * SR / hf); pk = dBp[i0:min(i1, i0 + 30)].max()
        j = i0 + 6
        while j < i1 and dBp[j] > pk - 18: j += 1
        n['dur_midi'] = n['dur']; n['dur'] = float(np.clip(j * hf / SR - n['t'], n['dur'], prox - n['t'] - 0.004))
    SIL = {}
    import glob
    for f in sorted(glob.glob(os.path.join(AQ, 'chromatic', 'fontes', *(['vogais'] if VG else []), f'{VOZ}_*.wav'))):
        s = os.path.basename(f)[len(VOZ) + 1:-4]
        if s in os.environ.get('EXCLUI', '').split(','): continue   # EXCLUI=fala08: palavra que desafina no cover (voz rouca) fica só na chromatic
        a, sr = sf.read(f); SIL[s] = (Fala if (s.startswith('fala') or VG) else Silaba)(a, sr, s)
    NAT = {s: SIL[s].midi for s in SIL}
    teclas = sorted({a['midi'] for a in ATO})
    from collections import Counter as _C
    _f = _C(n['ato'][0] for n in TON if n['ato']); RANK = sorted(teclas, key=lambda t: -_f.get(t, 0))
    def escolhe(alvo, ato, dur=0):
        if VG:   # modo vogais: a tecla do atonal escolhe a vogal (a mesma palavra do Pico vira sempre a mesma vogal); nota longa vai pra "a"/"o"
            # a fala que o cantor mais usa vai pras vogais abertas (a, o, e), as raras pra i/u (senão o cover vira "iiii")
            k = RANK.index(ato[0]) if ato else 0
            return 'ao'[k % 2] if dur >= 0.2 else 'aoeiu'[k % 5]
        # sílabas cujo tom natural fica perto da nota (a voz não estica demais); entre elas, a tecla da amostra do
        # Pico decide qual: a mesma "palavra" do Pico vira sempre a mesma sílaba do Toninho naquela região
        perto = sorted(NAT, key=lambda s: abs(NAT[s] - alvo))[:3]
        k = teclas.index(ato[0]) if ato else 0
        return sorted(perto)[k % len(perto)]

    V = np.zeros(N); usadas = []
    sst = lambda x: (lambda u: u * u * (3 - 2 * u))(np.clip(x, 0, 1))
    def curva_slide(tipo, iv=0):
        # curvas em cents ao longo da parte com voz (t, L), na escala da nota (as notas longas do 2hot têm ~0,3 s)
        if tipo == 'sobe': return lambda t, L: -300 * (1 - sst(t / min(0.22, 0.4 * L)))
        if tipo == 'cai': return lambda t, L: -600 * np.clip((t - (L - min(0.3, 0.45 * L))) / min(0.3, 0.45 * L), 0, 1) ** 2
        if tipo == 'onda': return lambda t, L: 200 * np.sin(np.pi * np.clip((t - 0.25 * L) / (0.5 * L), 0, 1)) ** 2
        if tipo == 'desliza': return lambda t, L: 100 * iv * sst((t - 0.65 * L) / (0.3 * L))
        if tipo == 'sobecai': return lambda t, L: -300 * (1 - sst(t / 0.22)) - 500 * np.clip((t - (L - 0.35)) / 0.35, 0, 1) ** 2
    def alvo_de(n):
        a_ = n['midi'] + OITAVA
        while a_ > TETO: a_ -= 12
        while a_ < PISO: a_ += 12
        return a_
    BEND = {}
    if SLIDES:
        for i, n in enumerate(TON):
            if n['dur'] < LONGA: continue
            ant = TON[i - 1] if i else None; prox = TON[i + 1] if i + 1 < len(TON) else None
            gap = (prox['t'] - (n['t'] + n['dur'])) if prox else 9
            pulo = alvo_de(n) - alvo_de(ant) if ant else 0; iv = alvo_de(prox) - alvo_de(n) if prox else 0
            if n['dur'] >= 1.0: BEND[i] = 'sobecai'
            elif gap >= 0.15: BEND[i] = 'cai'
            elif pulo >= 5: BEND[i] = 'sobe'
            elif gap < 0.05 and 1 <= abs(iv) <= 5: BEND[i] = ('desliza', iv)
            else: BEND[i] = 'onda'
    def poe(y, t, pre_s):
        a = int(round((t - pre_s) * SR))
        if a < 0: y = y[-a:]; a = 0
        y = y[:N - a]; V[a:a + len(y)] += y
    for i_n, n in enumerate(TON):
        alvo = alvo_de(n); bd = BEND.get(i_n)
        cvb = (curva_slide(bd[0], bd[1]) if isinstance(bd, tuple) else curva_slide(bd)) if bd else None
        n['slide'] = (bd[0] if isinstance(bd, tuple) else bd) if bd else None
        s = escolhe(alvo, n['ato'], n['dur']); n['sil'] = s; n['alvo'] = alvo; usadas.append(s)
        sil = SIL[s]; pre = min(sil.v0, int(80 / FP)) * FP / 1000
        curta = n['dur'] < 0.12
        if isinstance(sil, Fala): pre = sil.lead / 0.7 if n['dur'] < 0.12 else sil.lead / 0.5   # a parte forte da fala cai em cima da nota
        # a consoante entra um pouquinho antes da batida e a vogal cai em cima da nota (como um cantor faz)
        pre_s = pre * (0.7 if curta else 0.5); dur = n['dur'] + pre_s  # termina junto com a sílaba do Pico
        if VG: y = sil.canta(alvo, dur, k=0.0, rel_ms=min(30, n['dur'] * 250) if not bd else 60, formante=0, formante_fixo=FFIX, bend=cvb, vib=12 if bd == 'sobecai' else (0 if bd else 10))   # vogal: reta (nota curta pega o começo da vogal, que sobe/desce sozinho) e o timbre não acompanha o tom
        elif isinstance(sil, Fala): y = sil.canta(alvo, dur, k=KF, rel_ms=min(30, n['dur'] * 250) if not bd else 60, bend=cvb, vib=10 if (not bd or bd == 'sobecai') else 0)   # a palavra como foi dita, afinada (no cover, quase reta)
        else: y = sil.canta(alvo, dur, formante=0, ataque_ms=15 if curta else 35, rel_ms=min(30, n['dur'] * 250))
        if isinstance(sil, Fala) and ALINHA and len(y) > (pre_s + 0.08) * SR:
            # depois da síntese a parte forte pode sair uns ms depois do lead (ou bem depois, quando a sílaba forte é a
            # segunda, tipo "um miLHÃO"): mede no som pronto onde ela ficou e põe esse ponto exatamente na batida
            am = AMAX if (s in AMAX_SIL or AMAX_SIL == ['']) else 0.03
            w = y[:int((pre_s + max(0.15, am + 0.08)) * SR)]; e = np.sqrt(np.convolve(w ** 2, np.ones(88) / 88, 'same'))
            d_ = float(np.clip(np.argmax(e > 0.5 * e.max()) / SR - pre_s, -am, am))  # no máximo 30 ms de ajuste (AMAX=0.07 pra palavra de 2 sílabas com a 1ª fraca, tipo "heLLO")
            d_ = min(d_, max(0.0, (len(y) / SR - pre_s - 0.05) / 2))   # nota curtinha: sobra pelo menos 50 ms depois da batida (o ajuste corta o mesmo tanto do fim)
            pre_s += d_; k_ = int(abs(d_) * SR)
            if k_: y = y[:len(y) - k_].copy(); y[-min(441, len(y)):] *= np.linspace(1, 0, min(441, len(y)))  # o fim continua junto com o do Pico
        g = 0.15 / (np.sqrt(np.mean(y[int(pre_s * SR):] ** 2)) + 1e-6); g = min(g, 0.6 / (np.abs(y).max() + 1e-9))  # sem estourar em nota curtinha
        y = y * g * (n['vel'] / 100)
        assert np.all(np.isfinite(y)), ('nota quebrada', n['t'], s)
        poe(y, n['t'], pre_s)
    for a in so_fala:
        s = sorted(NAT)[teclas.index(a['midi']) % len(NAT)]; sil = SIL[s]; pre = min(sil.v0, int(80 / FP)) * FP / 1000
        y = sil.canta(round(NAT[s]), a['dur'] + pre * 0.5, rel_ms=25, **({'formante': 0} if VG else {})) if isinstance(sil, Fala) else sil.canta(round(NAT[s]), a['dur'] + pre * 0.5, formante=0, ataque_ms=15, rel_ms=25)
        y = y * min(0.12 / (np.sqrt(np.mean(y ** 2)) + 1e-6), 0.5 / (np.abs(y).max() + 1e-9)); poe(y, a['t'], pre * 0.5); a['sil'] = s

    # acabamento da voz: tira graves sobrando, compressão leve, um pouco de ambiente
    V = sosfilt(butter(2, 60, 'hp', fs=SR, output='sos'), V); V = np.tanh(V * 1.5) / 1.5
    eco = np.zeros_like(V); d = int(0.11 * SR); eco[d:] = V[:-d] * 0.07
    vt = np.stack([V + eco * 0.8, V + eco], 1); vt = vt / (np.abs(vt).max() + 1e-9) * 0.8
    sf.write(os.path.join(OUT, 'Voices-Opponent.wav' if DARN else 'Voices-Player.wav'), vt.astype(np.float32), SR)
    sf.write(os.path.join(OUT, 'Voices-Player.wav' if DARN else 'Voices-Opponent.wav'), darn.astype(np.float32), SR)
    sf.write(os.path.join(OUT, 'Inst.wav'), inst.astype(np.float32), SR)
    # na mixagem a voz do Toninho fica no mesmo volume da voz original do Pico
    rms = lambda z: np.sqrt(np.mean(z[np.abs(z) > 1e-4] ** 2))
    mix = inst + darn + vt * (rms(pico) / rms(vt))
    sf.write(os.path.join(OUT, f'cover_2hot_{TAG}.wav'), (mix / np.abs(mix).max() * 0.95).astype(np.float32), SR)
    json.dump(dict(oitava=OITAVA, parte=PARTE, piso=PISO, teto=TETO, notas=TON, so_fala=so_fala), open(os.path.join(OUT, f'notas_{TAG}.json'), 'w'), indent=0)
    from collections import Counter
    print('slides:', Counter(n['slide'] for n in TON if n.get('slide'))) if SLIDES else None
    print('ok', len(TON), 'notas cantadas +', len(so_fala), 'faladas;', TAG, min(n['alvo'] for n in TON), '-', max(n['alvo'] for n in TON), Counter(usadas))
