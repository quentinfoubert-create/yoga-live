#!/usr/bin/env python3
"""Copie dans ttf/data le sous-ensemble TalktoFit utilisé par l'application.
Usage : python3 tools/ttf/pack.py <clone de talktofit-3d-exercises>
Les exercices viennent de TTFMAP dans index.html."""
import json, re, shutil, struct, sys, os
src = sys.argv[1]; dst = os.path.join(os.path.dirname(__file__), '..', '..', 'ttf', 'data')
html = open(os.path.join(os.path.dirname(__file__), '..', '..', 'index.html')).read()
m = json.loads(re.search(r'const TTFMAP=(\{.*?\});', html).group(1))
ex = {x['id']: x for x in json.load(open(f'{src}/data/catalog.json'))}
ids = sorted(set(m.values())); need = set()
for d in ('clips', 'rigs', 'equipment', 'skins'): os.makedirs(f'{dst}/{d}', exist_ok=True)
for i in ids:
    for sex in ('male', 'female'):
        f = f'{src}/data/clips/{i}-{sex}.bin'; shutil.copy(f, f'{dst}/clips/')
        b = open(f, 'rb').read(); start = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:start].decode())
        need.add(('rigs', h['rig']))
        for k in ('prop', 'stationary'):
            v = h.get(k)
            if v: need.update(('equipment', x) for x in ([v] if isinstance(v, str) else v))
        need.update(('equipment', p[0]) for p in h.get('pieces', []))
for d, n in need:
    for ext in ('json', 'bin'): shutil.copy(f'{src}/data/{d}/{n}.{ext}', f'{dst}/{d}/')
for s in ('male', 'female'): shutil.copy(f'{src}/data/skins/{s}.jpg', f'{dst}/skins/')
shutil.copy(f'{src}/data/equipment/gym3d-LICENSE.txt', f'{dst}/equipment/')
json.dump([ex[i] for i in ids], open(f'{dst}/catalog.json', 'w'), ensure_ascii=False)
print(len(ids), 'exercices,', len(need), 'fichiers partagés')
