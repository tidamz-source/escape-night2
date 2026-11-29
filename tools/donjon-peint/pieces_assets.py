# Atelier Donjons — installe les pièces déplaçables dans le jeu.
# À lancer après pieces_build.js :
#   python3 tools/donjon-peint/pieces_assets.py
# - assets/donjons/pieces/<script>/<sprite>.png : chaque pièce détourée, ×2
# - assets/donjons/pieces/<script>.json : où se trouve chaque pièce, par fond de salle
# - assets/maps/<fond>.png : le fond « nu » (sans les pièces), ×2
import json, os, re, sys
from PIL import Image

def glow_spec(S):
    # palette et glows des pièces (PIECE_GLOWS) lus dans le script pxl
    src = open(os.path.join(DIR, S + '.px.js')).read()
    pal = src[src.index('pal({'):]; pal = pal[:pal.index('})')]
    pal = {k: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) for k, h in re.findall(r'(\w)\s*:\s*"#([0-9a-fA-F]{6})"', pal)}
    m = re.search(r'PIECE_GLOWS = \(\) => \[(.*)\]', src)
    out = []
    for keys, o in re.findall(r'glow\("(\w+)", \{([^}]*)\}\)', m.group(1) if m else ''):
        g = dict((a, float(b)) for a, b in re.findall(r'(\w+): ([\d.]+)', o))
        out.append(([pal[k] for k in keys if k in pal], g.get('r', 6), g.get('strength', 0.5), int(g.get('bands', 0))))
    return out

def halo(im, specs):
    # le halo d'une pièce lumineuse, en « screen » : identique au glow() de pxl, mais qui suit la pièce
    w, h = im.size; px = im.load(); W = {}
    for cols, r, st, bands in specs:
        R = int(r + 0.999)
        for sy in range(h):
            for sx in range(w):
                p = px[sx, sy]
                if p[3] == 0 or p[:3] not in cols: continue
                for y in range(max(0, sy - R), min(h, sy + R + 1)):
                    for x in range(max(0, sx - R), min(w, sx + R + 1)):
                        d = ((x - sx) ** 2 + (y - sy) ** 2) ** 0.5
                        if d > r: continue
                        f = (1 - d / (r + 1)) ** 2
                        if bands: f = -(-f * bands // 1) / bands
                        c = tuple(f * v * st for v in p[:3]); o = W.get((x, y), (0, 0, 0))
                        W[(x, y)] = tuple(max(a, b) for a, b in zip(o, c))
    if not W: return None
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); q = out.load()
    for (x, y), c in W.items():
        if px[x, y][3]: continue
        q[x, y] = tuple(min(255, round(v)) for v in c) + (255,)
    return out

DIR = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(DIR, '..', '..'))
scripts = sys.argv[1:] or ['grotte', 'bois', 'mines', 'temple', 'tour', 'chateau']
for S in scripts:
    src = os.path.join(DIR, 'out_pieces', S)
    P = json.load(open(os.path.join(src, 'pieces.json')))
    out = os.path.join(ROOT, 'assets', 'donjons', 'pieces', S)
    os.makedirs(out, exist_ok=True)
    for f in os.listdir(out): os.remove(os.path.join(out, f))
    sprites = {}; specs = glow_spec(S)
    for sp in P['sprites']:
        im = Image.open(os.path.join(src, 'spr', 'sprites', sp['id'] + '.png')).convert('RGBA')
        bb = im.getchannel('A').getbbox()
        if not bb: continue
        hl = halo(im, specs)
        if hl: bb = (min(bb[0], hl.getbbox()[0]), min(bb[1], hl.getbbox()[1]), max(bb[2], hl.getbbox()[2]), max(bb[3], hl.getbbox()[3]))
        im = im.crop(bb)
        im.resize((im.width * 2, im.height * 2), Image.NEAREST).save(os.path.join(out, sp['id'] + '.png'), optimize=True)
        sprites[sp['id']] = {'ox': 120 - bb[0], 'oy': 160 - bb[1], 'w': im.width, 'h': im.height}
        if hl:
            hl = hl.crop(bb); hl.resize((hl.width * 2, hl.height * 2), Image.NEAREST).save(os.path.join(out, sp['id'] + '_halo.png'), optimize=True)
            sprites[sp['id']]['halo'] = 1
    scenes, labels = {}, {}
    for p in P['pieces']:
        if p['sprite'] not in sprites: continue
        labels[p['kind']] = p['label']
        q = {'k': p['kind'], 's': p['sprite'], 'x': p['a'][0], 'y': p['a'][1]}
        if p.get('base') is not None: q['b'] = p['base']
        if p.get('tiles'): q['t'] = p['tiles']
        scenes.setdefault(p['room'], []).append(q)
    json.dump({'labels': labels, 'sprites': sprites, 'scenes': scenes}, open(os.path.join(ROOT, 'assets', 'donjons', 'pieces', S + '.json'), 'w'), separators=(',', ':'))
    fond = os.path.join(src, 'fond', 'scenes')
    n = 0
    for f in sorted(os.listdir(fond)):
        dst = os.path.join(ROOT, 'assets', 'maps', f)
        if not os.path.exists(dst): continue
        mode = Image.open(dst).mode
        im = Image.open(os.path.join(fond, f)).convert(mode)
        im.resize((im.width * 2, im.height * 2), Image.NEAREST).save(dst, optimize=True); n += 1
    print(S, len(sprites), 'sprites,', sum(len(v) for v in scenes.values()), 'pièces,', n, 'fonds')
