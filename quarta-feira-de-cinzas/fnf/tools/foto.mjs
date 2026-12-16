// uso: node foto.mjs <url> <saida.png> [w] [h] [scale]
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const [url, out, w = 1920, h = 1080, s = 1] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +s });
p.on('pageerror', (e) => console.log('ERRO', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('console', m.text()));
await p.goto(url); await p.waitForFunction(() => window.pronto, null, { timeout: 60000 }); await p.waitForTimeout(300);
await p.screenshot({ path: out }); await b.close(); console.log('ok', out);
