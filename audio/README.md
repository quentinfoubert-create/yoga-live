# Voix enregistrées

Phrases de l'appli pré-enregistrées avec [Piper](https://github.com/OHF-Voice/piper1-gpl) (synthèse vocale neuronale libre), générées par `tools/genaudio.py`.

- **Pierre** : modèle `fr_FR-upmc-medium` (locuteur « pierre »), entraîné sur le corpus UPMC (https://github.com/marytts/upmc-pierre-data), licence CC-BY-SA 4.0.
- **Siwis** : modèle `fr_FR-siwis-medium`, entraîné sur le corpus SIWIS (https://datashare.is.ed.ac.uk/handle/10283/2353), licence CC-BY 4.0.

Les fichiers sont nommés par l'empreinte FNV-1a de la phrase ; `index.json` liste les phrases disponibles. Une phrase absente est lue par la voix de l'appareil.
