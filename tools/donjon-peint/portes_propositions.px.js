// 3 propositions de portes : porte à petite clé (à gauche) + porte du boss à grande clé (à droite)
pal({
  k: "#0c0a12",
  // bois
  b: "#3a2212", B: "#5a3418", n: "#7a4a24", N: "#9a6a34",
  // fer
  i: "#24222e", I: "#3e3c4c", J: "#6a6878", j: "#9a98aa",
  // or
  Y: "#8a6420", y: "#d4a840", o: "#ffe08a", O: "#fff6d0",
  // pierre
  s: "#3a3646", S: "#565064", t: "#746e84", T: "#9a94aa",
  // rouge, violet
  R: "#5a1420", r: "#a02a34", e: "#e04a4a", v: "#3a1a5a", V: "#7a4ab0", z: "#c8a0ff",
  f: "#2a2634", F: "#322e3e",
})
const W = 32, H = 44
const planks = (c, x0, y0, w, h, cols = "BnN") => { for (let px = x0; px < x0 + w; px += 6) { c.rect(px, y0, Math.min(6, x0 + w - px), h, cols[1]); c.vline(px, y0, h, cols[2]); c.vline(Math.min(px + 5, x0 + w - 1), y0, h, cols[0]) } }
const padlock = (c, x, y) => { c.ring(x, y - 3, 3, "J"); c.rect(x - 4, y - 2, 9, 8, "y"); c.hline(x - 4, y - 2, 9, "o"); c.hline(x - 4, y + 5, 9, "Y"); c.px(x, y + 1, "k"); c.vline(x, y + 2, 2, "k") }
const rivets = (c, x0, x1, y) => { for (let x = x0; x <= x1; x += 5) c.px(x, y, "j") }

// ---------- 1 : bois et fer ----------
sprite("p1", { w: W, h: H, outline: "k" }, c => {
  c.rect(0, 10, 32, 34, "b"); planks(c, 1, 11, 30, 33)
  for (const y of [16, 36]) { c.rect(0, y, 32, 3, "I"); c.hline(0, y, 32, "J"); rivets(c, 2, 30, y + 1) }
  padlock(c, 16, 25)
})
sprite("p1b", { w: W, h: H, outline: "k" }, c => {
  c.rect(0, 6, 32, 38, "i"); c.poly([0, 6, 16, 0, 31, 6], "I")                                   // fer noirci, fronton pointu
  for (let x = 1; x < 31; x += 5) { c.vline(x, 7, 37, "I"); c.px(x, 9, "j"); c.px(x, 41, "j") }
  c.vline(16, 6, 38, "k")                                                                         // deux battants
  c.line(1, 14, 30, 40, "J"); c.line(30, 14, 1, 40, "J")                                         // chaînes croisées
  for (let t = 0; t <= 1; t += 0.12) { c.px(Math.round(1 + 29 * t), Math.round(14 + 26 * t), "j"); c.px(Math.round(30 - 29 * t), Math.round(14 + 26 * t), "j") }
  c.circ(16, 27, 8, "Y"); c.circ(16, 27, 7, "y"); c.ring(16, 27, 5, "o"); c.circ(16, 25, 2, "k"); c.rect(15, 26, 3, 5, "k") // grande serrure ronde
  c.circ(16, 3, 2, "e"); c.px(15, 2, "O")                                                          // gemme rouge
})
// ---------- 2 : arche de pierre ----------
// arche : (fill) colore chaque pixel de l'ouverture, frame = pierre de l'arche
const arch = (c, fill, stone, light, dark) => {
  c.rect(0, 8, 32, 36, stone); c.circ(16, 16, 15, stone)
  for (let y = 0; y < 44; y++) for (let x = 3; x < 29; x++) { const inside = y >= 16 ? true : Math.hypot(x - 15.5, y - 16) <= 12.5; if (inside) c.px(x, y, fill(x, y)) }
  for (let y = 0; y <= 16; y++) for (let x = 0; x < 32; x++) { const d = Math.hypot(x - 15.5, y - 16); if (d > 12.5 && d <= 14) c.px(x, y, x < 16 ? light : dark) }
  c.vline(2, 16, 28, light); c.vline(29, 16, 28, dark)
}
sprite("p2", { w: W, h: H, outline: "k" }, c => {
  arch(c, (x, y) => (x - 3) % 6 === 0 ? "N" : (x - 3) % 6 === 5 ? "b" : "n", "S", "t", "s")
  for (const y of [24, 34, 42]) { c.hline(0, y, 2, "s"); c.hline(30, y, 2, "k") }
  c.hline(3, 30, 26, "I"); rivets(c, 5, 27, 30)
  padlock(c, 16, 33)
})
sprite("p2b", { w: W, h: H, outline: "k" }, c => {
  arch(c, (x, y) => (x - 3) % 5 === 0 ? "R" : "v", "s", "T", "t")
  // cornes et tête sculptées au sommet de l'arche
  c.poly([6, 6, 2, 0, 9, 4], "T"); c.poly([26, 6, 30, 0, 23, 4], "T"); c.circ(16, 5, 4, "t"); c.px(14, 5, "e"); c.px(18, 5, "e")
  // serrure en étoile qui luit
  const cx = 16, cy = 30; c.poly([cx, cy - 9, cx + 3, cy - 3, cx + 9, cy, cx + 3, cy + 3, cx, cy + 9, cx - 3, cy + 3, cx - 9, cy, cx - 3, cy - 3], "y")
  c.poly([cx, cy - 6, cx + 2, cy - 2, cx + 6, cy, cx + 2, cy + 2, cx, cy + 6, cx - 2, cy + 2, cx - 6, cy, cx - 2, cy - 2], "o"); c.circ(cx, cy - 1, 1, "k"); c.vline(cx, cy, 3, "k")
  for (const [x, y] of [[8, 22], [24, 38], [9, 40], [23, 20]]) c.px(x, y, "z")
}, glow("z", { r: 2, strength: 0.4, bands: 1 }))
// ---------- 3 : clous et laque ----------
sprite("p3", { w: W, h: H, outline: "k" }, c => {
  c.rect(0, 10, 32, 34, "B"); c.box(0, 10, 32, 34, "b"); c.box(2, 12, 28, 30, "N")
  for (let y = 15; y < 42; y += 6) for (let x = 5; x < 29; x += 6) { c.px(x, y, "J"); c.px(x + 1, y + 1, "I") }
  c.rect(11, 22, 10, 12, "I"); c.box(11, 22, 10, 12, "J"); c.circ(16, 26, 2, "k"); c.rect(15, 27, 3, 4, "k") // plaque de serrure
  c.hline(0, 10, 32, "N")
})
sprite("p3b", { w: W, h: H, outline: "k" }, c => {
  c.rect(0, 8, 32, 36, "R"); c.box(0, 8, 32, 36, "y"); c.box(2, 10, 28, 32, "Y"); c.vline(16, 9, 34, "Y")
  for (let y = 12; y < 42; y += 4) { c.px(4, y, "r"); c.px(27, y, "r") }
  // couronne au-dessus
  c.poly([6, 8, 6, 2, 10, 5, 16, 0, 22, 5, 26, 2, 26, 8], "y"); c.hline(6, 7, 21, "Y"); for (const x of [6, 16, 26]) c.px(x, x === 16 ? 0 : 2, "O"); c.px(16, 4, "e")
  // grande serrure dorée, quatre gros boulons, emblème de clé
  c.rect(8, 20, 17, 17, "y"); c.box(8, 20, 17, 17, "Y"); c.hline(9, 21, 15, "o")
  for (const [x, y] of [[10, 22], [22, 22], [10, 34], [22, 34]]) { c.px(x, y, "O"); c.px(x + 1, y + 1, "Y") }
  c.circ(16, 26, 2, "k"); c.rect(15, 27, 3, 6, "k")
  c.ring(16, 15, 2, "o"); c.vline(16, 17, 2, "o")
})

scene("portes", { w: 3 * 80 + 8, h: 64, bg: "f" },
  layer("dalles", c => { for (let x = 0; x < 248; x += 16) for (let y = 0; y < 64; y += 16) c.box(x, y, 16, 16, "F") }),
  layer("p", stamp("p1", 8, 6), stamp("p1b", 44, 6), stamp("p2", 88, 6), stamp("p2b", 124, 6), stamp("p3", 168, 6), stamp("p3b", 204, 6)),
  layer("n", text(42, 56, "1", "T"), text(122, 56, "2", "T"), text(202, 56, "3", "T")))
