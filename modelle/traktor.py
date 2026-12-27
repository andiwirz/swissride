from toeff import *
XVA=np.array([1.42,0,.60]); XHA=np.array([-.86,0,.86]); XSV,XSH=.86,.88
def ackerrad(R,b,rf,stollen,sg,vorn):
    """sg: Aussenseite +y"""
    o=Netz(); h=b/2; hs=.050 if not vorn else .038; Ri=R-hs; pr=[(rf+.012,-h*.66),(rf+.04,-h*.80),(rf+(Ri-rf)*.45,-h*.985),(Ri-.055,-h*.97),(Ri-.018,-h*.88),(Ri-.004,-h*.62),(Ri,0)]; pr=pr+[(r,-y) for r,y in pr[::-1][1:]]; t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.array(pr),axis=0),axis=1))]; C=CubicSpline(t,np.array(pr))(np.linspace(0,t[-1],40)); o.dreh('gummi',C,88,winkel=70)
    for i in range(stollen):
        for d in(1,-1): # Stollen: von der Mitte schraeg nach aussen, in Pfeilform
            a0=(i+(.5 if d<0 else 0))/stollen*2*np.pi; S=[]
            for k,(y,da,ho,br) in enumerate(((-.10,.0,.0,.040),(.10,.045,0,.042),(.45,.135,0,.044),(.80,.215,-.004,.048),(.97,.255,-.030,.050),(1.015,.275,-.085,.046))):
                a=a0-da*(1.0 if not vorn else 1.25); yy=d*y*h; r1=R+ho; r0=r1-hs*1.35 if y<.9 else r1-.030; w0=br*(.72 if not vorn else .62); q=[]
                for w,r in ((-w0*.62,r0),(-w0*.44,r1),(w0*.44,r1),(w0*.62,r0)): aa=a+w/R; q.append([r*np.cos(aa),yy,r*np.sin(aa)])
                S.append(q)
            o.loft('gummi',S,winkel=32)
    m='silberlack'; o.dreh(m,[(rf+.030,h*.70),(rf+.032,h*.735),(rf+.012,h*.74),(rf+.004,h*.62),(rf-.018,h*.55),(rf-.030,h*.30),(rf-.045,h*.12),(rf*.62,h*.05),(rf*.50,h*.16),(rf*.42,h*.18),(0,h*.18)][::-1],72,winkel=28); o.dreh(m,[(0,-h*.10),(rf*.6,-h*.12),(rf-.045,-h*.02),(rf-.022,-h*.50),(rf+.004,-h*.62),(rf+.012,-h*.74),(rf+.032,-h*.735),(rf+.030,-h*.70)][::-1][::-1],72,winkel=28)
    o.dreh('dunkelmetall',[(0,h*.42),(rf*.20,h*.42),(rf*.24,h*.38),(rf*.26,h*.18)][::-1][::-1][::-1],36,winkel=28)
    for i in range(8): a=i/8*2*np.pi; c=(rf*.36*np.cos(a),h*.18,rf*.36*np.sin(a)); o.dreh('stahl',[(.017,0),(.017,.018),(.010,.022),(.010,.034),(0,.034)],6,mitte=c,winkel=20)
    for i in range(8): a=(i+.5)/8*2*np.pi; o.platte('matt',ellipse(rf*.085,rf*.055,16),.004,t=(rf*.74*np.cos(a),h*.092,rf*.74*np.sin(a)),R=drehM([0,1,0],-a+np.pi/2))
    if sg<0: o.fertig(); z=Netz(); z.netz(o,sk=(1,-1,1)); return z.fertig()
    return o.fertig()
def rundkasten(b,h,n=44,p=4.): return ellipse(b,h,n,p)
def traktorbau():
    o=Netz(); g='gruenlack'
    # Haube
    X=[]
    for x,b,z0,z1,p in ((.30,.345,1.02,1.700,5),(.60,.340,1.00,1.690,5),(1.00,.330,.98,1.655,5),(1.40,.318,.965,1.595,4.6),(1.72,.300,.955,1.520,4.2),(1.90,.280,.955,1.440,3.8),(1.985,.245,.965,1.350,3.4),(2.015,.190,.985,1.260,3)): 
        e=ellipse(1,1,64,p); y=e[:,0]*b*(1-.10*np.clip(e[:,1],0,1)**2); X.append(np.c_[np.full(64,x)-.02*(e[:,1]>0)*0,y,(z0+z1)/2+e[:,1]*(z1-z0)/2])
    o.loft(g,X,schritt=46,winkel=42)
    for sg in(1,-1):
        for (x0,x1,z0,z1,n) in ((.52,.98,1.14,1.46,11),(1.08,1.56,1.12,1.42,10)): # Lueftungsgitter
            o.loft('matt',[np.array([[x,sg*(yb+.0055),z] for z in np.linspace(z0,z1-.10*(x-x0),6)]+[[x,sg*(yb-.02),z] for z in np.linspace(z1-.10*(x-x0),z0,6)]) for x in np.linspace(x0,x1,7) for yb in [np.interp(x,[.30,1.0,1.40,1.72],[.345,.331,.319,.301])]],winkel=30)
            for i in range(n): z=z0+.02+(z1-z0-.055)*i/(n-1); o.rohr('kunst',[(x,sg*(np.interp(x,[.30,1.0,1.40,1.72],[.345,.331,.319,.301])+.007),z-.10*(x-x0)*i/n) for x in (x0+.012,(x0+x1)/2,x1-.012)],.0065,6,glatt=False,oval=(.7,1.1))
        o.rohr('silberlack',[(x,sg*(y+.004),z) for x,y,z in ((.34,.343,1.515),(1.0,.325,1.500),(1.5,.308,1.455),(1.80,.286,1.395))],.010,8,oval=(.35,1.4))
        # Scheinwerfer
        o.loft('kunst',[np.array([1.925-.10*t_,sg*(.165+.055*t_),1.300]) + np.c_[np.zeros(24)+.0,ellipse(.082,1,24,3.5)[:,0],ellipse(1,.050,24,3.5)[:,1]]@drehM([0,0,1],-sg*.48).T for t_ in (-.70,.6)],winkel=40)
        for k in(-1,1): Rl=drehM([0,0,1],sg*.48); c_=np.array([1.998,sg*.128,1.300])+Rl@np.array([.004,k*.036,0]); L_=Netz().dreh('reflektor',[(0,-.006),(.022,.0),(.031,.010)],24,achse='x').dreh('licht',[(0,.006),(.012,.004),(.016,-.004)],18,achse='x').dreh('glas',[(0,.016),(.020,.014),(.033,.008)],24,achse='x',winkel=80).fertig(); o.netz(L_,Rl,c_)
    # Frontgrill
    for i in range(9): z=1.02+i*.022; o.rohr('kunst',[(1.955,-.19,z),(2.022,-.09,z),(2.034,0,z),(2.022,.09,z),(1.955,.19,z)],.007,8)
    # Motor, Getriebe, Rahmen
    o.quader('dunkelmetall',(1.05,0,.86),(1.10,.42,.34),.05); o.quader('guss',(.98,0,.70),(.90,.34,.20),.05); o.quader('dunkelmetall',(.10,0,.80),(1.10,.46,.44),.08); o.quader('dunkelmetall',(-.72,0,.86),(.80,.52,.52),.10)
    for sg in(1,-1):
        o.quader('dunkelmetall',(1.45,sg*.235,.80),(.95,.045,.16),.015); o.rohr('dunkelmetall',[(-.86,sg*.24,.86),(-.86,sg*.44,.86),(-.86,sg*.72,.86)],[.19,.135,.125],28,glatt=False)
        for i in range(3): o.dreh('stahl',[(0,.02),(.035,.02),(.04,.012),(.04,-.01)] if sg>0 else [(.04,.01),(.04,-.012),(.035,-.02),(0,-.02)],16,mitte=(.62+.33*i,sg*.218,.78))
        # Vorderachse
        o.rohr('dunkelmetall',[(1.42,sg*.06,.55),(1.42,sg*.40,.56),(1.42,sg*.60,.59)],[.085,.070,.085],20); o.rohr('dunkelmetall',[(1.42,sg*.62,.44),(1.42,sg*.62,.76)],.055,18,glatt=False); o.rohr('chrom',[(1.27,sg*.18,.56),(1.27,sg*.44,.56)],.018,12,glatt=False); o.rohr('dunkelmetall',[(1.27,sg*.05,.56),(1.27,sg*.24,.56)],.034,16,glatt=False); o.rohr('stahl',[(1.27,sg*.44,.56),(1.30,sg*.62,.57)],.018,10,glatt=False)
    o.quader('dunkelmetall',(1.42,0,.56),(.26,.22,.20),.05)
    # Frontgewicht
    for i in range(8): o.platte(g if i in(0,7) else 'dunkelmetall',[(2.03,.66),(2.03,1.0),(2.10,1.02),(2.26,.98),(2.29,.78),(2.24,.66)],.066,t=(0,-.252+i*.072,0),fase=.012)
    o.quader('dunkelmetall',(1.98,0,.80),(.14,.50,.10),.02)
    # Tank und Aufstieg links/rechts
    for sg in(1,-1):
        o.quader('kunst',(.12,sg*.48,.80),(.86,.34,.44),.08) if sg<0 else o.quader('kunst',(.36,sg*.46,.84),(.42,.30,.36),.07)
        for k,z in enumerate((.48,.74,.98)): o.quader('dunkelmetall',(-.02 if sg>0 else .02,sg*(.80-.05*k),z),(.30,.17,.022),.006); [o.quader('dunkelmetall',((-.02 if sg>0 else .02)+dx,sg*(.80-.05*k),z+.014),(.02,.15,.010),.003,1) for dx in(-.10,-.05,0,.05,.10)]
        for dx in(-.155,.155): o.rohr('dunkelmetall',[((-.02 if sg>0 else .02)+dx,sg*.80,.46),((-.02 if sg>0 else .02)+dx,sg*.69,1.02)],.014,8,glatt=False)
    # Kabine
    o.quader(g,(-.50,0,1.06),(1.62,1.16,.12),.04); 
    zf,zd=1.10,2.60; P={'A':((.26,.56,1.14),(.06,.55,2.58)),'B':((-.50,.62,1.12),(-.52,.60,2.60)),'C':((-1.22,.58,1.50),(-1.20,.57,2.58))}
    for sg in(1,-1):
        for k,(a,b) in P.items(): a,b=np.array(a)*[1,sg,1],np.array(b)*[1,sg,1]; o.rohr('kunst',[a,(a+b)/2+[0,sg*.014,0],b],[.034,.030,.034],14,oval=(1.0,.9))
        o.rohr('kunst',[(.26,sg*.56,1.14),(-.12,sg*.60,1.13),(-.50,sg*.62,1.12)],.024,10); 
        # Scheiben: seitlich gewoelbt
        def sch(p00,p10,p01,p11,w,n=8): 
            q=np.linspace(0,1,n); G=np.array([[ (np.array(p00)*(1-u)+np.array(p10)*u)*(1-v)+(np.array(p01)*(1-u)+np.array(p11)*u)*v+np.array([0,sg*w,0])*4*(u*(1-u)*.5+v*(1-v)*.5) for u in q] for v in q]); return G
        G=sch((.24,sg*.575,1.16),(-.49,sg*.632,1.16),(.055,sg*.565,2.55),(-.505,sg*.612,2.55),.020); o.dazu(G.reshape(-1,3),gitter(8,8),'glas',winkel=180)
        G=sch((-.52,sg*.630,1.52),(-1.20,sg*.592,1.54),(-.525,sg*.612,2.55),(-1.19,sg*.582,2.54),.014); o.dazu(G.reshape(-1,3),gitter(8,8),'glas',winkel=180)
        o.quader('kunst',(-.40,sg*.655,1.62),(.12,.03,.03),.010)
        # Spiegel
        o.rohr('kunst',[(.14,sg*.57,2.30),(.22,sg*.80,2.34),(.20,sg*.96,2.28)],.012,10); o.quader('kunst',(.205,sg*1.00,2.12),(.05,.20,.34),.03); o.quader('spiegel',(.178,sg*1.00,2.12),(.004,.17,.30),.02)
    q=np.linspace(-1,1,14); r=np.linspace(0,1,8)
    G=np.array([[(.255-.20*v+.060*(1-u*u),u*.545,1.36+1.19*v) for u in q] for v in r]); o.dazu(G.reshape(-1,3),gitter(8,14),'glas',winkel=180); G=np.array([[(-1.215+.02*v-.035*(1-u*u),u*.565,1.56+.98*v) for u in q] for v in r]); o.dazu(G.reshape(-1,3),gitter(8,14),'glas',winkel=180)
    o.rohr('kunst',[(-1.22,-.58,1.52),(-1.25,0,1.52),(-1.22,.58,1.52)],.026,10); o.rohr('kunst',[(.265,-.55,1.34),(.32,0,1.34),(.265,.55,1.34)],.024,10); o.quader('kunst',(.27,0,1.23),(.05,1.06,.20),.02); o.rohr('kunst',[(.325,-.06,1.36),(.27,.20,1.75)],.007,8,glatt=False,oval=(1,.6)); o.rohr('gummiglatt',[(.345,.02,1.40),(.235,.34,1.98)],.006,6,glatt=False)
    o.loft('silberlack',[np.c_[-.56+e[:,:1]*.86*k,e[:,1:]*.72*k,np.full((56,1),z)+.0*e[:,:1]] for z,k in ((2.565,.90),(2.585,.97),(2.62,1.0),(2.665,1.0),(2.70,.975),(2.722,.90),(2.735,.70),(2.738,.35)) for e in [ellipse(1,1,56,5)]],winkel=50); o.quader('kunst',(-.56,0,2.562),(1.44,1.20,.03),.012)
    for x,y in ((.265,.50),(.265,-.50),(.27,.24),(.27,-.24),(-1.40,.50),(-1.40,-.50)):
        s_=1 if x>0 else -1; o.quader('kunst',(x,y,2.625),(.06,.13,.075),.012); o.quader('licht' if x>0 else 'reflektor',(x+s_*.030,y,2.625),(.006,.105,.052),.003)
    o.dreh('kunst',[(0,.0),(.055,0),(.055,.03),(0,.03)],24,achse='z',mitte=(-1.05,.50,2.73)); o.dreh('orange',[(.048,.03),(.048,.11),(.036,.135),(0,.14)],24,achse='z',mitte=(-1.05,.50,2.73),winkel=60)
    # Kotfluegel
    for sg in(1,-1):
        an=np.linspace(np.radians(4),np.radians(172),40); R_=.965
        o.loft(g,[np.array([XHA*[1,0,1]+np.array([(R_+dr)*np.cos(a)*1.0,sg*y,(R_+dr)*np.sin(a)*.97]) for y,dr in ((.52,-.02),(.53,.012),(.62,.022),(.90,.022),(1.10,.016),(1.165,-.006),(1.170,-.055),(1.155,-.055),(1.150,-.018),(1.09,.000),(.90,.006),(.62,.006),(.545,-.004),(.535,-.02))]) for a in an],winkel=35)
        V_=[]; Fl=np.array([XHA*[1,0,1]+np.array([R_*np.cos(a),0,R_*np.sin(a)*.97]) for a in an]); W_=Fl.copy(); W_[:,2]=np.maximum(1.06,np.minimum(Fl[:,2]-.02,1.12)); W_=Fl*[1,0,0]*.86+[ -.12,0,0]+np.c_[0*an,0*an,np.full(len(an),1.05)]; o.dazu(np.r_[Fl+[0,sg*.525,0],W_+[0,sg*.545,0]],gitter(2,40),g,winkel=60)
        o.quader('kunst',(-1.795,sg*.90,1.30),(.05,.30,.13),.02); o.quader('ruecklicht',(-1.822,sg*.84,1.30),(.012,.14,.10),.008); o.quader('blinker',(-1.822,sg*.975,1.30),(.012,.10,.10),.008); o.quader('blinker',(.115,sg*1.02,1.30),(.03,.09,.05),.01)
    # Auspuff und Luftansaugung am A-Holm
    o.rohr('kunst',[(.36,-.52,1.05),(.36,-.52,1.30),(.33,-.52,1.80)],[.075,.080,.075],22,glatt=False); o.rohr('stahl',[(.33,-.52,1.78),(.24,-.52,2.40),(.20,-.52,2.72),(.13,-.52,2.80)],.038,18); 
    # Heck: Dreipunkt, Zapfwelle, Kugelkopf, Kontrollschild
    for sg in(1,-1): o.rohr('dunkelmetall',[(-1.05,sg*.28,.66),(-1.55,sg*.40,.58),(-1.92,sg*.42,.60)],[.035,.030,.034],12,oval=(.6,1.3)); o.kugel('stahl',(-1.93,sg*.42,.60),.045,12); o.rohr('chrom',[(-1.55,sg*.40,.60),(-1.38,sg*.38,.98)],.020,12,glatt=False); o.rohr('dunkelmetall',[(-1.45,sg*.39,.82),(-1.34,sg*.37,1.10)],.034,14,glatt=False); o.rohr('dunkelmetall',[(-1.10,sg*.34,1.13),(-1.36,sg*.37,1.10)],.032,12,glatt=False)
    o.rohr('stahl',[(-1.12,0,.98),(-1.55,0,1.02)],.026,14,glatt=False); o.rohr('stahl',[(-1.10,0,.72),(-1.26,0,.72)],.026,12,glatt=False); o.quader('dunkelmetall',(-1.20,0,.46),(.42,.16,.09),.02); o.quader('dunkelmetall',(-1.14,0,.90),(.06,.50,.36),.03); o.quader('schild',(-1.33,.0,1.36),(.006,.30,.13),.004)
    for y in(-.18,-.10,.10,.18): o.rohr('chrom',[(-1.16,y,1.02),(-1.22,y,1.02)],.017,10,glatt=False)
    # Innenraum
    o.quader('kunst',(.12,0,1.30),(.20,.40,.42),.06); o.quader('kunst',(.08,0,1.60),(.16,.36,.16),.05,R=drehM([0,1,0],-.5)); o.quader('anzeige',(.02,0,1.645),(.006,.26,.09),.002,R=drehM([0,1,0],-.5)); o.rohr('kunst',[(.10,0,1.45),(-.07,0,1.705)],.030,14,glatt=False)
    o.quader('kunst',(-.62,0,1.22),(.34,.34,.22),.05); 
    o.loft('sitz',[np.c_[-.60+e[:,:1]*.255*k,e[:,1:]*.255*k,np.full((40,1),z)] for z,k in ((1.36,.86),(1.375,.95),(1.41,1.),(1.45,.99),(1.475,.90),(1.482,.6)) for e in [ellipse(1,1,40,4)]],winkel=70)
    Rr=drehM([0,1,0],-.16); lh=Netz().loft('sitz',[np.c_[e[:,:1]*.055*k,e[:,1:]*.245*k*w,np.full((40,1),z)] for z,k,w in ((0,.7,.9),(.03,1,1),(.25,1.,1.02),(.45,.95,.92),(.58,.8,.74),(.62,.5,.6)) for e in [ellipse(1,1,40,3.5)]],schritt=24,winkel=80).fertig(); o.netz(lh,Rr,(-.835,0,1.46)); 
    for sg in(1,-1): o.quader('sitz',(-.62,sg*.31,1.66),(.30,.07,.05),.02)
    o.quader('kunst',(-.50,-.42,1.42),(.60,.14,.46),.05); 
    for i in range(4): o.rohr('kunst',[(-.38+.05*i,-.41,1.64),(-.36+.05*i,-.41,1.74)],[.006,.012],8,glatt=False)
    return o.fertig()
LRT=drehM([0,1,0],-.62)
def lenkrad(R=.195,m='kunst'):
    o=Netz(); t=np.linspace(0,2*np.pi,49); o.rohr(m,np.c_[R*np.cos(t),R*np.sin(t),0*t],.0145,12,glatt=False,kappe=False)
    for a in(np.pi/2,-np.pi/2+.5,-np.pi/2-.5): o.rohr(m,[(0,0,-.025),(R*np.cos(a),R*np.sin(a),0)],[.018,.012],8,glatt=False,oval=(1.3,.6))
    o.dreh(m,[(0,-.012),(.045,-.014),(.052,-.03),(.03,-.06)],24,achse='z'); return o.fertig()
def traktorfahrer():
    v,mt=zieh_an([(oberteil(1.9),'karo',.012,22,.008),(hose(.105),'latz',.014,16,.007),(lambda v:(ARM<=-1)&(v[:,2]>.945-1e-4)&(v[:,2]<1.33+1e-4)&(v[:,0]>-.2),'latz',.004,2,0)])
    c0=np.array([-.075,0,1.712]); P=lambda a:c0+LRT@np.array([.195*np.cos(a),.195*np.sin(a),.0])
    h=P(1.95); hd=h+np.array([-.062,.018,.030]); M,inf=pose((-.640,0,1.575),-.10,nacken=.05,hand=tuple(hd),ellb=(-.35,.55,-1),fuss=(-.045,.165,1.215),knie=(.3,.15,1),handR=((.86,-.30,.10),(-.1,.45,1)),fussR=(1,.10,.12),griff=(1.1,1.2,.8),daumen=.6,ruecken=(.05,.05,.04,.03,.02))
    k=in_netz(v,mt,FUSSWEG(),M=M); schuhe(k,M,m='leder2',hoch=.13,dick=1.08); H=M['head']; kp=Netz(); kp.netz(muetze('latz'),H[:3,:3],H[:3,3])
    # Kopf vom Koerper trennen
    return trenne(k,kp,M,mt,v)
def trenne(k,kp,M,mt,v,haar=False):
    """Kopfteil (ab Hals) in eigenes Netz, damit die Sicht des Fahrers frei bleibt"""
    ob=(V[KOERPER][:,:,2].mean(1)>1.545)&(ARM[KOERPER].max(1)<=-1); k2=in_netz(v,mt,FUSSWEG()|ob,M=M); a=in_netz(v,mt,~ob,M=M); augen(a,M); kp.netz(a); k2.fertig(); return k2,kp.fertig()
def drohne():
    o=Netz(); o.loft('graulack',[np.c_[np.full(36,x),ellipse(b,1,36,3)[:,0],z+ellipse(1,h,36,3)[:,1]] for x,b,z,h in ((-.205,.020,.150,.012),(-.200,.045,.150,.028),(-.15,.062,.152,.040),(-.02,.066,.154,.045),(.10,.062,.150,.042),(.165,.048,.144,.032),(.185,.025,.142,.016))],schritt=36,winkel=80)
    o.loft('kunst',[np.c_[np.full(24,x),ellipse(b,1,24,3.4)[:,0],z+ellipse(1,h,24,3.4)[:,1]] for x,b,z,h in ((-.215,.03,.182,.010),(-.20,.046,.186,.018),(-.10,.048,.192,.020),(.02,.046,.192,.016),(.05,.035,.188,.008))],schritt=20,winkel=80)
    for sg in(1,-1): o.kugel('glasdunkel' if False else 'visier',(.176,sg*.026,.152),(.012,.013,.013),14); o.rohr('kunst',[(-.12,sg*.063,.16),(.09,sg*.063,.158)],.006,8,glatt=False)
    for i in range(4): o.quader('ruecklicht',(-.209,-.018+.012*i,.150),(.004,.007,.006),.001,1)
    # Kardan und Kamera
    o.rohr('kunst',[(.145,0,.118),(.150,0,.095),(.150,.034,.090),(.158,.036,.062)],.0075,12); o.quader('kunst',(.172,0,.066),(.044,.050,.042),.012); o.dreh('dunkelmetall',[(0,-.0),(.017,0),(.018,.010),(.015,.014)][::1],28,achse='x',mitte=(.194,0,.066)); o.dreh('visier',[(0,.016),(.010,.0145),(.015,.012)],24,achse='x',mitte=(.194,0,.066))
    K={}
    for i,(x,y) in enumerate(((.20,.235),(.20,-.235),(-.20,.225),(-.20,-.225))):
        zz=.150 if x>0 else .172; o.loft('graulack',[ (lambda e:np.array([x*.42,y*.18,.152])*(1-t)+np.array([x,y,zz])*t+e[:,:1]*nz(np.array([-y,x,0]))*b+[0,0,1]*e[:,1:]*h)(ellipse(1,1,22,2.6)) for t,b,h in ((0,.026,.022),(.25,.017,.017),(.8,.012,.013),(1.0,.014,.013))],schritt=16,winkel=80)
        o.dreh('dunkelmetall',[(.019,-.022),(.020,.006),(.019,.024),(.012,.028),(0,.028)],28,achse='z',mitte=(x,y,zz)); o.dreh('graulack',[(0,-.036),(.012,-.036),(.021,-.028),(.021,-.010)],28,achse='z',mitte=(x,y,zz))
        if x>0: o.rohr('kunst',[(x,y,zz-.03),(x+.004,y*1.01,.085),(x+.007,y*1.02,.045)],[.010,.007,.008],10,oval=(1,.6))
        o.dreh('licht' if x>0 else 'ruecklicht',[(0,-.040),(.007,-.038),(.009,-.034)],14,achse='z',mitte=(x,y,zz))
        r=Netz(); dr=1 if i in(0,3) else -1
        for s0 in(0,np.pi):
            S=[]
            for u in np.linspace(.0,1,16): R_=.012+.142*u; ch=.010+.017*np.sin(np.clip(u*1.15+.10,0,1)*np.pi)**.7*(1-.35*u); tw=.42-.30*u; e=ellipse(1,1,12,2); q=np.c_[np.full(12,R_),e[:,0]*ch*np.cos(tw)-e[:,1]*.0011*np.sin(tw)-.004*u,(e[:,0]*ch*np.sin(tw)+e[:,1]*.0011*np.cos(tw))*1.0]; q[:,1]*=dr; S.append(q@drehM([0,0,1],s0).T)
            r.loft('kunst',S,winkel=70); r.loft('orange' if False else 'silberlack',[q*[1,1,1]+[0,0,0] for q in S[-2:]],winkel=70)
        r.dreh('dunkelmetall',[(0,.008),(.009,.007),(.012,.002),(.012,-.006)],20,achse='z'); K['rotor%d'%i]=r.fertig(); K['p%d'%i]=np.array([x,y,zz+.034])
    return o.fertig(),K
def alles_x():
    k,kp=traktorfahrer(); return dict(rumpf=traktorbau(),lenk=lenkrad(),radVL=ackerrad(.60,.38,.31,17,1,True),radVR=ackerrad(.60,.38,.31,17,-1,True),radHL=ackerrad(.86,.52,.46,20,1,False),radHR=ackerrad(.86,.52,.46,20,-1,False),mensch=k,kopf=kp)
if __name__=='__main__':
    T=alles_x(); I=np.eye(3); s=np.array([0,1,0]); g=zusammen([(T['rumpf'],I,(0,0,0)),(T['lenk'],LRT,(-.075,0,1.712)),(T['radVL'],I,XVA+s*XSV),(T['radVR'],I,XVA-s*XSV),(T['radHL'],I,XHA+s*XSH),(T['radHR'],I,XHA-s*XSH),(T['mensch'],I,(0,0,0)),(T['kopf'],I,(0,0,0))]); print({k:len(x.f) for k,x in T.items()},len(g.f)); a=ao(g,boden=0,weit=1.2)
    b=[bild(g,'k.png',(6.2,-6.2,2.9),(.2,0,1.25),32,W=900,H=700,AO=a),bild(g,'k.png',(-6.4,4.6,3.3),(.1,0,1.25),32,W=900,H=700,AO=a)]; cv2.imwrite('x.png',np.hstack(b)[...,::-1])
    o,K=drohne(); d=zusammen([(o,I,(0,0,0))]+[(K['rotor%d'%i],drehM([0,0,1],i*.7),K['p%d'%i]) for i in range(4)]); print('Drohne',len(d.f)); a=ao(d,boden=None,weit=.3)
    T=alles_t()[0]; m=zusammen([(T['rumpf'],I,(0,0,0)),(T['gabel'],I,(0,0,0)),(T['radV'],I,TVA),(T['radH'],I,THA),(T['mensch'],I,(0,0,0)),(T['kopf'],I,(0,0,0))]); a2=ao(m,boden=0)
    b=[bild(d,'k.png',(.95,-.85,.62),(0,0,.12),32,W=900,H=600,AO=a),bild(m,'k.png',(2.6,-2.6,1.5),(.05,0,.80),32,W=900,H=600,AO=a2)]; cv2.imwrite('y.png',np.hstack(b)[...,::-1])
