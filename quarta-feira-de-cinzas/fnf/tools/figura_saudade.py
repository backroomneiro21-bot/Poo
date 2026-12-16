# prancha de conferência da "Saudade": notas (Mari x BF) com bends e buzinas, curvas da serra,
# e o tom medido de algumas notas do BF com bend (a voz nova: estável na nota e entortando só onde foi marcado)
import json, os, sys, numpy as np, soundfile as sf, pyworld as pw
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = os.path.join(AQ, 'build', 'musica_saudade')
J = json.load(open(os.path.join(D, 'notas.json'))); N = J['notas']; SR = 44100
fig = plt.figure(figsize=(20, 11), facecolor='#fff6e0'); g = fig.add_gridspec(2, 4, height_ratios=[1.25, 1])
ax = fig.add_subplot(g[0, :]); ax.set_facecolor('#fffaf0')
cores = {'intro': '#ddd', 'verso': '#cfe8d8', 'prep': '#f4d9b0', 'refrao': '#f7c6c6', 'serra': '#c9dcf2', 'ponte': '#e6d3f2', 'refrao2': '#f7c6c6',
         'buzinaco': '#ffe08a', 'final': '#f7c6c6', 'fim': '#ddd'}
for n_, a, z in J['secoes']:
    ax.axvspan(a * 1.6, z * 1.6, color=cores[n_], alpha=0.6, lw=0); ax.text((a + z) / 2 * 1.6, 82.3, n_, ha='center', fontsize=11, weight='bold')
for a, z, gr in J['curvas']: ax.annotate('', xy=(z / 1000, 47), xytext=(a / 1000, 47), arrowprops=dict(arrowstyle='<->', color='#3060c0'))
ax.text(J['curvas'][0][0] / 1000, 45.3, 'curvas da serra (tela inclina)', color='#3060c0', fontsize=10)
for nt in N:
    x0 = nt['t'] / 1000; w = nt['dur'] / 1000; m = nt['midi'] + (0 if nt['quem'] == 'B' else 12)
    c = '#31b0d1' if nt['quem'] == 'B' else '#1f6f4a'
    ax.plot([x0, x0 + w * 0.92], [m, m], color=c, lw=4, solid_capstyle='butt')
    b = nt.get('bend')
    if b:
        xs = np.linspace(x0, x0 + w * 0.92, 20); k = np.linspace(0, 1, 20)
        dy = {'sobe': -2 * (1 - np.clip(k / 0.3, 0, 1)) ** 2, 'cai': -5 * np.clip((k - 0.6) / 0.4, 0, 1) ** 2,
              'onda': 2 * np.sin(np.pi * np.clip((k - 0.35) / 0.4, 0, 1)) ** 2,
              'desliza': (nt.get('prox', nt['midi']) - nt['midi']) * np.clip((k - 0.75) / 0.25, 0, 1),
              'vem': (nt.get('prox', nt['midi']) - nt['midi']) * (1 - np.clip(k / 0.3, 0, 1)),
              'sobecai': -2 * (1 - np.clip(k / 0.25, 0, 1)) ** 2 - 4 * np.clip((k - 0.6) / 0.4, 0, 1) ** 2}[b]
        ax.plot(xs, m + dy, color='#e8302a', lw=1.6)
    if nt.get('buzina'): ax.plot(x0, m + 1.6, 'v', color='#ff8c00', ms=9, mec='k')
for f in J['falas']: ax.text(f['t'] / 1000, 50.5, '📻 "' + f['texto'] + '"', fontsize=9, color='#1f6f4a', rotation=0)
ax.set_xlim(0, J['compassos'] * 1.6); ax.set_ylim(44, 84); ax.set_xlabel('segundos'); ax.set_ylabel('nota MIDI (Mari +12 pra caber)')
ax.set_title('SAUDADE — Mari (verde) x BF (azul) · 150 BPM, sol menor · vermelho = bend da voz · ▼ laranja = nota de BUZINA', fontsize=15, weight='bold')
v, _ = sf.read(os.path.join(D, 'Voices-Player.wav')); v = v.mean(1)
ex = {}
for nt in N:
    if nt['quem'] == 'B' and nt.get('bend') and nt['bend'] not in ex: ex[nt['bend']] = nt
ex['(sem bend)'] = max((n for n in N if n['quem'] == 'B' and not n.get('bend')), key=lambda n: n['len'])
for i, (b, nt) in enumerate(list(ex.items())[:4] if len(ex) <= 4 else [(k, ex[k]) for k in ('vem', 'cai', 'onda', 'sobecai', 'desliza', '(sem bend)') if k in ex][:4]):
    a2 = fig.add_subplot(g[1, i]); t0 = nt['t'] / 1000 - 0.02; d = nt['dur'] / 1000 + 0.06
    y = v[int(t0 * SR):int((t0 + d) * SR)]; f0, t = pw.harvest(np.ascontiguousarray(y), SR, f0_floor=150, f0_ceil=1000, frame_period=5)
    c = np.where(f0 > 0, 1200 * np.log2(np.maximum(f0, 1) / (440 * 2 ** ((nt['midi'] - 69) / 12))), np.nan)
    a2.plot(t * 1000, c, color='#e8302a' if b != '(sem bend)' else '#31b0d1', lw=2.5); a2.axhline(0, color='k', lw=0.8, ls='--')
    a2.set_ylim(-650, 350); a2.set_title(f'BF nota "{b}" (medido no áudio)', fontsize=12); a2.set_xlabel('ms'); a2.set_ylabel('cents da nota'); a2.grid(alpha=0.3)
plt.tight_layout(); out = os.path.join(AQ, 'conceito', 'pranchas', 'saudade_musica.png'); plt.savefig(out, dpi=70); print(out)
