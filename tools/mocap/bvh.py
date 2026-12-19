import sys, json, numpy as np
def rot(axis, d):
    a=np.radians(d); c,s=np.cos(a),np.sin(a)
    if axis=='X': return np.array([[1,0,0],[0,c,-s],[0,s,c]])
    if axis=='Y': return np.array([[c,0,s],[0,1,0],[-s,0,c]])
    return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def parse(path):
    L=open(path).read().split('\n'); joints=[]; stack=[]; i=0
    while not L[i].strip().startswith('MOTION'):
        t=L[i].split()
        if t and t[0] in('ROOT','JOINT'): joints.append({'name':t[1],'parent':stack[-1] if stack else -1}); cur=len(joints)-1
        elif t and t[0]=='End': joints.append({'name':joints[stack[-1]]['name']+'_end','parent':stack[-1],'ch':[]}); cur=len(joints)-1
        elif t and t[0]=='{': stack.append(cur)
        elif t and t[0]=='}': stack.pop()
        elif t and t[0]=='OFFSET': joints[cur]['off']=np.array(list(map(float,t[1:4])))
        elif t and t[0]=='CHANNELS': joints[cur]['ch']=t[2:]
        i+=1
    nf=int(L[i+1].split()[1]); ft=float(L[i+2].split()[2])
    data=np.array([list(map(float,l.split())) for l in L[i+3:i+3+nf] if l.strip()])
    return joints,data,ft
def fk(joints,row):
    pos={};R={};k=0
    for j,J in enumerate(joints):
        loc=J['off'].copy(); M=np.eye(3)
        for c in J['ch']:
            v=row[k];k+=1
            if c.endswith('position'): loc['XYZ'.index(c[0])]=v if J['parent']<0 else loc['XYZ'.index(c[0])]
            else: M=M@rot(c[0],v)
        if J['parent']<0: R[j]=M; pos[j]=loc
        else: p=J['parent']; R[j]=R[p]@M; pos[j]=pos[p]+R[p]@J['off']
    return pos
if __name__=='__main__':
    path,out=sys.argv[1],sys.argv[2]; step=int(sys.argv[3]) if len(sys.argv)>3 else 4
    joints,data,ft=parse(path); names=[J['name'] for J in joints]
    keep=['Hips','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase','Spine1','Neck1','Head','LeftArm','LeftForeArm','LeftHand','RightArm','RightForeArm','RightHand']
    idx=[names.index(n) for n in keep]; fr=[]
    for r in data[::step]:
        p=fk(joints,r); fr.append([[round(float(x),3) for x in p[i]] for i in idx])
    json.dump({'fps':1/(ft*step),'names':keep,'frames':fr},open(out,'w'))
    print(path,len(fr),'frames at',round(1/(ft*step),1),'fps')
