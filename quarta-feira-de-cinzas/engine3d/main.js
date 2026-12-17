// Motor 3D da série (baseado no main_template do kit): mundo three.js toon + tinta + DOF + cards de personagem + FX + HUD.
// A história (ep02/story.js) exporta init(E) e frame(f, E) -> estado do quadro. index.html?story=/ep02/story.js
import * as THREE from 'three';
import { drawChar2, drawChar3, CAST, lagrimas, rubor, juntaExtras } from './chars.js';
import * as L3 from './lib3d.js';
import { GLTFLoader } from './lib/loaders/GLTFLoader.js';
import { mergeGeometries } from './lib/utils/BufferGeometryUtils.js';

const W = 1280, H = 720; const Q = new URLSearchParams(location.search);
const canvas = document.getElementById('c');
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
const pts = []; for (let i = 0; i < 4; i++) { const p = new THREE.PointLight('#ffffff', 0, 20, 1.6); p.castShadow = false; scene.add(p); pts.push(p); }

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
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 }, blurDir: { value: new THREE.Vector2(0, 0) }, grain: { value: 0 }, seed: { value: 0 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, defines: { DOFN: +(Q.get('dofn') || 40) }, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res, blurDir; uniform float focus, cinf, near, grain, seed; varying vec2 vUv;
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
    col += (h21(vUv*res) - .5) * grain;
    gl_FragColor = linearToOutputTexel(vec4(col, 1.)); }` }));

// ---------- troca de material para o passe normal+profundidade ----------
const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh && !o.isInstancedMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o.userData.noink || o === sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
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
function placeSun(L, focus) {
  sun.position.copy(focus).addScaledVector(skyU.sunDir.value, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 220; sc.updateProjectionMatrix();
}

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

export const E = { THREE, L3, drawChar2, drawChar3, mergeStatic, scene, camera, renderer, sky, hemi, sun, pts, set, groups, loadGLB, W, H, UNIT, CAST, FXI };

// ---------- HUD (2D por cima) ----------
const out = document.createElement('canvas'); out.width = W; out.height = H; const og = out.getContext('2d');

// ---------- quadro ----------
let story = null;
window.renderFrame = (f, fmt = 'jpeg') => {
  const S = story.frame(f, E);
  for (const [k, g] of Object.entries(groups)) g.visible = (Array.isArray(S.set) ? S.set.includes(k) : S.set === k);
  const L = S.light; applyLight(L);
  const C = S.cam; camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.near = C.near || 0.08; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  pts.forEach((p, i) => { const q = (S.lights || [])[i]; p.intensity = q ? q.i : 0; if (q) { p.position.set(...q.p); p.color.set(q.c); p.distance = q.d || 20; } });
  drawActors(S.actors || [], L.tint);
  drawFx(S.fx || []);
  sky.position.copy(camera.position);
  renderer.shadowMap.enabled = !Q.has('noshadow'); renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  if (!Q.has('nond')) { swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false); }
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  inkU.px.value = S.ink ?? 2.0; inkU.flash.value = S.flash || 0; inkU.flashCol.value.set(S.flashCol || '#ffffff'); inkU.inkFar.value = L.inkFar || 520;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  const D = S.dof || { focus: 10, cinf: 0 }; dofU.focus.value = D.focus; dofU.cinf.value = Q.has('nodof') ? 0 : D.cinf; dofU.near.value = D.near ?? 1;
  dofU.blurDir.value.set(...(S.blur || [0, 0])); dofU.grain.value = S.grain ?? 0.012; dofU.seed.value = f % 97;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  og.setTransform(1, 0, 0, 1, 0, 0); og.drawImage(canvas, 0, 0);
  if (S.hud) S.hud(og, E);
  return fmt === 'none' ? true : out.toDataURL(fmt === 'png' ? 'image/png' : 'image/jpeg', 0.93);
};
window.render = (a) => window.renderFrame(a.f ?? 0, a.fmt || 'png');
story = await import(Q.get('story') || '/ep02/story.js');
await document.fonts.load('40px Lilita'); await document.fonts.load('30px Nunito');
await story.init(E);
window.TOTAL = story.TOTAL; window.FPS = story.FPS || 30;
window.ready = true;
