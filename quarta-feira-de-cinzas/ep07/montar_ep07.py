# Ep. 7 "Garoa": trilha de áudio completa, em ESTÉREO de verdade (chuva larga, motos cruzando de um lado para o outro).
# Falas (vozes_trim/*.wav, eleven v4) + música sintetizada (guitarra suja do Rei dos Motoboys, duelo na ponte, o tema da estrada que vira o tema
# da Mari no piano e no violino, o portão) + efeitos (sfx/*.mp3 do ElevenLabs + sintetizados).
# Na última viagem da Mari não há música: só a buzina da Saudade e a garoa; depois, silêncio.
# uso: python3 ep07/montar_ep07.py   -> ep07/mix/audio.wav (master em -14 LUFS) + ep07/mix/stems/*.wav
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from som_base import *
OUT = os.path.join(AQUI, 'mix'); os.makedirs(OUT, exist_ok=True)
JS = ("import('./ep07/beats.mjs').then(m=>console.log(JSON.stringify({total:m.TOTAL_S, frames:m.TOTAL, shots:m.SHOTS.map(s=>({id:s.id,t0:s.t0,t1:s.t1,"
      "mus:s.mus||null, sfx:(s.sfx||[]).map(([n,a,g])=>[n,m.resolve(a,s),g]), lines:s.lines.map(l=>({id:l.id,t0:l.t0,t1:l.t1,quem:l.quem}))}))})))")
TL = json.loads(subprocess.run(['node', '-e', JS], cwd=RAIZ, capture_output=True, text=True, check=True).stdout)
TOTAL = TL['frames'] / 30.0; N = int(TOTAL * SR) + SR // 2
SH = {s['id']: s for s in TL['shots']}; IDS = [s['id'] for s in TL['shots']]; LN = {l['id']: l for s in TL['shots'] for l in s['lines']}
def z(d): return np.zeros(int(d * SR))
def junta(*pp, d=None):  # [(som, início, ganho)]
    y = z(d or max(o + len(x) / SR for x, o, g in pp))
    for x, o, g in pp: mixa(y, x, int(o * SR), g)
    return y

# ---------- efeitos gravados do Ep. 7 (ElevenLabs) ----------
def arq7(nome, p, a=0.0, b=None, g=0.8, lo=None, hi=None, laco=False):
    x = ler(os.path.join(AQUI, 'sfx', p + '.mp3'))[int(a * SR):int(b * SR) if b else None]
    if lo or hi: x = banda(x, lo, hi)
    if laco: LOOP[nome] = rmsn(loopa(fade(x, 0.4, 0.4), int(40 * SR), 1.5), 0.1) * g
    else: FX[nome] = pico(fade(x, 0.004, 0.25), g)
arq7('garoa', 'garoa', g=1.0, laco=True, lo=250); arq7('motos', 'motos', g=1.0, laco=True); arq7('heli', 'heli', g=1.0, laco=True); arq7('garoa_teto', 'garoa', g=1.0, lo=120, hi=2200, laco=True)
for k in ('batida', 'tchibum', 'tubo', 'moto_liga', 'moto_passa', 'buzinaco'): arq7(k, k, g=0.95)
arq7('caminhao_passa', 'moto_passa', g=0.0); arq('vidro_racha', 'ep04/sfx/vidro_racha.mp3', 1.1); arq('pisca', E3 + 'pisca.mp3', 0.6); arq('px', E3 + 'px.mp3', 0.7, b=1.2); arq('motor_esforco', E3 + 'motor_esforco.mp3', 1.0, b=4.5)
arq('pneus', E3 + 'pneus.mp3', 0.9, b=2.2); arq('porta_van', E3 + 'porta_van.mp3', 0.9, b=1.6); arq('gelo_mexe', E3 + 'gelo_saco.mp3', 0.6, b=1.2)

# ---------- efeitos sintetizados novos ----------
def motor_ot(d, f, v=1.0):  # motor de moto 160 cc: f pode variar no tempo (Hz de explosão)
    t = tt(d); f = np.broadcast_to(f, t.shape); ph = np.cumsum(f) / SR; p = ph % 1.0; x = np.exp(-p * 9) * np.sin(2 * np.pi * 3.2 * p) + 0.5 * np.exp(-((ph * 0.5) % 1.0) * 6) * np.sin(2 * np.pi * 2 * ph)
    return np.tanh(2.2 * (banda(x, 50, 3500) + banda(ruido(d), 400, 3000)[:len(t)] * 0.05)) * v
def s_moto_so(d=10): t = tt(d); return fade(motor_ot(d, 62 + 5 * np.sin(2 * np.pi * 0.23 * t) + 2 * np.sin(2 * np.pi * 0.71 * t)), 0.3, 0.3)
def s_caminhao(d=3.6):  # carreta parada passando rente: vento + ronco grave com doppler
    t = tt(d); e = np.exp(-((t - 1.5) / 0.55) ** 2); f = 46 * (1 - 0.13 * np.tanh((t - 1.5) * 3)); ph = 2 * np.pi * np.cumsum(f) / SR
    return fade(pico((sum(np.sin(k * ph) / k for k in range(1, 9)) * 0.5 + banda(ruido(d), 120, 1800) * 1.1) * e, 0.85), 0.05, 0.3)
def s_freada(d=1.1):  # pneu de moto no asfalto molhado: chiado curto + água
    t = tt(d); f = 1500 - 500 * t + 60 * np.sin(2 * np.pi * 31 * t); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35 + banda(ruido(d), 1200, 6000) * 0.5; return fade(pico(x * np.exp(-t / 0.35), 0.6), 0.02, 0.2)
def s_trovao(d=5.0):
    t = tt(d); x = banda(ruido(d), 25, 260) * (np.exp(-t / 1.4) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.7 * t) ** 2)) + banda(ruido(d), 200, 1500) * np.exp(-t / 0.25) * 0.35; return fade(pico(reverb(x, 2.5, 0.4, 40, 900)[:len(t)], 0.85), 0.05, 1.0)
def s_farol(f0=1.0): d = 0.25; t = tt(d); return fade(pico(banda(ruido(d), 900 * f0, 6000) * dec(d, 0.012) + np.sin(2 * np.pi * 140 * f0 * t) * dec(d, 0.05) * 0.8, 0.8), 0.0005, 0.03)
def s_chave():  # molho de chaves
    y = z(0.8)
    for k in range(9): d = 0.18; mixa(y, sum(np.sin(2 * np.pi * f * (1 + 0.05 * rng.random()) * tt(d)) * a for f, a in ((3200, .5), (5100, .4), (7400, .25))) * dec(d, 0.04), int(rng.random() ** 1.3 * 0.55 * SR), 0.3 + rng.random() * 0.5)
    return pico(y, 0.5)
def s_catraca(d=2.2):  # roda da moto girando no descanso: tique da catraca desacelerando
    y = z(d); tk = 0.0; p = 0.045
    while tk < d - 0.1: mixa(y, banda(ruido(0.02), 2500, 8000) * dec(0.02, 0.003), int(tk * SR), 0.8 * (1 - tk / d)); tk += p; p *= 1.035
    return pico(y, 0.45)
def s_engate(): return pico(junta((s_metal_bate(0.6), 0, 1.0), (s_metal_bate(0.8), 0.16, 0.7), (s_impacto(), 0.05, 0.5)), 0.95)
def s_ar(d=1.6): t = tt(d); return fade(pico(banda(ruido(d), 1800, 9000) * np.exp(-t / 0.45) * np.minimum(1, t / 0.01), 0.6), 0.002, 0.2)
def s_passo_pesado(): d = 0.6; t = tt(d); return fade(pico(np.sin(2 * np.pi * (55 + 40 * np.exp(-t / 0.02)) * t) * dec(d, 0.11) + banda(ruido(d), 200, 2500) * dec(d, 0.03) * 0.5, 0.85), 0.0005, 0.1)
def s_mao_ombro(): return pico(junta((s_pano(0.3), 0, 0.8), (banda(ruido(0.2), 80, 900) * dec(0.2, 0.04), 0.02, 1.0)), 0.7)
def s_prancheta(): return pico(junta((s_metal_bate(2.2), 0, 0.5), (banda(ruido(0.1), 800, 6000) * dec(0.1, 0.015), 0, 1.0), (banda(ruido(0.1), 800, 6000) * dec(0.1, 0.012), 0.17, 0.6), (s_pano(0.5), 0.1, 0.4)), 0.7)
def s_porta_heli(): return pico(junta((s_whoosh(0.35), 0, 0.5), (s_metal_bate(0.8), 0.3, 1.0), (s_trava(), 0.42, 0.5)), 0.9)
def s_joelho(): return pico(junta((s_ombro(), 0, 1.0), (s_pano(0.3), 0.02, 0.4)), 0.7)
def s_boom(): d = 2.4; t = tt(d); return fade(pico(np.sin(2 * np.pi * (34 + 50 * np.exp(-t / 0.12)) * t) * dec(d, 0.7) + banda(ruido(d), 30, 220) * dec(d, 0.3) * 0.4, 0.9), 0.001, 0.4)
def s_buz_carro(): d = 0.9; t = tt(d); x = sum(np.tanh(2 * np.sin(2 * np.pi * f * t)) for f in (415, 523)) * (np.minimum(1, t / 0.01) * np.minimum(1, (d - t) / 0.03)); return pico(banda(x, 300, 3500), 0.5)
def s_ring(d=1.5):  # chamada de vídeo tocando
    y = z(d)
    for o in (0.0, 0.75):
        for k, m in enumerate((76, 79, 83, 88)): mixa(y, (seno(mid(m), 0.3) + 0.3 * seno(mid(m) * 2, 0.3)) * dec(0.3, 0.1), int((o + k * 0.11) * SR), 0.4)
    return pico(y, 0.5)
def s_desliga(): return pico(junta((seno(660, 0.12) * dec(0.12, 0.07), 0, 1), (seno(440, 0.25) * dec(0.25, 0.1), 0.12, 1)), 0.45)
def s_papel(): d = 0.7; t = tt(d); g = media((rng.random(len(t)) > 0.997).astype(float) * rng.random(len(t)), 200) * 30; return fade(pico(banda(ruido(d), 1500, 9000) * (0.15 + g) * np.sin(np.pi * t / d), 0.45), 0.01, 0.1)
def s_garagem_amb(d=8): x = banda(ruido(d), 80, 700) * 0.4 + s_motor(d, 28)[:int(d * SR)] * 0.5; return fade(x, 0.4, 0.4)
def s_risos(n=14, d=2.4):  # muita gente rindo ao mesmo tempo (vozes formânticas "ha-ha-ha")
    y = z(d)
    for v in range(n):
        f0 = 110 + 150 * rng.random(); o = rng.random() * 0.4; k = 0; F1 = 650 + 250 * rng.random()
        while o < d - 0.35: dd = 0.13; x = banda(saw(f0 * (1.15 - 0.03 * k), dd), F1 * 0.7, F1 * 2.4) * np.sin(np.pi * tt(dd) / dd); mixa(y, x + banda(ruido(dd), 1500, 4000) * dec(dd, 0.03) * 0.1, int(o * SR), 0.3 * (1 - o / d)); o += 0.17 + 0.05 * rng.random(); k += 1
    return pico(reverb(y, 1.0, 0.3)[:int(d * SR)], 0.6)
def s_botao(): d = 0.4; t = tt(d); return fade(pico(np.sin(2 * np.pi * 95 * t) * dec(d, 0.06) + banda(ruido(d), 1500, 6000) * dec(d, 0.006), 0.95), 0.0005, 0.05)
def s_recusado(): return pico(junta((banda(np.sign(seno(196, 0.16)), None, 2500), 0, 0.5), (banda(np.sign(seno(147, 0.42)), None, 2200) * dec(0.42, 0.25), 0.2, 0.6)), 0.6)
def s_assobio():  # assobio de dois dedos do Jairzão: sobe rasgando e cai
    d = 1.15; t = tt(d); f = np.interp(t, [0, 0.10, 0.34, 0.42, 0.55, 0.95, d], [1500, 2300, 3050, 2200, 2500, 3250, 2300]); a = np.interp(t, [0, 0.04, 0.32, 0.40, 0.48, 0.9, d], [0, 1, 1, 0.15, 1, 0.9, 0])
    x = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.004 * np.sin(2 * np.pi * 28 * t))) / SR); x = np.tanh(1.8 * x) + banda(ruido(d), 2000, 5000)[:len(t)] * 0.16; return pico(reverb(x * a, 2.2, 0.35, 800, 7000), 0.85)
def s_estilete(): y = z(0.6); [mixa(y, banda(ruido(0.03), 2500, 9000) * dec(0.03, 0.004), int((0.02 + k * 0.055) * SR), 0.8) for k in range(5)]; return pico(junta((y, 0, 1), (s_vidrinho(), 0.28, 0.15)), 0.6)
def s_abraca(): return pico(junta((banda(ruido(0.12), 900, 9000) * dec(0.12, 0.012), 0, 1.0), (np.sin(2 * np.pi * 1200 * tt(0.1)) * dec(0.1, 0.01), 0, 0.5), (s_pano(0.3), 0.05, 0.3)), 0.8)
def s_escorregao(): d = 0.5; t = tt(d); return fade(pico(banda(ruido(d), 500, 4000) * np.sin(np.pi * t / d) + np.sin(2 * np.pi * np.cumsum(700 + 900 * t) / SR) * 0.3 * np.sin(np.pi * t / d), 0.6), 0.005, 0.05)
def s_rio(d=8):  # água do rio batendo no concreto
    t = tt(d); x = banda(ruido(d), 150, 1200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * t) * np.sin(2 * np.pi * 0.17 * t)); y = x * 0.5
    for k in range(26): mixa(y, s_pingo(0.5 + rng.random()), int(rng.random() * (d - 0.3) * SR), 0.25)
    return fade(y, 0.4, 0.4)
def s_agua_sai(): d = 1.6; t = tt(d); y = banda(ruido(d), 400, 6000) * np.exp(-t / 0.5) * np.minimum(1, t / 0.05); [mixa(y, s_pingo(0.7 + rng.random()), int((0.3 + rng.random()) * SR), 0.5) for _ in range(14)]; return pico(y, 0.7)
def s_tampa(): return pico(junta((banda(ruido(0.08), 1500, 7000) * dec(0.08, 0.01), 0, 1), (np.sin(2 * np.pi * np.cumsum(420 + 2500 * tt(0.09)) / SR) * dec(0.09, 0.03), 0.02, 0.8)), 0.55)
def s_fareja(): y = z(1.0); [mixa(y, banda(ruido(0.2), 1500, 6000) * np.sin(np.pi * tt(0.2) / 0.2), int(o * SR), 0.7) for o in (0, 0.28, 0.5)]; return pico(y, 0.45)
def s_motos_apagam(d=3.6):  # duas mil motos desligando em onda
    y = z(d)
    for k in range(46): o = rng.random() ** 1.2 * 1.7; dd = 0.8; t = tt(dd); mixa(y, motor_ot(dd, 60 * np.exp(-t / 0.5) + 12) * np.exp(-t / 0.28), int(o * SR), 0.12 + 0.2 * rng.random())
    return pico(reverb(y, 1.2, 0.25, 80, 3000)[:int(d * SR)], 0.85)
def s_bone(): return pico(junta((s_pano(0.25), 0, 0.7), (banda(ruido(0.12), 100, 900) * dec(0.12, 0.03), 0.18, 1)), 0.5)
def s_px_fim(): return pico(junta((s_clique(), 0, 0.8), (banda(ruido(0.25), 900, 4500) * dec(0.25, 0.08), 0.02, 0.6)), 0.5)
def s_maos_vidro(): y = z(2.2); [mixa(y, banda(ruido(0.2), 90, 900) * dec(0.2, 0.04) + np.sin(2 * np.pi * (110 + 40 * rng.random()) * tt(0.2)) * dec(0.2, 0.05), int(rng.random() * 1.9 * SR), 0.4 + 0.6 * rng.random()) for _ in range(12)]; return pico(y, 0.8)
def s_mao_sangue():  # a mão bate no vidro e escorrega (chiado de pele no vidro)
    d = 2.1; t = tt(d); f = 620 - 90 * t + 25 * np.sin(2 * np.pi * 13 * t); ch = (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 + banda(ruido(d), 700, 2600)[:len(t)] * 0.35) * np.interp(t, [0, 0.1, 1.6, d], [0, 1, 0.6, 0]); return pico(junta((banda(ruido(0.3), 70, 800) * dec(0.3, 0.06) * 1.6, 0, 1), (ch, 0.45, 0.45)), 0.85)
def s_portao(): d = 2.4; t = tt(d); x = banda(np.sign(np.sin(2 * np.pi * np.cumsum(92 + 26 * np.sin(2 * np.pi * 1.1 * t)) / SR)), 200, 2600) * 0.25 + s_motor(d, 40)[:len(t)] * 0.3; return pico(junta((x * np.sin(np.pi * t / d) ** 0.4, 0, 1), (s_metal_bate(0.7), 0, 0.8), (s_metal_bate(0.6), 1.9, 0.8)), 0.8)
def s_suv_acelera(d=3.6): t = tt(d); f = np.interp(t, [0, 0.5, d], [38, 60, 128]); ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(k * ph + 0.3 * k) / k ** 0.75 for k in range(1, 16)); return fade(pico(np.tanh(1.4 * banda(x, 40, 2200) / 2) * np.interp(t, [0, 0.4, d], [0.35, 0.7, 1.0]) + banda(ruido(d), 300, 2500) * 0.12 * t / d, 0.95), 0.05, 0.05)
def s_zumbido(d=5.0): t = tt(d); return fade((np.sin(2 * np.pi * 3350 * t) * 0.5 + np.sin(2 * np.pi * 3362 * t) * 0.3) * np.interp(t, [0, 0.4, 2.0, d], [0, 1, 0.6, 0.05]) * 0.5, 0.05, 1.0)
def s_cor_lento(d=4.2): y = z(d); [mixa(y, (np.sin(2 * np.pi * 46 * tt(0.4)) * dec(0.4, 0.09)), int((o + e) * SR), g) for o in (0, 1.35, 2.7) for e, g in ((0, 1.0), (0.3, 0.6))]; return pico(y, 0.95)
def s_trinca(): return pico(junta((banda(ruido(0.1), 2500, 12000) * dec(0.1, 0.006), 0, 1.0), (s_vidrinho(), 0.0, 0.6), (banda(ruido(0.06), 3000, 12000) * dec(0.06, 0.004), 0.09, 0.6), (banda(ruido(0.05), 3500, 12000) * dec(0.05, 0.003), 0.21, 0.4)), 0.8)
def s_engata(): return pico(junta((s_metal_bate(1.1), 0, 0.5), (s_clique(), 0.02, 0.6), (s_ar(0.8), 0.15, 0.6)), 0.8)
FX.update(caminhao_passa=s_caminhao(), freada=s_freada(), trovao=s_trovao(), chave=s_chave(), roda_catraca=s_catraca(), engate=s_engate(), ar_solta=s_ar(), passo_pesado=s_passo_pesado(), mao_ombro=s_mao_ombro(), prancheta_cai=s_prancheta(),
          porta_heli=s_porta_heli(), joelho=s_joelho(), no_lenco=s_no(), tensao_boom=s_boom(), buzina_carro=s_buz_carro(), chamando=s_ring(), atende=s_atende(), desliga=s_desliga(), papel=s_papel(), garagem_riso=s_risos(), botao=s_botao(), recusado=s_recusado(),
          assobio=s_assobio(), estilete=s_estilete(), abraca=s_abraca(), escorrega=s_escorregao(), agua_sai=s_agua_sai(), tampa_tubo=s_tampa(), fareja=s_fareja(), motos_apagam=s_motos_apagam(), bone_painel=s_bone(), grava_fim=s_desliga() * 0.7, px_fim=s_px_fim(),
          maos_vidro=s_maos_vidro(), maos_vidro2=s_maos_vidro(), maos_vidro3=s_maos_vidro(), mao_sangue=s_mao_sangue(), portao_abre=s_portao(), suv_acelera=s_suv_acelera(), zumbido=s_zumbido(), coracao_lento=s_cor_lento(), trinca=s_trinca(), engata=s_engata(),
          clique_farol=s_farol(), clique_farol2=s_farol(1.2), clique_farol3=s_farol(0.85), tapa=pico(s_soco(), 0.6))
VARIA.update(clique_farol=['clique_farol', 'clique_farol2', 'clique_farol3'], maos_vidro=['maos_vidro', 'maos_vidro2', 'maos_vidro3'])
for k, v in dict(moto_so=s_moto_so(), cabine=banda(DIESEL, None, 900), garagem_amb=s_garagem_amb(), suv_dentro=banda(s_motor(8, 42), None, 500), agua=s_rio(), enxurrada=banda(s_rio(8), 200, 5000), horda_abaf=banda(LOOP['horda'][:20 * SR], None, 750)).items(): LOOP[k] = rmsn(loopa(v, int(30 * SR), 1.0), 0.1)
ALIAS.update(tosse='tosse', respira='respira', grava='grava')
LACOS = {'garoa', 'garoa_teto', 'motos', 'heli', 'moto_so', 'cabine', 'garagem_amb', 'suv_dentro', 'agua', 'enxurrada', 'horda_abaf', 'diesel', 'tique', 'horda', 'horda_longe', 'coracao', 'vento', 'multidao', 'motores'}
ALIAS.pop('live_on', None); FX['live_on'] = FX['live']; ALIAS.pop('ding', None)

# ---------- músicas do Ep. 7 ----------
def guitarra(notas, d, v=0.2, abafa=False, sujo=6.0):  # guitarra suja: cordas dedilhadas (KS) somadas e saturadas, com caixa de amplificador
    x = np.zeros(int(d * SR))
    for m in notas: x += ks(mid(m), d, 1.0, 0.985 if abafa else 0.9985, 0.9)[:len(x)] + ks(mid(m) * 1.004, d, 0.7, 0.984 if abafa else 0.9985, 0.9)[:len(x)]
    if abafa: x *= np.exp(-tt(d)[:len(x)] / 0.09)
    y = np.tanh(sujo * x / len(notas)); y = banda(y, 90, 4300) + 0.35 * banda(y, 700, 1500); return fade(y, 0.002, min(0.05, d / 4)) * v
def m_jair():  # "Rei do Corredor": rap-rock paulistano, Mi menor, 98 bpm: guitarra suja, baixo gordo, batida quebrada
    bpm = 98; b = 60 / bpm; s = b / 4; n = int(32 * b * SR); x = np.zeros(n + 3 * SR); R = [(40, 0), (40, 0), (43, 1), (45, 1), (40, 0), (40, 0), (36, 1), (38, 1)]
    for c, (raiz, vai) in enumerate(R):
        t0 = c * 4 * b; P = lambda r: [r, r + 7, r + 12]
        for p, dur, ab in ((0, 1.0, 0), (1.5, .25, 1), (1.75, .25, 1), (2.0, .75, 0), (2.75, .25, 1), (3.0, .25, 1), (3.5, .5, 0)): mixa(x, guitarra(P(raiz + (3 if p == 3.5 and not vai else 0)), dur * b * 0.97, 0.15 if ab else 0.17, bool(ab)), int((t0 + p * b) * SR))
        for p in (0, 0.75, 1.5, 2.5, 2.75): mixa(x, baixo(raiz - 12 if raiz >= 40 else raiz, b * 0.6, 0.6), int((t0 + p * b) * SR))
        for p in (0, 0.75, 2.5): mixa(x, kick(0.95), int((t0 + p * b) * SR))
        for p in (1, 3): mixa(x, caixa(0.6), int((t0 + p * b) * SR)); mixa(x, palma(0.25), int((t0 + p * b) * SR))
        for k in range(16): mixa(x, chimbal(0.13 if k % 4 == 2 else 0.07), int((t0 + (k + (0.14 if k % 2 else 0)) * s) * SR))
        if c % 4 == 3:
            for k in range(4): mixa(x, tom(150 - 22 * k, 0.6), int((t0 + 3 * b + k * s) * SR))
    lead = [(4, 1, 71), (5, .5, 74), (5.5, .5, 76), (6, 2, 74), (12, .5, 76), (12.5, .5, 79), (13, 1, 76), (14, 2, 74), (20, 1, 71), (21, 1, 74), (22, 2, 76), (28, .5, 79), (28.5, .5, 78), (29, .5, 76), (29.5, .5, 74), (30, 2, 71)]
    for a, d, m in lead: mixa(x, guitarra([m], d * b, 0.09, sujo=9), int(a * b * SR))
    return reverb(x, 0.7, 0.10)[:n]
def treme(m, d, v=0.2):  # guitarra barítono com trêmolo e mola (faroeste)
    t = tt(d); x = ks(mid(m), d, 1.0, 0.999, 0.7)[:len(t)]; return banda(np.tanh(1.5 * x), 90, 3200) * (0.62 + 0.38 * np.sin(2 * np.pi * 5.6 * t)) * v
def m_ponte():  # duelo na Ponte das Bandeiras: faroeste paulistano, Ré menor, 60 bpm
    b = 1.0; n = int(32 * SR); x = np.zeros(n + 5 * SR)
    for c, (r, ch) in enumerate([(38, [50, 53, 57]), (38, [50, 53, 57]), (34, [50, 53, 58]), (33, [49, 52, 57])] * 2):
        t0 = c * 4 * b; mixa(x, pad([m for m in ch] + [r - 12], 4 * b + 1.2, 0.09, 900), int(t0 * SR)); mixa(x, treme(r, 3.8, 0.34), int(t0 * SR))
        mixa(x, tom(62, 0.55), int(t0 * SR)); mixa(x, tom(58, 0.35), int((t0 + 0.32) * SR)); mixa(x, aro(0.10), int((t0 + 2) * SR)); mixa(x, shaker(0.10), int((t0 + 3) * SR))
    for a, d, m in [(1, 1, 69), (2, 2, 65), (5, 1, 69), (6, .5, 72), (6.5, 1.5, 70), (9, 1, 70), (10, 2, 65), (13, 1, 64), (14, 2, 61), (17, 1, 69), (18, 2, 74), (21, 1, 72), (22, 2, 69), (25, .5, 70), (25.5, .5, 69), (26, 2, 65), (29, 1, 64), (30, 2, 57)]: mixa(x, treme(m, d * b + 1.4, 0.24), int(a * b * SR))
    return reverb(x, 2.6, 0.30, 200, 5000)[:n]
def m_suspense():  # corda aguda parada, pulso grave e um relógio
    d = 24.0; t = tt(d); x = np.zeros(len(t) + 3 * SR); y = sum(banda(saw(mid(m) * (1 + 0.0), d), 500, 4200) * (0.6 + 0.4 * np.sin(2 * np.pi * (6 + k * 0.7) * t)) for k, m in enumerate((74, 75, 81))) * 0.035; mixa(x, y * np.minimum(1, t / 2.5), 0)
    mixa(x, sum(np.sin(2 * np.pi * 36.7 * k * t) / k for k in range(1, 6)) * 0.16 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.25 * t)), 0)
    for k in range(int(d / 0.5)): mixa(x, aro(0.10 if k % 2 else 0.16), int(k * 0.5 * SR))
    return reverb(x, 1.6, 0.25)[:len(t)]
# o tema da estrada (o mesmo dos eps. 2 a 6), agora contando a história da Mari
TEMA = [(0, 1, 71), (1, 1, 74), (2, 2, 76), (4, 3, 74), (8, 1, 74), (9, 1, 76), (10, 2, 78), (12, 3, 79), (16, 1.5, 76), (17.5, .5, 74), (18, 2, 71), (20, 3, 72), (24, 1, 71), (25, 1, 69), (26, 2, 67), (28, 4, 67)]
ACT = [(43, [59, 62, 67]), (38, [57, 62, 66]), (40, [59, 64, 67]), (36, [60, 64, 67]), (43, [59, 62, 67]), (38, [57, 62, 66]), (36, [60, 64, 67]), (43, [59, 62, 67])]
def m_piano():  # a Bia: piano e caixinha de música sobre o tema da estrada, 72 bpm
    b = 60 / 72; n = int(32 * b * SR); x = np.zeros(n + 4 * SR)
    for c, (r, ch) in enumerate(ACT):
        t0 = c * 4 * b; mixa(x, pad(ch + [r], 4 * b + 1.2, 0.05, 1500), int(t0 * SR)); arp = [r, ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[0]]
        for k in range(8): mixa(x, piano(arp[k], 2.2, 0.15 if k else 0.22), int((t0 + (k * 0.5 + 0.012 * rng.random()) * b) * SR))
    for a, d, m in TEMA: mixa(x, piano(m, d * b + 1.6, 0.26), int(a * b * SR)); mixa(x, sum(np.sin(2 * np.pi * mid(m + 24) * k * tt(1.4)) * np.exp(-tt(1.4) * (4 + 5 * k)) / k for k in (1, 2.76, 5.4)) * 0.045, int((a * b + 0.01) * SR))
    return reverb(x, 2.0, 0.25)[:n]
def m_mari():  # a despedida: violão sozinho e um violino que mal toca, 58 bpm
    b = 60 / 58; n = int(36.5 * SR); x = np.zeros(n + 5 * SR)
    for c, (r, ch) in enumerate(ACT + ACT[:1]):
        t0 = c * 4 * b; mixa(x, pad(ch + [r - 12], 4 * b + 1.5, 0.055, 1100), int(t0 * SR))
        for k, m in enumerate([r + 12, ch[0], ch[1], ch[2], ch[1], ch[0]]): mixa(x, ks(mid(m), 3.0, 0.20 if k == 0 else 0.13, 0.997, 0.55), int((t0 + k * 0.66 * b + 0.01 * rng.random()) * SR))
    for a, d, m in TEMA:
        if a >= 8: mixa(x, violino(m, d * b * 1.02 + 0.15, 0.15), int(a * b * SR))
        else: mixa(x, ks(mid(m), d * b + 1.5, 0.17, 0.998, 0.7), int(a * b * SR))
    return reverb(x, 2.4, 0.30)[:n]
def m_luto():  # memorial: coro baixinho e o começo do tema no piano, muito espaçado
    b = 1.18; n = int(14 * SR); x = np.zeros(n + 5 * SR); mixa(x, coro([55, 59, 62, 67], 6.4, 0.55), int(0.6 * SR)); mixa(x, coro([52, 59, 64, 67], 6.5, 0.55), int(6.2 * SR)); mixa(x, pad([43, 55, 62], 13, 0.08, 900), 0)
    for a, d, m in TEMA[:4] + [(8, 1, 74), (9, 3, 71)]: mixa(x, piano(m, 4.0, 0.34), int((1.4 + a * b) * SR)); mixa(x, piano(m - 12, 4.0, 0.16), int((1.4 + a * b) * SR))
    return reverb(x, 3.5, 0.40, 150, 5500)[:n]
def m_final():  # o portão: cordas em ostinato, surdos e metais subindo até ser cortado pela batida, Ré menor, 144 bpm
    b = 60 / 144; n = int(20 * SR); x = np.zeros(n + 3 * SR); AC = [(38, [62, 65, 69]), (34, [62, 65, 70]), (41, [60, 65, 69]), (36, [60, 64, 67]), (38, [62, 65, 69]), (34, [62, 65, 70]), (43, [62, 67, 70]), (45, [61, 64, 69]), (45, [61, 64, 69]), (45, [61, 64, 67, 69]), (45, [61, 64, 67, 69]), (45, [61, 64, 67, 69])]
    for c, (r, ch) in enumerate(AC):
        t0 = c * 4 * b; k0 = min(1.0, 0.45 + c * 0.07); mixa(x, pad(ch + [r], 4 * b + 0.8, 0.13 * k0, 2400), int(t0 * SR))
        for k in range(16): d = b / 4 * 0.9; mixa(x, banda(saw(mid(ch[k % 3] + (12 if k % 6 > 2 else 0)), d) * dec(d, 0.07, 0.006), 300, 3800) * 0.10 * k0, int((t0 + k * b / 4) * SR))
        for k in range(8): mixa(x, baixo(r - 12 if r > 40 else r, b / 2 * 0.9, 0.42 * k0), int((t0 + k * b / 2) * SR))
        for k in (0, 1.5, 2, 3.5): mixa(x, surdo(1.0 * k0), int((t0 + k * b) * SR))
        if c >= 2:
            for k in range(16): mixa(x, caixa(0.13 * k0 * (1.6 if k % 4 == 0 else 0.8)), int((t0 + k * b / 4) * SR))
        if c >= 4:
            for m in ch: mixa(x, metal(m, 3.6 * b, 0.10 * k0), int(t0 * SR))
    for a, d, m in [(0, 3, 69), (3, 1, 70), (4, 4, 69), (8, 2, 72), (10, 2, 69), (12, 4, 67), (16, 3, 74), (19, 1, 76), (20, 4, 77), (24, 2, 79), (26, 2, 77), (28, 4, 76), (32, 4, 81), (36, 8, 82)]: mixa(x, violino(m, d * b, 0.20), int(a * b * SR)); mixa(x, violino(m + 12, d * b, 0.09), int(a * b * SR))
    return reverb(x, 1.4, 0.18)[:n]
def m_fim():  # o tubo na sarjeta: drone gelado, vidro, e o começo do tema quebrado
    d = 22.0; t = tt(d); x = np.zeros(len(t) + 5 * SR); mixa(x, sum(np.sin(2 * np.pi * f * t + p) * a for f, p, a in ((36.7, 0, .30), (55, 1, .16), (110.4, 2, .06), (146.8, 3, .03))) * np.minimum(1, t / 2) * np.interp(t, [0, 18, d], [1, 1, .3]), 0); mixa(x, pad([62, 65, 69, 76], d, 0.05, 1800), 0)
    for o, m in ((0.8, 88), (2.6, 86), (4.4, 81), (5.6, 83), (7.2, 81), (10.4, 71), (11.4, 74), (12.4, 76), (14.6, 74), (17.0, 69)): mixa(x, sum(np.sin(2 * np.pi * mid(m) * k * tt(2.2)) * np.exp(-tt(2.2) * (2 + 3 * k)) / k for k in (1, 2.76, 5.4)) * 0.10, int(o * SR)); mixa(x, piano(m - 12, 3.0, 0.07), int(o * SR))
    return reverb(x, 3.5, 0.42, 150, 7000)[:len(t)]
print('sintetizando música...', flush=True)
TRILHAS = {'jair': m_jair, 'tensao': m_tensao, 'acao': m_acao, 'valdo': m_eletro, 'triste': m_triste, 'estrada': m_estrada, 'piano': m_piano, 'esperanca': m_esperanca, 'ponte': m_ponte, 'suspense': m_suspense, 'mari': m_mari, 'luto': m_luto, 'final': m_final, 'fim_mus': m_fim}
SOLTA = {'luto', 'mari', 'piano', 'triste', 'esperanca'}  # trilhas que podem deixar a cauda passar do corte
MB = np.zeros(N); AMOSTRAS = {}
for k, f in TRILHAS.items():
    g = np.zeros(N); trechos = []; ant = None
    for s in TL['shots']:
        if s['mus'] and s['mus'][0] == k and s['mus'][1] > 0:
            g[int(s['t0'] * SR):int(s['t1'] * SR)] = s['mus'][1]
            if ant is None or abs(ant - s['t0']) > 0.05: trechos.append([s['t0'], s['t1']])
            trechos[-1][1] = s['t1']; ant = s['t1']
    if not trechos: print('  (sem uso)', k); continue
    v = f(); AMOSTRAS[k] = v; fm = np.zeros(N); vv = rmsn(v, 0.1)
    for t0, t1 in trechos:
        i0 = int(t0 * SR); i1 = min(N, int(t1 * SR) + (int(1.2 * SR) if k in SOLTA else 0)); fm[i0:i1] = loopa(vv, i1 - i0, 0.02)[:i1 - i0] if len(vv) < i1 - i0 else vv[:i1 - i0]
        if k in SOLTA: a = int(t1 * SR); g[a:i1] = g[a - 10] * np.linspace(1, 0, i1 - a) ** 1.5
    MB += fm * media(g, int((0.06 if k in ('jair', 'final') else 0.25) * SR)); print('  música', k, '%.1f s' % (len(v) / SR), ['%.1f-%.1f' % (a, b2) for a, b2 in trechos], flush=True)
# a música do portão morre no instante da batida
ib = int(SH['batida']['t0'] * SR); MB[ib:int(SH['tubo']['t0'] * SR)] = 0

# ---------- falas ----------
QUEMG = {'TONINHO': 1.12, 'BIA': 0.95, 'DR. KENJI': 1.05, 'NARRADOR': 1.3}
TELEF = {'ja02', 'ja03'}; MEGA = {'v01', 's01'}; SALA = {}
for sid in ('frente', 'zap', 'chamada', 'bia', 'seta', 'bone', 'cambio', 'teamo'): SALA[sid] = (0.35, 0.05)
for sid in ('viaduto', 'carretas', 'cg'): SALA[sid] = (1.6, 0.13)
for sid in ('margem',): SALA[sid] = (1.4, 0.14)
SALA['anil'] = (0.25, 0.04); SECO = {'fim', 'titulo'}; REV = {'n01': (2.6, 0.24)}
VOX = np.zeros(N)
for s in TL['shots']:
    for l in s['lines']:
        a = ler(os.path.join(AQUI, 'vozes_trim', l['id'] + '.wav')); gg = np.abs(a) > 0.02; r = np.sqrt(np.mean(a[gg] ** 2)) if gg.any() else 0.1; a = a * (0.14 / r) * QUEMG.get(l['quem'], 1.0)
        if l['id'] in TELEF: a = np.tanh(1.8 * banda(a, 280, 3600) / 0.14) * 0.13
        elif l['id'] in MEGA: a = reverb(np.tanh(2.6 * banda(a, 380, 3400) / 0.14) * 0.125, 1.1, 0.16, 400, 3500)
        elif l['id'] == 'm09': a = 0.6 * a + 0.4 * np.tanh(2.2 * banda(a, 350, 3200) / 0.14) * 0.12
        elif l['id'] in REV: a = reverb(a, *REV[l['id']])
        elif s['id'] in SALA: a = reverb(a, *SALA[s['id']], 300, 5000)
        elif s['id'] not in SECO: a = reverb(a, 0.9, 0.09, 300, 5000)
        mixa(VOX, fade(a, 0.003, 0.02), int(l['t0'] * SR))

# ---------- efeitos pontuais (com posição no estéreo) ----------
FE = np.zeros(N); FD = np.zeros(N); conta = 0; uso = {}; GL_ = {}; faltam = set(); lado_moto = 1
def poe(x, t, g, pan=0.0, pan1=None):  # pan -1 (esq.) a 1 (dir.); pan1: atravessa
    global conta; p = np.linspace(pan, pan1, len(x)) if pan1 is not None else pan; a = (np.asarray(p) + 1) * np.pi / 4; mixa(FE, x * np.cos(a) * 1.414, int(t * SR), g); mixa(FD, x * np.sin(a) * 1.414, int(t * SR), g); conta += 1
def gl(k): return GL_.setdefault(k, np.zeros(N, np.float32))
CRUZA = {'moto_passa', 'caminhao_passa'}; ESPALHA = {'clique_farol': 0.7, 'maos_vidro': 0.6, 'notif': 0.3, 'freada': 0.5, 'pneus': 0.5, 'buzina_carro': 0.4, 'passo_pesado': 0.15, 'gritos_z': 0.3}
for s in TL['shots']:
    for nome, at, g in s['sfx']:
        nome = ALIAS.get(nome, nome)
        if nome is None or g <= 0 or nome in ('buzina_longa', 'buzina_cont', 'buzina_fim'): continue
        if nome in LACOS: G = gl(nome); fim = s['t1']; G[int(at * SR):int(fim * SR)] = np.maximum(G[int(at * SR):int(fim * SR)], g); continue
        b0 = nome
        if nome in VARIA: k = uso.get(nome, 0); uso[nome] = k + 1; nome = VARIA[nome][k % len(VARIA[nome])]
        if nome not in FX: faltam.add(nome); continue
        if b0 in CRUZA: lado_moto = -lado_moto; poe(FX[nome], at, g, -0.95 * lado_moto, 0.95 * lado_moto)
        else: e = ESPALHA.get(b0, 0.0); poe(FX[nome], at, g, e * (2 * rng.random() - 1))
if faltam: print('  !! sem som:', sorted(faltam))
def em(sid, dt, nome, g, pan=0.0): s = SH[sid]; poe(FX[nome], s['t0'] + dt if dt >= 0 else s['t1'] + dt, g, pan)
for sid, ts in (('caos', (0.2, 1.3, 2.4, 3.9, 5.2)), ('tchibum', (0.3, 1.2, 2.2)), ('chegada', (0.4, 1.9, 3.2)), ('buzina', (2.4, 3.6, 5.0)), ('teamo', (1.0, 3.3, 6.0)), ('margem', (0.8, 5.0))):
    for k, dt in enumerate(ts): em(sid, dt, VARIA['zumbi'][(k + len(sid)) % 4], 0.22 if sid in ('teamo', 'margem') else 0.42, (-0.6, 0.5, -0.2, 0.7, 0.1)[k % 5])
em('titulo', 0.05, 'impacto', 0.5); em('estilete', 0.95, 'impacto', 0.3); em('luto', 0.0, 'tensao_boom', 0.25)

# ---------- a buzina da Saudade: um só acorde, da partida até a mão escorregar do vidro ----------
bz = ler(os.path.join(RAIZ, 'ep02/sfx/buzina_bitrem.mp3')); cor_ = bz[int(0.42 * SR):int(1.90 * SR)]; t_on = SH['buzina']['t0'] + 0.6; t_fim = SH['para']['t0'] + 3.75; dB = t_fim - t_on; tb = tt(dB)
quebra = np.interp(tb, [0, dB - 2.0, dB - 0.9, dB], [1, 1, 0.94, 0.72]); ph = np.cumsum(quebra) / SR  # o ar acabando: o acorde desce
HZ = pico(loopa(cor_, len(tb) + SR, 0.35)[:len(tb)], 0.7); pos = np.clip(ph * SR, 0, len(HZ) - 2); i0 = pos.astype(int); HZ = HZ[i0] * (1 - (pos - i0)) + HZ[i0 + 1] * (pos - i0)
acorde = sum(np.tanh(3 * np.sin(2 * np.pi * f * ph + 0.4 * np.sin(2 * np.pi * 4.1 * tb))) * a for f, a in ((101.5, .5), (152.2, .55), (203.0, .5), (255.8, .35))); acorde = banda(acorde, 90, 2600); BUZ = HZ + 0.38 * acorde
env = np.minimum(1, tb / 0.06) * np.interp(tb, [0, dB - 1.1, dB - 0.35, dB], [1, 1, 0.55, 0]); gate = np.ones_like(tb); [gate.__setitem__(slice(int((dB - o) * SR), int((dB - o + w) * SR)), 0.35) for o, w in ((1.35, 0.10), (0.92, 0.14), (0.55, 0.12))]; BUZ = pico(BUZ, 0.8) * env * media(gate, int(0.02 * SR))
# volume por ponto de vista: na rua alto, dentro da cabine abafada, em casa com a Bia quase nada
lm = LN['m10']; pv = [(SH['buzina']['t0'], .95), (SH['buzina']['t0'] + 6.2, .62), (SH['teamo']['t0'], .32), (lm['t0'] - 0.1, .15), (lm['t0'] + 3.1, .035), (lm['t0'] + 5.0, .13), (lm['t0'] + 6.2, .10), (lm['t1'] + 0.25, .34), (SH['para']['t0'], .42)]
gb = np.zeros(N)
for (a, g), (c, _) in zip(pv, pv[1:] + [(t_fim + 3, 0)]): gb[int(a * SR):int(c * SR)] = g
gb = media(gb, int(0.05 * SR)); HB = np.zeros(N); mixa(HB, BUZ, int(t_on * SR)); eco = reverb(HB[int(t_on * SR) - 100:int((t_fim + 3.5) * SR)], 3.2, 0.5, 90, 2200); HR = np.zeros(N); mixa(HR, eco, int(t_on * SR) - 100)
abaf = np.zeros(N); abaf[int(SH['teamo']['t0'] * SR):int((SH['para']['t0'] + 3.75) * SR)] = 1; abaf = media(abaf, int(0.04 * SR)); HF = banda(HR, None, 900); HB = (HR * (1 - abaf) + HF * abaf * 1.2) * gb
cauda = int((t_fim) * SR); HB[cauda:] = 0; mixa(HB, fade(HR[cauda:cauda + int(2.2 * SR)] * 0.25, 0.03, 1.8), cauda)

# ---------- ambientes ----------
def faixa(sids, g): m = np.zeros(N); [m.__setitem__(slice(int(SH[x]['t0'] * SR), int(SH[x]['t1'] * SR)), g) for x in sids]; return m
ch = GL_.get('garoa'); cab_ = faixa(('bone', 'cambio', 'teamo', 'para', 'anil', 'bia', 'seta'), 1.0) > 0; GL_['garoa_teto'] = np.where(cab_, np.maximum(ch * 0.9, 0.0), 0).astype(np.float32); GL_['garoa'] = np.where(cab_, ch * 0.35, ch).astype(np.float32)
# depois que a buzina morre, só a garoa: ela cresce sozinha no silêncio
a0 = int((SH['para']['t0'] + 3.9) * SR); a1 = int(SH['para']['t1'] * SR); GL_['garoa'][a0:a1] = 0.75; GL_['garoa_teto'][a0:a1] = 0; [GL_[k].__setitem__(slice(a0, a1), 0.10) for k in ('horda_abaf',)]
# na batida, tudo some por 0,6 s
c0 = int(SH['batida']['t0'] * SR); c1 = int(SH['tubo']['t0'] * SR); [v.__setitem__(slice(c0, c1), 0) for v in GL_.values()]; GL_['garoa'][c0 + int(0.9 * SR):c1] = 0.16
AE = np.zeros(N); AD = np.zeros(N)
for nome, g_ in GL_.items():
    if not g_.any(): continue
    v = loopa(LOOP[nome], N, 1.0); gm = media(g_.astype(np.float64), int(0.18 * SR)); desl = int((7.3 if nome.startswith('garoa') else 0.017 if nome in ('moto_so', 'cabine', 'diesel', 'heli', 'suv_dentro') else 3.1) * SR); w = np.roll(v, desl)
    AE += (v * 0.8 + w * 0.2) * gm; AD += (v * 0.2 + w * 0.8) * gm

# ---------- mixagem ----------
e = media(np.abs(VOX), int(0.05 * SR)); duck = media(1.0 - 0.62 * np.clip(e / 0.03, 0, 1), int(0.22 * SR)); d2 = 0.5 + 0.5 * duck
ML = MB + 0.35 * np.roll(MB, int(0.011 * SR)); MR = MB + 0.35 * np.roll(MB, int(0.019 * SR)); ML, MR = ML * 0.74 * duck, MR * 0.74 * duck; AL, AR = AE * 0.55 * d2, AD * 0.55 * d2; FL, FR = FE * 0.62 * (0.2 + 0.8 * duck), FD * 0.62 * (0.2 + 0.8 * duck); HBm = HB * 0.62 * (0.35 + 0.65 * duck); HL, HRt = HBm, np.roll(HBm, int(0.009 * SR))
L = np.tanh((VOX + ML + AL + FL + HL) * 1.15) / 1.15; R = np.tanh((VOX + MR + AR + FR + HRt) * 1.15) / 1.15
fo = np.ones(N); nf = int(1.6 * SR); fe = int(TOTAL * SR); fo[fe - nf:fe] = np.linspace(1, 0, nf) ** 1.4; fo[fe:] = 0; L, R = L * fo, R * fo
pst = os.path.join(OUT, 'stems'); os.makedirs(pst, exist_ok=True)
for nome, x in (('1_vozes', VOX), ('2_musica', (ML + MR) / 2), ('3_ambiente', (AL + AR) / 2), ('4_efeitos', (FL + FR) / 2 + HBm)): wav(os.path.join(pst, nome + '.wav'), x)
bruto = os.path.join(OUT, 'audio_bruto.wav'); wav(bruto, np.stack([L, R], 1).reshape(-1), 2)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', bruto, '-af', 'loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
mj = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', r, re.S).group(0)); af = 'loudnorm=I=-14:TP=-1.0:LRA=13:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true' % (mj['input_i'], mj['input_tp'], mj['input_lra'], mj['input_thresh'], mj['target_offset'])
final = os.path.join(OUT, 'audio.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', bruto, '-af', af, '-ar', str(SR), final], check=True)
print('ok: %s  %.1f s  efeitos: %d  loudness antes: %s LUFS, LRA %s' % (final, TOTAL, conta, mj['input_i'], mj['input_lra']))
for k, v in AMOSTRAS.items(): wav(os.path.join(OUT, 'musica_%s.wav' % k), pico(v[:int(24 * SR)], 0.8))
