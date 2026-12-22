# corta as legendas longas em frases, com o tempo de cada frase achado nas pausas reais da voz -> ep08/legendas.mjs
import wave, json, subprocess, re, numpy as np
L = json.loads(subprocess.check_output(['node', '-e', "import('/home/user/Poo/quarta-feira-de-cinzas/ep08/beats.mjs').then(m=>console.log(JSON.stringify(m.LINES.map(l=>[l.id,l.txt,l.t1-l.t0]))))"]))
out = {}
for id, txt, dur in L:
    fr = [x.strip() for x in re.findall(r'[^.!?…]+(?:[.!?…]+|$)', txt) if x.strip()]
    # junta frases curtas até ~46 letras, separa vírgula em frases com mais de 62
    bl = []
    for f in fr:
        if len(f) > 62 and ', ' in f:
            c = [m.end() for m in re.finditer(r', ', f)]; k = min(c, key=lambda q: abs(q - len(f) / 2)); bl += [f[:k].strip(), f[k:].strip()]
        else: bl.append(f)
    if len(bl) < 2 or len(txt) < 44: continue
    w = wave.open(f'ep08/vozes_trim/{id}.wav'); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    if w.getnchannels() == 2: a = a.reshape(-1, 2).mean(1)
    h = int(sr * .02); e = np.array([np.sqrt((a[i:i + h] ** 2).mean()) for i in range(0, len(a) - h, h)]); q = e < 0.016; g = []; i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if j - i >= 4 and i > 4 and j < len(q) - 3: g.append((i * .02, j * .02))
            i = j
        else: i += 1
    N = len(bl); T = len(a) / sr; pesos = np.cumsum([len(b) + 5 for b in bl]); alvo = [T * p / pesos[-1] for p in pesos[:-1]]
    # programação dinâmica: escolhe N-1 pausas em ordem, perto da proporção e compridas
    INF = 1e9; M = len(g); best = {(-1, -1): (0, [])}; cost = [[INF] * M for _ in range(N - 1)]; back = [[-1] * M for _ in range(N - 1)]
    for n in range(N - 1):
        for m in range(M):
            c = abs(g[m][0] * .5 + g[m][1] * .5 - alvo[n]) - 2.2 * min(.6, g[m][1] - g[m][0])
            if n == 0: cost[n][m] = c
            else:
                for p in range(m):
                    if cost[n - 1][p] + c < cost[n][m]: cost[n][m] = cost[n - 1][p] + c; back[n][m] = p
    cues = [0.0]
    if M >= N - 1:
        m = int(np.argmin(cost[N - 2])); seq = []
        for n in range(N - 2, -1, -1): seq.append(m); m = back[n][m]
        cues += [round(g[k][1] - 0.04, 2) for k in reversed(seq)]
    else: cues += [round(x, 2) for x in alvo]
    # junta blocos vizinhos que cabem em duas linhas curtas
    J = [[cues[0], bl[0]]]
    for t0, b in zip(cues[1:], bl[1:]):
        if len(J[-1][1]) + len(b) < 30: J[-1][1] += ' ' + b
        else: J.append([t0, b])
    J = [[t0, re.sub(r'(\?|!) …$', r'\1', b)] for t0, b in J]
    if len(J) > 1: out[id] = J
open('ep08/legendas.mjs', 'w').write('// gerado por legendas.py: [segundo dentro da fala, texto]\nexport const LEGS = ' + json.dumps(out, ensure_ascii=False, indent=0) + ';\n')
for k, v in out.items(): print(k, v)
