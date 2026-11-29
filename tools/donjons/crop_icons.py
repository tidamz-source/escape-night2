# recadre les icônes de l'Atelier Donjons et note leur point d'ancrage (le pied de l'entité, en px ×2)
import json, os
from PIL import Image
D = os.path.join(os.path.dirname(__file__), 'icons')
names = json.load(open(os.path.join(D, 'index.json'))); meta = {}
for k in names:
    f = os.path.join(D, k + '.png'); im = Image.open(f).convert('RGBA'); bb = im.getbbox()
    if not bb: continue
    x0, y0, x1, y1 = max(0, bb[0] - 2), max(0, bb[1] - 2), min(256, bb[2] + 2), min(256, bb[3] + 2)
    im.crop((x0, y0, x1, y1)).save(f)
    meta[k] = {'w': x1 - x0, 'h': y1 - y0, 'ax': 128 - x0, 'ay': 216 - y0}
json.dump(meta, open(os.path.join(D, 'index.json'), 'w'))
print(len(meta))
