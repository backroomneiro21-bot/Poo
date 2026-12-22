# Ep. 8: efeitos novos, sintetizados (os que já existiam nos eps. 2 a 7 vêm do som8.carrega_ep7).
from musica import *
import som8; carrega_ep7(); FX = som8.FX; LOOP = som8.LOOP; VARIA = som8.VARIA; ALIAS = som8.ALIAS
for nome in ('s_pingo', 's_metal_bate', 's_vidrinho', 's_clique', 's_trava', 's_ar', 's_risos', 's_passo_pesado', 's_motor', 's_hum', 'motor_ot', 's_farol'): globals()[nome] = getattr(som8, nome)
def anel(fs, d, taus, v=1.0): t = tt(d); return sum(a * np.sin(2 * np.pi * f * t + rng.random() * 6) * np.exp(-t / tau) for (f, a), tau in zip(fs, taus)) * np.minimum(1, t / .0006) * v
def toc(f, d=.12, tau=.02, r=.5): t = tt(d); return (np.sin(2 * np.pi * f * t) * np.exp(-t / tau) + banda(ruido(d), f * .8, f * 6) * np.exp(-t / (tau * .4)) * r) * np.minimum(1, t / .0004)
VID = [(2310, .6), (4170, .5), (6820, .35), (9350, .2)]
def s_tilinta():  # o tubo de vidro rolando na grade de ferro: clinques que se apertam
    y = z(1.6); o = 0.0; p = .17; g = 1.0
    while p > .035: k = .97 + .08 * rng.random(); mixa(y, anel([(f * k, a) for f, a in VID], .7, (.16, .10, .06, .04)) + junta((toc(1500, .05, .004), 0, .5), d=.7), int(o * SR), g); o += p; p *= .74; g *= .80
    return pico(reverb(y, 1.2, .22, 800, 9000), .7)
def s_sapatao(): return pico(junta((s_passo_pesado(), 0, 1.0), (banda(ruido(.5), 600, 7000) * dec(.5, .09, .008), .015, .5), *[(s_pingo(.8 + rng.random()), .08 + .3 * rng.random(), .18) for _ in range(8)]), .9)
def s_porta_suv(): return pico(junta((s_clique(), 0, .5), (banda(ruido(.25), 300, 2500) * dec(.25, .05), .02, .25), (np.sin(2 * np.pi * (58 + 40 * np.exp(-tt(.5) / .02)) * tt(.5)) * dec(.5, .09), .34, 1.0), (banda(ruido(.3), 150, 2200) * dec(.3, .03), .34, .8), (s_metal_bate(1.3), .35, .15)), .85)
def s_grave(): d = 3.0; t = tt(d); return fade(pico(np.sin(2 * np.pi * np.cumsum(30 + 60 * np.exp(-t / .22)) / SR) * np.exp(-t / .9) + banda(ruido(d), 25, 160) * np.exp(-t / .5) * .4, .95), .004, .5)
def s_frig(d=2.4, v=1.0): return pico(junta((anel([(790, .8), (1385, .5), (2140, .5), (3320, .3), (4810, .15)], d, (.55, .42, .30, .18, .1)), 0, 1), (toc(420, .08, .01), 0, .6)), .7 * v)
def s_tubo_mao(): return pico(junta((s_pano(.25), 0, .5), (toc(210, .15, .025), .02, 1), (anel(VID[:3], .6, (.14, .09, .05)), .05, .30)), .7)
def s_porta_lab(): return pico(junta((s_ar(.7), 0, .5), (banda(ruido(.6), 300, 2600) * np.sin(np.pi * tt(.6) / .6), .1, .4), (toc(120, .3, .05), .72, 1)), .7)
def s_vidro_poe(): return pico(junta((anel([(f * .82, a) for f, a in VID], .9, (.22, .13, .08, .05)), 0, .8), (toc(340, .1, .012), 0, .8), (anel(VID, .5, (.1, .07, .05, .03)), .13, .35)), .7)
def s_bipb(): d = .16; t = tt(d); return np.sin(2 * np.pi * 620 * t) * np.minimum(1, t / .005) * np.minimum(1, (d - t) / .02) * .5
def s_analise():
    y = z(3.4); [mixa(y, np.sin(2 * np.pi * (520 + 26 * k) * tt(.06)) * dec(.06, .02), int(k * .1 * SR), .25 + .010 * k) for k in range(33)]; t = tt(3.4); return pico(y + np.sin(2 * np.pi * np.cumsum(180 + 90 * t) / SR) * .05 * np.minimum(1, t), .5)
def s_bolha():
    y = z(2.2)
    for k in range(18): d = .10 + .08 * rng.random(); t = tt(d); f0 = 260 + 420 * rng.random(); mixa(y, np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2.2 * t / d)) / SR) * np.sin(np.pi * t / d), int(rng.random() * 1.9 * SR), .3 + .5 * rng.random())
    return pico(y, .6)
def s_viavel(): return pico(reverb(junta(*[(caixinha(m, 2.6, 1) + .5 * seno(mid(m), 2.6) * dec(2.6, .7), k * .085, .8) for k, m in enumerate((67, 71, 74, 79, 83, 86, 91))], (banda(ruido(2.2), 5000, 14000) * np.sin(np.pi * tt(2.2) / 2.2) ** 2, .1, .10)), 2.4, .4, 400, 9000), .85)
def s_janela(k=0):  # folha de janela: trinco, madeira correndo, batida no batente, ar entrando
    f = (1.0, .84, 1.16)[k]; d = .42; t = tt(d); cor = banda(ruido(d), 350 * f, 3200 * f) * (.4 + .6 * (np.sin(2 * np.pi * 27 * f * t) > 0)) * np.sin(np.pi * t / d) ** .5
    return pico(junta((toc(900 * f, .07, .008), 0, .5), (cor, .05, .42), (toc(170 * f, .3, .04), .44, 1.0), (toc(420 * f, .1, .012), .445, .5), (banda(ruido(.9), 500, 5000) * np.sin(np.pi * tt(.9) / .9) ** 2, .35, .12)), .85)
def s_passosl(n=7, r=.78): y = z(n * r + .6); [mixa(y, passo() + junta((banda(ruido(.2), 1200, 7000) * dec(.2, .04), 0, .16), d=.2)[:len(passo())], int((k * r + .03 * rng.random()) * SR), .7 + .3 * rng.random()) for k in range(n)]; return pico(y, .5)
def s_bandeira(d=3.6): t = tt(d); g = np.clip(np.sin(2 * np.pi * np.cumsum(5.2 + 2.2 * np.sin(2 * np.pi * .4 * t)) / SR), 0, 1) ** 3; return fade(pico(banda(ruido(d), 250, 3600) * (.12 + g) * (.6 + .4 * np.sin(2 * np.pi * .31 * t)), .55), .3, .8)
def s_porta_cam(): d = .5; t = tt(d); return pico(junta((s_trava(), 0, .5), (banda(np.sign(np.sin(2 * np.pi * np.cumsum(95 + 130 * t) / SR)), 400, 2600) * np.sin(np.pi * t / d), .15, .10), (toc(75, .5, .09), .82, 1.0), (s_metal_bate(.9), .83, .30)), .8)
def s_garrafas():
    y = z(1.8); [mixa(y, toc(520 + 700 * rng.random(), .16, .02, .4), int(rng.random() ** 1.2 * 1.5 * SR), .3 + .6 * rng.random()) for _ in range(20)]; return pico(y, .6)
def s_bau_abre(): return pico(junta((toc(1100, .06, .006), 0, .7), (toc(900, .06, .006), .12, .6), (s_pano(.4), .16, .3), (toc(240, .2, .03), .38, .8)), .7)
BZ = ler(os.path.join(R8, 'ep02/sfx/buzina_bitrem.mp3'))[int(.2 * SR):int(2.3 * SR)]
def vel(x, k): i = np.arange(0, len(x) - 1, k); return np.interp(i, np.arange(len(x)), x)
def s_buzinao(): return pico(reverb(junta((vel(BZ, 1.0), 0, 1), (vel(BZ, .84), .35, .9), (vel(BZ, 1.26), .62, .6), (vel(BZ, .75), 1.5, .8), (vel(BZ, 1.0), 1.75, .8)), 2.6, .30, 90, 4500), .95)
def s_caminhoes(d=5.4): t = tt(d); x = sum(motor_ot(d, f * (1 + .05 * np.sin(2 * np.pi * .3 * t + p))) for f, p in ((24, 0), (29, 1), (21, 2))); return fade(pico(banda(x, 28, 1500) * np.interp(t, [0, 3.0, 4.6, d], [.25, 1, .7, .3]) + banda(ruido(d), 100, 1200) * .10 * np.interp(t, [0, 3, d], [.1, 1, .2]), .9), .4, .8)
NOT = FX['notif']
def s_notifm(): return pico(junta(*[(vel(NOT, .82 + .5 * rng.random()), rng.random() ** 1.4 * 1.7, .25 + .5 * rng.random()) for _ in range(34)]), .85)
def s_caixaR(): return pico(junta((toc(300, .08, .01), 0, .6), (anel([(2640, .8), (3960, .5), (5280, .4), (7920, .2)], 1.4, (.5, .35, .25, .12)), .05, .8), (toc(130, .3, .05), .20, .9), (s_metal_bate(1.8), .22, .3)), .75)
def s_campainha(): return pico(reverb(junta((anel([(659, 1), (1318, .35), (1980, .2), (2650, .1)], 1.6, (.6, .4, .25, .15)), 0, 1), (anel([(523, 1), (1046, .35), (1570, .2), (2100, .1)], 2.0, (.8, .5, .3, .15)), .52, 1)), 1.2, .22), .8)
def s_zporta(): return pico(junta((banda(FX['rosna'], None, 620), 0, 1.0), (banda(FX['porta_bate'], None, 420), .55, .7), (banda(FX['porta_bate'], None, 420), 1.15, .5)), .75)
def s_chinelo_voa(): d = .36; t = tt(d); return fade(pico(banda(ruido(d), 500, 3500) * np.sin(np.pi * t / d) * (.5 + .5 * np.sin(2 * np.pi * 23 * t)), .6), .01, .03)
def s_chinelo(): return pico(junta((toc(260, .22, .022, 1.6), 0, 1.0), (banda(ruido(.12), 900, 9000) * dec(.12, .012), 0, 1.0), (reverb(toc(260, .1, .015), 1.0, .5)[:int(.9 * SR)], 0, .5)), .98)
def s_cadeira2(): d = 1.0; t = tt(d); f = 210 + 60 * np.sin(2 * np.pi * 2.1 * t) + 14 * np.sin(2 * np.pi * 19 * t); return fade(pico(banda(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (.5 + .5 * rng.random(len(t))), 180, 2600) * np.interp(t, [0, .1, .4, .5, .6, d], [0, 1, .8, .1, .9, 0]), .5), .01, .1)
def s_range(d=1.5):  # dobradiça rangendo
    t = tt(d); f = np.interp(t, [0, .3, .7, 1.1, d], [34, 58, 44, 72, 60]); ph = np.cumsum(f) / SR % 1.0; x = np.exp(-ph * 14); return fade(pico(banda(x - x.mean(), 420, 4200) * np.interp(t, [0, .2, .8, d], [0, 1, .7, 0]) + 0, .45), .02, .2)
def s_cura():  # a cura fazendo efeito: ar que sobe e um brilho de vidro
    d = 2.8; t = tt(d); y = banda(ruido(d), 1500, 12000) * np.sin(np.pi * np.minimum(1, t / d)) ** 2 * .10
    for k in range(26): m = (79, 81, 83, 86, 88, 91, 93, 95, 98, 100)[min(9, int(k / 26 * 10))] + 12 * (rng.random() < .2); mixa(y, caixinha(m, 1.2, .16), int((.05 + k * .062 + .02 * rng.random()) * SR), .6 + .4 * rng.random())
    return pico(reverb(y, 2.0, .35, 600, 10000), .7)
def s_mic(): d = .9; t = tt(d); return pico(junta((toc(90, .2, .04), 0, 1.0), (np.sin(2 * np.pi * 1850 * t) * np.exp(-((t - .28) / .16) ** 2), .05, .22), (toc(110, .15, .03), .55, .4)), .6)
def s_esg_liga(): d = 1.4; t = tt(d); return pico(junta((s_metal_bate(1.4), 0, .5), (banda(ruido(d), 500, 9000) * (1 - np.exp(-t / .35)), .12, .7)), .75)
def s_esguicho8(d=5.2):  # canhão de névoa: jato largo, com sub e pulsação
    t = tt(d); return fade(pico(banda(ruido(d), 350, 11000) * (.75 + .25 * np.sin(2 * np.pi * 7.5 * t + 2 * np.sin(2 * np.pi * .9 * t))) + banda(ruido(d), 60, 260) * .5, .8), .25, 1.2)
def s_vivas(d=4.2, n=46):  # a cidade gritando das janelas
    y = z(d + .5)
    for k in range(n):
        dd = 1.0 + 1.8 * rng.random(); m = (50 if rng.random() < .5 else 62) + 9 * rng.random(); t = tt(dd); x = voz(m, dd, 1.0, 'a' if rng.random() < .6 else 'o', ata=.08, vib=.02); i = np.clip(np.arange(len(x)) * (1 + .10 * np.sin(np.pi * np.arange(len(x)) / len(x))), 0, len(x) - 1); mixa(y, np.interp(i, np.arange(len(x)), x), int(rng.random() ** 1.3 * (d - dd) * SR), .4 + .6 * rng.random())
    for k in range(5): mixa(y, vel(FX['assobio'], .85 + .4 * rng.random()), int(rng.random() * (d - 1.3) * SR), .35)
    for k in range(int(26 * d)): mixa(y, palma(.8), int(rng.random() * d * SR), .3 * rng.random())
    return fade(pico(reverb(y, 2.2, .35, 200, 6000), .85), .15, .8)
def s_acorda(): return pico(junta((FX['tosse'], 0, .8), (vel(FX['tosse'], 1.25), .8, .6), (vel(FX['tosse'], .85), 1.7, .5), (banda(LOOP['multidao'][:3 * SR], 200, 3000) * np.interp(tt(3.0), [0, 2, 3], [0, 5, 0]), .2, 1)), .7)
def s_eco_vo():
    v = ler(os.path.join(R8, 'ep05/vozes_trim/z14.wav')); v = fade(v[-int(1.45 * SR):], .02, .05); return pico(reverb(banda(v, 200, 5200), 3.4, .55, 250, 5000), .85)
def s_caixinha_poe(): return pico(junta((toc(480, .1, .012), 0, 1), (s_pano(.2), 0, .3), (toc(700, .06, .008), .09, .4)), .5)
def s_sirene(d=4.6): t = tt(d); f = 720 + 260 * np.sin(2 * np.pi * .42 * t - 1.3); return fade(pico(reverb(banda(np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f) / SR)), 400, 2200), 2.0, .45, 200, 2500)[:len(t)], .55), .5, 1.4)
def s_algema(): return pico(junta(*[(toc(2600 + 120 * k, .05, .005, .8), k * .032, .55 + .05 * k) for k in range(7)], (toc(1500, .1, .012), .27, 1), (anel([(3100, .4), (5200, .3)], .4, (.08, .05)), .27, .5)), .85)
def s_concluida():  # o som que ele esperou oito episódios para ouvir
    return pico(reverb(junta(*[((seno(mid(m), 2.6) + .35 * seno(mid(m) * 2, 2.6) + .12 * seno(mid(m) * 3, 2.6)) * dec(2.6, tau) + caixinha(m + 12, 2.6, .35), o, g) for o, m, tau, g in ((0, 79, .25, .8), (.13, 83, .25, .8), (.26, 86, .3, .85), (.42, 91, .9, 1.0), (.42, 67, 1.0, .5), (.42, 74, .9, .4))]), 2.4, .30, 300, 9000), .85)
def s_moto_para():  # a CG diminuindo, apagando e descendo o pé
    d = 2.4; t = tt(d); f = np.interp(t, [0, 1.0, 1.7, 2.0, d], [66, 38, 30, 14, 5]); x = motor_ot(d, f) * np.interp(t, [0, 1.6, 1.95, 2.05, d], [1, .7, .5, 0, 0]); return pico(junta((x, 0, 1), (s_metal_bate(1.7), 2.15, .25), (toc(200, .15, .02), 2.2, .5)), .8)
def s_cadeado(): return pico(junta((som8.FX['chave'], 0, .5), (toc(1900, .08, .008), .55, .9), (toc(800, .1, .012), .60, .8), *[(toc(2400 + 900 * rng.random(), .07, .01), .75 + .06 * k, .35) for k in range(7)]), .7)
def s_frig_cruz(): return pico(junta((toc(230, .2, .03), 0, .7), (s_frig(3.6), .03, .55), (toc(210, .15, .02), .42, .25), (s_frig(2.8), .43, .15), (s_pano(.4), -0 + .05, .15)), .75)
def s_estrela(k): m = (74, 76, 79, 81, 83)[k]; return pico(reverb((seno(mid(m + 12), 1.4) * dec(1.4, .28) + .3 * seno(mid(m + 24), 1.4) * dec(1.4, .12)) + junta((toc(1800, .03, .003), 0, .25), d=1.4), 1.6 if k < 4 else 3.0, .25, 500, 9000), .6)
def s_digita(): y = z(1.9); [mixa(y, toc(1300 + 500 * rng.random(), .03, .004), int((.05 + k * .118 + .02 * rng.random()) * SR), .6 + .3 * rng.random()) for k in range(14)]; return pico(y, .45)
def s_enviar(): d = .42; t = tt(d); return pico(junta((banda(ruido(d), 700, 8000) * np.sin(np.pi * t / d) ** 2 * (t / d), 0, .5), (np.sin(2 * np.pi * np.cumsum(500 + 1500 * (t / d) ** 2) / SR) * np.sin(np.pi * t / d), 0, .30), (seno(1568, .7) * dec(.7, .18), .36, .5)), .6)
def s_aviao(d=5.0):  # três aviões de hélice passando por cima, soltando a névoa
    t = tt(d); y = np.zeros_like(t)
    for f0, tc, g in ((86, 1.7, 1), (92, 2.1, .7), (80, 2.4, .7)):
        dop = 1 - .11 * np.tanh((t - tc) * 1.7); e = 1 / (1 + ((t - tc) / .75) ** 2); ph = 2 * np.pi * np.cumsum(f0 * dop) / SR; y += (sum(np.sin(k * ph + k) / k ** .8 for k in range(1, 14)) * .3 + banda(ruido(d), 200, 2600) * .35) * e * g
    y += banda(ruido(d), 1500, 9000) * np.interp(t, [0, 1.5, 2.2, 3.6, d], [0, 0, .5, .35, 0]); return fade(pico(y, .9), .15, .8)
def s_queima(): d = 3.0; return fade(pico(ler(os.path.join(R8, 'ep03/sfx/vapor.mp3'))[int(.3 * SR):int(3.3 * SR)] + junta(*[(toc(900 + 1500 * rng.random(), .04, .004), rng.random() * 2.6, .3 * rng.random()) for _ in range(30)], d=d), .6), .1, .8)
def s_mastiga(): y = z(1.7); [mixa(y, banda(ruido(.13), 350, 3200) * np.sin(np.pi * tt(.13) / .13) * (.5 + .5 * rng.random(int(.13 * SR))), int((.05 + k * .34) * SR), .8 - .1 * k) for k in range(5)]; return pico(y, .45)
def s_tombos(): return FX['cai']
P3 = [ler(os.path.join(A8, 'vozes_trim', k + '.wav')) for k in ('bo03', 'bo04')]
FX.update(tilinta=s_tilinta(), tilinta2=s_tilinta(), tilinta3=s_tilinta(), sapatao=s_sapatao(), porta_suv=s_porta_suv(), grave=s_grave(), frig_leve=s_frig(1.6), tubo_mao=s_tubo_mao(), chapeu=pico(s_pano(.45), .6), porta_lab=s_porta_lab(), vidro_poe=s_vidro_poe(), bip_baixo=s_bipb(), analise=s_analise(), bolha=s_bolha(), bolha2=s_bolha(), viavel=s_viavel(), toque=pico(junta((toc(1500, .05, .006), 0, 1), (toc(260, .08, .012), 0, .6)), .7),
          janela_abre=s_janela(0), janela_abre2=s_janela(1), janela_abre3=s_janela(2), pinga=pico(reverb(s_pingo(1.0), 1.2, .3), .6), pinga2=pico(reverb(s_pingo(1.35), 1.2, .3), .6), pinga3=pico(reverb(s_pingo(.8), 1.2, .3), .6), sino_longe=pico(reverb(banda(som8.sino(174.6, 5.5), 100, 1500), 4.0, .6, 100, 1400), .6), passos_lentos=s_passosl(), bandeira=s_bandeira(), porta_cam=s_porta_cam(), garrafas=s_garrafas(), garrafas2=s_garrafas(), bau_abre=s_bau_abre(), buzinao=s_buzinao(), caminhoes=s_caminhoes(),
          gelo_saco=pico(ler(os.path.join(R8, 'ep03/sfx/gelo_saco.mp3'))[:int(1.2 * SR)] * np.interp(tt(1.2), [0, .9, 1.2], [1, 1, 0]), .8), notif_massa=s_notifm(), caixa=s_caixaR(), campainha=s_campainha(), zumbi_porta=s_zporta(), chinelo_voa=s_chinelo_voa(), chinelo_bate=s_chinelo(), cadeira=s_cadeira2(), porta_range=s_range(), porta_range2=s_range(1.2), cura_som=s_cura(), cura_som2=s_cura(), cai_corpo=pico(FX['cai'], .8), mic=s_mic(), esguicho_liga=s_esg_liga(), jato=s_esguicho8(), vivas_longe=s_vivas(), gente_acorda=s_acorda(),
          eco_vo=s_eco_vo(), caixinha_poe=s_caixinha_poe(), sirene=s_sirene(), algema=s_algema(), concluida=s_concluida(), moto_para=s_moto_para(), cadeado=s_cadeado(), frig_cruz=s_frig_cruz(), digita=s_digita(), enviar=s_enviar(), aviao=s_aviao(), presente4=pico(reverb(vel(P3[1], .90), 1.8, .16, 300, 5000), .8), presente5=pico(reverb(vel(P3[0], 1.13), 1.8, .16, 300, 5000), .8), queima=s_queima(), mastiga=s_mastiga(), risos=pico(s_risos(9, 1.8), .5), **{'estrela%d' % (k + 1): s_estrela(k) for k in range(5)})
VARIA.update(tilinta=['tilinta', 'tilinta2', 'tilinta3'], janela_abre=['janela_abre', 'janela_abre2', 'janela_abre3'], pinga=['pinga', 'pinga2', 'pinga3'], bolha=['bolha', 'bolha2'], garrafas=['garrafas', 'garrafas2'], cura_som=['cura_som', 'cura_som2'], porta_range=['porta_range', 'porta_range2'])
# ---------- laços de ambiente ----------
def l_lab(d=10): return s_hum(d) * 1.2 + junta(*[(np.sin(2 * np.pi * 1480 * tt(.07)) * dec(.07, .03), o, .05) for o in (1.3, 4.8, 8.2)], *[(s_bolha() * .16, o, 1) for o in (.5, 3.4, 6.5)], d=d) + banda(ruido(d), 120, 900) * .02
def l_patio(d=14): return LOOP['multidao'][:int(d * SR)] * .8 + banda(LOOP['diesel'][:int(d * SR)], None, 500) * .5 + junta(*[(toc(500 + 900 * rng.random(), .15, .02), rng.random() * (d - .3), .22 * rng.random()) for _ in range(30)], d=d)
def l_predio(d=10): t = tt(d); return (np.sin(2 * np.pi * 60 * t) * .5 + np.sin(2 * np.pi * 120 * t) * .25) * .2 + banda(ruido(d), 100, 500) * .10 + banda(som8.s_tv(d)[:int(d * SR)], 200, 900) * .25
def l_telhado(d=14):  # garoa em telha de barro: chiado macio e gotas nas calhas
    y = banda(LOOP['garoa'][:int(d * SR)], 350, 6500) * 1.0
    for k in range(int(d * 34)): mixa(y, toc(700 + 1500 * rng.random() ** 2, .05, .004 + .006 * rng.random(), .3), int(rng.random() * (d - .1) * SR), .05 + .16 * rng.random() ** 2)
    for k in range(int(d * 2.2)): mixa(y, s_pingo(.7 + .9 * rng.random()), int(rng.random() * (d - .6) * SR), .14 + .16 * rng.random())
    return y
def l_cg(d=12): t = tt(d); return motor_ot(d, 71 + 3 * np.sin(2 * np.pi * .19 * t) + 1.5 * np.sin(2 * np.pi * .63 * t)) * .7 + banda(ruido(d), 150, 1500) * (.30 + .08 * np.sin(2 * np.pi * .27 * t))
def l_serra(d=16): t = tt(d); a = .55 + .3 * np.sin(2 * np.pi * .11 * t) * np.sin(2 * np.pi * .067 * t + 1) + .15 * np.sin(2 * np.pi * .31 * t); return banda(ruido(d), 120, 800) * a + banda(ruido(d), 2200, 7000) * a ** 3 * .28
def l_cigarra(d=12): t = tt(d); return banda(ruido(d), 4300, 6100) * (.5 + .5 * np.sin(2 * np.pi * 52 * t)) * (.6 + .4 * np.sin(2 * np.pi * .16 * t)) + np.sin(2 * np.pi * 4700 * t) * .25 * (.5 + .5 * np.sin(2 * np.pi * 52 * t))
BATU = ler(os.path.join(R8, 'sfx/batucada_multidao.mp3'))
def l_rua(d=20): n = int(d * SR); return LOOP['multidao'][:n] * .9 + rmsn(banda(BATU[:n], 90, 650), .05) + rmsn(LOOP['passaros'][:n], .018) + junta(*[(vel(FX['risos'], .85 + .4 * rng.random()), 1.5 + 5.5 * k + rng.random(), .05) for k in range(3)], d=d)[:n]
def l_trio(d=10): t = tt(d); return motor_ot(d, 27 + 0 * t) * .6 + np.sin(2 * np.pi * 60 * t) * .15 + banda(ruido(d), 60, 400) * .15
for k, v in dict(lab=l_lab(), motos_longe=reverb(banda(LOOP['motos'][:20 * SR], 60, 620), 1.6, .4, 60, 700)[:20 * SR], patio_amb=l_patio(), frio_bau=LOOP['frio'][:10 * SR], predio_amb=l_predio(), trio_ronca=l_trio(), telhado=l_telhado(), cg_estrada=l_cg(), vento_serra=l_serra(), cigarra=l_cigarra(), rua_viva=l_rua(), chapa=banda(ler(os.path.join(R8, 'ep03/sfx/chapa.mp3'))[SR:13 * SR], 300, None)).items(): LOOP[k] = rmsn(loopa(v, int(30 * SR), 1.0), .1)
ALIAS.update(rosnado='rosna')
