import json,sys
from PIL import Image,ImageDraw
f=sys.argv[1]; step=int(sys.argv[2]) if len(sys.argv)>2 else 30; out=sys.argv[3]
d=json.load(open(f+'.json'));N=d['names'];I={n:i for i,n in enumerate(N)}
B=[('Hips','LeftUpLeg'),('LeftUpLeg','LeftLeg'),('LeftLeg','LeftFoot'),('LeftFoot','LeftToeBase'),('Hips','RightUpLeg'),('RightUpLeg','RightLeg'),('RightLeg','RightFoot'),('RightFoot','RightToeBase'),('Hips','Spine1'),('Spine1','Neck1'),('Neck1','Head'),('Spine1','LeftArm'),('LeftArm','LeftForeArm'),('LeftForeArm','LeftHand'),('Spine1','RightArm'),('RightArm','RightForeArm'),('RightForeArm','RightHand')]
fr=d['frames'][::step]; S=110; cols=10; rows=(len(fr)+cols-1)//cols
im=Image.new('RGB',(cols*S,rows*S*2),'white'); g=ImageDraw.Draw(im)
for k,F in enumerate(fr):
  ox,oy=(k%cols)*S,(k//cols)*S*2
  hx,hz=F[0][0],F[0][2]
  for v,(ax,lab) in enumerate([(0,'xy'),(2,'zy')]):
    for a,b in B:
      pa,pb=F[I[a]],F[I[b]]; c='red' if 'Left' in a+b else ('blue' if 'Right' in a+b else 'black')
      tr=lambda p:(ox+S/2+(p[ax]-(hx if ax==0 else hz))*2.3, oy+v*S+S-6-p[1]*2.3)
      g.line([tr(pa),tr(pb)],fill=c,width=2)
    g.text((ox+2,oy+v*S+2),f"{k*step}" if v==0 else lab,fill='gray')
im.save(out);print(out,len(fr))
