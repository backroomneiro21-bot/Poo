// junta rick.js + rick_ext.js + qfc_cast.js num módulo só (como tools/build_toon.py do kit)
import fs from 'fs';
const parts = ['rick.js', 'rick_ext.js', 'qfc_cast.js'].map((f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
fs.writeFileSync(new URL('web/chars.js', import.meta.url), parts.join('\n'));
console.log('wrote web/chars.js');
