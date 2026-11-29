// 5 propositions de braséros (1 px = 1 px de jeu), flamme animée en 6 images
pal({
  k: "#0c0a12",
  // flamme
  R: "#a8281c", r: "#e8561c", o: "#ff9a2a", y: "#ffd860", w: "#fff6d0",
  // fer
  i: "#24222e", I: "#3e3c4c", J: "#6a6878", j: "#9a98aa",
  // bronze
  b: "#5a3418", B: "#8a5a2a", n: "#b8843a", N: "#e8c060",
  // pierre
  s: "#3a3646", S: "#565064", t: "#746e84", T: "#9a94aa",
  // braises
  e: "#6a1a10", E: "#c83a18",
  // sol
  f: "#2a2634", F: "#322e3e",
})
// flamme qui danse : trois couches, la pointe se balance et s'étire
function flame(c, cx, by, w, h) {
  const k = c.phase * Math.PI * 2, sw = Math.round(Math.sin(k) * 1.6), st = Math.round(Math.sin(k * 2 + 1) * 1.5)
  const R2 = Math.round, tear = (ww, hh, col, dx = 0) => { const top = by - hh - st, X = cx + dx; c.poly([X - ww, by, X - ww, R2(by - hh * 0.25), R2(X - ww * 0.8), R2(by - hh * 0.5), R2(X - ww * 0.35 + sw * 0.5), R2(by - hh * 0.8), X + sw, top, R2(X + ww * 0.35 + sw * 0.5), R2(by - hh * 0.8), R2(X + ww * 0.8), R2(by - hh * 0.5), X + ww, R2(by - hh * 0.25), X + ww, by], col) }
  const tg = c.frame % 2 ? 1 : -1; c.poly([cx + tg * (w - 1), R2(by - h * 0.3), cx + tg * (w + 2), R2(by - h * 0.62) - (c.frame % 3), cx + tg * Math.max(1, w - 3), R2(by - h * 0.45)], "r") // langue de flamme
  tear(w, h, "R"); tear(w - 1, h - 2, "r"); tear(Math.max(1, w - 2), h - 5, "o", Math.round(sw / 2)); tear(Math.max(1, w - 3), Math.max(2, h - 8), "y", Math.round(sw / 2))
  c.px(cx + Math.round(sw / 2), by - 2, "w"); c.px(cx + Math.round(sw / 2), by - 3, "w")
  const sp = c.frame % 3; c.px(cx - 2 + c.frame % 5, by - h - 3 - sp * 2, sp ? "o" : "y") // étincelle qui monte
}
const W = 24, H = 34

// 1 — trépied de fer : coupe large sur trois pieds recourbés
anim("b1", { w: W, h: H, frames: 6, fps: 10, outline: "k" }, c => {
  const x = 12, y = 33
  c.line(x - 7, y, x - 3, y - 9, "I"); c.line(x + 7, y, x + 3, y - 9, "I"); c.vline(x, y - 9, 9, "J"); c.px(x - 8, y, "J"); c.px(x + 8, y, "J"); c.px(x, y, "J")
  c.rect(x - 4, y - 11, 9, 2, "I")
  c.poly([x - 9, y - 18, x + 9, y - 18, x + 6, y - 11, x - 6, y - 11], "i"); c.hline(x - 9, y - 18, 19, "j"); c.hline(x - 8, y - 17, 17, "J"); c.hline(x - 5, y - 12, 11, "I")
  c.hline(x - 7, y - 19, 15, "e"); c.px(x - 4, y - 19, "E"); c.px(x + 3, y - 19, "E")
  flame(c, x, y - 19, 6, 13)
})
// 2 — colonne de pierre courte, vasque cannelée cerclée d'or
anim("b2", { w: W, h: H, frames: 6, fps: 10, outline: "k" }, c => {
  const x = 12, y = 33
  c.rect(x - 6, y - 3, 13, 3, "s"); c.hline(x - 6, y - 3, 13, "t")
  c.rect(x - 3, y - 12, 7, 9, "S"); c.vline(x - 3, y - 12, 9, "t"); c.vline(x + 3, y - 12, 9, "s"); c.vline(x, y - 11, 8, "s")
  c.poly([x - 8, y - 19, x + 8, y - 19, x + 5, y - 12, x - 5, y - 12], "S"); for (const dx of [-5, -2, 1, 4]) c.line(x + dx, y - 18, x + Math.round(dx * 0.7), y - 13, "t")
  c.hline(x - 8, y - 19, 17, "N"); c.hline(x - 8, y - 18, 17, "n")
  c.hline(x - 6, y - 20, 13, "e"); c.px(x + 2, y - 20, "E")
  flame(c, x, y - 20, 5, 12)
})
// 3 — coupe de bronze sur socle carré à pattes de lion
anim("b3", { w: W, h: H, frames: 6, fps: 10, outline: "k" }, c => {
  const x = 12, y = 33
  c.rect(x - 7, y - 4, 15, 4, "B"); c.hline(x - 7, y - 4, 15, "n"); for (const dx of [-7, 5]) { c.rect(x + dx, y - 2, 3, 2, "b"); c.px(x + dx, y - 1, "N") }
  c.rect(x - 2, y - 11, 5, 7, "B"); c.vline(x - 2, y - 11, 7, "n"); c.hline(x - 3, y - 8, 7, "N")
  c.ellipse(x, y - 15, 8, 4, "b"); c.poly([x - 8, y - 16, x + 8, y - 16, x + 5, y - 11, x - 5, y - 11], "B"); c.hline(x - 8, y - 17, 17, "N"); c.hline(x - 8, y - 16, 17, "n")
  c.px(x - 5, y - 14, "N"); c.px(x + 4, y - 14, "N")
  c.hline(x - 6, y - 18, 13, "e"); c.px(x - 2, y - 18, "E")
  flame(c, x, y - 18, 6, 13)
})
// 4 — panier de fer sur une tige fine (corbeille à barreaux)
anim("b4", { w: W, h: H, frames: 6, fps: 10, outline: "k" }, c => {
  const x = 12, y = 33
  c.poly([x - 5, y, x + 5, y, x + 2, y - 3, x - 2, y - 3], "I"); c.hline(x - 5, y - 1, 11, "J")
  c.vline(x, y - 13, 10, "I"); c.vline(x - 1, y - 13, 10, "J")
  c.hline(x - 6, y - 14, 13, "I")
  for (const dx of [-7, -4, -1, 2, 5]) c.vline(x + dx + 1, y - 21, 7, "I")
  c.hline(x - 7, y - 21, 15, "j"); c.hline(x - 6, y - 17, 13, "J")
  c.rect(x - 5, y - 20, 11, 5, "e"); for (const [dx, dy] of [[-3, -19], [1, -18], [3, -20]]) c.px(x + dx, y + dy, "E")
  for (const dx of [-7, -4, -1, 2, 5]) c.vline(x + dx + 1, y - 21, 7, "I")
  flame(c, x, y - 21, 6, 12)
})
// 5 — foyer bas en anneau de pierres
anim("b5", { w: W, h: H, frames: 6, fps: 10, outline: "k" }, c => {
  const x = 12, y = 33
  c.ellipse(x, y - 4, 10, 4, "e"); c.ellipse(x, y - 4, 7, 2, "E")
  for (const [dx, dy, w] of [[-10, -4, 5], [-6, -1, 5], [-1, 0, 4], [3, -1, 5], [7, -4, 4], [-8, -7, 4], [5, -7, 4]]) { c.rect(x + dx, y + dy - 3, w, 4, "S"); c.hline(x + dx, y + dy - 3, w, "T"); c.hline(x + dx, y + dy, w, "s") }
  c.line(x - 4, y - 6, x + 3, y - 3, "b"); c.line(x + 4, y - 6, x - 3, y - 3, "B") // bûches croisées
  flame(c, x, y - 5, 7, 16)
})

scene("braseros", { w: 5 * 34 + 6, h: 50, bg: "f" },
  layer("dalles", c => { for (let x = 0; x < 176; x += 16) for (let y = 0; y < 50; y += 16) c.box(x, y, 16, 16, "F") }),
  layer("b", stamp("b1", 6, 6), stamp("b2", 40, 6, { delay: 200 }), stamp("b3", 74, 6, { delay: 400 }), stamp("b4", 108, 6, { delay: 100 }), stamp("b5", 142, 6, { delay: 300 })),
  layer("n", text(18, 43, "1", "T"), text(52, 43, "2", "T"), text(86, 43, "3", "T"), text(120, 43, "4", "T"), text(154, 43, "5", "T")))
