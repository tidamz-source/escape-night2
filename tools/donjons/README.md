# Atelier Donjons

Page : `tools/donjons/index.html` (en ligne : /tools/donjons/).

- `base/<id>.json` : l'état d'origine de chaque donjon tel que le code le construit (plan, passages, tuiles, fonds, entités avec leur clé `salle:Classe:x:y`).
- `icons/` : une icône par classe d'entité (dessinée par le jeu), avec son point d'ancrage dans `icons/index.json`.
- L'export produit `assets/donjons/<id>/donjon.json` (+ fonds de salles `don_<id>_<salle>.png`) ; `src/dungeon.js` l'applique à la construction du donjon (plan, passages, tuiles, fonds, entités déplacées / retirées / ajoutées).

Après un changement d'un donjon dans le code, relancer le relevé :

```
python3 -m http.server 8765        # à la racine du dépôt
node tools/donjons/extract.js
python3 tools/donjons/crop_icons.py
```

## Décor du donjon (bannières, piliers, lanternes, statues…)

Les éléments peints dans les fonds pxl (`tools/donjon-peint/*.px.js`, enveloppés par `piece()` de `pieces.px.js`) sont sortis des fonds et deviennent des entités `DonjonPiece` : on peut les déplacer, les retirer ou en ajouter (catégorie « Décor des donjons », commune aux 6 donjons). Les pièces à cases (piliers, rochers, statues) emportent leurs cases de collision `k`.

Après un changement d'un fond pxl :

```
node tools/donjon-peint/pieces_build.js          # fonds nus + sprites des pièces (out_pieces/)
python3 tools/donjon-peint/pieces_assets.py      # assets/maps/<fond>.png nus, assets/donjons/pieces/<script>.json + PNG (×2, halo lumineux à part)
node tools/donjons/extract.js                    # puis relevé (serveur lancé)
```

Socles à marches (pour les coffres) : `tools/donjon-peint/socles.px.js` → `node tools/donjon-peint/pieces_build.js socles && python3 tools/donjon-peint/pieces_assets.py socles`.
