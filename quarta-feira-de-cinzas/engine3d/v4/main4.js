// Motor v4 (Ep. 7+): igual ao main.js, mais bonecos 3D com molas, reflexo no asfalto molhado, garoa, brilho (bloom) e saída em 1080p.
// A história (ep02/story.js) exporta init(E) e frame(f, E) -> estado do quadro. index.html?story=/ep02/story.js
import * as THREE from 'three';
import { drawChar2, drawChar3, CAST, lagrimas, rubor, juntaExtras } from '../chars.js';
import * as L3 from '../lib3d.js';
import { GLTFLoader } from '../lib/loaders/GLTFLoader.js';
import { mergeGeometries } from '../lib/utils/BufferGeometryUtils.js';

import { Boneco } from './boneco.js';
import { ELENCO, motoboy, zumbi, romeiro, seguranca } from './elenco.js';
import { segura } from './props.js';
import { GU } from './malha.js';
const Q = new URLSearchParams(location.search); const RES = +(Q.get('res') || 1080), W = Math.round(RES * 16 / 9 / 2) * 2, H = RES, KH = W / 1280; // HUD desenhado em 1280x720 e escalado
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- céu ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 }, stars: { value: 0 }, glow: { value: new THREE.Color() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, low, sunDir, sunCol, glow; uniform float sunSize, stars; varying vec3 vP;
    float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .5)); if(vP.y<0.) c = mix(hor, low, clamp(-vP.y*4.,0.,1.));
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .45*pow(max(s,0.), 12.)*step(.0001,sunSize));
      c += glow * pow(1.-h, 6.) * .6;
      if (stars > 0.) { vec2 q = vec2(atan(vP.z, vP.x)*180., asin(vP.y)*180.); vec2 g = floor(q); float r = h21(g); c += stars * step(.985, r) * smoothstep(.15,.5,h) * (.5+.5*h21(g+3.)); }
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- luzes ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(+(Q.get('shadow') || 2048), +(Q.get('shadow') || 2048)); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);
const pts = []; for (let i = 0; i < 5; i++) { const p = new THREE.PointLight('#ffffff', 0, 20, 1.6); p.castShadow = false; scene.add(p); pts.push(p); }

// ---------- contrato de tinta (normal+profundidade) ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const ndInst = new THREE.ShaderMaterial({ // malhas instanciadas (multidão de carros, fitas etc.)
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*mat3(instanceMatrix)*normal); vec4 mv = modelViewMatrix*instanceMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});

// ---------- cards de personagem ----------
export const UNIT = 2.46 / 900;           // metros por unidade do desenho (cabeça adulta ≈ 1,9 m)
const UX0 = -340, UX1 = 340, UY0 = -980, UY1 = 60; // janela do desenho em unidades (pés na origem)
const UW = UX1 - UX0, UH = UY1 - UY0, CWm = UW * UNIT, CHm = UH * UNIT;
const cardGeo = new THREE.PlaneGeometry(CWm, CHm); cardGeo.translate(0, CHm / 2 - UY1 * UNIT, 0);
const TIERS = [[200, 306], [420, 642], [840, 1284]];
const blobTex = L3.P.tex(L3.P.radial('20,14,30', 0.6));
const drawA = (g, a) => (a.v3 ? drawChar3 : drawChar2)(g, CAST[a.c] || a.c, { ...a.o, after: afterFn(a) }); // a.v3: personagens v3 (Ep. 3+)
const afterFn = (a) => juntaExtras(a.tears ? lagrimas(a.tears) : null, a.blush ? rubor(a.blush) : null, a.o && a.o.after);
class Card {
  constructor() {
    this.c = document.createElement('canvas'); this.g = this.c.getContext('2d'); this.tier = -1;
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, tier, a) {
    if (key === this.key && tier === this.tier) return;
    if (tier !== this.tier) { const [w, h] = TIERS[tier]; this.c.width = w; this.c.height = h; this.tier = tier; this.t.dispose(); this.t.image = this.c; }
    this.key = key; const g = this.g, w = this.c.width, h = this.c.height;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    const k = w / UW; g.setTransform(k, 0, 0, k, -UX0 * k, -UY0 * k);
    if (a.draw) a.draw(g); else drawA(g, a);
    this.t.needsUpdate = true;
  }
}
const SHT = new Map(); let shtFrame = 0; const SHT_MAX = 500; const cards = []; /* SHT: texturas compartilhadas da multidão, com limite: as que não foram usadas no quadro atual saem do cache */ const getCard = (i) => cards[i] || (cards[i] = new Card());
const _v = new THREE.Vector3();
const keyOf = (a) => a.key || ((a.v3 ? '3|' : '') + a.c + JSON.stringify(a.o || {}, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : typeof v === 'function' ? undefined : v)) + (a.tears ? Math.round(a.tears * 20) : '') + (a.blush ? Math.round(a.blush * 20) : ''));
function drawActors(list, tint) {
  shtFrame++; if (SHT.size > SHT_MAX) for (const [k, t] of SHT) { if (t.userData.usado < shtFrame - 1) { t.dispose(); SHT.delete(k); } if (SHT.size <= SHT_MAX * 0.6) break; }
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i), s = a.s || 1, y = a.y || 0;
    // resolução pelo tamanho projetado na tela
    _v.set(a.x, y + 1.0 * s, a.z); const d = Math.max(0.3, _v.distanceTo(camera.position));
    const px = (CHm * s) / (2 * d * Math.tan(rx(camera.fov) / 2)) * H;
    const tier = a.tier ?? (px > 620 ? 2 : px > 260 ? 1 : 0);
    if (a.shared) { // multidão: textura compartilhada por (pose, nível) — desenha uma vez, reusa em centenas de cards
      const k = keyOf(a) + '|' + tier; let t = SHT.get(k);
      if (!t) { const cv = document.createElement('canvas'); const [w, h] = TIERS[tier]; cv.width = w; cv.height = h; const g = cv.getContext('2d'), kk = w / UW; g.setTransform(kk, 0, 0, kk, -UX0 * kk, -UY0 * kk);
        if (a.draw) a.draw(g); else drawA(g, a); t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; SHT.set(k, t); }
      t.userData.usado = shtFrame;
      if (c.mat.map !== t) { c.mat.map = t; c.mesh.userData.nd.uniforms.map.value = t; c.mesh.customDepthMaterial.map = t; } c.key = '';
    } else {
      if (c.mat.map !== c.t) { c.mat.map = c.t; c.mesh.userData.nd.uniforms.map.value = c.t; c.mesh.customDepthMaterial.map = c.t; }
      c.draw(keyOf(a), tier, a);
    }
    c.mesh.visible = true; c.mesh.position.set(a.x, y, a.z);
    c.mesh.scale.set(s * (a.flip ? -1 : 1) * (a.sx || 1), s * (a.sy || 1), s);
    c.mesh.rotation.set(0, Math.atan2(camera.position.x - a.x, camera.position.z - a.z) + (a.yaw || 0), rx(a.roll || 0));
    c.mat.color.set(a.tint || tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1; c.mat.transparent = true;
    c.mesh.castShadow = a.shadow !== false; c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? 0) + 0.02, a.z); const bs = s * (1 - Math.min(0.6, y - (a.ground ?? 0)) * 0.6); c.blob.scale.set(0.9 * bs, 0.5 * bs, 1); }
  });
}

// ---------- FX: partículas instanciadas sempre de frente pra câmera (sem estado: tudo função do tempo) ----------
const ATL = 4; // atlas 4x4
const atlas = (() => { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), S = 256;
  const cell = (i, fn) => { g.save(); g.translate((i % ATL) * S + S / 2, Math.floor(i / ATL) * S + S / 2); fn(g, S); g.restore(); };
  const puff = (g, S, col, ol) => { const r = L3.P.rng(7); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28, d = S * 0.16; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d * 0.8, S * (0.16 + r() * 0.08), 0, 7); g.fillStyle = col; g.fill(); if (ol) { g.lineWidth = 8; g.strokeStyle = ol; g.stroke(); } }
    for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28, d = S * 0.16; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d * 0.8, S * 0.15, 0, 7); g.fillStyle = col; g.fill(); } g.beginPath(); g.arc(0, 0, S * 0.24, 0, 7); g.fill(); };
  cell(0, (g, S) => puff(g, S, '#ffffff', '#1a1620'));                  // poeira cartoon (contornada)
  cell(1, (g, S) => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, S * 0.48); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(-S / 2, -S / 2, S, S); }); // fumaça macia
  cell(2, (g, S) => { g.beginPath(); for (let k = 0; k < 16; k++) { const r = k % 2 ? S * 0.14 : S * 0.46, a = k / 16 * 6.28; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#1a1620'; g.stroke(); }); // estrela de impacto
  cell(3, (g, S) => { g.fillStyle = '#fff'; g.fillRect(-S * 0.22, -S * 0.14, S * 0.44, S * 0.28); });   // confete
  cell(4, (g, S) => { g.beginPath(); g.moveTo(0, -S * 0.4); g.bezierCurveTo(S * 0.3, 0, S * 0.25, S * 0.35, 0, S * 0.36); g.bezierCurveTo(-S * 0.25, S * 0.35, -S * 0.3, 0, 0, -S * 0.4); g.fillStyle = '#9fd8ff'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#1a1620'; g.stroke(); }); // gota de suor
  cell(5, (g, S) => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, S * 0.5); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(-S / 2, -S / 2, S, S); }); // brilho/luz
  cell(6, (g, S) => { const r = L3.P.rng(3); g.fillStyle = '#fff'; g.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28, rr = S * (k % 2 ? 0.18 + r() * 0.1 : 0.3 + r() * 0.16); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.lineWidth = 8; g.strokeStyle = '#1a1620'; g.stroke(); g.fillStyle = '#f5c518'; g.beginPath(); g.arc(S * 0.02, 0, S * 0.12, 0, 7); g.fill(); g.stroke(); }); // ovo estourado
  cell(7, (g, S) => { g.beginPath(); g.ellipse(0, 0, S * 0.18, S * 0.24, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#1a1620'; g.stroke(); }); // ovo inteiro
  cell(8, (g, S) => { g.beginPath(); g.moveTo(0, -S * 0.46); g.quadraticCurveTo(S * 0.3, -S * 0.05, S * 0.16, S * 0.3); g.quadraticCurveTo(0, S * 0.46, -S * 0.16, S * 0.3); g.quadraticCurveTo(-S * 0.3, -S * 0.05, 0, -S * 0.46); const gr = g.createLinearGradient(0, -S * 0.46, 0, S * 0.4); gr.addColorStop(0, '#fff6a0'); gr.addColorStop(0.5, '#ffb030'); gr.addColorStop(1, '#ff4a1a'); g.fillStyle = gr; g.fill(); }); // chama
  cell(9, (g, S) => { g.strokeStyle = '#fff'; g.lineWidth = 14; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-S * 0.4, (k - 1) * S * 0.22); g.lineTo(S * 0.4, (k - 1) * S * 0.22); g.stroke(); } }); // linhas de velocidade
  cell(10, (g, S) => { g.font = `bold ${S * 0.7}px Lilita, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#1a1620'; g.strokeText('♪', 0, 0); g.fillStyle = '#fff'; g.fillText('♪', 0, 0); }); // nota musical
  cell(11, (g, S) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, S * 0.42, S * 0.1, 0, 0, 7); g.fill(); }); // faísca alongada
  cell(12, (g, S) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-S * 0.3, -S * 0.1); g.lineTo(S * 0.35, -S * 0.2); g.lineTo(S * 0.2, S * 0.2); g.lineTo(-S * 0.25, S * 0.15); g.closePath(); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1a1620'; g.stroke(); }); // casca/estilhaço
  cell(13, (g, S) => { g.font = `bold ${S * 0.6}px Lilita, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#1a1620'; g.strokeText('!', 0, 0); g.fillStyle = '#fff'; g.fillText('!', 0, 0); });
  cell(14, (g, S) => { g.font = `bold ${S * 0.6}px Lilita, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#1a1620'; g.strokeText('?', 0, 0); g.fillStyle = '#fff'; g.fillText('?', 0, 0); });
  cell(15, (g, S) => { g.strokeStyle = '#fff'; g.lineWidth = 10; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(0, 0, S * (0.15 + k * 0.12), -0.6, 0.6); g.stroke(); } }); // ondas de som
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
export const FXI = { poeira: 0, fumaca: 1, estrela: 2, confete: 3, suor: 4, brilho: 5, ovoSplat: 6, ovo: 7, chama: 8, vel: 9, nota: 10, faisca: 11, casca: 12, exclam: 13, interrog: 14, som: 15 };
const MAXP = 4000;
const fxGeo = new THREE.InstancedBufferGeometry(); fxGeo.index = new THREE.PlaneGeometry(1, 1).index; fxGeo.setAttribute('position', new THREE.PlaneGeometry(1, 1).attributes.position); fxGeo.setAttribute('uv', new THREE.PlaneGeometry(1, 1).attributes.uv);
const aOff = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4), aCol = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4), aCel = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 2), 2);
aOff.setUsage(THREE.DynamicDrawUsage); aCol.setUsage(THREE.DynamicDrawUsage); aCel.setUsage(THREE.DynamicDrawUsage);
fxGeo.setAttribute('aOff', aOff); fxGeo.setAttribute('aCol', aCol); fxGeo.setAttribute('aCel', aCel);
const fxMat = (blend) => new THREE.ShaderMaterial({ uniforms: { map: { value: atlas } }, transparent: true, depthWrite: false, blending: blend, fog: false,
  vertexShader: `attribute vec4 aOff; attribute vec4 aCol; attribute vec2 aCel; varying vec2 vUv; varying vec4 vC;
    void main(){ float c = cos(aCel.y), s = sin(aCel.y); vec2 p = vec2(position.x*c - position.y*s, position.x*s + position.y*c) * aOff.w;
      vec4 mv = modelViewMatrix*vec4(aOff.xyz,1.); mv.xy += p; gl_Position = projectionMatrix*mv;
      float ci = aCel.x; vUv = (vec2(mod(ci,4.), 3.-floor(ci/4.)) + uv)/4.; vC = aCol; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec4 vC; void main(){ vec4 t = texture2D(map, vUv); float a = t.a*vC.a; if (a < .01) discard; gl_FragColor = linearToOutputTexel(vec4(t.rgb*vC.rgb, a)); }` });
const fxNorm = new THREE.Mesh(fxGeo, fxMat(THREE.NormalBlending)); fxNorm.frustumCulled = false; fxNorm.userData.ndSkip = true; fxNorm.renderOrder = 5; scene.add(fxNorm);
const fxGeo2 = fxGeo.clone(); const bOff = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4), bCol = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4), bCel = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 2), 2);
fxGeo2.setAttribute('aOff', bOff); fxGeo2.setAttribute('aCol', bCol); fxGeo2.setAttribute('aCel', bCel);
const fxAdd = new THREE.Mesh(fxGeo2, fxMat(THREE.AdditiveBlending)); fxAdd.frustumCulled = false; fxAdd.userData.ndSkip = true; fxAdd.renderOrder = 6; scene.add(fxAdd);
const _c = new THREE.Color();
function drawFx(list) { // list de partículas {p:[x,y,z], s, cel, rot, col:'#fff', a, add}
  const buf = [[aOff, aCol, aCel, 0, fxGeo], [bOff, bCol, bCel, 0, fxGeo2]];
  // ordena de trás pra frente (alpha)
  list.sort((p, q) => (camera.position.distanceToSquared(_v.set(...q.p)) - camera.position.distanceToSquared(_v.set(...p.p))));
  for (const p of list) { const b = buf[p.add ? 1 : 0]; const i = b[3]; if (i >= MAXP) continue; b[3]++;
    b[0].setXYZW(i, p.p[0], p.p[1], p.p[2], p.s); _c.set(p.col || '#ffffff'); b[1].setXYZW(i, _c.r, _c.g, _c.b, p.a ?? 1); b[2].setXY(i, p.cel, p.rot || 0); }
  for (const b of buf) { b[4].instanceCount = b[3]; b[0].needsUpdate = b[1].needsUpdate = b[2].needsUpdate = true; }
}

// ---------- alvos de render e pós ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: +(Q.get('msaa') ?? 4), type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 }, flashCol: { value: new THREE.Color(1, 1, 1) }, inkFar: { value: 520 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash, inkFar; uniform vec3 lift, gain, flashCol; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(inkFar*.27, inkFar, d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, flashCol, clamp(flash,0.,1.));
    gl_FragColor = vec4(c,1.); }` }));
const rtB0 = new THREE.WebGLRenderTarget(W >> 2, H >> 2, { type: THREE.HalfFloatType }), rtB1 = rtB0.clone(), rtB2 = new THREE.WebGLRenderTarget(W >> 3, H >> 3, { type: THREE.HalfFloatType }), rtB3 = rtB2.clone(); const FV = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const brU = { src: { value: rtInk.texture }, th: { value: 0.9 }, px: { value: new THREE.Vector2(1 / W, 1 / H) } }; const brScene = fs(new THREE.ShaderMaterial({ uniforms: brU, vertexShader: FV, fragmentShader: `uniform sampler2D src; uniform float th; uniform vec2 px; varying vec2 vUv; void main(){ vec3 a = vec3(0.); for (int i=0;i<4;i++) for (int j=0;j<4;j++){ vec3 c = min(texture2D(src, vUv + (vec2(float(i),float(j))-1.5)*px).rgb, vec3(6.)); float l = max(c.r, max(c.g, c.b)); a += c*smoothstep(th, th+.35, l); } gl_FragColor = vec4(a/16., 1.); }` }));
const blU = { src: { value: null }, d: { value: new THREE.Vector2() } }; const blScene = fs(new THREE.ShaderMaterial({ uniforms: blU, vertexShader: FV, fragmentShader: `uniform sampler2D src; uniform vec2 d; varying vec2 vUv; void main(){ vec3 a = vec3(0.); float w = 0.; for (int i=-7;i<=7;i++){ float k = exp(-float(i*i)/18.); a += texture2D(src, vUv + d*float(i)).rgb*k; w += k; } gl_FragColor = vec4(a/w, 1.); }` }));
const passaBrilho = (B) => { dofU.bK.value = B.k; if (B.k <= 0) return; brU.th.value = B.th; const go = (sc, rt) => { renderer.setRenderTarget(rt); renderer.render(sc, fsCam); }; go(brScene, rtB0); blU.src.value = rtB0.texture; blU.d.value.set(4 / W, 0); go(blScene, rtB1); blU.src.value = rtB1.texture; blU.d.value.set(0, 4 / H); go(blScene, rtB0); blU.src.value = rtB0.texture; blU.d.value.set(16 / W, 0); go(blScene, rtB3); blU.src.value = rtB3.texture; blU.d.value.set(0, 16 / H); go(blScene, rtB2); };
const dofU = { b0: { value: rtB0.texture }, b1: { value: rtB2.texture }, bK: { value: 0 }, src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 }, blurDir: { value: new THREE.Vector2(0, 0) }, grain: { value: 0 }, seed: { value: 0 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, defines: { DOFN: +(Q.get('dofn') || 36) }, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd, b0, b1; uniform vec2 res, blurDir; uniform float focus, cinf, near, grain, seed, bK; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  float h21(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + seed)*43758.5453); }
  void main(){
    float c0 = coc(vUv); vec3 col;
    if (cinf < .5 || c0 < .6) col = texture2D(src, vUv).rgb;
    else { vec3 acc = vec3(0.); float wsum = 0.;
      for (int i=0;i<DOFN;i++){ float fi = float(i); float r = sqrt((fi+.5)/float(DOFN)); float a = fi*2.39996;
        vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
        float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
        acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
      col = acc/max(wsum,1e-3); }
    if (dot(blurDir,blurDir) > .5) { vec3 acc = col; for (int i=1;i<8;i++){ float t = float(i)/7. - .5; acc += texture2D(src, vUv + blurDir*t/res).rgb; } col = acc/8.; }
    if (bK > 0.) col += (texture2D(b0, vUv).rgb*.55 + texture2D(b1, vUv).rgb*.75)*bK; col += (h21(floor(vUv*res/1.5)) - .5) * grain;
    gl_FragColor = linearToOutputTexel(vec4(col, 1.)); }` }));

// ---------- troca de material para o passe normal+profundidade ----------
const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh && !o.isInstancedMesh && !o.isPoints) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.isPoints || o.userData.ndSkip || o.userData.noink || o === sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || (o.isInstancedMesh ? ndInst : ndMat);
    } else { o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; } }
  });
};

// ---------- luz por preset ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.low.value.set(L.skyLow || L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0; skyU.stars.value = L.stars || 0; skyU.glow.value.set(L.glow || '#000');
  inkU.sat.value = L.sat ?? 1.08; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000'); inkU.vig.value = L.vig ?? 0.22;
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)); skyU.sunDir.value.copy(tmpV);
}
function atualizaGU(L) { GU.rim.value.set(L.rim || L.sun); GU.rimK.value = L.rimK ?? 0.18; GU.wet.value = L.molhado || 0; GU.keyV.value.copy(skyU.sunDir.value).transformDirection(camera.matrixWorldInverse); GU.pxk.value = 2 * Math.tan(rx(camera.fov) / 2) / H; GU.fogC.value.copy(scene.fog.color); GU.fogN.value = scene.fog.near; GU.fogF.value = scene.fog.far; }
function placeSun(L, focus) {
  sun.position.copy(focus).addScaledVector(skyU.sunDir.value, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 220; sc.updateProjectionMatrix();
}

// ---------- bonecos 3D ----------
const BON = new Map(); let ultF = -10, ultIni = -1; const MUNDO = { vento: new THREE.Vector3() };
export const FIGURANTES = {}; // nome -> fn(semente), registrado pelo episódio
const defDe = (n) => { const m = /^(moto|zumbi|romeiro|seg)(\d+)$/.exec(n); if (!m) { const q = /^([a-zA-Z]+)(\d+)$/.exec(n); if (q && FIGURANTES[q[1]]) return FIGURANTES[q[1]](+q[2]); } return m ? { moto: motoboy, zumbi, romeiro, seg: seguranca }[m[1]](+m[2]) : ELENCO[n]; };
const bonecoDe = (a) => { const k = (a.id || a.c) + '|' + a.c; let b = BON.get(k); if (!b) { b = new Boneco(defDe(a.c)); scene.add(b.g); b.sombra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true })); b.sombra.rotation.x = -Math.PI / 2; b.sombra.userData.ndSkip = true; b.sombra.renderOrder = 1; b.sombra.visible = false; scene.add(b.sombra); BON.set(k, b); } return b; };
const simula = (S, dt, novo) => { MUNDO.vento.set(...(S.vento || [0, 0, 0])); for (const a of S.bonecos || []) { const b = bonecoDe(a); if (novo || b.ini !== S.ini || b.f !== S.f - 1) { b.zera(); const n = a.aquece ?? 10; for (let i = 0; i < n; i++) b.passo({ ...a, t: a.t - (n - i) / 30 }, 1 / 30, MUNDO); } b.passo(a, dt, MUNDO); b.f = S.f; b.ini = S.ini; } };
const desenhaBonecos = (S) => { for (const b of BON.values()) { b.g.visible = false; b.sombra.visible = false; } for (const a of S.bonecos || []) { const b = bonecoDe(a); b.g.visible = true; segura(b, a.seg); if (b.bolsa) b.bolsa.visible = a.bolsa !== false; b.g.updateMatrixWorld(true); _v.setFromMatrixPosition(b.soq.cab.matrixWorld); const d = Math.max(0.2, _v.distanceTo(camera.position)), px = 0.55 * b.g.scale.x / (2 * d * Math.tan(rx(camera.fov) / 2)) * H; b.pinta(px > 330 ? 1024 : px > 130 ? 640 : px > 50 ? 320 : 160);
    if (a.sombra !== false) { b.sombra.visible = true; const p = b.soq.pelve.position.clone().applyMatrix4(b.g.matrixWorld); b.sombra.position.set(p.x, (a.chao ?? (a.y || 0)) + 0.012, p.z); b.sombra.scale.setScalar((a.sombraK || 1) * 1.05 * b.g.scale.x); b.sombra.material.opacity = a.sombraA ?? 0.85; } } };

// ---------- piso molhado: reflexo planar em meia resolução ----------
const rtRef = new THREE.WebGLRenderTarget(W >> 1, H >> 1, { type: THREE.HalfFloatType, samples: 0 }); const refU = { uRef: { value: rtRef.texture }, uRM: { value: new THREE.Matrix4() }, uRT: { value: 0 }, uRK: { value: 0 }, uGar: { value: 1 } }; const camR = new THREE.PerspectiveCamera(); const molhados = [];
const molhado = (m, o = {}) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, refU, { uPoca: { value: o.poca ?? 0.55 }, uEsc: { value: o.esc ?? 0.35 }, uMin: { value: o.min ?? 0.16 } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vRP; varying vec3 vWP; uniform mat4 uRM;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wpR = modelMatrix * vec4(transformed, 1.); vWP = wpR.xyz; vRP = uRM * wpR;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vRP; varying vec3 vWP; uniform sampler2D uRef; uniform float uRT, uRK, uPoca, uEsc, uMin, uGar;
      float hR(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float nR(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hR(i), hR(i+vec2(1,0)), f.x), mix(hR(i+vec2(0,1)), hR(i+vec2(1,1)), f.x), f.y); }`).replace('#include <opaque_fragment>', `
      if (uRK > 0.) { vec2 w = vWP.xz; float po = smoothstep(uPoca, uPoca+.16, nR(w*uEsc)*.62 + nR(w*uEsc*2.7+7.)*.38); float dV = length(vViewPosition);
        vec2 rip = (.35+.65*uGar)*vec2(nR(w*5.5 + vec2(uRT*1.7, 0.)) - .5, nR(w*5.5 + vec2(3.7, uRT*1.9)) - .5); vec2 cel = floor(w*5.4); float rh = hR(cel + floor(uRT*.8 + hR(cel+7.)*5.)*3.); float pt = fract(uRT*.8 + hR(cel+7.)*5.)*1.8; vec2 ce = (cel + .5 + .4*vec2(rh-.5, fract(rh*7.)-.5))/5.4; float dg = length(w-ce); float an = smoothstep(.014, .0, abs(dg - pt*.075))*max(0.,1.-pt)*step(.62, rh) * smoothstep(11., 3., dV) * uGar; rip += normalize(w-ce+1e-4)*an*1.1;
        vec2 uv = vRP.xy/vRP.w; vec2 ds = rip*mix(.018, .006, po)*min(1., 6./dV + .25); vec3 rf = vec3(0.); float ws = 0.; float rug = mix(.055, .006, po); for (int i=0;i<7;i++){ float k = float(i)-3.; float wg = exp(-k*k*.18); vec2 u2 = clamp(uv + ds + vec2(hR(gl_FragCoord.xy+float(i))*.002, k*rug*.42), .001, .999); rf += min(texture2D(uRef, u2).rgb, vec3(3.))*wg; ws += wg; } rf /= ws;
        float fr = pow(1. - saturate(dot(normalize(vViewPosition), normal)), 2.8); float kR = uRK * mix(uMin*.7 + .34*fr, .26 + .62*fr, po); outgoingLight = outgoingLight*(1. - kR*.72 - po*.12*uRK) + rf*kR; outgoingLight += vec3(.10)*an*uRK; }
      #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'molhado6'; return m; };
const pisoMolhado = (mesh, o) => { mesh.material = molhado(mesh.material.clone(), o); mesh.userData.dyn = true; molhados.push(mesh); return mesh; };
const passaReflexo = (S) => { refU.uRK.value = 0; if (!S.refl || Q.has('noref')) return; const y0 = S.refl.y || 0; const p = camera.position, d = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), u = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion); camR.position.set(p.x, 2 * y0 - p.y, p.z); camR.up.set(u.x, -u.y, u.z); camR.lookAt(p.x + d.x, 2 * y0 - (p.y + d.y), p.z + d.z); camR.projectionMatrix.copy(camera.projectionMatrix); camR.near = camera.near; camR.far = camera.far; camR.updateMatrixWorld(); camR.matrixWorldInverse.copy(camR.matrixWorld).invert();
  refU.uRM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(camR.projectionMatrix).multiply(camR.matrixWorldInverse); const vis = molhados.map((m) => m.visible); molhados.forEach((m) => { m.visible = false; }); const sm = renderer.shadowMap.enabled; renderer.shadowMap.autoUpdate = false; renderer.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -y0 + 0.01)]; const cv0 = chuva.visible, f1 = fxNorm.visible; chuva.visible = false;
  camR.isPerspectiveCamera = true; renderer.setRenderTarget(rtRef); renderer.setClearColor(S.refl.cor ?? 0x000000, 1); renderer.clear(); renderer.render(scene, camR); renderer.clippingPlanes = []; chuva.visible = cv0; fxNorm.visible = f1; molhados.forEach((m, i) => { m.visible = vis[i]; }); renderer.shadowMap.autoUpdate = true; renderer.shadowMap.enabled = sm; refU.uRK.value = S.refl.k ?? 1; refU.uRT.value = S.t || 0; refU.uGar.value = S.chuva ? (S.chuva.gotas ?? 1) : 0; };

// ---------- garoa: riscos instanciados que caem numa caixa em volta da câmera ----------
const NCH = 5200; const chU = { t: { value: 0 }, cam: { value: new THREE.Vector3() }, vel: { value: new THREE.Vector3(1, -9, 0) }, k: { value: 0 }, cor: { value: new THREE.Color('#cfe0ee') }, cx: { value: new THREE.Vector3(18, 11, 18) }, alt: { value: 0.32 } };
const chuva = (() => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const s = new Float32Array(NCH * 4), r = L3.P.rng(99); for (let i = 0; i < NCH * 4; i++) s[i] = r(); g.setAttribute('sd', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = NCH;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: chU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: `attribute vec4 sd; uniform vec3 cam, vel, cx; uniform float t, k, alt; varying float vA; varying float vy; void main(){ vec3 p = sd.xyz*cx + vel*t*(.8+.4*sd.w); p = mod(p - cam, cx) - cx*.5 + cam; vec4 a = viewMatrix*vec4(p,1.); vec4 b = viewMatrix*vec4(p + normalize(vel)*alt*(.6+.8*sd.w),1.); vec4 q = mix(a, b, position.y); vec2 d = normalize((b.xy/-b.z - a.xy/-a.z) + 1e-5); vec2 n = vec2(-d.y, d.x); float z = max(.3,-q.z); q.xy += n*position.x*max(.0022, z*.00085); vy = position.y; vA = step(sd.w, k*1.0) * smoothstep(.35, 1.1, z) * (1.-smoothstep(5.5, 9., z)); gl_Position = projectionMatrix*q; }`, fragmentShader: `uniform vec3 cor; varying float vA, vy; void main(){ if (vA < .01) discard; gl_FragColor = vec4(cor*vA*(.10+.30*sin(vy*3.1416)), 1.); }` })); m.frustumCulled = false; m.userData.ndSkip = true; m.renderOrder = 8; m.visible = false; scene.add(m); return m; })();

// ---------- utilidades para a história ----------
const MATC = new Map();
const toonify = (root) => root.traverse((o) => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true;
  const conv = (m) => { if (!m || m.isMeshToonMaterial) return m; const ck = [m.color && m.color.getHexString(), m.map && m.map.uuid, m.emissive && m.emissive.getHexString(), m.transparent, m.side].join('|'); if (MATC.has(ck)) return MATC.get(ck); const r = conv0(m); MATC.set(ck, r); return r; };
  const conv0 = (m) => { const em = m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.05;
    if (em) return new THREE.MeshBasicMaterial({ color: m.emissive.clone().multiplyScalar(m.emissiveIntensity || 1), map: m.emissiveMap || m.map || null, fog: true });
    return new THREE.MeshToonMaterial({ gradientMap: L3.toon('#fff').gradientMap, color: m.color, map: m.map || null, transparent: m.transparent, alphaTest: m.alphaTest || 0, side: m.side }); };
  o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); });
// junta toda a geometria estática por material (milhares de objetos -> dezenas de chamadas de desenho)
export const mergeStatic = (root) => {
  root.updateMatrixWorld(true); const buckets = new Map(), keep = [];
  root.traverse((o) => { if (!o.isMesh || o.userData.dyn) return; const m = o.material; if (Array.isArray(m)) { keep.push(o); return; }
    const k = [m.type, m.color ? m.color.getHexString() : '', m.map ? m.map.uuid : '', m.transparent, m.side, m.alphaTest, o.userData.noink ? 'n' : '', o.castShadow].join('|');
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!buckets.has(k)) buckets.set(k, { m, cast: o.castShadow, noink: o.userData.noink, gs: [] }); buckets.get(k).gs.push(g); });
  const out = new THREE.Group();
  for (const b of buckets.values()) { const g = mergeGeometries(b.gs, false); if (!g) continue; const mesh = new THREE.Mesh(g, b.m); mesh.castShadow = b.cast; mesh.receiveShadow = true; if (b.noink) mesh.userData.noink = true; out.add(mesh); }
  for (const o of keep) { o.updateMatrixWorld(true); const c = o.clone(); c.matrix.copy(o.matrixWorld); c.matrix.decompose(c.position, c.quaternion, c.scale); out.add(c); }
  return out;
};
const loadGLB = (url, merge = true) => new Promise((ok, err) => new GLTFLoader().load(url, (g) => { toonify(g.scene); ok(merge ? mergeStatic(g.scene) : g.scene); }, undefined, err));
const groups = {}; const set = (name) => (groups[name] || (groups[name] = (() => { const g = new THREE.Group(); g.name = name; g.visible = false; scene.add(g); return g; })()));

export const E = { FIGURANTES, pisoMolhado, molhado, Boneco, defDe, seguraProp: segura, KH, MUNDO, THREE, L3, drawChar2, drawChar3, mergeStatic, scene, camera, renderer, sky, hemi, sun, pts, set, groups, loadGLB, W: 1280, H: 720, UNIT, CAST, FXI };

// ---------- HUD (2D por cima) ----------
const out = document.createElement('canvas'); out.width = W; out.height = H; const og = out.getContext('2d');

// ---------- quadro ----------
let story = null;
const quadro = (f) => { const S = story.frame(f, E); S.f = f; S.ini = S.ini ?? 0; return S; };
window.renderFrame = (f, fmt = 'jpeg') => {
  let S = quadro(f); if (f !== ultF + 1 || S.ini !== ultIni) { if (f !== S.ini) { for (let k = S.ini; k < f; k++) simula(quadro(k), 1 / 30, k === S.ini); S = quadro(f); } simula(S, 1 / 30, f === S.ini); } else simula(S, 1 / 30, false); ultF = f; ultIni = S.ini;
  for (const [k, g] of Object.entries(groups)) g.visible = (Array.isArray(S.set) ? S.set.includes(k) : S.set === k);
  const L = S.light; applyLight(L);
  const C = S.cam; camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.near = C.near || 0.08; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  pts.forEach((p, i) => { const q = (S.lights || [])[i]; p.intensity = q ? q.i : 0; if (q) { p.position.set(...q.p); p.color.set(q.c); p.distance = q.d || 20; } });
  atualizaGU(L); desenhaBonecos(S); drawActors(S.actors || [], L.tint); chuva.visible = !!S.chuva; if (S.chuva) { chU.t.value = S.t || 0; chU.cam.value.copy(camera.position); chU.vel.value.set(...(S.chuva.vel || [1.2, -7.5, 0.6])); chU.k.value = S.chuva.k ?? 1; chU.cor.value.set(S.chuva.cor || '#cfe0ee').multiplyScalar(S.chuva.i ?? 1); chU.alt.value = S.chuva.alt ?? 0.30; }
  drawFx(S.fx || []);
  sky.position.copy(camera.position); renderer.shadowMap.enabled = !Q.has('noshadow'); passaReflexo(S);
  renderer.shadowMap.enabled = !Q.has('noshadow'); renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  if (!Q.has('nond')) { swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false); }
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  inkU.px.value = (S.ink ?? 2.0) * H / 720; inkU.flash.value = S.flash || 0; inkU.flashCol.value.set(S.flashCol || '#ffffff'); inkU.inkFar.value = L.inkFar || 520;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  passaBrilho(S.brilho || L.brilho || { k: 0, th: 1 }); const D = S.dof || { focus: 10, cinf: 0 }; dofU.focus.value = D.focus; dofU.cinf.value = Q.has('nodof') ? 0 : D.cinf * H / 720; dofU.near.value = D.near ?? 1;
  dofU.blurDir.value.set(...(S.blur || [0, 0]).map((v) => v * H / 720)); dofU.grain.value = S.grain ?? 0.012; dofU.seed.value = f % 97;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  og.setTransform(1, 0, 0, 1, 0, 0); og.drawImage(canvas, 0, 0);
  if (S.hud) { og.setTransform(KH, 0, 0, KH, 0, 0); S.hud(og, E); og.setTransform(1, 0, 0, 1, 0, 0); }
  return fmt === 'none' ? true : out.toDataURL(fmt === 'png' ? 'image/png' : 'image/jpeg', 0.94);
};
window.render = (a) => window.renderFrame(a.f ?? 0, a.fmt || 'png');
story = await import(Q.get('story') || '/ep07/story.js');
await document.fonts.load('40px Lilita'); await document.fonts.load('30px Nunito');
await story.init(E);
window.TOTAL = story.TOTAL; window.FPS = story.FPS || 30;
window.ready = true;
