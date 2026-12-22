# Ep. 8 "Quarta-feira de Cinzas": mixagem completa, em estéreo.
# Falas (vozes_trim/*.wav, eleven v4) + trilha original (musica.py) + efeitos (efeitos8.py + eps. 2 a 7).
# Da última palavra da Mari até o "MÃE!" ninguém fala e nada toca: só garoa no telhado, a CG e o vento da serra.
# uso: python3 ep08/musica.py && python3 ep08/montar_ep08.py   -> ep08/mix/audio.wav (master em -14 LUFS) + stems
from efeitos8 import *
OUT = os.path.join(A8, 'mix'); TOTAL = TL['frames'] / 30.0; N = int(TOTAL * SR) + SR // 2; IDS = [s['id'] for s in TL['shots']]
ix = lambda t: max(0, min(N, int(t * SR)))

# ---------- música ----------
CUE = [('fio', 'grade', 'danca'), ('anil8', 'filha', 'demitido'), ('fio2', 'pega', 'internet'), ('abre', 'titulo', 'titulo'), ('gotas', 'abraco', 'vinteum'), ('alivio8', 'ainda', 'aguenta'), ('vidro', 'silencio', 'dorme'), ('luto8', 'fila', 'endereco'), ('oper', 'patio', 'semgelo'), ('ti1', 'rapidinho', 'rapidinho'), ('tiao', 'portao', 'corrente'), ('vilao', 'veneno', 'porta'), ('derrota', 'portas', 'facil'), ('live', 'live1', 'live5'), ('janela', 'astronauta', 'astronauta'), ('caixa_rufa', 'trio', 'trio'),
       ('marcha', 'folioes', 'clientes'), ('mordida8', 'mordem', 'karma'), ('caixinha', 'valdoz', 'valdoz'), ('vo8', 'cabe', 'porque'), ('xote', 'forro', 'concluir'), ('mari', 'play', 'play'), ('tema', 'mae', 'jussara'), ('tapioca', 'barraca', 'pedido'), ('final8', 'vai', 'creditos')]
# volume por plano (só onde o do roteiro de tempos precisa de ajuste de ouvido) e quanto cada música pode passar do último corte
VOL = {('tema', 'escala'): .55, ('tema', 'jussara'): .75, ('live', 'live1'): .55, ('live', 'live2'): .60, ('live', 'live3'): .65, ('live', 'live4'): .72, ('live', 'live5'): .74, ('mari', 'play'): .26, ('ti1', 'rapidinho'): .32, ('marcha', 'bombeiro'): .85, ('marcha', 'ultima'): .75, ('marcha', 'clientes'): .60, ('xote', 'avisou'): .5, ('xote', 'concluir'): .55, ('tapioca', 'pedido'): .6, ('caixinha', 'valdoz'): .6, ('derrota', 'facil'): .5, ('mordida8', 'karma'): .55, ('caixa_rufa', 'trio'): .66, ('vilao', 'veneno'): .42}
CORTE = {'fio2', 'caixinha', 'vilao', 'fio', 'oper'}; ML = np.zeros(N); MR = np.zeros(N); usados = []
for k, a, b in CUE:
    x = np.load(os.path.join(OUT, 'mus', k + '.npy')).astype(np.float64); ids = IDS[IDS.index(a):IDS.index(b) + 1]; t0 = SH[a]['t0']; t1 = SH[b]['t1']; n = x.shape[1]; g = np.zeros(n); tq = t0 + np.arange(n) / SR
    for s in ids: v = VOL.get((k, s), (SH[s]['mus'] or [0, 0])[1]); g[(tq >= SH[s]['t0'] - 1e-6)] = v
    g = np.concatenate([np.full(SR, g[0]), g]); g = media(g, int(.35 * SR))[SR:]; g[:10] = g[10]
    if k in CORTE: j = min(n, int((t1 - t0) * SR)); g[j:] = 0; g[max(0, j - 480):j] *= np.linspace(1, 0, min(480, j))
    mixa(ML, x[0] * g, ix(t0)); mixa(MR, x[1] * g, ix(t0)); usados.append((k, t0, t1))
# silêncio obrigatório: do fim do áudio da Mari até o "MÃE!"
a, b = ix(LN['m10']['t1'] + 1.6), ix(LN['k11']['t0'] - .05); ML[a:b] = 0; MR[a:b] = 0; r = int(1.4 * SR); ML[a - r:a] *= np.linspace(1, 0, r); MR[a - r:a] *= np.linspace(1, 0, r)

# ---------- falas ----------
GAN = {'TONINHO': 1.10, 'BIA': 1.0, 'DR. KENJI': 1.05, 'NARRADOR': 1.18, 'MARI': 1.12, 'BOMBEIROS': 1.25, 'CABO JUSSARA': 1.05}
SALA = {'lab': (.55, .07), 'rua': (1.0, .09), 'pred': (1.2, .13), 'quarto': (.45, .05), 'casa': (.6, .07), 'quartel': (1.9, .15), 'pa': (2.4, .20), 'cab': (.28, .04), 'seco': (.35, .03)}
ONDE = {}
FORTE = {'h09': 1.12, 'h10': 1.55, 'c02': 1.30, 'v06': 1.15, 'v07': 1.30, 'k05': 1.12, 'k11': 1.28, 'b05': 1.12, 'n01': 1.12, 'k13': 1.10, 'h04': 1.10, 'ja05': 1.12, 'k06': 1.10, 'h11': 1.10, 'bo01': 1.05}   # ouvido: falas que disputavam com a trilha
for sala, ids in dict(lab='abraco vinte vinteum viva ainda tresdias aguenta dificil facil', quarto='lente live1 live2 live3 live4 live5 astronauta', pred='campainha porta tapete', cab='rapidinho', casa='acordada boneverde play', quartel='escala jussara', pa='trio xote', seco='pedido aceito').items(): ONDE.update({i: sala for i in ids.split()})
VOX = np.zeros(N); VL = np.zeros(N); VR = np.zeros(N)
def satura(a, lo, hi, d): return np.tanh(d * banda(a, lo, hi) / .14) / d * .14 * 1.6
for s in TL['shots']:
    for l in s['lines']:
        i = l['id']; a = ler(os.path.join(A8, 'vozes_trim', i + '.wav')); gg = np.abs(a) > .02; q = np.sqrt(np.mean(a[gg] ** 2)) if gg.any() else .1; a = a * (.14 / q) * GAN.get(l['quem'], 1.0) * FORTE.get(i, 1.0); sala = SALA[ONDE.get(s['id'], 'rua')]
        if i in ('c01', 'c02'): a = satura(a, 340, 3300, 2.0); a += banda(ruido(len(a) / SR), 900, 4500)[:len(a)] * .004; a = reverb(a, .28, .05, 300, 4000)
        elif i == 'ja05': a = .7 * reverb(a, 1.0, .10, 300, 5000)[:len(a)] + .3 * satura(a, 350, 3200, 1.6)
        elif i == 'v06': a = satura(a, 170, 7500, 1.5); a = reverb(a, .3, .05)
        elif i == 'v07': a = reverb(satura(a, 420, 3500, 2.8) * 1.05, 1.8, .24, 350, 3800)
        elif i == 'v09': a = reverb(banda(a, None, 2300) * 1.15, .35, .10, 150, 2000)
        elif i in ('k05', 'k06', 'k10'): a = reverb(.75 * a + .3 * satura(a, 250, 6000, 1.6), 2.4 if i != 'k06' else 1.4, .20 if i != 'k06' else .12, 280, 5000)
        elif i in ('b06',): a = reverb(a, 1.8, .16, 280, 5000)
        elif i in ('bo01', 'bo02'): a = reverb(a, 1.8, .22, 250, 5500)
        elif i == 'm10':   # no alto-falante do celular; quando a gente vê a Mari, a voz fica inteira, como na cabine
            cel = satura(a, 260, 4600, 1.3); ini = l['t0'] + 0.0; m0 = SH['play']['t0'] + (LN['m10']['t0'] - SH['play']['t0']) + 4.10; m1 = m0 + 2.30; w = np.zeros(len(a)); w[int((m0 - ini) * SR):int((m1 - ini) * SR)] = 1; w = media(w, int(.12 * SR)); a = reverb(cel * 1.0, .5, .05, 300, 5000)[:len(a)] * (1 - w) + reverb(a * 1.05, .8, .10, 150, 6000)[:len(a)] * w
        elif i == 'h10':  # a última frase sai pelas janelas da cidade
            w = np.interp(np.arange(len(a)) / SR, [0, 2.9, 3.6], [0, 0, 1]); e = reverb(a * w, 2.8, .45, 250, 5000); y = np.zeros(len(e)); y[:len(a)] = a * (1 - .25 * w); a = y + e * .45
        elif i == 'n01': a = reverb(a, 2.6, .12)
        elif l['quem'] == 'NARRADOR': a = reverb(a, 1.0, .05)
        elif i == 'k11': a = reverb(a * 1.12, 1.7, .15, 300, 5000)
        elif i == 'k08': a = reverb(a, 1.6, .14, 300, 5000)
        else: a = reverb(a, *sala, 300, 5200)
        a = fade(a, .003, .02); mixa(VOX, a, int(l['t0'] * SR)); p = {'bo01': -.35, 'bo02': .35}.get(i, 0.0); mixa(VL, a, int(l['t0'] * SR), np.cos((p + 1) * np.pi / 4) * 1.414); mixa(VR, a, int(l['t0'] * SR), np.sin((p + 1) * np.pi / 4) * 1.414)

# ---------- efeitos pontuais ----------
FE = np.zeros(N); FD = np.zeros(N); conta = 0; uso = {}; GL_ = {}; faltam = set(); lado = 1
def poe(x, t, g, pan=0.0, pan1=None):
    global conta; p = np.linspace(pan, pan1, len(x)) if pan1 is not None else pan; a = (np.asarray(p) + 1) * np.pi / 4; mixa(FE, x * np.cos(a) * 1.414, int(t * SR), g); mixa(FD, x * np.sin(a) * 1.414, int(t * SR), g); conta += 1
def gl(k): return GL_.setdefault(k, np.zeros(N, np.float32))
LACOS = {'garoa', 'moto_so', 'motores', 'multidao', 'passaros', 'tique', 'vento', 'horda', 'horda_longe', 'diesel', 'motos', 'lab', 'motos_longe', 'patio_amb', 'frio_bau', 'predio_amb', 'trio_ronca', 'telhado', 'cg_estrada', 'vento_serra', 'cigarra', 'rua_viva', 'chapa'}
CRUZA = {'moto_passa': (-.95, .95), 'caminhao_passa': (.9, -.9), 'aviao': (-.4, .5), 'chinelo_voa': (.5, -.5), 'moto_para': (-.5, .05), 'caminhoes': (.7, -.2)}; ESPALHA = {'clique_farol': .3, 'maos_vidro': .6, 'pinga': .7, 'gelo_estala': .8, 'porta_bate': .7, 'gelo_saco': .5, 'bolha': .4, 'tilinta': .3, 'janela_abre': .6, 'giz': .4, 'freada': .5, 'garrafas': .5, 'mordida': .3, 'passos_lentos': .2}
for s in TL['shots']:
    for nome, at, g in s['sfx']:
        nome = ALIAS.get(nome, nome)
        if nome is None or g <= 0: continue
        if nome in LACOS: G = gl(nome); G[ix(at):ix(s['t1'])] = np.maximum(G[ix(at):ix(s['t1'])], g); continue
        if nome == 'janelas_varias':   # o prédio inteiro abrindo: 34 janelas, de um lado ao outro
            for k in range(34): u = k / 33; poe(FX[VARIA['janela_abre'][k % 3]], at + .1 + 3.4 * u ** .8 + .06 * rng.random(), g * (.28 + .42 * rng.random()), 1.8 * rng.random() - .9)
            continue
        if nome == 'cai_fila': [poe(FX[('cai', 'cai2')[k % 2]], at + k * .17 + .04 * rng.random(), g * (.75 - .04 * k), -.9 + .15 * k) for k in range(13)]; continue
        b0 = nome
        if nome in VARIA: k = uso.get(nome, 0); uso[nome] = k + 1; nome = VARIA[nome][k % len(VARIA[nome])]
        if nome not in FX: faltam.add(nome); continue
        if b0 in CRUZA: poe(FX[nome], at, g, *CRUZA[b0])
        else: e = ESPALHA.get(b0, 0.0); poe(FX[nome], at, g, e * (2 * rng.random() - 1))
if faltam: print('  !! sem som:', sorted(faltam))
def em(sid, dt, nome, g, pan=0.0, pan1=None): s = SH[sid]; poe(FX[nome], s['t0'] + dt if dt >= 0 else s['t1'] + dt, g, pan, pan1)
# camadas a mais, só de ouvido
em('titulo', .02, 'impacto', .45); em('internet', 5.6, 'porta_suv', .45, .3); em('demitido', .15, 'porta_suv', .3, .4)
for k, dt in enumerate((.3, 1.2, 2.1, 3.1)): em('folioes', dt, VARIA['zumbi'][k % 4], .32, (-.7, .6, -.3, .8)[k])
em('folioes', .1, 'vivas_longe', .30); em('nevoa', .1, 'jato', .45, -.6, .6); em('nevoa', 1.0, 'whoosh', .5); em('janelas', 1.0, 'cura_som', .35); em('acordam', 3.2, 'vivas_longe', .35)
em('mordem', .42, 'impacto', .35); em('karma', .3, 'risos', .25); em('dez', .1, 'impacto', .35)
em('portao', .9, 'grave', .35); em('corrente', .1, 'impacto', .30); em('atrasou', 5.2, 'pinga', .2); em('mae', 9.05, 'frig_leve', .2, .2); em('jussara', 7.05, 'passo_pesado', .55, 0); em('escala', .2, 'passos_lentos', .22, .2)
em('vai', 1.6, 'vivas_longe', .32); em('vai', 3.4, 'moto_passa', .25, -.2, .1); em('avioes', 1.9, 'jato', .25, -.3, .3); em('avioes', 2.0, 'vivas_longe', .30); em('voltara', .45, 'impacto', .4); em('taxa', 9.7, 'vivas_longe', .32)
# "BOMBEIRO APAGA ZUMBI!": o batalhão inteiro responde
for i, p, k in (('bo01', -.7, 1.06), ('bo01', .7, .95), ('bo02', .75, 1.09), ('bo02', -.75, .92)):
    a = vel(ler(os.path.join(A8, 'vozes_trim', i + '.wav')), k); poe(reverb(a, 2.0, .35, 250, 5000), LN[i]['t0'] + .02 + .03 * rng.random(), .42, p)

# ---------- ambientes ----------
for i, g in (('lente', .16), ('live1', .14), ('live2', .10), ('live3', .06), ('dificil', .10), ('facil', .12)): G = gl('predio_amb'); G[ix(SH[i]['t0']):ix(SH[i]['t1'])] = np.maximum(G[ix(SH[i]['t0']):ix(SH[i]['t1'])], g)   # som de sala: silêncio com ar, não silêncio digital
# na casa da Bia a garoa vira telhado; no abraço ela é o único som
AE = np.zeros(N); AD = np.zeros(N)
if 'garoa' in GL_: LOOP['garoa'] = rmsn(banda(LOOP['garoa'], 250, None), .1)
for nome, g_ in GL_.items():
    if not g_.any(): continue
    v = loopa(LOOP[nome], N, 1.0); gm = media(g_.astype(np.float64), int((.9 if nome in ('telhado', 'vento_serra', 'cg_estrada') else .20) * SR)); w = np.roll(v, int((7.3 if nome in ('garoa', 'telhado', 'multidao', 'rua_viva', 'vento_serra', 'cigarra') else .013 if nome in ('moto_so', 'diesel', 'trio_ronca', 'cg_estrada', 'frio_bau') else 3.1) * SR)); AE += (v * .8 + w * .2) * gm; AD += (v * .2 + w * .8) * gm

# ---------- mixagem ----------
e = media(np.abs(VOX), int(.05 * SR)); fala = media(np.clip(e / .03, 0, 1), int(.22 * SR)); duck = 1 - .60 * fala; d2 = 1 - .40 * fala; dF = 1 - .45 * fala
KM, KA, KF = .92, .52, .60
L = VL + ML * KM * duck + AE * KA * d2 + FE * KF * dF; R = VR + MR * KM * duck + AD * KA * d2 + FD * KF * dF
L = np.tanh(L * 1.12) / 1.12; R = np.tanh(R * 1.12) / 1.12
fe = ix(TOTAL); nf = int(.5 * SR); fo = np.ones(N); fo[fe - nf:fe] = np.linspace(1, 0, nf); fo[fe:] = 0; L, R = L * fo, R * fo
pst = os.path.join(OUT, 'stems'); os.makedirs(pst, exist_ok=True)
for nome, a, b in (('1_vozes', VL, VR), ('2_musica', ML * KM * duck, MR * KM * duck), ('3_ambiente', AE * KA * d2, AD * KA * d2), ('4_efeitos', FE * KF * dF, FD * KF * dF)): wav(os.path.join(pst, nome + '.wav'), np.stack([a, b], 1).reshape(-1), 2)
bruto = os.path.join(OUT, 'audio_bruto.wav'); wav(bruto, np.stack([L, R], 1).reshape(-1), 2)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', bruto, '-af', 'loudnorm=I=-14:TP=-1.0:LRA=14:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
mj = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', r, re.S).group(0)); ganho = -14.0 - float(mj['input_i'])
# ganho fixo + limitador (preserva os silêncios das cenas 10 e 11; o loudnorm dinâmico ia levantar a garoa)
final = os.path.join(OUT, 'audio.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', bruto, '-af', 'volume=%.2fdB,alimiter=limit=0.87:attack=4:release=120:level=false,aresample=192000,alimiter=limit=0.87:attack=2:release=80:level=false' % (ganho + .35), '-ar', str(SR), '-c:a', 'pcm_s16le', final], check=True)
print('ok: %s  %.1f s  efeitos: %d  antes: %s LUFS, LRA %s, ganho %.1f dB' % (final, TOTAL, conta, mj['input_i'], mj['input_lra'], ganho))
