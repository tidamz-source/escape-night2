// Escape Night 2 — l'intérieur du phare (5 étages, 20 × 12 cases = 320 × 192 px) → assets/maps/phare1..5.png (×2)
// Grille du jeu (quetes.js, buildPhareFloor) : rangées 0-1 = mur du fond, rangée 11 = mur avant, colonnes 0 et 19 = murs ;
// cases pleines aux coins (1,2) (18,2) (1,10) (18,10) ; escalier qui monte en (up, 0-1), qui descend en (down, 11) ;
// caisses aux étages 2 à 4 en (6 + 2i, 6 ou 8). up = 15 / down = 4 aux étages impairs, l'inverse aux étages pairs.
pal({
  k: "#0c0a12",
  // pierre du phare (froide)
  a: "#1e1c28", b: "#2c2a3a", c: "#3e3b50", d: "#555068", e: "#706a84", f: "#8e88a2",
  // bois chaud
  g: "#2e1a12", h: "#4a2c1a", i: "#6a4226", j: "#8a5a32", l: "#ab7a46", m: "#c89a5e",
  // dalles du sol
  n: "#26232f", o: "#33303f", p: "#423e50",
  // mer de nuit
  q: "#0a1630", r: "#10224a", s: "#18346a", t: "#2a5090", u: "#4a7ab8", v: "#a8d0f0",
  // feu, cuivre, or
  w: "#fff2c0", x: "#ffd060", y: "#e08a2a", z: "#8a3a1a", A: "#b87a3a", B: "#e0b060",
  // tissus
  C: "#2a4a7a", D: "#3a6aa8", E: "#8a2a2a", F: "#b84a3a", G: "#3a5a3a", H: "#5a8a4a",
  // algues, sable, eau de mer au sol
  I: "#1e4a3a", J: "#2e6a4e", K: "#8a7a5a", L: "#2a5a7a",
  // verre, lune
  M: "#cfe8f8", N: "#e8f0ff",
  // corde
  O: "#9a8058", P: "#c0a878",
})
ramps("kabcdef", "kghijlm", "knop", "kqrstuv", "kzyxw")
const W = 320, H = 192, TS = 16

// ---------- éléments communs ----------
function seaWindow(c, x, y, w = 22, h = 24) { // fenêtre en arc sur la mer de nuit
  c.rect(x - 2, y - 2, w + 4, h + 4, "b"); c.circ(x + w / 2, y + 8, w / 2 + 2, "b")
  c.rect(x, y + 8, w, h - 8, "q"); c.circ(x + w / 2, y + 8, w / 2, "q")
  c.rect(x, y + 14, w, h - 14, "r"); c.hline(x, y + 14, w, "s"); c.px(x + 4, y + 17, "u"); c.px(x + 14, y + 19, "u"); c.hline(x + 8, y + 16, 3, "t")
  c.circ(x + w - 6, y + 6, 2, "N"); c.px(x + 5, y + 4, "v"); c.px(x + 11, y + 2, "v")
  c.vline(x + w / 2, y, h, "h"); c.hline(x, y + 12, w, "h")                       // croisillons
  c.rect(x - 3, y + h, w + 6, 3, "e"); c.hline(x - 3, y + h, w + 6, "f")           // appui
}
function sconce(c, x, y) { c.rect(x - 2, y, 5, 3, "A"); c.vline(x, y - 5, 5, "w"); c.px(x, y - 6, "x"); c.px(x - 1, y - 3, "x"); c.px(x + 1, y - 4, "y") }
function backWall(c, up) {
  c.rect(0, 0, W, 7, "a"); c.hline(0, 6, W, "b")                                  // dessus du mur
  for (let y = 7; y < 34; y += 6) { c.rect(0, y, W, 6, y > 26 ? "c" : "d"); c.hline(0, y, W, "b"); for (let x = (y / 6 % 2) * 12; x < W; x += 24) c.vline(x, y, 6, "b") } // assises de pierre
  c.hline(0, 7, W, "e"); c.rect(0, 32, W, 2, "b")                               // plinthe
  for (const [x0, w] of [[up * TS - 4, 40]]) { // escalier qui monte, dans l'épaisseur du mur
    c.rect(x0, 0, w, 34, "a"); c.rect(x0 + 2, 2, w - 4, 32, "k")
    for (let s = 0; s < 6; s++) { const y = 30 - s * 5; c.rect(x0 + 4 + s, y, w - 8 - s * 2, 4, s % 2 ? "c" : "d"); c.hline(x0 + 4 + s, y, w - 8 - s * 2, "e") }
    c.vline(x0 + 1, 2, 32, "e"); c.vline(x0 + w - 2, 2, 32, "b")
  }
}
function sideWalls(c) {
  for (const x0 of [0, W - 16]) { c.rect(x0, 0, 16, H, "a"); c.vline(x0 === 0 ? 15 : W - 16, 6, H - 22, x0 === 0 ? "c" : "b") }
  // coins arrondis (le phare est rond) : cases pleines en (1,2) (18,2) (1,10) (18,10)
  for (const [x, y, fx] of [[16, 32, 1], [W - 32, 32, -1]]) { c.poly(fx > 0 ? [x, y, x + 18, y, x + 6, y + 10, x, y + 18] : [x + 16, y, x - 2, y, x + 10, y + 10, x + 16, y + 18], "c"); }
  for (const [x, y, fx] of [[16, 160, 1], [W - 32, 160, -1]]) c.poly(fx > 0 ? [x, y + 16, x, y, x + 8, y + 8, x + 18, y + 16] : [x + 16, y + 16, x + 16, y, x + 8, y + 8, x - 2, y + 16], "b")
}
function frontWall(c, down) {
  c.rect(0, H - 16, W, 16, "a"); c.hline(0, H - 16, W, "c"); c.hline(0, H - 15, W, "b")
  const x0 = down * TS; c.rect(x0, H - 16, 32, 16, "k")                          // l'escalier qui descend
  for (let s = 0; s < 4; s++) c.rect(x0 + 2 + s, H - 15 + s * 4, 28 - s * 2, 3, s ? "b" : "c")
  c.vline(x0, H - 16, 16, "c"); c.vline(x0 + 31, H - 16, 16, "b")
}
// clair de lune qui tombe des fenêtres, ombre le long des murs
const moon = (xs) => [...xs.map(x => light([x, 34, x + 22, 34, x + 40, 110, x - 18, 110], 1, 0.5)), shade([16, 34, W - 32, 10], 1, 0.6), shade([16, H - 30, W - 32, 14], 1, 0.5), shade([16, 34, 10, H - 50], 1, 0.5), shade([W - 26, 34, 10, H - 50], 1, 0.5)]
function floorFlags(c) { // dalles de pierre posées en rond autour du centre
  c.rect(16, 34, W - 32, H - 50, "o")
  for (let r = 18; r < 220; r += 18) c.ellipse(W / 2, 104, r * 1.6, r, "n", true)
  for (let a = 0; a < 16; a++) { const A = a * Math.PI / 8; c.line(W / 2 + Math.cos(A) * 30, 104 + Math.sin(A) * 18, W / 2 + Math.cos(A) * 260, 104 + Math.sin(A) * 160, "n") }
  c.ellipse(W / 2, 104, 26, 15, "p"); c.ellipse(W / 2, 104, 26, 15, "n", true); c.ellipse(W / 2, 104, 12, 7, "n", true)
  c.rect(16, 34, W - 32, 3, "n")                                                // ombre au pied du mur
}
function floorPlanks(c) {
  c.rect(16, 34, W - 32, H - 50, "i")
  for (let y = 34; y < H - 16; y += 7) { c.hline(16, y, W - 32, "h"); for (let x = 16 + (y * 7) % 41; x < W - 16; x += 41) c.vline(x, y, 7, "h") }
  for (let y = 36; y < H - 16; y += 14) for (let x = 30 + (y % 3) * 13; x < W - 20; x += 53) c.px(x, y, "g")  // clous
  c.rect(16, 34, W - 32, 3, "h")
}
// ---------- mobilier ----------
function crate(c, x, y) { // caisse sur une case (x, y en px du coin)
  c.rect(x + 1, y - 4, 14, 18, "i"); c.rect(x + 1, y - 4, 14, 4, "l"); c.box(x + 1, y, 14, 14, "h"); c.line(x + 2, y + 1, x + 13, y + 12, "h"); c.hline(x + 1, y - 4, 14, "m"); c.px(x + 3, y + 2, "O")
}
function barrel(c, x, y) { c.ellipse(x, y + 8, 7, 3, "a"); c.rect(x - 6, y - 4, 13, 12, "i"); c.ellipse(x, y - 4, 6, 3, "j"); c.ellipse(x, y - 4, 4, 2, "h"); c.hline(x - 6, y, 13, "b"); c.hline(x - 6, y + 5, 13, "b"); c.vline(x - 3, y - 2, 9, "l") }
function oilCan(c, x, y) { c.rect(x - 3, y - 7, 7, 8, "z"); c.rect(x - 3, y - 7, 7, 2, "A"); c.vline(x - 2, y - 5, 5, "y"); c.px(x + 4, y - 6, "A"); c.px(x, y - 9, "B") }
function ropeCoil(c, x, y) { c.ellipse(x, y, 9, 5, "O"); c.ellipse(x, y, 9, 5, "K", true); c.ellipse(x, y, 6, 3, "K", true); c.ellipse(x, y, 3, 1, "h"); c.line(x + 8, y, x + 14, y + 3, "O") }
function puddle(c, x, y, w = 14) { c.ellipse(x, y, w, w / 3, "L"); c.hline(x - w / 2, y - 1, w / 2, "u"); c.px(x + 3, y, "v") }
function seaweed(c, x, y) { c.line(x, y, x + 3, y - 2, "J"); c.line(x + 3, y - 2, x + 7, y - 1, "I"); c.px(x + 1, y - 1, "J") }
function cobweb(c, x, y, fx = 1) { for (let i = 0; i < 4; i++) c.line(x, y, x + fx * (10 - i * 2), y + i * 3, "e"); c.line(x + fx * 3, y + 1, x + fx, y + 4, "e"); c.line(x + fx * 7, y + 2, x + fx * 3, y + 7, "e") }
function rug(c, x, y, w, h, c1, c2) { c.rect(x, y, w, h, c1); c.box(x + 2, y + 2, w - 4, h - 4, c2); c.box(x + 4, y + 4, w - 8, h - 8, c2); for (let i = x + 1; i < x + w; i += 3) { c.px(i, y - 1, "P"); c.px(i, y + h, "P") } }
function bookshelf(c, x, y) { // contre le mur du fond
  c.rect(x, y - 22, 26, 24, "h"); c.box(x, y - 22, 26, 24, "g")
  for (let r = 0; r < 3; r++) { c.hline(x + 1, y - 15 + r * 7, 24, "g"); for (let b = 0; b < 11; b++) { const col = "EFCDGHjm"[(b * 3 + r) % 8]; c.vline(x + 2 + b * 2, y - 20 + r * 7, 5 - ((b + r) % 3 === 0 ? 1 : 0), col) } }
}
function seaMap(c, x, y) { c.rect(x, y, 26, 16, "P"); c.box(x, y, 26, 16, "O"); c.line(x + 3, y + 10, x + 10, y + 5, "t"); c.line(x + 10, y + 5, x + 16, y + 9, "t"); c.circ(x + 20, y + 5, 2, "E"); c.px(x + 6, y + 4, "h"); c.hline(x + 13, y + 12, 6, "K") }
function lifebuoy(c, x, y) { c.circ(x, y, 6, "F"); c.circ(x, y, 3, "d"); for (const [dx, dy] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) c.px(x + dx, y + dy, "N") }
function anchor(c, x, y) { c.vline(x, y - 8, 14, "d"); c.hline(x - 4, y - 5, 9, "d"); c.ring(x, y - 10, 2, "d"); c.line(x - 6, y + 2, x, y + 6, "d"); c.line(x + 6, y + 2, x, y + 6, "d") }
function gear(c, x, y, r, col) { c.circ(x, y, r, col); for (let a = 0; a < 8; a++) { const A = a * Math.PI / 4; c.rect(Math.round(x + Math.cos(A) * r) - 1, Math.round(y + Math.sin(A) * r) - 1, 3, 3, col) } c.circ(x, y, Math.max(1, r - 3), "b"); c.px(x, y, "e") }

// ---------- étage 1 : le logis du gardien ----------
// le mobilier du jeu (Furniture : lit 8,3.6 · table 12,6.6 · lampe 10.5,3 · filets 2.5,5 · tonneau 17,8.4) est peint ici, aux mêmes places
function floor1(c) {
  const up = 15, down = 4
  floorPlanks(c); backWall(c, up); seaWindow(c, 66, 6); seaWindow(c, 196, 6)
  bookshelf(c, 20, 32); seaMap(c, 96, 10); lifebuoy(c, 172, 18); anchor(c, 230, 24)
  c.rect(150, 10, 12, 10, "h"); c.box(150, 10, 12, 10, "B"); c.rect(152, 12, 8, 6, "D"); c.px(155, 14, "N")                   // portrait encadré
  for (const x of [282, 292]) { c.px(x, 12, "A"); } c.rect(279, 13, 9, 14, "C"); c.rect(279, 13, 9, 3, "k"); c.rect(290, 13, 6, 8, "F")  // manteau et bonnet accrochés
  rug(c, 150, 84, 84, 40, "F", "B"); c.rect(156, 90, 72, 28, "E")
  // le lit : montants sculptés, couverture bleue à carreaux, oreiller
  c.ellipse(128, 59, 12, 3, "a"); c.rect(118, 36, 21, 22, "h"); c.rect(118, 34, 21, 5, "i"); c.hline(118, 34, 21, "l")
  c.rect(120, 39, 17, 17, "C"); c.rect(120, 39, 17, 5, "N"); c.hline(120, 44, 17, "D"); for (let x = 121; x < 137; x += 4) c.vline(x, 45, 11, "D")
  c.rect(118, 56, 21, 2, "g")
  // la lampe à pied (10.5, 3)
  c.ellipse(168, 49, 4, 2, "a"); c.vline(168, 34, 15, "A"); c.rect(164, 28, 9, 7, "B"); c.hline(164, 28, 9, "w"); c.px(168, 33, "x")
  // la table (12, 6.6) : nappe, bougie, assiette, tabourets
  c.ellipse(192, 107, 16, 3, "a"); c.rect(178, 96, 28, 9, "j"); c.rect(178, 96, 28, 2, "m"); c.rect(186, 95, 12, 9, "N"); c.hline(186, 103, 12, "f")
  c.rect(180, 104, 2, 4, "h"); c.rect(202, 104, 2, 4, "h"); c.rect(182, 91, 2, 5, "w"); c.px(182, 89, "x"); c.px(182, 90, "y"); c.ellipse(193, 98, 3, 1, "e")
  for (const x of [172, 212]) { c.ellipse(x, 110, 4, 1, "a"); c.rect(x - 3, 103, 7, 6, "i"); c.hline(x - 3, 103, 7, "l") }
  // les filets de pêche (2.5, 5) suspendus au mur, avec leurs flotteurs
  for (let y = 62; y < 82; y += 3) c.hline(33, y, 14, "K"); for (let x = 33; x < 47; x += 3) c.vline(x, 62, 20, "K"); for (const [x, y] of [[36, 64], [44, 70], [38, 78]]) c.px(x, y, "F")
  // le tonneau (17, 8.4)
  c.ellipse(272, 135, 6, 2, "a"); c.rect(267, 123, 10, 11, "i"); c.ellipse(272, 123, 5, 2, "j"); c.hline(267, 126, 10, "b"); c.hline(267, 131, 10, "b"); c.vline(269, 124, 9, "l")
  // le poêle et sa bouilloire, une pile de bûches
  c.rect(244, 140, 20, 18, "b"); c.rect(246, 142, 16, 5, "c"); c.rect(249, 149, 10, 7, "k"); c.px(252, 152, "y"); c.px(255, 151, "x"); c.vline(260, 112, 28, "b"); c.ellipse(252, 140, 5, 2, "A"); c.px(256, 136, "B")
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) { c.circ(222 + j * 7 + i * 3, 156 - i * 5, 3, "i"); c.px(222 + j * 7 + i * 3, 156 - i * 5, "l") }
  ropeCoil(c, 70, 150); oilCan(c, 96, 52); oilCan(c, 104, 54); c.rect(52, 128, 18, 12, "h"); c.rect(52, 128, 18, 3, "j"); c.px(58, 126, "N"); c.px(64, 125, "M") // coffre de marin
  for (const x of [3 * TS, 17 * TS]) sconce(c, x, 14)
  sideWalls(c); frontWall(c, down)
}
// ---------- étages 2 à 4 ----------
function storeFloor(c, n) {
  const up = n % 2 ? 15 : 4, down = n % 2 ? 4 : 15
  floorFlags(c); backWall(c, up)
  const winX = up === 15 ? [60, 150] : [150, 236]; for (const x of winX) seaWindow(c, x, 6)
  if (n === 2) { // la réserve : huile, cordages, bouées
    lifebuoy(c, 120, 18); ropeCoil(c, 270, 140); for (let i = 0; i < 4; i++) { c.ellipse(200 + i * 9, 150, 4, 3, "K"); c.hline(198 + i * 9, 148, 4, "P") } // sacs de sable
    c.rect(250, 44, 40, 4, "i"); for (const x of [254, 266, 278]) oilCan(c, x, 44)                           // étagère
    puddle(c, 100, 150); seaweed(c, 92, 148); seaweed(c, 230, 120); cobweb(c, 17, 35)
  }
  if (n === 3) { // la salle des cartes
    c.rect(220, 100, 52, 28, "i"); c.rect(220, 100, 52, 3, "m"); seaMap(c, 228, 104); c.px(240, 112, "x")       // table à cartes
    c.rect(222, 128, 3, 8, "h"); c.rect(267, 128, 3, 8, "h")
    seaMap(c, 30, 14); seaMap(c, 110, 12); bookshelf(c, 270, 32); anchor(c, 196, 22)
    puddle(c, 120, 156); seaweed(c, 140, 158); cobweb(c, W - 17, 35, -1); ropeCoil(c, 40, 140)
  }
  if (n === 4) { // l'atelier du mécanisme : engrenages et lentilles
    gear(c, 40, 20, 8, "A"); gear(c, 56, 26, 5, "B"); gear(c, 270, 18, 7, "A")
    c.rect(232, 96, 50, 26, "b"); c.rect(232, 96, 50, 3, "e"); for (let i = 0; i < 3; i++) { c.circ(244 + i * 14, 108, 5, "M"); c.ring(244 + i * 14, 108, 5, "B") } // lentilles sur l'établi
    for (const x of [30, 44]) oilCan(c, x, 150); barrel(c, 278, 150); puddle(c, 150, 158, 18); seaweed(c, 160, 160); cobweb(c, 17, 35); cobweb(c, W - 17, 35, -1)
    c.line(80, 34, 80, 60, "d"); c.line(80, 60, 92, 70, "d")                                                         // chaîne du contrepoids
  }
  for (let i = 0; i < n; i++) crate(c, (6 + i * 2) * TS, (6 + (i % 2) * 2) * TS)                                       // les caisses (cases pleines)
  barrel(c, 26, 42); barrel(c, 292, 42); barrel(c, 26, 168); crate(c, W - 32, 160)                                       // les coins (cases pleines)
  for (const x of [3 * TS, 17 * TS]) sconce(c, x, 14)
  sideWalls(c); frontWall(c, down)
}
// ---------- étage 5 : la galerie, dehors, au-dessus de la mer ----------
function gallery(c) {
  // la mer, loin en dessous : bandes sombres, crêtes d'écume, rochers, reflet de lune
  c.rect(0, 0, W, H, "q")
  for (let y = 0; y < H; y += 6) for (let x = (y * 13) % 23; x < W; x += 23 + (y % 5)) c.hline(x, y, 6 + (x % 4), y % 12 ? "r" : "s")
  for (let y = 4; y < H; y += 9) for (let x = (y * 7) % 37; x < W; x += 37) { c.hline(x, y, 4, "t"); c.px(x + 5, y + 1, "u") }
  for (let y = 10; y < H; y += 14) c.hline(250 + (y % 3) * 4, y, 10 - (y % 4), "v")                                      // reflet de lune
  for (const [x, y] of [[14, 20], [300, 170], [24, 176], [296, 30]]) { c.ellipse(x, y, 7, 4, "b"); c.ellipse(x - 1, y - 1, 5, 3, "c"); c.ellipse(x, y + 2, 9, 3, "u", true) }
  // le plancher de la galerie : un grand anneau de fer ajouré autour de la lanterne
  const cx = W / 2, cy = 104, RX = 152, RY = 78
  c.ellipse(cx, cy + 8, RX + 2, RY + 2, "k"); c.ellipse(cx, cy + 6, RX, RY, "a"); c.ellipse(cx, cy, RX, RY, "c")
  for (let r = 14; r < RX; r += 9) c.ellipse(cx, cy, r, r * RY / RX, "b", true)
  for (let a = 0; a < 40; a++) { const A = a * Math.PI / 20; c.line(cx + Math.cos(A) * 34, cy + Math.sin(A) * 18, cx + Math.cos(A) * (RX - 2), cy + Math.sin(A) * (RY - 2), "b") }
  c.ellipse(cx, cy, RX, RY, "d", true)
  // le socle de la lanterne (le jeu y pose la lampe, en 10, 5) et l'ombre de la tour
  c.ellipse(cx, 82, 34, 14, "a"); c.ellipse(cx, 80, 32, 12, "d"); c.ellipse(cx, 80, 32, 12, "e", true); c.ellipse(cx, 79, 24, 8, "c")
  for (let a = 0; a < 8; a++) { const A = a * Math.PI / 4; c.px(Math.round(cx + Math.cos(A) * 28), Math.round(80 + Math.sin(A) * 10), "B") }
  // la rambarde : balustres de fer tout autour, main courante de cuivre
  for (let a = 0; a < 72; a++) { const A = a * Math.PI / 36, x = Math.round(cx + Math.cos(A) * RX), y = Math.round(cy + Math.sin(A) * RY); c.vline(x, y - 9, 9, Math.sin(A) > 0 ? "b" : "d") }
  c.ellipse(cx, cy - 9, RX, RY, "A", true); c.ellipse(cx, cy - 10, RX, RY, "B", true)
  // la trappe qui redescend (case 4-5, rangée 11) et quelques détails : seau, cordages, mouettes
  c.rect(4 * TS, H - 20, 32, 14, "k"); c.box(4 * TS, H - 20, 32, 14, "e"); c.hline(4 * TS + 2, H - 15, 28, "b"); c.hline(4 * TS + 2, H - 10, 28, "b")
  oilCan(c, 196, 84); oilCan(c, 203, 86); ropeCoil(c, 100, 148); barrel(c, 240, 140); c.rect(70, 70, 14, 10, "h"); c.rect(70, 70, 14, 3, "j") // caisse à outils
  for (const [x, y] of [[40, 12], [60, 6], [280, 60]]) { c.line(x - 3, y, x, y + 2, "N"); c.line(x, y + 2, x + 3, y, "N") }
}

scene("phare1", { w: W, h: H, bg: "k" }, layer("all", c => floor1(c)), ...moon([66, 196]), glow("xw", { r: 8, strength: 0.4, bands: 2 }))
for (const n of [2, 3, 4]) scene("phare" + n, { w: W, h: H, bg: "k" }, layer("all", c => storeFloor(c, n)), ...moon(n % 2 ? [60, 150] : [150, 236]), glow("xw", { r: 8, strength: 0.4, bands: 2 }))
scene("phare5", { w: W, h: H, bg: "k" }, layer("all", c => gallery(c)), glow("N", { r: 3, strength: 0.3, bands: 1 }))
