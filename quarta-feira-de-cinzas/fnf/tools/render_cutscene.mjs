// renderiza a cutscene (web/cutscene.html) quadro a quadro e monta o MP4 com o áudio — node render_cutscene.mjs [quadros...]
import { createRequire } from 'node:module'; import fs from 'fs'; import { execFileSync } from 'child_process'; const { chromium } = createRequire(import.meta.url)('playwright');
const DIR = new URL('../build/cutscene/q/', import.meta.url).pathname; fs.mkdirSync(DIR, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto('http://localhost:8765/fnf/web/cutscene.html'); await p.waitForFunction(() => window.pronto, null, { timeout: 60000 });
const sel = process.argv.slice(2).map(Number); const lista = sel.length ? sel : [...Array(720).keys()];
for (const i of lista) { const u = await p.evaluate((i) => window.quadro(i), i); fs.writeFileSync(`${DIR}${String(i).padStart(4, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
await b.close();
if (!sel.length) { const out = new URL('../build/cutscene/rapidinho-cutscene.mp4', import.meta.url).pathname;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '24', '-i', DIR + '%04d.jpg', '-i', new URL('../build/cutscene/audio.wav', import.meta.url).pathname,
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]); console.log('mp4', out); }
