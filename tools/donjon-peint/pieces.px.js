// Pièces déplaçables de l'Atelier Donjons (bannières, piliers, lanternes, statues…).
// Chaque script de donjon enveloppe ses éléments avec piece(…). Selon PIECES_MODE :
//   (rien)     → tout est peint comme avant ;
//   'fond'     → les pièces ne sont pas peintes mais relevées (ligne « PIECE {…} » sur la console) : le fond nu ;
//   'sprites'  → aucune salle n'est peinte ; l'outil d'extraction ajoute un sprite par pièce.
// o.base(a) : ligne de pied (y) pour trier avec les personnages ; sans base, la pièce est au fond (murs).
// o.tiles(a) : cases de collision qu'elle occupe (elles la suivent quand on la déplace dans l'atelier).
var PIECE_ROOM = null
var PIECE_FNS = {}
function piece(kind, label, fn, o = {}) {
  PIECE_FNS[kind] = { fn, label, o }
  return (c, ...a) => {
    if (globalThis.PIECES_MODE === 'fond') { console.log('PIECE ' + JSON.stringify({ room: PIECE_ROOM, kind, label, a, base: o.base ? o.base(a) : null, tiles: o.tiles ? o.tiles(a) : null })); return }
    fn(c, ...a)
  }
}
// à mettre en tête des calques d'une salle : la salle en cours (pour le relevé)
const pieceRoom = name => layer("_piece_room", () => { PIECE_ROOM = name })
const piecesSkip = () => globalThis.PIECES_MODE === 'sprites'
