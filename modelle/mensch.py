# Mensch: MakeHuman-Grundnetz (CC0), formen, in Haltung bringen, einkleiden
import json, numpy as np, sys
from mod import *
D=HIER+'/vorlagen/'
V=[];G=[];grp='';FA={}
for z in open(D+'base.obj'):
    if z[0]=='v' and z[1]==' ': V.append([float(x) for x in z.split()[1:4]])
    elif z[:2]=='g ': grp=z.split()[1]
    elif z[:2]=='f ': q=[int(x.split('/')[0])-1 for x in z.split()[1:]]; FA.setdefault(grp,[]).append(q)
V=np.array(V)
def ziel(n,w):
    for z in open(D+n+'.target'):
        if z[0]!='#' and z.strip(): a=z.split(); V[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
ziel('caucasian-male-young',1); ziel('universal-male-young-averagemuscle-averageweight',.7); ziel('universal-male-young-maxmuscle-averageweight',.3); ziel('male-young-averagemuscle-averageweight-idealproportions',.35)
V=V*.1; V=V[:,[2,0,1]]; V[:,2]-=V[[i for q in FA['body'] for i in q],2].min()  # x vorn, y links, z oben, Meter
S=json.load(open(D+'default.mhskel')); W=json.load(open(D+'default_weights.mhw'))['weights']
gel=lambda n:V[S['joints'][n]].mean(0)
KN={k:(b['parent'],gel(b['head']),gel(b['tail'])) for k,b in S['bones'].items()}
reihe=[]; 
def ein(k):
    if k in reihe: return
    if KN[k][0]: ein(KN[k][0])
    reihe.append(k)
for k in KN: ein(k)
GW=np.zeros((len(V),len(reihe)))
for k,l in W.items():
    if k in reihe:
        for i,w in l: GW[i,reihe.index(k)]=w
GW/=np.maximum(GW.sum(1,keepdims=True),1e-9)
KOERPER=np.array([[q[0],q[1],q[2]] for q in FA['body']]+[[q[0],q[2],q[3]] for q in FA['body'] if len(q)==4])
AUGEN=np.array([t for g in ('helper-l-eye','helper-r-eye') for q in FA[g] for t in ([q[0],q[1],q[2]],)+(([q[0],q[2],q[3]],) if len(q)==4 else ())])
def quat(M):
    from scipy.spatial.transform import Rotation as R; return R.from_matrix(M).as_quat()
def haltung(dreh):
    """dreh: Knochen -> 3x3 (Welt), wirkt um den Kopf des Knochens und vererbt sich"""
    M={}
    for k in reihe:
        p,h,t=KN[k]; P=M[p] if p else np.eye(4); R=np.eye(4); 
        if k in dreh: R[:3,:3]=dreh[k]
        A=np.eye(4); A[:3,3]=h; B=np.eye(4); B[:3,3]=-h; M[k]=P@A@R@B
    return M
def haut(M,v=None):
    v=V if v is None else v; Mx=np.stack([M[k] for k in reihe]); X=np.einsum('vb,bij->vij',GW,Mx); return np.einsum('vij,vj->vi',X[:,:3,:3],v)+X[:,:3,3]
ort=lambda M,k,e=0:(M[k]@np.r_[KN[k][1+e],1])[:3]
def zeige(a,b): # kuerzeste Drehung a->b
    a,b=nz(np.array(a,float)),nz(np.array(b,float)); c=np.cross(a,b); s=np.linalg.norm(c)
    return np.eye(3) if s<1e-9 else drehM(c/s,np.arctan2(s,a@b))
if __name__=='__main__':
    print('Hoehe',V[np.unique(KOERPER),2].max())
    for k in ('root','upperleg01.L','lowerleg01.L','foot.L','toe1-1.L','upperarm01.L','lowerarm01.L','wrist.L','head','neck01','clavicle.L','shoulder01.L','spine05','spine01'): print(k,np.round(KN[k][1],3),np.round(KN[k][2],3))
    o=Netz(); o.dazu(V,KOERPER,'haut',winkel=180); bild(o,'mensch.png',(3.2,-1.6,1.5),(0,0,.85),W=520,H=700)
