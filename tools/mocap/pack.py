import json,sys,numpy as np
SP=sys.argv[1]; out=sys.argv[2]
SPEC={  # fichiers <nom>.fit.json produits par fit.html dans <dossier>/mocap
 # clé: (fichier, mode, envol, source, options) ; options : yaw (degrés ajoutés à body.turn), amp {angle: [échelle, décalage]},
 # recenter (False : ne pas recaler l'orientation moyenne), keep (angles repris de la posture dessinée de poses3d.js, ex. les mains jointes de l'arbre), speed
 "airSquat":("airSquat","rep",False,"CMU 22_14",{}),
 "jacks":("jacks","loop",True,"CMU 13_29",{}),
 "slHop":("slHop","loop",True,"CMU 49_02",{}),
 "pogo":("pogo","loop",True,"CMU 49_02",{"speed":1.4,"lift":0.51}),
 "slBalance":("slBalance","pingpong",False,"CMU 49_18",{}),
 "triangle":("tri90","pingpong",False,"CMU 111_39 (repère tourné de 90°)",{"recenter":False}),
 "tree":("tree","pingpong",False,"CMU 111_39",{"keep":["l_arm.raise","r_arm.raise","l_arm.straddle","r_arm.straddle","l_arm.turn","r_arm.turn","l_elbow.bend","r_elbow.bend"]}),
 # course sur place (14_06) stylisée : genoux montés plus haut, buste redressé, bras plus actifs
 "highKnees":("jog","loop",True,"CMU 14_06",{"amp":{"l_leg.raise":[1.55,0],"r_leg.raise":[1.55,0],"torso.bend":[0.3,0],"l_arm.raise":[3,25],"r_arm.raise":[3,25]}}),
 # même course, talons ramenés aux fesses : cuisse verticale, genou plus fléchi
 "buttKicks":("jog","loop",True,"CMU 14_06",{"amp":{"l_leg.raise":[0.15,-5],"r_leg.raise":[0.15,-5],"l_knee.bend":[1.7,-20],"r_knee.bend":[1.7,-20],"torso.bend":[0.4,0],"l_arm.raise":[3,20],"r_arm.raise":[3,20]}}),
}
res={}
for k,(f,mode,lift,src,opt) in SPEC.items():
  d=json.load(open(f"{SP}/mocap/{f}.fit.json")); V=d["vars"]
  P=np.array([x["p"] for x in d["frames"]],float); Y=np.array([x["y"] for x in d["frames"]])
  if mode=="loop": P=P[:-1]; Y=Y[:-1]   # dernière image = première
  n=len(P)
  # lissage temporel (fenêtre 3, circulaire pour les boucles)
  if mode=="loop": P=(np.roll(P,1,0)+2*P+np.roll(P,-1,0))/4
  else: P=np.vstack([P[:1],(P[:-2]+2*P[1:-1]+P[2:])/4,P[-1:]])
  bt=V.index("body.turn"); P[:,bt]+=(-90-P[:,bt].mean() if opt.get("recenter",True) else 0)+opt.get("yaw",0)
  for n,(a,b) in opt.get("amp",{}).items(): P[:,V.index(n)]=P[:,V.index(n)]*a+b
  if mode=="pingpong": P=P[::3]; Y=Y[::3]; fps=d["fps"]/3
  else: fps=d["fps"]
  fps*=opt.get("speed",1); Y=Y*opt.get("lift",1)  # pogo : rebonds plus rapides et plus bas (même gravité apparente)
  hi=V.index("body.bend")
  c={"mode":mode,**({"keep":opt["keep"]} if "keep" in opt else {}),"fps":round(fps,2),"v":V,"f":np.round(P).astype(int).tolist(),"src":src}
  if lift: c["y"]=[round(float(y),3) for y in Y]
  if mode=="rep":
    # image la plus basse (genoux les plus fléchis) = position A
    kn=P[:,V.index("l_knee.bend")]+P[:,V.index("r_knee.bend")]; c["mid"]=int(kn.argmax())
  res[k]=c
js="// Mouvements issus de la base de capture de mouvements de l'université Carnegie Mellon (mocap.cs.cmu.edu),\n// utilisable librement ; conversion BVH de B. Hahne. Angles mannequin.js ajustés image par image (tools/mocap).\n// mode rep : calé sur le rythme de l'exercice (mid = position basse) ; loop : vitesse réelle, en boucle ; pingpong : aller-retour.\nexport const CLIP3D = "+json.dumps(res,separators=(",",":"))+";\n"
js+="CLIP3D.plyoPogo = CLIP3D.plyoRope = CLIP3D.pogo;\n"
open(out,"w").write(js); print({k:(len(v["f"]),v["fps"],v.get("mid")) for k,v in res.items()}, len(js)//1024,"Ko")
