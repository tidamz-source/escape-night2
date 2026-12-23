'use strict';
// ---------- constantes ----------
const VERSION = 'v8.46.10';
const W = 480, H = 270, SC = 2, TS = 16;
const CHAR_SC = 0.75; // personnages (héros, PNJ, monstres) : 1 pixel d'image = 1,5 pixel d'écran (150 %)
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
cv.width = W * SC; cv.height = H * SC;
// les personnages (héros, PNJ, monstres, boss) sont lissés à l'agrandissement pour se fondre dans le décor peint ; le reste reste net
function smoothOn() { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; }
function smoothOff() { ctx.imageSmoothingEnabled = false; }
function resetT() { ctx.setTransform(SC, 0, 0, SC, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
resetT();

const FONT = '"Pixelify Sans", "Courier New", monospace';
const FONT_T = '"Silkscreen", "Pixelify Sans", "Courier New", monospace'; // étiquettes des menus (capitales pixel)
const FONT_G = '"Jacquard 24", "Pixelify Sans", serif'; // grands titres gothiques (logo, lieux, fin de partie)
const PAL = { ink: '#070d1f', night: '#0c1530', deep: '#14244c', teal: '#1d5c66', glow: '#8ff3ea', lav: '#c3b3ff', warm: '#ffcf7a', white: '#f4f7ff', red: '#ff6b7a', green: '#7be38f', heart: '#ff4d6a' };

// ---------- utilitaires ----------
const rand = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rand(a, b + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const pick = a => a[Math.floor(Math.random() * a.length)];
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const rectHit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function seeded(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
const half = v => Math.round(v * 2) / 2;

function R(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
function ell(x, y, rx, ry, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }
// Dessin en "haute densité" : à l'intérieur de fn, 1 unité = 1 pixel écran (2 px par pixel monde), comme les sprites d'Escape Night.
function hi(x, y, flip, fn, s = 1) { ctx.save(); ctx.translate(half(x), half(y)); ctx.scale((flip ? -0.5 : 0.5) * s, 0.5 * s); fn(); ctx.restore(); }
const D = R;

function text(str, x, y, o = {}) {
  const size = o.size || 8;
  ctx.font = o.font === 'g' ? `400 ${size}px ${FONT_G}` : o.font === 't' ? `${o.bold ? 700 : 400} ${size}px ${FONT_T}` : `${o.bold ? 700 : 500} ${size}px ${FONT}`;
  if (o.font === 't') str = String(str).toUpperCase();
  ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'top';
  if (o.outline) { ctx.fillStyle = o.outline; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) ctx.fillText(str, x + dx * (o.ow || 0.5), y + dy * (o.ow || 0.5)); }
  if (o.shadow !== false) { ctx.fillStyle = o.shadowColor || 'rgba(0,0,0,.75)'; ctx.fillText(str, x + 0.5, y + (o.outline ? 1 : 0.5)); }
  ctx.fillStyle = o.color || PAL.white; ctx.fillText(str, x, y);
}
function textW(str, size = 8, font) { ctx.font = font === 'g' ? `400 ${size}px ${FONT_G}` : font === 't' ? `400 ${size}px ${FONT_T}` : `500 ${size}px ${FONT}`; return ctx.measureText(font === 't' ? String(str).toUpperCase() : str).width; }
function wrap(str, maxW, size = 8) {
  const words = str.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (textW(t, size) > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}

// ---------- images ----------
const IMG = {};
const SHEETS = {}; // planches des héros (format Aseprite JSON)
const HERO_SHEETS = ['sacha', 'cam', 'rox'];
const FACES = ['sacha', 'cam', 'rox', 'papa', 'amandine', 'claudine'].flatMap(w => ['smile', 'o', 'angry', 'wink'].map(m => `${w}_${m}`)).filter(k => k !== 'amandine_o' && k !== 'amandine_angry' && k !== 'amandine_wink' && k !== 'claudine_o' && k !== 'claudine_angry' && k !== 'claudine_wink');
// PNJ PixelLab (assets/npc/pl/<clé>.png : 8 directions sur une ligne, l'animation d'attente de face en dessous)
const PL_KEYS = ['filou', 'bucheron_noaxe', 'garde', 'arthur', 'jules', 'lila', 'fantome', 'epiciere', 'sage', 'pierrette', 'fossoyeur', 'coquillages', 'hugo', 'herboriste', 'bucheron', 'gnome', 'firmin', 'gaelle', 'artificiere', 'gardien', 'ermite', 'vagabond', 'pauline', 'odette', 'lavandiere', 'crieur', 'forgeron', 'bastien', 'pervenche', 'margot', 'pecheur', 'berger', 'mahaut', 'gaspard', 'amandine', 'claudine', 'papa', 'aubergiste', 'lampions'];
const PL_WALK = ['pierrette', 'amandine', 'papa', 'gardien', 'hugo', 'bastien', 'pauline', 'lavandiere', 'vagabond', 'arthur', 'jules', 'fossoyeur', 'margot', 'odette', 'coquillages', 'crieur']; // PNJ qui ont une animation de marche
// boss et monstres PixelLab (planches : 8 directions sur une ligne, animations en dessous)
const BOSS_IMGS = [['boss_shadow', 'boss/shadow'], ['boss_queen', 'boss/queen'], ['boss_mole', 'boss/mole'], ['mob_boar', 'mobs/boar'], ['mob_raccoon', 'mobs/raccoon'], ['mob_bat', 'mobs/bat'], ['mob_shadow', 'mobs/shadow'], ['mob_wisp', 'mobs/wisp'], ['mob_squirrel', 'mobs/squirrel'], ['mob_crow', 'mobs/crow'], ['mob_gnome', 'mobs/gnome'], ['mob_spider', 'mobs/spider'], ['mob_crab', 'mobs/crab'], ['mob_eel', 'mobs/eel'], ['mob_skeleton', 'mobs/skeleton'], ['mob_gargoyle', 'mobs/gargoyle'], ['mob_dog', 'mobs/dog'], ['mob_sheep', 'mobs/sheep'], ['mob_ram', 'mobs/ram'], ['mob_chicken', 'mobs/chicken'], ['boss_king', 'boss/king'], ['boss_mknight', 'boss/mknight'], ['boss_mknight_walk', 'boss/mknight_walk'], ['boss_mknight_run', 'boss/mknight_run'], ['boss_iknight', 'boss/iknight'], ['boss_owl', 'boss/owl']];
// icônes d'objets PixelLab (assets/items/<id>.png, recadrées)
const ITEM_ICONS = ['appat', 'bigkey', 'bottes', 'bouclier', 'bourse', 'bourse_geante', 'bouteille', 'branche', 'canne', 'carquois', 'cle', 'epee_bois', 'epee_fer', 'frisbee', 'grande_bourse', 'grappin', 'harpe', 'lance_pierre', 'palmes', 'petards', 'sacoche_voyage', 'cailloux', 'cle_tour', 'coeur', 'coupe', 'ecu1', 'ecu20', 'ecu5', 'feuille', 'fragment', 'grimoire', 'huile', 'lettre', 'petards5', 'seal', 'troc_boussole', 'troc_carte_marine', 'troc_laine', 'troc_longue_vue', 'troc_manche', 'troc_oeuf', 'troc_pioche', 'acier_gnome', 'cristal', 'ecaille', 'ecaille_reine', 'eclat_ombre', 'minerai', 'pierre_lune', 'plume', 'plume_duc', 'poisson_dore', 'poisson_grand', 'poisson_petit', 'poudre', 'quart_coeur', 'champignons', 'elixir', 'herbe_rare', 'herbe', 'sirop', 'soupe', 'soupe_jardin', 'soupe_pecheur', 'bouillon', 'soupe_doree', 'veloute', 'soupe_berger', 'grand_coffre', 'grand_coffre_open', 'souv_ballon', 'souv_photo', 'souv_smartphone', 'souv_lampe', 'souv_casque', 'souv_rubik', 'souv_switch'];
// cueillettes : 8 vues PixelLab, une tirée au hasard par plant pour varier
const ITEM_VARIANTS = ['champignons', 'herbe', 'herbe_rare'];
// décor PixelLab (assets/deco/<k>.png, recadré)
const DECO_IMGS = ['nid', 'stump', 'stump_axe', 'block', 'bush', 'chest_closed', 'chest_open', 'pot', 'cracked', 'dead', 'fswitch_off', 'fswitch_on', 'glowshroom', 'grave', 'lamp', 'lighthouse', 'plate_off', 'plate_on', 'relay_off', 'relay_on', 'secretrock', 'shrine', 'target', 'windmill'];
const NPC_SPRITES = ['claudine', 'dog_down', 'dog_up', 'dog_left', 'dog_right', 'amandine', 'papa_down', 'papa_up', 'papa_left', 'papa_right', 'colporteur'];
const SWIMMERS = ['sacha', 'cam', 'rox', 'papa'];
const PROPS = ['pine1', 'pine2', 'oak1', 'oak2', 'tent_r', 'tent_b', 'tent_y', 'campfire', 'campfire2', 'bush', 'log', 'rock', 'lamp', 'sign', 'fence', 'flowers', 'table'];
// habillage de l'interface (pxl : tools/ui/ui.px.js → assets/ui)
const UI_IMGS = ['corner', 'corner_s', 'gem', 'gem_gold', 'cursor', 'heart', 'heart_empty', 'heart_gold', 'skull', 'medal', 'btn_a', 'btn_b', 'btn_r', 'btn_a_on', 'btn_b_on', 'btn_r_on', 'btn_start', 'stick_ring', 'stick_knob', 'stick_knob_on', 'stone', 'castle'];
// tilesets Wang par coins (32 × 32, 2 matières) : thème de zone → fichier dans assets/tiles
const WANG_FILES = { royaume: 'royaume_paves' };
function loadImage(key, src) {
  return new Promise(r => { const i = new Image(); i.onload = () => { IMG[key] = i; r(); }; i.onerror = () => { console.warn('image manquante', src); r(); }; i.src = src; });
}
const LOAD = { n: 0, done: 0 };
const TITLE_MENU_Y = 134; // menu de l'écran d'accueil illustré
function loadAssets() {
  const jobs = PROPS.map(k => loadImage(k, `assets/props/${k}.png?v=${VERSION}`));
  for (const h of HERO_SHEETS) {
    jobs.push(loadImage('hero_' + h, `assets/${h}.png?v=${VERSION}`));
    jobs.push(fetch(`assets/${h}.json?v=${VERSION}`).then(r => r.json()).then(j => { SHEETS[h] = j; }).catch(() => {}));
  }
  for (const f of FACES) jobs.push(loadImage('face_' + f, `assets/faces/${f}.png?v=${VERSION}`));
  for (const [k, p] of BOSS_IMGS) jobs.push(loadImage(k, `assets/${p}.png?v=${VERSION}`));
  for (const k of DECO_IMGS) jobs.push(loadImage('deco_' + k, `assets/deco/${k}.png?v=${VERSION}`));
  for (const k of ITEM_ICONS) jobs.push(loadImage('item_' + k, `assets/items/${k}.png?v=${VERSION}`));
  for (const k of ITEM_VARIANTS) for (let v = 0; v < 8; v++) jobs.push(loadImage(`item_${k}_v${v}`, `assets/items/${k}_v${v}.png?v=${VERSION}`));
  for (const k of PL_KEYS) jobs.push(loadImage('pl_' + k, `assets/npc/pl/${k}.png?v=${VERSION}`));
  for (const c of ['orange', 'turquoise', 'silver', 'blue', 'gold']) jobs.push(loadImage('seal_' + c, `assets/items/seal_${c}.png?v=${VERSION}`)); // sceaux de l'aube
  for (const k of PL_WALK) jobs.push(loadImage('plw_' + k, `assets/npc/pl/${k}_walk.png?v=${VERSION}`)); // marche en 8 directions
  for (const k of NPC_SPRITES) jobs.push(loadImage('npc_' + k, `assets/npc/${k}.png?v=${VERSION}`));
  for (const k of SWIMMERS) for (const i of [0, 1]) jobs.push(loadImage('swim_' + k + i, `assets/swim/${k}${i}.png?v=${VERSION}`));
  // Bourg-Luciole, Collines, Camping, Côte et Dunes : remplacés par les cartes de l'atelier, on ne charge plus leurs anciens fonds (mémoire du téléphone)
  for (const k of ['phare1', 'phare2', 'phare3', 'phare4', 'phare5', 'biblio', 'forge', 'epicerie', 'auberge', 'horloge', 'comptoir', 'mahaut', 'gaspard', 'pierrette', 'mamie', 'berger', 'bucheron', 'herboriste', 'gnome', 'pecheur', 'artificiere', 'route_nord', 'mobil_home']) { jobs.push(loadImage('map_' + k, `assets/maps/${k}.png?v=${VERSION}`)); if (!/^phare/.test(k)) jobs.push(loadImage('map_' + k + '_dessus', `assets/maps/${k}_dessus.png?v=${VERSION}`)); } // le phare n'a pas de calque de dessus
  for (const k of ['entry', 'arena', 'hub', 'block', 'sling', 'chasm', 'chasm_pont', 'twin', 'bigkey', 'treasure', 'boss', 'prison'].map(n => 'grotte_' + n).concat(['entry', 'arena', 'pond', 'wind', 'frisbee', 'switches', 'bigkey', 'upper', 'treasure', 'boss', 'prison'].map(n => 'bois_' + n)).concat(['entry', 'arena', 'crate', 'shaft', 'hub', 'grappin', 'spider', 'posts', 'hall', 'boss', 'prison'].map(n => 'mines_' + n)).concat(['entry', 'arena', 'fountain', 'palmes', 'hub', 'dive', 'east', 'bigkey', 'gallery', 'cascade', 'boss', 'prison'].map(n => 'temple_' + n), ['entry', 'palmes', 'hub', 'dive', 'east', 'bigkey', 'cascade'].map(n => 'temple_' + n + '_bas'), ['entry', 'arena', 'petards', 'hub', 'torches', 'balls', 'bigkey', 'gargoyle', 'secret', 'boss', 'prison'].map(n => 'tour_' + n), ['blast', 'entry', 'sling', 'gallery', 'hook', 'hall', 'swim', 'frisbee', 'armory', 'papa', 'bigkey', 'king', 'sling_pont'].map(n => 'chateau_' + n))) jobs.push(loadImage('map_' + k, `assets/maps/${k}.png?v=${VERSION}`)); // salles de donjon peintes
  for (const [k, f] of Object.entries(WANG_FILES)) jobs.push(loadImage('wang_' + k, `assets/tiles/${f}.png?v=${VERSION}`));
  for (const k of UI_IMGS) jobs.push(loadImage('ui_' + k, `assets/ui/${k}.png?v=${VERSION}`));
  jobs.push(loadData());
  if (typeof loadCartes === 'function') jobs.push(loadCartes());
  if (typeof loadDonjons === 'function') jobs.push(loadDonjons(), loadDonjonPieces()); // donjons retouchés (tools/donjons) // cartes composées (tools/carte)
  LOAD.n = jobs.length; LOAD.done = 0; for (const j of jobs) j.then(() => { LOAD.done++; }, () => { LOAD.done++; }); // barre de chargement
  return Promise.all(jobs).then(() => { if (IMG.deco_lamp) IMG.lamp = IMG.deco_lamp; }); // réverbère PixelLab du camping
}

// ---------- mise à l'échelle de l'écran ----------
function fit() {
  const vw = window.innerWidth, vh = window.innerHeight, s = Math.min(vw / W, vh / H);
  cv.style.width = Math.floor(W * s) + 'px'; cv.style.height = Math.floor(H * s) + 'px';
}
window.addEventListener('resize', fit); fit();

// ---------- préférences (communes à toutes les sauvegardes) ----------
const PREFS = { muted: false, music: 0.3, sfx: 1, vibe: true };
try { Object.assign(PREFS, JSON.parse(localStorage.getItem('escape-night2-prefs')) || {}); } catch (_) {}
if (PREFS.muted) { PREFS.music = 0; PREFS.sfx = 0; PREFS.muted = false; } // ancien interrupteur Son → deux volumes
function savePrefs() { try { localStorage.setItem('escape-night2-prefs', JSON.stringify(PREFS)); } catch (_) {} }

// ---------- installation PWA ----------
const PWA = {
  deferred: null,
  installed() { return window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true || localStorage.getItem('escape-night2-installed') === '1'; },
  ios() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); },
  async install() {
    if (!this.deferred) return false;
    this.deferred.prompt();
    const r = await this.deferred.userChoice.catch(() => null); this.deferred = null;
    return !!r;
  },
};
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); PWA.deferred = e; });
window.addEventListener('appinstalled', () => { try { localStorage.setItem('escape-night2-installed', '1'); } catch (_) {} PWA.deferred = null; if (typeof Input !== 'undefined') Input.toast = { msg: 'Appli installée !', t: 2.5 }; });

// ---------- audio (synthé) ----------
let AC = null, MASTER = null;
function audioUnlock() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); MASTER = AC.createGain(); MASTER.gain.value = 0.5 * PREFS.sfx; MASTER.connect(AC.destination); Music.init(); } catch (_) { return; } }
  if (AC.state === 'suspended') AC.resume();
  if (typeof sfxLoad === 'function') sfxLoad();
}
function tone(f, dur, o = {}) {
  if (!AC || !(PREFS.sfx > 0)) return;
  const t = AC.currentTime + (o.delay || 0), osc = AC.createOscillator(), g = AC.createGain();
  osc.type = o.type || 'square'; osc.frequency.setValueAtTime(f, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  g.gain.setValueAtTime(o.vol || 0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g); g.connect(MASTER); osc.start(t); osc.stop(t + dur + 0.02);
}
function noise(dur, o = {}) {
  if (!AC || !(PREFS.sfx > 0)) return;
  const t = AC.currentTime + (o.delay || 0), n = Math.floor(AC.sampleRate * dur), buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  src.buffer = buf; f.type = o.filter || 'lowpass'; f.frequency.value = o.freq || 1200;
  g.gain.setValueAtTime(o.vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f); f.connect(g); g.connect(MASTER); src.start(t);
}
const SFX = {
  swing() { noise(0.12, { filter: 'bandpass', freq: 1800, vol: 0.18 }); },
  hit() { tone(220, 0.08, { to: 90, vol: 0.2 }); noise(0.06, { freq: 3000, vol: 0.15 }); },
  kill() { tone(500, 0.18, { to: 60, type: 'sawtooth', vol: 0.12 }); noise(0.25, { freq: 900, vol: 0.18 }); },
  hurt() { tone(330, 0.2, { to: 110, type: 'sawtooth', vol: 0.18 }); },
  cut() { noise(0.15, { filter: 'highpass', freq: 2500, vol: 0.2 }); },
  pickup() { tone(880, 0.07, { vol: 0.12 }); tone(1320, 0.1, { vol: 0.12, delay: 0.07 }); },
  chest() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, { vol: 0.12, delay: i * 0.1, type: 'triangle' })); },
  door() { noise(0.4, { freq: 400, vol: 0.3 }); tone(110, 0.3, { to: 70, vol: 0.15 }); },
  locked() { tone(160, 0.08, { vol: 0.15 }); tone(130, 0.12, { vol: 0.15, delay: 0.09 }); },
  blip() { tone(1200, 0.025, { vol: 0.04 }); },
  menu() { tone(660, 0.05, { vol: 0.1 }); },
  heartTick() { tone(880, 0.04, { vol: 0.07 }); },
  shoot() { tone(900, 0.15, { to: 400, type: 'sine', vol: 0.12 }); },
  sling() { tone(520, 0.06, { to: 1200, type: 'triangle', vol: 0.1 }); noise(0.05, { filter: 'highpass', freq: 3000, vol: 0.08 }); },
  tink() { tone(1800, 0.05, { vol: 0.08, type: 'triangle' }); tone(2400, 0.08, { vol: 0.06, type: 'triangle', delay: 0.03 }); },
  push() { noise(0.18, { freq: 300, vol: 0.18 }); },
  secret() { [784, 740, 622, 440, 415, 659, 831, 1047].forEach((f, i) => tone(f, 0.14, { vol: 0.09, delay: i * 0.09, type: 'square' })); },
  crystal() { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.3, { vol: 0.08, delay: i * 0.06, type: 'sine' })); },
  shutter() { noise(0.25, { freq: 700, vol: 0.22 }); tone(90, 0.2, { vol: 0.12 }); },
  roar() { tone(110, 0.9, { to: 55, type: 'sawtooth', vol: 0.18 }); noise(0.9, { freq: 500, vol: 0.2 }); },
  stun() { tone(880, 0.12, { to: 220, type: 'square', vol: 0.14 }); tone(660, 0.3, { to: 1320, type: 'triangle', vol: 0.1, delay: 0.1 }); },
  bossHit() { tone(160, 0.2, { to: 60, type: 'sawtooth', vol: 0.2 }); noise(0.15, { freq: 1500, vol: 0.2 }); },
  bossDie() { for (let i = 0; i < 6; i++) { noise(0.3, { freq: 600 + i * 200, vol: 0.2, delay: i * 0.22 }); tone(300 - i * 30, 0.3, { to: 50, type: 'sawtooth', vol: 0.1, delay: i * 0.22 }); } },
  coin() { tone(1568, 0.05, { vol: 0.08, type: 'square' }); tone(2093, 0.09, { vol: 0.08, type: 'square', delay: 0.05 }); },
  buy() { [659, 880, 1175].forEach((f, i) => tone(f, 0.1, { vol: 0.1, delay: i * 0.07, type: 'triangle' })); },
  nope() { tone(220, 0.08, { vol: 0.12 }); tone(180, 0.12, { vol: 0.12, delay: 0.08 }); },
  rift() { tone(220, 1.2, { to: 880, type: 'sine', vol: 0.12 }); tone(330, 1.2, { to: 1320, type: 'triangle', vol: 0.08 }); noise(1.2, { freq: 1500, vol: 0.1 }); },
  roll() { noise(0.15, { freq: 700, vol: 0.15 }); },
  drink() { [523, 659, 784].forEach((f, i) => tone(f, 0.12, { vol: 0.1, delay: i * 0.08, type: 'sine' })); },
  throw() { noise(0.25, { filter: 'bandpass', freq: 1400, vol: 0.12 }); tone(600, 0.2, { to: 900, type: 'sine', vol: 0.06 }); },
  catch() { tone(980, 0.05, { vol: 0.08, type: 'triangle' }); },
  hoot() { tone(330, 0.25, { to: 300, type: 'sine', vol: 0.18 }); tone(330, 0.35, { to: 280, type: 'sine', vol: 0.18, delay: 0.32 }); },
  wind() { noise(1.6, { filter: 'bandpass', freq: 500, vol: 0.12 }); },
  splash() { noise(0.3, { freq: 900, vol: 0.18 }); tone(300, 0.15, { to: 120, type: 'sine', vol: 0.08 }); },
  dive() { noise(0.25, { freq: 600, vol: 0.18 }); tone(500, 0.3, { to: 150, type: 'sine', vol: 0.1 }); },
  hook() { tone(300, 0.15, { to: 900, type: 'square', vol: 0.08 }); noise(0.15, { filter: 'highpass', freq: 3000, vol: 0.08 }); },
  clank() { tone(1400, 0.06, { vol: 0.12, type: 'square' }); tone(900, 0.1, { vol: 0.1, type: 'triangle', delay: 0.04 }); },
  boom() { noise(0.6, { freq: 400, vol: 0.4 }); tone(120, 0.5, { to: 40, type: 'sawtooth', vol: 0.2 }); },
  fuse() { noise(0.3, { filter: 'highpass', freq: 4000, vol: 0.1 }); },
  cart() { tone(200, 0.3, { to: 300, type: 'square', vol: 0.08 }); noise(0.3, { freq: 2500, vol: 0.1 }); },
  rail() { noise(0.04, { filter: 'highpass', freq: 3500, vol: 0.05 }); },
  lever() { tone(600, 0.05, { vol: 0.12 }); noise(0.1, { freq: 1500, vol: 0.12, delay: 0.04 }); },
  valve() { noise(1.2, { freq: 500, vol: 0.2 }); tone(140, 1, { to: 90, type: 'sine', vol: 0.12 }); },
  clock() { [1568, 1175, 1568, 1175].forEach((f, i) => tone(f, 0.12, { vol: 0.08, delay: i * 0.12, type: 'triangle' })); tone(110, 0.8, { type: 'sine', vol: 0.12 }); },
  bark() { tone(700, 0.06, { to: 500, vol: 0.12 }); tone(750, 0.08, { to: 520, vol: 0.12, delay: 0.12 }); },
  dig() { noise(0.15, { freq: 900, vol: 0.15 }); noise(0.15, { freq: 900, vol: 0.15, delay: 0.2 }); },
  baa() { tone(420, 0.25, { to: 380, type: 'sawtooth', vol: 0.05 }); },
  cluck() { tone(900, 0.05, { to: 600, vol: 0.08 }); tone(800, 0.06, { to: 500, vol: 0.08, delay: 0.08 }); },
  chime() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.5, { vol: 0.09, delay: i * 0.18, type: 'triangle' })); tone(130, 1.6, { type: 'sine', vol: 0.12 }); },
  gate() { noise(1.6, { freq: 300, vol: 0.3 }); tone(80, 1.6, { to: 50, type: 'sawtooth', vol: 0.15 }); },
  fall() { tone(700, 0.6, { to: 70, vol: 0.16 }); },
  bigheart() { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.25, { vol: 0.1, delay: i * 0.09, type: 'triangle' })); },
};
// ---------- sons ElevenLabs (assets/sfx/<nom>.mp3), le synthé reste en secours ----------
const SFX_BUF = {}, SFX_VOL = { blip: 0.15, heartTick: 0.25, rail: 0.25, menu: 0.35, coin: 0.4, cart: 0.4, fuse: 0.4, wind: 0.45, push: 0.4 };
let sfxLoading = false;
function sfxLoad() {
  if (sfxLoading || !AC) return; sfxLoading = true;
  // remplacements faits depuis sons.html (IndexedDB, même origine) prioritaires sur les fichiers du dépôt
  const over = new Promise(ok => {
    try {
      const rq = indexedDB.open('escape-night2-sfx', 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore('over');
      rq.onerror = () => ok({});
      rq.onsuccess = () => {
        const out = {}, tx = rq.result.transaction('over', 'readonly'), cur = tx.objectStore('over').openCursor();
        cur.onsuccess = () => { const c = cur.result; if (c) { out[c.key] = c.value; c.continue(); } };
        tx.oncomplete = () => ok(out); tx.onerror = () => ok({});
      };
    } catch (_) { ok({}); }
  });
  for (const k of Object.keys(SFX)) {
    over.then(o => o[k] && o[k].blob ? o[k].blob.arrayBuffer() : fetch('assets/sfx/' + k + '.mp3').then(r => r.ok ? r.arrayBuffer() : null))
      .then(a => a && new Promise((ok, ko) => AC.decodeAudioData(a, ok, ko)))
      .then(b => { if (b) SFX_BUF[k] = b; }).catch(() => {});
  }
}
// secousses et flashs réduits : choix du joueur, sinon le réglage « réduire les animations » de l'appareil
const calmFx = () => PREFS.calm ?? (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
// vibrations (Android) : brèves, rares, déclenchées avec le son du même événement
const SFX_VIBE = { hurt: 45, hit: 12, kill: 18, bossHit: 30, bossDie: [40, 60, 90], boom: 50, chest: [15, 40, 25], bigheart: [20, 60, 30] };
const canVibe = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
for (const k of Object.keys(SFX)) {
  const synth = SFX[k];
  SFX[k] = function (...a) {
    if (SFX_VIBE[k] && PREFS.vibe && canVibe()) try { navigator.vibrate(SFX_VIBE[k]); } catch (_) {}
    const b = SFX_BUF[k];
    if (!b || !AC || !(PREFS.sfx > 0)) return synth.apply(this, a);
    const s = AC.createBufferSource(), g = AC.createGain();
    s.buffer = b; g.gain.value = SFX_VOL[k] ?? 0.55; s.connect(g); g.connect(MASTER); s.start();
  };
}

// ---------- musique (assets/music/<clé>.mp3) : une boucle par région, fondus enchaînés ----------
// zones extérieures → morceau ; grottes secrètes → Grotte ; phare* → Côte, intérieurs (in_*) → Place du Marché étouffée ; donjons : combats et délivrance
const MUSIC_ZONE = { collines: 'bergers', route_nord: 'bergers', montagne: 'sommets', col: 'sommets', lac: 'cote', pres: 'cote', cote: 'cote', dunes: 'cote', terres: 'minuit', lande: 'minuit', sanctuaire: 'fees', royaume: 'marche', camp: 'camp', foret: 'foret', oree: 'foret', grotte_mer: 'grotte', grotte_collines: 'grotte', grotte_montagne: 'grotte', grotte_col: 'grotte', grotte_lande: 'grotte' };
const MUSIC_GAIN = { bergers: 0.89, boss: 0.8, cote: 1.08, delivrance: 0.99, fees: 0.86, garde: 0.94, marche: 0.93, minuit: 0.79, sceau: 0.77, sommets: 1.1, titre: 0.89, foret: 0.79, camp: 1.05, grotte: 1.19, donjon: 1.08 }; // tout ramené vers -16 LUFS
const MINI_BOSSES = new Set(['BigWisp', 'BigBat', 'GiantCrab', 'BigGargoyle', 'BlackGuard', 'BigCrow', 'GiantRaccoon']);
const Music = {
  cur: null, tracks: {}, over: null, out: null, lp: null, muffled: false, tick: 0,
  init() {
    if (this.out || !AC) return;
    this.lp = AC.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 20000; this.lp.Q.value = 0.5;
    this.out = AC.createGain(); this.out.gain.value = this.level(); this.lp.connect(this.out); this.out.connect(AC.destination);
    document.addEventListener('visibilitychange', () => { if (!AC) return; if (document.hidden) AC.suspend(); else AC.resume(); });
  },
  level() { return 0.6 * (PREFS.music || 0); },
  setVolumes() { if (MASTER) MASTER.gain.value = 0.5 * PREFS.sfx; if (this.out) this.out.gain.setTargetAtTime(this.level(), AC.currentTime, 0.05); },
  track(k) {
    if (this.tracks[k]) return this.tracks[k];
    const a = new Audio('assets/music/' + k + '.mp3'); a.loop = k !== 'sceau'; a.preload = 'auto';
    const g = AC.createGain(); g.gain.value = 0;
    try { AC.createMediaElementSource(a).connect(g); } catch (_) {}
    g.connect(this.lp);
    return (this.tracks[k] = { a, g, left: 0 });
  },
  play(k, fade = 1.5) {
    if (!this.out || k === this.cur) return;
    const now = AC.currentTime, old = this.cur && this.tracks[this.cur];
    if (old) { const o = old; o.g.gain.cancelScheduledValues(now); o.g.gain.setValueAtTime(o.g.gain.value, now); o.g.gain.linearRampToValueAtTime(0, now + fade); clearTimeout(o.stop); o.stop = setTimeout(() => { o.a.pause(); o.left = performance.now(); }, fade * 1000 + 80); }
    this.cur = k; if (!k || !(PREFS.music > 0)) { this.cur = k && null; return; }
    const t = this.track(k); clearTimeout(t.stop);
    if (t.a.paused) { if (k === 'sceau' || performance.now() - t.left > 60000) t.a.currentTime = 0; t.a.play().catch(() => { if (this.cur === k) this.cur = null; }); } // on reprend où on en était si on revient vite
    t.g.gain.cancelScheduledValues(now); t.g.gain.setValueAtTime(t.g.gain.value, now); t.g.gain.linearRampToValueAtTime(MUSIC_GAIN[k] || 1, now + fade);
  },
  // un air ponctuel (cérémonie) qui passe devant la musique de la région pendant `sec` secondes
  jingle(k, sec) { this.over = { k, until: performance.now() + sec * 1000 }; this.cur === k && (this.cur = null); this.play(k, 0.6); },
  want(G) {
    if (this.over && performance.now() < this.over.until) return this.over.k;
    this.over = null;
    if (G.view !== 'world' || !G.area) return 'titre';
    const A = G.area, P = G.player;
    for (const e of A.ents) {
      if (e.dead || (e.room != null && A.rooms && e.room !== G.room)) continue;
      if (e.isBoss) { if (e.state === 'dying') return 'delivrance'; if (e.state !== 'sleep') return 'boss'; }
      else if (MINI_BOSSES.has(e.constructor.name) && (A.rooms || (P && dist(e.x, e.y, P.x, P.y) < 220))) return 'garde';
    }
    if (A.rooms) return A.map && SAVE[A.map.bossFlag] ? 'delivrance' : 'donjon';
    if (/^phare/.test(A.id)) return 'cote';
    if (/^in_/.test(A.id)) return 'marche';
    return MUSIC_ZONE[A.id] || null;
  },
  update(G, dt) {
    if (!this.out || (this.tick -= dt) > 0) return; this.tick = 0.25;
    const k = this.want(G);
    if (k !== this.cur) this.play(k, k === 'boss' || k === 'garde' ? 0.6 : 1.5);
    const m = !!(G.area && /^in_/.test(G.area.id) && G.view === 'world'); // à l'intérieur : la place du marché à travers les murs
    if (m !== this.muffled) { this.muffled = m; this.lp.frequency.setTargetAtTime(m ? 1400 : 20000, AC.currentTime, 0.25); }
  },
};
