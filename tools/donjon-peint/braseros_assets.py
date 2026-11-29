# Braséros (5 styles, flamme animée en 6 images) : tools/donjon-peint/braseros.px.js → assets/donjons/braseros/b<n>.png (bande ×2)
#   python3 tools/donjon-peint/braseros_assets.py
import os, subprocess, tempfile
from PIL import Image
DIR = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(DIR, '..', '..'))
out = tempfile.mkdtemp()
subprocess.run(['node', os.path.expanduser('~/pxl/bin/pxl.js'), 'build', os.path.join(DIR, 'braseros.px.js'), '--out', out, '--no-preview'], check=True, capture_output=True)
dst = os.path.join(ROOT, 'assets', 'donjons', 'braseros'); os.makedirs(dst, exist_ok=True)
for n in range(1, 6):
    im = Image.open(os.path.join(out, 'anims', f'b{n}.png')); im.resize((im.width * 2, im.height * 2), Image.NEAREST).save(os.path.join(dst, f'b{n}.png'), optimize=True)
    print(f'b{n}', im.size)
