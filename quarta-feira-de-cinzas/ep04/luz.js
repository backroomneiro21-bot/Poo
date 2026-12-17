// Luz dos cenários do Ep. 4 (presets do motor): os do Ep. 3 + shopping por fora (holofotes), átrio (dia artificial, madrugada,
// live roxa), farmácia, flashback dessaturado e o céu de cima (helicóptero).
import { LUZ as L3 } from '/ep03/luz.js';
export const LUZ = {
  ...L3,
  shopExt: { sky: '#8a9ad0', ground: '#1c1a22', hemi: 0.85, sun: '#c8d0ff', sunI: 0.5, az: 60, el: 38, fog: '#151a34', fogNear: 60, fogFar: 520, skyTop: '#02040d', skyHor: '#20284e', skyLow: '#0a0a1a', sunDisc: '#f6f2e2', sunSize: 0.01, glow: '#26305e', stars: 0.9, sat: 1.12, gain: '#f4f2ff', lift: '#04040c', vig: 0.4, shadowExt: 60, tint: '#e4e6ff', inkFar: 520 },
  shopAlto: { sky: '#8a9ad0', ground: '#1c1a22', hemi: 0.8, sun: '#c8d0ff', sunI: 0.45, az: 60, el: 38, fog: '#141a32', fogNear: 90, fogFar: 700, skyTop: '#02040d', skyHor: '#20284e', skyLow: '#0a0a1a', stars: 1.0, sat: 1.12, gain: '#f4f2ff', lift: '#04040c', vig: 0.45, shadowExt: 90, tint: '#e4e6ff', inkFar: 800 },
  atrio: { sky: '#fff4e6', ground: '#6a5a4a', hemi: 1.1, sun: '#fff2dc', sunI: 0.55, az: 70, el: 72, fog: '#2a2236', fogNear: 30, fogFar: 160, skyTop: '#02040d', skyHor: '#141a38', skyLow: '#0a0a1a', stars: 0.6, sat: 1.1, gain: '#fff8ee', lift: '#060408', vig: 0.34, shadowExt: 30, tint: '#fff2e6', inkFar: 160 },
  atrioNoite: { sky: '#7a86c0', ground: '#2a2430', hemi: 0.62, sun: '#9fb0ff', sunI: 0.35, az: 70, el: 70, fog: '#0c0e1c', fogNear: 14, fogFar: 90, skyTop: '#02040d', skyHor: '#141a38', skyLow: '#0a0a1a', stars: 0.8, sat: 1.0, gain: '#e6eaff', lift: '#04040a', vig: 0.5, shadowExt: 26, tint: '#d8dcff', inkFar: 100 },
  live: { sky: '#c08aff', ground: '#2a1640', hemi: 0.8, sun: '#e0c8ff', sunI: 0.45, az: 70, el: 70, fog: '#1a0e2a', fogNear: 10, fogFar: 80, skyTop: '#05020c', skyHor: '#140a24', skyLow: '#05020c', stars: 0.5, sat: 1.15, gain: '#f6eeff', lift: '#08040e', vig: 0.46, shadowExt: 24, tint: '#f0e4ff', inkFar: 90 },
  farmacia: { sky: '#f4fbff', ground: '#8a9a9a', hemi: 1.2, sun: '#ffffff', sunI: 0.5, az: 90, el: 80, fog: '#20262e', fogNear: 20, fogFar: 90, skyTop: '#02040d', skyHor: '#141a38', skyLow: '#0a0a1a', sat: 1.08, gain: '#f6fbff', lift: '#040608', vig: 0.34, shadowExt: 12, tint: '#f2f8ff', inkFar: 80 },
  flash: { sky: '#fff2dc', ground: '#4a3a30', hemi: 1.1, sun: '#fff0d8', sunI: 0.5, az: 90, el: 80, fog: '#1a1612', fogNear: 20, fogFar: 160, skyTop: '#0a0806', skyHor: '#2a2018', skyLow: '#0a0806', stars: 0, sat: 0.18, gain: '#ffeacc', lift: '#140c06', vig: 0.62, shadowExt: 14, tint: '#fff0dc', inkFar: 200 },
};
