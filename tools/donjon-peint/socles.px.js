// Escape Night 2 — socles à marches pour poser un coffre (Atelier Donjons, catégorie « Décor des donjons »).
// Ancre (x, y) = milieu du bord avant de la marche du bas. Le dessus du plateau est à y - SOCLE_LIFT.
pal({
  k: "#0c0a12",
  // pierre grise (socle carré)
  g: "#3a3646", G: "#565064", h: "#746e84", H: "#948ea4", L: "#b4aec2",
  // marbre clair et or (socle rond)
  m: "#5e5a70", M: "#8a86a0", w: "#b8b4cc", W: "#dedaec",
  Y: "#8a6420", y: "#d4a840", o: "#ffe08a",
  s: "#000000",
  // grotte : ardoise violette, cristaux lumineux
  A: "#2a2438", a: "#3e3652", b: "#564e6e", B: "#746c8e", C: "#1a6a70", c: "#3ab8b0", z: "#b8fff0",
  // bois : pierre moussue, lianes et feuilles
  D: "#3a4232", d: "#525c44", e: "#6e7a5a", E: "#8c9872", V: "#1e4020", v: "#3a7a30", f: "#7ac050", F: "#e8d870",
  // mines : roche brune, fer, or
  R: "#3a2a20", r: "#5a4434", n: "#7a6048", N: "#9a7c5c", i: "#2e3038", I: "#6a707e", J: "#a8b0bc",
  // temple : pierre d'eau, coquillages
  T: "#1e3a44", t: "#2e5a64", u: "#4a8a90", U: "#7ab8b8", q: "#b8e8e0", p: "#e8a8a0", P: "#b86a68", Q: "#4ab0e0",
  // tour : rayures de fête
  O: "#7a1a20", l: "#c03a3a", j: "#e8c040", K: "#3a2030",
  // château : marbre nuit, or, bougies
  x: "#1e1a2a", X: "#2e2a3a", Z: "#423c52", S: "#6e6678",
})
include('pieces.px.js')
const SOCLE_LIFT = 26
const cellsUnder = (x, y, w, d) => { const t = []; for (let ty = Math.ceil((y - d - 8) / 16); ty <= Math.floor((y - 8) / 16); ty++) for (let tx = Math.ceil((x - w / 2 - 8) / 16); tx <= Math.floor((x + w / 2 - 8) / 16); tx++) t.push([tx, ty]); return t } // cases dont le centre est sous le socle

// socle carré : trois marches de pierre, joints de taille, arêtes éclairées
let socleCarre = function (c, x, y) {
  c.ellipse(x, y - 1, 34, 5, "s")
  const steps = [[60, "g", "G", "h"], [48, "G", "h", "H"], [36, "h", "H", "L"]]
  let yb = y
  steps.forEach(([w, side, front, top], i) => {
    const x0 = x - w / 2, fh = 6, last = i === steps.length - 1, d = last ? 12 : 4
    c.rect(x0, yb - fh - d, w, d, top); c.hline(x0 + 1, yb - fh - 1, w - 2, "L")                     // dessus, arête avant éclairée
    if (last) { c.hline(x0, yb - fh - d, w, front); c.rect(x0 + 1, yb - fh - d + 1, w - 2, d - 2, "L"); c.rect(x0 + 3, yb - fh - d + 2, w - 6, d - 5, "H") }
    c.rect(x0, yb - fh, w, fh, front); c.rect(x0 + w - 4, yb - fh, 3, fh, side); c.hline(x0, yb - 1, w, side)   // face avant, ombre à droite
    for (let sx = x0 + 10 + (i % 2) * 6; sx < x0 + w - 6; sx += 12) c.vline(sx, yb - fh + 1, fh - 2, side) // joints
    c.vline(x0, yb - fh - d, fh + d, "k"); c.vline(x0 + w - 1, yb - fh - d, fh + d, "k"); c.hline(x0, yb, w, "k")
    if (last) c.hline(x0, yb - fh - d - 1, w, "k")
    yb -= fh + d - 1
  })
}
// socle rond : trois marches de marbre clair, liseré d'or au bord de chaque marche
let socleRond = function (c, x, y) {
  c.ellipse(x, y - 1, 34, 6, "s")
  const tiers = [[30, 8, "m", "w"], [23, 6, "M", "w"], [16, 5, "M", "W"]]
  let cy = y - 6
  tiers.forEach(([rx, ry, side, top], i) => {
    const h = 5
    c.ellipse(x, cy + h, rx + 1, ry + 1, "k"); c.ellipse(x, cy + h, rx, ry, side); c.rect(x - rx, cy, rx * 2 + 1, h, side)
    c.ellipse(x, cy, rx + 1, ry + 1, "k"); c.ellipse(x, cy, rx, ry, top)
    c.ellipse(x, cy, rx, ry, "y", true); c.hline(x - Math.round(rx * 0.4), cy - ry, Math.round(rx * 0.8), "o")
    if (i === tiers.length - 1) { c.ellipse(x, cy, rx - 3, ry - 2, "W"); c.ellipse(x, cy, rx - 3, ry - 2, "w", true) }
    cy -= h + 3
  })
}
// ---------- socles ronds par donjon : même base à trois marches, habillage propre à chaque donjon ----------
const TIERS = [[30, 8], [23, 6], [16, 5]]
const tiersAt = y => TIERS.map(([rx, ry], i) => ({ rx, ry, cy: y - 6 - i * 8 }))
function roundBase(c, x, y, side, top, rim) { // side/top : une couleur par marche (du bas vers le haut) ; rim : liseré (ou null)
  c.ellipse(x, y - 1, 34, 6, "s")
  tiersAt(y).forEach(({ rx, ry, cy }, i) => {
    const h = 5
    c.ellipse(x, cy + h, rx + 1, ry + 1, "k"); c.ellipse(x, cy + h, rx, ry, side[i]); c.rect(x - rx, cy, rx * 2 + 1, h, side[i])
    c.ellipse(x, cy, rx + 1, ry + 1, "k"); c.ellipse(x, cy, rx, ry, top[i])
    if (rim) c.ellipse(x, cy, rx, ry, rim, true)
  })
}
// point sur le flanc avant d'une marche (a de -1 à 1 : gauche → droite), dy de 0 (haut) à 5 (bas)
const flank = (T, x, a, dy) => [Math.round(x + a * T.rx), Math.round(T.cy + Math.sqrt(Math.max(0, 1 - a * a)) * T.ry + dy)]

let socleGrotte = function (c, x, y) {
  roundBase(c, x, y, ["A", "a", "a"], ["a", "b", "B"], null)
  const T = tiersAt(y)
  for (const t of T) c.hline(x - Math.round(t.rx * 0.4), t.cy - t.ry, Math.round(t.rx * 0.8), "B")
  // fissures et taches de mousse luisante
  c.line(...flank(T[0], x, -0.3, 0), ...flank(T[0], x, -0.2, 4), "A"); c.line(...flank(T[1], x, 0.4, 0), ...flank(T[1], x, 0.5, 4), "A")
  for (const [i, a] of [[0, 0.15], [0, 0.7], [1, -0.55], [2, 0.3]]) { const [px, py] = flank(T[i], x, a, 2); c.px(px, py, "c"); c.px(px + 1, py + 1, "C") }
  // grappes de cristaux sur les bords (le plateau reste libre)
  const shard = (bx, by, h, lean, w = 3) => { c.poly([bx - w, by, bx + lean - 1, by - h, bx + lean + 1, by - h, bx + w, by], "C"); c.line(bx + lean, by - h + 1, bx, by - 1, "c"); c.px(bx + lean, by - h + 1, "z") }
  shard(x - 30, y - 4, 11, -3); shard(x - 25, y - 3, 7, -1, 2); shard(x - 34, y - 2, 5, -2, 2)
  shard(x + 24, y - 11, 9, 3); shard(x + 28, y - 9, 6, 2, 2)
  shard(x - 18, y - 17, 6, -2, 2)
}
let socleBois = function (c, x, y) {
  roundBase(c, x, y, ["D", "d", "d"], ["d", "e", "E"], null)
  const T = tiersAt(y)
  // mousse qui déborde des marches
  for (const t of T.slice(0, 2)) for (let a = -0.9; a <= 0.9; a += 0.3) { const [px, py] = flank(t, x, a, -1); c.rect(px - 2, py - 1, 4, 2, "v"); c.px(px - 1, py - 1, "f") }
  // lianes qui descendent du plateau jusqu'au sol, avec leurs feuilles
  const vine = (a0, a1, i0) => { let prev = null; for (let i = i0; i >= 0; i--) for (let k = 0; k <= 5; k++) { const a = a0 + (a1 - a0) * ((i0 - i) * 6 + k) / ((i0 + 1) * 6), p = flank(T[i], x, a, k); if (prev) c.line(prev[0], prev[1], p[0], p[1], "V"); prev = p; if (k === 2) { c.rect(p[0] + (i % 2 ? 1 : -3), p[1] - 1, 3, 2, "v"); c.px(p[0] + (i % 2 ? 2 : -2), p[1] - 1, "f") } } }
  vine(-0.5, -0.8, 2); vine(0.35, 0.6, 2); vine(0.05, -0.1, 1)
  c.px(...flank(T[0], x, -0.65, 1), "F"); c.px(...flank(T[1], x, 0.55, 1), "F") // petites fleurs
  c.ellipse(x - 30, y - 1, 4, 2, "v"); c.ellipse(x + 30, y - 2, 3, 2, "v")      // touffes au pied
}
let socleMines = function (c, x, y) {
  roundBase(c, x, y, ["R", "r", "r"], ["r", "n", "N"], null)
  const T = tiersAt(y)
  // bords cassés : éclats manquants sur l'arête des marches
  const chip = (i, a, w) => { const [px, py] = flank(T[i], x, a, 0); c.poly([px - w, py - 2, px + w, py - 2, px + Math.round(w / 2), py + 4, px - 1, py + 3], "k"); c.poly([px - w + 1, py - 1, px + w - 1, py - 1, px + Math.round(w / 2) - 1, py + 3, px, py + 2], "R"); c.line(px - w + 1, py - 1, px, py + 2, "N") }
  chip(0, -0.6, 5); chip(0, 0.45, 4); chip(1, 0.7, 4); chip(2, -0.35, 3); chip(1, -0.15, 3)
  c.rect(x + 33, y - 3, 3, 2, "r"); c.rect(x - 38, y - 2, 2, 2, "r"); c.px(x + 36, y - 2, "n") // éclats tombés
  // fissures
  c.line(...flank(T[0], x, 0.1, 0), ...flank(T[0], x, 0.15, 5), "R"); c.line(...flank(T[1], x, -0.3, 0), ...flank(T[1], x, -0.2, 3), "R")
  // cerclage de fer riveté sur la marche du milieu
  for (let a = -1; a <= 1; a += 0.02) { const [px, py] = flank(T[1], x, a, 3); c.px(px, py, "i") }
  for (const a of [-0.8, -0.3, 0.2, 0.7]) { const [px, py] = flank(T[1], x, a, 3); c.px(px, py, "J") }
  for (const [i, a] of [[0, -0.2], [0, 0.75], [2, 0.5]]) { const [px, py] = flank(T[i], x, a, 2); c.px(px, py, "j") } // pépites
}
let socleTemple = function (c, x, y) {
  c.ellipse(x, y, 38, 7, "T"); c.ellipse(x, y, 37, 6, "t"); c.ellipse(x - 6, y + 1, 10, 2, "u")  // flaque au pied
  roundBase(c, x, y, ["t", "u", "u"], ["u", "U", "q"], null)
  const T = tiersAt(y)
  // frise de vagues sur chaque flanc
  T.forEach((t, i) => { for (let a = -0.95; a <= 0.95; a += 0.04) { const ph = Math.round((a + 1) * t.rx) % 8, [px, py] = flank(t, x, a, ph < 2 ? 2 : ph < 4 ? 1 : ph < 6 ? 2 : 3); c.px(px, py, i ? "U" : "u") } })
  // coquillages et anatifes
  const shell = (sx, sy) => { c.poly([sx - 3, sy, sx, sy - 4, sx + 3, sy], "p"); c.line(sx, sy - 4, sx - 2, sy, "P"); c.line(sx, sy - 4, sx + 2, sy, "P"); c.hline(sx - 1, sy, 3, "P") }
  shell(x - 22, y - 1); shell(x + 15, y - 9); shell(x - 9, y - 17)
  for (const [bx, by] of [[x + 24, y - 2], [x + 26, y - 3], [x - 17, y - 10]]) { c.px(bx, by, "q"); c.px(bx, by + 1, "T") }
  for (const [i, a] of [[1, -0.7], [0, 0.6]]) { const [px, py] = flank(T[i], x, a, 1); c.vline(px, py, 4, "Q") } // gouttes qui ruissellent
}
let socleTour = function (c, x, y) {
  roundBase(c, x, y, ["O", "O", "O"], ["O", "O", "l"], "j")
  const T = tiersAt(y)
  // rayures rouge et or sur les flancs
  T.forEach((t, i) => { for (let a = -1; a <= 1; a += 0.01) { const stripe = Math.floor((a + 1) * t.rx / 4) % 2; if (!stripe) continue; const [px, py] = flank(t, x, a, 1); c.vline(px, py, 4, "j") } })
  // étoile dorée sur le plateau, confettis sur les marches
  const t2 = T[2]; c.ellipse(x, t2.cy, t2.rx - 4, t2.ry - 2, "O")
  for (const [px, py, k] of [[x - 20, y - 6, "j"], [x + 17, y - 5, "Q"], [x - 12, y - 13, "f"], [x + 14, y - 14, "p"], [x + 5, y - 6, "c"]]) c.px(px, py, k)
}
let socleChateau = function (c, x, y) {
  roundBase(c, x, y, ["x", "X", "X"], ["X", "Z", "S"], "y")
  const T = tiersAt(y)
  T.forEach(t => c.hline(x - Math.round(t.rx * 0.4), t.cy - t.ry, Math.round(t.rx * 0.8), "o"))
  // filigrane d'or : points sur chaque flanc
  T.forEach(t => { for (let a = -0.8; a <= 0.81; a += 0.2) { const [px, py] = flank(t, x, a, 3); c.px(px, py, "Y") } })
  // cadran d'horloge gravé au milieu de la marche du bas
  const [cx0, cy0] = flank(T[0], x, 0, 2); c.circ(cx0, cy0 + 1, 3, "y"); c.circ(cx0, cy0 + 1, 2, "W"); c.vline(cx0, cy0 - 1, 2, "k"); c.hline(cx0, cy0 + 1, 2, "k")
  // deux bougies sur la marche du bas
  for (const bx of [x - 24, x + 24]) { c.rect(bx - 1, y - 12, 3, 6, "W"); c.vline(bx + 1, y - 12, 6, "w"); c.px(bx, y - 13, "k"); c.px(bx, y - 15, "o"); c.px(bx, y - 14, "y") }
}

const pied = { base: a => a[1] - 2, tiles: a => cellsUnder(a[0], a[1], 50, 22) }
socleCarre = piece('socle_carre', 'Socle carré', socleCarre, pied)
socleRond = piece('socle_rond', 'Socle rond', socleRond, pied)
socleGrotte = piece('socle_rond_grotte', 'Socle de la grotte', socleGrotte, pied)
socleBois = piece('socle_rond_bois', 'Socle du bois', socleBois, pied)
socleMines = piece('socle_rond_mines', 'Socle des mines', socleMines, pied)
socleTemple = piece('socle_rond_temple', 'Socle du temple', socleTemple, pied)
socleTour = piece('socle_rond_tour', 'Socle de la tour', socleTour, pied)
socleChateau = piece('socle_rond_chateau', 'Socle du château', socleChateau, pied)
var PIECE_GLOWS = () => [glow("z", { r: 6, strength: 0.45, bands: 2 }), glow("o", { r: 5, strength: 0.4, bands: 2 })]

if (!piecesSkip()) scene("socles_lib", { w: 360, h: 160, bg: "G" },
  pieceRoom("socles_lib"),
  layer("socles", c => { socleCarre(c, 56, 70); socleRond(c, 144, 70); socleGrotte(c, 232, 70); socleBois(c, 316, 70); socleMines(c, 56, 145); socleTemple(c, 144, 145); socleTour(c, 232, 145); socleChateau(c, 316, 145) }))
