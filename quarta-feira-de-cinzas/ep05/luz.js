// Luz dos cenários do Ep. 5 (presets do motor): os dos Eps. 3–4 + o amanhecer nos fundos do shopping. O sol nasce no -z
// (do lado do pátio dos caminhões): entra rosa e dourado pela claraboia do Corredor C e rasante pelas portas da doca.
import { LUZ as L4 } from '/ep04/luz.js';
export const LUZ = {
  ...L4,
  // Corredor C às 05h00: claraboia rosa/dourada, o resto na penumbra
  corredor: { sky: '#ffcfc4', ground: '#4a3a40', hemi: 0.72, sun: '#ffc89a', sunI: 1.25, az: 270, el: 40, fog: '#3a2834', fogNear: 18, fogFar: 85, skyTop: '#3a3a6a', skyHor: '#ff9a7a', skyLow: '#2a1a2a', sunDisc: '#fff0d0', sunSize: 0.02, glow: '#ff9a7a', stars: 0, sat: 1.14, gain: '#fff0e6', lift: '#0a0608', vig: 0.44, shadowExt: 34, tint: '#ffe6dc', inkFar: 120 },
  // Corredor C às 04h25 (antes do amanhecer): só as luzes de emergência
  corredorN: { sky: '#7a86c0', ground: '#2a2430', hemi: 0.6, sun: '#9fb0ff', sunI: 0.3, az: 270, el: 40, fog: '#0c0e1c', fogNear: 12, fogFar: 70, skyTop: '#02040d', skyHor: '#141a38', skyLow: '#0a0a1a', stars: 0.6, sat: 1.0, gain: '#e6eaff', lift: '#04040a', vig: 0.5, shadowExt: 30, tint: '#d8dcff', inkFar: 90 },
  // o átrio às 04h20: a porta acabou de ceder (noite azul + alarme vermelho)
  caos: { sky: '#b88aa0', ground: '#2a1a20', hemi: 0.62, sun: '#ff9a9a', sunI: 0.35, az: 70, el: 70, fog: '#140a12', fogNear: 12, fogFar: 85, skyTop: '#05020a', skyHor: '#1a1026', skyLow: '#0a0510', stars: 0.6, sat: 1.06, gain: '#ffe6ea', lift: '#08030a', vig: 0.52, shadowExt: 26, tint: '#ffd8dc', inkFar: 100 },
  // supermercado: luminária fria pela metade, poeira de farinha
  mercado: { sky: '#e6eefa', ground: '#7a7470', hemi: 1.15, sun: '#ffd8b8', sunI: 0.3, az: 270, el: 40, fog: '#1c2028', fogNear: 14, fogFar: 70, skyTop: '#3a3a6a', skyHor: '#ff9a7a', skyLow: '#2a1a2a', stars: 0, sat: 1.04, gain: '#f4f8ff', lift: '#06070a', vig: 0.46, shadowExt: 30, tint: '#eef4ff', inkFar: 90 },
  // doca de carga: sol rasante dourado entrando pelas portas de enrolar
  doca: { sky: '#ffd6b8', ground: '#4a3c38', hemi: 0.8, sun: '#ffb978', sunI: 1.35, az: 270, el: 11, fog: '#6a5060', fogNear: 30, fogFar: 260, skyTop: '#4a5a9a', skyHor: '#ffb080', skyLow: '#c07a6a', sunDisc: '#fff2c8', sunSize: 0.035, glow: '#ff9a60', stars: 0, sat: 1.12, gain: '#fff0e0', lift: '#0a0606', vig: 0.42, shadowExt: 40, tint: '#ffe8d8', inkFar: 300 },
  // a morte da Vó: a mesma doca, menos cor
  docaTriste: { sky: '#e6d0c4', ground: '#3a3234', hemi: 0.75, sun: '#ffc79a', sunI: 1.1, az: 270, el: 11, fog: '#4a3e48', fogNear: 30, fogFar: 260, skyTop: '#4a5a9a', skyHor: '#e8a888', skyLow: '#8a6a6a', sunDisc: '#fff2c8', sunSize: 0.03, glow: '#e09070', stars: 0, sat: 0.72, gain: '#fff4ea', lift: '#0a0808', vig: 0.56, shadowExt: 40, tint: '#f6e8e0', inkFar: 300 },
  // dentro do baú frigorífico: -2 °C, luz azul
  bau: { sky: '#a8d4ff', ground: '#1a2a3a', hemi: 1.0, sun: '#d0e8ff', sunI: 0.35, az: 270, el: 11, fog: '#0a1a2a', fogNear: 6, fogFar: 40, skyTop: '#4a5a9a', skyHor: '#ffb080', skyLow: '#c07a6a', stars: 0, sat: 1.08, gain: '#eef8ff', lift: '#040810', vig: 0.5, shadowExt: 20, tint: '#d8ecff', inkFar: 60 },
  // o pátio e a estrada: nascer do sol aberto
  patio: { sky: '#ffd0b0', ground: '#6a5a54', hemi: 1.15, sun: '#ffbe84', sunI: 1.3, az: 270, el: 13, fog: '#c49a8e', fogNear: 60, fogFar: 520, skyTop: '#4a64a8', skyHor: '#ffb88a', skyLow: '#e0907a', sunDisc: '#fff4d0', sunSize: 0.022, glow: '#ffa070', stars: 0, sat: 1.12, gain: '#fff2e2', lift: '#0a0606', vig: 0.36, shadowExt: 60, tint: '#ffeadc', inkFar: 600 },
};
