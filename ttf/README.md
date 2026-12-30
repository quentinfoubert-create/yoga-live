# Corps 3D réaliste (pilote)

Sous-ensemble de [TalktoFit 3D Exercises](https://github.com/cihataykas/talktofit-3d-exercises) (licence MIT, © 2026 Mustafa Cihat Aykaş, voir `LICENSE`) : 28 exercices, corps homme et femme.

- `player.js` : le lecteur `web/src/player` du projet, compilé en module ES (three.js fourni par l'application).
- `data/` : catalogue réduit, clips, corps (rigs), peaux et matériel nécessaires.
- Les bancs viennent de [gym3d](https://github.com/devteamdrew/gym3d) (MIT) : `data/equipment/gym3d-LICENSE.txt` doit rester avec les fichiers.

Correspondance avec les exercices de l'application : `TTFMAP` dans `index.html`.
Pour régénérer : `tools/ttf/pack.py` (copie des données) puis `esbuild web/src/player/index.ts --bundle --format=esm --external:three --external:'three/addons/*' --minify`.
