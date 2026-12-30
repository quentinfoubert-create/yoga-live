#!/usr/bin/env bash
# Copie le site (à la racine du dépôt) dans app/www pour l'empaqueter dans l'application.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf www && mkdir -p www
cp ../index.html ../manifest.webmanifest ../mq3d.js ../poses3d.js ../clips3d.js ../LICENSE www/
cp -r ../icons ../vendor ../audio ../ttf www/
mkdir -p www/videos && cp ../videos/manifest.json www/videos/
# vidéos publiées seulement (pas la file d'attente)
python3 - <<'PY'
import json,shutil,os
m=json.load(open('../videos/manifest.json'))
for v in m.values():
    for f in (v.get('v'),v.get('poster')):
        if f and os.path.exists('../'+f): shutil.copy('../'+f,'www/'+f)
PY
echo "www prêt : $(du -sh www | cut -f1)"
