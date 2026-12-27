from auto import *
import time
I=np.eye(3); s_=np.array([1,-1,1]); t0=time.time(); MN=list(MAT); AUS=[]
def heraus(name,T,lage,boden,weit,einzeln=(),extra=None):
    """lage: Teil -> [(R,t)...]; einzeln: Teile mit eigener Abschattung (drehen sich)"""
    fest=zusammen([(T[k],R,t) for k in T for R,t in lage[k]]); d=dict(name=name,teile=[],extra=extra or {}); 
    for k,o in T.items():
        o.fertig(); 
        if k in einzeln: a=ao(o,boden=None,weit=min(weit,.35)); a=a*(.82 if k.startswith('rad') and name in('Auto','Traktor') else 1)
        else: R,t=lage[k][0]; g=Netz(); g.netz(o,R,t); a=ao(g,fest,weit=weit,boden=boden)
        d['teile'].append(k); AUS.append((name,k,o,np.clip(a,0,1)))
    INFO[name]=d
INFO={}
T,inf=alles(); g=lambda i:np.round(np.concatenate(i),5).tolist()
heraus('Velo',T,dict(rumpf=[(I,(0,0,0))],gabel=[(I,(0,0,0))],radV=[(I,VA)],radH=[(I,HA)],kurbel=[(I,BB)],pedal=[(I,BB+[KURB,PY,0]),(I,BB+[-KURB,-PY,0])],mensch=[(I,(0,0,0))],kopf=[(I,(0,0,0))]),0,.5,('radV','radH','kurbel','pedal'),dict(radV=VA.tolist(),radH=HA.tolist(),bb=BB.tolist(),kurbel=KURB,py=PY,fd=FD.tolist(),achse=ACHSE.tolist(),kopfP=((KU+KO)/2).tolist(),beinL=g(inf['bein.L']),beinR=g(inf['bein.R']),rv=.345,rh=.345))
T,inf=alles_t(); heraus('Töff',T,dict(rumpf=[(I,(0,0,0))],gabel=[(I,(0,0,0))],radV=[(I,TVA)],radH=[(I,THA)],mensch=[(I,(0,0,0))],kopf=[(I,(0,0,0))]),0,.7,('radV','radH'),dict(radV=TVA.tolist(),radH=THA.tolist(),achse=TAX.tolist(),kopfP=TK.tolist(),rv=.302,rh=.318))
T=alles_a(); u=np.array([0,0,RW]); L_=dict(rumpf=[(I,(0,0,0))],lenk=[(I,(0,0,0))],mensch=[(I,(0,0,0))],kopf=[(I,(0,0,0))]); AP={'VL':AVA+u,'VR':AVA*s_+u,'HL':AHA+u,'HR':AHA*s_+u}
for k,p in AP.items(): L_['rad'+k]=[(I,p)]; L_['zange'+k]=[(I,p)]
lm=(T['lenk'].v.min(0)+T['lenk'].v.max(0))/2; heraus('Auto',T,L_,0,1.1,('radVL','radVR','radHL','radHR'),dict(rad={k:p.tolist() for k,p in AP.items()},rv=RW,rh=RW,lenkP=lm.tolist(),lenkA=nz(np.array([-.93,0,.37])).tolist()))
T=alles_x(); u1=np.array([0,XSV,0]); u2=np.array([0,XSH,0]); AP={'VL':XVA+u1,'VR':XVA-u1,'HL':XHA+u2,'HR':XHA-u2}; L_=dict(rumpf=[(I,(0,0,0))],lenk=[(LRT,(-.075,0,1.712))],mensch=[(I,(0,0,0))],kopf=[(I,(0,0,0))]); 
for k,p in AP.items(): L_['rad'+k]=[(I,p)]
heraus('Traktor',T,L_,0,1.4,('radVL','radVR','radHL','radHR'),dict(rad={k:p.tolist() for k,p in AP.items()},rv=.60,rh=.86,lenkP=[-.075,0,1.712],lenkW=-.62))
o,K=drohne(); T=dict(rumpf=o); 
for i in range(4): T['rotor%d'%i]=K['rotor%d'%i]
heraus('Drohne',T,dict(rumpf=[(I,(0,0,0))],**{'rotor%d'%i:[(I,K['p%d'%i])] for i in range(4)}),None,.3,tuple('rotor%d'%i for i in range(4)),dict(rotor=[K['p%d'%i].tolist() for i in range(4)]))
# Roh ablegen
kopf_=[]; roh=[]; off=0
for name,k,o,a in AUS:
    v=o.v.astype('<f4'); n=o.n.astype('<f4'); c=(o.c*1.).astype('<f4'); q=np.c_[v,n,c,o.g,a].astype('<f4'); f=o.f.astype('<u4'); m=o.m.astype('<u4'); b=[q.tobytes(),f.tobytes(),m.tobytes()]; kopf_.append(dict(fz=name,teil=k,nv=len(v),nf=len(f),off=off)); roh+=b; off+=sum(map(len,b))
open('roh.bin','wb').write(b''.join(roh)); json.dump(dict(teile=kopf_,mat=MAT,info=INFO),open('roh.json','w')); print('fertig',round(time.time()-t0,1),'s',{n:sum(len(o.f) for m,k,o,a in AUS if m==n) for n in INFO},off/1e6,'MB')
