from source import *
import json
import numpy as np
from math import *
import rhino3dm as rh
import uuid
from archive import export_generated
settings_path=work/'settings.json'
settings=json.loads(settings_path.read_text('utf8')) if settings_path.is_file() else {}
grid=settings.get('template')=='grid'
colors=settings['materials']
A,O,M=0.,np.zeros(3),np.eye(3)
levels=LV=settings['levels']
level_titles=settings['titles']
categories=settings['categories']
Z=settings['z']
doc=rh.File3dm()
doc.Settings.ModelUnitSystem=rh.UnitSystem.Meters
doc.Settings.ModelAbsoluteTolerance=.001
doc.Settings.ModelAngleToleranceDegrees=.1
doc.Settings.ModelDistanceDisplayPrecision=3
doc.Settings.GridDefaults.ShowGrid=False
doc.Settings.GridDefaults.ShowGridAxes=False
doc.ApplicationName='Text to Architecture'
doc.ApplicationDetails='https://github.com/MooseeZ/text-to-architecture'
doc.Strings.SetString('项目','规则柱网建筑' if grid else '通勤广场')
doc.Strings.SetString('定位','西南轴线交点为局部原点，首层完成面 Z = 0 m。')
doc.Strings.SetString('楼层',json.dumps(dict(zip(levels,Z))))
doc.Strings.SetString('范围','建筑方案研究。西侧楼梯等按断面生成。尚未进行结构与规范核验。')
if not grid:doc.Strings.SetString('待核','B2 东侧楼梯门前橙色车位需复核。')
data=json.loads((work/'parts.json').read_text('utf8'))
# The CLI supplies the same part records and the selected material palette.
if settings:
    colors.update(settings['materials'])
    categories.update(settings['categories'])
    doc.Strings.SetString('参数',json.dumps(settings['params'],ensure_ascii=False))
P3=rh.Point3d
V3=rh.Vector3d
zero=P3(0,0,0)
AXES=[V3(1,0,0),V3(0,1,0),V3(0,0,1)]
align=rh.Transform.Rotation(A,AXES[2],zero)
move=rh.Transform.Translation(*O)
def rgb(s):
    return tuple(int(s[i:i+2],16) for i in (0,2,4))+(255,)
def add_layer(name,parent=None,color='647681'):
    l=rh.Layer()
    l.Name=name
    l.Color=rgb(color)
    if parent is not None:l.ParentLayerId=doc.Layers.FindIndex(parent).Id
    l.IsExpanded=False
    idx=len(doc.Layers)
    doc.Layers.Add(l)
    return idx
base=add_layer('工作图层')
doc.Settings.CurrentLayerId=doc.Layers.FindIndex(base).Id
parents=[add_layer(title) for title in level_titles]
planes=[]
for f,z in enumerate(Z):
    cp=rh.ConstructionPlane()
    cp.Name=LV[f]+'  '+('±0.00' if abs(z)<1e-6 else f'{z:+.2f}')+' m'
    cp.Plane=rh.Plane(P3(*(O+np.array([0,0,z]))),V3(*M[:,0]),V3(*M[:,1]))
    cp.GridLineCount=140
    cp.GridSpacing=settings['params']['spacing']/6 if grid else 1.4
    cp.ThickLineFrequency=6
    cp.SnapSpacing=.10
    cp.ShowGrid=False
    cp.ShowAxes=False
    planes.append(cp)
    doc.NamedConstructionPlanes.Add(cp)
layers={}
mats={}
for key,(color,alpha,rough,metal) in colors.items():
    m=rh.Material()
    m.Name=('Grid  ' if grid else 'Plaza  ')+key
    m.DiffuseColor=rgb(color)
    m.Transparency=1-alpha
    m.TransparentColor=rgb(color)
    m.Shine=(1-rough)*120
    m.Reflectivity=metal*.28
    mats[key]=len(doc.Materials)
    doc.Materials.Add(m)
def path(out,z):
    return rh.PolylineCurve([P3(float(x),float(y),float(z)) for x,y in [*out,out[0]]])
def extrusion(poly,b,t,holes=()):
    e=rh.Extrusion.Create(path(poly,b),t-b,True)
    if not e:raise ValueError(('unbuilt',poly[:5]))
    if holes:
        ok,tr=e.GetProfileTransformation(0).TryGetInverse()
        assert ok
        for h in holes:
            inner=path(h,b)
            assert inner.Transform(tr)
            assert e.AddInnerProfile(inner)
        assert e.ProfileCount==len(holes)+1
    return e
def crown(args):
    radius,h,x,y,z,n=args
    mesh=rh.Mesh()
    v=mesh.Vertices
    v.Add(x,y,z-h*.48)
    for w,k in [(.67,-.38),(.94,-.18),(1,.07),(.79,.31),(.45,.46)]:
        for j in range(n):
            a=2*pi*j/n
            v.Add(x+radius*w*cos(a),y+radius*w*sin(a),z+h*k)
    v.Add(x,y,z+h*.51)
    for j in range(n):
        a,b=j+1,(j+1)%n+1
        mesh.Faces.AddFace(0,b,a)
        for k in range(4):
            i=k*n
            mesh.Faces.AddFace(a+i,b+i,b+n+i,a+n+i)
        mesh.Faces.AddFace(a+4*n,b+4*n,5*n+1)
    mesh.Normals.ComputeNormals()
    mesh.Compact()
    return mesh
def make(p):
    k=p['kind'];a=p['args']
    if k=='poly':g=extrusion(*a)
    if k=='box':
        (w,d,h),(x,y,z)=a
        g=extrusion([(x+u*w/2,y+v*d/2) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]],z-h/2,z+h/2)
    if k=='cyl':
        rad,h,n,(x,y,z)=a
        g=extrusion([(x+rad*cos(2*pi*j/n),y+rad*sin(2*pi*j/n)) for j in range(n)],z-h/2,z+h/2)
    if k=='crown':g=crown(a)
    for rot in p['rot']:
        for k,angle in enumerate(rot):
            if angle:assert g.Transform(rh.Transform.Rotation(radians(angle),AXES[k],zero))
    if any(p['shift']):assert g.Transform(rh.Transform.Translation(*p['shift']))
    assert g.Transform(align)
    assert g.Transform(move)
    return g
def assign(p):
    f,cat,m=p['f'],p['cat'],p['mat']
    if (f,cat) not in layers:
        layers[f,cat]=add_layer(categories[cat],parents[f],colors[m][0])
    a=rh.ObjectAttributes()
    a.LayerIndex=layers[f,cat]
    a.Name=categories[cat]+'  '+p['name']
    a.MaterialIndex=mats[m]
    a.MaterialSource=rh.ObjectMaterialSource.MaterialFromObject
    a.ObjectColor=rgb(colors[m][0])
    a.ColorSource=rh.ObjectColorSource.ColorFromObject
    a.WireDensity=-1
    a.SetUserString('Sculta',p['sculta'])
    a.SetUserString('构件',p['name'])
    a.SetUserString('楼层',level_titles[f])
    if p['src'] is not None:
        a.SetUserString('几何','局部断面重建')
    elif cat=='Review':
        a.SetUserString('说明','东侧楼梯间门前车位与净开口投影重叠约 0.73 m。原图共 74 框，汇报为 73 个，实际取舍待核。')
    elif p['origin']:a.SetUserString('来源',p['origin'])
    return a
def view(name,center,offset,span,active=False,top=False):
    v=rh.ViewInfo()
    v.Name=name
    v.SetWindowPosition(0.,1.,0.,1.)
    v.ShowConstructionGrid=False
    v.ShowConstructionAxes=False
    v.ShowWorldAxes=False
    v.SetConstructionPlane(planes[0 if grid else 2])
    v.DisplayModeId=uuid.UUID('8bc8debe-c83b-4c47-b13c-9db074510cac')
    vp=v.Viewport
    vp.Id=uuid.uuid4()
    target=np.array(center)@M.T+O
    offset=np.array(offset)@M.T
    offset=offset/np.linalg.norm(offset)
    c=target+offset*410
    assert vp.SetCameraLocation(P3(*c))
    if not top:
        # An axial elevation can be parallel to the initial camera-up vector.
        assert vp.SetCameraDirection(V3(-1.,1.,-.5))
        assert vp.SetCameraUp(V3(0.,0.,1.))
    assert vp.SetCameraDirection(V3(*-offset))
    assert vp.SetCameraUp(V3(*M[:,1]) if top else V3(0.,0.,1.))
    vp.TargetPoint=P3(*target)
    vp.SetScreenPort(0,1536,960,0,0,65535)
    vp.SetFrustum(-span*.5,span*.5,-span*.3125,span*.3125,.1,1600)
    assert vp.IsValid
    if active:
        doc.Settings.ActiveViewId=vp.Id
        doc.Views.Add(v)
        vp.Id=uuid.uuid4()
    v.NamedViewId=uuid.uuid4()
    doc.NamedViews.Add(v)
def write():
    for p in data:
        try:
            g=make(p)
            if not g.IsValid or not (g.IsClosed if p['kind']=='crown' else g.IsSolid):
                raise ValueError((p['name'],g.IsValidWithLog))
            a=assign(p)
            doc.Objects.Add(g,a)
        except Exception:
            print(p['name'],str(p['args'])[:160]);raise
    if grid:
        p=settings['params']
        w=p['baysX']*p['spacing']
        h=p['baysY']*p['spacing']
        d=Z[-1]+p['parapet']
        middle=(w/2,h/2-p['canopy']/2,d/2)
        span=max(w+h+6,1.7*d+.92*(w+h)+10)
        view('东南鸟瞰',middle,(.81,-1,.78),span,True)
        view('屋顶平面',middle,(0,0,1),max(w+6,1.65*(h+p['canopy']+5)),top=True)
        view('南立面',middle,(0,-1,0),max(w+6,1.7*(d+4)))
        assert len(doc.Objects)==len(data)
        export_generated(doc,work/'Grid.3dm')
        return
    view('东南鸟瞰',(37,31,8),(.81,-1,.64),148,True)
    view('西侧换乘',(15,40,7),(-1,-.59,.61),112)
    view('总平面',(19,37.5,0),(0,0,1),305,top=True)
    view('连桥全景',(19,39,4),(.24,-1.26,1.28),326)
    view('中庭与南入口',(52,21,10),(.62,-1,.27),82)
    view('主楼俯视',(39,31,0),(0,0,1),124,top=True)
    view('南立面',(40,30,7),(0,-1,0),113)
    assert len(doc.Objects)==len(data)
    print('Objects',len(data),'Layers',len(doc.Layers),'Views',len(doc.NamedViews))
    export_generated(doc,work/'Plaza.3dm')
if __name__=='__main__':write()
