# música secreta: Triple Trouble cantada pela turma, a partir do MIDI de HowToAvenge101 (fontes/triple_trouble/, ver
# tools/baixa_triple_trouble.py). Cada faixa do MIDI é um cantor; cada um vira um personagem do mod com a chromatic dele:
#   tails -> Kaíque (fala) · knuckles -> Vó Zefa (vogais) · eggman -> Coach Valdo (fala) · sonic.exe -> Toninho (palavras) · boyfriend -> BF
# O MIDI começa 4 tempos antes do chart do port: com −4 tempos (1,644 s) as notas caem em cima das notas do chart (mediana 0 ms).
# Sem amostras faladas no MIDI (como a 2Hot tinha), quem escolhe a palavra/vogal de cada nota é a SETA do chart naquela nota:
# a mesma seta numa região de tom vira sempre a mesma palavra.
# Risada: na parte do Valdo, as 3 risadas do Eggman viram "HA! HA! HA! HA!" do Valdo (tools/risada.py).
# Saída: build/cover_tt/ (Voices-Opponent.wav = turma + onda quadrada, Voices-Player.wav = BF, Inst.wav, cover_tt.wav, notas_tt.json)
import os, sys, json, subprocess, numpy as np, soundfile as sf, mido, glob
from scipy.signal import butter, sosfilt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from chromatic import Silaba, Fala, FP
import voz_bf
from risada import Risada
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); TT = os.path.join(AQ, 'fontes', 'triple_trouble')
OUT = os.path.join(AQ, 'build', 'cover_tt'); os.makedirs(OUT, exist_ok=True)
SR = 44100; OFF = -4 * 60 / 146
# cantor do MIDI -> (personagem, modo, oitava, piso, teto)
PAPEIS = {'tails': ('kaique', 'fala', 0, 0, 200), 'sonic.exe': ('toninho', 'silaba', 0, 38, 200),
          'knuckles': ('zefa', 'vogais', 0, 0, 70), 'eggman': ('valdo', 'fala', 0, 0, 200)}
FAIXAS = {2: 'tails', 3: 'boyfriend', 4: 'sonic.exe', 5: 'knuckles', 7: 'eggman'}
AMAX = 0.03
# o áudio do port (instrumental e voz original) bate ~8 ms depois da grade do chart (medido nas batidas do Inst: +7,6 ms):
# cada voz nova entra esse tanto mais tarde, pra o ataque cair junto com a batida que se ouve (o Toninho, de sílabas, já ataca mais tarde)
ATRASO = {'tails': 0.016, 'knuckles': 0.016, 'eggman': 0.016, 'sonic.exe': 0.006, 'boyfriend': 0.017}

def le_mono(f):
    x = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(x, np.float32)

def notas_midi():
    m = mido.MidiFile(os.path.join(TT, 'triple trouble.mid')); R = {}
    for trk, nm in FAIXAS.items():
        t = 0.0; tempo = 500000; on = {}; out = []
        for msg in mido.merge_tracks([m.tracks[1], m.tracks[trk]]):
            t += mido.tick2second(msg.time, m.ticks_per_beat, tempo)
            if msg.type == 'set_tempo': tempo = msg.tempo
            elif msg.type == 'note_on' and msg.velocity > 0: on.setdefault(msg.note, []).append((t, msg.velocity))
            elif msg.type in ('note_off', 'note_on') and on.get(msg.note):
                a, v = on[msg.note].pop(0); out.append(dict(t=round(a + OFF, 4), dur=t - a, midi=msg.note, vel=v, quem=nm))
        R[nm] = sorted(out, key=lambda n: (n['t'], n['midi']))
    return R

def setas_chart():
    c = json.load(open(os.path.join(TT, 'triple-trouble.json')))['song']; S = {True: [], False: []}
    for s in c['notes']:
        for n in s['sectionNotes']:
            if n[1] >= 0: S[(n[1] < 4) == s['mustHitSection']].append((n[0] / 1000, n[1] % 4))
    return {k: (np.array([a for a, _ in sorted(v)]), np.array([b for _, b in sorted(v)])) for k, v in S.items()}

def risadas_chart():
    # a risada do Eggman: no port, as 12 notas do oponente marcadas 'Hurt Note' (passos 2888, 3016 e 4040, 4 colcheias cada) —
    # as mesmas que o script da risada do Sonic.exe 2.5 (eggmanLauch.lua) troca pela animação 'laugh'
    c = json.load(open(os.path.join(TT, 'triple-trouble.json')))['song']
    return np.array(sorted(n[0] / 1000 for s in c['notes'] for n in s['sectionNotes']
                           if n[1] >= 0 and isinstance(n[2], (int, float)) and len(n) > 3 and n[3] == 'Hurt Note' and (n[1] < 4) != s['mustHitSection']))

if __name__ == '__main__':
    R = notas_midi(); SET = setas_chart(); RISO = risadas_chart(); RIS = Risada()
    orig = le_mono(os.path.join(TT, 'Voices.ogg')); N = len(orig)
    hf = 220; Ef = np.sqrt(np.convolve(orig.astype(np.float64) ** 2, np.ones(882) / 882, 'same')[::hf]); dBp = 20 * np.log10(Ef + 1e-6)
    inicios = np.array(sorted({n['t'] for v in R.values() for n in v}))
    for nm, L in R.items():
        ts, ar = SET[nm == 'boyfriend']
        for n in L:
            # seta do chart na mesma hora (até 40 ms)
            j = np.argmin(np.abs(ts - n['t'])); n['seta'] = int(ar[j]) if abs(ts[j] - n['t']) < 0.04 else 0
            # fim da sílaba: o MIDI foi tirado de ouvido; vale o volume da voz original (cai 18 dB do pico), sem passar da próxima nota
            k = np.searchsorted(inicios, n['t'] + 0.01); prox = inicios[k] if k < len(inicios) else n['t'] + 1.0
            i0 = int(n['t'] * SR / hf); i1 = int((prox - 0.004) * SR / hf); pk = dBp[i0:min(i1, i0 + 30)].max() if i1 > i0 else 0
            j = i0 + 6
            while j < i1 and dBp[j] > pk - 18: j += 1
            n['dur_midi'] = n['dur']; n['dur'] = float(np.clip(j * hf / SR - n['t'], min(n['dur'], prox - n['t'] - 0.004), max(0.03, prox - n['t'] - 0.004)))

    def poe(V, y, t, pre_s):
        a = int(round((t - pre_s) * SR))
        if a < 0: y = y[-a:]; a = 0
        y = y[:N - a]; V[a:a + len(y)] += y

    VO = np.zeros(N, np.float32); usadas = {}
    for nm, (voz, modo, OIT, PISO, TETO) in PAPEIS.items():
        VG = modo == 'vogais'; SIL = {}
        for f in sorted(glob.glob(os.path.join(AQ, 'chromatic', 'fontes', *(['vogais'] if VG else []), f'{voz}_*.wav'))):
            s = os.path.basename(f)[len(voz) + 1:-4]; a, sr = sf.read(f)
            SIL[s] = (Fala if (s.startswith('fala') or VG) else Silaba)(a, sr, s)
        NAT = {s: SIL[s].midi for s in SIL}; usadas[voz] = {}
        L = R[nm]; frase = 0
        for i_n, n in enumerate(L):
            alvo = n['midi'] + OIT
            while alvo > TETO: alvo -= 12
            while alvo < PISO: alvo += 12
            if nm == 'eggman' and len(RISO) and np.abs(RISO - n['t']).min() < 0.04:   # RISADA: "HA!" na nota, em cima da batida
                k_ = int(np.abs(RISO - n['t']).argmin()); i_r = 0
                while k_ - i_r - 1 >= 0 and RISO[k_ - i_r] - RISO[k_ - i_r - 1] < 0.25: i_r += 1
                ultimo = k_ + 1 >= len(RISO) or RISO[k_ + 1] - RISO[k_] > 0.25
                passo = (RISO[k_ + 1] - RISO[k_]) if not ultimo else (RISO[k_] - RISO[k_ - 1])
                y, pre_s = RIS.ha(alvo, passo, i_r, ultimo)
                g = 0.15 * 1.15 / (np.sqrt(np.mean(y[int(pre_s * SR):int((pre_s + 0.08) * SR)] ** 2)) + 1e-6); g = min(g, 0.6 / (np.abs(y).max() + 1e-9))
                y = y * g * (n['vel'] / 100)
                n['sil'] = 'risada_' + RIS.qual(alvo, i_r); n['alvo'] = alvo; n['voz'] = voz; n['risada'] = i_r + 1
                usadas[voz]['risada'] = usadas[voz].get('risada', 0) + 1; frase += 1
                poe(VO, y.astype(np.float32), n['t'] + ATRASO[nm], pre_s); continue
            if i_n and n['t'] - L[i_n - 1]['t'] > 0.6: frase = 0
            if VG: s = 'ao'[n['seta'] % 2] if n['dur'] >= 0.2 else 'aoeiu'[(n['seta'] + 4 * (frase % 2)) % 5]
            else: perto = sorted(NAT, key=lambda s: abs(NAT[s] - alvo))[:3]; s = sorted(perto)[n['seta'] % len(perto)]
            frase += 1; n['sil'] = s; n['alvo'] = alvo; n['voz'] = voz; usadas[voz][s] = usadas[voz].get(s, 0) + 1
            sil = SIL[s]; pre = min(sil.v0, int(80 / FP)) * FP / 1000; curta = n['dur'] < 0.12
            if isinstance(sil, Fala): pre = sil.lead / 0.7 if curta else sil.lead / 0.5
            pre_s = pre * (0.7 if curta else 0.5); dur = n['dur'] + pre_s
            if VG: y = sil.canta(alvo, dur, k=0.0, rel_ms=min(30, n['dur'] * 250), formante=0, formante_fixo=0, vib=10)
            elif isinstance(sil, Fala): y = sil.canta(alvo, dur, k=0.03, rel_ms=min(30, n['dur'] * 250), vib=10)
            else: y = sil.canta(alvo, dur, formante=0, ataque_ms=15 if curta else 35, rel_ms=min(30, n['dur'] * 250))
            if isinstance(sil, Fala) and len(y) > (pre_s + 0.08) * SR:   # ALINHA: a parte forte em cima da nota
                w = y[:int((pre_s + 0.15) * SR)]; e = np.sqrt(np.convolve(w ** 2, np.ones(88) / 88, 'same'))
                d_ = float(np.clip(np.argmax(e > 0.5 * e.max()) / SR - pre_s, -AMAX, AMAX)); d_ = min(d_, max(0.0, (len(y) / SR - pre_s - 0.05) / 2))
                pre_s += d_; k_ = int(abs(d_) * SR)
                if k_: y = y[:len(y) - k_].copy(); y[-min(441, len(y)):] *= np.linspace(1, 0, min(441, len(y)))
            g = 0.15 / (np.sqrt(np.mean(y[int(pre_s * SR):] ** 2)) + 1e-6); g = min(g, 0.6 / (np.abs(y).max() + 1e-9))
            y = y * g * (n['vel'] / 100); assert np.all(np.isfinite(y)), ('nota quebrada', nm, n['t'])
            poe(VO, y.astype(np.float32), n['t'] + ATRASO[nm], pre_s)
        print(nm, '->', voz, modo, len(L), 'notas', min(n['alvo'] for n in L), '-', max(n['alvo'] for n in L), usadas[voz], flush=True)

    # BF: a voz do BF do mod (voz_bf), a amostra entra 10 ms antes da nota; "cai" no fim de algumas frases longas
    VP = np.zeros(N, np.float32); LB = R['boyfriend']; nc = 0
    for i, n in enumerate(LB):
        prox = LB[i + 1]['t'] if i + 1 < len(LB) else 1e9
        bend = None
        if n['dur'] >= 0.35 and prox - (n['t'] + n['dur']) > 0.3: nc += 1; bend = 'cai' if nc % 3 == 0 else None
        n['alvo'] = n['midi']; n['voz'] = 'bf'; n['bend'] = bend
        y = voz_bf.canta(n['midi'], n['dur'] + 0.01, bend); y = y * min(0.16 / (np.sqrt(np.mean(y ** 2)) + 1e-6), 0.6 / (np.abs(y).max() + 1e-9)) * (n['vel'] / 100)
        poe(VP, y.astype(np.float32), n['t'] + ATRASO['boyfriend'], 0.010)
    print('boyfriend -> bf', len(LB), 'notas,', nc // 3, 'com "cai"', flush=True)

    # onda quadrada do Sonic.exe (o trecho que o autor do MIDI deixou em áudio): começa no início da 2ª parte do Sonic.exe
    q = le_mono(os.path.join(TT, 'this square wave part.mp3')); t2 = R['sonic.exe'][[i for i in range(1, len(R['sonic.exe'])) if R['sonic.exe'][i]['t'] - R['sonic.exe'][i - 1]['t'] > 60][0]]['t']
    INI_Q = 238.36   # 1º evento "Change Character" da 2ª parte do Sonic.exe no chart (seção 145)
    a = int(INI_Q * SR); VO[a:a + len(q)] += (q[:N - a] * 0.55).astype(np.float32)
    print('onda quadrada em %.2f s (2ª parte do Sonic.exe começa a cantar em %.2f s)' % (INI_Q, t2))

    def acaba(V):   # passa-alta, compressão leve (tanh) e eco baixinho — tudo em float32 (a música tem 8 min)
        V = (np.tanh(sosfilt(butter(2, 60, 'hp', fs=SR, output='sos'), V) * 1.5) / 1.5).astype(np.float32)
        eco = np.zeros_like(V); d = int(0.11 * SR); eco[d:] = V[:-d] * 0.07
        return V, eco
    rms = lambda z: float(np.sqrt(np.mean(z[np.abs(z) > 1e-4].astype(np.float64) ** 2)))
    ro = rms(orig); del orig
    VO, eo = acaba(VO); VP, ep = acaba(VP)
    # os dois lados juntos no volume da voz original (as vozes da Triple Trouble vêm juntas no Voices.ogg)
    k = ro / rms(np.r_[VO, VP]); pk = max(np.abs(VO).max(), np.abs(VP).max()) * 1.07 * k
    if pk > 0.98: k *= 0.98 / pk
    for nome, V, e in [('Voices-Opponent.wav', VO, eo), ('Voices-Player.wav', VP, ep)]:
        sf.write(os.path.join(OUT, nome), np.stack([(V + e * 0.8) * k, (V + e) * k], 1).astype(np.float32), SR)
    del VO, VP, eo, ep
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(TT, 'Inst.ogg'), '-ar', str(SR), os.path.join(OUT, 'Inst.wav')], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(OUT, 'Inst.wav'), '-i', os.path.join(OUT, 'Voices-Opponent.wav'), '-i', os.path.join(OUT, 'Voices-Player.wav'),
                    '-filter_complex', 'amix=inputs=3:normalize=0,alimiter=limit=0.95', os.path.join(OUT, 'cover_tt.wav')], check=True)
    json.dump({nm: L for nm, L in R.items()}, open(os.path.join(OUT, 'notas_tt.json'), 'w'), indent=0)
    print('ok')
