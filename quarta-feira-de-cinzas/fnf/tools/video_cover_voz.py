# vídeo de um cover 2Hot (sem jogo): espectro em notas (CQT) da voz nova, a palavra/vogal que está sendo cantada
# em cada nota (legenda saída do notas_<tag>.json) e a onda da mistura, com o som do cover.
#   python3 tools/video_cover_voz.py four 'Four (BFB) · 2Hot · MODO FALA'   -> conceito/videos/2hot_cover_four.mp4
import os, sys, json, subprocess
tag, titulo = sys.argv[1], sys.argv[2]
AQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); B = os.path.join(AQ, 'build', f'cover_2hot_{tag}')
J = json.load(open(os.path.join(B, f'notas_{tag}.json'))); voz = tag.replace('_vogais', '')
orig = json.load(open(os.path.join(AQ, 'chromatic', 'fontes', f'{voz}_origem.json'))) if not tag.endswith('_vogais') else {}
NOTAS = 'C C# D D# E F F# G G# A A# B'.split(); nota = lambda m: f'{NOTAS[m % 12]}{m // 12 - 1}'
hms = lambda t: f'{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}'
ass = os.path.join(B, f'legenda_{tag}.ass')
with open(ass, 'w') as f:
    f.write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1280\nPlayResY: 720\n\n[V4+ Styles]\n'
            'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n'
            'Style: P,Inter,46,&H00C46F2F,&H00000000,&H00FFFFFF,&H00000000,1,0,0,0,100,100,0,0,1,3,0,9,30,40,22,1\n'
            'Style: N,Inter,24,&H00404040,&H00000000,&H00FFFFFF,&H00000000,0,0,0,0,100,100,0,0,1,2,0,9,30,42,80,1\n\n'
            '[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n')
    N = sorted(J['notas'], key=lambda n: n['t'])
    for i, n in enumerate(N):
        fim = min(n['t'] + max(n['dur'], 0.12), N[i + 1]['t'] if i + 1 < len(N) else 1e9)
        pal = orig.get(n['sil'], {}).get('palavra', n['sil']) if orig else f"\"{n['sil']}\""
        f.write(f"Dialogue: 0,{hms(n['t'])},{hms(fim)},P,,0,0,0,,{pal}\n")
        f.write(f"Dialogue: 0,{hms(n['t'])},{hms(fim)},N,,0,0,0,,nota {nota(int(n['alvo']))}\n")
out = os.path.join(AQ, 'conceito', 'videos', f'2hot_cover_{tag}.mp4')
fonte = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'
fg = ('color=c=0xfff6e0:s=1280x720:r=30,format=rgba[bg];'
      '[1:a]showcqt=s=1240x470:fps=30:bar_h=250:axis=0:sono_h=220:count=4:basefreq=65.4:endfreq=1046.5:tc=0.25:cscheme=0.2|0.45|0.9|0.2|0.45|0.9[cqt];'
      '[0:a]aformat=channel_layouts=mono,showwaves=s=1240x80:mode=cline:rate=30:colors=0xc46a2f:scale=sqrt:draw=full,format=rgba[wav];'
      '[bg][cqt]overlay=20:150:format=rgb[a];[a][wav]overlay=20:630:format=rgb[b];'
      f"[b]drawtext=fontfile={fonte}:text='{titulo}':fontsize=34:fontcolor=0x222222:x=30:y=28,"
      f"drawtext=fontfile={fonte.replace('Bold', 'Regular')}:text='voz do {voz.capitalize()} em notas (graves à esquerda)  ·  embaixo\\: a música inteira':fontsize=20:fontcolor=0x555555:x=30:y=80,"
      f"drawtext=fontfile={fonte.replace('Bold', 'Regular')}:text='%{{pts\\:hms}}':fontsize=20:fontcolor=0x555555:x=30:y=112,"
      + ''.join(f"drawtext=fontfile={fonte}:text='C{o + 2}':fontsize=18:fontcolor=0xffffff:box=1:boxcolor=0x2f6fc4:boxborderw=4:x={20 + o * 310 + (6 if o == 0 else -36 if o == 4 else -16)}:y=405," for o in range(5))
      + f"subtitles={ass}[v]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(B, f'cover_2hot_{tag}.wav'), '-i', os.path.join(B, 'Voices-Player.wav'),
                '-filter_complex', fg, '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p',
                '-c:a', 'aac', '-b:a', '160k', '-shortest', out], check=True)
print('ok', out)
