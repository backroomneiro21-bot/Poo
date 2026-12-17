// Luz dos cenários do Ep. 6 (presets do motor): os dos Eps. 3–5 + o domingo em Aparecida, do nascer do sol (cabine na Dutra)
// ao meio-dia de 39 °C (a esplanada estourada de sol) e os interiores (enfermaria, Sala das Promessas, escritório, helicóptero).
import { LUZ as L5 } from '/ep05/luz.js';
export const LUZ = {
  ...L5,
  // Dutra às 05h52: sol nascendo atrás da Serra do Mar (vem do -z, baixo, rosa e dourado)
  amanhecer: { sky: '#ffcfb8', ground: '#5a4a48', hemi: 0.95, sun: '#ffb27a', sunI: 1.3, az: 290, el: 8, fog: '#d89a8a', fogNear: 60, fogFar: 900, skyTop: '#3e5aa0', skyHor: '#ffa070', skyLow: '#e88a6a', sunDisc: '#fff2c8', sunSize: 0.03, glow: '#ff9060', stars: 0, sat: 1.14, gain: '#fff0e2', lift: '#0a0606', vig: 0.42, shadowExt: 50, tint: '#ffe6d8', inkFar: 700 },
  // a mesma luz, mais fria e sem cor, na contagem do cronômetro
  contagem: { sky: '#d8c8c4', ground: '#3a3236', hemi: 0.8, sun: '#ffc4a0', sunI: 1.0, az: 290, el: 8, fog: '#a08a8a', fogNear: 60, fogFar: 900, skyTop: '#3e5aa0', skyHor: '#e8a088', skyLow: '#b88a7a', sunDisc: '#fff2c8', sunSize: 0.025, glow: '#e09070', stars: 0, sat: 0.6, gain: '#f6eeea', lift: '#0a0808', vig: 0.6, shadowExt: 50, tint: '#f0e8e4', inkFar: 700 },
  // Santuário às 07h30: manhã limpa, céu azul, sol baixo e quente
  manha: { sky: '#cfe6ff', ground: '#7a6a5a', hemi: 1.15, sun: '#ffe0b0', sunI: 1.35, az: 120, el: 26, fog: '#c8d8e8', fogNear: 120, fogFar: 900, skyTop: '#3a78d0', skyHor: '#d8ecff', skyLow: '#f0e0c8', sunDisc: '#fffbe8', sunSize: 0.02, glow: '#fff0c0', stars: 0, sat: 1.12, gain: '#fff8ee', lift: '#06080c', vig: 0.34, shadowExt: 90, tint: '#fff4e6', inkFar: 900 },
  // 11h00, 39 °C: sol a pino, céu esbranquiçado, sombras curtas, calor
  pino: { sky: '#f4f0e0', ground: '#8a7a62', hemi: 1.2, sun: '#fff4d0', sunI: 1.55, az: 160, el: 72, fog: '#e8dcc0', fogNear: 90, fogFar: 700, skyTop: '#5a8ad0', skyHor: '#f4ecd8', skyLow: '#f8e8c8', sunDisc: '#ffffff', sunSize: 0.03, glow: '#fff4c8', stars: 0, sat: 1.18, gain: '#fff6e0', lift: '#0a0804', vig: 0.4, shadowExt: 90, tint: '#fff2d8', inkFar: 800 },
  // depois da névoa: o ar lavado, luz mais macia (o arco-íris)
  lavado: { sky: '#e6f2ff', ground: '#7a7a6a', hemi: 1.25, sun: '#fff4dc', sunI: 1.3, az: 160, el: 60, fog: '#e4eef4', fogNear: 70, fogFar: 700, skyTop: '#4a8ad8', skyHor: '#eaf4ff', skyLow: '#f4f0e4', sunDisc: '#ffffff', sunSize: 0.025, glow: '#fff8e0', stars: 0, sat: 1.1, gain: '#fbfcff', lift: '#06080a', vig: 0.32, shadowExt: 90, tint: '#f6faff', inkFar: 800 },
  // dentro da barraca da enfermaria: lona branca, luz difusa
  enfermaria: { sky: '#fff6ea', ground: '#8a8478', hemi: 1.35, sun: '#fff0d8', sunI: 0.55, az: 120, el: 40, fog: '#e8e2d8', fogNear: 30, fogFar: 160, skyTop: '#3a78d0', skyHor: '#d8ecff', skyLow: '#f0e0c8', stars: 0, sat: 1.05, gain: '#fffaf2', lift: '#080806', vig: 0.4, shadowExt: 20, tint: '#fff8ee', inkFar: 200 },
  // Sala das Promessas: penumbra, luz de vela
  velas: { sky: '#ffc890', ground: '#2a1a14', hemi: 0.6, sun: '#ffd8a0', sunI: 0.45, az: 90, el: 25, fog: '#2a1a14', fogNear: 14, fogFar: 80, skyTop: '#3a78d0', skyHor: '#d8ecff', skyLow: '#f0e0c8', stars: 0, sat: 1.15, gain: '#ffe8c8', lift: '#0a0604', vig: 0.56, shadowExt: 18, tint: '#ffe0b8', inkFar: 100 },
  // escritório da Irmã Socorro: janela clara, interior quente
  escritorio: { sky: '#fff0dc', ground: '#5a4a3a', hemi: 1.0, sun: '#ffe6c0', sunI: 0.7, az: 200, el: 35, fog: '#3a3028', fogNear: 20, fogFar: 90, skyTop: '#3a78d0', skyHor: '#d8ecff', skyLow: '#f0e0c8', stars: 0, sat: 1.08, gain: '#fff4e6', lift: '#080604', vig: 0.5, shadowExt: 16, tint: '#fff0de', inkFar: 120 },
  // céu sobre o Vale do Paraíba, meio-dia (helicóptero do Valdo)
  ceu: { sky: '#dcecff', ground: '#6a7a5a', hemi: 1.15, sun: '#fff4dc', sunI: 1.35, az: 160, el: 65, fog: '#c8dcee', fogNear: 200, fogFar: 2600, skyTop: '#3a78d0', skyHor: '#e0eeff', skyLow: '#e8f0f4', sunDisc: '#ffffff', sunSize: 0.025, glow: '#fff8e0', stars: 0, sat: 1.12, gain: '#fafcff', lift: '#06080a', vig: 0.36, shadowExt: 140, tint: '#f6faff', inkFar: 2600 },
  // cabine do helicóptero por dentro: couro claro, luz roxa do painel
  heli: { sky: '#e0d8ff', ground: '#3a2a4a', hemi: 0.9, sun: '#fff4dc', sunI: 1.1, az: 160, el: 65, fog: '#c8dcee', fogNear: 200, fogFar: 2600, skyTop: '#3a78d0', skyHor: '#e0eeff', skyLow: '#e8f0f4', stars: 0, sat: 1.1, gain: '#f6f0ff', lift: '#08060c', vig: 0.48, shadowExt: 12, tint: '#f2ecff', inkFar: 2600 },
};
