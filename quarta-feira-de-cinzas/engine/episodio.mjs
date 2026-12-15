// Renderiza um episódio quadro a quadro com o Chromium (Playwright) e monta o MP4 com o áudio.
// uso: node episodio.mjs ep01 [inicio-fim] [--workers 3] [--test f1,f2,...] [--mp4]
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2), EP = args[0];
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const DIR = path.join(RAIZ, EP), OUT = path.join(DIR, 'frames'); fs.mkdirSync(OUT, { recursive: true });
const TL = JSON.parse(fs.readFileSync(path.join(DIR, 'timeline.json'), 'utf8'));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const p = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
  if (!p.startsWith(RAIZ) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise((ok) => srv.listen(0, ok)); const port = srv.address().port;
const url = `http://localhost:${port}/engine/web/episodio.html?tl=/${EP}/timeline.json&base=/${EP}&frames=/teaser/frames`;
const browser = await chromium.launch();
async function page() { const p = await browser.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', (e) => console.error('ERRO página:', e.message));
  await p.goto(url); await p.waitForFunction('window.ready === true', null, { timeout: 120000 }); return p; }
const save = (f, data, dir = OUT) => fs.writeFileSync(path.join(dir, 'f' + String(f).padStart(5, '0') + '.jpg'), Buffer.from(data.split(',')[1], 'base64'));
if (opt('--test')) {
  const p = await page(), dir = path.join(DIR, 'teste'); fs.mkdirSync(dir, { recursive: true });
  for (const s of opt('--test').split(',')) { const f = Math.round(parseFloat(s) * TL.fps); save(f, await p.evaluate((f) => window.frame(f), f), dir); console.log('teste', s, 's'); }
} else if (!args.includes('--mp4-only')) {
  const rng = (args[1] && /^\d+-\d+$/.test(args[1])) ? args[1].split('-').map(Number) : [0, TL.frames - 1];
  const nw = +opt('--workers', 3), todo = []; for (let f = rng[0]; f <= rng[1]; f++) if (!fs.existsSync(path.join(OUT, 'f' + String(f).padStart(5, '0') + '.jpg'))) todo.push(f);
  console.log('quadros a renderizar:', todo.length); let done = 0; const t0 = Date.now();
  await Promise.all(Array.from({ length: nw }, async (_, w) => { const p = await page();
    for (let i = w; i < todo.length; i += nw) { save(todo[i], await p.evaluate((f) => window.frame(f), todo[i])); if (++done % 300 === 0) console.log(done, '/', todo.length, ((Date.now() - t0) / done).toFixed(0), 'ms/quadro'); } }));
}
await browser.close(); srv.close();
if (args.includes('--mp4') || args.includes('--mp4-only')) {
  const mp4 = path.join(DIR, opt('--name', EP + '.mp4'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(TL.fps), '-i', path.join(OUT, 'f%05d.jpg'), '-i', path.join(DIR, 'audio.wav'),
    '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-af', 'alimiter=limit=0.95', '-c:a', 'aac', '-b:a', '192k', '-ac', '2', '-shortest', '-movflags', '+faststart', mp4], { stdio: 'inherit' });
  console.log(mp4);
}
