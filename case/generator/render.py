from glb import Scene
from source import *
from PIL import Image
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh
import numpy as np
import time,math
from math import *
rng=np.random.default_rng(15)
def unit(a):
    return a/np.maximum(np.sqrt((a*a).sum(axis=-1,keepdims=True)),1e-9)
def one(x):return np.asarray(x,dtype=np.float32)
def dot(a,b):return np.sum(a*b,axis=-1,keepdims=True)
def camera(mode):
    # centre, eye vector, width across the midpoint, perspective ratio
    return {
        'hero':((35,32,6.3),(.86,-1.23,.76),146,1.8),
        'hero1':((35,31,6.3),(.97,-1.16,.71),160,1.95),
        'hero2':((32,30,6.4),(1.04,-1.18,.86),178,1.63),
        'hero3':((40,27,6.4),(.73,-1.5,.58),135,1.22),
        'west':((17,37,7),(-1.,-.70,.54),117,2.4),
        'full':((19,38,4),(.24,-1.26,1.28),326,0),
        'cut':((41,43,4.2),(.25,-1.52,.45),107,0),
        'atrium':((48,30,7),(.49,-1.4,1.29),93,0),
        'exp':((47,33,8.0),(.81,-1.32,.83),131,0),
        'top':((6,30,1),(0,-.0001,1),265,0),
        'entry':((53,17,9.3),(.94,-1.70,.16),86,1.03),
        'stair':((8.7,39,5),(-1.2,-.41,.72),65,0),
        'market':((15,22,7),(-.86,-1.,.76),90,0),
        'join':((8,59,7.5),(-1.09,-.68,.78),156,0),
    }.get(mode, ((36,29,0),(.08,-.15,1.5),124,0))
def choose(p,mode):
    f=p['f'];cat=p['cat']
    if mode in ['cut','atrium','exp','stair','market']:
        if f>6 or cat in ('Bridge','Station','Street','Tree','Track','Support','Beam'):return False
        if mode=='cut' and f==0 and cat=='Passage':return False
        if mode in ['atrium','stair','market'] and f==6:return False
        if mode in ['stair','market'] and cat in ['Winter','Glazing','Frame','Front','Cornice']:return False
        if mode=='atrium' and cat in ['Glazing','Front','Frame','Cornice','Winter','Door','Canopy']:return False
        if mode=='market' and f>3:return False
        if mode=='exp' and cat in ('Winter','Glazing','Front','Frame','Cornice','Canopy','Door'):return False
        return True
    if mode.isnumeric():
        return f==int(mode) and cat not in ['Support','Bridge','Beam','Winter']
    return True
def meshes(mode):
    model=Scene()
    mats=model.mats
    table=one([m['pbrMetallicRoughness']['baseColorFactor'] for m in mats])
    glass=[];opaque=[];mi=[[],[]]
    for name,(pos,idx,mid) in model.nodes.items():
        item=model.meta[name]
        if not choose(item,mode):continue
        if mode=='exp':
            pos=pos.copy()
            pos[:,2]+=(item['f']-3)*10
        if mode=='cut' and pos[:,1].max()<32.05:continue
        slot=int(table[mid,3]<.99)
        [opaque,glass][slot].append(pos[idx])
        mi[slot].extend([mid]*len(idx))
    scenes=[];keep=[]
    for s in [opaque,glass]:
        scene=EmbreeScene()
        if s:
            mesh=TriangleMesh(scene,one(np.vstack(s)))
            keep.append(mesh)
        scenes.append(scene)
    return scenes,keep,[np.array(v,dtype=np.int32) for v in mi],table
def render(mode,w,h,ss=1,ao=5,outputname=None):
    t=time.time()
    (sc,gl),keep,(opaque,glass),table=meshes(mode)
    W,H=w*ss,h*ss
    center,camdir,width,ratio=camera(mode)
    if mode.isnumeric():
        idx=int(mode)
        center=(37.5,19.5 if idx==0 else 37.5 if idx==1 else 30,[-8,-3,2,8,13,18,20][idx])
        width=159 if idx<2 else 116
    forward=unit(-one(camdir))
    right=unit(np.cross(forward,one([0,0,1])))
    up=unit(np.cross(right,forward))
    sun=unit(one([.42,-.82,1.17]))
    Hc=width*H/W
    result=np.ones((H,W,3),np.float32)
    xp=(np.arange(W,dtype=np.float32)+.5-W/2)*(width/W)
    yp=(H/2-np.arange(H,dtype=np.float32)-.5)*(width/W)
    for i in range(0,H,80):
        pts=one(center)+xp[None,:,None]*right+yp[i:i+80,None,None]*up
        pts=pts.reshape((-1,3))
        size=len(pts)
        if ratio:
            start=one(center)-forward*(width*ratio)
            directions=unit(pts-start)
            origins=np.broadcast_to(start,pts.shape).copy()
        else:
            directions=np.broadcast_to(forward,pts.shape).copy()
            origins=pts-forward*445
        if mode=='cut':
            origins+=directions*((32.05-origins[:,1:2])/directions[:,1:2])
        data=sc.run(origins,directions,output=1)
        ok=data['primID']>=0
        rgb=np.broadcast_to(one([.926,.927,.913]),pts.shape).copy()
        if np.any(ok):
            pos=origins[ok]+directions[ok]*data['tfar'][ok,None]
            n=unit(data['Ng'][ok])
            n=np.where(dot(n,directions[ok])>0,-n,n)
            ids=opaque[data['primID'][ok]]
            surface=table[ids,:3]
            org=pos+n*.006
            cosine=dot(n,sun).clip(0,1)
            direct=np.zeros((len(n),1),np.float32)
            occ=np.zeros_like(direct)
            # Cosine-weighted rays provide contact shading in the section and under deep eaves.
            samples=max(1,ao)
            nsun=max(1,ao//3)
            for k in range(samples):
                rand=rng.standard_normal(n.shape,dtype=np.float32)
                direction=unit(n+unit(rand))
                d=sc.run(org,direction,query='DISTANCE')
                occ+=np.exp(-np.clip(d[:,None]*.188,0,30))/samples
                if k<nsun:
                    cast=unit(sun+rand*.016)
                    direct+=(sc.run(org,cast)<0)[:,None]/nsun
            high=.72+.23*n[:,2:3]+.08*n[:,0:1]
            sky=one([.48,.557,.68])*high*(1-.84*occ)
            bounce=one([.143,.132,.107])*(1-.65*occ)*(1-n[:,2:3]*.33)
            key=one([.775,.702,.588])*cosine*direct
            col=surface*(sky+bounce+key)
            col+=one([.013,.016,.023])*(1-occ)
            if mode in ('cut','atrium','exp','stair','market') or mode.isnumeric():
                col+=surface*.078
            rgb[ok]=col
        if len(glass):
            glasshits=gl.run(origins,directions,output=1)
            mask=(glasshits['primID']>=0)&(glasshits['tfar']<data['tfar'])
            if np.any(mask):
                gn=unit(glasshits['Ng'][mask])
                mat=table[glass[glasshits['primID'][mask]]]
                d=directions[mask]
                view=np.abs(dot(d,gn))
                fresnel=(1-view)**3
                reflection=d-2*dot(gn,d)*gn
                sky=reflection[:,2:3].clip(-1,1)*.5+.5
                reflected=one([.42,.55,.68])*(.46+.45*sky)
                alpha=(mat[:,3:]+.17+.22*fresnel).clip(0,.90)
                if mode in ('stair','cut','atrium','market'):alpha*=.65
                tint=(mat[:,:3]*.49+reflected*.35)
                rgb[mask]=rgb[mask]*(1-alpha)*one([.66,.83,.88])+alpha*tint
        # Soft highlight rolloff and neutral paper.
        rgb=np.maximum(rgb,0)
        rgb=np.where(rgb>.61,.61+.39*(1-np.exp(-np.maximum(rgb-.61,0)/.40)),rgb)
        result[i:i+80]=np.power(rgb.clip(0,1),1/2.2).reshape((-1,W,3))
    if ss>1:result=result.reshape((h,ss,w,ss,3)).mean(axis=(1,3))
    im=Image.fromarray(np.round(result*255).clip(0,255).astype(np.uint8))
    im.save(outputname or work/(mode+'.png'))
    print(mode,w,h,ss,ao,round(time.time()-t,2),'s')
if __name__=='__main__':render(sys.argv[1],*map(int,sys.argv[2:]))
