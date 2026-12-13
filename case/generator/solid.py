from data import *
from shapely.geometry.polygon import orient
from shapely.affinity import rotate, translate
from itertools import pairwise

# Glazing uses the same tints and names in Rhino, glTF, and the offline viewer.
colors={
    'limestone':('E5DCCA',1,.70,.04),'porcelain':('F3F0E8',1,.54,.05),
    'concrete':('C9C7C0',1,.81,0),'bulkhead':('BFC6C6',1,.72,.05),
    'floor':('E0DED7',1,.76,0),'roof':('D4D1C8',1,.82,0),
    'steel':('63737A',1,.36,.46),'aluminium':('B1BCBC',1,.35,.43),
    'shadow':('3B4D56',1,.44,.18),'glass':('6997A9',.41,.19,.14),
    'clear':('9AC5CF',.24,.20,.10),'frost':('9BC9CF',.68,.33,.12),
    'tread':('8C999E',1,.33,.46),'bronze':('BA8356',1,.40,.34),
    'ash':('C29368',1,.55,.04),'sand':('E2CEAB',1,.70,.02),
    'pavement':('D6D5CF',1,.88,0),'basalt':('A5ACAB',1,.80,0),
    'road':('919A9D',1,.88,0),'stripe':('F8F2DD',1,.65,0),
    'lawn':('A8B89B',1,.98,0),'hedge':('869F79',1,.97,0),
    'sage':('78977E',1,.90,0),'olive':('96AB80',1,.95,0),
    'leaf':('698978',1,.92,0),'bark':('8F7960',1,.93,0),
    'amber':('DD964C',1,.55,.08),'tile':('B9B5A9',1,.8,.01),
    'rail':('858F91',1,.47,.42),'track':('52656F',1,.66,.1),
    'ceiling':('F4EADB',1,.4,.03),'review':('E76A2B',1,.58,.02),
    'asphalt':('838C8F',1,.78,.02)
}
levels=['B2','B1','F1','F2','F3','F4','RF','Site','Metro']
level_titles=['B2   地库与地铁接口','B1   地下大厅','1F   城市门厅','2F   集市平台','3F   换乘连桥','4F   顶层','RF   屋面及采光顶','场地与景观','13号线环境示意']
categories={
 'Slab':'楼板及洞口','Wall':'内墙','Column':'柱网','Core':'交通核与井道',
 'FireStair':'楼梯间','Lift':'电梯门','Front':'石材围护','Glazing':'幕墙玻璃',
 'Frame':'幕墙龙骨','Cornice':'檐口与收边','Door':'出入口','Canopy':'入口雨棚',
 'Atrium':'中庭围栏','GlassStair':'磨砂玻璃楼梯','Escalator':'扶梯',
 'West':'西侧固定梯段','Landing':'换乘平台','Sidewall':'西侧随梯侧墙','Seat':'梯侧承托带',
 'Bridge':'13号线连桥','Support':'连桥支柱','Market':'集市平台','Winter':'西侧玻璃厅',
 'Railing':'栏板与扶手','Roof':'屋面','Skylight':'中庭采光顶','Parapet':'女儿墙',
 'Garage':'车道与坡道','Parking':'停车位','Review':'待核 · 东侧楼梯门前车位','Passage':'15号线接驳通道',
 'Ground':'场地铺装','Planting':'绿化池','Tree':'乔木','Street':'街道',
 'Station':'13号线站台','Track':'高架轨道','Entrance':'地下出入口','Deck':'休憩设施',
 'Plaza':'广场铺地','Beam':'梁与托架','Context':'沿街体量示意'}
pieces=[]
serial=Counter()
def number(x):
    x=round(float(x),5)
    return ('%.5f'%x).rstrip('0').rstrip('.') if x else '0'
def vec(q):return '('+','.join(map(number,q))+')'
def pts(q):return '['+','.join(vec(t) for t in q)+']'
def ring(q):
    a=np.round(np.asarray(q.coords)[:-1,:2],5)
    return a.tolist()
def new(f,cat,mat,kind,args,rot=(),shift=(0,0,0),source=None,origin=''):
    serial[f,cat]+=1
    name=levels[f]+'_'+cat+'_'+str(serial[f,cat]).zfill(3)
    pieces.append(dict(f=f,cat=cat,mat=mat,kind=kind,args=args,rot=rot,shift=shift,name=name,src=source,origin=origin))
def prism(f,cat,mat,shape,b,t,rot=(),shift=(0,0,0),source=None,origin=''):
    if not isinstance(shape,sh.Geometry):shape=Polygon(shape)
    if t<=b:raise ValueError((cat,b,t))
    if shape.is_empty:return
    if isinstance(shape,(sh.MultiPolygon,sh.GeometryCollection)):
        for sub in sh.get_parts(shape):
            if sub.area>.0001:prism(f,cat,mat,sub,b,t,rot,shift,source,origin)
        return
    if shape.area<.00001:return
    shape=orient(shape.simplify(.00008),sign=1)
    if not shape.is_valid:raise ValueError((f,cat,shape.wkt[:250]))
    ext=ring(shape.exterior)
    holes=[ring(r) for r in shape.interiors if Polygon(r).area>.00001]
    new(f,cat,mat,'poly',[ext,b,t,holes],rot,shift,source,origin)
def cuboid(f,cat,mat,x0,y0,b,x1,y1,t,origin=''):
    if min(x1-x0,y1-y0,t-b)<=0:raise ValueError((f,cat,x0,y0,b,x1,y1,t))
    new(f,cat,mat,'box',[(x1-x0,y1-y0,t-b),((x1+x0)/2,(y1+y0)/2,(b+t)/2)],origin=origin)
def pathbox(f,cat,mat,a,b,width,z1,z2,offset=0,origin=''):
    a,b=np.array(a,dtype=float),np.array(b,dtype=float)
    d=b-a
    length=np.linalg.norm(d)
    if length<.0001:return
    n=np.array([-d[1],d[0]])/length
    a+=n*offset
    b+=n*offset
    n*=width/2
    prism(f,cat,mat,[a-n,b-n,b+n,a+n],z1,z2,origin=origin)
def beam(f,cat,mat,a,b,width,h):
    x,y,z=a
    dx,dy,dz=np.array(b)-a
    run=hypot(dx,dy)
    c=(x+dx/2,y+dy/2,z+dz/2)
    if run<.0001:
        cuboid(f,cat,mat,x-width/2,y-width/2,min(z,b[2]),x+width/2,y+width/2,max(z,b[2]))
    elif abs(dz)<.0001:
        pathbox(f,cat,mat,a[:2],b[:2],width,z-h/2,z+h/2)
    else:
        new(f,cat,mat,'box',[(hypot(run,dz),width,h),(0,0,0)],[(0,-degrees(atan2(dz,run)),0),(0,0,degrees(atan2(dy,dx)))],c)
def profile(f,cat,mat,start,angle,outline,width,offset=0,source=None):
    # Horizontal coordinate follows the path, vertical coordinate is elevation.
    prism(f,cat,mat,outline,offset-width/2,offset+width/2,[(90,0,0),(0,0,angle)],(*start,0),source=source)
def cylinder(f,cat,mat,x,y,z0,z1,r,n=12):
    new(f,cat,mat,'cyl',[r,z1-z0,n,(x,y,(z1+z0)/2)])
def segment(a,b,d):
    v=np.array(b)-a
    return np.array(a)+v*(d/np.linalg.norm(v))
def pathpoints(s):
    return list(s.exterior.coords) if isinstance(s,Polygon) else list(s)
post_locations=set()
def barrier(f,cat,path,z,h=1.12,opaque=False,posts=2.1):
    for a,b in pairwise(pathpoints(path)):
        length=dist(a,b)
        if length<.012:continue
        pathbox(f,cat,'limestone' if opaque else 'clear',a,b,.18 if opaque else .044,z,z+h-.06)
        pathbox(f,cat,'steel',a,b,.195 if opaque else .075,z+h-.06,z+h)
        if not opaque:
            pathbox(f,cat,'aluminium',a,b,.085,z,z+.115)
            for i in range(ceil(length/posts)):
                x,y=segment(a,b,length*i/ceil(length/posts))
                key=(f,cat,round(x,2),round(y,2),round(z,3))
                if key in post_locations:continue
                post_locations.add(key)
                cuboid(f,cat,'steel',x-.025,y-.025,z,x+.025,y+.025,z+h-.06)
def circbed(f,cat,mat,base,z1,z2,thick):
    prism(f,cat,mat,base.difference(base.buffer(-thick,join_style='mitre')),z1,z2)
def save():
    # Name repeated primitives exactly like the browser seed. Geometry is emitted
    # by the shared JS compiler after the Python recipe has built the part list.
    order={k:i for i,k in enumerate(categories)}
    pieces.sort(key=lambda p:(p['f'],order[p['cat']]))
    groups=defaultdict(list)
    for p in pieces:
        k=p['kind']
        if k in ('box','cyl') and not p['rot'] and not any(p['shift']):
            a=p['args']
            shape=vec(a[0]) if k=='box' else vec(a[:3])
            key=(p['f'],p['cat'],p['mat'],k,shape)
        else:key=p['name']
        groups[key].append(p)
    for items in groups.values():
        for start in range(0,len(items),64):
            batch=items[start:start+64]
            for item in batch:item['sculta']=batch[0]['name']
    meta=dict(materials=colors,categories=categories,levels=levels,titles=level_titles,z=Z,origin=[0,0,0],angle=0)
    for key,values in [('parts',pieces),('catalog',meta)]:
        (work/(key+'.json')).write_text(json.dumps(values,ensure_ascii=False,default=float,allow_nan=False,separators=(',',':'))+'\n','utf8',newline='\n')
    print('Generated',len(pieces),'components')
