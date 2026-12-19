# Mouvements capturés (base CMU)

Les animations de `clips3d.js` viennent de la base de capture de mouvements de l'université Carnegie Mellon (http://mocap.cs.cmu.edu), utilisable librement, dans la conversion BVH de Bruce Hahne (copie : github.com/una-dinosauria/cmu-mocap).

| Exercice | Prise CMU | Images |
|---|---|---|
| airSquat | 22_14 | 30–102 |
| jacks | 13_29 | 9–43 |
| slHop | 49_02 (miroir) | 411–444 |
| pogo (+ plyoPogo, plyoRope) | 49_02 | 40–64, accéléré ×1,4 |
| slBalance | 49_18 | 120–270 |
| triangle | 111_39 (yoga), repère tourné de 90° | 660–765 |
| tree | 111_39 (yoga), mains jointes reprises de `poses3d.js` | 105–210 |
| highKnees | 14_06 (course sur place), genoux montés ×1,55, buste redressé | 201–223 |
| buttKicks | 14_06 (course sur place), cuisse verticale, genou fléchi ×1,7 | 201–223 |

Essayés puis écartés : chien tête en bas et planche (113_28, 111_41 : bras pliés, tête trop basse, moins justes que les postures dessinées), rotations du buste et flexion avant (13_29, 14_06 : trop brefs ou approximatifs).

Étapes :
1. `python3 bvh.py 22_14.bvh 22_14.json 4` : positions 3D des articulations à 30 images/s.
2. `python3 sheet.py 113_28 30 planche.png` : planche de bonshommes fil de fer pour repérer les postures ; `view.html?fit=x.fit.json&views=side,front` : idem avec le mannequin.
3. `python3 loop.py 13_29 6 120 14 40` : cherche des points de bouclage sans à-coup.
4. `fit.html?src=22_14&a=30&b=102&rest=12` (options : `step`, `mirror=1`, `yaw=90` ; servie à côté de `vendor/mannequin` et de three.js) : ajuste les angles du mannequin image par image (descente de coordonnées sur la direction des segments). Résultat dans `window.OUT`.
5. `python3 pack.py <dossier> ../../clips3d.js` : lissage, recentrage, écriture du module.
