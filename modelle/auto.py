from traktor import *
AJ=json.load(open('auto.json')); SX,SY,SZ=1.05,.92,1.08
MM={0:'matt',1:'glas',2:'kunst',3:'sitz',4:'stoff',5:'alumatt',6:'sitzrot',7:'sitz',8:'anzeige',10:'schwarzlack',11:'rot',12:'blinker',13:'ruecklicht',14:'licht',15:'spiegel',16:'rotmetall',17:'stahl',20:'chrom',21:'felge',28:'sitz'}
mat('rotmetall','#a01014',.5,.35,1); mat('felge','#b9bcbf',.55,.30)
um=lambda v:np.c_[-v[:,1]*SX,v[:,0]*SY,v[:,2]*SZ]; un=lambda n:nz(np.c_[-n[:,1]/SX,n[:,0]/SY,n[:,2]/SZ])
RW=.38*SX; AVA=np.array([1.485*SX,.98*SY,0]); AHA=np.array([-1.31*SX,.98*SY,0])
def autobau():
    o=Netz(); lk=Netz()
    for p in AJ['aus']:
        if p['name'].startswith('Wheel') or p['wurz'].startswith('Wheel'): continue
        v=um(np.array(p['v']).reshape(-1,3)); n=un(np.array(p['n']).reshape(-1,3)); f=np.array(p['i']).reshape(-1,3); z=lk if p['name'].startswith('InteriorSteeringWheel') else o; z.dazu(v,richte(v,f,n),MM[p['mat']],n)
    for x,sg in((-2.075,-1),(2.545,1)): 
        R=drehM([0,1,0],-.10*sg); z=.40 if x<0 else .33; o.quader('schild',(x,0,z),(.006,.50 if x<0 else .30,.11 if x<0 else .08),.004,R=R)
    o.fertig(); lk.fertig(); return o,lk
def autorad(sg,vorn):
    M=np.array(AJ['rad']['WheelFrontL']).reshape(4,4).T if vorn else np.array(AJ['rad']['WheelRearL']).reshape(4,4).T; Mi=np.linalg.inv(M); o=Netz()
    for p in AJ['aus']:
        if not (p['name'] if p['name'].startswith('Wheel') else p['wurz']).startswith('WheelFrontL' if vorn else 'WheelRearL'): continue
        if 'BrakePad' in p['name']: continue
        v=np.array(p['v']).reshape(-1,3); v=v@Mi[:3,:3].T+Mi[:3,3]; n=np.array(p['n']).reshape(-1,3)@np.linalg.inv(Mi[:3,:3]); f=np.array(p['i']).reshape(-1,3); v=np.c_[-v[:,1],v[:,0],v[:,2]]*SX; n=nz(np.c_[-n[:,1],n[:,0],n[:,2]]); o.dazu(v,richte(v,f,n),MM[p['mat']],n)
    # Reifen
    h=.140*SX; Rf=.300*SX; pr=[(Rf-.004,-h*.80),(Rf+.008,-h*.90),(Rf+.030,-h*1.02),(RW-.035,-h*1.0),(RW-.012,-h*.93),(RW-.003,-h*.80)]; 
    for y in(-.52,-.17,.17,.52): pr+=[(RW,(y-.045)*h),(RW-.007,(y-.030)*h),(RW-.007,(y+.030)*h),(RW,(y+.045)*h)]
    pr+=[(r,-y) for r,y in pr[:6][::-1]]; o.dreh('gummi',pr,96,winkel=28); o.dreh('gummi',[(Rf-.004,h*.80),(Rf-.012,0),(Rf-.004,-h*.80)],64)
    if sg<0: o.fertig(); z=Netz(); z.netz(o,sk=(1,-1,1)); return z.fertig()
    return o.fertig()
def bremszange(sg,vorn):
    o=Netz(); w=(.95 if not vorn else 2.55); c=np.array([.205*np.cos(w),0,.205*np.sin(w)]); o.quader('rotmetall',c+[0,-.055,0],(.085,.075,.15),.02,R=drehM([0,1,0],-w)); o.fertig()
    if sg<0: z=Netz(); z.netz(o,sk=(1,-1,1)); return z.fertig()
    return o
def autofahrer():
    v,mt=zieh_an([(oberteil(1.9),'hemd',.010,24,.007),(hose(.105),'jeans',.011,16,.006)]); v2,st=haare(); v=np.where(st[:,None],v2,v); mt[st[KOERPER].sum(1)>=2]=list(MAT).index('haar')
    M,inf=pose((.545,0,.405),-.43,nacken=.52,hand=(.935,.172,.735),ellb=(-.1,.75,-.8),fuss=(1.235,.13,.235),knie=(.2,.12,1),handR=((.62,-.30,.72),(.35,.85,.1)),fussR=(.80,.06,.60),griff=(1.1,1.2,.8),daumen=.5,ruecken=(.05,.06,.05,.04,.03))
    k,kp=trenne(None,Netz(),M,mt,v); schuhe(k2:=Netz(),M,m='leder2',hoch=.10); k2.netz(k); return k2.fertig(),kp,M
def alles_a():
    o,lk=autobau(); k,kp,M=autofahrer(); T=dict(rumpf=o,lenk=lk,mensch=k,kopf=kp)
    for n,sg,vo in(('radVL',1,1),('radVR',-1,1),('radHL',1,0),('radHR',-1,0)): T[n]=autorad(sg,vo)
    for n,sg,vo in(('zangeVL',1,1),('zangeVR',-1,1),('zangeHL',1,0),('zangeHR',-1,0)): T[n]=bremszange(sg,vo)
    return T
if __name__=='__main__':
    T=alles_a(); o,lk=T['rumpf'],T['lenk']; I=np.eye(3); s=np.array([1,-1,1]); u=np.array([0,0,RW]); r=[autorad(sg,v) for v in(1,0) for sg in(1,-1)]; g=zusammen([(o,I,(0,0,0)),(lk,I,(0,0,0)),(r[0],I,AVA+u),(r[1],I,AVA*s+u),(r[2],I,AHA+u),(r[3],I,AHA*s+u),(T['mensch'],I,(0,0,0)),(T['kopf'],I,(0,0,0)),(T['zangeVR'],I,AVA*s+u),(T['zangeHR'],I,AHA*s+u)]); print(len(o.f),len(lk.f),[len(x.f) for x in r],g.v.min(0),g.v.max(0),'Lenkrad',lk.v.mean(0),lk.v.min(0),lk.v.max(0)); a=ao(g,boden=0,weit=1.)
    b=[bild(g,'k.png',(5.2,-4.6,1.9),(.1,0,.55),30,W=900,H=600,AO=a),bild(g,'k.png',(-5.2,-3.6,2.4),(.0,0,.55),30,W=900,H=600,AO=a)]; cv2.imwrite('x.png',np.hstack(b)[...,::-1])
    # Innenraum von oben ohne Glas und Dach
    k=np.array(list(MAT)); f=(k[g.m]!='glas')&(g.v[g.f][:,:,2].min(1)<1.02); q=Netz(); q.dazu(g.v,g.f[f],'kunst',g.n); q.fertig(); q.m=g.m[f]; b=[bild(q,'k.png',(.3,-.01,4.6),(.3,0,.4),34,W=900,H=600,AO=a[:len(q.v)]),bild(q,'k.png',(2.9,-1.6,1.9),(.6,0,.75),24,W=900,H=600,AO=a[:len(q.v)])]; cv2.imwrite('y.png',np.hstack(b)[...,::-1])
