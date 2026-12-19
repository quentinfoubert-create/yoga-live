# Mouvements capturés (base CMU)

Les animations de `clips3d.js` viennent de la base de capture de mouvements de l'université Carnegie Mellon (http://mocap.cs.cmu.edu), utilisable librement, dans la conversion BVH de Bruce Hahne (copie : github.com/una-dinosauria/cmu-mocap).

| Exercice | Prise CMU | Images |
|---|---|---|
| airSquat | 22_14 | 30–102 |
| jacks | 13_29 | 9–43 |
| slHop | 49_02 (miroir) | 411–444 |
| pogo (+ plyoPogo, plyoRope) | 49_02 | 40–64, accéléré ×1,4 |
| slBalance | 49_18 | 120–270 |

Étapes :
1. `python3 bvh.py 22_14.bvh 22_14.json 4` : positions 3D des articulations à 30 images/s.
2. `python3 loop.py 13_29 6 120 14 40` : cherche des points de bouclage sans à-coup.
3. `fit.html?src=22_14&a=30&b=102&rest=12` (servie à côté de `vendor/mannequin` et de three.js) : ajuste les angles du mannequin image par image (descente de coordonnées sur la direction des segments). Résultat dans `window.OUT`.
4. `python3 pack.py <dossier> ../../clips3d.js` : lissage, recentrage, écriture du module.
