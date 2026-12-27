# Modellier-Werkzeug: x vorn, y links, z oben, Meter
import numpy as np, ctypes, mapbox_earcut as earcut, cv2, os
from scipy.interpolate import CubicSpline
HIER=os.path.dirname(os.path.abspath(__file__)); L=ctypes.CDLL(HIER+('/strahl.dll' if os.name=='nt' else '/strahl.so')); L.baum_neu.restype=ctypes.c_void_p
fp=lambda a:a.ctypes.data_as(ctypes.c_void_p)
# Name: r,g,b (linear), metall, rau, art (0 normal,1 Lack,2 Glas,3 Reifen,4 Stoff,5 Licht vorn,6 Ruecklicht,7 Blinker,8 Haut), leucht
MAT={}
def mat(n,rgb,me=0.,ra=.5,art=0,le=0.):
    c=[int(rgb[i:i+2],16)/255 for i in (1,3,5)]; MAT[n]=[((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c]+[me,ra,art,le,0]
mat('gummi','#1b1b1c',0,.82,3); mat('gummiglatt','#1a1a1b',0,.6); mat('kunst','#1d1e20',0,.55); mat('kunstgrau','#3a3c3f',0,.6); mat('matt','#121213',0,.8)
mat('chrom','#d8dadd',1,.12); mat('alu','#b9bcc0',1,.32); mat('alumatt','#8f9296',1,.45); mat('stahl','#77797c',1,.38); mat('dunkelmetall','#3c3e41',1,.42); mat('guss','#7b7f83',.8,.48); mat('gold','#b58a3a',1,.3)
mat('rot','#b3070d',0,.35,1); mat('weisslack','#eceeef',0,.35,1); mat('schwarzlack','#0c0d0f',0,.3,1); mat('blaulack','#0b3f8c',.3,.35,1); mat('gruenlack','#1e5a26',0,.4,1); mat('graulack','#5d6266',.4,.35,1); mat('silberlack','#c6c9cb',.5,.35,1)
mat('carbon','#17181a',.2,.32,1); mat('glas','#c8d6d6',0,.05,2); mat('glasdunkel','#30383c',0,.05,2); mat('visier','#16191d',.1,.08,1); mat('spiegel','#e8ecee',1,.03)
mat('licht','#fffaf0',0,.2,5,1.2); mat('ruecklicht','#c40a0a',0,.25,6,.5); mat('blinker','#f08a10',0,.3,7,.2); mat('reflektor','#e8e8e2',.6,.25); mat('schild','#f1f1ee',0,.5)
mat('haut','#c68e72',0,.62,8); mat('lippe','#b0705f',0,.55,8); mat('haar','#2f2219',0,.7,4); mat('trikot','#e9b812',0,.78,4); mat('trikot2','#1d2d44',0,.78,4); mat('velohose','#14161a',0,.72,4); mat('socke','#eef0f0',0,.85,4); mat('schuh','#e6e8ea',0,.45); mat('sohle','#17181a',0,.7); mat('handschuh','#1b1d20',0,.75,4)
mat('leder','#26282c',0,.5,4); mat('lederrot','#8e1417',0,.5,4); mat('lederweiss','#d9dadb',0,.5,4); mat('leder2','#1b1c1f',0,.55,4); mat('jeans','#26364f',0,.88,4); mat('hemd','#7d8894',0,.88,4); mat('latz','#27492f',0,.88,4); mat('karo','#8c3a30',0,.88,4); mat('sitz','#1c1d20',0,.62,4); mat('sitzrot','#7a1214',0,.5,4); mat('gelb','#e8b20e',0,.45); mat('orange','#ec7a12',0,.3,7,.3); mat('band','#1c1c1e',0,.85,4); mat('flasche','#dfe6ea',0,.4); mat('platine','#0d1216',0,.15,0,.0); mat('anzeige','#1d3c4a',0,.2,0,.5); mat('stoff','#303338',0,.9,4); mat('holz','#7a5a3a',0,.7)
nz=lambda v:np.asarray(v,float)/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def drehM(achse,w):
    a=nz(np.array(achse,float)); K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]); return np.eye(3)+np.sin(w)*K+(1-np.cos(w))*K@K
class Netz:
    def __init__(s): s.v=[]; s.n=[]; s.f=[]; s.m=[]; s.c=[]; s.g=[]; s.k=0
    def dazu(s,v,f,m,n=None,winkel=38,c=None,g=None):
        """Dreiecke anfuegen; ohne Normalen werden sie mit Kantenwinkel geglaettet. c: Eckfarbe, g: Knochengewicht (n,2)"""
        v=np.asarray(v,float).reshape(-1,3); f=np.asarray(f,int).reshape(-1,3)
        a=np.linalg.norm(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),axis=1); f=f[a>1e-12]
        if len(f)==0: return s
        if n is None: v,f,n,idx=glaetten(v,f,winkel); c=None if c is None else np.asarray(c)[idx]; g=None if g is None else np.asarray(g)[idx]
        else: n=nz(np.asarray(n,float).reshape(-1,3))
        s.v.append(v); s.n.append(n); s.f.append(f+s.k); s.m.append(np.full(len(f),list(MAT).index(m)))
        s.c.append(np.ones((len(v),3)) if c is None else c); s.g.append(np.zeros((len(v),2)) if g is None else g); s.k+=len(v); return s
    def fertig(s):
        if isinstance(s.v,list): s.v=np.concatenate(s.v); s.n=np.concatenate(s.n); s.f=np.concatenate(s.f); s.m=np.concatenate(s.m); s.c=np.concatenate(s.c); s.g=np.concatenate(s.g)
        return s
    def netz(s,o,R=np.eye(3),t=(0,0,0),sk=1.,mat=None):
        o=o.fertig(); R=np.asarray(R); sk=np.broadcast_to(np.asarray(sk,float),(3,)); M=R@np.diag(sk); v=o.v@M.T+np.asarray(t); n=nz(o.n@np.linalg.inv(M)); f=o.f if np.linalg.det(M)>0 else o.f[:,::-1]
        s.v.append(v); s.n.append(n); s.f.append(f+s.k); s.m.append(o.m if mat is None else np.full(len(f),list(MAT).index(mat))); s.c.append(o.c); s.g.append(o.g); s.k+=len(v); return s
    def beide(s,o): s.netz(o); return s.netz(o,sk=(1,-1,1))
    # ---- Grundformen ----
    def rohr(s,m,pts,r,n=16,glatt=True,schritt=None,kappe=True,oval=None):
        """Rohr entlang Punkten; r Zahl oder Liste; oval=(a,b) Querschnitt-Faktoren quer/hoch"""
        P=np.asarray(pts,float); r=np.broadcast_to(np.asarray(r,float),(len(P),)).copy()
        if glatt and len(P)>2:
            t=np.r_[0,np.cumsum(np.maximum(np.linalg.norm(np.diff(P,axis=0),axis=1),1e-6)**.5)]; k=schritt or max(8,len(P)*7); q=np.linspace(0,t[-1],k); P2=CubicSpline(t,P,bc_type='natural')(q); r=np.interp(q,t,r); P=P2
        d=np.gradient(P,axis=0) if len(P)>2 else np.repeat((P[1]-P[0])[None],2,0); d=nz(d)
        u=np.zeros_like(P); h=np.array([0,0,1.]) if abs(d[0][2])<.9 else np.array([1.,0,0]); u[0]=nz(np.cross(h,d[0]))
        for i in range(1,len(P)): u[i]=nz(u[i-1]-d[i]*np.dot(u[i-1],d[i]))
        w=np.cross(d,u); a=np.linspace(0,2*np.pi,n,endpoint=False); ca,sa=np.cos(a),np.sin(a); ox,oy=oval or (1,1)
        rr=r[:,None,None]; V=P[:,None]+rr*(u[:,None]*(ca*ox)[None,:,None]+w[:,None]*(sa*oy)[None,:,None]); dr=np.gradient(r)/np.maximum(np.r_[np.linalg.norm(np.diff(P,axis=0),axis=1),1e9][:len(P)],1e-6) if len(P)>2 else np.repeat((r[1]-r[0])/max(np.linalg.norm(P[1]-P[0]),1e-6),2)
        N=nz(u[:,None]*(ca/ox)[None,:,None]+w[:,None]*(sa/oy)[None,:,None]); N=nz(N-d[:,None]*np.clip(dr,-3,3)[:,None,None]); k=len(P); F=gitter(k,n,zu=True); s.dazu(V.reshape(-1,3),F,m,N.reshape(-1,3))
        if kappe:
            for i,v in ((0,-1),(k-1,1)):
                if r[i]<1e-4: continue
                f=[[0,j,j%n+1] if False else [n,(j+1)%n,j] for j in range(n)]; f=np.array(f); f=f if v<0 else f[:,::-1]; s.dazu(np.r_[V[i],P[i][None]],f,m,np.repeat((d[i]*v)[None],n+1,0))
        return s
    def dreh(s,m,prof,n=48,mitte=(0,0,0),achse='y',winkel=35,bogen=None):
        """Drehkoerper: prof=[(radius, laengs)], achse y (Raeder), x oder z"""
        p=np.asarray(prof,float); a0,a1=bogen or (0,2*np.pi); zu=bogen is None; a=np.linspace(a0,a1,n,endpoint=not zu)
        # Profil an Knicken teilen
        d=np.diff(p,axis=0); t=nz(d); kn=[0]+[i for i in range(1,len(p)-1) if np.dot(t[i-1],t[i])<np.cos(np.radians(winkel))]+[len(p)-1]
        for i0,i1 in zip(kn[:-1],kn[1:]):
            q=p[i0:i1+1]; tt=nz(np.gradient(q,axis=0)) if len(q)>2 else np.repeat(nz(q[1]-q[0])[None],2,0); nn=np.c_[tt[:,1],-tt[:,0]]; r=q[:,0][:,None]; l=q[:,1][:,None]
            V=np.stack([r*np.cos(a),np.broadcast_to(l,(len(q),n)),r*np.sin(a)],-1); N=np.stack([nn[:,0][:,None]*np.cos(a),np.broadcast_to(nn[:,1][:,None],(len(q),n)),nn[:,0][:,None]*np.sin(a)],-1); F=gitter(len(q),n,zu)
            if achse=='x': V=V[...,[1,0,2]]*[1,1,1]; N=N[...,[1,0,2]]; 
            if achse=='z': V=V[...,[0,2,1]]; N=N[...,[0,2,1]]
            s.dazu(V.reshape(-1,3)+mitte,richte(V.reshape(-1,3),F,N.reshape(-1,3)),m,N.reshape(-1,3))
        return s
    def quader(s,m,c,g,r=.01,k=3,R=None):
        """Kasten mit gerundeten Kanten"""
        h=np.asarray(g,float)/2; r=min(r,h.min()*.999); a=np.linspace(-1,1,k+1)*np.pi/4; ln=[]
        for i in range(3): ln.append(np.r_[-h[i]+r+r*np.tan(np.linspace(-np.pi/4,0,k+1)),h[i]-r+r*np.tan(np.linspace(0,np.pi/4,k+1))])
        for ax in range(3):
            u,w=(ax+1)%3,(ax+2)%3
            for sg in (-1,1):
                A,B=np.meshgrid(ln[u],ln[w],indexing='ij'); P=np.zeros(A.shape+(3,)); P[...,u]=A; P[...,w]=B; P[...,ax]=sg*h[ax]; I=np.clip(P,-h+r,h-r); N=nz(P-I); V=I+r*N; F=gitter(*A.shape,False); V=V.reshape(-1,3); N=N.reshape(-1,3)
                if R is not None: V=V@np.asarray(R).T; N=N@np.asarray(R).T
                s.dazu(V+np.asarray(c),richte(V,F,N),m,N)
        return s
    def loft(s,m,schnitte,zu=True,kappen=True,winkel=40,schritt=0,c=None):
        """Flaeche durch Querschnitte (S,K,3); schritt>0: Zwischenschnitte per Spline"""
        A=np.asarray(schnitte,float)
        if schritt: t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(A.mean(1),axis=0),axis=1)**.7+1e-4)]; A=CubicSpline(t,A,axis=0,bc_type='natural')(np.linspace(0,t[-1],schritt))
        S,K=A.shape[:2]; V=A.reshape(-1,3); F=gitter(S,K,zu)
        if kappen and zu:
            n=len(V); V=np.r_[V,A[0].mean(0)[None],A[-1].mean(0)[None]]; F=np.r_[F,[[n,(j+1)%K,j] for j in range(K)],[[n+1,(S-1)*K+j,(S-1)*K+(j+1)%K] for j in range(K)]]
        vol=np.einsum('ij,ij->i',V[F[:,0]],np.cross(V[F[:,1]],V[F[:,2]])).sum()
        if zu and vol<0: F=F[:,::-1]
        return s.dazu(V,F,m,None,winkel)
    def platte(s,m,umriss,d,R=np.eye(3),t=(0,0,0),fase=0.,loecher=(),winkel=30):
        """Flaches Teil: Umriss in (x,z), Dicke d laengs y"""
        ringe=[np.asarray(umriss,float)]+[np.asarray(l,float) for l in loecher]; fl=lambda p:.5*np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1])
        ringe=[p if (fl(p)>0)==(i==0) else p[::-1] for i,p in enumerate(ringe)]
        def rein(p,q):
            if not q: return p
            a=nz(p-np.roll(p,1,0)); b=nz(np.roll(p,-1,0)-p); na=np.c_[-a[:,1],a[:,0]]; nb=np.c_[-b[:,1],b[:,0]]; h=nz(na+nb); return p+h*(q/np.maximum(np.einsum('ij,ij->i',h,na),.5))[:,None]
        inn=[rein(p,fase) for p in ringe]; P=np.concatenate(inn); f=earcut.triangulate_float64(P,np.cumsum([len(p) for p in inn]).astype(np.uint32)).reshape(-1,3).astype(int); R=np.asarray(R); q=lambda p,y:np.c_[p[:,0],np.full(len(p),y),p[:,1]]@R.T+np.asarray(t)
        for y in (-d/2,d/2):
            n=R@np.array([0,np.sign(y),0]); V=q(P,y); s.dazu(V,richte(V,f,np.repeat(n[None],len(V),0)),m,np.repeat(n[None],len(V),0))
        for p,i in zip(ringe,inn):
            k=len(p); lagen=[q(i,-d/2),q(p,-d/2+fase),q(p,d/2-fase),q(i,d/2)] if fase else [q(p,-d/2),q(p,d/2)]; V=np.concatenate(lagen); F=gitter(len(lagen),k,True); e=V[F]; nn=np.cross(e[:,1]-e[:,0],e[:,2]-e[:,0]); kan=np.array([(p[(j+1)%k]-p[j]) for j in range(k)]); aus=np.c_[kan[:,1],np.zeros(k),-kan[:,0]]@R.T
            w=np.einsum('ij,ij->',nn,np.tile(np.repeat(aus,2,0),(len(lagen)-1,1))[:len(nn)]) if False else np.einsum('ij,ij->i',nn[:2*k:2] if False else nn[::1][:k],aus[:k] if len(F)==0 else aus[[f0[0]%k for f0 in F[:k]]]).sum(); s.dazu(V,F if w>0 else F[:,::-1],m,None,winkel)
        return s
    def kugel(s,m,c,r,n=20,R=None):
        r=np.broadcast_to(np.asarray(r,float),(3,)); a=np.linspace(0,np.pi,n+1); b=np.linspace(0,2*np.pi,2*n,endpoint=False); D=np.stack([np.sin(a)[:,None]*np.cos(b),np.sin(a)[:,None]*np.sin(b),np.broadcast_to(np.cos(a)[:,None],(n+1,2*n))],-1).reshape(-1,3); V=D*r; N=nz(D/r)
        if R is not None: V=V@np.asarray(R).T; N=N@np.asarray(R).T
        return s.dazu(V+np.asarray(c),richte(V,gitter(n+1,2*n,True),N),m,N)
def gitter(a,b,zu=False):
    i,j=np.meshgrid(np.arange(a-1),np.arange(b if zu else b-1),indexing='ij'); i=i.ravel(); j=j.ravel(); j2=(j+1)%b; p,q,r,t=i*b+j,(i+1)*b+j,(i+1)*b+j2,i*b+j2; return np.r_[np.c_[p,q,r],np.c_[p,r,t]]
def richte(V,F,N): # Umlaufsinn nach Normalen
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); w=np.einsum('ij,ij->i',n,N[F].sum(1))<0; F=F.copy(); F[w]=F[w][:,::-1]; return F
def glaetten(v,f,winkel):
    k,inv=np.unique(np.round(v,6),axis=0,return_inverse=True); inv=inv.ravel(); fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); fl=np.linalg.norm(fn,axis=1,keepdims=True); en=fn/np.maximum(fl,1e-12); co=np.cos(np.radians(winkel))
    e=inv[f]; w=np.zeros((len(f),3))
    for c in range(3): a=nz(v[f[:,(c+1)%3]]-v[f[:,c]]); b=nz(v[f[:,(c+2)%3]]-v[f[:,c]]); w[:,c]=np.arccos(np.clip(np.einsum('ij,ij->i',a,b),-1,1))
    o=np.argsort(e.ravel(),kind='stable'); ek=e.ravel()[o]; st=np.r_[0,np.flatnonzero(np.diff(ek))+1,len(ek)]; N=np.zeros((len(f)*3,3))
    for a,b in zip(st[:-1],st[1:]):
        ii=o[a:b]; fi=ii//3; nn=en[fi]; g=(nn@nn.T>co)*w.ravel()[ii][None]; N[ii]=g@nn
    N=nz(N); V=v[f.ravel()]; key=np.round(np.c_[V*1e5,N*200,f.ravel()*0]).astype(np.int64); _,idx,inv2=np.unique(key,axis=0,return_index=True,return_inverse=True); return V[idx],inv2.reshape(-1,3),N[idx],f.ravel()[idx]
def ellipse(a,b,n=28,p=2.): # Superellipse
    t=np.linspace(0,2*np.pi,n,endpoint=False); c,s=np.cos(t),np.sin(t); return np.c_[np.sign(c)*np.abs(c)**(2/p)*a,np.sign(s)*np.abs(s)**(2/p)*b]
def schnittX(x,z,a,b,n=28,p=2.5,y=0,oben=None): # Querschnitt in y/z an Stelle x; oben: anderer Exponent/Hoehe oberhalb
    e=ellipse(a,b,n,p)
    if oben: e2=ellipse(a,oben[0],n,oben[1]); e=np.where(e[:,1:]>0,e2,e)
    return np.c_[np.full(n,x),y+e[:,0],z+e[:,1]]
def zusammen(teile): # [(Netz,R,t)] -> ein Netz
    g=Netz()
    for o,R,t in teile: g.netz(o,R,t)
    return g.fertig()
_baum={}
def ao(o,umfeld=None,weit=.8,boden=None,strahlen=96):
    o.fertig(); u=(umfeld or o).fertig(); T=u.v[u.f].astype(np.float32).copy(); gl=(np.array([MAT[k][5] for k in MAT])[u.m]==2).astype(np.uint8).copy(); b=L.baum_neu(fp(T),len(T)); P=o.v.astype(np.float32).copy(); N=o.n.astype(np.float32).copy(); A=np.zeros(len(P),np.float32)
    L.ao(ctypes.c_void_p(b),fp(gl),fp(P),fp(N),len(P),strahlen,ctypes.c_float(weit),ctypes.c_float(-1e9 if boden is None else boden),fp(A)); L.baum_frei(ctypes.c_void_p(b)); o.ao=np.clip(A,0,1); return o.ao
def bild(o,datei,kam,ziel,fov=32,W=900,H=600,aa=2,AO=None):
    o.fertig(); T=o.v[o.f].astype(np.float32).copy(); b=L.baum_neu(fp(T),len(T)); N=o.n[o.f].astype(np.float32).copy(); a=(ao(o) if AO is None else AO)[o.f].astype(np.float32).copy(); M=o.m.astype(np.int32).copy(); ma=np.array(list(MAT.values()),np.float32); C=(o.c[o.f]*ma[o.m][:,None,:3]).astype(np.float32).copy(); aus=np.zeros((H,W,3),np.uint8)
    L.bild(ctypes.c_void_p(b),fp(N),fp(a),fp(M),fp(C),fp(ma),fp(np.array(kam,np.float32)),fp(np.array(ziel,np.float32)),ctypes.c_float(fov),W,H,aa,fp(aus)); L.baum_frei(ctypes.c_void_p(b)); cv2.imwrite(datei,aus[...,::-1]); return aus
