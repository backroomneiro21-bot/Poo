// node engine3d/exportar_blender.mjs [pasta_saida] [--so-dados] — leva o Ep. 2 do motor three.js para o Blender:
//  1) roda o episódio inteiro (sem desenhar) e grava, quadro a quadro, câmera, personagens e objetos que se mexem;
//  2) desenha o cartão 2D de cada personagem em PNG;
//  3) exporta cada cenário como .glb (o Blender importa com File > Import > glTF).
// Depois: blender -b -P blender_ep02/montar_blend.py  (monta o .blend com tudo isso)
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module'; import { servir } from './snap.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const SAIDA = path.resolve(process.argv[2] || 'blender_ep02'); for (const d of ['', 'glb', 'cartoes', 'cartoes/variantes']) fs.mkdirSync(path.join(SAIDA, d), { recursive: true });

// servidor que recebe os arquivos do navegador
const rec = http.createServer((q, r) => {
  r.setHeader('Access-Control-Allow-Origin', '*'); if (q.method !== 'POST') { r.end('ok'); return; }
  const nome = decodeURIComponent(new URL(q.url, 'http://x').searchParams.get('nome')); const partes = [];
  q.on('data', (c) => partes.push(c)); q.on('end', () => { const alvo = path.join(SAIDA, nome); fs.writeFileSync(alvo, Buffer.concat(partes)); console.log('gravado', nome, (fs.statSync(alvo).size / 1e6).toFixed(1), 'MB'); r.end('ok'); });
}); await new Promise((ok) => rec.listen(0, ok)); const PR = rec.address().port;

const srv = await servir(); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage(); pg.on('pageerror', (e) => console.log('[erro]', e.message)); pg.on('console', (m) => { const t = m.text(); if (!t.includes('GPU stall') && !t.includes('THREE.GLTFExporter')) console.log('[pg]', t.slice(0, 200)); });
await pg.goto(`http://localhost:${srv.address().port}/engine3d/index.html?story=/ep02/story.js`); await pg.waitForFunction('window.ready === true', null, { timeout: 180000 });

await pg.evaluate(async ([PR, SO_DADOS]) => {
  const envia = async (nome, corpo) => { await fetch(`http://localhost:${PR}/?nome=${encodeURIComponent(nome)}`, { method: 'POST', body: corpo, headers: { 'Content-Type': 'text/plain' } }); };
  const S = await import('/ep02/story.js'); const { E } = await import('/engine3d/main.js'); const { GLTFExporter } = await import('/engine3d/lib/exporters/GLTFExporter.js'); const { mergeGeometries } = await import('/engine3d/lib/utils/BufferGeometryUtils.js');
  const T = E.THREE, REFS = S.REFS(), CENARIOS = Object.keys(REFS);

  // ---- nomes para os objetos que se mexem (portas, carro do ovo, caminhão, capacetes...) ----
  const moveis = {}; CENARIOS.forEach((c) => { moveis[c] = []; const usados = new Set();
    const marca = (o, nome) => { if (!o || !o.isObject3D || usados.has(o)) return; usados.add(o); o.name = 'MOVEL_' + c + '_' + nome; moveis[c].push(o); };
    for (const [k, v] of Object.entries(REFS[c])) { if (Array.isArray(v)) v.forEach((o, i) => o && o.isObject3D && (o.userData.dyn || o.parent === E.groups[c]) && marca(o, k + '_' + i)); else if (v && v.isObject3D) marca(v, k); }
    E.groups[c].children.forEach((o, i) => { if (o.userData.dyn) marca(o, 'objeto_' + i); }); });

  // ---- 1) amostragem do episódio inteiro ----
  const PASSO = 2, quadros = [], luz = {}, elenco = {}, variantes = {};
  const r3 = (v) => Math.round(v * 1000) / 1000;
  for (let f = 0; f < S.TOTAL; f += PASSO) {
    const st = S.frame(f, E); const cen = Array.isArray(st.set) ? st.set[0] : st.set; if (!luz[cen]) luz[cen] = st.light;
    const atores = []; (st.actors || []).forEach((a) => { if (a.shared || a.draw || typeof a.c !== 'string') return; elenco[a.c] = (elenco[a.c] || 0) + 1;
      const o = a.o || {}, vk = [a.c, o.pose || 'stand', o.expr || 'neutral'].join('~') + (a.tears ? '~choro' : '') + (a.blush ? '~rubor' : '');  // variante do cartão: pose + expressão
      if (!variantes[vk]) variantes[vk] = { c: a.c, pose: o.pose || 'stand', expr: o.expr || 'neutral', tears: a.tears ? 1 : 0, blush: a.blush ? 0.45 : 0 };
      atores.push([a.c, r3(a.x), r3(a.y || 0), r3(a.z), r3(a.s || 1), a.flip ? 1 : 0, r3(a.roll || 0), vk]); });
    const multidao = (st.actors || []).filter((a) => a.shared).length;
    const mov = {}; (moveis[cen] || []).forEach((o) => { mov[o.name] = [...o.position.toArray().map(r3), ...o.quaternion.toArray().map(r3), ...o.scale.toArray().map(r3), o.visible ? 1 : 0]; });
    const C = st.cam; quadros.push({ f, cen, cam: [...C.pos.map(r3), ...C.look.map(r3), r3(C.fov), r3(C.roll || 0)], atores, multidao, mov });
  }
  await envia('dados_ep02.json', JSON.stringify({ fps: S.FPS, total: S.TOTAL, passo: PASSO, quadros, luz, elenco, moveis: Object.fromEntries(CENARIOS.map((c) => [c, moveis[c].map((o) => o.name)])), variantes }));

  // ---- 2) cartões dos personagens (PNG transparente, pés na base) ----
  const UNIT = E.UNIT, UX0 = -340, UX1 = 340, UY0 = -980, UY1 = 60, Wc = 840, Hc = 1284;
  for (const c of Object.keys(elenco)) { const cv = document.createElement('canvas'); cv.width = Wc; cv.height = Hc; const g = cv.getContext('2d'); const k = Wc / (UX1 - UX0);
    g.setTransform(k, 0, 0, k, -UX0 * k, -UY0 * k); E.drawChar2(g, E.CAST[c], {}); await envia(`cartoes/${c}.png`, await new Promise((ok) => cv.toBlob(ok, 'image/png'))); }
  // uma versão do cartão para cada pose/expressão usada no episódio (triste, com medo, chorando, sentado...)
  const { lagrimas, rubor, juntaExtras } = await import('/engine3d/chars.js');
  for (const [vk, v] of Object.entries(variantes)) { const cv = document.createElement('canvas'); cv.width = Wc; cv.height = Hc; const g = cv.getContext('2d'); const k = Wc / (UX1 - UX0);
    g.setTransform(k, 0, 0, k, -UX0 * k, -UY0 * k); E.drawChar2(g, E.CAST[v.c] || v.c, { pose: v.pose, expr: v.expr, after: juntaExtras(v.tears ? lagrimas(1) : null, v.blush ? rubor(v.blush) : null) });
    await envia(`cartoes/variantes/${vk}.png`, await new Promise((ok) => cv.toBlob(ok, 'image/png'))); }
  if (SO_DADOS) return;

  // ---- 3) cenários em .glb ----
  const cacheM = new Map();
  const matPadrao = (m) => { if (cacheM.has(m)) return cacheM.get(m); let n;
    if (m.isMeshBasicMaterial) n = m; // vira "unlit" no glTF (letreiros, luzes, telas)
    else n = new T.MeshStandardMaterial({ color: m.color ? m.color.clone() : new T.Color('#888'), map: m.map || null, metalness: 0, roughness: 1, transparent: !!m.transparent, opacity: m.opacity ?? 1, alphaTest: m.alphaTest || 0, side: m.side ?? T.FrontSide, vertexColors: !!m.vertexColors,
      emissive: m.emissive ? m.emissive.clone() : new T.Color('#000'), emissiveMap: m.emissiveMap || null });
    n.name = m.name || ''; cacheM.set(m, n); return n; };
  for (const c of CENARIOS) { const G = E.groups[c]; G.visible = true; const trocas = [];
    G.traverse((o) => { if (o.isInstancedMesh) trocas.push(o); });
    trocas.forEach((im) => { const gs = []; const m4 = new T.Matrix4(); for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4); const g = im.geometry.clone(); g.applyMatrix4(m4); gs.push(g); }
      let geo = null; try { geo = mergeGeometries(gs, false); } catch (e) { geo = null; } // junta as cópias numa malha só
      const grupo = new T.Group(); grupo.name = im.name; grupo.position.copy(im.position); grupo.quaternion.copy(im.quaternion); grupo.scale.copy(im.scale);
      if (geo) grupo.add(new T.Mesh(geo, im.material)); else gs.forEach((g) => grupo.add(new T.Mesh(g, im.material)));
      im.parent.add(grupo); im.parent.remove(im); });
    G.traverse((o) => { if (o.isMesh || o.isLine || o.isPoints) { if (Array.isArray(o.material)) o.material = o.material.map(matPadrao); else if (o.material && !o.material.isShaderMaterial) o.material = matPadrao(o.material); else if (o.material && o.material.isShaderMaterial) o.material = new T.MeshStandardMaterial({ color: '#777777', roughness: 1 }); } });
    const glb = await new GLTFExporter().parseAsync(G, { binary: true, onlyVisible: false, maxTextureSize: 2048 });
    await envia(`glb/${c}.glb`, new Blob([glb])); }
}, [PR, process.argv.includes('--so-dados')]);
await b.close(); srv.close(); rec.close(); console.log('pronto em', SAIDA);
