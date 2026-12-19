import json,sys,numpy as np
f,lo,hi,pmin,pmax=sys.argv[1],*map(int,sys.argv[2:6])
d=json.load(open(f+'.json'));F=np.array(d['frames']);rel=F-F[:,:1,:];rel[:,0,:]=F[:,0,:];rel[:,0,0]=0;rel[:,0,2]=0
best=[]
for a in range(lo,hi):
  for p in range(pmin,pmax+1):
    b=a+p
    if b>hi:break
    best.append((np.abs(rel[a]-rel[b]).mean()+0.0*p,a,b,p))
best.sort();print(best[:5])
