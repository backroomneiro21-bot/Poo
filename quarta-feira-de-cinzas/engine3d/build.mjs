// junta rick2.js (membros grossos + corrida) + rick_ext.js + qfc_cast.js + qfc_v2.js + qfc_v3.js num módulo só
import fs from 'fs';
const P = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const parts = [P('rick2.js'), P('../engine/rick_ext.js'), P('../engine/qfc_cast.js'), P('qfc_v2.js'), P('qfc_v3.js')];
fs.writeFileSync(new URL('chars.js', import.meta.url), parts.join('\n'));
console.log('wrote engine3d/chars.js');
