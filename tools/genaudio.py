#!/usr/bin/env python3
"""Pré-enregistre les phrases de Coach Yoga Live avec Piper (voix neuronales libres).

1. Extraire la liste des phrases depuis l'appli : window.__voiceCorpus() (dans un navigateur) -> corpus.json
2. python3 tools/genaudio.py corpus.json [--voices pierre,siwis] [--piper-dir DOSSIER]
   Les voix Piper (fr_FR-upmc-medium, fr_FR-siwis-medium) sont téléchargées au besoin dans --piper-dir.
Sortie : audio/<voix>/<empreinte FNV-1a>.m4a et audio/<voix>/index.json. Les fichiers qui ne servent plus sont supprimés.
Voix : Pierre (UPMC, CC-BY-SA 4.0), Siwis (SIWIS, CC-BY 4.0). Voir audio/README.md.
"""
import json, os, sys, wave, subprocess, pathlib, argparse, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
VOICES = {"pierre": ("fr_FR-upmc-medium", 1), "siwis": ("fr_FR-siwis-medium", None)}

def fnv(s):
    h = 0x811c9dc5
    for b in s.encode("utf-8"):
        h ^= b; h = (h * 0x01000193) & 0xffffffff
    return f"{h:08x}"

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("corpus"); ap.add_argument("--voices", default="pierre,siwis")
    ap.add_argument("--piper-dir", default=os.environ.get("PIPER_DIR", "/tmp/piper-voices")); a = ap.parse_args()
    corpus = json.load(open(a.corpus))
    from piper import PiperVoice, SynthesisConfig
    os.makedirs(a.piper_dir, exist_ok=True)
    for vname in a.voices.split(","):
        model, spk = VOICES[vname]; mp = os.path.join(a.piper_dir, model + ".onnx")
        if not os.path.exists(mp):
            subprocess.run([sys.executable, "-m", "piper.download_voices", "--download-dir", a.piper_dir, model], check=True)
        voice = PiperVoice.load(mp); cfg = SynthesisConfig(speaker_id=spk, length_scale=1.08, noise_scale=0.6, noise_w_scale=0.8)
        out = ROOT / "audio" / vname; out.mkdir(parents=True, exist_ok=True)
        idx, new = {}, 0
        for item in corpus:
            t = item["t"]; h = fnv(t); assert h == item["h"], (t, h, item["h"])
            f = out / f"{h}.m4a"; idx[h] = 1
            if f.exists():
                continue
            with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
                with wave.open(tmp.name, "wb") as w:
                    voice.synthesize_wav(t, w, syn_config=cfg)
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp.name, "-af", "apad=pad_dur=0.12", "-ac", "1", "-ar", "22050",
                                "-c:a", "aac", "-b:a", "40k", "-movflags", "+faststart", str(f)], check=True)
            new += 1
        stale = [p for p in out.glob("*.m4a") if p.stem not in idx]
        for p in stale: p.unlink()
        (out / "index.json").write_text(json.dumps(idx, separators=(",", ":")))
        size = sum(p.stat().st_size for p in out.glob("*.m4a"))
        print(f"{vname}: {len(idx)} phrases ({new} nouvelles, {len(stale)} supprimées), {size//1024} Ko")

if __name__ == "__main__":
    main()
