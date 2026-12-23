// ---------- cartes composées (outil tools/carte) ----------
// assets/cartes/index.json liste les cartes ; chaque carte : assets/cartes/<id>/carte.json + son fond (image ×2).
// Une carte composée remplace le décor d'une zone (fond, collisions, portes, sorties, objets posés) ;
// si la zone existe déjà dans le code, ses PNJ, monstres et quêtes restent.
const CARTES = {};
const CARTE_FTS = 4; // collisions fines : un carré de 4 px
function loadCartes() {
  return fetch(`assets/cartes/index.json?v=${VERSION}`).then(r => r.ok ? r.json() : []).catch(() => [])
    .then(ids => Promise.all(ids.map(id => fetch(`assets/cartes/${id}/carte.json?v=${VERSION}`).then(r => r.json()).then(C => {
      CARTES[id] = C;
      const jobs = [loadImage('carte_' + id, `assets/cartes/${id}/${C.fond}?v=${VERSION}`)], seen = new Set();
      for (const src of [...(C.objets || []).map(o => o.src), ...(C.items || []).filter(it => it.type === 'rocher' && it.img).map(it => it.img), ...(C.ponts || []).flatMap(p => [p.bg, p.fg, p.leve, ...(p.chute || [])])]) if (src && !seen.has(src)) { seen.add(src); jobs.push(loadImage('cobj_' + src, `${src}?v=${VERSION}`)); }
      return Promise.all(jobs);
    }).catch(e => console.warn('carte illisible', id, e)))));
}

// un objet posé (bâtiment, arbre, rocher) : trié à sa ligne de pied, transparent quand on passe derrière
// la ligne de pied peut être brisée (o.pied) : le tri se fait à la hauteur de la ligne sous le héros
function carteFootY(o, x) {
  const P = o.pied && o.pied.length >= 2 ? o.pied : null; if (!P) return o.base;
  let best = -Infinity, near = null, nd = Infinity;
  for (let i = 0; i < P.length - 1; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[i + 1];
    if (x >= Math.min(x0, x1) && x <= Math.max(x0, x1)) best = Math.max(best, x1 === x0 ? Math.max(y0, y1) : y0 + (y1 - y0) * (x - x0) / (x1 - x0));
  }
  if (best > -Infinity) return best;
  for (const [px, py] of P) { const d = Math.abs(px - x); if (d < nd) { nd = d; near = py; } }
  return near;
}
const hexRgba = h => { const c = (h || '#ffd27a').replace('#', ''); return `rgba(${parseInt(c.slice(0, 2), 16)},${parseInt(c.slice(2, 4), 16)},${parseInt(c.slice(4, 6), 16)},`; };
// rocher à exploser posé dans l'atelier : il bouche le passage, un pétard le fait sauter (pour de bon), il disparaît
class CarteRock extends SecretRock {
  constructor(x, y, flag, k = 1, img, s = 0.5) { super(x, y, null); this.flag = flag; this.k = k; this.img = img; this.s = s; const im = img && IMG['cobj_' + img]; this.w = im ? Math.round(im.width * s * k * 0.85) : 30 * k; this.h = im ? Math.max(14 * k, Math.round(im.height * s * k * 0.35)) : 14 * k; this.blastR = Math.max(30 * k, this.w / 2 + 12); } // image importée dans l'atelier, sinon le rocher fendu
  update(dt) { this.t += dt; }
  draw() {
    if (this.open) return;
    const im = this.img && IMG['cobj_' + this.img];
    if (im) { const w = im.width * this.s * this.k, h = im.height * this.s * this.k; ctx.drawImage(im, half(this.x - w / 2), half(this.y - h), w, h); }
    else if (!decoImg('secretrock', this.x, this.y, 1.3 * this.k, 2)) R(half(this.x - this.w / 2), half(this.y - this.h * 2), this.w, this.h * 2, '#5a5468');
    if (Flies.pow() >= 2 && Math.floor(this.t * 2) % 2) R(half(this.x - 2), half(this.y - 18 * this.k), 2, 2, '#ffe27a');
  }
}
// porte d'atelier vers une grotte secrète : l'entrée est peinte sur le fond, on y entre en montant
class CaveDoor {
  constructor(x, y, cave) { this.x = x; this.y = y; this.cave = cave; this.ghost = true; }
  update(dt, G) {
    const P = G.player;
    if (G.state === 'play' && P.dir === 'up' && Input.dy < -0.3 && Math.abs(P.x - this.x) < 10 && P.y > this.y - 6 && P.y < this.y + 10) { SFX.door(); const back = { x: this.x, y: this.y + 14, dir: 'down' }; G.areas[this.cave].back = { area: G.area.id, pos: back }; G.fadeTo(() => G.enter(this.cave, G.areas[this.cave].start)); }
  }
  draw() {}
}
class CarteObj {
  constructor(o) {
    this.o = o; this.x = o.x + o.w * o.s / 2; this.y = o.base; this.a = 1;
    if (o.lumiere) { const L = o.lumiere; this.light = { r: L.r || 48, c: hexRgba(L.c), flick: L.flick ? 2 : 0, warm: true }; this.lightPos = [L.x, L.y + 6]; } // lanterne posée dans l'atelier
  }
  update(dt, G) {
    const o = this.o, P = G.player; if (!P) return;
    const fy = carteFootY(o, P.x); this.y = fy; // (plus de transparence quand on passe derrière : l'ordre de dessin suffit)
  }
  draw() {
    const o = this.o, im = IMG['cobj_' + o.src]; if (!im) return;
    const w = o.w * o.s, h = o.h * o.s;
    ctx.globalAlpha = this.a;
    if (o.flip) { ctx.save(); ctx.translate(o.x + w, o.y); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, w, h); ctx.restore(); }
    else ctx.drawImage(im, o.x, o.y, w, h);
    ctx.globalAlpha = 1;
  }
}

// ---------- fumée de cheminée procédurale (cartoon) : jamais deux bouffées pareilles ----------
// chaque bouffée = un nuage de 2 à 4 boules, blanc ombré lavande, contour doux ; elle naît petite,
// gonfle en montant en se balançant, puis rétrécit et disparaît. o.taille (1 = normal), o.vent (-1 gauche … 1 droite)
const FUMEE_PAL = { w: '#fbf8ff', l: '#dcd6ea', m: '#b9b2cc', o: '#7f7896' };
class Fumee {
  constructor(x, y, o = {}) { this.x = this.fx = x; this.y = this.fy = y; this.k = o.taille || 1; this.vent = o.vent || 0; this.puffs = []; this.next = Math.random() * 1.2; this.ghost = false; this.warm = 0; for (let i = 0; i < 3; i++) this.update(0.6); }
  spawn() {
    const k = this.k, n = 2 + Math.floor(Math.random() * 3), lobes = [{ dx: 0, dy: 0, r: 1 }];
    for (let i = 1; i < n; i++) { const a = (i / n) * Math.PI * 2 + Math.random() * 0.8; lobes.push({ dx: Math.cos(a) * (0.45 + Math.random() * 0.25), dy: Math.sin(a) * 0.3 + 0.15, r: 0.55 + Math.random() * 0.2 }); }
    this.puffs.push({ age: 0, life: 2.8 + Math.random() * 1.2, r: (4.2 + Math.random() * 2) * k, rise: (28 + Math.random() * 10) * k, sway: (1 + Math.random() * 2) * k, ph: Math.random() * 6.28, lobes });
  }
  update(dt) {
    this.next -= dt; if (this.next <= 0) { if (!this.on || this.on()) this.spawn(); this.next = 1.3 + Math.random() * 0.9; }
    for (const p of this.puffs) p.age += dt;
    this.puffs = this.puffs.filter(p => p.age < p.life);
  }
  draw(g = ctx) { for (const p of this.puffs) fumeePuff(g, this, p); }
}
function fumeePuff(g, F, p) {
  const t = p.age / p.life, sz = t < 0.7 ? Math.sin(t / 0.7 * Math.PI / 2) : Math.cos((t - 0.7) / 0.3 * Math.PI / 2), r = 0.9 + sz * p.r; if (r < 1) return;
  const cx = F.fx + Math.sin(t * Math.PI * 1.5 + p.ph) * p.sway + F.vent * t * t * 16 * F.k, cy = F.fy - t * p.rise; // fx/fy : la cheminée (y sert au tri)
  const L = p.lobes.map(l => ({ x: cx + l.dx * r, y: cy + l.dy * r, r: r * l.r })), R = Math.ceil(r * 1.9) + 2, x0 = Math.round(cx) - R, y0 = Math.round(cy) - R, N = R * 2 + 1;
  const m = new Array(N * N).fill(null);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const px = x0 + i + 0.5, py = y0 + j + 0.5; let best = null, bd = 0;
    for (const l of L) { const d = Math.hypot(px - l.x, py - l.y) / l.r; if (d <= 1 && (!best || l.y + l.r * 0.3 > best.y + best.r * 0.3)) { best = l; bd = d; } }
    if (!best) continue;
    const sh = ((px - best.x) + (py - best.y)) / (best.r * 1.414);
    m[j * N + i] = sh > 0.35 && bd > 0.45 ? 'm' : sh > 0.05 && bd > 0.55 ? 'l' : 'w';
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let c = m[j * N + i];
    if (!c) { if ((i > 0 && m[j * N + i - 1]) || (i < N - 1 && m[j * N + i + 1]) || (j > 0 && m[(j - 1) * N + i]) || (j < N - 1 && m[(j + 1) * N + i])) c = 'o'; else continue; }
    g.fillStyle = FUMEE_PAL[c]; g.fillRect(x0 + i, y0 + j, 1, 1);
  }
}

// ---------- pont-levis ----------
// fermé : l'image du pont levé (leve), la zone reste de l'eau.
// ouvert (SAVE[drapeau]) : le tablier (bg) passe sous le héros, les piliers (fg) par-dessus ; la zone devient praticable.
// À l'ouverture sur place, le tablier s'abaisse depuis sa charnière.
const pontOpen = p => !p.drapeau || !!SAVE[p.drapeau];
class PontBg {
  constructor(p) { this.p = p; this.ground = true; this.x = p.x + p.w * p.s / 2; this.y = p.y; this.k = pontOpen(p) ? 1 : 0; this.anim = false; }
  update(dt, G) {
    const p = this.p, P = G.player, A = G.area;
    // à la nage, on passe sous le pont ouvert : le tablier se dessine par-dessus le héros
    // et ses cases restent de l'eau pour qui y entre en nageant (on ne grimpe pas sur le tablier depuis l'eau)
    if (P && p.zone && A.ponts) {
      const z = p.zone, tx = Math.floor(P.x / TS), ty = Math.floor((P.y - 2) / TS), inZ = pontOpen(p) && tx >= z.tx && tx < z.tx + z.tw && ty >= z.ty && ty < z.ty + z.th;
      if (inZ && !this.inZ) A.pontUnder = !!this.wasSwim; else if (!inZ && this.inZ) A.pontUnder = false;
      this.inZ = inZ; if (!inZ) this.wasSwim = P.swimming;
      const under = pontOpen(p) && (P.swimming || (inZ && A.pontUnder));
      this.ground = !under; this.y = under ? 1e9 - 1 : p.y;
    }
    if (!this.cut) this.step(dt, G);
  }
  // l'ouverture : avec les images de chute (p.chute), le pont tombe en accélérant, claque sur l'eau et rebondit ;
  // sinon le tablier s'allonge depuis sa charnière
  step(dt, G) {
    const p = this.p; if (!pontOpen(p) || this.k >= 1) return;
    if (!this.anim) { this.anim = true; this.t = 0; this.hit = 0; SFX.gate(); }
    this.t += dt;
    if (p.chute && p.chute.length) {
      const seq = this.seq(), end = seq.reduce((s, f) => s + f[1], 0); let acc = 0;
      for (const [k, d, fx] of seq) { if (this.t < acc + d) { if (fx && this.hit < fx) { this.hit = fx; this.impact(G, fx); } break; } acc += d; }
      G.shake = Math.max(G.shake || 0, this.t < 1 ? 0.03 : 0);
      if (this.t >= end) { this.k = 1; this.anim = false; } else this.k = Math.min(0.99, this.t / end);
      return;
    }
    this.k = Math.min(1, this.k + dt / 1.6); G.shake = Math.max(G.shake || 0, 0.06);
    if (this.k >= 1) { this.anim = false; this.impact(G, 1); }
  }
  seq() { // [image, durée, choc] : de plus en plus vite, choc, petit rebond, posé
    const c = this.p.chute; return [['leve', 0.25], [c[0], 0.15], [c[1], 0.085], [c[2], 0.045], ['bg', 0.08, 1], [c[2], 0.035], ['bg', 0.175, 2]]; // 2× plus rapide (≈ 0,8 s)
  }
  frameNow() { if (this.k >= 1) return 'bg'; let acc = 0; for (const [k, d] of this.seq()) { if (this.t < acc + d) return k; acc += d; } return 'bg'; }
  impact(G, n) {
    const p = this.p, z = p.zone, x = z ? (z.tx + z.tw / 2) * TS : this.x, y = z ? (z.ty + z.th) * TS : p.y + p.h * p.s * 0.75;
    if (n === 1) { SFX.door(); SFX.splash && SFX.splash(); G.shake = 0.45; G.parts.burst(x, y, 26, { c: ['#cfe0ff', '#fff', '#8fc8ff'], life: 0.7, r: 2, up: 70, g: 220 }); G.parts.burst(x, y - 4, 12, { c: ['#8a6a4a', '#b08a5a', '#d8c39a'], life: 0.5, r: 1.5, up: 30 }); }
    else { G.shake = 0.15; G.parts.burst(x, y, 8, { c: ['#cfe0ff', '#fff'], life: 0.4, r: 1.5, up: 30 }); }
  }
  draw() {
    const p = this.p;
    if (p.chute && p.chute.length && this.k < 1 && this.anim) { const f = this.frameNow(), src = f === 'leve' ? p.leve : f === 'bg' ? p.bg : f, im = src && IMG['cobj_' + src]; if (im) ctx.drawImage(im, p.x, p.y, p.w * p.s, p.h * p.s); return; }
    const im = p.leve && IMG['cobj_' + p.leve];
    if (im && this.k < 1) { ctx.globalAlpha = p.chute ? 1 : 1 - this.k; ctx.drawImage(im, p.x, p.y, p.w * p.s, p.h * p.s); ctx.globalAlpha = 1; if (p.chute) return; }
    pontDraw(p, p.bg, this.k);
  }
}
// la cible touchée : la caméra glisse jusqu'au pont, il tombe, puis on revient au héros et on parle
function pontCutscene(G, bg, after) {
  const P = G.player, p = bg.p, from = { x: P.x, y: P.y - 12 }, to = { x: p.x + p.w * p.s / 2, y: p.y + p.h * p.s / 2 }, e = k => k * k * (3 - 2 * k);
  bg.cut = true; G.camFocus = { ...from };
  const pan = Math.min(1.2, 0.4 + Math.hypot(to.x - from.x, to.y - from.y) / 300);
  G.cut = { t: 0, fallEnd: 0,
    update: dt => { const c = G.cut; c.t += dt; G.parts.update(dt);
      if (c.t < pan) { const k = e(c.t / pan); G.camFocus = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k }; }
      else if (bg.k < 1) bg.step(dt, G);
      else { c.fallEnd = c.fallEnd || c.t; const u = c.t - c.fallEnd - 0.6; if (u > 0) { const k = e(Math.min(1, u / pan)); G.camFocus = { x: to.x + (from.x - to.x) * k, y: to.y + (from.y - to.y) * k }; if (u >= pan) { G.cut = null; G.camFocus = null; G.state = 'play'; bg.cut = false; if (after) after(); return; } } }
      if (G.shake > 0) G.shake -= dt; G.updateCam(); },
    draw: () => {} };
  G.state = 'cut';
}
class PontFg {
  constructor(bg) { this.bg = bg; this.p = bg.p; this.x = bg.x; this.y = 1e9; } // devant le héros, ou selon sa ligne de pied
  update(dt, G) { const P = G.player; this.y = this.p.pied && P && !P.swimming ? carteFootY(this.p, P.x) : 1e9; } // à la nage, tout le pont passe par-dessus
  draw() {
    const bg = this.bg, p = this.p;
    if (p.chute && p.chute.length) { if (bg.k >= 1 || (bg.anim && bg.frameNow() === 'bg')) pontDraw(p, p.fg, 1); return; } // avec la chute : piliers en même temps que le tablier, sans fondu
    if (bg.k > 0.85) { ctx.globalAlpha = (bg.k - 0.85) / 0.15; pontDraw(p, p.fg, 1); ctx.globalAlpha = 1; }
  }
}
function pontDraw(p, src, k) {
  const im = src && IMG['cobj_' + src]; if (!im || k <= 0) return;
  const w = p.w * p.s, h = p.h * p.s, side = p.charniere || 'droite', e = k * k * (3 - 2 * k);
  ctx.save();
  if (side === 'droite' || side === 'gauche') { const ww = w * e, x = side === 'droite' ? p.x + w - ww : p.x; ctx.drawImage(im, side === 'droite' ? im.width * (1 - e) : 0, 0, im.width * e, im.height, x, p.y, ww, h); }
  else { const hh = h * e, y = side === 'bas' ? p.y + h - hh : p.y; ctx.drawImage(im, 0, side === 'bas' ? im.height * (1 - e) : 0, im.width, im.height * e, p.x, y, w, hh); }
  ctx.restore();
}
function pontSync(A, C) { // les cases du pont : praticables quand il est ouvert
  const g = A.g;
  for (const p of C.ponts || []) { const z = p.zone; if (!z) continue; for (let ty = z.ty; ty < z.ty + z.th; ty++) for (let tx = z.tx; tx < z.tx + z.tw; tx++) if (g[ty] && g[ty][tx] != null) g[ty][tx] = pontOpen(p) ? 'b' : C.grille[ty][tx]; }
  A.fine = carteFine(C, g);
}

function inPoly(px, py, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c; }
  return c;
}
// grille fine : le sol peint du fond (cases de 16) puis les polygones des objets
function carteFine(C, g) {
  const k = TS / CARTE_FTS, F = [];
  for (let y = 0; y < g.length * k; y++) { let row = ''; for (let x = 0; x < g[0].length * k; x++) { const t = g[Math.floor(y / k)][Math.floor(x / k)]; row += SOLID.has(t) ? t : '.'; } F.push(row.split('')); }
  for (const o of [...(C.objets || []), ...(C.ponts || [])]) { // objets et ponts (piliers) : leurs collisions
    if (!o.poly || o.poly.length < 3) continue;
    const xs = o.poly.map(p => p[0]), ys = o.poly.map(p => p[1]);
    for (let cy = Math.max(0, Math.floor(Math.min(...ys) / CARTE_FTS)); cy <= Math.min(F.length - 1, Math.floor(Math.max(...ys) / CARTE_FTS)); cy++)
      for (let cx = Math.max(0, Math.floor(Math.min(...xs) / CARTE_FTS)); cx <= Math.min(F[0].length - 1, Math.floor(Math.max(...xs) / CARTE_FTS)); cx++)
        if (inPoly((cx + 0.5) * CARTE_FTS, (cy + 0.5) * CARTE_FTS, o.poly)) F[cy][cx] = '#';
  }
  // le seuil des portes reste toujours accessible, même si une collision d'objet le recouvre
  for (const d of C.portes || []) for (let cy = Math.floor((d.y - 6) / CARTE_FTS); cy <= Math.floor((d.y + 10) / CARTE_FTS); cy++) for (let cx = Math.floor((d.x - 8) / CARTE_FTS); cx < Math.ceil((d.x + 8) / CARTE_FTS); cx++) if (F[cy] && F[cy][cx] === '#') F[cy][cx] = '.';
  return F.map(r => r.join(''));
}

function carteArea(C, old) {
  const backExit = old && old.secret && old.exits && old.exits.D; // grotte secrète : la sortie ramène là d'où l'on vient
  // Lac : les gros rochers posés au défilé ouest forment l'éboulement à faire sauter (ni décor ni collision fixes)
  if (C.id === 'lac' && !C.eboulement) { C.eboulement = (C.objets || []).filter(o => /secretrock/.test(o.src) && o.x < 10 * TS); C.objets = (C.objets || []).filter(o => !C.eboulement.includes(o)); }
  const g = C.grille.map(r => r.split(''));
  // une porte vers un donjon (temple, tour…) : comme les anciennes cartes, une case de sortie au seuil
  const dDoors = (C.portes || []).filter(p => CARTE_DONJONS[p.vers]);
  for (const p of dDoors) { const ch = CARTE_DONJONS[p.vers], ty = Math.floor(p.y / TS); for (let tx = Math.floor((p.x - 8) / TS); tx <= Math.floor((p.x + 8) / TS); tx++) if (g[ty] && g[ty][tx] != null && !SOLID.has(g[ty][tx])) g[ty][tx] = ch; }
  (C.sorties || []).forEach((s, i) => { const ch = String(i + 1); for (let ty = s.ty; ty < s.ty + s.th; ty++) for (let tx = s.tx; tx < s.tx + s.tw; tx++) if (g[ty] && g[ty][tx] != null) g[ty][tx] = ch; });
  let A;
  if (old) { A = old; A.g = g; A.cols = g[0].length; A.rows = g.length; A.w = A.cols * TS; A.h = A.rows * TS; }
  else A = zoneArea(C.id, g, 'collines', { name: C.name || C.id, dark: C.dark });
  if (C.name) A.name = C.name;
  if (C.dark != null) A.carteDark = C.dark; // niveau de nuit réglé dans l'atelier
  if (C.id === 'camp' && typeof CAMP_FIRE !== 'undefined') { const f = (C.objets || []).find(o => /fire|feu/i.test(o.src)); if (f) { CAMP_FIRE.x = f.x + f.w * f.s / 2; CAMP_FIRE.y = f.base - 8; if (old) old.dawn = { x: CAMP_FIRE.x, y: CAMP_FIRE.y + 40, dir: 'up' }; } } // le feu de camp posé dans l'atelier
  A.paint = 'carte_' + C.id; A.paintSrc = `assets/cartes/${C.id}/${C.fond}?v=${VERSION}`; A.bushSpots = []; A.props = [];
  A.fine = carteFine(C, g); A.fineTS = CARTE_FTS;
  A.syncTiles = () => pontSync(A, C); // appelé par la cible du pont-levis
  A.ponts = C.ponts || []; A.pontUnder = false;
  if (A.ponts.length) { const base = Area.prototype.tile; A.tile = function (tx, ty) { const t = base.call(this, tx, ty); if (t === 'b' && this.pontUnder && this.ponts.some(p => p.zone && tx >= p.zone.tx && tx < p.zone.tx + p.zone.tw && ty >= p.zone.ty && ty < p.zone.ty + p.zone.th)) return '~'; return t; }; } // sous le pont, c'est de l'eau
  pontSync(A, C);
  for (const a of C.arrivees || []) ZONE_ARRIVE[a.nom] = { x: a.x, y: a.y, dir: a.dir || 'down' };
  const dep = (C.arrivees || []).find(a => a.nom === C.depart) || (C.arrivees || [])[0];
  if (dep) A.start = { x: dep.x, y: dep.y, dir: dep.dir || 'down' };
  A.exits = {};
  (C.sorties || []).forEach((s, i) => { A.exits[String(i + 1)] = backExit || (G => G.enter(s.vers, ZONE_ARRIVE[s.arrivee] || (G.areas[s.vers] && G.areas[s.vers].start))); });
  if (backExit) A.exits.D = backExit;
  for (const p of dDoors) { A.exits[CARTE_DONJONS[p.vers]] = G => G.enter(p.vers, G.areas[p.vers].start); A.fromDungeon = { x: p.x, y: p.y + 20, dir: 'down' }; } // en ressortant du donjon : devant sa porte
  // une porte vers une maison que la zone avait déjà garde ses conditions (maison à louer, partie au camping…)
  const oldH = (old && old.houses) || [], lockOf = id => { const h = oldH.find(h => h.id === id); return h && h.o && h.o.locked; };
  if ((C.portes || []).length || !old) A.houses = (C.portes || []).filter(p => p.vers && !/^phare/.test(p.vers) && !/^grotte_/.test(p.vers) && !CARTE_DONJONS[p.vers]).map(p => ({ id: p.vers, x: p.x, y: p.y, o: { w: p.w || 3, d: 1, painted: true, locked: p.ferme ? () => p.ferme : lockOf(p.vers) || CARTE_LOCKS[p.vers] || null } }));
  const sp0 = old && old.spawn;
  if (old) A.afterSpawn = () => carteRecale(A, C); // après les apparitions du monde et des quêtes (game.js)
  A.spawn = function () {
    if (sp0) sp0.call(this); else this.ents = [];
    const ownDoors = (C.portes || []).length || !old; // sans portes dans la carte, la zone garde les siennes (mobile-homes du camping)
    this.ents = this.ents.filter(e => !(e instanceof Overhead) && !(ownDoors && e.isHouse) && !(typeof PaintedBridge !== 'undefined' && e instanceof PaintedBridge));
    pontSync(this, C);
    const caves = (C.portes || []).filter(p => /^grotte_/.test(p.vers) && G.areas[p.vers]);
    for (const p of caves) this.ents.push(new CaveDoor(p.x, p.y, p.vers));
    for (const p of C.ponts || []) { const bg = new PontBg(p); this.ents.push(bg, new PontFg(bg)); }
    if (ownDoors) for (const h of this.houses) this.ents.push(Object.assign(new House(h.x, h.y, Object.assign({ interior: h.id }, h.o)), { hid: h.id }));
    for (const o of C.objets || []) this.ents.push(new CarteObj(o));
    for (const o of C.objets || []) if (o.texte) this.ents.push(Object.assign(new Sign(o.x + o.w * o.s / 2, o.base, o.texte.split(/\n\s*\n/).map(t => ({ text: t.trim() })).filter(l => l.text)), { ghost: true, carteSign: true })); // pancarte de l'atelier : on lit son texte

    const nItems = this.ents.length;
    for (const it of C.items || []) {
      if (it.type === 'coffre') this.ents.push(new Chest(it.x, it.y, { flag: it.id || ('c_' + C.id + '_' + it.x + '_' + it.y), give: it.contenu || 'money' }));
      else if (it.type === 'pot') this.ents.push(new Pot(it.x, it.y));
      else if (it.type === 'buisson') this.ents.push(new Bush(it.x, it.y));
      else if (it.type === 'fumee') { const F = Object.assign(new Fumee(it.x, it.y, it), { y: 1e9 - 5 }), h = it.maison && this.houses.find(h => h.id === it.maison); if (h && h.o.locked) F.on = () => !h.o.locked(); if (F.on && !F.on()) F.puffs = []; this.ents.push(F); } // au-dessus des toits ; pas de fumée dans une maison vide (fermée)
      else if (it.type === 'rocher') { const d = (C.portes || []).filter(p => /^grotte_/.test(p.vers)).sort((a, b) => Math.hypot(a.x - it.x, a.y - it.y) - Math.hypot(b.x - it.x, b.y - it.y))[0], near = d && Math.hypot(d.x - it.x, d.y - it.y) < 120; this.ents.push(new CarteRock(it.x, it.y, near ? 'open_' + d.vers : 'rocher_' + C.id + '_' + it.x + '_' + it.y, it.taille || 1, it.img, it.s)); }
      else if (it.type === 'panneau') this.ents.push(new Sign(it.x, it.y, [{ text: it.texte || '…' }], it.style));
    }
    for (let i = nItems; i < this.ents.length; i++) this.ents[i].carteItem = true; // posés dans l'atelier : déjà à la bonne place
  };
  return A;
}
// les éléments que la zone posait pour l'ancienne carte peinte : on les accorde au nouveau décor
function carteRecale(A, C) {
  const caves = (C.portes || []).filter(p => /^grotte_/.test(p.vers)).map(p => p.vers);
  if (caves.length) A.ents = A.ents.filter(e => !(e instanceof SecretRock && !(e instanceof CarteRock) && caves.includes(e.cave))); // l'ancien rocher codé en dur : la porte et le rocher de l'atelier le remplacent
  if (C.id === 'lac') carteRecaleLac(A, C);
  if (C.id === 'pres') carteRecalePres(A, C);
  if (C.id === 'dunes') carteRecaleDunes(A, C);
  if (C.id === 'foret') carteRecaleForet(A, C);
  if (C.id === 'oree') carteRecaleOree(A, C);
  if (C.id === 'montagne') { carteRemap(A, 64, 48, e => e instanceof Entrance || (e instanceof Decor && e.kind === 'rocks')); carteMontagne(A); }
  if (C.id === 'col') carteRemap(A, 40, 30);
  if (/^grotte_/.test(C.id) && C.id !== 'grotte_mer') carteRemap(A, 26, 12, e => typeof Brazier !== 'undefined' && e instanceof Brazier); // grotte peinte : coffres, pots et stèle remis à l'échelle (la lumière est peinte)
  const signs = (C.objets || []).filter(o => /pancarte|panneau|sign/i.test(o.src) && !o.texte), told = (C.objets || []).filter(o => o.texte);
  if ((C.objets || []).some(o => o.lumiere)) A.ents = A.ents.filter(e => !(typeof LightSpot !== 'undefined' && e instanceof LightSpot)); // les lanternes posées remplacent les lumières invisibles de l'ancienne carte
  for (const e of A.ents) {
    if (typeof Target !== 'undefined' && e instanceof Target && !e.pontWrapped) { const bg = A.ents.find(b => b instanceof PontBg && b.p.drapeau === e.flag); if (bg) { const orig = e.onHit; e.pontWrapped = true; e.onHit = G => { G.area.syncTiles(); pontCutscene(G, bg, () => orig && orig(G)); }; } } // le pont tombe avant les bulles
    if ((typeof Target !== 'undefined' && e instanceof Target) || (typeof Relay !== 'undefined' && e instanceof Relay)) e.ghost = false; // plus peints sur le fond : on les dessine
    if (e instanceof Sign && !e.carteSign && told.some(o => Math.hypot(o.x + o.w * o.s / 2 - e.x, o.base - e.y) < 48)) { e.dead = true; continue; } // la pancarte a son propre texte
    if (e instanceof Sign && e.ghost && !e.carteSign) { let best = null, bd = 48; for (const o of signs) { const d = Math.hypot(o.x + o.w * o.s / 2 - e.x, o.base - e.y); if (d < bd) { bd = d; best = o; } } if (best) { e.x = best.x + best.w * best.s / 2; e.y = best.base; } else e.dead = true; } // panneau peint sur l'ancien fond sans pancarte posée : il disparaît
    if (typeof ClockTower !== 'undefined' && e instanceof ClockTower) { const t = (C.objets || []).find(o => o.cadran); if (t) { const ix = t.flip ? t.w - t.cadran[0] : t.cadran[0]; e.dial = [Math.round((t.x + ix * t.s - e.x) * 2), Math.round((t.y + t.cadran[1] * t.s - e.y) * 2)]; } } // le cadran animé sur celui de la tour posée
    if (typeof CrowNest !== 'undefined' && e instanceof CrowNest) { let best = null, bd = 64; for (const o of C.objets || []) { if (!/arbre|tree|oak|pine|chene|sapin/i.test(o.src)) continue; const d = Math.abs(o.x + o.w * o.s / 2 - e.x) + Math.abs(o.base - e.gy) * 0.5; if (d < bd) { bd = d; best = o; } } if (best) { const dx = best.x + best.w * best.s / 2 - e.x, dy = best.base - 3 - e.gy; e.x += dx; e.gy += dy; e.y += dy; } } // le nid suit son arbre
    // le phare (Côte) : sa porte à quête, son gardien et sa lanterne suivent le phare posé dans l'atelier
    const ph = (C.portes || []).find(p => /^phare/.test(p.vers)), po = ph && (C.objets || []).find(o => /phare/i.test(o.src));
    if (ph && typeof LighthouseDoor !== 'undefined' && e instanceof LighthouseDoor) { e.x = ph.x; e.y = ph.y - 8; PHARE_SORTIE = { x: ph.x, y: ph.y + 12, dir: 'down' }; }
    if (ph && e instanceof NPC && e.o && e.o.look === 'gardien') { e.x = ph.x + 30; e.y = ph.y + 22; }
    if (po && typeof LightSpot !== 'undefined' && e instanceof LightSpot && e.light && e.light.oy) { const cx = po.x + po.w * po.s / 2, ly = po.y + po.h * po.s * 0.16; e.x = cx; e.y = po.base; e.lightPos = [cx, ly]; }
    if (typeof PromoFlag !== 'undefined' && e instanceof PromoFlag) { const d = (C.portes || []).find(p => p.vers === e.shop); if (d) { e.x = d.x + 16; e.y = d.y + 6; } }
  }
}
// portes de l'atelier qui mènent à un donjon : la lettre de leur case de sortie
const CARTE_DONJONS = { cave: 'G', bois: 'H', mines: 'J', temple: 'M', tower: 'N', castle: 'O' };
// portes de l'atelier dont l'ouverture dépend de la partie
const CARTE_LOCKS = { horloge: () => SAVE.cleTour ? null : 'La porte de la tour-horloge est fermée à clé. Anselme, l\'ancien horloger, avait la clé.' };
let PHARE_SORTIE = null;
// déplace sur la case libre la plus proche (herbe ou chemin) ce qui se retrouve dans l'eau ou les arbres du nouveau décor
function carteFree(A, x, y) {
  const bad = t => !t || SOLID.has(t) || t === '~' || /[0-9A-Z]/.test(t);
  if (!bad(A.tile(Math.floor(x / TS), Math.floor(y / TS)))) return [x, y];
  const tx0 = Math.floor(x / TS), ty0 = Math.floor(y / TS);
  for (let r = 1; r < 16; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; if (!bad(A.tile(tx0 + dx, ty0 + dy))) return [(tx0 + dx) * TS + 8, (ty0 + dy) * TS + 12]; }
  return [x, y];
}
// les Prés du Lac peints : le bassin du concours de pêche, son îlot (coffre, poteau du grappin) et le passeur
function carteRecalePres(A, C) {
  const keep = [];
  for (const e of A.ents) {
    if (e instanceof Post) continue;
    if (e instanceof Chest && e.flag === 'hp_ilot_pres') { e.x = 468; e.y = 286; }
    else if (typeof LostFirefly !== 'undefined' && e instanceof LostFirefly && e.id === 'f_i1') { e.x = 476; e.y = 298; }
    else if (e instanceof NPC && e.o && e.o.look === 'hugo') { e.x = 351; e.y = 274; }
    else if (!e.ghost && !e.isHouse && !(e instanceof CarteObj)) { const [x, y] = carteFree(A, e.x, e.y); e.x = x; e.y = y; if (e.sx != null) { e.sx = x; e.sy = y; } }
    keep.push(e);
  }
  A.ents = keep;
  A.ents.push(new Post(488, 398), new Post(488, 292)); // le grappin : de la rive sud à l'îlot (et retour)
}
// case libre (herbe ou chemin) la plus proche de (x, y) où rien d'autre n'est déjà posé
function carteSpot(A, x, y, taken, avoid = []) {
  const bad = t => !t || SOLID.has(t) || t === '~' || /[0-9A-Z]/.test(t), tx0 = Math.floor(x / TS), ty0 = Math.floor(y / TS);
  for (let r = 0; r < 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || bad(A.tile(tx0 + dx, ty0 + dy))) continue;
    const px = r ? (tx0 + dx) * TS + 8 : x, py = r ? (ty0 + dy) * TS + 12 : y;
    if (A.fine && blocked(A, { x: px - 6, y: py - 8, w: 12, h: 8 }, null, { noEnts: true })) continue; // eau ou décor peint (collisions fines)
    if (!taken.some(q => !q.isHouse && !(q instanceof CarteObj) && Math.hypot(q.x - px, q.y - py) < 14) && !avoid.some(a => Math.hypot(a.x - px, a.y - py) < a.r)) return [px, py];
  }
  return carteFree(A, x, y);
}
// zone refaite dans l'atelier à une autre taille : ce que posait l'ancienne carte (bêtes, cueillettes, PNJ, borne de voyage…) est ramené à l'échelle sur des cases libres
function carteRemap(A, oldCols, oldRows, drop = () => false) {
  const keep = [], kx = A.cols / oldCols, ky = A.rows / oldRows;
  // devant les portes et la sortie du donjon, on ne pose rien (sinon un rocher ou une bête bouche le passage)
  const avoid = [...(A.houses || []).map(h => ({ x: h.x, y: h.y + 8, r: 36 })), ...A.ents.filter(e => e instanceof CaveDoor).map(e => ({ x: e.x, y: e.y + 8, r: 40 })), ...(A.fromDungeon ? [{ x: A.fromDungeon.x, y: A.fromDungeon.y, r: 56 }] : [])];
  for (const e of A.ents) {
    if (drop(e)) continue;
    if (!e.ghost && !e.isHouse && !(e instanceof CarteObj) && !e.carteItem && !(e instanceof CarteRock) && !(e instanceof CaveDoor)) { const [x, y] = carteSpot(A, e.x * kx, e.y * ky, keep, avoid); e.x = x; e.y = y; if (e.sx != null) { e.sx = x; e.sy = y; } }
    keep.push(e);
  }
  A.ents = keep;
  const rl = typeof Relay !== 'undefined' && keep.find(e => e instanceof Relay); // le voyage rapide arrive à côté de la borne
  if (rl && typeof RELAYS !== 'undefined') for (const k of Object.keys(RELAYS)) if (RELAYS[k].area === A.id) RELAYS[k].pos = () => ({ x: rl.x, y: rl.y + 22, dir: 'down' });
}
// la Montagne peinte : la grille ferme la galerie de la mine, son levier est sur l'îlot de l'étang (frisbee ou grappin), la pancarte sur la rive
function carteMontagne(A) {
  for (const e of A.ents) {
    if (typeof IronGate !== 'undefined' && e instanceof IronGate && e.o.flag === 'minesOpen') { e.x = 288; e.y = 95; e.w = 32; e.o = Object.assign({}, e.o, { w: 32 }); }
    if (typeof GateLever !== 'undefined' && e instanceof GateLever) { e.x = 464; e.y = 156; }
    if (e instanceof Sign && /Levier de la grille/.test(JSON.stringify(e.lines || ''))) { e.x = 388; e.y = 158; }
    if (typeof Relay !== 'undefined' && e instanceof Relay) { e.x = 266; e.y = 280; if (typeof RELAYS !== 'undefined' && RELAYS.montagne) RELAYS.montagne.pos = () => ({ x: 266, y: 302, dir: 'down' }); } // la borne : au carrefour, sous le chemin
  }
  const rl = A.ents.find(e => typeof Relay !== 'undefined' && e instanceof Relay);
  if (rl) for (const e of A.ents) if (e !== rl && !e.isHouse && !e.ghost && !(e instanceof CarteObj) && !e.carteItem && Math.hypot(e.x - rl.x, e.y - rl.y) < 28) { const [x, y] = carteSpot(A, e.x + 40, e.y + 24, A.ents.filter(q => q !== e), [{ x: rl.x, y: rl.y, r: 32 }]); e.x = x; e.y = y; if (e.sx != null) { e.sx = x; e.sy = y; } }
}
// la Forêt refaite dans l'atelier (42 x 24 cases au lieu de 64 x 48) : l'ancien décor est ramené à l'échelle, l'entrée du Bois devient la porte peinte
function carteRecaleForet(A, C) {
  const keep = [], kx = A.cols / 64, ky = A.rows / 48; let bushes = 0;
  for (const e of A.ents) {
    if (e instanceof Entrance) continue;                                   // l'arbre-porte du Bois : remplacé par la porte de l'atelier
    if (e instanceof Decor && e.kind === 'windmill') continue;             // pas de moulin sur ce fond
    if (e instanceof Bush && ++bushes > 6) continue;                        // quelques buissons seulement sur le décor peint
    if (typeof Relay !== 'undefined' && e instanceof Relay) { e.x = 344; e.y = 292; keep.push(e); continue; }   // la borne de voyage, dans la clairière
    if (e instanceof Sign && !e.carteSign && /Bois des murmures/.test(JSON.stringify(e.lines || ''))) { e.x = 390; e.y = 112; e.ghost = true; keep.push(e); continue; } // la pancarte peinte devant l'entrée du Bois
    if (!e.ghost && !e.isHouse && !(e instanceof CarteObj) && !e.carteItem) {
      const [x, y] = carteSpot(A, e.x * kx, e.y * ky, keep); // case libre la plus proche, sans empiler deux choses
      e.x = x; e.y = y; if (e.sx != null) { e.sx = x; e.sy = y; }
    }
    keep.push(e);
  }
  A.ents = keep;
  if (typeof RELAYS !== 'undefined' && RELAYS.foret) RELAYS.foret.pos = () => ({ x: 344, y: 314, dir: 'down' }); // la borne : au bout du chemin sud
}
// l'Orée refaite dans l'atelier (42 x 24 cases au lieu de 40 x 30) : Margot, les cueillettes et les bêtes remis à l'échelle
function carteRecaleOree(A, C) {
  const keep = [], kx = A.cols / 40, ky = A.rows / 30;
  for (const e of A.ents) {
    if (e instanceof Sign && !e.carteSign) continue;                       // la pancarte est peinte : sans texte, on n'en pose pas d'autre
    if (!e.ghost && !e.isHouse && !(e instanceof CarteObj) && !e.carteItem) { const [x, y] = carteSpot(A, e.x * kx, e.y * ky, keep); e.x = x; e.y = y; if (e.sx != null) { e.sx = x; e.sy = y; } }
    keep.push(e);
  }
  A.ents = keep;
}
// les Dunes refaites dans l'atelier : l'oasis et son îlot (coffre, poteaux du grappin)
function carteRecaleDunes(A, C) {
  const keep = [];
  for (const e of A.ents) {
    if (e instanceof Post) continue;
    if (e instanceof Decor && e.kind === 'palm') continue; // pas de palmiers sur ce fond
    if (e instanceof Chest && e.flag === 'hp_ilot_dunes') { e.x = 552; e.y = 302; }
    else if (typeof LostFirefly !== 'undefined' && e instanceof LostFirefly && e.id === 'f_i2') { e.x = 540; e.y = 318; }
    else if (!e.ghost && !e.isHouse && !(e instanceof CarteObj)) { const [x, y] = carteFree(A, e.x, e.y); e.x = x; e.y = y; if (e.sx != null) { e.sx = x; e.sy = y; } }
    keep.push(e);
  }
  A.ents = keep;
  A.ents.push(new Post(424, 302), new Post(536, 302)); // le grappin : de la rive ouest à l'îlot (et retour)
}
// le Lac refait dans l'atelier : les énigmes de l'ancienne carte (grappin, éboulement) suivent le nouveau décor
function carteRecaleLac(A, C) {
  const solid = (x, y) => { const t = A.tile(Math.floor(x / TS), Math.floor(y / TS)); return SOLID.has(t) || t === '~'; };
  const free = (x, y) => { if (!solid(x, y)) return [x, y]; const tx0 = Math.floor(x / TS), ty0 = Math.floor(y / TS); for (let r = 1; r < 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const tx = tx0 + dx, ty = ty0 + dy, t = A.tile(tx, ty); if (t && !SOLID.has(t) && t !== '~' && !/[0-9A-Z]/.test(t)) return [tx * TS + 8, ty * TS + 12]; } return [x, y]; };
  const keep = [];
  for (const e of A.ents) {
    if (e instanceof Post) continue; if (typeof Facade !== 'undefined' && e instanceof Facade) continue; // le temple est posé dans l'atelier
    if (e instanceof Decor && e.kind === 'boat') continue;                                               // la barque est peinte
    if (typeof Rubble !== 'undefined' && e instanceof Rubble) continue;
    if (e instanceof Sign && /chenal/.test(JSON.stringify(e.lines))) continue;                           // la Côte se rejoint par la berge est
    if (e instanceof Sign && /pont a été emporté/.test(JSON.stringify(e.lines))) { e.x = 33 * TS; e.y = 9 * TS + 12; }
    else if (e instanceof Sign && /Temple englouti/.test(JSON.stringify(e.lines))) { e.x = 33 * TS; e.y = 48 * TS + 12; }
    else if (e instanceof Sign && /Défilé/.test(JSON.stringify(e.lines))) { e.x = 6 * TS; e.y = 26 * TS + 12; }
    else if (typeof Relay !== 'undefined' && e instanceof Relay) { e.x = 40 * TS; e.y = 8 * TS + 12; }
    else if (!e.ghost && !e.isHouse && !(typeof Eel !== 'undefined' && e instanceof Eel) && !(typeof DiveSpot !== 'undefined' && e instanceof DiveSpot) && !(e instanceof CarteObj)) { const [x, y] = free(e.x, e.y); e.x = x; e.y = y; if (e.sx != null) { e.sx = x; e.sy = y; } }
    keep.push(e);
  }
  A.ents = keep;
  A.ents.push(new Post(36 * TS + 8, 10 * TS + 4), new Post(36 * TS + 8, 17 * TS + 4));                     // le grappin pour passer la rivière
  if ((C.eboulement || []).length) C.eboulement.forEach((o, i) => A.ents.push(Object.assign(new Rubble(o.x + o.w * o.s / 2, o.base, 'rubble' + (i + 1)), { o }, o.poly && o.poly.length > 2 ? { w: Math.max(...o.poly.map(p => p[0])) - Math.min(...o.poly.map(p => p[0])) + 4, h: o.base - Math.min(...o.poly.map(p => p[1])) + 2 } : {}))); // l'éboulement posé dans l'atelier
  else A.ents.push(new Rubble(2 * TS + 8, 28 * TS + 12, 'rubble1'), new Rubble(2 * TS + 8, 29 * TS + 12, 'rubble2')); // l'éboulement du défilé, vers les Terres de Minuit
  A.update = function (G) {
    const P = G.player;
    if (!SAVE.lacCrossed && P.y > 16 * TS) { SAVE.lacCrossed = true; persist(); }
    if (!SAVE.lacHint && P.y < 10 * TS && !Inventory.has('grappin')) { SAVE.lacHint = true; G.say(Story.script('lacNoHook')); }
  };
} // sortie du phare vers la Côte quand le phare est posé dans l'atelier
function applyCartes(areas) { for (const id in CARTES) { try { areas[id] = carteArea(CARTES[id], areas[id]); } catch (e) { console.warn('carte', id, e); } } }
