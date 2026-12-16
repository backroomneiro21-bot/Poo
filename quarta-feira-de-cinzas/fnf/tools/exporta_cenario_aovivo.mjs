// renderiza web/cenario_aovivo.html (tarde e noite) para cenario/aovivo_<luz>.png
import { createRequire } from 'node:module'; import fs from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
for (const luz of ['tarde', 'noite']) {
  await p.goto(`http://localhost:8765/fnf/web/cenario_aovivo.html?luz=${luz}`); await p.waitForFunction(() => window.pronto);
  const u = await p.evaluate(() => window.png()); fs.writeFileSync(new URL(`../cenario/aovivo_${luz}.png`, import.meta.url), Buffer.from(u.split(',')[1], 'base64')); console.log('ok', luz);
}
await b.close();
// emojis do chat e estrela do Super Chat -> build/extras/aovivo_<nome>.png
{ const b2 = await chromium.launch(); const p2 = await b2.newPage(); p2.on('pageerror', (e) => console.log('ERRO', e.message));
  await p2.goto('http://localhost:8765/fnf/web/aovivo_hud.html'); await p2.waitForFunction(() => window.pronto);
  const em = await p2.evaluate(() => window.emojis()); fs.mkdirSync(new URL('../build/extras/', import.meta.url), { recursive: true });
  for (const [n, u] of Object.entries(em)) fs.writeFileSync(new URL(`../build/extras/aovivo_${n}.png`, import.meta.url), Buffer.from(u.split(',')[1], 'base64'));
  await p2.screenshot({ path: '/tmp/claude-0/s/428821560812/scratchpad/emojis.png', clip: { x: 0, y: 0, width: 1120, height: 160 } }); console.log('emojis ok'); await b2.close(); }
