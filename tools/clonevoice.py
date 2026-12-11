#!/usr/bin/env python3
"""Génère toutes les phrases de l'appli avec une voix clonée (Chatterbox multilingue, licence MIT), pour une voix PRIVÉE.

    python3 tools/clonevoice.py reference.wav corpus.json DOSSIER_SORTIE [--minutes 110]

- reference.wav : 10 à 20 s de la voix à imiter, propre (sans musique ni écho).
- corpus.json   : liste des phrases, extraite de l'appli avec window.__voiceCorpus().
- La sortie (DOSSIER/<empreinte>.m4a) ne doit JAMAIS être ajoutée au dépôt public : on l'empaquette ensuite avec
  tools/packvoice.py en un fichier .voix, importé dans l'appli et gardé uniquement sur le téléphone.
- Reprise automatique : les phrases déjà générées sont sautées ; --minutes limite la durée d'un passage.
- Chatterbox ajoute un filigrane audio inaudible (Perth) qui signale un son généré par IA.
"""
import argparse, json, os, subprocess, sys, tempfile, time


def fnv(s):
    h = 0x811c9dc5
    for b in s.encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xffffffff
    return f"{h:08x}"


# Chatterbox plante sur un texte d'un seul caractère : on lui fait lire le nombre écrit en toutes lettres.
NUM_FR = {"1": "Un !", "2": "Deux.", "3": "Trois.", "4": "Quatre.", "5": "Cinq.", "6": "Six.", "7": "Sept.", "8": "Huit.", "9": "Neuf."}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ref"); ap.add_argument("corpus"); ap.add_argument("out")
    ap.add_argument("--minutes", type=float, default=110); ap.add_argument("--only", default="")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    corpus = json.load(open(a.corpus))
    if a.only:
        corpus = [c for c in corpus if c["t"] in a.only.split("|")]
    todo = [c for c in corpus if not os.path.exists(os.path.join(a.out, c["h"] + ".m4a"))]
    print(f"{len(corpus) - len(todo)} déjà faites, {len(todo)} à générer", flush=True)
    if not todo:
        return
    import torchaudio as ta
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    t_end = time.time() + a.minutes * 60
    done = 0
    failed = []
    for c in todo:
        if time.time() > t_end:
            break
        assert fnv(c["t"]) == c["h"], c
        wav = None
        for attempt in range(3):  # l'échantillonnage est aléatoire : un plantage ponctuel passe souvent au 2e essai
            try:
                wav = m.generate(NUM_FR.get(c["t"], c["t"]), language_id="fr", audio_prompt_path=a.ref, exaggeration=0.45, cfg_weight=0.5)
                break
            except Exception as e:
                print(f"échec essai {attempt + 1} pour {c['t']!r} : {e}", flush=True)
        if wav is None:
            failed.append(c["t"])
            continue
        with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
            ta.save(tmp.name, wav, m.sr)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp.name, "-af", "apad=pad_dur=0.12", "-ac", "1", "-ar", "22050",
                            "-c:a", "aac", "-b:a", "40k", "-movflags", "+faststart", os.path.join(a.out, c["h"] + ".m4a")], check=True)
        done += 1
        if done % 25 == 0:
            print(f"{done} générées", flush=True)
    left = len(todo) - done
    print(f"passage terminé : {done} générées, {left} restantes ({len(failed)} en échec)", flush=True)
    for t in failed:
        print("  échec :", t, flush=True)
    sys.exit(0 if left == 0 else 2)


if __name__ == "__main__":
    main()
