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
const pied = { base: a => a[1] - 2, tiles: a => cellsUnder(a[0], a[1], 50, 22) }
socleCarre = piece('socle_carre', 'Socle carré', socleCarre, pied)
socleRond = piece('socle_rond', 'Socle rond', socleRond, pied)
var PIECE_GLOWS = () => []

if (!piecesSkip()) scene("socles_lib", { w: 200, h: 90, bg: "G" },
  pieceRoom("socles_lib"),
  layer("socles", c => { socleCarre(c, 56, 70); socleRond(c, 144, 70) }))
