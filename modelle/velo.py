from kopf import *
def zahnkranz(z,r,h=.0045,k=4): # Umriss
    a=[];n=z*k
    for i in range(z):
        for d,q in ((.0,-.5),(.22,-.5),(.42,.5),(.62,.5)): t=(i+d)/z*2*np.pi; a.append([(r+q*h)*np.cos(t),(r+q*h)*np.sin(t)])
    return np.array(a)
kreis=lambda r,n=40,c=(0,0):ellipse(r,r,n)+np.array(c)
def bremsscheibe(o,m,r,b,y,d=.0018,loch=12,arme=5,nab=.02):
    lo=[]
    for i in range(loch):
        for j,q in enumerate((.35,.68)): t=(i+.5*j)/loch*2*np.pi; lo.append(kreis(b*.11,8,((r-b*q)*np.cos(t),(r-b*q)*np.sin(t))))
    o.platte(m,kreis(r,64),d,t=(0,y,0),loecher=[kreis(r-b,48)]+lo)
    for i in range(arme): t=i/arme*2*np.pi; o.rohr(m,[(nab*np.cos(t-.5),y,nab*np.sin(t-.5)),((r-b)*np.cos(t),y,(r-b)*np.sin(t))],[.0035,.0035],6,glatt=False,oval=(.35,1.6))
def rad(R=.345,reif=.0185,vorn=True):
    o=Netz(); rf=R-2*reif+.004; t=np.linspace(-2.45,2.45,25); o.dreh('gummi',[(R-reif+reif*np.cos(a),-reif*1.02*np.sin(a)) for a in t][::-1],96,winkel=60)
    o.dreh('carbon',[(rf+.002,-.0125),(rf-.004,-.0145),(rf-.018,-.0148),(rf-.034,-.011),(rf-.044,-.0035),(rf-.045,0),(rf-.044,.0035),(rf-.034,.011),(rf-.018,.0148),(rf-.004,.0145),(rf+.002,.0125)],96,winkel=40)
    b=.030 if vorn else .028; o.dreh('dunkelmetall',[(0,-.050),(.009,-.050),(.010,-.040),(.021,-b-.003),(.0215,-b+.002),(.013,-b+.008),(.012,0),(.013,b-.008),(.0215,b-.002),(.021,b+.003),(.010,.040),(.009,.050),(0,.050)],28)
    n=24
    for i in range(n):
        sd=1 if i%2 else -1; a=i/n*2*np.pi; b2=a+(1 if (i//2)%2 else -1)*.42*np.pi*.55; rr=rf-.043; o.rohr('dunkelmetall',[(.0195*np.cos(b2),sd*b,.0195*np.sin(b2)),(rr*np.cos(a),0,rr*np.sin(a))],.0013,5,glatt=False,oval=(.6,1.3)); 
    o.rohr('kunst',[((rf-.05)*np.cos(.13),0,(rf-.05)*np.sin(.13)),((rf-.088)*np.cos(.13),0,(rf-.088)*np.sin(.13))],.003,8,glatt=False)
    bremsscheibe(o,'stahl',.080,.015,.040)
    if not vorn:
        for i,(z,r) in enumerate(((11,.0225),(13,.0265),(15,.0305),(17,.0345),(19,.0385),(22,.0445),(25,.0505),(28,.0565),(32,.0645))): o.platte('stahl',zahnkranz(z,r),.0016,t=(0,-.0565+i*.0036,0),loecher=[kreis(.014,16)])
        o.dreh('dunkelmetall',[(.0,-.0585),(.016,-.0585),(.016,-.024),(0,-.024)],24)
    return o.fertig()
BB=np.array([-.03,0,.285]); HA=np.array([-.455,0,.345]); VA=np.array([.555,0,.345]); KU=np.array([.392,0,.700]); KO=np.array([.344,0,.850]); ACHSE=nz(KO-KU); SR=nz(np.array([-.284,0,.959]))
def rahmenbau():
    o=Netz(); m='rot'
    o.rohr(m,[KU,KO],[.0235,.0225],24,glatt=False); o.dreh('kunst',[(0,.004),(.021,.004),(.0225,0),(.0225,-.002)],24,achse='z',mitte=(0,0,0)) if False else None
    o.rohr(m,[KU+[-.006,0,.030],KU*.70+BB*.30+[0,0,.004],BB*.75+KU*.25,BB+[.010,0,.012]],[.0225,.0245,.0265,.028],24,oval=(1.05,1))
    o.rohr(m,[KO+[-.004,0,-.026],KO*.5+np.array([-.160,0,.752])*.5+[0,0,.004],(-.160,0,.752)],[.0185,.0165,.0145],22,oval=(1.12,.9))
    o.rohr(m,[BB+[0,0,.01],BB+SR*.25,BB+SR*.505],[.0205,.0175,.0165],22)
    for sg in(1,-1):
        o.rohr(m,[BB+[-.012,sg*.022,.0],BB*.55+HA*.45+[0,sg*.036,-.012],HA+[.045,sg*.062,-.010],HA+[.004,sg*.064,-.002]],[.0145,.0125,.0100,.0085],14,oval=(.72,1.15))
        o.rohr(m,[BB+SR*.445+[0,sg*.010,0],BB+SR*.36+[-.075,sg*.030,0],HA+[.05,sg*.060,.075],HA+[.004,sg*.064,.004]],[.0095,.0082,.0075,.0078],14,oval=(.7,1.15))
        o.platte(m,[(-.030,-.018),(.016,-.020),(.030,-.004),(.018,.018),(-.004,.030),(-.026,.014)],.006,t=HA+[0,sg*.064,0],fase=.0015)
        o.dreh('dunkelmetall',[(0,.006),(.0085,.006),(.0095,.002),(.0095,-.002)] if sg>0 else [(.0095,.002),(.0095,-.002),(.0085,-.006),(0,-.006)],16,mitte=HA+[0,sg*.069,0])
    o.dreh(m,[(0,-.036),(.022,-.036),(.0235,-.032),(.0235,.032),(.022,.036),(0,.036)],28,mitte=BB)
    # Sattelstuetze und Sattel
    st=BB+SR*.640; o.rohr('carbon',[BB+SR*.49,st],.0136,18,glatt=False); o.rohr('dunkelmetall',[BB+SR*.497,BB+SR*.512],.0195,20,glatt=False)
    o.quader('dunkelmetall',st+[0,0,.006],(.040,.034,.018),.005)
    for sg in(1,-1): o.rohr('stahl',[(-.31,sg*.022,.925),(-.28,sg*.022,.905),(-.18,sg*.022,.905),(-.10,sg*.012,.925)],.0035,8)
    S=[]; 
    for x,b,h,z in ((-.352,.030,.010,.944),(-.345,.055,.016,.945),(-.32,.071,.020,.945),(-.28,.072,.021,.941),(-.24,.056,.020,.938),(-.20,.036,.019,.938),(-.15,.023,.017,.939),(-.105,.018,.014,.939),(-.082,.013,.010,.936),(-.076,.006,.004,.934)): S.append(schnittX(x,z,b,h,32,2.6,oben=(h*.7,2.2))-np.c_[np.zeros(32),np.zeros(32),.010*(np.abs(ellipse(b,h,32,2.6)[:,0])/.072)**2*(np.abs(ellipse(b,h,32,2.6)[:,0])>.03)])
    o.loft('sitz',S,schritt=34,winkel=80)
    o.loft('stoff',[schnittX(x,z,b,h,24,2.8) for x,z,b,h in ((-.335,.880,.010,.012),(-.330,.880,.028,.026),(-.29,.882,.036,.032),(-.24,.886,.030,.026),(-.232,.886,.014,.014))],schritt=14)
    o.quader('ruecklicht',BB+SR*.56+[-.024,0,0],(.016,.024,.040),.006,R=drehM([0,1,0],-.29)); o.quader('kunst',BB+SR*.56+[-.013,0,0],(.012,.026,.032),.004,R=drehM([0,1,0],-.29))
    # Flasche mit Halter am Unterrohr
    d=nz(KU-BB); q=nz(np.cross([0,1,0],d))*-1; q=q if q[2]>0 else -q; f=BB+d*.20+q*.066; 
    R=np.stack([q,np.cross(d,q),d],1); fl=Netz().dreh('flasche',[(0,0),(.034,0),(.0365,.004),(.0365,.085),(.0335,.092),(.0335,.104),(.0365,.111),(.0365,.150),(.030,.160)],36,achse='z').dreh('kunst',[(.030,.160),(.031,.172),(.012,.178),(.010,.194),(.006,.197),(0,.197)],28,achse='z'); fl.fertig(); o.netz(fl,R,f)
    for sg in(1,-1): o.rohr('kunst',[f-q*.030+d*.02,f+np.array([0,sg*.040,0])+d*.03,f+q*.030+np.array([0,sg*.030,0])+d*.06,f+np.array([0,sg*.040,0])+d*.105,f-q*.032+d*.12],.0028,8)
    o.rohr('kunst',[f-q*.036+d*.0,f-q*.036+d*.14],.005,8,glatt=False,oval=(2,.6))
    # Schaltwerk
    A=HA+[.004,-.074,-.024]; J1=HA+[.022,-.052,-.078]; J2=HA+[.046,-.052,-.158]
    o.quader('dunkelmetall',(A+J1)/2+[0,-.004,0],(.030,.024,.058),.008,R=drehM([0,1,0],-.25)); o.rohr('dunkelmetall',[A+[0,.012,.004],A+[0,-.006,0]],.010,14,glatt=False)
    for y in(-.0065,.0065): o.rohr('dunkelmetall',[J1+[0,y,0],(J1+J2)/2+[-.004,y,0],J2+[0,y,0]],[.013,.009,.013],10,oval=(1,.16) if False else (.16,1))
    for J in(J1,J2): o.platte('kunst',zahnkranz(12,.0225,.005),.004,t=J,loecher=[kreis(.005,10)])
    # Kette
    def tang(c1,r1,c2,r2,oben):
        d=c2[[0,2]]-c1[[0,2]]; D=np.hypot(*d); a=np.arctan2(d[1],d[0]); b=np.arccos((r1-r2)/D); w=a+(b if oben else -b); return c1[[0,2]]+r1*np.array([np.cos(w),np.sin(w)]),c2[[0,2]]+r2*np.array([np.cos(w),np.sin(w)]),w
    rk,rr=.0865,.0385; y1,y2=-.047,-.050; p1,p2,w1=tang(BB,rk,HA,rr,False); p1b,p2b,wb=tang(BB,rk,HA,rr,True); 
    unten=min((tang(BB,rk,J2,.0225,s) for s in(True,False)),key=lambda t:t[0][1]); ob=max((p1,p2,w1),(p1b,p2b,wb),key=lambda t:t[0][1])
    P=[]; bog=lambda c,r,a,b,y,n:[(c[0]+r*np.cos(t),y,c[2]+r*np.sin(t)) for t in np.linspace(a,b,n)]
    wo=np.arctan2(ob[0][1]-BB[2],ob[0][0]-BB[0]); wu=np.arctan2(unten[0][1]-BB[2],unten[0][0]-BB[0]); P+=bog(BB,rk,wu,wo,y1,24); wk=np.arctan2(ob[1][1]-HA[2],ob[1][0]-HA[0]); P+=bog(HA,rr,wk,wk+2.75,y2,14); P+=[(J1[0]+.0225,y2,J1[2]+.004),(J1[0]+.018,y2,J1[2]-.016),(J1[0]-.004,y2,J1[2]-.030),(J2[0]-.0225,y2,J2[2]+.012),(J2[0]-.018,y2,J2[2]-.014),(J2[0],y2,J2[2]-.0225)]; P.append(P[0]); P=np.array(P)
    l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; k=int(l[-1]/.00635)//2*2+1; q_=np.linspace(0,l[-1],k); P=np.stack([np.interp(q_,l,P[:,c]) for c in range(3)],1); r=np.where(np.arange(k)%2,.0030,.0048); o.rohr('stahl',P,r,6,glatt=False,oval=(1.0,.62),kappe=False)
    # Bremssattel hinten, Leitungen
    o.quader('dunkelmetall',HA+[.052,.052,.040],(.050,.026,.030),.008,R=drehM([0,1,0],-.6)); 
    o.netz(Netz().rohr('kunst',[KU+[-.02,.010,.01],KU+[-.03,.012,-.01]],.003,6))
    return o.fertig()
def gabelbau():
    o=Netz(); m='rot'; K=KU-ACHSE*.006
    o.rohr('dunkelmetall',[KU-ACHSE*.004,KU+ACHSE*.004],.0245,26,glatt=False); o.loft(m,[ (lambda e:K+ACHSE*(-t)+e[:,:1]*np.cross([0,1,0],ACHSE)+e[:,1:]*[0,1,0])(ellipse(a,b,32,2.4)) for t,a,b in ((0,.0235,.0235),(.020,.026,.030),(.042,.022,.043),(.060,.016,.044))],winkel=70)
    for sg in(1,-1):
        o.rohr(m,[K-ACHSE*.030+[0,sg*.030,0],K-ACHSE*.075+[0,sg*.041,0],K-ACHSE*.20+[.012,sg*.047,0],VA+[-.012,sg*.050,.05],VA+[0,sg*.051,.0]],[.0185,.0175,.0140,.0100,.0088],18,oval=(.72,1.25))
        o.dreh('dunkelmetall',[(0,.008),(.0095,.008),(.0105,.004),(.0105,-.006)] if sg>0 else [(.0105,.006),(.0105,-.004),(.0095,-.008),(0,-.008)],16,mitte=VA+[0,sg*.056,0])
    o.quader('dunkelmetall',VA+[-.056,.055,.052],(.030,.026,.052),.008,R=drehM([0,1,0],.25)); 
    # Vorbau, Lenker
    T=KO+ACHSE*.004; o.rohr('kunst',[KO,KO+ACHSE*.024],.0195,22,glatt=False); C=np.array([.416,0,.905]); S0=KO+ACHSE*.044; o.rohr('kunst',[S0-ACHSE*.020,S0+ACHSE*.020],.0195,22,glatt=False); o.rohr('kunst',[S0,S0*.5+C*.5,C-[.006,0,0]],[.0165,.0150,.0170],20); o.rohr('kunst',[C+[0,-.021,0],C+[0,.021,0]],.0205,22,glatt=False)
    for sg in(1,-1):
        B=[C,C+[0,sg*.09,0],(.418,sg*.165,.906),(.440,sg*.198,.908),(.490,sg*.208,.900),(.512,sg*.211,.862),(.500,sg*.215,.812),(.455,sg*.219,.778),(.395,sg*.223,.772)]; o.rohr('kunst',B[:3],.0135,16); o.rohr('band',B[1:],.0162,16,schritt=60); o.dreh('dunkelmetall',[(0,.004),(.014,.004),(.0165,0)],14,achse='x',mitte=(.392,sg*.223,.772))
        g=[((.452,sg*.206,.906),.018,.018),((.485,sg*.208,.918),.0175,.024),((.515,sg*.208,.926),.0165,.024),((.540,sg*.207,.940),.0155,.025),((.556,sg*.206,.956),.012,.022),((.562,sg*.206,.964),.005,.010)]
        o.loft('gummiglatt',[np.array(c)+np.c_[ellipse(1,1,22,2.4)[:,1]*h*np.array([[.0]]) if False else np.zeros(22),ellipse(a,1,22,2.4)[:,0],ellipse(1,h,22,2.4)[:,1]] for c,a,h in g],schritt=20,winkel=80)
        o.rohr('dunkelmetall',[(.540,sg*.206,.928),(.556,sg*.207,.900),(.556,sg*.209,.855),(.540,sg*.213,.810),(.536,sg*.215,.795)],[.007,.0085,.0075,.006,.004],10,oval=(1.35,.55))
        o.rohr('kunst',[(.470,sg*.196,.905),(.47,sg*.13,.925),(.44,sg*.05,.87),KU+[.020,sg*.030,.03],K-ACHSE*.06+[.02,sg*.030 if sg>0 else .012,0]] if sg>0 else [(.470,sg*.196,.905),(.47,sg*.13,.93),(.43,sg*.04,.875),KO+[.028,-.012,-.05]],.0026,7)
    o.quader('kunst',C+[.052,0,.012],(.080,.050,.014),.005,R=drehM([0,1,0],-.12)); o.quader('anzeige',C+[.052,0,.0195],(.060,.038,.002),.0008,R=drehM([0,1,0],-.12)); o.rohr('kunst',[C+[.0,0,-.010],C+[.052,0,.004]],.007,10)
    o.rohr('kunst',[C+[.030,0,-.028],C+[.078,0,-.030]],.0150,20,glatt=False); o.dreh('licht',[(0,.004),(.010,.003),(.0135,0)],18,achse='x',mitte=C+[.079,0,-.030]); 
    return o.fertig()
def kurbelbau():
    o=Netz(); o.dreh('dunkelmetall',[(0,-.075),(.011,-.075),(.012,-.07),(.012,.07),(.011,.075),(0,.075)],20)
    o.platte('dunkelmetall',zahnkranz(42,.0865),.0022,t=(0,-.047,0),loecher=[kreis(.068,60)])
    for i in range(4): a=i*np.pi/2+.6; o.rohr('dunkelmetall',[(0,-.052,0),(.045*np.cos(a),-.050,.045*np.sin(a)),(.071*np.cos(a),-.047,.071*np.sin(a))],[.015,.009,.007],10,oval=(.55,1.2))
    for sg in(1,-1):
        z=sg*.172; o.rohr('dunkelmetall',[(0,sg*.066,0),(0,sg*.074,z*.35),(0,sg*.078,z*.75),(0,sg*.079,z)],[.0165,.0125,.0115,.0125],16,oval=(.62,1.1) if True else None)
        o.rohr('stahl',[(0,sg*.078,z),(0,sg*.142,z)],.0065,12,glatt=False)
    return o.fertig()
def pedal(): 
    o=Netz(); o.quader('kunst',(0,0,0),(.066,.058,.013),.004); o.quader('dunkelmetall',(.022,0,.0072),(.016,.044,.004),.001); o.rohr('dunkelmetall',[(0,-.033,0),(0,.033,0)],.0082,12,glatt=False); return o.fertig()
KURB=.172; PY=.118; FD=np.array([-.135,0,.092]) # Knoechel relativ zur Pedalachse
def velofahrer():
    v,mt=zieh_an([(oberteil(.62),'trikot',.007,26,.0045),(hose(.555),'velohose',.004,10,0),(HANDS,'handschuh',.0015,2,0),(lambda v:(v[:,2]<.19+1e-4)&(v[:,2]>.06),'socke',.002,2,0)])
    fz=BB+np.array([0,PY,0])+FD
    M,inf=pose((-.222,0,1.028),51*RAD,nacken=-.88,hand=(.447,.214,.972),ellb=(-.35,.55,-.8),fuss=fz,knie=(1,-.02,.25),handR=((.93,-.10,-.36),(.30,.42,1)),fussR=(1,.05,-.10),griff=(.75,1.15,.7),daumen=.35)
    # Beine beweglich: Gruppen 0 Rumpf, 1/2/3 links Ober/Unter/Fuss, 4/5/6 rechts
    gr=np.zeros((len(V),2)); 
    for sd,b in(('.L',0),('.R',3)):
        se=V[:,1]*(1 if b==0 else -1)>=-.02; w=[GW[:,[i for k,i in BI.items() if k.endswith(sd) and k.startswith(n)]].sum(1) for n in(('upperleg',),('lowerleg',),('foot','toe'))]; W3=np.stack(w,1); g0=np.clip(1-W3.sum(1),0,1); A=np.c_[g0,W3]; paar=np.argmax(A[:,:-1]+A[:,1:],1); ge=A[np.arange(len(V)),paar+1]/np.maximum(A[np.arange(len(V)),paar]+A[np.arange(len(V)),paar+1],1e-6); m=se&(W3.sum(1)>.01); gr[m,0]=(paar+(b if b==0 else 0))[m]+(3 if b else 0); gr[m,1]=ge[m]
    # Paarnummern: 0:(0,1) 1:(1,2) 2:(2,3) 3:(0,4) 4:(4,5) 5:(5,6)
    k=in_netz(v,mt,FUSSWEG(),M=M,g=gr)
    def dazu(n,X,sg): n.g[:]=[2 if sg>0 else 5,1]; k.netz(n,X[:3,:3],X[:3,3])
    schuhe(k,M,bg=dazu); H=M['head']; kp=Netz(); 
    for t in(velohelm(),brille()): kp.netz(t,H[:3,:3],H[:3,3])
    return k.fertig(),kp.fertig(),inf,M
def alles():
    k,kp,inf,M=velofahrer(); return dict(rumpf=rahmenbau(),gabel=gabelbau(),radV=rad(),radH=rad(vorn=False),kurbel=kurbelbau(),pedal=pedal(),mensch=k,kopf=kp),inf
if __name__=='__main__':
    import time; t=time.time(); T,inf=alles(); I=np.eye(3); g=zusammen([(T['rumpf'],I,(0,0,0)),(T['gabel'],I,(0,0,0)),(T['radV'],I,VA),(T['radH'],I,HA),(T['kurbel'],drehM([0,1,0],np.pi/2),BB),(T['pedal'],I,BB+[KURB,.115,0]),(T['pedal'],I,BB+[-KURB,-.115,0]),(T['mensch'],I,(0,0,0)),(T['kopf'],I,(0,0,0))]); print({k:len(x.f) for k,x in T.items()},len(g.f),round(time.time()-t,1)); a=ao(g,boden=0)
    b=[bild(g,'k.png',c,z,f,W=900,H=700,AO=a) for c,z,f in (((2.4,-3.2,1.5),(.05,0,.78),30),((-2.6,-1.9,1.7),(.0,0,.8),32))]; cv2.imwrite('x.png',np.hstack(b)[...,::-1])
    b=[bild(g,'k.png',c,z,f,W=900,H=600,AO=a) for c,z,f in (((.2,-1.7,.75),(-.2,0,.42),34),((1.3,-.9,1.35),(.42,0,.95),32))]; cv2.imwrite('y.png',np.hstack(b)[...,::-1])
