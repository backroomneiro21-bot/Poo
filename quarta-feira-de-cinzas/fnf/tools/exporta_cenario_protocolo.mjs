// renderiza web/cenario_protocolo.html (tarde e alerta) para cenario/protocolo_<luz>.png
import { createRequire } from 'node:module'; import fs from 'fs'; const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(); const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message));
for (const luz of ['tarde', 'alerta', 'olhos']) {
  await p.goto(`http://localhost:8765/fnf/web/cenario_protocolo.html?luz=${luz}&camada=${luz}`); await p.waitForFunction(() => window.pronto);
  const u = await p.evaluate(() => window.png()); fs.writeFileSync(new URL(`../cenario/protocolo_${luz}.png`, import.meta.url), Buffer.from(u.split(',')[1], 'base64')); console.log('ok', luz);
}
await b.close();
