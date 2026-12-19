import json,sys,numpy as np
SP=sys.argv[1]; out=sys.argv[2]
SPEC={  # fichiers <nom>.fit.json produits par fit.html dans <dossier>/mocap
 # clé: (fichier, mode, lift, source)
 "airSquat":("airSquat","rep",False,"CMU 22_14"),
 "jacks":("jacks","loop",True,"CMU 13_29"),
 "slHop":("slHop","loop",True,"CMU 49_02"),
 "pogo":("pogo","loop",True,"CMU 49_02"),
 "slBalance":("slBalance","pingpong",False,"CMU 49_18"),
}
res={}
for k,(f,mode,lift,src) in SPEC.items():
  d=json.load(open(f"{SP}/mocap/{f}.fit.json")); V=d["vars"]
  P=np.array([x["p"] for x in d["frames"]],float); Y=np.array([x["y"] for x in d["frames"]])
  if mode=="loop": P=P[:-1]; Y=Y[:-1]   # dernière image = première
  n=len(P)
  # lissage temporel (fenêtre 3, circulaire pour les boucles)
  if mode=="loop": P=(np.roll(P,1,0)+2*P+np.roll(P,-1,0))/4
  else: P=np.vstack([P[:1],(P[:-2]+2*P[1:-1]+P[2:])/4,P[-1:]])
  bt=V.index("body.turn"); P[:,bt]+=-90-P[:,bt].mean()
  if mode=="pingpong": P=P[::3]; Y=Y[::3]; fps=d["fps"]/3
  else: fps=d["fps"]
  if k=="pogo": fps*=1.4; Y=Y*0.51  # pogo : rebonds plus rapides et plus bas (même gravité apparente)
  hi=V.index("body.bend")
  c={"mode":mode,"fps":round(fps,2),"v":V,"f":np.round(P).astype(int).tolist(),"src":src}
  if lift: c["y"]=[round(float(y),3) for y in Y]
  if mode=="rep":
    # image la plus basse (genoux les plus fléchis) = position A
    kn=P[:,V.index("l_knee.bend")]+P[:,V.index("r_knee.bend")]; c["mid"]=int(kn.argmax())
  res[k]=c
js="// Mouvements issus de la base de capture de mouvements de l'université Carnegie Mellon (mocap.cs.cmu.edu),\n// utilisable librement ; conversion BVH de B. Hahne. Angles mannequin.js ajustés image par image (tools/mocap).\n// mode rep : calé sur le rythme de l'exercice (mid = position basse) ; loop : vitesse réelle, en boucle ; pingpong : aller-retour.\nexport const CLIP3D = "+json.dumps(res,separators=(",",":"))+";\n"
js+="CLIP3D.plyoPogo = CLIP3D.plyoRope = CLIP3D.pogo;\n"
open(out,"w").write(js); print({k:(len(v["f"]),v["fps"],v.get("mid")) for k,v in res.items()}, len(js)//1024,"Ko")
