// v4 · malhas: tubos dinâmicos (membros, dedos, cabelo), grades suaves (cabeça, cabelo, capacetes), caixas arredondadas,
// material toon com luz de contorno + brilho de molhado, e contorno de tinta por casco invertido.
import * as THREE from 'three';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const TAU = Math.PI * 2, rad = (a) => a * Math.PI / 180, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---------- uniforms globais dos personagens (o motor atualiza por quadro) ----------
export const GU = { rim: { value: new THREE.Color('#ffffff') }, rimK: { value: 0.18 }, wet: { value: 0 }, keyV: { value: V(0.3, 0.8, 0.5) }, pxk: { value: 0.001 }, fogC: { value: new THREE.Color() }, fogN: { value: 40 }, fogF: { value: 600 } };

// ---------- materiais ----------
const grad = (() => { const n = 64, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const x = i / (n - 1); const v = 0.46 + 0.30 * ss(0.44, 0.50, x) + 0.24 * ss(0.62, 0.70, x); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = Math.round(v * 255); d[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, n, 1); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
const RIMF = `
  { vec3 Vv = normalize(vViewPosition); float nv = saturate(dot(normal, Vv)); float up = .55 + .45*normal.y;
    outgoingLight += uRim * uRimK * smoothstep(.52,.80,1.-nv) * up * (diffuseColor.rgb*.6+.4);
    vec3 Hh = normalize(uKeyV + Vv); float sp = pow(saturate(dot(normal, Hh)), 46.); outgoingLight += uRim * uWet * (smoothstep(.35,.55,sp)*.55 + smoothstep(.78,.94,1.-nv)*.22); }
  #include <opaque_fragment>`;
const casar = (m, extra) => { m.onBeforeCompile = (s) => { s.uniforms.uRim = GU.rim; s.uniforms.uRimK = GU.rimK; s.uniforms.uWet = GU.wet; s.uniforms.uKeyV = GU.keyV;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim, uKeyV; uniform float uRimK, uWet;').replace('#include <opaque_fragment>', RIMF); if (extra) extra(s); };
  m.customProgramCacheKey = () => 'v4' + (extra ? extra.nome || 'x' : ''); return m; };
const MC = new Map();
export const tinta = (cor, o = {}) => { const simples = !Object.keys(o).length; if (simples && MC.has(cor)) return MC.get(cor); const m = casar(new THREE.MeshToonMaterial({ gradientMap: grad, color: cor, ...o })); if (simples) MC.set(cor, m); return m; };
// cabeça: o rosto é uma textura projetada pelo ângulo a partir da frente (+z), sem distorcer nas laterais
export const TMAX = 66; // graus cobertos pela textura do rosto, do centro à borda
export const tintaRosto = (map, pele) => { const ex = (s) => { s.uniforms.uPele = { value: new THREE.Color(pele) }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj; uniform vec3 uPele;').replace('#include <map_fragment>', `
      { vec3 dd = normalize(vObj); float th = acos(clamp(dd.z,-1.,1.)); float rr = th/${rad(TMAX).toFixed(5)}; vec2 fu = vec2(.5) + .5*rr*dd.xy/max(length(dd.xy),1e-4);
        vec4 ft = rr < .985 ? texture2D(map, fu) : vec4(0.); diffuseColor.rgb = mix(uPele, ft.rgb/max(ft.a,1e-3), ft.a); }`); }; ex.nome = 'rosto';
  return casar(new THREE.MeshToonMaterial({ gradientMap: grad, color: '#ffffff', map }), ex); };
const NDF = `varying float vD; void main(){ gl_FragColor = vec4(0.,0.,0.,vD); }`;
export const ndLiso = new THREE.ShaderMaterial({ vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`, fragmentShader: NDF, side: THREE.DoubleSide });
const HV = `uniform float esp, pxk; varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vec3 n = normalize(normalMatrix*normal); float d = max(.05,-mv.z); float e = clamp(esp, pxk*d*1.15, pxk*d*7.5); mv.xyz += n*e; mv.z -= e*.35; vD = -mv.z; gl_Position = projectionMatrix*mv; }`;
const HC = new Map();
export const casco = (cor = '#21150f', esp = 0.011) => { const k = cor + esp; if (HC.has(k)) return HC.get(k);
  const u = { esp: { value: esp }, pxk: GU.pxk, cor: { value: new THREE.Color(cor) }, fogC: GU.fogC, fogN: GU.fogN, fogF: GU.fogF };
  const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, fog: false, vertexShader: HV, fragmentShader: `uniform vec3 cor, fogC; uniform float fogN, fogF; varying float vD; void main(){ gl_FragColor = vec4(mix(cor, fogC, smoothstep(fogN, fogF, vD)), 1.); }` });
  const nd = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, vertexShader: HV, fragmentShader: NDF }); HC.set(k, { m, nd }); return HC.get(k); };
// peça = malha + contorno
export const peca = (pai, geo, mat, { esp = 0.011, cor = '#21150f', x = 0, y = 0, z = 0, din = false, sombra = true } = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sombra; m.receiveShadow = true; m.userData.nd = ndLiso; m.userData.dyn = true;
  if (din) m.frustumCulled = false;
  if (esp > 0) { const h = casco(cor, esp), c = new THREE.Mesh(geo, h.m); c.userData.nd = h.nd; c.userData.dyn = true; c.castShadow = c.receiveShadow = false; c.frustumCulled = !din; m.add(c); m.userData.casco = c; }
  pai.add(m); return m; };

// ---------- normais suaves (solda vértices na mesma posição) ----------
export const suave = (g) => { g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, M = new Map(); const ks = [];
  for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 2e4) + ',' + Math.round(p.getY(i) * 2e4) + ',' + Math.round(p.getZ(i) * 2e4); ks.push(k); let a = M.get(k); if (!a) M.set(k, a = [0, 0, 0]); a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); }
  for (let i = 0; i < p.count; i++) { const a = M.get(ks[i]), l = Math.hypot(...a) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } return g; };
// grade paramétrica fn(u,v)->[x,y,z]; inv inverte a face
export const grade = (nu, nv, fn, inv = false) => { const pos = [], uv = [], ix = []; for (let i = 0; i <= nv; i++) for (let j = 0; j <= nu; j++) { pos.push(...fn(j / nu, i / nv)); uv.push(j / nu, i / nv); }
  for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const a = i * (nu + 1) + j, b = a + 1, c = a + nu + 1, d = c + 1; if (inv) ix.push(a, c, b, b, c, d); else ix.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return suave(g); };
// direção na cabeça: phi em volta (0 = frente, + = esquerda do personagem), th a partir do topo
export const dir = (phi, th) => [Math.sin(th) * Math.sin(phi), Math.cos(th), Math.sin(th) * Math.cos(phi)];
// calota: cabelo, capacete, boné, véu. borda(phi)->ângulo (graus) do topo até a borda; fio(phi,s)->relevo
export const calota = (R, E3, { th = 0.02, borda, fio = null, nu = 56, nv = 16, fim = 0.0, incl = 0, vira = 0.1 }) => { const c = Math.cos(rad(incl)), s0 = Math.sin(rad(incl));
  return grade(nu, nv, (u, v) => { const phi = (u - 0.5) * TAU, T = rad(borda(phi)), s = v < 0.82 ? v / 0.82 : 1; const t = T * (v < 0.82 ? v / 0.82 : 1);
    let r = R + th + (fio ? fio(phi, s) : 0); if (v >= 0.82) { const k = (v - 0.82) / 0.18; r = lerp(r, R + fim, ss(0, 1, k)); }
    const tt = t + (v >= 0.82 ? rad(vira * 10) * Math.sin((v - 0.82) / 0.18 * Math.PI) * 0.6 : 0); const d = dir(phi, tt); const y = d[1] * c - d[2] * s0, z = d[1] * s0 + d[2] * c; return [d[0] * r * E3[0], y * r * E3[1], z * r * E3[2]]; }, true); };
export const caixaR = (w, h, d, r = 0.02, n = 4) => { const g = new THREE.BoxGeometry(w, h, d, n * 2, n * 2, n * 2), p = g.attributes.position, nn = g.attributes.normal; const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r; const v = V(), q = V();
  // concentra os cortes nas bordas para o canto ficar redondo
  const map = (c, H, hi) => { const s = Math.sign(c), a = Math.abs(c) / H; return s * (a < 0.5 ? a / 0.5 * hi : hi + (a - 0.5) / 0.5 * (H - hi)); };
  for (let i = 0; i < p.count; i++) { v.set(map(p.getX(i), w / 2, hx), map(p.getY(i), h / 2, hy), map(p.getZ(i), d / 2, hz)); q.set(cl(v.x, -hx, hx), cl(v.y, -hy, hy), cl(v.z, -hz, hz)); const f = v.clone().sub(q); if (f.lengthSq() < 1e-10) { f.set(nn.getX(i), nn.getY(i), nn.getZ(i)); q.copy(v).sub(f.clone().multiplyScalar(0)); p.setXYZ(i, v.x, v.y, v.z); nn.setXYZ(i, f.x, f.y, f.z); continue; } f.normalize(); q.addScaledVector(f, r); p.setXYZ(i, q.x, q.y, q.z); nn.setXYZ(i, f.x, f.y, f.z); } return g; };
export const esfera = (r, a = 20, b = 14, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, a, b); g.scale(sx, sy, sz); return suave(g); };
export const cil = (r0, r1, h, n = 20, ch = 0.12) => grade(n, 6, (u, v) => { const a = u * TAU, K = [[0, 0], [1 - ch, 0], [1, ch], [1, 0.5], [1, 1 - ch], [1 - ch, 1], [0, 1]][Math.round(v * 6)]; const r = lerp(r1, r0, K[1]) * K[0]; return [Math.sin(a) * r, (K[1] - 0.5) * h, Math.cos(a) * r]; });
export const torno = (pts, n = 24) => grade(n, pts.length - 1, (u, v) => { const [r, y] = pts[Math.round(v * (pts.length - 1))]; const a = u * TAU; return [Math.sin(a) * r, y, Math.cos(a) * r]; });

// ---------- tubos dinâmicos: vários tubos numa geometria só ----------
const _t = V(), _n = V(), _b = V(), _q = V(), _r = V();
export class Tubos {
  constructor(defs) { this.defs = defs; let nv = 0, ni = 0; this.of = defs.map((d) => { const o = nv; nv += (d.ns + 1) * (d.nr + 1); ni += d.ns * d.nr * 6; return o; });
    const g = this.geo = new THREE.BufferGeometry(); this.p = new Float32Array(nv * 3); this.n = new Float32Array(nv * 3); this.uv = new Float32Array(nv * 2); const ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let k = 0;
    defs.forEach((d, m) => { const o = this.of[m]; for (let i = 0; i <= d.ns; i++) for (let j = 0; j <= d.nr; j++) { const v = o + i * (d.nr + 1) + j; this.uv[v * 2] = j / d.nr; this.uv[v * 2 + 1] = i / d.ns; if (i < d.ns && j < d.nr) { const c = v + d.nr + 1; ix[k++] = v; ix[k++] = v + 1; ix[k++] = c; ix[k++] = v + 1; ix[k++] = c + 1; ix[k++] = c; } } });
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(this.n, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(this.uv, 2)); g.setIndex(new THREE.BufferAttribute(ix, 1)); }
  // pts: ns+1 pontos; r: ns+1 raios; up: direção de referência (vira o eixo N); ach: achatamento em B
  por(m, pts, r, up, ach = 1) { const { nr, ns } = this.defs[m], o = this.of[m]; _n.copy(up);
    for (let i = 0; i <= ns; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(ns, i + 1)]; _t.subVectors(b, a); const L = _t.length() || 1e-6; _t.multiplyScalar(1 / L); _n.addScaledVector(_t, -_n.dot(_t)); if (_n.lengthSq() < 1e-8) { _n.set(_t.y, -_t.x, 0.01); _n.addScaledVector(_t, -_n.dot(_t)); } _n.normalize(); _b.crossVectors(_t, _n);
      const dr = (r[Math.min(ns, i + 1)] - r[Math.max(0, i - 1)]) / L; const c0 = 1 / Math.hypot(1, dr), s0 = dr * c0; const p = pts[i], R = r[i];
      for (let j = 0; j <= nr; j++) { const an = j / nr * TAU, c = Math.cos(an), s = Math.sin(an); const k = (o + i * (nr + 1) + j) * 3; this.p[k] = p.x + (_n.x * c + _b.x * s * ach) * R; this.p[k + 1] = p.y + (_n.y * c + _b.y * s * ach) * R; this.p[k + 2] = p.z + (_n.z * c + _b.z * s * ach) * R;
        const nx = (_n.x * c + _b.x * s / ach) * c0 - _t.x * s0, ny = (_n.y * c + _b.y * s / ach) * c0 - _t.y * s0, nz = (_n.z * c + _b.z * s / ach) * c0 - _t.z * s0, l = Math.hypot(nx, ny, nz) || 1; this.n[k] = nx / l; this.n[k + 1] = ny / l; this.n[k + 2] = nz / l; } } }
  ok() { this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true; }
}
// tubo estático a partir de pontos (mechas, alças, hastes) com pontas arredondadas
export const tubo = (pts, r, { nr = 10, n = 0, up = V(0, 0, 1), ach = 1 } = {}) => { const P = pts.map((p) => (Array.isArray(p) ? V(...p) : p)); const cv = new THREE.CatmullRomCurve3(P); const ns = n || Math.max(6, P.length * 5); const Q = [], R = []; const rf = typeof r === 'function' ? r : () => r;
  for (let i = 0; i <= ns; i++) { Q.push(cv.getPoint(i / ns)); } const T0 = Q[1].clone().sub(Q[0]).normalize(), T1 = Q[ns].clone().sub(Q[ns - 1]).normalize(); const a = [], ra = [], b = [], rb = []; const r0 = rf(0), r1 = rf(1);
  for (const k of [0, 0.35, 0.72]) { a.push(Q[0].clone().addScaledVector(T0, -r0 * Math.cos(Math.asin(k)))); ra.push(r0 * k); } for (const k of [0.72, 0.35, 0]) { b.push(Q[ns].clone().addScaledVector(T1, r1 * Math.cos(Math.asin(k)))); rb.push(r1 * k); }
  for (let i = 0; i <= ns; i++) R.push(rf(i / ns)); const pp = [...a, ...Q, ...b], rr = [...ra, ...R, ...rb]; const t = new Tubos([{ nr, ns: pp.length - 1 }]); t.por(0, pp, rr, up, ach); return t.geo; };

// ---------- texturas ----------
export const tela = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const rngS = (s) => { let a = s >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
