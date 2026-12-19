'use strict';
// ---------- construction générique d'un donjon ----------
// spec : {
//   id, name, theme, cols, rows, seed, rough, moss, dark,
//   rooms: { nom: [rx, ry] },  entry: 'nom' (sortie au sud), boss: 'nom', bossFlag,
//   links: [[a, b, porte?]] — porte : { key: 'drapeau' } | { big: true } | { shut: G => fermé? } | { crack: 'drapeau' } | { arena: true } ; at: 'a' | 'b' (côté où se trouve la porte, 'a' par défaut)
//   tiles(room, g) : décor de tuiles, salle par salle (room('nom') → set / rect / get en coordonnées locales)
//   arenas: { nom: { flag, onStart, onClear } }, make(nom, L, h) : entités qui réapparaissent, fixed(h) : entités fixes,
// }
// h : aides (at(nom, tx, ty), pos(nom, x, y), mk(Classe, nom, tx, ty, ...), pot(nom, tx, ty), R (index des salles))
class BigKeyDoor { // porte de la salle du boss : grande clé
  constructor(x, y, dungeon) { this.x = x; this.y = y; this.d = dungeon; this.flag = 'bigdoor_' + dungeon; this.w = 32; this.h = 32; this.solid = true; this.t = 0; this.light = { r: 40, c: 'rgba(255,180,90,' }; }
  get dead() { return !!SAVE[this.flag]; }
  canInteract() { return true; }
  interact(G) {
    if (SAVE['bigkey_' + this.d]) { SAVE[this.flag] = true; persist(); SFX.door(); setTimeout(() => SFX.secret(), 200); G.shake = 0.4; G.parts.burst(this.x, this.y - 16, 30, { c: ['#c8a040', '#ffe27a', '#fff', '#8a5a2c'], life: 0.9, smin: 20, smax: 100, r: 2, g: 80 }); }
    else { SFX.locked(); G.say([{ text: 'Une porte immense, fermée par une grosse serrure dorée. Il faut la grande clé de ce donjon.' }]); }
  }
  update(dt) { this.t += dt; }
  draw() {
    hi(this.x, this.y, false, () => {
      D(-32, -64, 64, 64, '#3a1a10'); for (let i = 0; i < 4; i++) { D(-30 + i * 15, -62, 13, 62, '#7a3a24'); D(-30 + i * 15, -62, 2, 62, '#9a5a34'); }
      D(-32, -54, 64, 6, '#c8a040'); D(-32, -16, 64, 6, '#c8a040'); D(-32, -54, 64, 2, '#ffe27a');
      const g = Math.sin(this.t * 3) > 0.5 ? '#fff2c0' : '#ffd23a';
      D(-14, -44, 28, 26, g); D(-14, -44, 28, 3, '#fff'); D(-10, -40, 20, 18, '#c08a10'); D(-3, -36, 6, 6, '#3a2410'); D(-2, -31, 4, 8, '#3a2410');
      D(-20, -70, 40, 8, '#c8a040'); D(-6, -78, 12, 8, '#ffd23a');
    });
  }
}
// ---------- Atelier Donjons : ce que l'atelier change dans un donjon écrit en code ----------
// clé d'une entité d'origine : salle:Classe:x:y (position locale à sa création) — stable d'une partie à l'autre
const donjonKey = (n, e, h) => { const o = h.pos(n, 0, 0); return n + ':' + e.constructor.name + ':' + Math.round(e.x - o.x) + ':' + Math.round(e.y - o.y); };
function donjonPlan(spec, OV) {
  const orig = spec.links.slice(), find = (a, b) => (orig.find(L => (L[0] === a && L[1] === b) || (L[0] === b && L[1] === a)) || [])[2];
  spec.rooms = JSON.parse(JSON.stringify(OV.rooms)); spec.cols = OV.cols; spec.rows = OV.rows;
  if (OV.entry) spec.entry = OV.entry; if (OV.boss) spec.boss = OV.boss;
  spec.links = OV.links.filter(L => spec.rooms[L.a] && spec.rooms[L.b]).map(L => {
    const at = L.at === 'b' ? 'b' : undefined, d = L.type === 'code' ? find(L.a, L.b) : L.type === 'key' ? { key: L.flag } : L.type === 'big' ? { big: true } : L.type === 'crack' ? { crack: L.flag } : L.type === 'arena' ? { arena: true } : L.type === 'seal' ? { seal: true } : null;
    return [L.a, L.b, d ? Object.assign({}, d, at ? { at } : {}) : undefined];
  });
}
function donjonTiles(g, spec, OV) { // l'intérieur de chaque salle (les passages creusés vers les voisines restent ouverts)
  for (const [n, rows] of Object.entries(OV.tiles || {})) {
    const at = spec.rooms[n]; if (!at) continue; const ox = at[0] * RW, oy = at[1] * RH;
    for (let y = 2; y <= 14; y++) for (let x = 2; x <= 27; x++) {
      const c = rows[y] && rows[y][x]; if (!c) continue; const cur = g[oy + y][ox + x];
      const corridor = (x >= 13 && x <= 16 && (y <= 2 || y >= 14)) || (y >= 6 && y <= 9 && (x <= 2 || x >= 27));
      if (corridor && (cur === '_' || cur === 'E')) continue;
      g[oy + y][ox + x] = c;
    }
  }
}
function donjonEnts(spec, OV, n, L, src, h) {
  if (!OV || !OV.ents) return L.filter(e => e.x > -9000);
  const E = OV.ents[n] || {}, rm = new Set(E.removed || []), mv = E.moved || {}, out = [];
  for (const e of L) {
    if (e.x < -9000) continue; const k = donjonKey(n, e, h); if (rm.has(k)) continue;
    if (E.props && E.props[k] && E.props[k].give && e instanceof Chest) { e.give = donjonGive(E.props[k].give, spec); e.msg = donjonChestMsg(e.give); } // contenu changé dans l'atelier
    if (E.props && E.props[k] && E.props[k].style != null && e instanceof Brazier) e.style = E.props[k].style || undefined; // apparence du braséro
    if (E.props && E.props[k] && e instanceof Chest && (E.props[k].big != null || E.props[k].socle)) { const n2 = new Chest(e.x, e.y, { flag: e.flag, give: e.give, big: E.props[k].big != null ? E.props[k].big : e.big, socle: E.props[k].socle, reveal: e.reveal, msg: e.msg }); Object.assign(e, n2); } // apparence changée dans l'atelier
    if (E.props && E.props[k] && E.props[k].texte != null && e instanceof Sign) e.lines = donjonLines(E.props[k].texte); // texte de tablette changé dans l'atelier
    if (mv[k]) { const p = h.pos(n, mv[k][0], mv[k][1]), dx = p.x - e.x, dy = p.y - e.y; e.x = p.x; e.y = p.y; if (e.sx != null) { e.sx += dx; e.sy += dy; } if (e.gy != null) e.gy += dy; }
    out.push(e);
  }
  for (const a of E.added || []) { if ((a.src || donjonSrc(a.type)) !== src) continue; const e = donjonMake(a, h.pos(n, a.x, a.y), spec); if (Array.isArray(e)) out.push(...e); else if (e) out.push(e); }
  return out;
}
const DONJON_FIXED = new Set(['DonjonPiece', 'Chest', 'KeyPickup', 'Block', 'Brazier', 'Torch', 'Sign', 'Decor', 'Plate', 'Crystal', 'HealSpring', 'Barrel', 'Boulder']);
const donjonSrc = t => DONJON_FIXED.has(t) ? 'fixed' : 'make';
// contenu d'un coffre : key · bigkey:<donjon> · money:<n> · piece_coeur · un objet de data/items.json
const donjonGive = (g, spec) => g === 'money' ? 'money:20' : g === 'bigkey' ? 'bigkey:' + ((spec && spec.id) || '') : g || 'key';
function donjonChestMsg(g) {
  if (g === 'key') return [{ text: 'Une petite clé ! Elle ouvre une porte de ce donjon.' }];
  if (g.startsWith('bigkey:')) return [{ text: 'La grande clé du donjon ! Elle ouvre la porte du maître des lieux.' }];
  if (g.startsWith('money:')) return [{ text: `Tu as trouvé ${g.slice(6)} écus !` }];
  if (g === 'piece_coeur') return undefined; // le jeu écrit lui-même le message du quart de cœur
  const it = typeof DATA !== 'undefined' && DATA.items && DATA.items[g]; return [{ text: `Tu as trouvé : ${it ? it.name : g} !` }];
}
// un paragraphe = une bulle ; « @Héros : … » (ou « @Héros/o : … » avec une expression) fait parler le héros, « @Nom : … » un autre personnage
const donjonLines = t => String(t || '…').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean).map(x => { const m = x.match(/^@([^:\n/]+?)(?:\/(\w+))?\s*:\s*([\s\S]*)$/); if (!m) return { text: x }; const L = { who: m[1].trim() === 'Héros' ? '{hero}' : m[1].trim(), text: m[3] }; if (m[2]) L.face = m[2]; return L; });
function donjonMake(a, p, spec) {
  try {
    if (a.type === 'Decor') { const o = new CarteObj(Object.assign({}, a.o, { x: Math.round(p.x - a.o.w * a.o.s / 2), y: Math.round(p.y - (a.o.base - a.o.y)), base: p.y, poly: (a.o.poly || []).map(([x, y]) => [x - a.o.x + Math.round(p.x - a.o.w * a.o.s / 2), y - a.o.base + p.y]) })); return a.texte && a.texte.trim() ? [o, Object.assign(new Sign(p.x, p.y, donjonLines(a.texte)), { ghost: true })] : o; } // une pancarte PNG peut porter un texte
    if (a.type === 'Chest') { const give = donjonGive(a.give, spec); return new Chest(p.x, p.y, { flag: a.flag || 'dchest_' + Math.round(p.x) + '_' + Math.round(p.y), give, big: !!a.big, socle: a.socle, msg: donjonChestMsg(give) }); }
    if (a.type === 'KeyPickup') return new KeyPickup(p.x, p.y, a.flag || 'dkey_' + Math.round(p.x) + '_' + Math.round(p.y));
    if (a.type === 'Sign') return new Sign(p.x, p.y, donjonLines(a.texte));
    if (a.type === 'Plate') return new Plate(p.x, p.y, a.flag || 'dplate', { hold: !!a.hold });
    if (a.type === 'Torch') return new Torch(p.x, p.y, a.group || 'dtorch');
    if (a.type === 'DonjonPiece') return a.piece && DONJON_PIECES[a.piece.S] ? new DonjonPiece(p.x, p.y, a.piece, a.piece.S) : null;
    const Cl = DONJON_CLASSES[a.type], e = Cl ? new Cl(p.x, p.y) : null; if (e && a.style) e.style = a.style; return e;
  } catch (e) { console.warn('atelier donjons', a, e); return null; }
}
const DONJON_TYPES = ['Pot', 'Bush', 'Barrel', 'Block', 'Brazier', 'Crystal', 'HealSpring', 'Boulder', 'Bat', 'BigBat', 'Crow', 'BigCrow', 'Gargoyle', 'BigGargoyle', 'Crab', 'GiantCrab', 'CrystalSpider', 'Eel', 'GreatOwl', 'GreatShadow', 'IronKnight', 'IronMole', 'MidnightKing', 'MidnightKnight', 'BlackGuard', 'Raccoon', 'GiantRaccoon', 'Boar', 'Gnome', 'Shadow', 'SkeletonKnight', 'Squirrel', 'WhirlQueen', 'Wisp', 'BigWisp'];
const DONJON_CLASSES = new Proxy({}, { get: (_, k) => { if (!DONJON_TYPES.includes(k)) return null; try { return (0, eval)(k); } catch (e) { return null; } } });
// ---------- pièces de décor des fonds peints (bannières, piliers, lanternes…) ----------
// tools/donjon-peint/pieces_build.js les sort des fonds pxl : chacune devient une entité qu'on peut déplacer dans l'Atelier Donjons
const DONJON_PIECES = {};
class DonjonPiece {
  // (x, y) = point de référence : le pied de la pièce (q.b) si elle a un pied, sinon son ancre ; q = { k, s, x, y, b?, t? }
  constructor(x, y, q, S) { this.q = q; this.S = S; this.dy = q.b != null ? q.b - q.y : 0; this.x = x; this.y = y; this.ground = q.b == null; this.w = 16; this.h = 8; }
  draw() {
    const P = DONJON_PIECES[this.S], s = P && P.sprites[this.q.s]; if (!s) return;
    const ax = Math.round(this.x - s.ox), ay = Math.round(this.y - this.dy - s.oy), hl = IMG['dpc_' + this.q.s + '_halo'], im = IMG['dpc_' + this.q.s];
    if (hl) { ctx.globalCompositeOperation = 'screen'; ctx.drawImage(hl, ax, ay, s.w, s.h); ctx.globalCompositeOperation = 'source-over'; }
    if (im) ctx.drawImage(im, ax, ay, s.w, s.h);
  }
}
function donjonPiecesOf(spec, n, h) { // les pièces du fond peint de la salle n, à leur place d'origine
  const v = spec.paintRooms && spec.paintRooms[n], k = typeof v === 'function' ? v() : v; if (typeof k !== 'string') return [];
  const S = k.split('_')[0], P = DONJON_PIECES[S], L = P && P.scenes[k]; if (!L) return [];
  return L.map(q => { const p = h.pos(n, q.x, q.b != null ? q.b : q.y); return new DonjonPiece(p.x, p.y, q, S); });
}
function loadDonjonPieces() {
  return Promise.all(['grotte', 'bois', 'mines', 'temple', 'tour', 'chateau', 'socles'].map(S => fetch(`assets/donjons/pieces/${S}.json?v=${VERSION}`).then(r => r.ok ? r.json() : null).catch(() => null).then(P => {
    if (!P) return; DONJON_PIECES[S] = P;
    if (S === 'socles') for (let n = 1; n <= 5; n++) loadImage('braz_' + n, `assets/donjons/braseros/b${n}.png?v=${VERSION}`); // braséros pxl
    return Promise.all(Object.entries(P.sprites).flatMap(([id, s]) => [loadImage('dpc_' + id, `assets/donjons/pieces/${S}/${id}.png?v=${VERSION}`)].concat(s.halo ? [loadImage('dpc_' + id + '_halo', `assets/donjons/pieces/${S}/${id}_halo.png?v=${VERSION}`)] : [])));
  })));
}
// chargement : assets/donjons/index.json → assets/donjons/<id>/donjon.json (+ fonds de salles et PNG de décor)
const DONJONS = {};
function loadDonjons() {
  return fetch(`assets/donjons/index.json?v=${VERSION}`).then(r => r.ok ? r.json() : []).catch(() => [])
    .then(ids => Promise.all(ids.map(id => fetch(`assets/donjons/${id}/donjon.json?v=${VERSION}`).then(r => r.json()).then(D => {
      DONJONS[id] = D; const jobs = [], seen = new Set();
      for (const [n, v] of Object.entries(D.paint || {})) if (typeof v === 'string' && v.startsWith('don_')) jobs.push(loadImage('map_' + v, `assets/donjons/${id}/${v}.png?v=${VERSION}`));
      for (const E of Object.values(D.ents || {})) for (const a of E.added || []) if (a.type === 'Decor' && a.o && !seen.has(a.o.src)) { seen.add(a.o.src); jobs.push(loadImage('cobj_' + a.o.src, `${a.o.src}?v=${VERSION}`)); }
      return Promise.all(jobs);
    }).catch(e => console.warn('donjon illisible', id, e)))));
}
function makeDungeon(spec) {
  // au-dessus de la salle du boss : la cellule du captif, derrière une grille qui s'ouvre à la défaite du boss (on y trouve aussi le cœur de cristal)
  if (spec.prison !== false && !spec.rooms.prison) {
    for (const k of Object.keys(spec.rooms)) spec.rooms[k] = [spec.rooms[k][0], spec.rooms[k][1] + 1];
    spec.rooms.prison = [spec.rooms[spec.boss][0], 0]; spec.rows = (spec.rows || 4) + 1;
    spec.links = spec.links.concat([['prison', spec.boss, { shut: () => !SAVE[spec.bossFlag], at: 'b' }]]);
  }
  const OV = typeof DONJONS !== 'undefined' && DONJONS[spec.id]; // donjon retouché dans l'Atelier Donjons (assets/donjons/<id>/donjon.json)
  if (OV) donjonPlan(spec, OV);
  const C = spec.cols || 4, Rw = spec.rows || 4, names = Object.keys(spec.rooms);
  const idx = n => { const [rx, ry] = spec.rooms[n]; return ry * C + rx; };
  const R = {}; for (const n of names) R[n] = idx(n);
  // passages entre salles
  const links = [], doors = [];
  for (const L of spec.links) {
    const [a, b, door] = L, [ax, ay] = spec.rooms[a], [bx, by] = spec.rooms[b];
    if (ax === bx && ay === by + 1) { links.push([ax, ay, 'N']); doors.push({ a, b, dir: 'N', door }); }
    else if (ax === bx && ay === by - 1) { links.push([bx, by, 'N']); doors.push({ a: b, b: a, dir: 'N', door, flip: true }); }
    else if (ay === by && ax === bx - 1) { links.push([ax, ay, 'E']); doors.push({ a, b, dir: 'E', door }); }
    else if (ay === by && ax === bx + 1) { links.push([bx, by, 'E']); doors.push({ a: b, b: a, dir: 'E', door, flip: true }); }
    else throw new Error('salles non voisines : ' + a + ' / ' + b);
  }
  const grid = buildDungeon({
    cols: C, rows: Rw, seed: spec.seed, rough: spec.rough, clean: spec.clean, moss: spec.moss,
    rooms: names.map(n => spec.rooms[n]), links, exit: spec.rooms[spec.entry],
    decorate(room, g) { const none = { set() {}, rect() {}, get: () => 'W' }; if (spec.tiles) spec.tiles(n => { if (!spec.rooms[n]) return none; const [rx, ry] = spec.rooms[n]; return room(rx, ry); }, g); },
  });
  if (OV) donjonTiles(grid, spec, OV);
  const A = new Area(spec.id, grid, spec.theme);
  // salles peintes : { salle: 'clé' ou () => 'clé' } → l'image assets/maps/<clé>.png (960 × 544) recouvre le décor tuilé de la salle ; la grille garde les collisions
  // (une fonction choisit la variante selon la sauvegarde, ex. le pont abaissé ; l'image est remise à chaque rerender)
  if (OV && OV.paint) { spec.paintRooms = spec.paintRooms || {}; for (const [n, v] of Object.entries(OV.paint)) { if (v && v.code) continue; if (v) spec.paintRooms[n] = v; else delete spec.paintRooms[n]; } }
  if (spec.paintRooms) {
    const paint = a => { const x2 = a.layer.getContext('2d'); for (const [n, v] of Object.entries(spec.paintRooms)) { const k = typeof v === 'function' ? v() : v, im = IMG['map_' + k], at = spec.rooms[n]; if (im && at) x2.drawImage(im, at[0] * RW * TP, at[1] * RH * TP, RW * TP, RH * TP); } };
    paint(A); const r0 = A.rerender; A.rerender = function () { r0.call(this); paint(this); };
  }
  A.dungeon = spec.id;
  A.rooms = { cols: C, rows: Rw, list: names.map(idx) };
  A.map = { title: spec.name, links: spec.links.map(([a, b]) => [idx(a), idx(b)]), boss: idx(spec.boss), bossFlag: spec.bossFlag };
  const rxy = i => [i % C, Math.floor(i / C)];
  const h = {
    R,
    at: (n, tx, ty) => { if (!spec.rooms[n]) return { x: -9999, y: -9999 }; const [rx, ry] = spec.rooms[n]; return T(rx, ry, tx, ty); },
    pos: (n, x, y) => { if (!spec.rooms[n]) return { x: -9999, y: -9999 }; const [rx, ry] = spec.rooms[n]; return { x: rx * ROOM_W + x, y: ry * ROOM_H + y }; },
  };
  h.mk = (Cl, n, tx, ty, ...args) => { const p = h.at(n, tx, ty); return new Cl(p.x, p.y, ...args); };
  h.pot = (n, tx, ty) => Object.assign(h.mk(Pot, n, tx, ty), { loot: spec.potLoot || 'pot' });
  h.door = (n, side) => side === 'N' ? h.pos(n, 240, 32) : side === 'S' ? h.pos(n, 240, 272) : side === 'E' ? h.pos(n, 464, 144) : h.pos(n, 16, 144);
  // arènes
  A.arenas = {};
  for (const [n, ar] of Object.entries(spec.arenas || {})) A.arenas[idx(n)] = ar;
  A.roomDark = room => room === idx(spec.boss) && SAVE[spec.bossFlag] ? 0.12 : (spec.roomDark ? spec.roomDark(room, R) : null);
  A.makeRoom = function (room) { const n = names.find(k => idx(k) === room); let L = []; if (spec.make) spec.make(n, L, h); L = donjonEnts(spec, OV, n, L, 'make', h); for (const e of L) if (!e.loot && e instanceof Pot) e.loot = spec.potLoot || 'pot'; return L; };
  if (spec.syncTiles) A.syncTiles = spec.syncTiles;
  A.spawn = function () {
    if (spec.migrate) spec.migrate();
    if (this.syncTiles) this.syncTiles();
    this.ents = [];
    const list = [];
    // portes des passages
    for (const d of doors) {
      if (!d.door) continue;
      const host = d.door.at === 'b' ? (d.flip ? d.a : d.b) : (d.flip ? d.b : d.a);
      // côté de la porte dans la salle hôte
      const side = d.dir === 'N' ? (host === d.a ? 'N' : 'S') : (host === d.a ? 'E' : 'W');
      const p = h.door(host, side), vert = d.dir === 'N';
      let e = null;
      if (d.door.key) { e = new KeyDoor(p.x, p.y, d.door.key); if (d.door.need) e.need = d.door.need; }
      else if (d.door.big) e = new BigKeyDoor(p.x, p.y, spec.id);
      else if (d.door.crack) e = new CrackedWall(p.x, p.y, d.door.crack);
      else if (d.door.seal) e = new SealGate(p.x, p.y);
      else if (d.door.shut) e = new Shutter(p.x, p.y, vert ? 'v' : 'h', d.door.shut);
      else if (d.door.arena) { const room = idx(host); e = new Shutter(p.x, p.y, vert ? 'v' : 'h', () => G.area.arenaOn === room); }
      if (e) list.push([idx(host), e]);
      // la salle du boss se verrouille une fois qu'on y est entré (jusqu'à sa défaite)
      if (d.door.big && spec.bossShutter !== false) {
        const bossSide = [d.a, d.b].find(n => n === spec.boss); if (bossSide) {
          const bs = d.dir === 'N' ? (bossSide === d.a ? 'N' : 'S') : (bossSide === d.a ? 'E' : 'W'), q = h.door(bossSide, bs), room = idx(spec.boss);
          list.push([room, new Shutter(q.x, q.y, vert ? 'v' : 'h', () => G.area.arenaOn === room)]);
        }
      }
    }
    { const F = spec.fixed ? spec.fixed(h) : [], by = {}; for (const [n, e] of F) (by[n] = by[n] || []).push(e); for (const n of names) for (const e of donjonEnts(spec, OV, n, (by[n] || []).concat(donjonPiecesOf(spec, n, h)), 'fixed', h)) list.push([idx(n), e]); }
    placeFixed(this, list);
    const heartRoom = spec.rooms.prison ? 'prison' : spec.boss, heartY = spec.rooms.prison ? 190 : spec.heartY || 170;
    if (SAVE[spec.bossFlag] && !SAVE[spec.heartFlag]) { const p = h.pos(heartRoom, 240, heartY); placeFixed(this, [[idx(heartRoom), Object.assign(new HeartContainer(p.x, p.y), { flag: spec.heartFlag })]]); }
    if (spec.rooms.prison) placeFixed(this, [[idx('prison'), h.mk(Brazier, 'prison', 8, 5)], [idx('prison'), h.mk(Brazier, 'prison', 21, 5)]]);
    for (const r of this.rooms.list) spawnRoom(this, r);
    // matériau du boss pas encore ramassé : il attend toujours là où le boss est tombé
    for (const [cls, b] of Object.entries(SAVE.bossLoot || {})) if (b.area === spec.id && !SAVE['bossMat_' + cls]) this.ents.push(new BossLoot(b.x, b.y, b.mat, cls, b.room));
    // petites clés : clés ramassées − portes ouvertes = clés en poche (répare les sauvegardes d'avant la v7, dont les coffres étaient déjà ouverts)
    const got = this.ents.filter(e => ((e instanceof Chest || e instanceof DiveSpot) && e.give === 'key' || e instanceof KeyPickup) && SAVE[e.flag]).length;
    const used = this.ents.filter(e => e instanceof KeyDoor && SAVE[e.flag]).length;
    SAVE.keysBy = SAVE.keysBy || {}; if ((SAVE.keysBy[spec.id] || 0) < got - used) { SAVE.keysBy[spec.id] = got - used; persist(); }
  };
  // le cœur de fin de boss
  const bossAr = A.arenas[idx(spec.boss)];
  if (bossAr && !bossAr.onClear) bossAr.onClear = G => { const pr = !!spec.rooms.prison, p = h.pos(pr ? 'prison' : spec.boss, 240, pr ? 190 : spec.heartY || 170); const hc = Object.assign(new HeartContainer(p.x, p.y), { flag: spec.heartFlag }); hc.room = idx(pr ? 'prison' : spec.boss); G.area.ents.push(hc); if (pr) { SFX.gate && SFX.gate(); G.say([{ who: 'Lumi', text: 'La grille du fond s\'est levée ! Vite, là-haut !' }]); } };
  const st = h.at(spec.entry, 14, 12);
  A.start = { x: st.x + 8, y: st.y, dir: 'up' };
  A.exits = { E: G => { const z = G.areas[spec.zone]; G.enter(spec.zone, z.fromDungeon); } };
  A.name = spec.name; A.dark = spec.dark != null ? spec.dark : 0.3;
  A.h = h; A.spec = spec; A.doorsList = doors; // l'Atelier Donjons lit le plan d'origine
  if (spec.after) spec.after(A, h);
  return A;
}
// arène standard : les ennemis de la salle, puis un coffre apparaît
const arenaStd = (flag) => ({ flag });
const bossArena = (flag, label) => ({ flag, onStart(G) { const b = G.area.ents.find(e => e.isBoss && e.room === G.room); if (b) b.wake(G); G.banner = { text: label, t: 2.2 }; } });
