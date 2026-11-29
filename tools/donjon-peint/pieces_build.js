// Atelier Donjons — sépare les pièces déplaçables (bannières, piliers…) des fonds peints.
// usage : node tools/donjon-peint/pieces_build.js [grotte bois mines temple tour chateau]
// produit : out_pieces/<script>/fond/scenes/*.png (fonds nus), out_pieces/<script>/spr/sprites/*.png, out_pieces/<script>/pieces.json
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const PXL = path.join(process.env.HOME, 'pxl/bin/pxl.js'), DIR = __dirname;
const scripts = process.argv.slice(2).length ? process.argv.slice(2) : ['grotte', 'bois', 'mines', 'temple', 'tour', 'chateau'];
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36).slice(0, 6); };
for (const S of scripts) {
  const out = path.join(DIR, 'out_pieces', S); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const fondF = path.join(DIR, `_fond_${S}.px.js`); fs.writeFileSync(fondF, `globalThis.PIECES_MODE = 'fond'\ninclude('${S}.px.js')\n`);
  const log = execFileSync('node', [PXL, 'build', fondF, '--out', path.join(out, 'fond'), '--no-preview'], { encoding: 'utf8', maxBuffer: 64 << 20 });
  const pieces = log.split('\n').filter(l => l.startsWith('PIECE ')).map(l => JSON.parse(l.slice(6)));
  const uniq = new Map();
  for (const p of pieces) { const rest = JSON.stringify(p.a.slice(2)), id = p.kind + '_' + hash(rest); p.sprite = id; if (!uniq.has(id)) uniq.set(id, { id, kind: p.kind, rest: p.a.slice(2) }); }
  const sprF = path.join(DIR, `_spr_${S}.px.js`);
  fs.writeFileSync(sprF, `globalThis.PIECES_MODE = 'sprites'\ninclude('${S}.px.js')\n` + [...uniq.values()].map(u => `sprite(${JSON.stringify(u.id)}, { w: 240, h: 240 }, c => PIECE_FNS[${JSON.stringify(u.kind)}].fn(c, 120, 160, ...${JSON.stringify(u.rest)}), ...(typeof PIECE_GLOWS === 'function' ? PIECE_GLOWS() : []))`).join('\n') + '\n');
  execFileSync('node', [PXL, 'build', sprF, '--out', path.join(out, 'spr'), '--no-preview'], { encoding: 'utf8', maxBuffer: 64 << 20 });
  const labels = {}; for (const u of uniq.values()) labels[u.kind] = labels[u.kind] || null;
  fs.writeFileSync(path.join(out, 'pieces.json'), JSON.stringify({ script: S, pieces, sprites: [...uniq.values()] }));
  fs.rmSync(fondF); fs.rmSync(sprF);
  console.log(`${S}: ${pieces.length} pièces, ${uniq.size} sprites`);
}
