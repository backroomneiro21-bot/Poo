// renderiza as camadas de web/cenario_saudade.html (tarde e noite) para cenario/saudade/<camada>_<luz>.png (3300x1500 cada)
import { createRequire } from 'node:module'; import fs from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
const D = new URL('../cenario/saudade/', import.meta.url); fs.mkdirSync(D, { recursive: true });
for (const luz of ['tarde', 'noite']) for (const cam of ['ceu', 'montanhas', 'mata', 'beira', 'beira2', 'caminhao', 'frente', 'tudo'].concat(luz === 'noite' ? ['luzes'] : [])) {
  await p.goto(`http://localhost:8765/fnf/web/cenario_saudade.html?camada=${cam}&luz=${luz}`); await p.waitForFunction(() => window.pronto);
  const u = await p.evaluate(() => window.png()); fs.writeFileSync(new URL(`${cam}_${luz}.png`, D), Buffer.from(u.split(',')[1], 'base64')); console.log('ok', cam, luz);
}
await b.close();
