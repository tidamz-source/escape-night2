"""Import d'un personnage PixelLab (zip décompressé) en planches pour le jeu.
Usage : python3 tools/pixellab_import.py rot <dossier rotations> <sortie.png>
        python3 tools/pixellab_import.py anim <dossier animation (contient south/, east/…)> <sortie.png>
rot  : 8 directions en ligne (0 face, 1 face-droite, 2 droite, 3 dos-droite, 4 dos, 5 dos-gauche, 6 gauche, 7 face-gauche), comme pl/<clé>.png
anim : une colonne par direction (même ordre), une ligne par image, comme pl/<clé>_walk.png"""
import os, sys, glob
from PIL import Image
DIRS = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west']
mode, src, out = sys.argv[1:4]
if mode == 'rot':
    ims = [Image.open(os.path.join(src, d + '.png')).convert('RGBA') for d in DIRS]; c = ims[0].width
    sheet = Image.new('RGBA', (c * 8, c))
    for i, im in enumerate(ims): sheet.paste(im, (i * c, 0))
else:
    fr = {d: sorted(glob.glob(os.path.join(src, d, 'frame_*.png'))) for d in DIRS}; n = len(fr['south']); c = Image.open(fr['south'][0]).width
    sheet = Image.new('RGBA', (c * 8, c * n))
    for i, d in enumerate(DIRS):
        for j, f in enumerate(fr[d]): sheet.paste(Image.open(f).convert('RGBA'), (i * c, j * c))
sheet.save(out, optimize=True); print(out, sheet.size, 'case', c)
