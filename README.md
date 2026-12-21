# Coach Yoga Live

Coach de yoga qui tourne dans le navigateur.

**Pour moi** : propose la séance du jour et des 7 jours suivants selon tes séances Coros (jour de course, veille, lendemain, séance intense, garde), ta récupération, tes objectifs (route, trail, triathlon, ski de rando) et ton matériel. Les données Coros s'importent par un lien personnel et restent sur ton téléphone : elles ne sont pas dans ce dépôt.

**Séance guidée** : tu choisis le type de travail, la durée (5 à 60 min) et la douceur des transitions. L'appli construit l'enchaînement et te guide à la voix, avec un bol chantant entre les postures, des transitions décrites pas à pas, la respiration rythmée et un bilan de fin. Avec la caméra (facultative), elle ajoute des corrections d'alignement.

Matériel au choix : haltères, kettlebell, mini-bande élastique, bande longue / sangle, corde à sauter, brique, rouleau, balle vibrante, pistolet de massage, barre de traction. L'appli ajoute les exercices correspondants (squat goblet, rowing, développé, fente arrière, écarté à la bande, pas latéraux, coquillage, corde, poisson soutenu) et propose des variantes des postures (brique sous la fesse en pigeon, bande pour les ischios…).

Transitions guidées sur la respiration selon la position du corps (debout, quatre pattes, assis, sur le dos…), enchaînement côté gauche puis côté droit, et mannequin 3D qui passe d'une posture à la suivante. Exercices « classiques » ou « variés au hasard » (yoga et Pilates : une quarantaine de postures, tirage reproductible partagé dans le lien). Choix en deux temps : la famille (Yoga, Pilates, Gainage, Renforcement, Prépa sport, Mobilité), puis la séance. Torsions : chaise en torsion, fente haute en torsion, triangle en torsion (debout, dans le flow), demi-seigneur des poissons (assis), aiguille (à quatre pattes), torsion allongée. Types de séance : yoga flow (salutations, chaise et fente en torsion), yoga doux (hatha), yin yoga, Pilates fondamentaux, Pilates gainage profond, callisthénie (pompes, squats, tractions, dips, rowing australien, gainage…), activation avant course, renfo coureur et trail, renfo triathlète, gainage express, force coureur (squat lourd, fentes bulgares, mollets genou tendu et fléchi, soulevé de terre roumain, en séries avec récupérations), pliométrie coureur (pogos, corde, fentes sautées, sauts sur une jambe, bonds tenus ; appuis au sol, temps de contact et de vol mesurés par la caméra, réceptions des bonds comptées seulement si elles sont tenues 2 s, genou dans l'axe), kettlebell (halo, soulevé de terre, squat goblet, swing, rowing et développé un bras), gainage doux inspiré de la méthode de Gasquet (respect du périnée et du dos, expiration active), prépa ski de rando, auto-massage et relâchement, mobilité douce (hanches et dos), renforcement et gainage, équilibre et ancrage, récupération course / ski de rando, détente du soir, réveil en douceur.

**Posture libre** : analyse en direct d'une posture (angles, corrections, chrono de tenue).

La détection de pose (MediaPipe) se fait sur l'appareil : aucune image n'est envoyée.

**Illustrations** : chaque posture est représentée par une silhouette générée (SVG), en miroir pour le côté droit, avec le matériel dessiné.

**Corrections en direct** (caméra) : alignement des postures tenues, et pour les exercices dynamiques (squat goblet, fente arrière, soulevé de terre sur une jambe, développé, pont sur une jambe) comptage à voix haute des seules répétitions bien exécutées (amplitude suffisante et pas de défaut de posture pendant le mouvement : buste, gainage) ; les autres sont annoncées « pas comptée » avec la raison. Tempo de chaque répétition (descente, remontée ; un retour trop rapide n'est pas compté), jauge d'amplitude en direct, symétrie gauche-droite au développé épaules, freinage moyen au bilan. Sous la vidéo, un panneau « Qualité » affiche en direct les répétitions validées sur le total (ex. 7 / 9), une pastille par répétition (verte comptée, rouge non comptée), l'amplitude, la descente et la remontée de la dernière répétition, le temps de contact de chaque appui en pliométrie, ou la part du temps en bon alignement pour une posture tenue, plus le total de la séance. En fin de série, la voix annonce « Sur 9 répétitions : 7 bonnes. ». Mode paysage adapté au téléphone posé à 2–3 m.

**Voix** : deux voix naturelles pré-enregistrées avec [Piper](https://github.com/OHF-Voice/piper1-gpl), Pierre (UPMC, CC-BY-SA 4.0) et Siwis (SIWIS, CC-BY 4.0), au choix dans « Séance » (voir `audio/README.md`, outil `tools/genaudio.py`). Les voix de l'appareil restent disponibles et servent de repli pour toute phrase non enregistrée.

**Vidéos IA** (`videos/`) : banque constituée progressivement et gratuitement (FLUX.1-schnell puis LTX-Video sur Hugging Face, quota gratuit). Chaque clip est relu image par image et n'est publié que si l'exécution est correcte ; sinon l'appli garde la silhouette animée. Personnes fictives. File d'attente : `videos/jobs.json`, outil : `tools/genvideo.py`.

**Mannequin 3D** : 111 postures sont représentées par un mannequin articulé en 3D (animé au rythme de la voix, orientable du doigt), grâce à [mannequin.js](https://github.com/boytchev/mannequin.js) de Pavel Boytchev (GPL-3.0, copie modifiée dans `vendor/mannequin`, voir `vendor/mannequin/NOTICE.md`). Angles des postures : `poses3d.js`, rendu : `mq3d.js`. Les exercices dont le matériel est essentiel gardent leur illustration dessinée. Deux styles au choix (réglage « Mannequin 3D ») : « dessin animé » par défaut (aplats, contours noirs, bandeau, matériel coloré, caméra qui tourne lentement) ou « classique ». Confettis en fin de séance. Neuf exercices (squat, jumping jacks, pogos, sauts sur une jambe, équilibre sur une jambe, triangle et arbre en yoga, montées de genoux et talons-fesses) bougent d'après de vrais mouvements humains enregistrés : base de capture de mouvements de l'université Carnegie Mellon (http://mocap.cs.cmu.edu, utilisation libre), transposée sur le mannequin dans `clips3d.js` (outils et sources : `tools/mocap`). Le squat suit le rythme de la voix ; les sauts gardent leur cadence réelle, avec la phase d'envol.

## Licence

Coach Yoga Live est distribué sous licence **GPL-3.0** (voir `LICENSE`).

**Grand écran et partage** : bouton « Grand écran » (touche F) pour un ordinateur ou une télévision, raccourcis clavier en séance (espace : pause, flèches : étape précédente ou suivante, Échap : quitter). Bouton « Partager » : lien de l'appli ou d'une séance précise (`?s=type&m=minutes&tr=transitions&eq=matériel`), avec QR code ; aucune donnée personnelle n'est incluse. L'appli est installable sur l'écran d'accueil (`manifest.webmanifest`).

**Niveaux** : débutant, intermédiaire ou avancé. Le niveau change les postures proposées (ex. planche basse et chien tête en haut à partir d'intermédiaire, teaser en avancé), ajoute des consignes adaptées (version facilitée ou progression) et règle le temps de récupération entre les postures.

## Application smartphone

- **Android** : une application (APK) est compilée automatiquement par GitHub Actions (`.github/workflows/android.yml`, enveloppe [Capacitor](https://capacitorjs.com/) dans `app/`) à chaque mise à jour du site, et publiée dans les Releases. Lien de téléchargement stable : https://github.com/quentinfoubert-create/yoga-live/releases/latest/download/coach-yoga-live.apk. Le site, les voix et les vidéos publiées sont inclus ; la caméra (MediaPipe) et le mannequin 3D se chargent depuis Internet. Signature : secrets `ANDROID_KEYSTORE_B64` et `ANDROID_KEYSTORE_PASSWORD` (sans eux, clé temporaire à chaque compilation).
- **iPhone** : Safari → Partager → « Sur l'écran d'accueil » (application web en plein écran). Une application dans l'App Store demanderait un compte Apple Developer payant.
- Bouton « Installer » sur le site : instructions selon le téléphone et QR code de téléchargement.

## Voix personnelle (privée)

Réglage « Importer ma voix… » : l'appli accepte un fichier `.voix` (fabriqué avec `tools/packvoice.py` à partir de phrases enregistrées ou clonées) et le garde **uniquement sur l'appareil** (IndexedDB), sans jamais l'envoyer ni le publier. La voix apparaît alors dans la liste « Voix » (« Ma voix · … (privée) ») et peut être supprimée à tout moment. Les fichiers `.voix` sont exclus du dépôt (`.gitignore`).
