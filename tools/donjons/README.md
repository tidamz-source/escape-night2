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
