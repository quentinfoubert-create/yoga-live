#!/usr/bin/env python3
"""Empaquette une voix personnelle en un seul fichier « .voix », à importer dans l'appli depuis le téléphone.

La voix reste PRIVÉE : ce fichier n'est jamais publié dans le dépôt ; l'appli le garde uniquement sur l'appareil
(stockage local du navigateur ou de l'application Android).

    python3 tools/packvoice.py DOSSIER "Nom affiché" sortie.voix

DOSSIER contient <empreinte>.m4a pour chaque phrase (même nommage que audio/<voix>/, voir genaudio.py).

Format : "CYLV1\\n" + longueur de l'en-tête (4 octets, petit-boutiste) + en-tête JSON
{"name":..., "items":{empreinte:[début, longueur]}} + données audio concaténées.
"""
import json, pathlib, struct, sys


def main():
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    src, name, out = pathlib.Path(sys.argv[1]), sys.argv[2], pathlib.Path(sys.argv[3])
    files = sorted(src.glob("*.m4a"))
    if not files:
        sys.exit(f"Aucun fichier .m4a dans {src}")
    items, blobs, pos = {}, [], 0
    for f in files:
        b = f.read_bytes()
        items[f.stem] = [pos, len(b)]
        blobs.append(b)
        pos += len(b)
    head = json.dumps({"name": name, "items": items}, separators=(",", ":")).encode()
    with open(out, "wb") as w:
        w.write(b"CYLV1\n")
        w.write(struct.pack("<I", len(head)))
        w.write(head)
        for b in blobs:
            w.write(b)
    print(f"{out} : {len(items)} phrases, {out.stat().st_size // 1024} Ko")


if __name__ == "__main__":
    main()
