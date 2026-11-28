#!/usr/bin/env python3
"""Banque progressive de vidéos IA gratuites pour Coach Yoga Live.

Chaîne : photo de départ FLUX.1-schnell -> animation LTX-Video (démonstrations Hugging Face, quota gratuit ZeroGPU).
Aucun clip n'est publié sans validation : `candidates` produit des essais + planches d'images à relire,
`accept` encode et publie un clip validé, `reject` note un échec.

Usage :
  python3 tools/genvideo.py next                      # prochain exercice à traiter
  python3 tools/genvideo.py candidates <k> [n]        # n essais (défaut 2) dans $GEN_WORK/<k>/
  python3 tools/genvideo.py accept <k> <clip.mp4> [--no-boomerang]
  python3 tools/genvideo.py reject <k> "<raison>"
Code de sortie 3 : quota gratuit épuisé (réessayer plus tard).
"""
import json, os, sys, shutil, subprocess, pathlib, time

ROOT = pathlib.Path(__file__).resolve().parent.parent
VID = ROOT / "videos"
JOBS = VID / "jobs.json"
MANIFEST = VID / "manifest.json"
WORK = pathlib.Path(os.environ.get("GEN_WORK", "/tmp/genvideo"))
CHAR = ("Photorealistic studio photo of a fit woman in her thirties, brown hair in a bun, dark teal fitted t-shirt, "
        "black leggings, barefoot on a grey yoga mat, plain light grey seamless background, soft even light, "
        "the whole body visible from head to feet with generous space above the head, camera far enough, sharp focus, no text.")
NEG = ("worst quality, blurry, jittery, distorted body, deformed hands, extra limbs, missing limbs, cropped head, "
       "head out of frame, camera motion, zoom, text, watermark")

def load(p, default):
    try:
        return json.loads(p.read_text())
    except Exception:
        return default

def save(p, d):
    p.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n")

def job(k):
    for j in load(JOBS, {})["queue"]:
        if j["k"] == k:
            return j
    sys.exit(f"exercice inconnu : {k}")

def quota_exit(e):
    msg = str(e)
    if "quota" in msg.lower() or "ZeroGPU" in msg or "GPU duration" in msg:
        print("QUOTA:", msg[:300]); sys.exit(3)
    raise e

def cmd_next():
    d = load(JOBS, {}); st = d.get("status", {}); man = load(MANIFEST, {})
    for j in d["queue"]:
        s = st.get(j["k"], {})
        if j["k"] in man or s.get("tries", 0) >= 6:
            continue
        print(j["k"]); return
    print("")

def cmd_candidates(k, n=2):
    from gradio_client import Client, handle_file
    j = job(k); out = WORK / k; out.mkdir(parents=True, exist_ok=True)
    flux = Client("black-forest-labs/FLUX.1-schnell", verbose=False)
    ltx = Client("Lightricks/ltx-video-distilled", verbose=False)
    base = int(time.time()) % 100000
    for i in range(int(n)):
        seed = base + i * 97
        prompt = f"{CHAR} {j['view']}: she is {j['image']}."
        try:
            r = flux.predict(prompt=prompt, seed=seed, randomize_seed=False, width=1024, height=768,
                             num_inference_steps=4, api_name="/infer")
        except Exception as e:
            quota_exit(e)
        img = out / f"img_{seed}.png"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", r[0], str(img)], check=True)
        try:
            v = ltx.predict(prompt=f"{j['motion']}. Static camera, {j['view']}, full body always in frame, studio.",
                            negative_prompt=NEG, input_image_filepath=handle_file(str(img)), input_video_filepath=None,
                            height_ui=512, width_ui=704, mode="image-to-video", duration_ui=4, ui_frames_to_use=9,
                            seed_ui=seed, randomize_seed=False, ui_guidance_scale=1, improve_texture_flag=True,
                            api_name="/image_to_video")
        except Exception as e:
            quota_exit(e)
        p = v[0] if isinstance(v[0], str) else (v[0].get("video") or v[0].get("path"))
        p = p if isinstance(p, str) else p["path"]
        clip = out / f"vid_{seed}.mp4"; shutil.copy(p, clip)
        sheet = out / f"sheet_{seed}.png"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(clip), "-vf", "fps=2,scale=352:-1,tile=4x2",
                        "-frames:v", "1", str(sheet)], check=True)
        print("CANDIDAT", clip, "| planche :", sheet, "| photo :", img)

def cmd_accept(k, clip, boomerang=True):
    VID.mkdir(exist_ok=True)
    dst = VID / f"{k}.mp4"; poster = VID / f"{k}.jpg"
    vf = "scale=640:-2,fps=24"
    if boomerang:  # aller-retour pour une boucle sans saut
        fc = f"[0:v]{vf},split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1:a=0[o]"
        args = ["-filter_complex", fc, "-map", "[o]"]
    else:
        args = ["-vf", vf]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", clip, *args, "-an", "-c:v", "libx264", "-preset", "slow",
                    "-crf", "28", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(dst)], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(dst), "-vf", "scale=640:-2", "-frames:v", "1",
                    "-q:v", "5", str(poster)], check=True)
    man = load(MANIFEST, {}); man[k] = {"v": f"videos/{k}.mp4", "poster": f"videos/{k}.jpg",
                                        "src": "IA (FLUX.1-schnell + LTX-Video)", "date": time.strftime("%Y-%m-%d")}
    save(MANIFEST, dict(sorted(man.items())))
    d = load(JOBS, {}); d.setdefault("status", {}).setdefault(k, {})["accepted"] = time.strftime("%Y-%m-%d"); save(JOBS, d)
    print("PUBLIÉ", dst, round(dst.stat().st_size / 1024), "Ko")

def cmd_reject(k, why):
    d = load(JOBS, {}); s = d.setdefault("status", {}).setdefault(k, {})
    s["tries"] = s.get("tries", 0) + 1; s.setdefault("notes", []).append(f"{time.strftime('%Y-%m-%d')} {why}")
    save(JOBS, d); print("REJETÉ", k, "essais :", s["tries"])

if __name__ == "__main__":
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    if a[0] == "next": cmd_next()
    elif a[0] == "candidates": cmd_candidates(a[1], *(a[2:3]))
    elif a[0] == "accept": cmd_accept(a[1], a[2], "--no-boomerang" not in a)
    elif a[0] == "reject": cmd_reject(a[1], " ".join(a[2:]))
    else: sys.exit(__doc__)
