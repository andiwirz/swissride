from fahrer import *
kv=V[np.unique(KOERPER)]; hz=lambda z0,z1:kv[(kv[:,2]>z0)&(kv[:,2]<z1)&(np.abs(kv[:,1])<.12)]
KM=np.array([(hz(1.66,1.70)[:,0].max()+hz(1.66,1.70)[:,0].min())/2,0,1.665])
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def velohelm(m='weisslack',m2='matt'):
    o=Netz(); nt,ns=144,44; th=np.linspace(0,2*np.pi,nt,endpoint=False); c,s=np.cos(th),np.sin(th); zo=1.795; zu=1.682+.012*np.clip(c,0,1)-.050*np.clip(-c,0,1)**1.5-.006*np.abs(s)
    Rx=np.where(c>0,.122,.158); Rt=1/np.sqrt((c/Rx)**2+(s/.097)**2); q=np.linspace(0.0,1,ns); V_=np.zeros((ns,nt,3)); D=np.zeros((ns,nt))
    for i,a in enumerate(q):
        r=np.sin(a*np.pi/2)**.92; h=np.cos(a*np.pi/2)**.86; x=Rt*c*r; y=Rt*s*r; z=zu+(zo-zu)*h; z-=.018*np.clip(-x/.158,0,1)**2*(1-a)
        u=y/.097; k=0
        for u0,b,x0,x1 in ((0,.075,-.115,.112),(.34,.085,-.125,.105),(-.34,.085,-.125,.105),(.69,.085,-.10,.07),(-.69,.085,-.10,.07)):
            rip=.5+.5*np.cos((x-.02)*2*np.pi/.088); k=np.maximum(k,(1-sm(b*.62,b,np.abs(u-u0*(1-.22*np.clip(-x/.158,0,1)))))*sm(x0,x0+.02,x)*(1-sm(x1-.02,x1,x))*(1-.0*rip)*(1-sm(.80,1.0,rip)))
        n=np.stack([x/Rx**2,y/.097**2,(z-1.68)/.115**2],1); n=nz(n); V_[i]=np.stack([x,y,z],1)-n*(k*.017)[:,None]; D[i]=k
    F=gitter(ns,nt,True); P=V_.reshape(-1,3); d=D.reshape(-1)[F].mean(1); n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); F=F if (n*(P[F[:,0]]-[0,0,1.68])).sum()>0 else F[:,::-1]
    # Glaetten ueber alles, dann nach Tiefe faerben
    P,F2,N,ix=glaetten(P,F,60); o.dazu(P,F2[d<=.5],m,N); o.dazu(P,F2[d>.5],m2,N)
    vs=np.array([KM[0]-.010,0,.004]); o.v=[q+vs for q in o.v]; V_=V_+vs; r1=V_[-1]; r2=(r1-KM)*[.93,.90,1]+KM-[0,0,.006]; r3=(r1-KM)*[.84,.80,1]+KM+[0,0,.02]; o.loft(m2,[r1,r2,r3],kappen=False,winkel=60)
    for sg in (1,-1): # Riemen
        o.rohr('band',[(.085,sg*.084,1.690),(.065,sg*.080,1.60),(.090,sg*.030,1.528),(.095,0,1.520)],.0075,6,oval=(.25,1)); o.rohr('band',[(-.035,sg*.083,1.670),(.015,sg*.086,1.62),(.062,sg*.081,1.603)],.007,6,oval=(.25,1))
    o.quader('ruecklicht',(KM[0]-.170,0,1.655),(.012,.03,.016),.004)
    return o.fertig()
def brille(m='visier',rahmen_='kunst'):
    o=Netz(); a=np.linspace(-1.25,1.25,40); z=np.linspace(-1,1,9); xv=hz(AZ-.012,AZ+.012)[:,0].max()
    V_=np.stack([np.stack([KM[0]+(xv+.004-KM[0])*np.cos(a)**.9*1.0,.078*np.sin(a)/np.sin(1.25),AZ-.002+zz*(.021-.004*np.abs(np.sin(a))-(.010*np.exp(-(a/.16)**2) if zz<0 else 0))+0*a],1)+np.c_[np.full(40,-.006*zz*zz),0*a,0*a] for zz in z]); o.dazu(V_.reshape(-1,3),gitter(9,40)[:,::-1],m,winkel=180)
    o.rohr(rahmen_,V_[-1],.0022,6); 
    for sg in(1,-1): o.rohr(rahmen_,[V_[4][0 if sg<0 else -1],(KM[0]+.01,sg*.083,AZ+.004),(KM[0]-.035,sg*.082,AZ-.008)],.0028,6)
    return o.fertig()
def vollhelm(m='weisslack',streifen=(.10,.10,.11),visier='visier'):
    o=Netz(); C=np.array([KM[0]+.008,0,1.655]); 
    def P(th,ph,ab=0.): # Azimut (0 vorn), Hoehenwinkel
        c,s=np.cos(th),np.sin(th); ch,sh=np.cos(ph),np.sin(ph); rx=np.where(c>0,.150,.150); ry=.124; rz=np.where(sh>0,.140,.158); p=2.25; r=(np.abs(ch*c/rx)**p+np.abs(ch*s/ry)**p+np.abs(sh/rz)**p)**(-1/p)
        r=r*(1+.13*np.clip(c,0,1)**3*np.exp(-((ph+.52)/.26)**2)+.06*np.clip(-c,0,1)**3*np.exp(-((ph-.30)/.22)**2)-.05*np.clip(-c,0,1)**2*np.exp(-((ph+.75)/.25)**2)); r=r+ab
        return C+np.stack([r*ch*c,r*ch*s,r*sh],-1)
    ths=np.linspace(-np.pi,np.pi,97); phs=np.r_[np.linspace(-.80,-.20,16),np.linspace(-.20,.40,14)[1:],np.linspace(.40,np.pi/2,26)[1:]]; A,B=np.meshgrid(phs,ths,indexing='ij'); X=P(B,A); F=gitter(len(phs),97); i,j=np.meshgrid(np.arange(len(phs)-1),np.arange(96),indexing='ij'); pm=(phs[:-1]+phs[1:])/2; tm=(ths[:-1]+ths[1:])/2; loch=((np.abs(tm[j])<1.18)&(pm[i]>-.20+.10*np.abs(tm[j])**3*0)&(pm[i]<.40)).ravel(); loch=np.r_[loch,loch]
    Pv=X.reshape(-1,3); n=np.cross(Pv[F[:,1]]-Pv[F[:,0]],Pv[F[:,2]]-Pv[F[:,0]]); F=F if (n*(Pv[F[:,0]]-C)).sum()>0 else F[:,::-1]; q,F2,N,ix=glaetten(Pv,F,80); col=np.ones((len(q),3)); y=q[:,1]; ba=(np.abs(np.abs(y)-.034)<.013)&(q[:,2]>1.62); un=(q[:,2]<1.575+.25*np.clip(q[:,0]-.0,-.2,.0)*0); col[ba|un]=streifen; o.dazu(q,F2[~loch],m,N,c=col)
    a=np.linspace(-1.24,1.24,49); b=np.linspace(-.235,.44,15); A,B=np.meshgrid(b,a,indexing='ij'); Y=P(B,A,.0045); o.dazu(Y.reshape(-1,3),gitter(15,49)[:,::-1] if np.cross(Y[1,0]-Y[0,0],Y[0,1]-Y[0,0])@(Y[0,0]-C)>0 else gitter(15,49),visier,winkel=180)
    for r_ in (Y[0],Y[-1],Y[:,0],Y[:,-1]): o.rohr('kunst',r_-0*r_,.0032,6,glatt=False,kappe=False)
    for sg in(1,-1): o.netz(Netz().dreh('dunkelmetall',[(0,.004),(.016,.004),(.019,0),(.019,-.004)],20,achse='y'),R=drehM([0,0,1],0 if sg>0 else np.pi),t=P(sg*1.30,.10,.004))
    un=X[0]; o.loft('gummiglatt',[un[:-1],(un[:-1]-C)*[.98,.97,1.03]+C,(un[:-1]-C)*[.86,.84,.98]+C,(un[:-1]-C)*[.78,.74,.80]+C],kappen=False,winkel=70)
    for sg in(1,-1): o.quader('kunst',P(sg*.42,-.50,.002),(.012,.040,.010),.004,R=drehM([0,0,1],sg*.42))
    o.quader('kunst',P(0.,.95,.001),(.04,.05,.008),.003,R=drehM([0,1,0],-.95+np.pi/2-.62)); return o.fertig()
def muetze(m='latz',m2=None):
    o=Netz(); th=np.linspace(0,2*np.pi,64,endpoint=False); c,s=np.cos(th),np.sin(th); sch=[]
    for a in np.linspace(0,1,14): r=np.cos(a*np.pi/2)**.62; h=np.sin(a*np.pi/2)**.9; sch.append(np.stack([KM[0]-.012+.108*r*c-.0*h,.083*r*s,1.690+.012*c*(1-a)+.082*h],1))
    o.loft(m,sch,winkel=70); o.kugel(m,(KM[0]-.012,0,1.772),.006,8)
    a=np.linspace(-1.15,1.15,30); V_=[np.stack([KM[0]-.012+.106*np.cos(a)+w*.075*np.cos(a*1.0)**.8*(np.cos(a)>0),.083*np.sin(a),1.702+0*a-.020*w-.030*w*np.sin(a)**2+ho],1) for w,ho in ((0,0),(.5,.004),(1,0),(1,-.004),(.5,0),(0,-.005))]; o.loft(m2 or m,V_,zu=False,kappen=False,winkel=50); return o.fertig()
def haare():
    """Kurzhaar: Kopfhaut anheben"""
    v=V.copy(); d=nz(V-KM); st=(KOPF>.5)&(V[:,2]>1.655+.045*np.clip((V[:,0]-KM[0])/.10,-1.6,1)+.02*np.exp(-((V[:,0]-KM[0]-.005)/.02)**2)*0)&~((np.abs(V[:,1])>.055)&(V[:,0]>KM[0]+.055)&(V[:,2]<1.70)); ohr=(np.abs(V[:,1])>.074)&(V[:,2]<1.68); st&=~ohr; w=glatt(st.astype(float)[:,None].repeat(3,1),np.ones(len(V)),2)[:,0]; w=np.where(st,w,0); n=normalen(v); return v+n*(w*(.013+.010*(rausch3(V,55)-.5)+.008*np.clip((V[:,2]-1.70)/.05,0,1)))[:,None],st
if __name__=='__main__':
    bl=[]
    for name,t,kl in (('velo',lambda:[velohelm(),brille()],0),('voll',lambda:[vollhelm()],0),('mue',lambda:[muetze()],0),('haar',lambda:[],1)):
        v,mt=zieh_an([(oberteil(1.9),'hemd',.01,18,.004)]); 
        if kl: v2,st=haare(); v=np.where(st[:,None],v2,v); mt[st[KOERPER].sum(1)>=2]=list(MAT).index('haar')
        ohne=(V[KOERPER][:,:,2].mean(1)<1.2)|((name=='voll')&(V[KOERPER][:,:,2].mean(1)>1.56)); M=haltung({}); o=in_netz(v,mt,ohne,M=M); 
        if name!='voll': augen(o,M)
        for x in t(): o.netz(x)
        o.fertig(); a=ao(o); bl.append(np.vstack([bild(o,'k.png',(1.05,-.75,1.75),(.03,0,1.62),W=460,H=420,AO=a),bild(o,'k.png',(-.9,-.9,1.95),(.0,0,1.62),W=460,H=420,AO=a)])); print(name,len(o.f))
    cv2.imwrite('x.png',np.hstack(bl)[...,::-1])
