# 8) ficha da voz: de onde saiu cada palavra e cada vogal (episódio e minuto), quem falou (impressão de voz),
#    quanto de música o demucs tirou e como ficaram as chromatics. Sem quadro do desenho (só números e texto).
#    python3 -I tools/voz_de_episodio/ficha_voz.py four 'Four (BFB 21–30)'   -> conceito/pranchas/four_fontes.png
# lê fontes/<nome>_bfb/ident_resumo.json + indice.json (só local) e chromatic/fontes/<nome>_origem.json + <nome>_vogais_origem.json
import os, sys, json, numpy as np, matplotlib
matplotlib.use('Agg'); import matplotlib.pyplot as plt
nome, titulo = sys.argv[1], sys.argv[2]
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
FB = os.path.join(AQ, 'fontes', f'{nome}_bfb'); CH = os.path.join(AQ, 'chromatic', 'fontes')
I = json.load(open(os.path.join(FB, 'ident_resumo.json'))); X = {o['arq']: o for o in json.load(open(os.path.join(FB, 'indice.json')))}
P = json.load(open(os.path.join(CH, f'{nome}_origem.json'))); V = json.load(open(os.path.join(CH, f'{nome}_vogais_origem.json')))
NOTAS = 'C C# D D# E F F# G G# A A# B'.split(); nota = lambda m: f'{NOTAS[int(round(m)) % 12]}{int(round(m)) // 12 - 1}'
def quando(arq, de):   # tempo no episódio (min:seg) a partir do trecho separado
    o = X[os.path.basename(arq)]; t = o['de'] + de; return o['ep'].replace('bfb', 'BFB '), f'{int(t // 60)}:{t % 60:04.1f}'

eps = sorted({o['ep'] for o in I}, key=lambda e: int(e[3:]))
fig = plt.figure(figsize=(22, 14.2), facecolor='#fff6e0')
gs = fig.add_gridspec(3, 3, height_ratios=[1, 1.2, 0.5], hspace=0.32, wspace=0.22, left=0.04, right=0.98, top=0.89, bottom=0.04)
fig.suptitle(f'Voz do {titulo}: de onde saiu cada palavra da chromatic', fontsize=22, weight='bold')
fig.text(0.5, 0.935, 'YouTube pediu login (anti-robô) → episódios baixados do archive.org · Four achado pela cor azul na tela + impressão de voz · música tirada com demucs · cada palavra conferida pelo whisper',
         ha='center', fontsize=12.5, color='#444')

A = fig.add_subplot(gs[0, 0]); x = np.arange(len(eps))
tot = [sum(o['ep'] == e for o in I) for e in eps]; f4 = [sum(o['ep'] == e and o['sim2'] >= 0.89 and o['sim'] >= 0.80 for o in I) for e in eps]
A.bar(x, tot, color='#c9c3b0', label='frases ouvidas com o Four na tela'); A.bar(x, f4, color='#2f6fc4', label='frases com a voz do Four')
A.set_xticks(x); A.set_xticklabels([e[3:] for e in eps]); A.set_xlabel('episódio do BFB'); A.legend(fontsize=10); A.set_title('1. Onde o Four fala (BFB 21 em diante)', fontsize=14, loc='left')
for i, n in enumerate(f4): A.text(i, n + 3, str(n), ha='center', fontsize=9, color='#2f6fc4', weight='bold')

B = fig.add_subplot(gs[0, 1]); s2 = np.array([o['sim2'] for o in I])
B.hist(s2, bins=np.arange(0.3, 1.0, 0.02), color='#c9c3b0'); B.hist(s2[s2 >= 0.90], bins=np.arange(0.3, 1.0, 0.02), color='#2f6fc4')
B.axvline(0.90, color='k', ls='--'); B.text(0.885, B.get_ylim()[1] * 0.9, 'corte 0,90 → ', ha='right', fontsize=10)
B.set_xlabel('parecença com a voz do Four (impressão de voz, 1 = igual)'); B.set_ylabel('frases'); B.set_title('2. Quem está falando? (outros personagens ficam à esquerda)', fontsize=14, loc='left')

C = fig.add_subplot(gs[0, 2]); md = np.array([o['musica_db'] for o in X.values()])
C.hist(md, bins=np.arange(-45, 6, 2.5), color='#c46a2f'); C.set_xlabel('música que o demucs tirou de baixo da voz, em relação à voz (dB)'); C.set_ylabel('frases')
C.set_title(f'3. Voz separada da música ({len(md)} frases)', fontsize=14, loc='left')
C.text(0.02, 0.95, f'mediana {np.median(md):.0f} dB\n(quanto mais negativo, menos música\ntinha por baixo da fala)', transform=C.transAxes, va='top', fontsize=11)

D = fig.add_subplot(gs[1, :2]); D.axis('off'); D.set_title(f'4. Modo fala: {len(P) - 1} palavras (uma pasta por palavra, 37 notas cada)', fontsize=14, loc='left')
lin = []
for k in sorted(p for p in P if p.startswith('fala')):
    r = P[k]; ep, t = quando(r['arquivo'], r['de']); lin.append([k, f"\"{r['palavra']}\"", ep, t, f"{r['ate'] - r['de']:.2f} s", nota(r['tom']), f"\"{r['whisper_ouviu']}\""])
tb = D.table(cellText=lin, colLabels=['pasta', 'palavra', 'episódio', 'minuto', 'duração', 'tom natural', 'whisper ouviu (sozinha)'], loc='upper center', cellLoc='center', colWidths=[0.09, 0.14, 0.1, 0.1, 0.1, 0.11, 0.2])
tb.auto_set_font_size(False); tb.set_fontsize(11.5); tb.scale(1, 1.45)
for (i, j), c in tb.get_celld().items():
    c.set_edgecolor('#d8cfb4'); c.set_facecolor('#2f6fc4' if i == 0 else ('#fffaf0' if i % 2 else '#f4ecd6'))
    if i == 0: c.get_text().set_color('w'); c.get_text().set_weight('bold')

E = fig.add_subplot(gs[1, 2]); E.axis('off'); E.set_title('5. Modo vogais: cada vogal de uma palavra só', fontsize=14, loc='left')
lin = []
for v in 'aeiou':
    r = V[v]; ep, t = quando(r['arquivo'], r['de']); lin.append([v, f"\"{r['de_onde']}\"", ep, t, r['tom'], f"{r['F1']}/{r['F2']}"])
tb = E.table(cellText=lin, colLabels=['vogal', 'de', 'episódio', 'minuto', 'tom', 'F1/F2 Hz'], loc='upper center', cellLoc='center')
tb.auto_set_font_size(False); tb.set_fontsize(12); tb.scale(1, 1.9)
for (i, j), c in tb.get_celld().items():
    c.set_edgecolor('#d8cfb4'); c.set_facecolor('#c46a2f' if i == 0 else ('#fffaf0' if i % 2 else '#f4ecd6'))
    if i == 0: c.get_text().set_color('w'); c.get_text().set_weight('bold')
E.text(0.0, 0.48, 'A vogal sai de UM trecho contínuo da fala\n(sem colar pedaços) e o miolo é esticado\ndevagar até a nota.\n\nSó vale frase em que o Four está na tela\ne a impressão de voz bate (≥ 0,90).',
       transform=E.transAxes, va='top', fontsize=11.5, color='#333')

F = fig.add_subplot(gs[2, :]); F.axis('off')
f0 = np.array([o['f0'] for o in I if o['sim2'] >= 0.9 and o['f0'] > 0])
F.text(0.0, 1.05, 'Resumo', fontsize=15, weight='bold', va='top')
F.text(0.0, 0.8, f"• Fala do Four: tom mediano {nota(np.median(69 + 12 * np.log2(f0 / 440)))} ({np.median(f0):.0f} Hz), ele fala entre {nota(np.percentile(69 + 12 * np.log2(f0 / 440), 10))} e {nota(np.percentile(69 + 12 * np.log2(f0 / 440), 90))} quase sempre.\n"
       "• Chromatics de C3 a C6 (37 notas): fala com erro mediano de 2,6 cents (p90 8,8); vogais com erro mediano de 0,5 cent, e 179/185 notas reconhecidas como a vogal certa.\n"
       "• Cover 2Hot uma oitava abaixo do Pico, e nota abaixo de G3 sobe mais uma oitava (PISO=55: C#3/D3 viram C#4/D4, sem voz \"grossa\"): fica em A3–D5, onde ele fala e grita; 100% das notas a até 10 cents nos dois modos; parte forte a −3 ms da nota.\n"
       "• Palavras que não passaram: \"yellow\", \"okay\", \"Lollipop\" (silêncio no meio da palavra: no cover virava gaguejo), \"immunity\" (demora 155 ms pra chegar no forte), \"we\"/\"how\"/\"high\" (o corte pegava a vizinha),\n   \"do\" (saía \"doh\"), \"Flower\" (quem falou foi outro personagem: conferido no quadro do vídeo). O \"be\" foi recortado de novo sem o fim do \"ever\" que vinha antes.",
       fontsize=12.5, va='top', linespacing=1.6)
out = os.path.join(AQ, 'conceito', 'pranchas', f'{nome}_fontes.png'); plt.savefig(out, dpi=80, facecolor=fig.get_facecolor()); print('ok', out)
