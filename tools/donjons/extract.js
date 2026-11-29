// Atelier Donjons : relève l'état d'origine des 6 donjons (plan, liens, tuiles, fonds, entités) et les icônes des entités.
// usage : python3 -m http.server 8765 (à la racine) puis node tools/donjons/extract.js
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.clear(); } catch (e) {} });
  await p.goto('http://localhost:8765/index.html?noatelier'); await p.waitForFunction(() => typeof G !== 'undefined' && G.state === 'title', null, { timeout: 30000 });
  const data = await p.evaluate(() => {
    const SAVE0 = JSON.stringify(SAVE);
    const IDS = ['cave', 'bois', 'mines', 'temple', 'tower', 'castle'], out = { donjons: {}, icons: {} }, inst = {};
    const info = e => { const o = {}; for (const k of ['flag', 'give', 'big', 'group', 'hold']) if (e[k] != null && typeof e[k] !== 'function' && typeof e[k] !== 'object') o[k] = e[k]; if (e.lines && e.lines[0]) o.texte = e.lines.map(l => (l.who ? '@' + (l.who === '{hero}' ? 'Héros' : l.who) + (l.face ? '/' + l.face : '') + ' : ' : '') + l.text).join('\n\n'); if (e instanceof DonjonPiece) o.piece = Object.assign({ S: e.S }, e.q); return o; };
    for (const id of IDS) {
      const A = G.areas[id], sp = A.spec, h = A.h, names = Object.keys(sp.rooms), prevA = G.area; G.area = A;
      const D = { id, name: sp.name, theme: sp.theme, cols: sp.cols || 4, rows: sp.rows || 4, entry: sp.entry, boss: sp.boss, rooms: JSON.parse(JSON.stringify(sp.rooms)), links: [], tiles: {}, paint: {}, ents: {} };
      for (const [a, bb, d] of sp.links) {
        let L = { a, b: bb, type: 'open' };
        if (d) { if (d.key) L = { a, b: bb, type: 'key', flag: d.key }; else if (d.big) L = { a, b: bb, type: 'big' }; else if (d.crack) L = { a, b: bb, type: 'crack', flag: d.crack }; else if (d.seal) L = { a, b: bb, type: 'seal' }; else if (d.shut) L = { a, b: bb, type: 'code' }; else if (d.arena) L = { a, b: bb, type: 'arena' }; if (d.at) L.at = d.at; }
        D.links.push(L);
      }
      for (const n of names) { const [rx, ry] = sp.rooms[n]; D.tiles[n] = []; for (let y = 0; y < RH; y++) D.tiles[n].push(A.g[ry * RH + y].slice(rx * RW, rx * RW + RW).join('')); }
      for (const [n, v] of Object.entries(sp.paintRooms || {})) D.paint[n] = typeof v === 'function' ? { code: true, def: v() } : v;
      const add = (n, e, src) => { if (e.x < -9000) return; const o = h.pos(n, 0, 0), cls = e.constructor.name; (D.ents[n] = D.ents[n] || []).push(Object.assign({ key: donjonKey(n, e, h), cls, x: Math.round(e.x - o.x), y: Math.round(e.y - o.y), src }, info(e))); if (!inst[cls]) inst[cls] = e; };
      for (const n of names) { let L = []; try { if (sp.make) sp.make(n, L, h); } catch (e) {} for (const e of L) add(n, e, 'make'); }
      if (sp.fixed) { try { for (const [n, e] of sp.fixed(h)) add(n, e, 'fixed'); } catch (e) { D.fixedErr = e.message; } }
      for (const n of names) for (const e of donjonPiecesOf(sp, n, h)) add(n, e, 'fixed'); // pièces des fonds peints (bannières, piliers…)
      G.area = prevA; out.donjons[id] = D;
    }
    // icônes : chaque classe dessinée seule (une partie lancée, pour que les monstres trouvent le héros)
    Debug.base(); G.view = 'world'; G.enter('cave', G.areas.cave.start, true);
    for (const k of DONJON_TYPES.concat(['Chest', 'Sign', 'Plate', 'Torch', 'KeyPickup'])) if (!inst[k]) { try { const p = { x: 0, y: 0 }; inst[k] = donjonMake({ type: k }, p); } catch (e) {} }
    const tmp = document.createElement('canvas'); tmp.width = 256; tmp.height = 256; const tg = tmp.getContext('2d');
    for (const [k, e0] of Object.entries(inst)) {
      if (k === 'DonjonPiece') continue; // l'atelier dessine chaque pièce avec son propre sprite
      if (!e0) continue;
      try {
        const e = e0, ox = e.x, oy = e.y; e.x = 64; e.y = 108; if (e.sx != null) { e.sx = 64; e.sy = 108; }
        ctx.setTransform(SC, 0, 0, SC, 0, 0); ctx.clearRect(0, 0, 128, 128); ctx.globalAlpha = 1;
        if (e.shown === false) e.shown = true;
        e.draw(); tg.clearRect(0, 0, 256, 256); tg.drawImage(cv, 0, 0, 256, 256, 0, 0, 256, 256);
        e.x = ox; e.y = oy; out.icons[k] = tmp.toDataURL('image/png');
      } catch (err) { out.icons[k] = null; }
    }
    return out;
  });
  for (const [id, D] of Object.entries(data.donjons)) fs.writeFileSync(path.join(OUT, 'base', id + '.json'), JSON.stringify(D));
  for (const [k, u] of Object.entries(data.icons)) if (u) fs.writeFileSync(path.join(OUT, 'icons', k + '.png'), Buffer.from(u.split(',')[1], 'base64'));
  fs.writeFileSync(path.join(OUT, 'icons', 'index.json'), JSON.stringify(Object.keys(data.icons).filter(k => data.icons[k])));
  console.log(Object.entries(data.donjons).map(([id, D]) => `${id}: ${Object.keys(D.rooms).length} salles, ${Object.values(D.ents).flat().length} entités${D.fixedErr ? ' (fixed: ' + D.fixedErr + ')' : ''}`).join('\n'));
  console.log('icônes', Object.keys(data.icons).filter(k => data.icons[k]).length, '/', Object.keys(data.icons).length, errs);
  await b.close();
})();
