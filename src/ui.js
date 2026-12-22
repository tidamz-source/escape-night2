'use strict';
const DEBUG_ROWS = 13; // lignes visibles du menu debug
const OPT_Y = 100; // menu Options de la pause (volumes)
// ---------- interface : HUD, dialogues, menus, boutique, écrans ----------

// icônes d'objets (centrées sur x, y)
function drawItemIcon(id, x, y, s = 1) {
  id = id || '';
  const im = IMG['item_' + ({ vide: 'bouteille', key: 'cle', money: 'ecu1', cailloux10: 'cailloux', pelote: 'troc_laine', heart: 'coeur' }[id] || id)];
  if (im) { const k = Math.min(0.6, 16 / Math.max(im.width, im.height)) * s, w = im.width * k, h = im.height * k; ctx.drawImage(im, Math.round((x - w / 2) * 2) / 2, Math.round((y - h / 2) * 2) / 2, w, h); return; }
  if (typeof EXTRA_ICONS !== 'undefined' && EXTRA_ICONS[id]) return EXTRA_ICONS[id](x, y, s);
  if (MATS[id]) return drawMatIcon(id, x, y, s);
  if (id.startsWith('mat_')) return drawMatIcon(id.slice(4), x, y, s);
  if (id.startsWith('troc_')) return drawTrocIcon(id.slice(5), x, y, s);
  if (['soupe_jardin', 'soupe_pecheur', 'bouillon', 'veloute', 'soupe_doree', 'elixir'].includes(id)) { const c = { soupe_jardin: '#8ac85a', soupe_pecheur: '#7ab0d8', bouillon: '#9a9aa8', veloute: '#ffe27a', soupe_doree: '#ffb02e', elixir: '#5ac8e8' }[id]; const u = s; R(x - 3 * u, y - 7 * u, 6 * u, 2 * u, '#c8a070'); R(x - 4 * u, y - 5 * u, 8 * u, 10 * u, '#dfe8f0'); R(x - 3 * u, y - 2 * u, 6 * u, 6 * u, c); R(x - 2 * u, y - 4 * u, 1 * u, 6 * u, '#fff'); return; }
  if (id === 'canne') { const u = s; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.7); R(-1 * u, -9 * u, 2 * u, 18 * u, '#8a5a34'); R(-2 * u, 6 * u, 4 * u, 3 * u, '#5a3418'); ctx.restore(); ctx.strokeStyle = '#e8e8f0'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(x + 6 * u, y - 7 * u); ctx.lineTo(x + 7 * u, y + 5 * u); ctx.stroke(); R(x + 6 * u, y + 5 * u, 2 * u, 2 * u, '#e84a5a'); return; }
  if (id === 'loupe') { ell(x - 1, y - 2, 5 * s, 5 * s, '#c8a040'); ell(x - 1, y - 2, 3.6 * s, 3.6 * s, '#bfe8ff'); R(x + 2 * s, y + 2 * s, 2 * s, 6 * s, '#5a3418'); return; }
  if (id === 'encyclo') { R(x - 6 * s, y - 7 * s, 12 * s, 14 * s, '#3a6ab0'); R(x - 5 * s, y - 6 * s, 10 * s, 12 * s, '#4a8ad8'); R(x - 3 * s, y - 3 * s, 6 * s, 4 * s, '#ffe27a'); R(x - 6 * s, y + 6 * s, 12 * s, 1 * s, '#fff'); return; }
  if (id === 'appat') { ell(x, y, 3 * s, 3 * s, '#ffd23a'); R(x - 0.5 * s, y - 7 * s, 1 * s, 5 * s, '#c8ccd8'); R(x + 1 * s, y + 2 * s, 2 * s, 1 * s, '#c8ccd8'); return; }
  if (id === 'lance_pierre') return drawSlingIcon(x, y + 1, s);
  if (id === 'frisbee') return drawFrisbeeIcon(x, y, s);
  if (id === 'champignons') return PICKUPS.mushroom.draw(x, y + 5 * s);
  if (id === 'soupe') return drawItemIcon('sirop', x, y, s);
  if (id === 'cle' || id === 'key') return drawKey(x, y, s);
  if (id === 'grappin') return drawHookIcon(x, y, s);
  if (id === 'petards' || id === 'petards5') return drawPetardIcon(x, y, s);
  if (id === 'palmes') return drawPalmesIcon(x, y, s);
  if (id === 'seal') return drawSealIcon(x, y, s);
  if (id === 'bigkey') { hi(x, y, false, () => { const u = 2 * s; D(-7 * u, -6 * u, 7 * u, 7 * u, '#ffd23a'); D(-5 * u, -4 * u, 3 * u, 3 * u, '#7a4a10'); D(0, -4 * u, 9 * u, 3 * u, '#ffd23a'); D(5 * u, -1 * u, 2 * u, 4 * u, '#ffd23a'); D(2 * u, -1 * u, 2 * u, 3 * u, '#ffd23a'); D(-7 * u, -6 * u, 7 * u, 1 * u, '#fff2c0'); }, 1); return; }
  if (String(id).startsWith('souv_')) return drawSouvenir(id.slice(5), x, y, s);
  if (id === 'quart_coeur') return drawHeartShape(x, y, 2 * s, '#ff8ab0', '#c84a7a');
  if (id === 'grande_bourse') return drawItemIcon('money', x, y, s * 1.3);
  if (id === 'bourse_geante') return drawItemIcon('money', x, y, s * 1.6);
  if (id === 'sacoche_voyage') return drawItemIcon('carquois', x, y, s * 1.15);
  if (id === 'carquois') { drawItemIcon('cailloux', x - 3, y, s * 0.8); return drawPetardIcon(x + 4, y, s * 0.7); }
  hi(x, y, false, () => {
    const u = 2;
    if (id === 'branche') { for (let i = 0; i < 6; i++) D(-6 * u + i * 2 * u, 5 * u - i * 2 * u, 3 * u, 2 * u, '#8a5a34'); D(4 * u, -7 * u, 3 * u, 3 * u, '#4f9a5a'); }
    if (id === 'epee_fer') { for (let i = 0; i < 6; i++) D(-4 * u + i * 2 * u, 3 * u - i * 2 * u, 2 * u, 2 * u, '#c8ccd8'); D(-7 * u, 2 * u, 5 * u, 1 * u, '#c8a040'); D(-6 * u, 4 * u, 2 * u, 2 * u, '#6a4224'); }
    if (id === 'bourse') { D(-4 * u, -2 * u, 8 * u, 7 * u, '#8a5a34'); D(-2 * u, -4 * u, 4 * u, 2 * u, '#6a4224'); D(-1 * u, 0, 2 * u, 2 * u, '#ffd23a'); }
    if (id === 'epee_bois') { for (let i = 0; i < 6; i++) D(-4 * u + i * 2 * u, 3 * u - i * 2 * u, 2 * u, 2 * u, '#d8b07a'); D(-7 * u, 2 * u, 5 * u, 1 * u, '#6a4224'); D(-6 * u, 4 * u, 2 * u, 2 * u, '#6a4224'); }
    if (id === 'bouclier') { D(-5 * u, -6 * u, 10 * u, 9 * u, '#7a4a24'); D(-4 * u, 3 * u, 8 * u, 2 * u, '#7a4a24'); D(-2 * u, 5 * u, 4 * u, 1 * u, '#7a4a24'); D(-1 * u, -4 * u, 2 * u, 6 * u, '#c8a040'); D(-5 * u, -6 * u, 10 * u, 1 * u, '#a06a34'); }
    if (id === 'bouteille' || id === 'vide' || id === 'sirop') { D(-1 * u, -7 * u, 2 * u, 2 * u, '#c8b090'); D(-2 * u, -5 * u, 4 * u, 2 * u, '#c8e0f0'); D(-4 * u, -3 * u, 8 * u, 9 * u, '#c8e0f0'); if (id === 'sirop') D(-3 * u, -1 * u, 6 * u, 6 * u, '#e0304a'); D(-3 * u, -2 * u, 1 * u, 5 * u, '#ffffff'); }
    if (id === 'cailloux') { D(-5 * u, -1 * u, 4 * u, 4 * u, '#8a8698'); D(-1 * u, -4 * u, 4 * u, 4 * u, '#a8a4b8'); D(1 * u, 0, 4 * u, 4 * u, '#7a7688'); }
    if (id === 'fragment') { D(-1 * u, -6 * u, 2 * u, 12 * u, '#ffcf3a'); D(-6 * u, -1 * u, 12 * u, 2 * u, '#ffcf3a'); D(-3 * u, -3 * u, 6 * u, 6 * u, '#ffe27a'); D(-1 * u, -1 * u, 2 * u, 2 * u, '#fff'); }
    if (id === 'money') { D(-3 * u, -4 * u, 6 * u, 8 * u, '#ffd23a'); D(-2 * u, -3 * u, 4 * u, 6 * u, '#ffe27a'); D(-1 * u, -2 * u, 1 * u, 1 * u, '#fff'); }
  }, s);
}
// portrait d'une bête du bestiaire : on dessine une vraie instance, figée, dans la fiche
const PORTRAITS = {}, PORTRAIT_FIX = { Eel: { state: 'rise', up: 1, pk: 1.3 }, IronMole: { state: 'walk', rise: 1 }, WhirlQueen: { state: 'flop' } }; // ceux qui vivent sous l'eau ou sous terre : on les montre sortis
function beastPortrait(b, x, y, t) {
  let e = PORTRAITS[b.k];
  if (e === undefined) {
    try { const C = Function('return ' + b.k)(); e = new C(0, 0); e.room = -1; e.state = e.state === 'sleep' ? 'idle' : e.state; e.flash = 0; e.hp = e.maxHp || e.hp; Object.assign(e, PORTRAIT_FIX[b.k] || {}); } catch (_) { e = null; }
    PORTRAITS[b.k] = e;
  }
  if (!e) return;
  const k = e.pk || (b.boss ? 0.6 : b.mini ? 0.9 : 1.6);
  ctx.save(); ctx.beginPath(); ctx.rect(x - 90, y - 48, 180, 54); ctx.clip();
  ctx.globalAlpha = 0.25; ell(x, y + 1, 22, 5, UIC.woodD); ctx.globalAlpha = 1;
  ctx.translate(x, y); ctx.scale(k, k);
  try { e.x = 0; e.y = 0; e.t = 0; e.alt = 0; e._px = 0; e._py = 0; e._di = 0; e._diT = 1; e.draw(); } catch (_) {} // figé (pas d'animation), posé au sol (même ceux qui volent)
  ctx.restore();
}
// la tête de chaque créature, pour les cases du bestiaire : on la dessine une fois dans un coin de l'écran, on lit les pixels, on remet le coin en place
const HEADS = {};
function beastHead(b) {
  if (HEADS[b.k] !== undefined) return HEADS[b.k];
  let e = PORTRAITS[b.k]; if (e === undefined) { beastPortrait(b, -999, -999, 0); e = PORTRAITS[b.k]; }
  if (!e) return (HEADS[b.k] = null);
  const P = 256, saved = ctx.getImageData(0, 0, P, P), k = (e.pk || (b.boss ? 0.6 : b.mini ? 0.9 : 1.6)) * SC;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, P, P); ctx.beginPath(); ctx.rect(0, 0, P, P); ctx.clip(); ctx.translate(P / 2, P * 0.9); ctx.scale(k, k);
  const sh = window.ell; window.ell = () => {}; // sans ombre au sol
  try { e.x = 0; e.y = 0; e.t = 0; e.alt = 0; e._px = 0; e._py = 0; e._di = 0; e._diT = 1; e.flash = 0; e.draw(); } catch (_) {}
  window.ell = sh; ctx.restore();
  const im = ctx.getImageData(0, 0, P, P); ctx.putImageData(saved, 0, 0);
  let x0 = P, y0 = P, x1 = -1, y1 = -1; const d = im.data;
  for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) if (d[(y * P + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return (HEADS[b.k] = null);
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, side = Math.max(8, Math.round(Math.min(bw, bh) * 0.62)), cx = (x0 + x1) / 2;
  const c = document.createElement('canvas'); c.width = c.height = side; const cc = c.getContext('2d');
  const full = document.createElement('canvas'); full.width = full.height = P; full.getContext('2d').putImageData(im, 0, 0);
  cc.drawImage(full, Math.round(cx - side / 2), y0, side, side, 0, 0, side, side); // le haut du corps : la tête
  const sil = document.createElement('canvas'); sil.width = sil.height = side; const sc = sil.getContext('2d'); sc.drawImage(c, 0, 0); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = '#3a2a1a'; sc.fillRect(0, 0, side, side);
  return (HEADS[b.k] = { img: c, sil });
}
// ---------- habillage des menus : héroïque fantasy (fer, or, parchemin, rubis) ----------
// pièces dessinées avec pxl : tools/ui/ui.px.js → assets/ui (coins, gemmes, curseur épée, cœurs, pad…)
const UIC = { ink: '#2a1a10', soft: '#5e4530', mute: '#94795a', title: '#8a1a2a', red: '#9a1c30', redL: '#d8384a', redD: '#4a0c1c',
  gold: '#b8801e', goldL: '#eab84a', goldS: '#fff2a8', goldD: '#6a3e10', rivet: '#4a2a0a',
  parch: '#f1e1ba', parchL: '#fff6dc', parchD: '#d9bf88', parchE: '#c9a96e', cell: '#e6d0a0', cellE: '#ebdcb6', sel: '#fff2cc', edge: '#6b4a28',
  iron: '#3c3a5a', ironD: '#24223a', ironL: '#5e5f86', ironH: '#9a9cc2', night: '#18224a', nightD: '#0d1430',
  wood: '#3c3a5a', woodD: '#24223a', woodL: '#5e5f86', plank: '#18224a', plankD: '#0d1430', dark: '#120c1a', cream: '#f6e7c8', sapph: '#3a6ae0' };
const UI_TXT = 1.2; // agrandit tous les textes des menus
// texte sur parchemin (encre brune, sans ombre) ; o.font = 't' pour les étiquettes en capitales pixel, 'g' pour les titres gothiques
function ptext(str, x, y, o = {}) { text(str, x, y, Object.assign({ color: UIC.ink, shadow: false }, o, { size: (o.size || 8) * UI_TXT })); }
// texte clair sur le fer et la pierre (ombre portée sombre)
function wtext(str, x, y, o = {}) { text(str, x, y, Object.assign({ color: UIC.cream, shadowColor: UIC.dark }, o, { size: (o.size || 8) * UI_TXT })); }
// grand titre gothique doré, cerné de nuit
function gtext(str, x, y, size, o = {}) {
  ctx.font = `400 ${size}px ${FONT_G}`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'top';
  ctx.fillStyle = o.outline || UIC.dark;
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 2], [1, 2], [-1, 2]]) ctx.fillText(str, x + dx, y + dy);
  const c = o.colors || [UIC.goldS, UIC.goldL, UIC.gold], g = ctx.createLinearGradient(0, y + size * 0.15, 0, y + size * 0.95);
  c.forEach((k, i) => { g.addColorStop(i / (c.length - 1), k); });
  ctx.fillStyle = g; ctx.fillText(str, x, y);
}
function uimg(k, x, y, a) { const im = IMG['ui_' + k]; if (!im) return; if (a !== undefined) ctx.globalAlpha = a; ctx.drawImage(im, Math.round(x), Math.round(y)); if (a !== undefined) ctx.globalAlpha = 1; }
// fond des écrans de menu : pierre de nuit, bandeaux de fer, vignette
let STONE_PAT = null;
function woodBg() {
  if (!STONE_PAT && IMG.ui_stone) STONE_PAT = ctx.createPattern(IMG.ui_stone, 'repeat');
  R(0, 0, W, H, UIC.night); if (STONE_PAT) { ctx.fillStyle = STONE_PAT; ctx.fillRect(0, 0, W, H); }
  const v = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 300); v.addColorStop(0, 'rgba(13,20,48,0)'); v.addColorStop(1, 'rgba(6,4,14,.78)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  ironBand(0, 0, W, 27); // bandeau des onglets
}
// bande de fer horizontale à liseré d'or (bandeaux, socles)
function ironBand(x, y, w, h) {
  R(x, y, w, h, UIC.ironD); R(x, y + 1, w, 1, UIC.iron); R(x, y + h - 3, w, 1, UIC.goldD); R(x, y + h - 2, w, 1, UIC.goldL); R(x, y + h - 1, w, 1, UIC.dark);
}
function brass(x, y) { uimg('corner', x - 3, y - 3); }
// cadre de fer liseré d'or, parchemin vieilli, coins en losange serti ; o.on : sélection (halo d'or, saphirs)
function panel(x, y, w, h, o = {}) {
  ctx.globalAlpha = 0.35; R(x - 4, y - 3, w + 12, h + 12, '#000'); ctx.globalAlpha = 1;
  if (o.on) { R(x - 8, y - 8, w + 16, h + 16, UIC.goldS); R(x - 7, y - 7, w + 14, h + 14, UIC.goldL); }
  R(x - 6, y - 6, w + 12, h + 12, UIC.dark);
  R(x - 5, y - 5, w + 10, h + 10, UIC.iron); R(x - 5, y - 5, w + 10, 1, UIC.ironH); R(x - 5, y - 5, 1, h + 10, UIC.ironL); R(x - 5, y + h + 4, w + 10, 1, UIC.ironD); R(x + w + 4, y - 5, 1, h + 10, UIC.ironD);
  R(x - 3, y - 3, w + 6, h + 6, UIC.gold); R(x - 3, y - 3, w + 6, 1, UIC.goldL); R(x - 3, y - 3, 1, h + 6, UIC.goldL); R(x - 3, y + h + 2, w + 6, 1, UIC.goldD); R(x + w + 2, y - 3, 1, h + 6, UIC.goldD);
  R(x - 1, y - 1, w + 2, h + 2, UIC.dark);
  const f = o.fill || UIC.parch;
  if (o.fill) R(x, y, w, h, f);
  else { R(x, y, w, h, UIC.parchE); R(x + 1, y + 1, w - 2, h - 2, UIC.parchD); R(x + 3, y + 3, w - 6, h - 6, f); R(x + 3, y + 3, w - 6, 1, UIC.parchL); } // bords roussis
  const k = o.on ? 'corner_s' : 'corner';
  uimg(k, x - 9, y - 9); uimg(k, x + w - 4, y - 9); uimg(k, x - 9, y + h - 4); uimg(k, x + w - 4, y + h - 4);
}
function box(x, y, w, h, o = {}) { panel(x, y, w, h, o); }
// case d'objet : gravée dans le parchemin ; on = sertie d'or ; empty = case vide
function cellBox(x, y, w, h, on, empty, tint) {
  if (on) {
    R(x - 2, y - 2, w + 4, h + 4, UIC.dark); R(x - 1, y - 1, w + 2, h + 2, UIC.goldL); R(x, y + h - 1, w + 1, 1, UIC.goldD); R(x + w, y, 1, h, UIC.goldD);
    R(x + 1, y + 1, w - 2, h - 2, UIC.sel); R(x + 1, y + 1, w - 2, 1, '#fffbe8');
    uimg('gem', x - 4, y - 4); return;
  }
  R(x, y, w, h, UIC.parchE); R(x, y, w, 1, UIC.edge); R(x, y, 1, h, UIC.edge);
  R(x + 1, y + 1, w - 1, h - 1, UIC.parchL); R(x + 1, y + 1, w - 2, h - 2, empty ? UIC.cellE : (tint || UIC.cell));
  if (!empty) R(x + 1, y + 1, w - 2, 1, '#c9a46c');
}
// bouton-plaque : fer bleuté ; on = émail rubis cerclé d'or
function woodBtn(x, y, w, h, label, on, size = 6.5) {
  R(x - 1, y - 1, w + 2, h + 3, UIC.dark);
  if (on) {
    R(x - 2, y - 2, w + 4, h + 4, UIC.dark); R(x - 1, y - 1, w + 2, h + 2, UIC.goldL); R(x - 1, y + h, w + 2, 1, UIC.goldD);
    R(x, y, w, h, UIC.redL); R(x, y + (h >> 1), w, h - (h >> 1), UIC.red); R(x, y, w, 1, '#ff8a88'); R(x, y + h - 1, w, 1, UIC.redD);
  } else {
    R(x, y, w, h, UIC.ironL); R(x, y + 1, w, h - 1, UIC.iron); R(x, y + (h >> 1) + 1, w, h - (h >> 1) - 1, UIC.ironD); R(x, y, w, 1, UIC.ironH);
    R(x + 1, y + 1, 1, 1, UIC.gold); R(x + w - 2, y + 1, 1, 1, UIC.gold); R(x + 1, y + h - 2, 1, 1, UIC.goldD); R(x + w - 2, y + h - 2, 1, 1, UIC.goldD); // rivets
  }
  if (label) wtext(label, x + w / 2, y + (h - size * UI_TXT) / 2 + 0.5, { size, align: 'center', font: 't', color: on ? UIC.goldS : '#d8d4ec', shadowColor: on ? UIC.redD : UIC.dark });
}
// petite épée-curseur qui pointe vers (x, y), avec un léger va-et-vient
function swordCursor(x, y) { const t = typeof G !== 'undefined' ? G.t : 0; uimg('cursor', x - 17 + Math.round(Math.sin(t * 6) * 1.5), y - 4); }
// bannière rubis à queues d'aronde, liserés d'or, centrée sur cx
function ribbon(cx, y, txt, size = 7.5, font) {
  size *= UI_TXT; const w = textW(txt, size, font) + 28, x = Math.round(cx - w / 2), h = Math.round(size + 9);
  const tail = (s, c, g) => { const e = s < 0 ? x + 2 : x + w - 2, o = e + s * (14 + g), y0 = y + 4 - g, y1 = y + h + 3 + g; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(e, y0); ctx.lineTo(o, y0); ctx.lineTo(o - s * (5 + g * 0.5), (y0 + y1) / 2); ctx.lineTo(o, y1); ctx.lineTo(e, y1); ctx.fill(); };
  for (const s of [-1, 1]) { tail(s, UIC.dark, 1); tail(s, UIC.redD, 0); }
  R(x - 1, y - 1, w + 2, h + 2, UIC.dark); R(x, y, w, h, UIC.goldL); R(x, y + h - 1, w, 1, UIC.goldD);
  R(x + 1, y + 1, w - 2, h - 2, UIC.redL); R(x + 1, y + (h >> 1), w - 2, h - 1 - (h >> 1), UIC.red); R(x + 1, y + 1, w - 2, 1, '#ff8a88');
  R(x + 2, y + 2, w - 4, 1, 'rgba(255,242,168,.35)'); R(x + 2, y + h - 3, w - 4, 1, 'rgba(255,242,168,.35)'); // fil d'or brodé
  uimg('gem_gold', x + 3, y + (h >> 1) - 3); uimg('gem_gold', x + w - 10, y + (h >> 1) - 3);
  text(txt, cx, y + (h - size) / 2 + 0.5, { size, align: 'center', color: UIC.goldS, shadowColor: UIC.redD, font });
}
// séparateur : filet d'or avec un fleuron au centre
function flourish(x, y, w, gem = 'gem_gold') { R(x, y, w, 1, UIC.gold); R(x + 4, y + 1, w - 8, 1, UIC.goldD); uimg(gem, x + w / 2 - 3, y - 3); }
// jauge sertie
function gauge(x, y, w, v, c) { R(x - 1, y - 1, w + 2, 8, UIC.dark); R(x, y, w, 6, UIC.goldD); R(x + 1, y + 1, w - 2, 4, UIC.ironD); const f = Math.round((w - 2) * clamp(v, 0, 1)); if (f) { R(x + 1, y + 1, f, 4, c); R(x + 1, y + 1, f, 1, 'rgba(255,255,255,.35)'); R(x + 1, y + 4, f, 1, 'rgba(0,0,0,.3)'); } }
// touche A / B : petite gemme
function keyCap(x, y, k, c) { R(x - 1, y - 1, 10, 9, UIC.dark); R(x, y, 8, 7, c); R(x, y, 8, 1, 'rgba(255,255,255,.45)'); R(x, y + 6, 8, 1, 'rgba(0,0,0,.35)'); text(k, x + 4, y + 0.5, { size: 5.5, align: 'center', color: '#fff6e0', shadow: false, font: 't', bold: true }); }
// plaque de fer du HUD (écus, clés, effets)
function plaque(x, y, w, h) { R(x - 1, y - 1, w + 2, h + 2, UIC.dark); R(x, y, w, h, UIC.goldD); R(x, y, w, 1, UIC.goldL); R(x + 1, y + 1, w - 2, h - 2, 'rgba(18,12,26,.82)'); }
// cœur du HUD : 0 vide, 1 moitié, 2 plein ; gold = cœur de la soupe dorée
function hudHeart(x, y, v, gold) {
  if (!IMG.ui_heart) { drawHeartShape(x + 5, y + 5, 2, v ? PAL.heart : '#3a2a48', '#c02848'); return; }
  if (gold) return uimg('heart_gold', x, y);
  uimg('heart_empty', x, y); if (!v) return;
  if (v === 2) return uimg('heart', x, y);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, 5.5, 10); ctx.clip(); uimg('heart', x, y); ctx.restore();
}
function heroHeight(id) { const sh = SHEETS[DATA.heroes[id].sheet]; return sh.meta.scale === '2' ? 37 : sh.meta.scale === '1.4' ? 32 : 31; }

const UIMixin = {
  // ---------- HUD ----------
  drawHUD() {
    const P = this.player, n = SAVE.maxHp / 2, per = 10;
    // cœurs (rangées de 10, comme les Zelda)
    for (let i = 0; i < n; i++) hudHeart(5 + (i % per) * 10, 4 + Math.floor(i / per) * 10, clamp(P.hp - i * 2, 0, 2));
    if (P.bonusHp > 0) hudHeart(5 + (n % per) * 10, 4 + Math.floor(n / per) * 10, 2, true); // cœur doré (soupe dorée)
    const top = 16 + Math.floor((n - 1) / per) * 10;
    let x = 4;
    const tool = Inventory.tool();
    if (tool) { // médaillon B : outil équipé + munitions
      uimg('medal', 4, top); drawItemIcon(tool, 17, top + 13, 1);
      keyCap(2, top + 18, 'B', UIC.sapph);
      const it = Inventory.item(tool); if (it.ammo) text(String(Inventory.ammo(it.ammo)), 31, top + 18, { size: 6.5, align: 'right', color: Inventory.ammo(it.ammo) ? UIC.goldS : PAL.red, bold: true, outline: UIC.dark, shadow: false });
      x = 34;
    }
    // écus (+ clignote quand ça change)
    const fl = this.moneyFlash > 0, my = top + 7;
    plaque(x, my, 38, 13); drawItemIcon('money', x + 7, my + 6.5, 0.8);
    text(String(Wallet.get()).padStart(2, '0'), x + 34, my + 2.5, { size: 8, align: 'right', color: fl ? '#ffffff' : UIC.goldS, bold: true, shadowColor: UIC.dark });
    // effets des soupes, avec leur temps restant
    let ex = W - 40; for (const [k, ic] of [['def', 'bouillon'], ['light', 'veloute'], ['swim', 'elixir']]) if (Effects.on(k)) { plaque(ex - 2, 34, 28, 14); drawItemIcon(ic, ex + 5, 41, 0.6); text(String(Math.ceil(Effects.t[k])), ex + 24, 37, { size: 6, align: 'right', color: UIC.goldS }); ex -= 32; }
    Soupe.draw(); Peche.draw(); // jauge de la soupe chaude, chrono du concours de pêche
    // boussole des secrets : cadran de laiton
    const sec = compassTarget(this); if (sec) { const cx = W - 52, cy = 18, a = Math.atan2(sec.y - P.y, sec.x - P.x) + Math.sin(this.t * 20) * 0.08; ell(cx, cy, 9, 9, UIC.dark); ell(cx, cy, 8, 8, UIC.gold); ell(cx - 0.5, cy - 0.5, 6.5, 6.5, UIC.goldL); ell(cx, cy, 6, 6, '#efe2c2'); ctx.strokeStyle = UIC.redL; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 5.5, cy + Math.sin(a) * 5.5); ctx.stroke(); R(cx - 0.5, cy - 0.5, 1, 1, UIC.dark); }
    if (Keys.get() > 0 && this.area.rooms) { plaque(x + 42, my, 28, 13); drawKey(x + 50, my + 6.5, 1); text('×' + Keys.get(), x + 56, my + 2.5, { size: 8, color: UIC.goldS, bold: true, shadowColor: UIC.dark }); }
    if (this.area.rooms && this.area.dungeon && SAVE['bigkey_' + this.area.dungeon]) { plaque(x + 74, my, 18, 13); drawItemIcon('bigkey', x + 83, my + 6.5, 0.8); }
    // barre de vie du boss : fer, or, crâne
    const boss = this.area.ents.find(e => e.isBoss && !e.dead && e.room === this.room && e.state !== 'sleep');
    if (boss && this.state !== 'slide') {
      const bw = 170, bx = (W - bw) / 2, by = H - 14;
      text(boss.name || 'La Grande Ombre', W / 2, by - 15, { size: 11, align: 'center', font: 'g', color: '#ffd0c8', outline: UIC.dark, shadow: false });
      R(bx - 3, by - 3, bw + 6, 10, UIC.dark); R(bx - 2, by - 2, bw + 4, 8, UIC.gold); R(bx - 2, by - 2, bw + 4, 1, UIC.goldL); R(bx - 2, by + 5, bw + 4, 1, UIC.goldD);
      R(bx, by, bw, 4, UIC.redD); const f = Math.round(bw * Math.max(0, boss.hp) / boss.maxHp);
      R(bx, by, f, 4, boss.state === 'stun' ? UIC.goldL : UIC.redL); R(bx, by + 2, f, 2, boss.state === 'stun' ? UIC.gold : UIC.red); R(bx, by, f, 1, 'rgba(255,255,255,.4)');
      uimg('skull', bx - 10, by - 4); uimg('gem', bx + bw + 2, by - 2);
    }
    // nom du lieu : grand titre gothique sur un voile de nuit
    if (this.banner && this.state !== 'pause') {
      const a = clamp(Math.min(this.banner.t, 2.2 - this.banner.t) * 3, 0, 1); ctx.globalAlpha = a;
      const w = Math.max(160, textW(this.banner.text, 20, 'g') + 60), g = ctx.createLinearGradient(W / 2 - w / 2, 0, W / 2 + w / 2, 0);
      g.addColorStop(0, 'rgba(13,20,48,0)'); g.addColorStop(0.2, 'rgba(13,20,48,.75)'); g.addColorStop(0.8, 'rgba(13,20,48,.75)'); g.addColorStop(1, 'rgba(13,20,48,0)');
      ctx.fillStyle = g; ctx.fillRect(W / 2 - w / 2, 30, w, 34);
      gtext(this.banner.text, W / 2, 31, 20);
      flourish(W / 2 - w / 2 + 30, 59, w - 60);
      ctx.globalAlpha = 1;
    }
  },

  // ---------- dialogues (avec portrait) ----------
  drawDialog() {
    const d = this.dialog, line = d.lines[d.i], pad = Input.padVisible; // toujours en bas ; sur écran tactile, entre le stick et les boutons
    const bw = pad ? 262 : 360, bx = pad ? 110 : (W - bw) / 2, bh = pad ? 72 : 64, by = pad ? H - bh - 6 : 192;
    box(bx, by, bw, bh);
    const lumi = line.who === 'Lumi', face = line.face && IMG[`face_${line.face}_${line.mood}`] ? line.face : null;
    let tx = bx + 12;
    if (face || lumi) {
      R(bx + 6, by + 7, 50, 50, UIC.dark); R(bx + 7, by + 8, 48, 48, UIC.goldL); R(bx + 8, by + 9, 47, 47, UIC.goldD); R(bx + 8, by + 9, 46, 46, lumi ? '#1a2450' : '#e9d3a6');
      const fim = face && (IMG[`face_${face}_${line.mood}`] || IMG[`face_${face}_smile`]);
      if (fim && fim.width >= 64) { smoothOn(); ctx.drawImage(fim, bx + 8, by + 9, 46, 46); smoothOff(); } // portraits illustrés : tout le cadre
      else if (face) drawFace(face, line.mood, bx + 12, by + 12, 1.5);
      else { ctx.globalAlpha = 0.5; ell(bx + 31, by + 32, 14, 14, '#ffe27a'); ctx.globalAlpha = 1; drawLumi(bx + 31, by + 32 + Math.sin(this.t * 3), this.t); }
      tx = bx + 64;
    }
    if (line.who) { // cartouche du nom : émail rubis cerclé d'or (or pour Lumi)
      const nw = textW(line.who, 8, 'g') + 18, nx = bx + 4, ny = by - 14;
      R(nx - 1, ny - 1, nw + 2, 16, UIC.dark); R(nx, ny, nw, 14, UIC.goldL); R(nx, ny + 13, nw, 1, UIC.goldD);
      R(nx + 1, ny + 1, nw - 2, 12, lumi ? UIC.gold : UIC.redL); R(nx + 1, ny + 7, nw - 2, 6, lumi ? UIC.goldD : UIC.red);
      text(line.who, nx + nw / 2, ny + 0.5, { size: 12, align: 'center', font: 'g', color: UIC.goldS, outline: lumi ? UIC.goldD : UIC.redD, shadow: false });
    }
    const maxW = bx + bw - 14 - tx, shown = line.text.slice(0, Math.floor(d.c));
    let fs = 10, lh = 13, lines = wrap(line.text, maxW, fs);
    for (const [f2, l2] of [[9, 12], [8, 11], [7, 10]]) if (lines.length * lh > bh - 10) { fs = f2; lh = l2; lines = wrap(line.text, maxW, fs); } // texte long : un cran plus petit, tant qu'il le faut
    let count = 0, ty = by + (lines.length * lh > bh - 16 ? 6 : 12);
    for (const ln of lines) { text(shown.slice(count, count + ln.length), tx, ty, { size: fs, color: UIC.ink, shadow: false }); count += ln.length + 1; ty += lh; }
    if (d.choices && d.i === d.lines.length - 1 && d.c >= line.text.length) {
      const cw = Math.max(...d.choices.map(c => textW(c, 8 * UI_TXT))) + 30, cx = clamp(bx + bw - cw - 6, 20, W - cw - 8), cy = by - d.choices.length * 14 - 16;
      box(cx, cy, cw, d.choices.length * 14 + 6); d.cx = cx; d.cy = cy + 4;
      d.choices.forEach((c, k) => { const on = k === d.pick; if (on) { R(cx + 3, cy + 3 + k * 14, cw - 6, 12, UIC.sel); swordCursor(cx + 6, cy + 9 + k * 14); } ptext(c, cx + 14, cy + 4 + k * 14, { size: 8, color: on ? UIC.title : UIC.soft, bold: on }); });
    } else if (d.c >= line.text.length) uimg('gem', bx + bw - 15, by + bh - 13 + Math.round(Math.abs(Math.sin(this.t * 4)) * -2)); // la suite : un rubis qui sautille
  },

  drawMenu(items, x, y, sel = this.menu) {
    const bw = Math.max(110, ...items.map(it => textW(it, 6.5 * UI_TXT, 't') + 24)); this.menuBW = bw;
    const hv = Input.hover; if (hv && Math.abs(hv.x - x) < bw / 2) { const i = Math.floor((hv.y - y + 2) / 16); if (i >= 0 && i < items.length) sel = i; } // doigt posé : le bouton visé s'allume
    items.forEach((it, i) => { woodBtn(Math.round(x - bw / 2), y + i * 16 - 2, bw, 13, it, i === sel); if (i === sel) swordCursor(Math.round(x - bw / 2) - 3, y + i * 16 + 4); });
  },

  // ---------- pause : objets (grille), souvenirs, carte, options ----------
  pauseItems() {
    const L = [];
    if (SAVE.got_branche) L.push({ kind: 'weapon', id: SAVE.inv.weapon });
    for (const id of Inventory.tools()) L.push({ kind: 'tool', id });
    for (const id of ['bouclier', 'palmes', 'bottes', 'coupe', 'grimoire']) if (Inventory.has(id)) L.push({ kind: 'gear', id });
    SAVE.inv.bottles.forEach((b, i) => L.push({ kind: 'bottle', i, id: b }));
    if (this.area.dungeon && SAVE['bigkey_' + this.area.dungeon]) L.push({ kind: 'key', id: 'bigkey' });
    return L;
  },
  // onglet Objets : l'arme et l'outil équipés en haut, puis la grille des objets, puis la rangée des bouteilles
  invLayout() {
    const all = this.pauseItems(), O = all.filter(e => e.kind !== 'weapon' && e.kind !== 'bottle'), B = all.filter(e => e.kind === 'bottle');
    const nr = Math.max(2, Math.ceil(O.length / 5)), st = nr > 2 ? 30 : 36, cs = st - 6, by = 118 + nr * st + 10;
    const pos = [...O.map((e, k) => ({ x: 30 + (k % 5) * st, y: 118 + Math.floor(k / 5) * st, r: Math.floor(k / 5), c: k % 5 })), ...B.map((e, k) => ({ x: 30 + k * st, y: by, r: nr, c: k }))];
    return { items: [...O, ...B], pos, nr, st, cs, by, weapon: all.find(e => e.kind === 'weapon') };
  },
  pauseTabs: ['Objets', 'Sac', 'Souvenirs', 'Bestiaire', 'Quêtes', 'Carte', 'Options'],
  tabX(i) { return 12 + i * 62; },
  // le sac : matériaux, ingrédients, objet d'échange
  sacItems() { const L = Mats.owned().map(id => ({ id, n: Mats.n(id) })); const t = Troc.held(); if (t) L.push({ id: 'troc_' + t, troc: t }); return L; },
  tabLen(t) { return t === 0 ? this.invLayout().items.length : t === 1 ? this.sacItems().length : t === 2 ? Object.keys(SOUVENIRS).length : t === 3 ? BEASTS.length : 0; },
  tabCols(t) { return t === 2 ? 4 : 5; },
  optRows() {
    const pc = v => `${Math.round(v * 100)} %`, L = [
      { k: 'music', vol: true, label: () => 'Musique   ' + pc(PREFS.music) },
      { k: 'sfx', vol: true, label: () => 'Effets sonores   ' + pc(PREFS.sfx) },
      { k: 'calm', label: () => 'Secousses et flashs : ' + (calmFx() ? 'réduits' : 'normaux') },
    ];
    if (canVibe()) L.push({ k: 'vibe', label: () => 'Vibrations : ' + (PREFS.vibe ? 'oui' : 'non') });
    L.push({ k: 'quit', label: () => 'Sauvegarder et quitter' });
    return L;
  },
  updatePause() {
    if (Input.pressed('start') || Input.pressed('b')) { this.state = 'play'; SFX.menu(); return; }
    const tx = Input.lastTap; if (tx && tx.time > (this.pauseAt || 0) && performance.now() - tx.time < 250 && tx.x > W - 34 && tx.y < 32) { Input.lastTap = null; this.state = 'play'; SFX.menu(); return; }
    const nT = this.pauseTabs.length, grid = this.ptab <= 3;
    if (Input.pressed('cycle')) { this.ptab = (this.ptab + 1) % nT; this.psel = 0; this.menu = 0; SFX.menu(); }
    const tap = Input.lastTap; Input.lastTap = null;
    if (tap && performance.now() - tap.time < 250 && tap.y < 26) { const t = Math.floor((tap.x - this.tabX(0)) / 62); if (t >= 0 && t < nT) { this.ptab = t; this.psel = 0; SFX.menu(); } return; }
    const tabBy = d => { this.ptab = (this.ptab + d + nT) % nT; this.psel = 0; this.menu = 0; SFX.menu(); };
    if (!grid && !(this.ptab === 6 && this.menu < this.optRows().length - 1)) {
      if (Input.pressed('right')) tabBy(1);
      if (Input.pressed('left')) tabBy(-1);
    }
    if (this.ptab === 0) { // objets : rangées de longueurs différentes
      const g = this.invLayout(), n = g.items.length;
      if (!n) { if (Input.pressed('right')) tabBy(1); if (Input.pressed('left')) tabBy(-1); return; }
      this.psel = clamp(this.psel, 0, n - 1); const p = g.pos[this.psel];
      const at = (r, c) => g.pos.findIndex(q => q.r === r && q.c === c);
      if (Input.pressed('right')) { const k = at(p.r, p.c + 1); if (k >= 0) { this.psel = k; SFX.menu(); } else tabBy(1); }
      if (Input.pressed('left')) { if (p.c === 0) tabBy(-1); else { this.psel = at(p.r, p.c - 1); SFX.menu(); } }
      for (const [b, d] of [['down', 1], ['up', -1]]) if (Input.pressed(b)) {
        for (let r = p.r + d; r >= 0 && r <= g.nr; r += d) { const row = g.pos.map((q, k) => [q, k]).filter(([q]) => q.r === r); if (!row.length) continue; row.sort((a, b2) => Math.abs(a[0].c - p.c) - Math.abs(b2[0].c - p.c)); this.psel = row[0][1]; SFX.menu(); break; }
      }
      if (tap && performance.now() - tap.time < 250) { const k = g.pos.findIndex(q => tap.x >= q.x && tap.x < q.x + g.cs && tap.y >= q.y && tap.y < q.y + g.cs); if (k >= 0) { if (k === this.psel) Input.held.a = true, Input.prev.a = false; this.psel = k; SFX.menu(); } }
      if (Input.pressed('a')) {
        const e = g.items[this.psel]; if (!e) return;
        if (e.kind === 'tool') { Inventory.equip(e.id); SFX.menu(); this.state = 'play'; return; }
        if (e.kind === 'bottle') { if (Inventory.drink(e.i, this.player)) SFX.drink(); else SFX.nope(); }
      }
    } else if (grid) {
      const n = this.tabLen(this.ptab), C = this.tabCols(this.ptab);
      if (!n) { if (Input.pressed('right') || Input.pressed('left')) tabBy(Input.pressed('right') ? 1 : -1); return; }
      const mv = d => { const v = this.psel + d; if (v >= 0 && v < n) { this.psel = v; SFX.menu(); } };
      if (Input.pressed('right')) { if (this.psel % C === C - 1 || this.psel === n - 1) tabBy(1); else mv(1); }
      if (Input.pressed('left')) { if (this.psel % C === 0) tabBy(-1); else mv(-1); }
      if (Input.pressed('down')) mv(C); if (Input.pressed('up')) mv(-C);
      // toucher une case
      if (tap && performance.now() - tap.time < 250) { const g = this.ptab === 3 ? this.beastGeom() : this.gridGeom(C), i = Math.floor((tap.x - g.x0) / g.cw), j = Math.floor((tap.y - g.y0) / g.ch); if (i >= 0 && i < C && j >= 0) { const k = j * C + i; if (k < n) { this.psel = k; SFX.menu(); } } }
    } else if (this.ptab === 4) {
      const n = questLog().length; if (Input.pressed('down') && this.psel < n - 1) { this.psel++; SFX.menu(); } if (Input.pressed('up') && this.psel > 0) { this.psel--; SFX.menu(); }
    } else if (this.ptab === 6) {
      Input.lastTap = tap; // relâché sur un bouton (lu plus haut pour les onglets)
      const rows = this.optRows(), n = rows.length; this.menuNav(n); this.menu = Math.min(this.menu, n - 1);
      // volumes : gauche-droite par pas de 10 %, ou le doigt glissé le long du bouton (la valeur suit le doigt)
      const setVol = (key, v) => { v = clamp(Math.round(v * 10) / 10, 0, 1); if (v === PREFS[key]) return; PREFS[key] = v; savePrefs(); Music.setVolumes(); if (key === 'sfx') SFX.menu(); };
      const atX = x => { const bw = this.menuBW || 150, x0 = W / 2 - bw / 2 + 10; return (x - x0) / (bw - 20); };
      const flip = k => { PREFS[k] = k === 'calm' ? !calmFx() : !PREFS[k]; savePrefs(); SFX.menu(); if (k === 'vibe' && PREFS.vibe && canVibe()) try { navigator.vibrate(30); } catch (_) {} };
      const r = rows[this.menu];
      if (r.vol && Input.pressed('right')) setVol(r.k, PREFS[r.k] + 0.1);
      if (r.vol && Input.pressed('left')) setVol(r.k, PREFS[r.k] - 0.1);
      if (!r.vol && r.k !== 'quit' && (Input.pressed('right') || Input.pressed('left'))) flip(r.k);
      const hv = Input.hover; if (hv) { const i = Math.floor((hv.y - OPT_Y + 2) / 16); if (rows[i] && rows[i].vol && Math.abs(hv.x - W / 2) < (this.menuBW || 150) / 2 + 6) { this.menu = i; setVol(rows[i].k, atX(hv.x)); } }
      const t0 = Input.lastTap, ti = this.menuTap(rows, OPT_Y, W / 2, (this.menuBW || 150) / 2 + 6); let go = Input.pressed('a') && r.k === 'quit';
      if (Input.pressed('a') && !r.vol && r.k !== 'quit') flip(r.k);
      if (ti >= 0) { this.menu = ti; const q = rows[ti]; if (q.vol) setVol(q.k, atX(t0.x)); else if (q.k === 'quit') go = true; else flip(q.k); }
      if (go) { SFX.menu(); persist(); this.state = 'title'; this.view = 'title'; this.menu = 0; }
    }
  },
  gridGeom(C) { return C === 5 ? { x0: 30, y0: 74, cw: 40, ch: 40 } : { x0: 34, y0: 74, cw: 48, ch: 48 }; },
  beastGeom() { const rows = Math.ceil(BEASTS.length / 5); return { x0: 30, y0: 74, cw: 40, ch: Math.min(34, Math.floor(166 / rows)) }; },
  // cadres communs des onglets : panneau gauche (liste) et panneau droit (fiche)
  pauseFrames(lh = 186, rh = 186) { panel(22, 54, 208, lh); if (rh) panel(250, 54, 206, rh); },
  label(t, x, y) { ptext(t, x, y, { size: 6, font: 't', bold: true, color: UIC.title }); },
  drawPause() {
    woodBg();
    this.pauseTabs.forEach((t, i) => woodBtn(this.tabX(i), 7, 58, 15, t, i === this.ptab, 5.5));
    woodBtn(W - 26, 6, 20, 17, '', false);
    ctx.strokeStyle = UIC.cream; ctx.lineWidth = 2; ctx.lineCap = 'square'; ctx.beginPath(); ctx.moveTo(W - 20, 10); ctx.lineTo(W - 12, 18); ctx.moveTo(W - 12, 10); ctx.lineTo(W - 20, 18); ctx.stroke();
    const obj = Story.objective();
    if (obj) { const t = 'Objectif : ' + obj, fs = textW(t, 6.5 * UI_TXT) > W - 50 ? (textW(t, 5.5 * UI_TXT) > W - 50 ? 4.8 : 5.5) : 6.5; ribbon(W / 2, 30, t, fs); }
    if (this.ptab === 0) this.drawInventory();
    if (this.ptab === 1) this.drawSac();
    if (this.ptab === 2) this.drawSouvenirs();
    if (this.ptab === 3) this.drawBestiary();
    if (this.ptab === 4) this.drawQuests();
    if (this.ptab === 5) this.drawMapTab();
    if (this.ptab === 6) {
      const rows = this.optRows();
      panel(130, 54, 220, 60 + rows.length * 16);
      gtext('Options', W / 2, 56, 20);
      ptext(`Progression du jeu : ${Progress.pct()} %`, W / 2, 82, { size: 8, align: 'center', color: UIC.soft });
      this.drawMenu(rows.map(r => r.label()), W / 2, OPT_Y);
      const bw = this.menuBW || 150, x0 = Math.round(W / 2 - bw / 2 + 10), tw = bw - 20;
      rows.forEach((r, i) => { if (!r.vol) return; const y = OPT_Y + i * 16 + 9; R(x0, y, tw, 1, 'rgba(18,12,26,.55)'); R(x0, y, Math.round(tw * PREFS[r.k]), 1, '#ffd860'); R(x0 + Math.round(tw * PREFS[r.k]) - 1, y - 1, 2, 3, '#fff2c0'); }); // jauge : on peut la glisser au doigt
      const cur = rows[this.menu]; if (cur && cur.k !== 'quit') ptext(cur.vol ? '◂ ▸ ou glisse le doigt : régler le volume' : '◂ ▸ ou A : changer', W / 2, OPT_Y + rows.length * 16 + 2, { size: 6, align: 'center', color: UIC.soft });
    }
    if (!Input.padVisible) {
      const roll = Heroes.def().roll;
      wtext('Flèches : choisir · Espace : utiliser · E : onglet suivant · Échap : fermer' + (roll ? ' · L = roulade' : ''), W / 2, H - 10, { size: 6, align: 'center', color: '#d9bf8c' });
    }
  },
  drawCell(x, y, w, h, on, has) { cellBox(x, y, w - 4, h - 4, on, !has); },
  drawInventory() {
    const g = this.invLayout(), L = g.items, sel = L[this.psel], tool = Inventory.tool();
    panel(22, 54, 196, g.by + g.cs + 6 - 54);
    // équipé : arme sur A, outil sur B
    this.label('Équipé', 30, 59);
    const eq = (x, k, c, tint, id, extra) => { cellBox(x, 68, 30, 30, false, !id, tint); if (id) drawItemIcon(id, x + 15, 81, 1.1); keyCap(x + 35, 71, k, c); if (id) { ptext(Inventory.item(id).name, x + 35, 83, { size: 6.5 }); if (extra) ptext(extra, x + 35 + textW(Inventory.item(id).name, 6.5 * UI_TXT) + 3, 83, { size: 6.5, color: UIC.mute }); } };
    eq(30, 'A', UIC.red, '#f3d6c4', g.weapon && g.weapon.id);
    const ti = tool && Inventory.item(tool); eq(118, 'B', '#6a4fb0', '#e2d6ee', tool, ti && ti.ammo ? String(Inventory.ammo(ti.ammo)) : '');
    R(30, 104, 180, 1, UIC.parchD);
    this.label('Objets', 30, 108);
    for (let k = 0; k < g.nr * 5; k++) { const x = 30 + (k % 5) * g.st, y = 118 + Math.floor(k / 5) * g.st; if (!g.pos.some((q, i) => q.r < g.nr && q.x === x && q.y === y)) cellBox(x, y, g.cs, g.cs, false, true); }
    this.label('Bouteilles', 30, g.by - 10);
    for (let k = 0; k < 5; k++) if (!g.pos.some(q => q.r === g.nr && q.c === k)) cellBox(30 + k * g.st, g.by, g.cs, g.cs, false, true);
    L.forEach((e, k) => {
      const p = g.pos[k], on = k === this.psel;
      cellBox(p.x, p.y, g.cs, g.cs, on, false);
      drawItemIcon(e.id, p.x + g.cs / 2, p.y + g.cs / 2 - 1, g.cs > 26 ? 1.1 : 1);
      if (e.kind === 'tool' && tool === e.id) keyCap(p.x + 1, p.y + 1, 'B', '#6a4fb0');
      const it = Inventory.item(e.id); if (it && it.ammo) text(String(Inventory.ammo(it.ammo)), p.x + g.cs - 2, p.y + g.cs - 8, { size: 6, align: 'right', bold: true, color: '#fff6e0', shadowColor: UIC.dark });
    });
    // fiche de l'objet choisi
    const rx = 236, rw = 222; panel(rx, 54, rw, 84);
    const it = sel && (sel.id === 'bigkey' ? { name: 'Grande clé', desc: 'Ouvre la porte du boss de ce donjon.' } : Inventory.item(sel.id === 'vide' ? 'bouteille' : sel.id));
    if (it) {
      cellBox(rx + 6, 60, 46, 46, false, false, '#fbeccb'); drawItemIcon(sel.id, rx + 29, 82, 2);
      ptext(it.name, rx + 58, 60, { size: 7.5, font: 't', bold: true });
      const tags = [{ tool: 'Outil', gear: 'Équipement', bottle: sel.id === 'vide' ? 'Bouteille' : 'Boisson', key: 'Clé' }[sel.kind] || 'Objet'];
      if (sel.kind === 'tool' && tool === sel.id) tags.push('Sur B');
      let tx = rx + 58; tags.forEach((t, i) => { const w = textW(t, 5, 't') + 8; R(tx, 71, w, 8, i ? UIC.gold : UIC.woodD); text(t, tx + 4, 72.5, { size: 5, font: 't', color: i ? UIC.ink : UIC.cream, shadow: false }); tx += w + 4; });
      wrap(it.desc, rw - 66, 6.5 * UI_TXT).slice(0, 4).forEach((l, i) => ptext(l, rx + 58, 82 + i * 8.5, { size: 6.5, color: UIC.soft }));
      const act = sel.kind === 'tool' ? 'Équiper sur B' : sel.kind === 'bottle' && sel.id !== 'vide' ? 'Boire' : '';
      let ax = rx + 8; if (act) { keyCap(ax, 125, 'A', UIC.red); ptext(act, ax + 12, 125, { size: 6.5 }); ax += 22 + textW(act, 6.5 * UI_TXT); }
      keyCap(ax, 125, 'B', '#9a7a5a'); ptext('Fermer', ax + 12, 125, { size: 6.5, color: UIC.mute });
    } else ptext('Aucun objet pour l\'instant.', rx + 10, 64, { size: 7, color: UIC.mute });
    // la sacoche : écus, munitions, compteurs
    const sy = 152; panel(rx, sy, rw, 88); this.label('Sacoche', rx + 8, sy + 4);
    const best = (ids, def) => { for (const id of ids) if (Inventory.has(id)) return Inventory.item(id).name; return def; };
    const rows = [['money', `${Wallet.get()} / ${Wallet.cap()} écus`, Wallet.get() / Wallet.cap(), '#e0a743', best(['bourse_geante', 'grande_bourse', 'bourse'], 'Petite bourse')]];
    const bag = best(['sacoche_voyage', 'carquois'], 'Sacoche');
    if (Inventory.has('lance_pierre')) rows.push(['cailloux', `${Inventory.ammo('cailloux')} / ${Inventory.ammoMax('cailloux')} cailloux`, Inventory.ammo('cailloux') / Inventory.ammoMax('cailloux'), '#8c8a94', bag]);
    if (Inventory.has('petards')) rows.push(['petards', `${Inventory.ammo('petards')} / ${Inventory.ammoMax('petards')} pétards`, Inventory.ammo('petards') / Math.max(1, Inventory.ammoMax('petards')), '#c8302e', bag]);
    rows.forEach(([ic, t, v, c, up], i) => { const y = sy + 15 + i * 13; drawItemIcon(ic, rx + 14, y + 4, 0.8); ptext(t, rx + 24, y, { size: 6.5 }); gauge(rx + 116, y + 1, 44, v, c); ptext(up, rx + rw - 8, y + 2, { size: 3.8, font: 't', align: 'right', color: UIC.mute }); });
    const C = [['fragment', `${SAVE.fragments || 0} / 6`], ['star', `${Progress.pct()} %`]];
    if (SAVE.hpieces) C.splice(1, 0, ['piece_coeur', `${SAVE.hpieces % 4} / 4`]);
    if (SAVE.fliesIntro) C.splice(C.length - 1, 0, ['luciole', `${Flies.n()} / 30` + (Flies.pow() ? ` ★${Flies.pow()}` : '')]);
    if (Inventory.ingredient('champignons')) C.splice(C.length - 1, 0, ['champignons', `${Inventory.ingredient('champignons')}`]);
    if (this.area.rooms) C.splice(C.length - 1, 0, ['cle', `${Keys.get()}`]);
    if (this.area.id === 'castle') C.splice(C.length - 1, 0, ['seal', `${SEALS.filter(q => SAVE[q[0]]).length} / 5`]);
    R(rx + 8, sy + 56, rw - 16, 1, UIC.parchD);
    C.forEach(([ic, t], i) => { const x = rx + 10 + (i % 4) * 52, y = sy + 61 + Math.floor(i / 4) * 12; if (ic === 'star') ptext('★', x + 4, y, { size: 7, align: 'center', color: UIC.title }); else drawItemIcon(ic, x + 4, y + 4, 0.75); ptext(t, x + 12, y, { size: 6.5, color: ic === 'star' ? UIC.title : UIC.ink }); });
  },
  drawSac() {
    const L = this.sacItems(), C = 5, g = this.gridGeom(C);
    this.pauseFrames();
    this.label('Sac : matériaux et ingrédients', g.x0, g.y0 - 14);
    for (let k = 0; k < Math.max(15, Math.ceil(L.length / C) * C); k++) {
      const i = k % C, j = Math.floor(k / C), x = g.x0 + i * g.cw, y = g.y0 + j * g.ch, e = L[k], on = k === this.psel;
      this.drawCell(x, y, g.cw, g.ch, on && !!e, !!e); if (!e) continue;
      drawItemIcon(e.id, x + g.cw / 2 - 2, y + g.ch / 2 - 4, 1.1);
      if (e.n) text('×' + e.n, x + g.cw - 7, y + g.ch - 13, { size: 6, align: 'right', bold: true, color: '#fff6e0', shadowColor: UIC.dark });
    }
    const e = L[this.psel], rx = 258;
    if (e) {
      const name = e.troc ? TROC_ITEMS[e.troc] : MATS[e.id].name, desc = e.troc ? 'Un objet à échanger. Quelqu\'un, quelque part, en a sûrement besoin.' : MATS[e.id].desc + (MATS[e.id].rare ? ' Matériau rare : Bertrand s\'en sert à la forge.' : ' Ça pourrait intéresser un marchand.');
      ptext(name, rx, 62, { size: 8, bold: true, font: 't', color: UIC.title }); wrap(desc, 190, 7.5 * UI_TXT).forEach((l, i) => ptext(l, rx, 80 + i * 11, { size: 7.5, color: UIC.soft }));
    } else wrap('Ton sac est vide. Cueille, pêche, casse des rochers : tout se revend chez Amandine ou se cuisine chez Mamie.', 190, 7.5 * UI_TXT).forEach((l, i) => ptext(l, rx, 64 + i * 11, { size: 7.5, color: UIC.mute }));
    const up = Object.keys(UPGRADES).filter(id => Upg.lv(id)); if (up.length) wrap('Forge : ' + up.map(id => UPGRADES[id].name + ' ' + '★'.repeat(Upg.lv(id))).join(' · '), 190, 6.5).forEach((l, i, a) => ptext(l, rx, 232 - (a.length - i) * 9, { size: 6.5, color: UIC.title }));
  },
  drawBestiary() {
    const C = 5, g = this.beastGeom(), n = Bestiary.nFull();
    this.pauseFrames();
    this.label(`Bestiaire : ${n} / ${BEASTS.length}` + (SAVE.encyclo ? '  ★' : ''), g.x0, g.y0 - 14);
    BEASTS.forEach((b, k) => {
      const i = k % C, j = Math.floor(k / C), x = g.x0 + i * g.cw, y = g.y0 + j * g.ch, kills = Bestiary.kills(b.k), seen = kills || (SAVE.seen || {})[b.k];
      this.drawCell(x, y, g.cw, g.ch, k === this.psel, !!seen);
      const hd = seen ? beastHead(b) : null, hs = g.ch - 10;
      if (hd) { ctx.globalAlpha = kills ? 1 : 0.45; ctx.drawImage(kills ? hd.img : hd.sil, x + (g.cw - 4 - hs) / 2, y + 2, hs, hs); ctx.globalAlpha = 1; } // la tête de l'animal ; une silhouette s'il n'est pas encore vaincu
      else ptext(seen ? '?' : '', x + g.cw / 2 - 2, y + g.ch / 2 - 8, { size: 10, align: 'center', color: UIC.mute, bold: true });
      if (kills) ptext(Bestiary.full(b) ? '★' : String(kills), x + g.cw - 8, y + g.ch - 14, { size: 6.5, align: 'right', color: Bestiary.full(b) ? UIC.red : UIC.ink, bold: true });
      if (b.boss) R(x + 2, y + 2, 4, 4, UIC.gold); else if (b.mini) R(x + 2, y + 2, 4, 4, '#8a7a6a');
    });
    const b = BEASTS[this.psel], kills = Bestiary.kills(b.k), seen = kills || (SAVE.seen || {})[b.k], rx = 258;
    wrap('Récompenses chez Arthur, au village : 5, 12 et ' + BEASTS.length + ' fiches complètes.', 190, 6.5 * UI_TXT).forEach((l, i, a) => ptext(l, rx, 232 - (a.length - i) * 9, { size: 6.5, color: UIC.mute }));
    if (!seen) { ptext('???', rx, 62, { size: 9, bold: true, font: 't', color: UIC.mute }); wrap('Une créature que tu n\'as pas encore croisée.', 190, 7.5 * UI_TXT).forEach((l, i) => ptext(l, rx, 80 + i * 11, { size: 7.5, color: UIC.mute })); return; }
    if (!kills) { ptext('???', rx, 62, { size: 9, bold: true, font: 't', color: UIC.mute }); wrap('Tu l\'as croisée. Bats-la pour en savoir plus.', 190, 7.5 * UI_TXT).forEach((l, i) => ptext(l, rx, 80 + i * 11, { size: 7.5, color: UIC.mute })); return; }
    beastPortrait(b, 353, 204, 0);
    ptext(b.name, rx, 62, { size: 8, bold: true, font: 't', color: UIC.title });
    ptext((b.boss ? 'Gardien · ' : b.mini ? 'Mini-boss · ' : '') + b.zone, rx, 76, { size: 7, color: UIC.mute });
    ptext(`Vaincu${b.boss || b.mini ? '' : 's'} : ${kills}` + (b.boss || b.mini ? '' : ` / 10`), rx, 90, { size: 7.5 });
    if (Bestiary.full(b)) { const wl = wrap('Points faibles : ' + b.weak, 190, 7.5 * UI_TXT); wl.forEach((l, i) => ptext(l, rx, 104 + i * 11, { size: 7.5, color: UIC.red })); wrap('« ' + b.note + ' »', 190, 7.5 * UI_TXT).forEach((l, i) => ptext(l, rx, 110 + wl.length * 11 + i * 11, { size: 7.5, color: UIC.soft })); }
    else ptext('Fiche complète à 10 victoires.', rx, 104, { size: 7.5, color: UIC.mute });
  },
  // le journal des quêtes : principales (souvenirs) et secondaires
  drawQuests() {
    const L = questLog(); this.psel = clamp(this.psel, 0, Math.max(0, L.length - 1));
    const done = L.filter(q => q.st === 'done').length;
    this.pauseFrames(186, L.length ? 186 : 0);
    this.label(`Quêtes : ${done} terminée${done > 1 ? 's' : ''}`, 30, 60);
    if (!L.length) { wrap('Aucune quête pour l\'instant. Les « ! » montrent qui a besoin d\'aide.', 190, 7.5 * UI_TXT).forEach((l, i) => ptext(l, 30, 78 + i * 11, { size: 7.5, color: UIC.mute })); return; }
    const per = 10, top = clamp(this.psel - 4, 0, Math.max(0, L.length - per));
    L.slice(top, top + per).forEach((q, k) => {
      const i = top + k, y = 74 + k * 15, on = i === this.psel;
      if (on) { R(27, y - 3, 198, 14, UIC.goldL); R(28, y - 2, 196, 12, UIC.sel); } else R(28, y + 11, 196, 1, UIC.parchD);
      const ic = q.st === 'done' ? ['✓', '#3a8a4a'] : q.st === 'new' ? ['!', UIC.red] : ['•', UIC.gold];
      ptext(ic[0], 35, y, { size: 8, align: 'center', bold: true, color: ic[1] }); ptext(q.name, 43, y, { size: 7, color: q.st === 'done' ? UIC.mute : UIC.ink, bold: on });
    });
    if (L.length > per) ptext(`${this.psel + 1} / ${L.length}`, 126, 226, { size: 6.5, align: 'center', color: UIC.mute });
    const q = L[this.psel], rx = 258;
    wrap(q.name, 190, 8 * UI_TXT).slice(0, 2).forEach((l, i) => ptext(l, rx, 62 + i * 11, { size: 8, bold: true, color: UIC.title }));
    ptext(q.giver, rx, 86, { size: 7, color: UIC.mute });
    wrap(q.hint, 190, 7.5 * UI_TXT).forEach((l, i) => ptext(l, rx, 102 + i * 11, { size: 7.5, color: q.st === 'done' ? UIC.mute : UIC.soft }));
    ptext(q.main ? 'Quête de souvenir' : 'Quête secondaire', rx, 226, { size: 5, font: 't', color: UIC.mute });
  },
  drawSouvenirs() {
    const ids = Object.keys(SOUVENIRS), C = 4, g = this.gridGeom(C), n = ids.filter(k => SAVE.souv && SAVE.souv[k]).length;
    this.pauseFrames();
    this.label(`Souvenirs : ${n} / 7`, 30, g.y0 - 14);
    ids.forEach((id, k) => {
      const i = k % C, j = Math.floor(k / C), x = g.x0 + i * g.cw, y = g.y0 + j * g.ch, has = SAVE.souv && SAVE.souv[id];
      this.drawCell(x, y, g.cw, g.ch, k === this.psel, !!has);
      if (has) drawSouvenir(id, x + g.cw / 2 - 2, y + g.ch / 2 - 2, 1.2); else ptext('?', x + g.cw / 2 - 2, y + g.ch / 2 - 9, { size: 12, align: 'center', color: UIC.mute, bold: true });
    });
    const id = ids[this.psel], S = SOUVENIRS[id], has = SAVE.souv && SAVE.souv[id], rx = 258;
    if (has) { ptext(S.name, rx, 62, { size: 8, bold: true, font: 't', color: UIC.title }); wrap(S.desc, 190, 7.5 * UI_TXT).forEach((l, i) => ptext(l, rx, 80 + i * 11, { size: 7.5, color: UIC.soft })); }
    else { ptext('???', rx, 62, { size: 9, bold: true, font: 't', color: UIC.mute }); wrap('Un objet de ton monde, perdu quelque part dans le royaume. Les habitants qui ont besoin d\'aide le savent peut-être.', 190, 7.5 * UI_TXT).forEach((l, i) => ptext(l, rx, 80 + i * 11, { size: 7.5, color: UIC.mute })); }
    if (n === 7) wrap('Collection complète ! Une surprise t\'attend à la fin.', 190, 7.5 * UI_TXT).forEach((l, i) => ptext(l, rx, 214 + i * 11, { size: 7.5, color: UIC.red }));
  },
  drawMapTab() {
    const A = this.area;
    if (A.map) { this.drawMap(W / 2 - 72, 64); return; }
    const bw = A.zone ? 260 : 360, bh = 160, s = Math.min(bw / A.w, bh / A.h), w = A.w * s, h = A.h * s, x0 = A.zone ? 40 : (W - w) / 2, y0 = 62;
    panel(x0, y0, w, h); ctx.drawImage((A.paint && IMG[A.paint]) || A.layer, x0, y0, w, h); R(x0, y0, w, h, 'rgba(60,30,10,.18)');
    for (const e of A.ents) if (e.isHouse && !e.ghost) R(x0 + (e.x - e.w / 2) * s, y0 + (e.y - e.h) * s, e.w * s, e.h * s, '#a85a3a');
    if (Math.floor(this.t * 3) % 2) { R(x0 + this.player.x * s - 3, y0 + this.player.y * s - 3, 6, 6, UIC.dark); R(x0 + this.player.x * s - 2, y0 + this.player.y * s - 2, 4, 4, UIC.redL); }
    ribbon(x0 + w / 2, y0 + h - 4, A.name, 6.5);
    if (A.zone) this.drawWorldMini(x0 + w + 14, y0);
  },
  // petite carte du royaume : où l'on est
  drawWorldMini(x, y) {
    const Z = [['sanctuaire', 1, 0, 'Sanct.'], ['collines', 2, 0, 'Collines'], ['col', 3, 0, 'Col'], ['montagne', 4, 0, 'Mont.'], ['route_nord', 2, 1, 'Route'], ['foret', 0, 2, 'Forêt'], ['oree', 1, 2, 'Orée'], ['royaume', 2, 2, 'Village'], ['pres', 2, 3, 'Prés'], ['terres', 0, 4, 'Terres'], ['lande', 1, 4, 'Lande'], ['lac', 2, 4, 'Lac'], ['dunes', 3, 4, 'Dunes'], ['cote', 4, 4, 'Côte']];
    panel(x, y, 148, 108);
    for (const [id, cx, cy, name] of Z) { const on = this.area.id === id, seen = SAVE.visitedZ && SAVE.visitedZ[id], X = x + 2 + cx * 29, Y = y + 2 + cy * 21; cellBox(X, Y, 27, 19, on, !seen && !on); if (on && Math.floor(this.t * 3) % 2) R(X + 11, Y + 2, 4, 4, UIC.redL); if (seen || on) ptext(name, X + 13.5, Y + 11, { size: 5, align: 'center', color: on ? UIC.red : UIC.soft }); }
  },
  drawMap(x0, y0) {
    const A = this.area, cw = 48, ch = 28, M = A.map, C = A.rooms.cols;
    x0 -= (C - 3) * cw / 2;
    const nr = A.rooms.rows; panel(x0 - 8, y0 - 6, C * cw + 16, 22 + nr * ch + 8);
    ptext(M.title, x0 + C * cw / 2, y0, { size: 7, align: 'center', font: 't', bold: true, color: UIC.title });
    const links = M.links;
    const cell = i => ({ x: x0 + (i % C) * cw, y: y0 + 16 + Math.floor(i / C) * ch });
    const seen = i => SAVE.visited && SAVE.visited[A.id + i];
    for (const [a, b] of links) { if (!seen(a) && !seen(b)) continue; const p = cell(a), q = cell(b); R(Math.min(p.x, q.x) + cw / 2 - 2, Math.min(p.y, q.y) + ch / 2 - 2, Math.abs(p.x - q.x) + 4, Math.abs(p.y - q.y) + 4, UIC.woodD); }
    for (const i of A.rooms.list) {
      if (!seen(i)) continue;
      const p = cell(i), cur = i === this.room;
      cellBox(p.x + 4, p.y + 3, cw - 8, ch - 6, cur, false);
      if (cur && Math.floor(this.t * 3) % 2) R(p.x + cw / 2 - 2, p.y + ch / 2 - 2, 4, 4, UIC.redL);
      if (i === M.boss) ptext(SAVE[M.bossFlag] ? '✓' : '☠', p.x + cw / 2, p.y + 7, { size: 9, align: 'center', color: SAVE[M.bossFlag] ? '#3a8a4a' : UIC.red });
    }
  },

  // ---------- boutique ----------
  openShop(id) { this.shop = { id, sel: 0, msg: '', msgT: 0 }; this.state = 'shop'; },
  updateShop(dt) {
    const sh = this.shop, items = Shop.def(sh.id).items;
    if (sh.msgT > 0) sh.msgT -= dt;
    if (Input.pressed('b') || Input.pressed('start')) { this.state = 'play'; this.shop = null; Input.prev.b = true; SFX.menu(); return; }
    if (Input.pressed('down')) { sh.sel = (sh.sel + 1) % items.length; SFX.menu(); }
    if (Input.pressed('up')) { sh.sel = (sh.sel + items.length - 1) % items.length; SFX.menu(); }
    if (Input.pressed('a')) {
      const e = items[sh.sel], res = Shop.buy(sh.id, e);
      if (res.ok) { SFX.buy(); sh.msg = 'Merci ! ' + Inventory.item(e.id).name + ' ajouté' + (Inventory.item(e.id).kind === 'drink' ? 'e dans ta bouteille.' : ' à ton inventaire.'); }
      else { SFX.nope(); sh.msg = res.why + '.'; }
      sh.msgT = 2.2;
    }
  },
  drawShop() {
    const sh = this.shop, def = Shop.def(sh.id), bw = 340, bh = 204, bx = (W - bw) / 2, by = 30;
    R(0, 0, W, H, 'rgba(20,10,4,.55)'); panel(bx, by, bw, bh);
    ribbon(W / 2, by - 12, def.name, 8, 't');
    drawItemIcon('money', bx + bw - 62, by + 11, 0.9); ptext(`${Wallet.get()} écus`, bx + bw - 54, by + 6, { size: 7.5, bold: true, color: UIC.title });
    def.items.forEach((e, i) => {
      const it = Inventory.item(e.id), st = Shop.state(sh.id, e), on = i === sh.sel, y = by + 18 + i * 24;
      if (on) { R(bx + 9, y - 1, bw - 18, 24, UIC.goldL); R(bx + 10, y, bw - 20, 22, UIC.sel); swordCursor(bx + 6, y + 11); } else R(bx + 10, y + 22, bw - 20, 1, UIC.parchD);
      cellBox(bx + 14, y + 2, 18, 18, false, false); drawItemIcon(e.id === 'cailloux10' ? 'cailloux' : e.id, bx + 23, y + 11, 0.85);
      ptext(it.name, bx + 40, y + 2, { size: 8.5, color: st.ok ? UIC.ink : UIC.mute, bold: on });
      if (!st.ok) ptext(st.why, bx + 40, y + 12, { size: 6.5, color: UIC.red });
      if (e.cost) { const [k, n] = Object.entries(e.cost)[0]; drawItemIcon(k, bx + bw - 54, y + 12, 1); ptext(String(n), bx + bw - 46, y + 7, { size: 8.5, color: st.ok ? UIC.title : UIC.mute, bold: true }); }
      else { drawItemIcon('money', bx + bw - 54, y + 12, 0.8); ptext(String(e.price), bx + bw - 46, y + 7, { size: 8.5, color: st.ok ? UIC.title : UIC.mute, bold: true }); }
    });
    const e = def.items[sh.sel], desc = sh.msgT > 0 ? sh.msg : Inventory.item(e.id).desc;
    R(bx + 10, by + bh - 38, bw - 20, 1, UIC.parchD);
    wrap(desc, bw - 28, 7.5 * UI_TXT).slice(0, 2).forEach((l, i) => ptext(l, bx + 14, by + bh - 32 + i * 11, { size: 7.5, color: sh.msgT > 0 ? UIC.red : UIC.soft, bold: sh.msgT > 0 }));
    wtext('A : acheter   ·   B : sortir', W / 2, by + bh + 9, { size: 7, align: 'center' });
  },

  // ---------- titre, parties, choix du héros ----------
  titleItems() { const items = ['Jouer']; if (Debug.on()) items.push('Menu debug'); if (!PWA.installed()) items.push('Installer l\'appli'); return items; },
  menuTap(items, y0, x0 = W / 2, half = 90) {
    const tap = Input.lastTap; Input.lastTap = null;
    if (!tap || performance.now() - tap.time > 250) return -1;
    const i = Math.floor((tap.y - y0 + 2) / 16); return i >= 0 && i < items.length && Math.abs(tap.x - x0) < half ? i : -1;
  },
  updateTitle() {
    const items = this.titleItems(); if (this.menu >= items.length) this.menu = 0;
    if (this.installHelp) { if (Input.anyPressed() || Input.pressed('b')) { this.installHelp = false; SFX.menu(); } return; }
    this.menuNav(items.length);
    const tp = Input.lastTap; if (tp && performance.now() - tp.time < 250 && tp.x > W - 70 && tp.y > H - 24) { Input.lastTap = null; Debug.tapVersion(); return; } // 5 tapes sur le numéro de version : menu debug
    const ti = this.menuTap(items, IMG.title_bg ? TITLE_MENU_Y : 112); let go = Input.anyPressed(); if (ti >= 0) { this.menu = ti; go = true; }
    if (go) {
      audioUnlock(); SFX.menu();
      if (items[this.menu].startsWith('Installer')) { PWA.install().then(ok => { if (!ok) this.installHelp = true; }); return; }
      if (items[this.menu] === 'Menu debug') { this.state = 'debug'; this.menu = 0; Debug.page = null; return; }
      this.state = 'slots'; this.slotSel = 0; this.erasing = false;
    }
  },
  updateDebug() {
    const items = Debug.items(); this.menuNav(items.length); const s0 = this.debugTop(items.length);
    const ti = this.menuTap(items.slice(s0, s0 + DEBUG_ROWS), 44); let go = Input.pressed('a') || Input.pressed('start'); if (ti >= 0) { this.menu = ti + s0; go = true; }
    if (Input.pressed('b')) { SFX.menu(); if (Debug.page) { Debug.page = null; this.menu = 0; } else { this.state = 'title'; this.menu = 0; } return; }
    const back = () => { if (Debug.page) { Debug.page = null; this.menu = 0; } else { this.state = 'title'; this.menu = 0; } };
    if (go) { SFX.menu(); Debug.pick(this.menu, this, back); }
  },
  drawDebug() {
    woodBg();
    ribbon(W / 2, 8, { donjons: 'Donjons · debug', combats: 'Combats · debug', cartes: 'Cartes · debug', zones: 'Toutes les zones · debug', interieurs: 'Intérieurs · debug' }[Debug.page] || 'Menu debug', 8, 't');
    wtext('Sacha, invincible · rien n\'est sauvegardé', W / 2, 29, { size: 7, align: 'center', color: '#d9bf8c' });
    const items = Debug.items(), s0 = this.debugTop(items.length);
    this.drawMenu(items.slice(s0, s0 + DEBUG_ROWS), W / 2, 44, this.menu - s0);
    if (s0 + DEBUG_ROWS < items.length) wtext(`${s0 > 0 ? '▲ ' : ''}▼  ${this.menu + 1} / ${items.length}`, W / 2, 44 + DEBUG_ROWS * 16, { size: 7, align: 'center', color: '#d9bf8c' });
  },
  debugTop(n) { return Math.max(0, Math.min(n - DEBUG_ROWS, this.menu - Math.floor(DEBUG_ROWS / 2))); }, // liste longue : la fenêtre suit la sélection
  drawTitle() { // (TITLE_MENU_Y : hauteur du menu sur l'image d'accueil)
    if (IMG.title_bg) { // écran d'accueil illustré (assets/ui/title.jpg) : logo, enfants et royaume y sont déjà
      const im = IMG.title_bg, k = Math.max(W / im.width, H / im.height), w = im.width * k, h = im.height * k;
      smoothOn(); ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); smoothOff();
      this.drawMenu(this.titleItems(), W / 2, TITLE_MENU_Y); // sous la vallée, au-dessus des têtes des enfants
      if (this.installHelp) this.drawInstallHelp();
      text(VERSION, W - 6, H - 11, { size: 7, align: 'right', color: '#9aa0c0', shadowColor: UIC.dark });
      text(Input.gamepadName ? 'Manette prête' : 'Manette · clavier · tactile', 6, H - 11, { size: 7, color: '#9aa0c0', shadowColor: UIC.dark });
      return;
    }
    this.drawTitleBackdrop(true);
    const pines = IMG.pine1, r = seeded(9);
    if (pines) for (let row = 0; row < 3; row++) {
      for (let i = -1; i < 18; i++) { const x = i * 30 + r() * 14 + row * 11, y = 170 + row * 22 + r() * 8, s = 0.55 + row * 0.15; ctx.drawImage(pines, x, y - 108 * s, 60 * s, 108 * s); }
      const fog = ctx.createLinearGradient(0, 96, 0, 150); fog.addColorStop(0, 'rgba(7,13,31,0)'); fog.addColorStop(1, `rgba(7,13,31,${0.45 - row * 0.12})`); ctx.fillStyle = fog; ctx.fillRect(0, 96, W, H - 96); // brume : le château reste net
    }
    R(0, 240, W, 30, '#0a1420');
    ctx.globalAlpha = 0.25 + 0.1 * Math.sin(this.t * 2); ell(W / 2, 238, 70, 10, '#ffcf7a'); ctx.globalAlpha = 1;
    // les trois enfants face à la forêt
    if (DATA.heroes) Heroes.order().forEach((id, i) => drawHero(id, W / 2 + (i - 1) * 34, 248, 'up', false, this.t, 48 / heroHeight(id)));
    // logo : titre gothique doré, fleurons
    const halo = ctx.createRadialGradient(W / 2, 40, 10, W / 2, 40, 130); halo.addColorStop(0, `rgba(70,90,180,${0.32 + 0.08 * Math.sin(this.t * 1.5)})`); halo.addColorStop(1, 'rgba(70,90,180,0)');
    ctx.fillStyle = halo; ctx.fillRect(W / 2 - 140, 0, 280, 90);
    const lw = textW('Escape Night ', 44, 'g'), l2 = textW('2', 44, 'g'), lx = W / 2 - (lw + l2) / 2;
    gtext('Escape Night', lx, 14, 44, { align: 'left' });
    gtext('2', lx + lw, 14, 44, { align: 'left', colors: ['#ffb0a8', UIC.redL, UIC.red] });
    flourish(W / 2 - 110, 66, 220);
    text('Le royaume d\'Aube-Figée', W / 2, 73, { size: 9, align: 'center', font: 't', color: '#e8dcc0', shadowColor: UIC.dark });
    this.drawMenu(this.titleItems(), W / 2, 112);
    if (this.installHelp) this.drawInstallHelp();
    text(VERSION, W - 6, H - 11, { size: 7, align: 'right', color: '#7a7a9a' });
    text(Input.gamepadName ? 'Manette prête' : 'Manette · clavier · tactile', 6, H - 11, { size: 7, color: '#7a7a9a' });
  },
  slotInfo(i) {
    const s = readSlot(i); if (!s) return null;
    const keep = SAVE; SAVE = Object.assign(defaultSave(s.hero), s, { inv: Object.assign(defaultSave().inv, s.inv || {}) });
    const info = { hero: s.hero, name: Heroes.name(s.hero), hearts: s.maxHp / 2, money: s.money, frags: s.fragments || 0, obj: Story.objective(), pct: Progress.pct(), time: Math.floor((s.playTime || 0) / 60) };
    SAVE = keep; return info;
  },
  updateSlots() {
    if (Input.pressed('b')) { if (this.erasing) this.erasing = false; else { this.state = 'title'; this.menu = 0; } SFX.menu(); return; }
    if (Input.pressed('down')) { this.slotSel = (this.slotSel + 1) % 4; SFX.menu(); }
    if (Input.pressed('up')) { this.slotSel = (this.slotSel + 3) % 4; SFX.menu(); }
    const tap = Input.lastTap; Input.lastTap = null; let go = Input.pressed('a');
    if (tap && performance.now() - tap.time < 250) { for (let i = 0; i < 4; i++) { const y = 46 + i * 52; if (tap.y > y && tap.y < y + (i < 3 ? 46 : 20) && Math.abs(tap.x - W / 2) < 160) { this.slotSel = i; go = true; } } }
    if (!go) return;
    SFX.menu(); const i = this.slotSel;
    if (i === 3) { this.erasing = !this.erasing; return; }
    const info = this.slotInfo(i);
    if (this.erasing) { if (info) { eraseSlot(i); SFX.door(); } this.erasing = false; return; }
    if (info) { loadSlot(i); this.fadeTo(() => this.continueGame()); }
    else { this.newSlotIndex = i; this.heroSel = 0; this.state = 'heroes'; }
  },
  drawSlots() {
    this.drawTitleBackdrop();
    ribbon(W / 2, 12, this.erasing ? 'Quelle partie effacer ?' : 'Choisis une partie', 8, 't');
    for (let i = 0; i < 3; i++) {
      const y = 46 + i * 52, on = i === this.slotSel, info = this.slotInfo(i), bx = W / 2 - 160;
      panel(bx, y, 320, 44, { on, fill: on && this.erasing ? '#f3cdbf' : on ? UIC.sel : undefined });
      ptext(`${i + 1}`, bx + 12, y + 15, { size: 12, bold: true, font: 't', color: on ? UIC.red : UIC.mute });
      if (!info) { ptext('Nouvelle partie', bx + 44, y + 15, { size: 10, color: on ? UIC.ink : UIC.soft }); continue; }
      drawHero(info.hero, bx + 44, y + 40, 'down', false, this.t, 34 / heroHeight(info.hero));
      ptext(info.name, bx + 66, y + 5, { size: 8, bold: true, font: 't' });
      for (let h = 0; h < info.hearts; h++) drawHeartShape(bx + 70 + h * 9, y + 23, 1.5, PAL.heart, '#c02848');
      drawItemIcon('money', bx + 70 + info.hearts * 9 + 8, y + 23, 0.8); ptext(String(info.money), bx + 70 + info.hearts * 9 + 15, y + 18, { size: 8, bold: true, color: UIC.title });
      ptext(info.obj.length > 56 ? info.obj.slice(0, 54) + '…' : info.obj, bx + 66, y + 31, { size: 5.5, color: UIC.soft });
      ptext(`${info.pct} %`, bx + 306, y + 4, { size: 10, align: 'right', bold: true, color: UIC.red }); ptext(`${info.frags}/6 · ${info.time} min`, bx + 306, y + 19, { size: 7, align: 'right', color: UIC.mute });
    }
    const on = this.slotSel === 3; woodBtn(W / 2 - 60, 46 + 3 * 52 + 1, 120, 15, this.erasing ? 'Annuler' : 'Effacer une partie', on, 6);
    text('A : choisir   ·   B : retour', W / 2, H - 14, { size: 7, align: 'center', color: '#c8b48a', shadowColor: UIC.dark });
  },
  updateHeroes() {
    if (Input.pressed('b')) { this.state = 'slots'; SFX.menu(); return; }
    if (Input.pressed('right')) { this.heroSel = (this.heroSel + 1) % 3; SFX.menu(); }
    if (Input.pressed('left')) { this.heroSel = (this.heroSel + 2) % 3; SFX.menu(); }
    const tap = Input.lastTap; Input.lastTap = null; let go = Input.pressed('a');
    if (tap && performance.now() - tap.time < 250 && tap.x < 70 && tap.y < 32) { this.state = 'slots'; SFX.menu(); return; } // bouton « Retour »
    if (tap && performance.now() - tap.time < 250 && tap.y > 40 && tap.y < 230) { const i = clamp(Math.floor((tap.x - 30) / 140), 0, 2); if (i === this.heroSel) go = true; else { this.heroSel = i; SFX.menu(); } }
    if (go) { SFX.chest(); this.newGame(this.newSlotIndex, Heroes.order()[this.heroSel]); }
  },
  drawHeroes() {
    this.drawTitleBackdrop();
    ribbon(W / 2, 10, 'Qui part à l\'aventure ?', 8, 't');
    Heroes.order().forEach((id, i) => {
      const d = Heroes.def(id), x = 100 + i * 140, on = i === this.heroSel;
      panel(x - 62, 40, 124, 190, { on, fill: on ? UIC.sel : undefined });
      ctx.globalAlpha = on ? 0.35 : 0.2; ell(x, 140, 34, 8, UIC.woodD); ctx.globalAlpha = 1;
      drawHero(id, x, 140, 'down', on, this.t, 74 / heroHeight(id), 1, true); // grande taille, sans lissage
      ptext(d.name, x, 152, { size: 10, align: 'center', bold: true, font: 't', color: on ? UIC.red : UIC.ink });
      const dl = wrap(d.desc, 112, 7.5 * UI_TXT); dl.forEach((l, k) => ptext(l, x, 170 + k * 10, { size: 7.5, align: 'center', color: UIC.soft }));
    });
    if (Input.padVisible) woodBtn(8, 8, 58, 16, '◂ Retour', false, 6);
    text(Input.padVisible ? 'Touche un personnage pour le choisir, puis touche-le encore pour partir' : '◂ ▸ : choisir   ·   A : partir   ·   B : retour', W / 2, H - 14, { size: 7, align: 'center', color: '#c8b48a', shadowColor: UIC.dark });
  },
  drawTitleBackdrop(full) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#070d1f'); g.addColorStop(0.7, '#14244c'); g.addColorStop(1, '#2a2a5a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    this.drawStars(full ? 3 : 5);
    // lune et château lointain sur sa colline
    ell(392, 52, 16, 16, '#f4f0d8'); ell(398, 48, 14, 14, '#0a1226');
    if (IMG.ui_castle) { ctx.globalAlpha = full ? 1 : 0.55; ctx.drawImage(IMG.ui_castle, 318, full ? 64 : 192); ctx.globalAlpha = 1; }
    if (!full) { const m = ctx.createLinearGradient(0, 200, 0, H); m.addColorStop(0, 'rgba(42,42,90,0)'); m.addColorStop(1, 'rgba(42,42,90,.8)'); ctx.fillStyle = m; ctx.fillRect(0, 200, W, H - 200); }
  },
  drawInstallHelp() {
    R(0, 0, W, H, 'rgba(4,8,26,.88)');
    const bw = 360, bx = (W - bw) / 2, by = 60, bh = 140;
    box(bx, by, bw, bh);
    ptext('Installer Escape Night 2', W / 2, by + 12, { size: 9, align: 'center', bold: true, font: 't', color: UIC.title });
    const lines = PWA.ios()
      ? ['Sur iPhone / iPad (Safari) :', '1. Touche le bouton Partager (carré avec une flèche).', '2. Choisis « Sur l\'écran d\'accueil ».', '3. Lance le jeu depuis la nouvelle icône.']
      : ['Ouvre le menu du navigateur (⋮ en haut à droite),', 'puis choisis « Installer l\'application »', 'ou « Ajouter à l\'écran d\'accueil ».', 'Le jeu marchera ensuite en plein écran, même hors ligne.'];
    lines.forEach((l, i) => ptext(l, bx + 20, by + 38 + i * 16, { size: 8, color: i === 0 && PWA.ios() ? UIC.title : UIC.ink, bold: i === 0 && PWA.ios() }));
    if (Math.floor(this.t * 2) % 2) ptext('A : fermer', W / 2, by + bh - 16, { size: 8, align: 'center', color: UIC.red });
  },

  // ---------- fin de partie, fin de la version 1 ----------
  drawOver() {
    const a = clamp(this.overT, 0, 1); R(0, 0, W, H, `rgba(10,2,8,${0.85 * a})`);
    const v = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 280); v.addColorStop(0, 'rgba(90,10,20,0)'); v.addColorStop(1, `rgba(90,10,20,${0.5 * a})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    { const P = this.player, tag = P && heroAct(SAVE.hero, 'die', 'right'); if (tag) { ell(W / 2, 206, 26, 5, `rgba(0,0,0,${0.5 * a})`); drawHeroAct(SAVE.hero, tag, W / 2, 207, 0, 1.6, a); } } // le héros à terre, sous le menu
    if (this.overT < 0.6) return;
    gtext(Story.fmt('{hero} a eu trop peur…'), W / 2, 66, 30, { colors: ['#ffb0a8', UIC.redL, UIC.red] });
    flourish(W / 2 - 90, 104, 180, 'gem');
    if (this.overT >= 1.2) this.drawMenu(['Réessayer', 'Écran titre'], W / 2, 130);
  },
  drawEnd() {
    R(0, 0, W, H, PAL.ink); this.drawStars(1);
    const g = ctx.createLinearGradient(0, 150, 0, H); g.addColorStop(0, 'rgba(255,140,120,0)'); g.addColorStop(1, 'rgba(255,140,120,.25)'); ctx.fillStyle = g; ctx.fillRect(0, 150, W, H - 150);
    const n = this.endN || 1, E = [null,
      { title: 'Donjon 1 terminé', line: '{hero} a libéré {enfant1} de la grotte des lucioles.', next: 'Prochaine étape : le Bois des murmures, dans la Forêt, à l\'ouest du village. Les lucioles-relais sont réveillées !' },
      { title: 'Donjon 2 terminé', line: '{hero} a libéré Mamie du Bois des murmures.', next: 'Prochaine étape : les Mines des gnomes, dans la Montagne, à l\'est des Collines.' },
      { title: 'Donjon 3 terminé', line: '{hero} a libéré Amandine des Mines des gnomes.', next: 'Prochaine étape : le lac, au sud du village, et son temple englouti.' },
      { title: 'Donjon 4 terminé', line: '{hero} a libéré {enfant2} du Temple englouti.', next: 'Prochaine étape : la Tour des artificiers, sur l\'île de la Côte, à l\'est du Lac.' },
      { title: 'Donjon 5 terminé', line: '{hero} a retrouvé Goyave dans la Tour des artificiers.', next: 'Dernière étape : le Château de Minuit, dans les Terres de Minuit, à l\'ouest du Lac.' },
    ][n] || { title: 'Bravo', line: '', next: '' };
    text(E.title, W / 2, 30, { size: 20, align: 'center', bold: true, color: PAL.warm });
    text(Story.fmt(E.line), W / 2, 64, { size: 9, align: 'center' });
    text(`${SAVE.maxHp / 2} cœurs  ·  ${Wallet.get()} écus  ·  ${Math.max(1, Math.floor((SAVE.playTime || 0) / 60))} min de jeu  ·  ${SAVE.fragments || 0} fragment${(SAVE.fragments || 0) > 1 ? 's' : ''} d'aube sur 6`, W / 2, 82, { size: 8, align: 'center', color: '#9aa4c8' });
    text(E.next, W / 2, 100, { size: 8, align: 'center', color: PAL.lav });
    const crew = [x => drawHero(SAVE.hero, x, 214, 'down', false, this.t, 60 / heroHeight(SAVE.hero))];
    if (SAVE.freed3) crew.push(x => drawHero(Heroes.captive(1), x, 214, 'down', false, this.t + 1, 60 / heroHeight(Heroes.captive(1))));
    const spr = (k, h) => x => { const im = IMG['npc_' + k]; if (!im) return; const w = im.width * h / im.height; ctx.drawImage(im, x - w / 2, 214 - h, w, h); };
    if (SAVE.freed2) crew.push(spr('claudine', 62));
    if (SAVE.freed1) crew.push(spr('amandine', 62));
    if (SAVE.freed4) crew.push(x => drawHero(Heroes.captive(2), x, 214, 'down', false, this.t + 2, 60 / heroHeight(Heroes.captive(2))));
    if (SAVE.freed5) crew.push(spr('dog_down', 28));
    crew.forEach((f, i) => f(W / 2 + (i - (crew.length - 1) / 2) * 50));
    for (let i = 0; i < 24; i++) { const a = this.t * 0.6 + i * 0.7, x = W / 2 + Math.cos(a) * (80 + (i % 5) * 18), y = 170 + Math.sin(a * 1.3) * 30, k = 0.5 + 0.5 * Math.sin(this.t * 3 + i); ctx.globalAlpha = k * 0.4; ell(x, y, 3, 3, '#ffe27a'); ctx.globalAlpha = k; R(half(x), half(y), 1, 1, '#fff6c0'); }
    ctx.globalAlpha = 1;
    if (this.endT > 1 && Math.floor(this.t * 2) % 2) text('A : continuer à explorer', W / 2, H - 22, { size: 8, align: 'center', color: PAL.glow });
  },
  // ---------- voyage rapide (lucioles-relais) ----------
  openTravel(from) { this.travel = { from, list: Object.keys(RELAYS).filter(k => SAVE.relays && SAVE.relays[k] && k !== from) }; this.menu = 0; this.state = 'travel'; if (!this.travel.list.length) { this.state = 'play'; this.say([{ who: 'Lumi', text: 'La luciole-relais est réveillée ! Active les autres relais du royaume : elles te transporteront de l\'une à l\'autre.' }]); } },
  updateTravel() {
    const L = this.travel.list, n = L.length + 1;
    if (Input.pressed('b') || Input.pressed('start')) { this.state = 'play'; SFX.menu(); Input.prev.b = true; return; }
    this.menuNav(n);
    const ti = this.menuTap([...L.map(k => RELAYS[k].name), 'Rester ici'], 96); let go = Input.pressed('a'); if (ti >= 0) { this.menu = ti; go = true; }
    if (!go) return;
    if (this.menu >= L.length) { this.state = 'play'; SFX.menu(); return; }
    const R0 = RELAYS[L[this.menu]]; SFX.rift(); this.state = 'play';
    this.fadeTo(() => this.enter(R0.area, R0.pos(), false), '#fff2c0');
  },
  drawTravel() {
    R(0, 0, W, H, 'rgba(20,10,4,.6)');
    const L = this.travel.list, items = [...L.map(k => RELAYS[k].name), 'Rester ici'], bh = 44 + items.length * 16;
    panel(W / 2 - 110, 64, 220, bh);
    ribbon(W / 2, 54, 'Où veux-tu aller ?', 7.5, 't');
    this.drawMenu(items, W / 2, 96);
  },
  // ---------- générique de fin ----------
  updateCredits(dt) { if (this.endT > 3 && Input.anyPressed()) { const last = Object.keys(SOUVENIRS).every(k => SAVE.souv && SAVE.souv[k]) ? 3 : 2; if (this.creditsPage < last) { this.creditsPage++; this.endT = 0; SFX.menu(); } else { SFX.menu(); Story.set('theEnd'); this.fadeTo(() => { this.state = 'play'; this.view = 'world'; }); } } },
  drawCredits() {
    const p = this.creditsPage || 0;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, p === 3 ? '#2a1a4a' : p === 2 ? '#ffd8a8' : '#1a2a5a'); g.addColorStop(1, p === 3 ? '#6a3a8a' : p === 2 ? '#fff2d8' : '#ff9a7a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (p < 2) { ell(W / 2, H - 20 + Math.max(-60, -this.endT * 12), 40, 40, '#fff2c0'); }
    if (p === 0) {
      text('Le soleil se lève sur Aube-Figée', W / 2, 26, { size: 16, align: 'center', bold: true, color: '#fff' });
      wrap(Story.fmt('Les six fragments réunis, le Roi Minuit a pris cent ans d\'un coup. Il passe ses journées à nourrir les pigeons de Bourg-Luciole. {hero}, sa famille et ses amis ont repassé la faille au lever du jour.'), 380, 9).forEach((l, i) => text(l, W / 2, 60 + i * 13, { size: 9, align: 'center', color: '#fff6e0' }));
      const crew = [SAVE.hero, Heroes.captive(1), Heroes.captive(2)];
      crew.forEach((h, i) => drawHero(h, W / 2 - 110 + i * 40, 220, 'down', false, this.t + i, 56 / heroHeight(h)));
      [['papa_down', 76, 0], ['claudine', 62, 1], ['amandine', 62, 2], ['dog_down', 26, 3]].forEach(([k, h, i]) => { const im = IMG['npc_' + k]; if (!im) return; const fw = k === 'papa_down' ? im.width / 9 : im.width, w = fw * h / im.height; ctx.drawImage(im, 0, 0, fw, im.height, W / 2 + 20 + i * 38 - w / 2, 220 - h, w, h); });
    } else if (p === 1) {
      text('Escape Night 2', W / 2, 30, { size: 22, align: 'center', bold: true, color: '#fff' });
      text('Le royaume d\'Aube-Figée', W / 2, 58, { size: 10, align: 'center', color: '#fff6e0' });
      [['Une idée, un univers et des pixels de', 'Damien'], ['Personnages', 'Sacha, Cam, Rox, Papa, Mamie, Amandine et Goyave'], ['Code et énigmes', 'Damien et Claude'], ['Merci d\'avoir joué !', '']].forEach(([a, b], i) => { text(a, W / 2, 92 + i * 34, { size: 8, align: 'center', color: '#ffe8c8' }); text(b, W / 2, 104 + i * 34, { size: 10, align: 'center', bold: true, color: '#fff' }); });
    } else if (p === 3) { // fin bonus : les sept souvenirs du monde réel
      text('Fin bonus : la collection complète', W / 2, 24, { size: 13, align: 'center', bold: true, color: '#ffe27a' });
      wrap(Story.fmt('De retour au camping, {hero} vide son sac sur la table. Sept objets de notre monde, perdus par la faille depuis des années… Le sage avait raison : la faille ne s\'ouvre pas que dans un sens.'), 400, 9).forEach((l, i) => text(l, W / 2, 48 + i * 13, { size: 9, align: 'center', color: '#f0e0ff' }));
      R(70, 150, 340, 8, '#8a5a34'); R(70, 150, 340, 2, '#b07a4a');
      Object.keys(SOUVENIRS).forEach((k, i) => { const x = 98 + i * 47, y = 140 + Math.sin(this.t * 2 + i) * 2; ell(x, 150, 12, 3, 'rgba(0,0,0,.3)'); drawSouvenir(k, x, y, 1.4); text(SOUVENIRS[k].name, x, 166 + (i % 2) * 10, { size: 6, align: 'center', color: '#fff' }); });
      wrap('Et au fond du sac, un dernier mot du sage : « À l\'année prochaine, voyageur. La nuit sera longue. »', 400, 9).forEach((l, i) => text(l, W / 2, 210 + i * 13, { size: 9, align: 'center', color: '#ffe27a' }));
    } else {
      text('Le lendemain matin, au camping…', W / 2, 24, { size: 12, align: 'center', bold: true, color: '#6a3a2a' });
      R(120, 150, 240, 50, '#a8703a'); R(120, 150, 240, 6, '#c8905a'); R(130, 200, 8, 30, '#6a4224'); R(342, 200, 8, 30, '#6a4224');
      for (let i = 0; i < 4; i++) { ell(160 + i * 50, 160, 12, 4, '#f4f0e8'); R(154 + i * 50, 156, 12, 4, i % 2 ? '#c84a2a' : '#e8c060'); }
      const im = IMG.npc_dog_down; if (im) { const h = 34, w = im.width * h / im.height; ctx.drawImage(im, 300 - w / 2, 236 - h, w, h); }
      hi(316, 230, false, () => { D(-2, -6, 18, 4, '#9a9eaa'); D(14, -10, 6, 12, '#c8a040'); D(15, -9, 4, 2, '#fff2c0'); }); // un bout d'épée médiévale
      wrap('Goyave mâchonne un drôle d\'objet en fer, gravé d\'un soleil… Ce n\'était peut-être pas un rêve.', 380, 9).forEach((l, i) => text(l, W / 2, 50 + i * 13, { size: 9, align: 'center', color: '#5a2a1a', shadow: false }));
      text('FIN', W / 2, 96, { size: 20, align: 'center', bold: true, color: '#8a3a2a', shadow: false });
    }
    if (this.endT > 3 && Math.floor(this.t * 2) % 2) text(p < 2 ? 'A : suite' : 'A : continuer à explorer', W / 2, H - 14, { size: 8, align: 'center', color: p === 2 ? '#6a3a2a' : '#fff' });
  },
  drawStars(seed) {
    const r = seeded(seed * 77 + 1);
    for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H * 0.75, tw = Math.sin(this.t * (1 + r() * 2) + i) > 0.3; R(Math.round(x), Math.round(y), 1, 1, tw ? '#f4f7ff' : '#5a6a9a'); }
  },
  drawFade() { if (!this.fade) return; const a = clamp(this.fade.dir === 1 ? this.fade.t : 1 - this.fade.t, 0, 1); ctx.globalAlpha = a; R(0, 0, W, H, this.fade.color || '#000'); ctx.globalAlpha = 1; },
};

// objets de la chaîne d'échanges
function drawTrocIcon(id, x, y, s = 1) {
  const u = s, B = (dx, dy, w, h, c) => R(x + dx * u, y + dy * u, w * u, h * u, c);
  if (id === 'oeuf') { ell(x, y, 5 * s, 6.5 * s, '#f4ead8'); ell(x - 1.5 * s, y - 2 * s, 1.5 * s, 2 * s, '#fff'); B(2, 1, 2, 2, '#c8a070'); }
  else if (id === 'laine') { ell(x, y, 6 * s, 5 * s, '#e8e0f0'); ctx.strokeStyle = '#b8a8d8'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(x, y, 3.5 * s, 0, 5); ctx.stroke(); }
  else if (id === 'manche') { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.8); R(-1.5 * u, -8 * u, 3 * u, 16 * u, '#a06a34'); R(-1.5 * u, -4 * u, 3 * u, 1 * u, '#5a3418'); R(-1.5 * u, 1 * u, 3 * u, 1 * u, '#5a3418'); ctx.restore(); }
  else if (id === 'pioche') { B(-1, -4, 2, 11, '#8a5a34'); B(-6, -6, 12, 3, '#9aa0b0'); B(-7, -5, 2, 3, '#9aa0b0'); B(5, -5, 2, 3, '#9aa0b0'); }
  else if (id === 'carte_marine') { B(-7, -5, 14, 10, '#e8d8b0'); B(-5, -3, 4, 3, '#7ab0d8'); B(1, -1, 5, 4, '#7ab0d8'); B(-1, 1, 2, 2, '#d84a5a'); }
  else if (id === 'longue_vue') { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5); R(-8 * u, -2 * u, 6 * u, 4 * u, '#c8a040'); R(-2 * u, -2.5 * u, 6 * u, 5 * u, '#8a5a34'); R(4 * u, -3 * u, 4 * u, 6 * u, '#c8a040'); ctx.restore(); }
  else if (id === 'boussole') { ell(x, y, 6 * s, 6 * s, '#c8a040'); ell(x, y, 4.5 * s, 4.5 * s, '#e8dcc8'); B(-0.5, -4, 1, 4, '#d84a5a'); B(-0.5, 0, 1, 4, '#3a3448'); }
}

// ---------- menu debug : accès direct à chaque donjon, à chaque combat de boss et au concours de pêche ----------
// Il s'ouvre avec ?debug dans l'adresse, ou en touchant 5 fois le numéro de version sur l'écran titre (mémorisé).
// La partie lancée n'est jamais sauvegardée et Sacha est invincible.
const Debug = {
  taps: 0, tapT: 0,
  on() { try { return /[?&]debug/.test(location.search) || localStorage.getItem('en2-debug') === '1'; } catch (_) { return false; } },
  tapVersion() {
    const now = performance.now(); this.taps = now - this.tapT < 800 ? this.taps + 1 : 1; this.tapT = now;
    if (this.taps >= 5) { this.taps = 0; const v = !this.on(); try { localStorage.setItem('en2-debug', v ? '1' : '0'); } catch (_) {} SFX.secret(); Input.toast = { msg: v ? 'Menu debug activé' : 'Menu debug désactivé', t: 1.6 }; }
  },
  // area : donjon, room : salle, at : case où poser Sacha, off : drapeaux à effacer pour que le combat ait lieu, set : drapeaux à poser
  FIGHTS: [
    { name: 'Grand feu follet', area: 'cave', room: 'bigkey', at: [15, 12], off: ['caveBigArena', 'caveBigKey'] },
    { name: 'La Grande Ombre', area: 'cave', room: 'boss', at: [15, 12], off: ['boss'] },
    { name: 'Corbeau géant', area: 'bois', room: 'bigkey', at: [15, 12], off: ['arenaBK', 'boisBigKey'] },
    { name: 'Le Grand-Duc', area: 'bois', room: 'boss', at: [15, 12], off: ['boss2'] },
    { name: 'Chauve-souris de cristal', area: 'mines', room: 'posts', at: [20, 12], off: ['arenaMBK', 'minesBigKey'] },
    { name: 'La Taupe de fer', area: 'mines', room: 'boss', at: [15, 12], off: ['boss3'] },
    { name: 'Crabe géant', area: 'temple', room: 'cascade', at: [14, 12], off: ['arenaTBK', 'templeBigKey'] },
    { name: 'La Reine des remous', area: 'temple', room: 'boss', at: [5, 10], off: ['boss4'] },
    { name: 'Grande Gargouille', area: 'tower', room: 'bigkey', at: [15, 12], off: ['arenaRBK', 'towerBigKey'] },
    { name: 'Le Chevalier de fer', area: 'tower', room: 'boss', at: [15, 12], off: ['boss5'] },
    { name: 'Garde noir', area: 'castle', room: 'bigkey', at: [10, 12], off: ['arenaCBK', 'castleBigKey'], set: { papaFight: true, papaFreed: true } },
    { name: 'Le Chevalier Minuit', area: 'castle', room: 'papa', at: [15, 12], off: ['papaFight', 'papaFreed'] },
    { name: 'Le Roi Minuit', area: 'castle', room: 'king', at: [15, 12], off: ['boss6'], set: { papaFight: true, papaFreed: true } },
  ],
  // les donjons, dans l'ordre de l'aventure : on arrive à l'entrée, ce donjon et les suivants pas encore faits
  DUNGEONS: ['cave', 'bois', 'mines', 'temple', 'tower', 'castle'],
  page: null,
  items() {
    if (this.page === 'donjons') return [...this.DUNGEONS.map(k => G.areas[k].name), 'Retour'];
    if (this.page === 'combats') return [...this.FIGHTS.map(f => f.name), 'Retour'];
    if (this.page === 'cartes') return [...Object.keys(CARTES).map(k => CARTES[k].name || k), 'Retour'];
    if (this.page === 'zones') return [...Object.keys(G.areas).map(k => `${G.areas[k].name} · ${k}`), 'Retour'];
    if (this.page === 'interieurs') return [...this.houses().map(([k, h]) => `${h} · ${G.areas[k].name}`), 'Retour'];
    return ['Toutes les zones', 'Intérieurs', 'Donjons', 'Combats de boss', 'Concours de pêche', 'Cartes de l\'atelier', 'Retour'];
  },
  // toutes les portes de maison du jeu : [zone, id de l'intérieur]
  houses() { const L = []; for (const k of Object.keys(G.areas)) for (const h of G.areas[k].houses || []) if (h.id) L.push([k, h.id]); return L; },
  go(k, fn) { // téléporte dans une zone avec la sauvegarde de debug
    this.base(); G.debug = true; G.view = 'world'; G.enter(k, G.areas[k].start, true); if (fn) fn(); G.updateCam(true);
    G.banner = { text: G.area.name + ' · debug', t: 1.6 };
  },
  pick(i, G, back) {
    const n = this.items().length; if (i === n - 1) return back();
    if (this.page === 'donjons') { const k = this.DUNGEONS[i]; return G.fadeTo(() => this.dungeon(i, k)); }
    if (this.page === 'combats') { const f = this.FIGHTS[i]; return G.fadeTo(() => this.start(f)); }
    if (this.page === 'cartes') { const k = Object.keys(CARTES)[i]; return G.fadeTo(() => { this.base(); G.debug = true; G.view = 'world'; G.enter(k, G.areas[k].start, true); G.updateCam(true); G.banner = { text: (CARTES[k].name || k) + ' · debug', t: 1.6 }; }); }
    if (this.page === 'zones') { const k = Object.keys(G.areas)[i]; return G.fadeTo(() => this.go(k)); }
    if (this.page === 'interieurs') { const [k, id] = this.houses()[i]; return G.fadeTo(() => this.go(k, () => { const h = G.area.ents.find(e => e.isHouse && (e.hid === id || (e.o && e.o.interior === id))); if (h) G.enterHouseNow(h, G.area); })); }
    const pages = [['Toutes les zones', 'zones'], ['Intérieurs', 'interieurs'], ['Donjons', 'donjons'], ['Combats de boss', 'combats'], ['Cartes de l\'atelier', 'cartes']], lab = this.items()[i], pg = pages.find(q => q[0] === lab);
    if (pg) { this.page = pg[1]; G.menu = 0; } else G.fadeTo(() => this.contest());
  },
  dungeon(i, k) {
    this.base();
    for (let j = i; j < 6; j++) { delete SAVE[['boss', 'boss2', 'boss3', 'boss4', 'boss5', 'boss6'][j]]; delete SAVE['freed' + (j + 1)]; delete SAVE['v' + (j + 1) + 'done']; }
    SAVE.fragments = i; G.debug = true; G.view = 'world';
    G.enter(k, G.areas[k].start, true); G.updateCam(true);
    G.banner = { text: G.areas[k].name + ' · debug', t: 1.6 };
  },
  contest() {
    this.base(); Inventory.give('canne'); SAVE.q = SAVE.q || {}; SAVE.q.filet = 2; SAVE.sq = SAVE.sq || {}; SAVE.sq.peche = 1;
    G.debug = true; G.view = 'world'; Peche.begin(G);
  },
  base() {
    SLOT = -1; SAVE = defaultSave('sacha'); SAVE.started = true; // pas d'emplacement : rien n'est écrit
    Object.assign(SAVE, { got_branche: true, met_lumi: true, crossed_rift: true, quest1: true, caveIntro: true, boisIntro: true, minesIntro: true, minesOpen: true, minesKey: true, drawbridge: true,
      lacCrossed: true, lacIntro: true, templeIntro: true, towerIntro: true, castleIntro: true, castleOpen: true, rubble1: true, rubble2: true,
      boss: true, boss2: true, boss3: true, boss4: true, boss5: true, freed1: true, freed2: true, freed3: true, freed4: true, freed5: true,
      v1done: true, v2done: true, v3done: true, v4done: true, v5done: true, maxHp: 16, fragments: 5, money: 99 });
    for (const k of ['epee_bois', 'lance_pierre', 'frisbee', 'grappin', 'palmes', 'petards']) Inventory.give(k);
    Inventory.addAmmo('cailloux', 30); Inventory.addAmmo('petards', 10);
  },
  start(f) {
    this.base();
    for (const k of f.off) delete SAVE[k]; Object.assign(SAVE, f.set || {});
    G.debug = true; G.view = 'world';
    G.enter(f.area, G.areas[f.area].start, true);
    const A = G.area, i = A.h.R[f.room]; G.room = i; const rr = G.roomRect(i), P = G.player;
    P.x = rr.x + f.at[0] * TS + 8; P.y = rr.y + f.at[1] * TS + 14; P.hp = SAVE.maxHp; P.dir = 'up'; G.updateCam(true);
    G.banner = { text: f.name + ' · debug', t: 1.6 };
  },
};
Bus.on('save:loaded', () => { G.debug = false; }); // une vraie partie : plus d'invincibilité
