from velo import *
def sperre(p0,p1,ab=.0): pass
def torus_rad(R,b,flach,felge,n=96,speichen=5,m='schwarzlack',nabe=.045,vorn=True):
    """Motorradrad: R aussen, b Reifenbreite, felge Radius Felgenhorn"""
    o=Netz(); t=np.linspace(-1.,1.,33); prof=[]
    for a in t: w=a*2.15; prof.append((R-(1-np.cos(np.clip(w,-1.45,1.45)))*b*.56-np.maximum(np.abs(w)-1.45,0)*.055,np.sin(np.clip(w,-1.5,1.5))*b/2*(1-np.maximum(np.abs(w)-1.45,0)*.22)))
    prof=[(felge+.004,prof[0][1]*.92)]+prof+[(felge+.004,prof[-1][1]*.92)]; o.dreh('gummi',prof,n,winkel=70)
    h=b*.40; o.dreh(m,[(felge+.010,-h),(felge+.010,-h+.006),(felge-.004,-h+.012),(felge-.016,-h*.55),(felge-.022,0),(felge-.016,h*.55),(felge-.004,h-.012),(felge+.010,h-.006),(felge+.010,h)],n,winkel=30); o.dreh(m,[(felge+.010,h),(felge-.012,h-.010),(felge-.030,h*.5),(felge-.034,0),(felge-.030,-h*.5),(felge-.012,-h+.010),(felge+.010,-h)],n,winkel=30)
    for i in range(speichen):
        for d in(-1,1): a=i/speichen*2*np.pi+d*.17; b0=i/speichen*2*np.pi+d*.30; o.rohr(m,[(nabe*.8*np.cos(b0),0,nabe*.8*np.sin(b0)),((nabe+felge)*.5*np.cos(a+.0),0,(nabe+felge)*.5*np.sin(a)),((felge-.026)*np.cos(a-d*.02),0,(felge-.026)*np.sin(a-d*.02))],[.017,.0125,.0165],12,oval=(1.35 if vorn else 1.7,.72))
    o.dreh(m,[(0,-b*.36),(nabe*.62,-b*.36),(nabe*.7,-b*.30),(nabe,-b*.12),(nabe,b*.12),(nabe*.7,b*.30),(nabe*.62,b*.36),(0,b*.36)],36); o.rohr('stahl',[(0,-b*.62,0),(0,b*.62,0)],.013,18,glatt=False)
    return o
def vorderrad():
    o=torus_rad(.302,.120,0,.222); 
    for sg in(1,-1): bremsscheibe(o,'stahl',.158,.036,sg*.070,.0045,30,0); o.platte('gold',kreis(.121,48),.005,t=(0,sg*.068,0),loecher=[kreis(.040,24)]+[ellipse(.018,.024,14)@np.array([[np.cos(a),np.sin(a)],[-np.sin(a),np.cos(a)]])+[.082*np.cos(a),.082*np.sin(a)] for a in np.linspace(0,2*np.pi,8,endpoint=False)],fase=.001)
    return o.fertig()
def hinterrad():
    o=torus_rad(.318,.178,0,.222,vorn=False); bremsscheibe(o,'stahl',.112,.030,-.082,.0045,20,0); o.platte('stahl',kreis(.084,40),.004,t=(0,-.080,0),loecher=[kreis(.030,20)])
    o.platte('dunkelmetall',zahnkranz(43,.112,.008),.006,t=(0,.092,0),loecher=[kreis(.030,20)]+[kreis(.015,12,(.068*np.cos(a),.068*np.sin(a))) for a in np.linspace(0,2*np.pi,8,endpoint=False)]); return o.fertig()
TVA=np.array([.735,0,.302]); THA=np.array([-.690,0,.318]); TAX=nz(np.array([-.42,0,.9075])); TK=np.array([.440,0,.880])
def motor(o):
    # Kurbelgehaeuse
    o.loft('guss',[np.c_[np.array(p)[:,0],np.full(len(p),y),np.array(p)[:,1]] for y,p in [(y,[((x-.05)*k+.05,(z-.40)*k+.40) for x,z in U]) for y,k,U in [(yy,kk,_kontur()) for yy,kk in ((-.150,.70),(-.146,.86),(-.128,.96),(-.105,1.),(.105,1.),(.128,.96),(.146,.86),(.150,.70))]]],winkel=35)
    for sg,x,z,r,t in ((-1,-.045,.415,.098,.182),(-1,.125,.385,.062,.176),(1,.115,.395,.082,.180),(1,-.085,.430,.052,.172)):
        o.dreh('alumatt',[(0,sg*t),(r*.55,sg*t),(r*.62,sg*(t-.004)),(r*.90,sg*(t-.006)),(r,sg*(t-.016)),(r*1.02,sg*.12)][::sg if sg>0 else 1] if sg>0 else [(r*1.02,-.12),(r,-(t-.016)),(r*.90,-(t-.006)),(r*.62,-(t-.004)),(r*.55,-t),(0,-t)],44,mitte=(x,0,z),winkel=25)
        for a in np.linspace(0,2*np.pi,8,endpoint=False): o.dreh('stahl',[(0,.004),(.006,.004),(.0065,0),(.0065,-.006)] if sg>0 else [(.0065,.006),(.0065,0),(.006,-.004),(0,-.004)],8,mitte=(x+r*.93*np.cos(a),sg*(t-.010),z+r*.93*np.sin(a)))
    # Zylinder mit Rippen, Kopf und Deckel, 20 Grad nach vorn
    w=.36; R=drehM([0,1,0],w); A=np.array([.120,0,.500]); q=R@np.array([0,0,1.]); 
    o.quader('guss',A+q*.080,(.150,.236,.17),.018,R=R)
    for i in range(9): o.quader('guss',A+q*(.030+i*.0125),(.176,.264,.0048),.0022,2,R=R)
    o.quader('guss',A+q*.180,(.178,.262,.065),.014,R=R); o.quader('dunkelmetall',A+q*.232,(.160,.246,.052),.020,R=R)
    for y in(-.07,.07):
        for d in(-.055,.055): o.rohr('stahl',[A+q*.252+R@np.array([d,y,0]),A+q*.264+R@np.array([d,y,0])],.008,8,glatt=False)
    # Kuehler
    Rk=drehM([0,1,0],-.20); K=np.array([.385,0,.615]); o.quader('matt',K,(.030,.300,.250),.006,R=Rk); 
    for i in range(24): o.quader('dunkelmetall',K+Rk@np.array([.0155,0,-.115+i*.010]),(.003,.270,.0022),.0008,1,R=Rk)
    for sg in(1,-1): o.quader('kunst',K+[0,sg*.158,0],(.042,.030,.262),.010,R=Rk)
    o.rohr('gummiglatt',[K+[-.02,-.13,-.10],(.30,-.15,.46),(.20,-.14,.42)],.016,12); o.rohr('gummiglatt',[K+[-.02,.13,.10],(.30,.13,.72),(.22,.10,.70)],.016,12)
    o.dreh('kunst',[(0,.03),(.030,.03),(.034,.026),(.034,-.03)],24,achse='x',mitte=(.262,.05,.375))
    return A,q,R
def _kontur():
    P=np.array([(-.175,.34),(-.17,.47),(-.12,.535),(.02,.555),(.13,.52),(.235,.50),(.262,.40),(.225,.285),(.10,.235),(-.09,.245)]); t=np.arange(len(P)+1); C=CubicSpline(t,np.r_[P,P[:1]],bc_type='periodic'); return [tuple(p) for p in C(np.linspace(0,len(P),52,endpoint=False))]
def rumpf():
    o=Netz(); A,q,R=motor(o)
    # Rahmen: Rohrgeflecht
    for sg in(1,-1):
        H1=np.array([.425,sg*.030,.955]); H2=np.array([.470,sg*.030,.835]); P1=np.array([-.075,sg*.135,.690]); P2=np.array([-.130,sg*.130,.450]); M1=np.array([.20,sg*.150,.835]); M2=np.array([.245,sg*.152,.700]); r=.0150
        for a,b in ((H1,M1),(M1,P1),(H2,M2),(M2,P1*.55+P2*.45),(M1,M2),(M1*.5+P1*.5,M2),(H1*.45+M1*.55,H2*.45+M2*.55),(H1*.75+M1*.25,H2*.55+M2*.45)): o.rohr('rot',[a,b],r if (a is H1 or a is H2 or a is M1 or a is M2) and (b is M1 or b is P1 or b is M2) else .0115,14,glatt=False)
        o.platte('dunkelmetall',[(-.175,.37),(-.10,.36),(-.055,.46),(-.03,.68),(-.055,.735),(-.10,.72),(-.165,.52)],.022,t=(0,sg*.140,0),fase=.006,loecher=[ellipse(.016,.045,20)+[-.085,.60]])
        # Fussraste, Hebel
        o.platte('alumatt',[(-.235,.375),(-.19,.36),(-.135,.45),(-.15,.49),(-.20,.46)],.010,t=(0,sg*.166,0),fase=.003,loecher=[ellipse(.012,.03,16)+[-.178,.42]]); o.rohr('dunkelmetall',[(-.205,sg*.17,.392),(-.205,sg*.262,.392)],.0105,12,glatt=False); 
        o.rohr('dunkelmetall',[(-.205,sg*.182,.385),(-.10,sg*.196,.372),(-.045,sg*.200,.392)],.0062,10); o.rohr('gummiglatt',[(-.045,sg*.185,.394),(-.045,sg*.225,.394)],.0085,10,glatt=False)
        # Heckrahmen
        o.rohr('dunkelmetall',[(-.075,sg*.115,.70),(-.35,sg*.10,.79),(-.66,sg*.055,.875)],.0115,12); o.rohr('dunkelmetall',[(-.13,sg*.115,.56),(-.33,sg*.10,.72),(-.42,sg*.09,.81)],.010,12)
        # Schwinge
        o.loft('alumatt',[np.c_[np.full(20,x)+ellipse(1,1,20)[:,0]*0,y*sg+ellipse(b,1,20,3.2)[:,0],z+ellipse(1,h,20,3.2)[:,1]] for x,y,z,b,h in ((-.115,.105,.440,.030,.038),(-.20,.118,.418,.026,.036),(-.36,.132,.376,.020,.030),(-.55,.136,.340,.018,.026),(-.71,.136,.318,.016,.026),(-.735,.136,.316,.012,.016))],schritt=20)
        o.dreh('stahl',[(0,.012),(.018,.012),(.020,.006),(.020,-.004)] if sg>0 else [(.020,.004),(.020,-.006),(.018,-.012),(0,-.012)],20,mitte=(-.690,sg*.155,.318))
    o.rohr('dunkelmetall',[(-.115,-.15,.440),(-.115,.15,.440)],.022,18,glatt=False); o.quader('alumatt',(-.215,0,.425),(.06,.24,.07),.018)
    o.rohr('dunkelmetall',[TK-TAX*.085,TK+TAX*.085],.034,28,glatt=False)
    # Federbein mit Schraubenfeder
    a=np.array([-.205,0,.460]); b=np.array([-.150,0,.745]); d=nz(b-a); u=np.array([0,1.,0]); w=np.cross(d,u); o.rohr('dunkelmetall',[a,b],.017,16,glatt=False); o.rohr('dunkelmetall',[a+d*.16,b],.026,18,glatt=False); t=np.linspace(0,7.2*2*np.pi,190); o.rohr('gelb',a+d*(.045+.19*t[:,None]/t[-1])+.037*(np.cos(t)[:,None]*u+np.sin(t)[:,None]*w),.0062,8,glatt=False)
    # Tank
    TS=[(.415,.035,.905,.030,.030),(.400,.085,.915,.050,.055),(.350,.135,.930,.080,.095),(.270,.158,.935,.105,.120),(.170,.160,.925,.110,.128),(.080,.140,.905,.105,.118),(.000,.112,.880,.090,.092),(-.070,.094,.855,.062,.058),(-.095,.086,.846,.040,.036)]
    X=[]
    for x,b,z,u_,h in TS: e=ellipse(1,1,48,2.7); y=e[:,0]*b; zz=np.where(e[:,1]>0,e[:,1]*h,e[:,1]*u_); y=y*(1-.10*np.clip(e[:,1],0,1)**2-.26*np.clip(-e[:,1],0,1)**1.4); X.append(np.c_[np.full(48,x),y,z+zz])
    o.loft('rot',X,schritt=44,winkel=80); o.dreh('dunkelmetall',[(0,.006),(.030,.006),(.034,.003),(.036,-.004)],30,achse='z',mitte=(.235,0,1.060)) ; o.dreh('stahl',[(0,.004),(.010,.004),(.011,0)],14,achse='z',mitte=(.235,0,1.066))
    for sg in(1,-1): # Kuehlerverkleidung / Seitendeckel
        o.loft('schwarzlack',[np.array([[x,sg*(y0+.006),z0],[x+dx,sg*(y0+.022),z0-h*.5],[x+dx*.6,sg*(y0+.006),z0-h],[x+dx*.6,sg*(y0-.006),z0-h],[x+dx,sg*(y0+.008),z0-h*.5],[x,sg*(y0-.006),z0]]) for x,dx,y0,z0,h in ((.445,.010,.105,.93,.10),(.415,.022,.150,.92,.20),(.330,.03,.172,.90,.24),(.235,.02,.170,.86,.17),(.165,.00,.158,.82,.06))],schritt=18,winkel=60)
        o.loft('schwarzlack',[np.array([[x,sg*y0,z1],[x,sg*(y0+.016),(z0+z1)/2],[x,sg*y0,z0],[x,sg*(y0-.014),z0],[x,sg*(y0-.004),(z0+z1)/2],[x,sg*(y0-.014),z1]]) for x,y0,z0,z1 in ((.03,.118,.70,.845),(-.04,.124,.66,.83),(-.13,.122,.655,.812),(-.24,.112,.70,.815),(-.32,.100,.755,.830))],schritt=16,winkel=60)
    # Sitzbank, Heck
    S=[(-.055,.070,.846,.018,.012),(-.075,.100,.836,.032,.016),(-.14,.128,.822,.038,.016),(-.24,.150,.814,.040,.014),(-.33,.142,.822,.040,.022),(-.385,.120,.850,.040,.038),(-.43,.112,.876,.036,.034),(-.52,.100,.892,.030,.026),(-.62,.080,.908,.024,.018),(-.67,.060,.916,.018,.012),(-.685,.03,.918,.010,.006)]
    o.loft('sitz',[np.c_[np.full(36,x),ellipse(b,1,36,2.8)[:,0],z+np.where(ellipse(1,1,36,2.8)[:,1]>0,ellipse(1,1,36,2.8)[:,1]*h,ellipse(1,1,36,2.8)[:,1]*u_)] for x,b,z,u_,h in S],schritt=44,winkel=80)
    o.loft('rot',[np.c_[np.full(32,x),ellipse(b,1,32,2.6)[:,0],z+ellipse(1,h,32,2.6)[:,1]] for x,b,z,h in ((-.33,.105,.795,.018),(-.42,.122,.815,.034),(-.54,.112,.845,.034),(-.66,.088,.880,.030),(-.75,.062,.905,.022),(-.785,.045,.912,.014))],schritt=26,winkel=80)
    o.quader('ruecklicht',(-.785,0,.906),(.016,.105,.022),.006); o.quader('kunst',(-.70,0,.862),(.16,.10,.03),.012)
    o.rohr('kunst',[(-.66,0,.85),(-.76,0,.76),(-.86,0,.67)],[.024,.018,.016],14,oval=(1.6,.7)); Rn=drehM([0,1,0],-.42); o.quader('schild',(-.885,0,.625),(.004,.180,.140),.004,R=Rn); o.quader('kunst',(-.880,0,.625),(.006,.190,.150),.005,R=Rn); o.quader('licht',(-.872,0,.712),(.02,.04,.010),.003); o.quader('ruecklicht',(-.893,0,.540),(.006,.05,.03),.004,R=Rn)
    for sg in(1,-1): o.rohr('kunst',[(-.80,sg*.02,.725),(-.80,sg*.10,.735)],.007,10,glatt=False); o.kugel('blinker',(-.802,sg*.128,.737),(.012,.034,.011),12)
    # Hinterradabdeckung
    an=np.linspace(.55,1.95,18); o.loft('kunst',[THA+np.array([(.345+.02*c)*np.cos(a)*1.0,y,(.345+.02*c)*np.sin(a)]) if False else np.array([THA+np.array([(.338+dz)*np.cos(a),y,(.338+dz)*np.sin(a)]) for y,dz in ((-.092,-.030),(-.085,.004),(-.045,.018),(0,.021),(.045,.018),(.085,.004),(.092,-.030),(.082,.000),(.04,.013),(0,.016),(-.04,.013),(-.082,.000))]) for a in an[an>.95]],winkel=60)
    # Auspuff
    for y in(-.055,.055): o.rohr('stahl',[A+q*.170+R@np.array([.085,y,0]),A+q*.150+R@np.array([.150,y,-.02]),(.350,y*1.0,.470),(.315,y*.8,.290),(.180,y*.5-.02,.205),(.03,-.050,.190)],.0205,18)
    o.rohr('stahl',[(.05,-.050,.190),(-.06,-.060,.195),(-.16,-.115,.235),(-.255,-.175,.305)],[.026,.036,.030,.026],20)
    ro=[np.array([-.235,-.178,.292]),np.array([-.300,-.196,.330]),np.array([-.650,-.222,.505])]; dr=nz(ro[2]-ro[1]); o.rohr('dunkelmetall',[ro[0],ro[1],ro[1]+dr*.03,ro[2]-dr*.03,ro[2],ro[2]+dr*.012],[.027,.040,.054,.056,.050,.036],28,glatt=False,oval=(.82,1.12)); o.rohr('matt',[ro[2]+dr*.005,ro[2]+dr*.030],[.026,.026],20,glatt=False); o.rohr('stahl',[ro[2],ro[2]+dr*.028],[.030,.030],20,glatt=False,kappe=False); o.rohr('carbon',[ro[1]+dr*.07,ro[1]+dr*.20],[.0575,.0575],24,glatt=False,oval=(.84,1.13))
    # Kette, Kettenschutz, Batteriekasten, Luftfilter
    o.rohr('stahl',[(-.115,.098,.500),(-.40,.096,.455),(-.690,.092,.430)],[.008]*3,6,oval=(.8,1)); o.rohr('stahl',[(-.115,.098,.372),(-.40,.096,.270),(-.690,.092,.206)],[.008]*3,6,oval=(.8,1)); o.loft('kunst',[np.array([[x,.082,z],[x,.112,z+.003],[x,.116,z-.03],[x,.110,z-.03],[x,.106,z-.004],[x,.082,z-.007]]) for x,z in ((-.22,.505),(-.40,.480),(-.58,.462),(-.66,.440))],winkel=50)
    o.quader('kunst',(-.02,0,.71),(.26,.20,.16),.03); o.quader('matt',(.12,0,.80),(.30,.20,.10),.03); o.rohr('kunst',[(-.62,.09,.33),(-.40,.13,.36),(-.15,.15,.60)],.005,8)
    o.rohr('stahl',[(-.12,.155,.31),(-.30,.19,.26),(-.42,.20,.285)],.009,10) # Seitenstaender
    return o.fertig()
def gabelT():
    o=Netz(); F0=TVA+np.array([-.030,0,0]); q=np.cross([0,1,0],TAX)
    for sg in(1,-1):
        P=lambda t,v=0:np.array([.712,sg*.100,.330])+TAX*t+q*v
        o.rohr('gold',[P(.265),P(.70)],[.0265,.0265],24,glatt=False); o.rohr('dunkelmetall',[P(.24),P(.275)],.0300,24,glatt=False); o.rohr('chrom',[P(.05),P(.26)],.0205,20,glatt=False); o.loft('dunkelmetall',[np.array([P(t,a*c0)+[0,s0*b_,0] for c0,s0 in ellipse(1,1,24,2.6)]) for t,a,b_ in ((-.065,.022,.018),(-.05,.034,.024),(.0,.036,.027),(.06,.027,.026),(.085,.0245,.0245))],schritt=14)
        o.quader('dunkelmetall',TVA+np.array([-.118,sg*.074,.088]),(.052,.052,.118),.014,R=drehM([0,1,0],.42)); o.dreh('stahl',[(0,.010),(.017,.010),(.018,.004),(.018,-.004)] if sg>0 else [(.018,.004),(.018,-.004),(.017,-.010),(0,-.010)],18,mitte=TVA+[0,sg*.128,0]); o.rohr('kunst',[TVA+np.array([-.13,sg*.09,.14]),TVA+np.array([-.16,sg*.115,.34]),TK+np.array([.06,sg*.09,-.10])],.0042,8)
        o.rohr('dunkelmetall',[P(.700),P(.712)],.0215,18,glatt=False)
        # Lenker
        L0=TK+TAX*.155+q*.012; o.rohr('kunst',[L0+[.0,0,.022],L0+[.002,sg*.09,.024],L0+[-.005,sg*.17,.050],L0+[-.045,sg*.27,.058],L0+[-.085,sg*.375,.050]],[.0140,.0135,.0125,.0112,.0112],16); G1,G2=L0+np.array([-.052,sg*.287,.0572]),L0+np.array([-.088,sg*.392,.050]); o.rohr('gummiglatt',[G1,G2],.0172,18,glatt=False); o.rohr('dunkelmetall',[G2,G2+(G2-G1)*.10],[.0165,.013],16,glatt=False); o.quader('kunst',L0+[-.030,sg*.235,.058],(.042,.040,.040),.010); 
        o.rohr('alumatt',[L0+[-.012,sg*.235,.056],L0+[.020,sg*.270,.050],L0+[.004,sg*.330,.047],L0+[-.012,sg*.395,.044]],[.009,.0072,.0062,.0075],10,oval=(1.3,.55))
        if sg<0: o.dreh('kunst',[(0,.022),(.020,.022),(.022,.018),(.022,-.018),(0,-.020)],22,achse='z',mitte=L0+[.012,sg*.205,.092])
        # Spiegel
        S=L0+np.array([-.075,sg*.375,.215]); o.rohr('kunst',[L0+[-.028,sg*.225,.075],L0+[-.020,sg*.275,.150],S+[.018,-sg*.030,-.015]],.0055,10); o.kugel('kunst',S+[.008,0,0],(.022,.072,.042),18); o.platte('spiegel',ellipse(.066,.037,32,2.6),.002,R=np.array([[0,-1,0],[1,0,0],[0,0,1]]).T,t=S+[-.0125,0,0])
        # Blinker vorn
        o.rohr('kunst',[P(.50,.03),P(.50,.035)+[.0,sg*.085,0]],.0068,10,glatt=False); o.kugel('blinker',P(.50,.038)+[0,sg*.108,0],(.012,.032,.011),12)
    for t,h in((-.085,.026),(.112,.022)): 
        o.loft('dunkelmetall',[np.array([TK+TAX*(t+dz)+q*(a+.0)+[0,y,0] for a,y in ellipse(.052*k,.142*k,40,3.4)]) for dz,k in ((-h/2,.94),(-h/2+.004,1),(h/2-.004,1),(h/2,.94))],winkel=40)
    o.rohr('stahl',[TK+TAX*.12,TK+TAX*.135],.017,8,glatt=False); 
    for sg in(1,-1): o.quader('dunkelmetall',TK+TAX*.150+q*.012+[0,sg*.045,.008],(.036,.030,.050),.008)
    # Scheinwerfer
    C=np.array([.622,0,.885]); o.dreh('schwarzlack',[(.0,-.115),(.045,-.110),(.080,-.080),(.098,-.035),(.102,.0),(.100,.012)],56,achse='x',mitte=C,winkel=60); o.dreh('chrom',[(.100,.012),(.103,.016),(.100,.022),(.092,.018)],56,achse='x',mitte=C); o.dreh('reflektor',[(.092,.012),(.070,-.018),(.030,-.030),(0,-.032)][::-1],48,achse='x',mitte=C,winkel=80); o.dreh('licht',[(0,.004),(.020,.002),(.026,-.012)],28,achse='x',mitte=C); o.dreh('licht',[(.078,.006),(.082,.010),(.086,.006)],56,achse='x',mitte=C); o.dreh('glas',[(0,.030),(.040,.027),(.075,.020),(.094,.014)],48,achse='x',mitte=C,winkel=80)
    for sg in(1,-1): o.rohr('kunst',[C+[-.03,sg*.098,0],TK+TAX*.02+[.03,sg*.10,0]],.010,10,glatt=False)
    o.quader('kunst',TK+TAX*.215+np.array([.060,0,.0]),(.028,.150,.092),.014,R=drehM([0,1,0],-.85)); o.quader('anzeige',TK+TAX*.215+np.array([.060,0,.0])+drehM([0,1,0],-.85)@np.array([-.0148,0,0]),(.002,.122,.068),.0008,R=drehM([0,1,0],-.85))
    # Schutzblech
    an=np.linspace(.42,2.20,24); o.loft('schwarzlack',[np.array([TVA+np.array([(.316+dz)*np.cos(a),y,(.316+dz)*np.sin(a)]) for y,dz in ((-.078,-.022),(-.072,.004),(-.040,.016),(0,.020),(.040,.016),(.072,.004),(.078,-.022),(.069,.000),(.038,.011),(0,.015),(-.038,.011),(-.069,.000))]) for a in an],winkel=60)
    return o.fertig()
def toefffahrer():
    v,mt=zieh_an([(lambda v:np.where(ARM>-1,ARM<1.9+1e-4,(v[:,2]>.945-1e-4)&(v[:,2]<1.525)),'leder',.014,34,.006),(lambda v:(ARM>.10)&(ARM<.62+1e-4),'lederrot',.0,0,0),(hose(.105),'leder',.011,20,.005),(HANDS,'leder2',.004,6,0)])
    c=np.ones((len(V),3)); 
    M,inf=pose((-.262,0,.918),20*RAD,nacken=-.22,hand=(.250,.352,1.070),ellb=(-.35,.75,-.35),fuss=(-.300,.232,.487),knie=(1,.32,.55),handR=((.98,-.06,-.12),(.05,.12,1)),fussR=(1,.10,-.10),griff=(1.15,1.25,.8),daumen=.7,ruecken=(.10,.09,.08,.06,.05))
    ohne=FUSSWEG()|(V[KOERPER][:,:,2].mean(1)>1.56); k=in_netz(v,mt,ohne,M=M); 
    # Stiefel: Schaft
    for sg,sd in((1,'.L'),(-1,'.R')):
        X=M['foot'+sd]; k.netz(schuhnetz(sg,m='leder2',hoch=.135,dick=1.10),X[:3,:3],X[:3,3]); Y=M['lowerleg02'+sd]; A=KN['foot'+sd][1]; Kn=KN['lowerleg01'+sd][1]; d=nz(Kn-A); b=Netz(); u=nz(np.cross([0,1,0],d)); w=np.cross(d,u); b.loft('leder2',[A+d*t+(e:=ellipse(1,1,32))[:,:1]*r*u*1.12+e[:,1:]*r*w+u*o_ for t,r,o_ in ((.02,.050,.004),(.06,.047,.0),(.12,.050,-.010),(.19,.058,-.016),(.25,.063,-.018),(.265,.0635,-.018),(.262,.058,-.018),(.24,.054,-.016))],schritt=26,winkel=70); b.fertig(); k.netz(b,Y[:3,:3],Y[:3,3])
        # Schulter- und Knieschutz
        S=M['upperarm01'+sd]; P=KN['upperarm01'+sd][1]; 
        L_=M['lowerleg01'+sd]; kn=Netz().loft('schwarzlack',[Kn+np.array([.066-.030*(a*a),sg*0+b_*(.040-.012*abs(a)),a*.075-.035]) if False else np.array([Kn+np.array([.060-.26*(yy**2)-.022*a*a-.010*a+dx,yy,a*.075-.045]) for yy,dx in ((-.045,0),(-.022,.006),(0,.008),(.022,.006),(.045,0),(.040,-.012),(0,-.008),(-.040,-.012))]) for a in np.linspace(-1,1,9)],winkel=60).fertig(); k.netz(kn,L_[:3,:3],L_[:3,3])
    H=M['head']; kp=Netz(); kp.netz(vollhelm(),H[:3,:3],H[:3,3]); 
    # Kragen
    N1=M['neck01']; kr=Netz().loft('leder',[np.stack([.012+r*1.12*np.cos(t_),r*np.sin(t_),z-.030*np.cos(t_)],1) for r,z in ((.082,1.478),(.076,1.505),(.072,1.532),(.066,1.532),(.066,1.50)) for t_ in [np.linspace(0,2*np.pi,36,endpoint=False)]],kappen=False,winkel=70).fertig(); k.netz(kr,N1[:3,:3],N1[:3,3])
    return k.fertig(),kp.fertig(),inf,M
def alles_t():
    k,kp,inf,M=toefffahrer(); return dict(rumpf=rumpf(),gabel=gabelT(),radV=vorderrad(),radH=hinterrad(),mensch=k,kopf=kp),inf
if __name__=='__main__':
    T,inf=alles_t(); I=np.eye(3); g=zusammen([(T['rumpf'],I,(0,0,0)),(T['gabel'],I,(0,0,0)),(T['radV'],I,TVA),(T['radH'],I,THA)]); g2=zusammen([(g,I,(0,0,0)),(T['mensch'],I,(0,0,0)),(T['kopf'],I,(0,0,0))]); print({k:len(x.f) for k,x in T.items()},len(g2.f)); a=ao(g,boden=0); a2=ao(g2,boden=0)
    b=[bild(g,'k.png',(2.3,-2.9,1.35),(.0,0,.55),32,W=900,H=640,AO=a),bild(g,'k.png',(-2.4,2.3,1.35),(.0,0,.55),32,W=900,H=640,AO=a)]; cv2.imwrite('x.png',np.hstack(b)[...,::-1])
    b=[bild(g2,'k.png',(2.5,-3.1,1.6),(.0,0,.80),32,W=900,H=700,AO=a2),bild(g2,'k.png',(-3.4,-1.6,1.9),(.0,0,.82),32,W=900,H=700,AO=a2)]; cv2.imwrite('y.png',np.hstack(b)[...,::-1])
