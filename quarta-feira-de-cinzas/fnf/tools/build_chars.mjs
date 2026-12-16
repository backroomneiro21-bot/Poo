// junta o motor da série (engine3d/chars.js) + extras do mod FNF num módulo só: fnf/web/chars_fnf.js
import fs from 'fs';
const base = fs.readFileSync(new URL('../../engine3d/chars.js', import.meta.url), 'utf8');
const ext = fs.readFileSync(new URL('./fnf_ext.js', import.meta.url), 'utf8');
fs.mkdirSync(new URL('../web/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../web/chars_fnf.js', import.meta.url), base + '\n' + ext);
console.log('ok chars_fnf.js');
