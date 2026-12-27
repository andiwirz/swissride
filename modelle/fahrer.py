import mensch
from mensch import *
def _arm(v,G):
    t=np.full(len(v),-1.); BI={k:i for i,k in enumerate(reihe)}; ar=G[:,[i for k,i in BI.items() if k.startswith(('upperarm','lowerarm','wrist','finger','metacarpal'))]].sum(1)
    for sd in('.L','.R'):
        a,b,c=[KN[k+sd][1] for k in('upperarm01','lowerarm01','wrist')]; s=v[:,1]*(1 if sd=='.L' else -1)>.12
        t1=np.einsum('ij,j->i',v-a,b-a)/((b-a)@(b-a)); t2=np.einsum('ij,j->i',v-b,c-b)/((c-b)@(c-b)); x=np.where(t2>0,1+t2,t1); m=s&(ar>.3); t[m]=x[m]
    return t
def schneide(phi):
    """Netz entlang phi=0 teilen; phi=nan heisst: hier nicht"""
    global V,GW,KOERPER
    p=phi.copy(); p[np.abs(p)<2e-4]=0; neu={}; aus=[]; Vn=[];Gn=[]; k0=len(V)
    def mitte(a,b):
        k=(min(a,b),max(a,b))
        if k not in neu: t=p[k[0]]/(p[k[0]]-p[k[1]]); neu[k]=k0+len(Vn); Vn.append(V[k[0]]*(1-t)+V[k[1]]*t); Gn.append(GW[k[0]]*(1-t)+GW[k[1]]*t)
        return neu[k]
    for f in KOERPER:
        q=p[f]
        if np.isnan(q).any() or (q>=0).all() or (q<=0).all(): aus.append(f); continue
        z=np.sign(q); nul=np.flatnonzero(z==0)
        if len(nul)==1: i=nul[0]; a,b,c=f[i],f[(i+1)%3],f[(i+2)%3]; m=mitte(b,c); aus+=[[a,b,m],[a,m,c]]; continue
        i=[i for i in range(3) if z[i]!=z[(i+1)%3] and z[i]!=z[(i+2)%3]][0]; a,b,c=f[i],f[(i+1)%3],f[(i+2)%3]; m,n=mitte(a,b),mitte(a,c); aus+=[[a,m,n],[m,b,c],[m,c,n]]
    if Vn: V=np.r_[V,Vn]; GW=np.r_[GW,Gn]
    KOERPER=np.array(aus,int); mensch.V=V; mensch.GW=GW
_an=lambda *n:GW[:,[i for i,k in enumerate(reihe) if k.startswith(n)]].sum(1)
ARMN=('upperarm','lowerarm','wrist','finger','metacarpal'); nur=lambda w,m:np.where(m,w,np.nan)
for gr in (.10,.62,1.90): a=_arm(V,GW); schneide(nur(a-gr,a>-1))
bein=lambda:(_an(*ARMN)<.3)
for z in (.555,.945,.19,.105): schneide(nur(V[:,2]-z,bein()))
for z in (1.33,1.40): schneide(nur(V[:,2]-z,bein()&(_arm(V,GW)<=-1)))
HALS=lambda v:v[:,2]-1.492-.35*np.clip(-v[:,0]+.02,-.05,.05)
schneide(nur(HALS(V),(np.abs(V[:,1])<.14)&bein()))
from scipy.sparse import coo_matrix
Ry=lambda w:drehM([0,1,0],w); RAD=np.pi/180
E=np.r_[KOERPER[:,[0,1]],KOERPER[:,[1,2]],KOERPER[:,[2,0]]]; NB=coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(len(V),len(V))).tocsr(); NB.data[:]=1; GR=np.maximum(np.asarray(NB.sum(1)).ravel(),1)
BI={k:i for i,k in enumerate(reihe)}
def anteil(*namen): return GW[:,[i for k,i in BI.items() if any(k.startswith(n) for n in namen)]].sum(1)
KOPF=anteil('head','jaw','eye','oris','levator','oculi','orbic','risor','special','tempor','tongue','neck03'); HAND=anteil('wrist','finger','metacarpal'); FUSS=anteil('foot','toe'); UARM=anteil('upperarm','lowerarm')
def rahmen(a,b): a=nz(a); c=nz(b-a*(a@b)); return np.stack([a,c,np.cross(a,c)],1)
def ik(H,Z,l1,l2,hin): # Gelenkort zwischen H und Z
    d=Z-H; D=min(np.linalg.norm(d),(l1+l2)*.9985); u=nz(d); a=(l1*l1-l2*l2+D*D)/(2*D); h=np.sqrt(max(l1*l1-a*a,0)); q=nz(hin-u*(hin@u)); return H+u*a+q*h, H+u*D
def pose(huefte,neig,ruecken=(.12,.12,.10,.08,.06),nacken=-.9,hand=None,ellb=None,fuss=None,knie=None,handR=None,fussR=None,griff=(1.1,1.2,.8),kopf=0.,schulter=0.,daumen=.5):
    """hand/fuss/ellb/knie: fuer links, rechts gespiegelt (oder eigenes Tupel L,R). handR: (Fingerrichtung, Handruecken)"""
    d={}; hm=(KN['upperleg01.L'][1]+KN['upperleg01.R'][1])/2; g=neig-sum(ruecken); d['root']=Ry(g)
    for k,w in zip(('spine05','spine04','spine03','spine02','spine01'),ruecken): d[k]=Ry(w)
    for k,w in (('neck01',.4),('neck02',.3),('neck03',.0),('head',.3)): d[k]=Ry(nacken*w+(kopf if k=='head' else 0))
    paar=lambda x:None if x is None else x if isinstance(x,tuple) and isinstance(x[0],(tuple,list,np.ndarray)) and len(x)==2 and len(x[0])==3 and not isinstance(x[0][0],(tuple,list)) and getattr(pose,'zwei',False) else (np.array(x,float),np.array(x,float)*[1,-1,1])
    for sd,sg in (('.L',1),('.R',-1)): 
        if schulter: d['clavicle'+sd]=drehM([0,0,1],-sg*schulter)
    def lege():
        M=haltung(d); t=np.array(huefte,float)-(ort(M,'upperleg01.L')+ort(M,'upperleg01.R'))/2; A=np.eye(4); A[:3,3]=t; return {k:A@m for k,m in M.items()}
    info={}
    for i,(sd,sg) in enumerate((('.L',1),('.R',-1))):
        if hand is not None:
            M=lege(); sp=np.array([1,sg,1]); z=(np.array(hand[i]) if isinstance(hand,list) else np.array(hand)*sp); H=ort(M,'upperarm01'+sd); r=[KN[k+sd][1] for k in('upperarm01','lowerarm01','wrist')]; l1,l2=np.linalg.norm(r[1]-r[0]),np.linalg.norm(r[2]-r[1]); el,zz=ik(H,z,l1,l2,np.array(ellb)*sp)
            ach=lambda a,b,c:np.cross(b-a,c-b); P=M['shoulder01'+sd][:3,:3]; Z=rahmen(el-H,ach(H,el,zz)); R0=rahmen(r[1]-r[0],ach(*r)); d['upperarm01'+sd]=P.T@Z@R0.T
            Pu=P@d['upperarm01'+sd]; Z2=rahmen(zz-el,ach(H,el,zz)); R2=rahmen(r[2]-r[1],ach(*r)); d['lowerarm01'+sd]=Pu.T@Z2@R2.T; Pl=Pu@d['lowerarm01'+sd]
            # Hand: Finger zeigen in f, Handruecken nach n
            f0=nz(KN['finger3-1'+sd][1]-KN['wrist'+sd][1]); q0=KN['finger2-1'+sd][1]-KN['finger5-1'+sd][1]; n0=nz(np.cross(q0,f0))*sg; f,n=[np.array(a,float)*sp for a in handR]; HR=rahmen(f,n)@rahmen(f0,n0).T
            RW=Pl.T@HR; dl=nz(r[2]-r[1]) # Verdrehung halb im Unterarm
            ang=RW@dl; dreh0=zeige(ang,dl)@RW; w=np.arctan2(np.dot(dl,[dreh0[2,1]-dreh0[1,2],dreh0[0,2]-dreh0[2,0],dreh0[1,0]-dreh0[0,1]]),np.trace(dreh0)-1); T=drehM(dl,w*.5); d['lowerarm02'+sd]=T; d['wrist'+sd]=T.T@RW
            quer=nz(np.cross(f0,n0)); 
            for fi in range(2,6):
                for j,w2 in enumerate(griff): d[f'finger{fi}-{j+1}{sd}']=drehM(quer,-w2*sg*sg)
            dd=nz(KN['finger1-3'+sd][1]-KN['finger1-1'+sd][1]); ax=nz(np.cross(dd,-n0)); d['finger1-2'+sd]=drehM(ax,daumen); d['finger1-3'+sd]=drehM(ax,daumen)
            info['hand'+sd]=zz
        if fuss is not None:
            M=lege(); sp=np.array([1,sg,1]); z=(np.array(fuss[i]) if isinstance(fuss,list) else np.array(fuss)*sp); H=ort(M,'upperleg01'+sd); r=[KN[k+sd][1] for k in('upperleg01','lowerleg01','foot')]; l1,l2=np.linalg.norm(r[1]-r[0]),np.linalg.norm(r[2]-r[1]); kn,zz=ik(H,z,l1,l2,np.array(knie)*sp); y=nz(np.cross(kn-H,zz-kn)); y=y if y[1]>0 else -y
            P=M['pelvis'+sd][:3,:3]; yr=np.array([0,1.,0]); d['upperleg01'+sd]=P.T@rahmen(kn-H,y)@rahmen(r[1]-r[0],yr).T; Pu=P@d['upperleg01'+sd]; d['lowerleg01'+sd]=Pu.T@rahmen(zz-kn,y)@rahmen(r[2]-r[1],yr).T; Pl=Pu@d['lowerleg01'+sd]
            fr=np.array(fussR,float) if fussR is not None else np.array([1.,0,-.1]); fr=fr*sp; f0=KN['toe2-1'+sd][1]-KN['foot'+sd][1]; f0=nz(f0*[1,1,0]); d['foot'+sd]=Pl.T@rahmen(fr,yr)@rahmen(f0,yr).T; info['bein'+sd]=(H,kn,zz)
    return lege(),info
def glatt(v,wo,n,st=.5):
    v=v.copy(); w=(np.clip(wo,0,1)*st)[:,None]
    for _ in range(n): v=v*(1-w)+w*(NB@v)/GR[:,None]
    return v
def normalen(v,F=KOERPER):
    n=np.zeros_like(v); f=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]); 
    for c in range(3): np.add.at(n,F[:,c],f)
    return nz(n)
def rausch3(p,s=1):
    p=np.asarray(p)*s+100; i=np.floor(p).astype(int); f=p-i; f=f*f*(3-2*f); h=lambda a:np.modf(np.abs(np.sin(a[...,0]*127.1+a[...,1]*311.7+a[...,2]*74.7)*43758.5453))[0]; r=0
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1): r=r+h(i+[dx,dy,dz])*np.where(dx,f[...,0],1-f[...,0])*np.where(dy,f[...,1],1-f[...,1])*np.where(dz,f[...,2],1-f[...,2])
    return r
def zieh_an(kleid):
    """kleid: Liste (Maske 0..1, Material, Abstand, Glaettung, Falten)  -> Ruheform + Material je Dreieck"""
    v=glatt(V.copy(),(anteil('breast')>.02)&(V[:,0]>.05),45); mt=np.full(len(KOERPER),list(MAT).index('haut'))
    for maske,m,ab,gl,fa in kleid:
        ma=maske(V) if callable(maske) else maske; wo=(ma>.5).astype(float)
        if gl: v=glatt(v,wo,gl)
        n=normalen(v); x=ab*wo
        if fa: x=x+fa*wo*(rausch3(V,14)-.5+.6*(rausch3(V*[1,1,2.2],26)-.5))
        v=v+n*x[:,None]; drin=wo[KOERPER].sum(1)==3; mt[drin]=list(MAT).index(m)
    return v,mt
def schuhnetz(sg,m='schuh',m2='sohle',hoch=.104,dick=1.,absatz=0.):
    """Schuh in Ruhelage um den Fussknoechel, aus waagrechten Schnitten"""
    A=KN['foot'+('.L' if sg>0 else '.R')][1]; Z=KN['toe2-1'+('.L' if sg>0 else '.R')][1]; f=nz((Z-A)*[1,1,0]); q=np.array([-f[1],f[0],0]); K=44
    def ring(z,xr,xf,b,bv=.7,sp=0.): # hinten, vorn, halbe Breite, wie weit vorne die breiteste Stelle
        t=np.linspace(0,2*np.pi,K,endpoint=False); c,s_=np.cos(t),np.sin(t); u=np.sign(c)*np.abs(c)**.86; x=(xf+xr)/2+(xf-xr)/2*u; k=(x-xr)/(xf-xr); w=b*(.80+.34*np.exp(-((k-.72)/.22)**2)-.10*np.exp(-((k-.42)/.14)**2)); y=np.sign(s_)*np.abs(s_)**.82*w; y=y-sg*(.010*np.clip((k-.5)*2,0,1)**1.5)+sg*.0
        return np.array([A*[1,1,0]+f*a+q*d+[0,0,z+sp*np.clip((k0-.62)/.38,0,1)**2] for a,d,k0 in zip(x,y,k)])
    B=.041*dick; o=Netz()
    so=[ring(-.014,-.056,.208,B*.93,.7,.016),ring(-.012,-.062,.217,B*1.02,.7,.016),ring(.000,-.064,.221,B*1.06,.7,.014),ring(.010,-.063,.219,B*1.03,.7,.012)]; o.loft(m2,so,winkel=50)
    ob=[ring(.008,-.060,.214,B*.99,.7,.012),ring(.022,-.063,.215,B*1.03,.7,.008),ring(.038,-.063,.207,B*1.00,.7,.004),ring(.050,-.060,.186,B*.93),ring(.058,-.057,.155,B*.86),ring(.068,-.054,.118,B*.82),ring(.084,-.052,.083,B*.80),*([ring(.102,-.052,.066,B*.84)] if hoch>.12 else []),ring(hoch,-.055,.060,B*.90),ring(hoch+.004,-.050,.054,B*.80),ring(hoch-.02,-.046,.050,B*.72)]; o.loft(m,ob,kappen=False,winkel=60,schritt=30)
    if m=='schuh':
        for x,z in ((.075,.092),(.098,.079),(.120,.0705)): P=A*[1,1,0]+f*x; o.rohr('sohle',[P-q*B*.78+[0,0,z-.022],P-q*B*.4+[0,0,z-.003],P+[0,0,z+.004],P+q*B*.4+[0,0,z-.003],P+q*B*.78+[0,0,z-.022]],.0032,6,oval=(1.9,.7))
    return o.fertig()
def schuhe(o,M,bg=None,**k):
    for sg,sd in ((1,'.L'),(-1,'.R')): X=M['foot'+sd]; o.netz(schuhnetz(sg,**k),X[:3,:3],X[:3,3]) if bg is None else bg(schuhnetz(sg,**k),X,sg)
    return o
FUSSWEG=lambda:(V[KOERPER][:,:,2].mean(1)<.105)&(ARM[KOERPER].max(1)<=-1)
def in_netz(v,mt,ohne=None,M=None,g=None,winkel=70):
    p=haut(M,v); o=Netz(); n=normalen(p); gf=np.zeros((len(V),2)) if g is None else g
    for i in np.unique(mt):
        f=KOERPER[(mt==i)&(np.ones(len(mt),bool) if ohne is None else ~ohne)]
        if len(f)==0: continue
        u,inv=np.unique(f,return_inverse=True); c=farbe(u,list(MAT)[i]); o.dazu(p[u],inv.reshape(-1,3),list(MAT)[i],n[u],c=c,g=gf[u])
    return o
def farbe(u,m):
    c=np.ones((len(u),3)); 
    if m=='haut':
        q=V[u]; r=rausch3(q,60)*.10+.95; c=c*r[:,None]; kopf=q[:,2]>1.52
        bart=kopf&(q[:,2]<1.625)&(q[:,0]>.06); c[bart]*=[.80,.80,.82]
        lip=(np.abs(q[:,2]-1.612)<.0085)&(np.abs(q[:,1])<.024)&(q[:,0]>.135); c[lip]*=[.92,.70,.70]
        bra=(np.abs(q[:,2]-(AZ+.0215-np.abs(np.abs(q[:,1])-.030)*.30))<.0045)&(np.abs(np.abs(q[:,1])-.034)<.021)&(q[:,0]>.10); c[bra]*=[.28,.24,.22]
        c[(q[:,0]>.12)&kopf&(np.abs(q[:,1])>.03)&(q[:,2]<1.66)]*=[1.04,.95,.93]
    return c
def augen(o,M):
    p=haut(M); u,inv=np.unique(AUGEN,return_inverse=True); q=V[u]; c=np.ones((len(u),3))*[1.25,1.35,1.5]
    for s in(1,-1):
        w=np.flatnonzero(q[:,1]*s>0); vo=w[np.argmax(q[w,0])]; d=np.linalg.norm((q[w]-q[vo])[:,1:],axis=1); c[w[d<.0062]]=[.10,.13,.12]; c[w[d<.0026]]=[.01,.01,.01]
    o.dazu(p[u],inv.reshape(-1,3),'reflektor' if False else 'schild',winkel=180,c=np.minimum(c,1.4)[:,:]); return o
AZ=V[np.unique(AUGEN),2].mean()
# Masken in Ruhehaltung
TORSO=lambda v:((anteil('spine','breast','clavicle','shoulder','root','pelvis','neck01')+anteil('upperleg'))>.5)&(v[:,2]>.90)&(v[:,2]<1.52)
def arm_t(v): # 0 Schulter .. 1 Ellbogen .. 2 Handgelenk, sonst -1
    t=np.full(len(v),-1.)
    for sd in('.L','.R'):
        a,b,c=[KN[k+sd][1] for k in('upperarm01','lowerarm01','wrist')]; s=v[:,1]*(1 if sd=='.L' else -1)>.12
        t1=np.einsum('ij,j->i',v-a,b-a)/((b-a)@(b-a)); t2=np.einsum('ij,j->i',v-b,c-b)/((c-b)@(c-b)); x=np.where(t2>0,1+t2,t1); m=s&((UARM+HAND)>.3); t[m]=x[m]
    return t
ARM=_arm(V,GW)
def oberteil(bis,unten=.945): return lambda v:np.where(ARM>-1,ARM<bis+1e-4,(v[:,2]>unten-1e-4)&(HALS(v)<1e-4)&(v[:,2]<1.56))
def hose(bis,oben=.945): return lambda v:(v[:,2]<oben+1e-4)&(v[:,2]>bis-1e-4)&(ARM<=-1)
HANDS=lambda v:(ARM>1.90-1e-4)
if __name__=='__main__':
    print('Augen',AZ)
    v,mt=zieh_an([(oberteil(.62),'trikot',.006,18,.003),(hose(.50),'velohose',.004,10,0),(HANDS,'handschuh',.0015,2,0),(lambda v:(v[:,2]<.19+1e-4)&(v[:,2]>.06),'socke',.002,2,0)])
    M,inf=pose((-.215,0,1.035),50*RAD,nacken=-.85,hand=(.49,.215,1.02),ellb=(-.3,.35,-1),fuss=(-.135,.11,.38),knie=(1,.02,.2),handR=((.92,-.12,-.35),(.25,.25,1)),fussR=(1,.06,-.12))
    o=in_netz(v,mt,FUSSWEG(),M=M); augen(o,M); schuhe(o,M); bild(o,'velo_mensch.png',(2.2,-2.2,1.5),(.05,0,.85),W=760,H=640); bild(o,'velo_mensch2.png',(1.4,1.0,1.4),(.25,0,1.2),W=760,H=640)
