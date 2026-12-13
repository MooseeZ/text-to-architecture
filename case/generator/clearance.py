from data import *
from glb import Scene
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh
from structure import core_list,cpoints,esc_banks
from collections import defaultdict
def one(x):return np.ascontiguousarray(x,dtype=np.float32)
m=Scene(); sc=EmbreeScene()
names=[];verts=[]
for k,(pos,idx,mat) in m.nodes.items():
    names.extend([k]*len(idx));verts.append(pos[idx])
mesh=TriangleMesh(sc,one(np.vstack(verts)))
def hit(pts,direction=(0.,0.,1.)):
    d=one(np.broadcast_to(direction,(len(pts),3)).copy())
    data=sc.run(one(pts),d,output=1)
    return [(names[i] if i>=0 else None,x)for i,x in zip(data['primID'],data['tfar'])]
issues=[]
def check(id,pts,limit=2.00):
    problem=defaultdict(list)
    for p,(k,d) in zip(pts,hit(pts)):
        if d<limit:
            problem[k].append((p,d))
    for k,lst in problem.items():
        p,d=min(lst,key=lambda v:v[-1])
        issues.append((id,k))
        print(id,k,len(lst),'hits',np.array(p).round(2),round(float(d),3))
def tracks():
    # Ascending midlines and two offset samples per step.
    counts=Counter()
    for p in json.loads((work/'parts.json').read_text('utf8')):
        a=p['args'];c=p['cat']
        if p['kind']!='poly' or not p['rot'] or c not in ['West','FireStair','GlassStair','Escalator','Entrance']:continue
        if len(a[0])<15:continue
        path=np.array(a[0]);u=p['rot'][1][2]*pi/180
        pts=[]
        for s,t in zip(path,np.roll(path,1,0)):
            if abs(t[1]-s[1])>1e-5 or abs(t[0]-s[0])<.125:continue
            x,z=(s+t)/2
            if z<path[:,1].min()+.046:continue
            for off in [0,.27,-.27]:
                y=(a[2]-a[1])*off
                pts.append([p['shift'][0]+x*cos(u)-y*sin(u),p['shift'][1]+x*sin(u)+y*cos(u),z+.043])
        counts[c]+=len(pts)
        check(p['name'],pts)
        if pts:
            # Spot crosswalls between the samples, for example thin glass crossing a flight.
            n=np.array([-sin(u),cos(u),0])
            width=a[2]-a[1]
            span=min(.88*width,width-.258)
            if span>0:
                center=np.array(pts[::3])
                fromside=np.vstack([center+np.array([0,0,h])-n*span/2 for h in [.44,1.2,1.81]])
                cross=Counter(k for k,d in hit(fromside,n) if d<span and k!=p['sculta'])
                if cross:issues.append(('cross',p['name'],cross))
            delta=np.array([cos(u),sin(u),0])
            start=np.vstack([center+[0,0,h]-delta*.21 for h in [.65,1.28,1.84]])
            fore=Counter(k for k,d in hit(start,delta) if d<.45 and k!=p['sculta'])
            if fore:issues.append(('fore',p['name'],fore))
    print(counts)
    for x,y0,y1,z in [(2.59,32.12,34.25,3.257),(2.59,38.59,43.76,6),(2.59,48.13,51.19,8.7),(2.59,55.53,61.82,11.40),(6.37,55.53,61.82,11.40)]:
        check('landing',[(x+dx,y,z+.05)for y in np.arange(y0,y1,.18)for dx in [-1,0,1]])
    check('bridge',[(x,66.1-x*.02,11.45)for x in np.arange(-81.,5.4,.28)])
    check('bridge_entry',[(x,y,11.45)for x in np.arange(1.,8.4,.33)for y in np.arange(61.7,66,.2)])
    check('B1-A',[(x,y,-4.95)for x in np.arange(.5,16,.2)for y in np.arange(40.2,41.97,.2)])
    check('L2-A',[(x,y,6.05)for x in np.arange(.5,16,.2)for y in np.arange(39,41.6,.2) if not (11<x)])
    check('B1 drive',[(5.888+9.1755*t+dx*.912,56.727+20.4305*t-dx*.410,-4.90+4.99*t) for t in np.arange(.01,1,.01)for dx in [-2,0,2]],2.11)
    check('B2 drive',[(16.65+25.54*t,y,-4.90-5*t) for t in np.arange(.01,1,.01)for y in [51.9,54.5,57.9]],2.11)
    for f in range(5):
        z=(Z[f]+Z[f+1])*.5
        for key in core_list(f):
            a,ag,w,d,u,n=cpoints(key)
            check(str(f)+key, [(*(a+u*(d+.7)+n*s),z+.05) for s in np.arange(.25,w-.25,.1)])
            check(str(f)+key+' exit', [(*(a-u*.65+n*s),Z[f+1]+.05)for s in np.arange(.25,w-.25,.1)])
    for f,banks in enumerate(esc_banks):
        for x,y0,y1 in banks:
            check(str(f)+' escalator exit',[(x+off,y1+d,Z[f+1]+.05) for off in [-.83,.83] for d in np.arange(.00,1.3,.15)])
if __name__=='__main__':
    tracks()
    if issues:raise RuntimeError(str(issues[:10]))
