from vertical import *
from block import districts,corner_trees,sheet
import random
rng=random.Random(20261210)
def garage():
    for i,p in iterlayer(44):
        bay=Polygon(p).simplify(.002)
        # Preserve the 74th source outline at the east stair opening on its own review layer.
        if i==6485:
            circbed(0,'Review','review',bay.buffer(-.017,join_style='mitre'),-9.997,-9.977,.12)
            for j in [0,1]:
                corners=np.array(bay.exterior.coords)[:4]
                pathbox(0,'Review','review',corners[j],corners[j+2],.104,-9.997,-9.974)
            continue
        circbed(0,'Parking','stripe',bay.buffer(-.017,join_style='mitre'),-9.997,-9.980,.072)
        corners=np.array(bay.exterior.coords)[:4]
        edges=[(a,b) for a,b in pairwise([*corners,corners[0]]) if dist(a,b)<3.]
        # Wheel stops face the back of each double or single-loaded row.
        cx,cy=bay.centroid.coords[0]
        if abs(edges[0][0][0]-edges[0][1][0])>.8:
            a,b=max(edges,key=lambda pair:(1 if cy>30 else -1)*(pair[0][1]+pair[1][1]))
        else:
            back=min([20.3,37.9,54.75,72.25],key=lambda x:abs(x-cx))
            a,b=min(edges,key=lambda pair:abs(((pair[0]+pair[1])/2)[0]-back))
        # Small stop bars are fitted within the CAD stall markings.
        center=(a+b)/2
        diff=segment(center,bay.centroid.coords[0],.72)-center
        pathbox(0,'Parking','amber',segment(a,b,.47)+diff,segment(b,a,.47)+diff,.14,-9.988,-9.875)
    # Vehicle entry and the transverse run down to B2.
    d=dist(ramp_bottom,ramp_top)
    ang=degrees(atan2(ramp_dir[1],ramp_dir[0]))
    profile(1,'Garage','basalt',ramp_bottom,ang,[(0,-5.27),(d,-.28),(d,-.015),(0,-5)],7.58)
    for side in [-1,1]:
        off=side*3.89
        profile(1,'Garage','concrete',ramp_bottom,ang,[(0,-5.32),(d,-5.32),(d,.46),(0,.46)],.27,off)
        a,b=[p+off*ramp_perp for p in (ramp_bottom,ramp_top)]
        pathbox(7,'Entrance','limestone',a,b,.335,.46,.57)
        beam(1,'Garage','amber',(*(ramp_bottom+side*3.26*ramp_perp),-4.98),(*(ramp_top+side*3.26*ramp_perp),.008),.092,.024)
    for j in range(12):
        y=1.12+j*1.83
        a=ramp_bottom+ramp_dir*y
        z=-5+4.985*y/d
        pathbox(1,'Garage','tile',a-3.24*ramp_perp,a+3.24*ramp_perp,.102,z+.003,z+.040)
    for x0,y0,x1,y1 in [(16.59,50.77,42.19,58.62)]:
        profile(0,'Garage','basalt',(0,(y0+y1)/2),0,[(x0,-5.27),(x1,-10.27),(x1,-10),(x0,-5)],y1-y0)
        for y in [51.14,54.64,58.23]:beam(0,'Garage','stripe',(x0,y,-4.985),(x1,y,-9.985),.102,.024)
        for y in [50.71,58.68]:barrier(1,'Garage',[(16.62,y),(42.23,y)],-5.,1.01,True)
    # The south connector continues beyond the model via two parallel openings.
    for x in (46.2,63.):
        cuboid(0,'Passage','concrete',x-4.5,-25.50,-5.34,x+4.5,-8.10,-5.0)
        cuboid(0,'Passage','sand',x-1.4,-25.49,-9.997,x+1.4,6.98,-9.979)
        for y in (-24.8,-20.6,-16.4,-12.2,-8.,-4.,.2,4.4):
            cuboid(0,'Passage','ceiling',x-1.45,y-.058,-5.44,x+1.45,y+.058,-5.36)
    cuboid(0,'Passage','concrete',41.7,-8.1,-5.34,67.5,-.30,-5.0)
    cuboid(0,'Passage','concrete',42.30,-.30,-5.34,67.50,8.10,-5.0)
    # Eastern exits connect to the basement by level passageways.
    for k,(x0,y0,x1,y1) in enumerate(stairs_e):
        sy=y1+1.68 if k==0 else y0-1.68
        sign=-1 if k==0 else 1
        run=y1-y0+1.64
        x=(x0+x1)/2
        stairs(1,'Entrance','concrete',(x,sy),sign*90,x1-x0-.12,run,-5.,0.,30,.18,[-1.21,1.21])
        for xx in [x0-.101,x1+.101]:
            cuboid(1,'Entrance','concrete',xx-.093, min(sy,y0),-5.,xx+.093,max(sy,y1),0.)
            barrier(7,'Entrance',[(xx,min(sy,y0)),(xx,max(sy,y1))],0,1.08)
        barrier(7,'Entrance',[(x0-.10,sy),(x1+.10,sy)],0,1.08)
        for xx in [81.45,84.76]:
            pathbox(1,'Entrance','concrete',(xx,sy),(xx,33.30 if k==0 else 59.08),.17,-5.,-.31)
def plantbeds():
    # Close polylines split across entity boundaries in the DWG export.
    paths=[[10931,10888,10948,10947,10945,10928],[10914],[10916,10917,-10907,10918],
        [10924],[10929],[10974,-10972,10975],[10982,10983,-10984],[11013],[11175],[11177]]
    gardens=[]
    for ids in paths:
        raw=Polygon(chain(ids)).simplify(.065)
        g=raw.buffer(0).simplify(.04)
        assert g.geom_type=='Polygon' and g.area>16,(ids,g.area)
        gardens.append(g)
        inside=g.buffer(-.29,join_style='round',quad_segs=3).simplify(.052)
        prism(7,'Planting','porcelain',g,-.035,.32)
        prism(7,'Planting','hedge',inside,.32,.503)
    return gardens
def tree(x,y,r=2.25,z=-.02,h=6.72):
    cylinder(7,'Tree','bark',x,y,z,z+h*.68,.115+r*.026,9)
    n=rng.choice([8,9,10])
    new(7,'Tree',rng.choice(['sage','olive','leaf']), 'crown',[r,r*2.06,x,y,z+h-r*.94,n])
def site():
    lot=Polygon([(-11.37,6.2),(-11.39,33.08),(-10.90,37.9),(-9.69,41.4),(-7.7,42.97),(-4.48,43.38),(2.42,58.28),
        (11.60,78.71),(18.52,75.61),(22.47,76.84),(25.2,77.03),(76.7,76.9),(79.75,76.45),(81.19,74.96),
        (81.32,72.79),(84.65,72.79),(85.2,74.8),(86.47,76.36),(88.9,76.95),(102.8,76.87),(106.33,76.14),(109.18,74.04),
        (110.98,71.15),(109.9,20.72),(109.2,18.18),(107,16.45),(100.7,16.33),(85.36,16.49),(84.58,15.66),
        (84.57,14.42),(85.0,13.62),(105.5,13.35),(108.2,12.52),(109.67,9.76),(109.4,-3.90),
        (108.3,-10.57),(105.17,-16.3),(100.46,-20.01),(93.5,-22.39),(69.4,-22.31),(68.5,-21.4),(68.31,-19.9),(66.4,-18.8),
        (43.51,-18.7),(42.09,-19.16),(41.87,-21.40),(40.49,-22.2),(14.7,-21.73),(11.04,-20.46),(7.89,-17.6),(-8.55,-.64),(-10.38,2.2)])
    holes=sh.union_all([f1.buffer(.014,join_style='mitre'),drive.buffer(.025,join_style='mitre'),
        box(81.65,17.39,84.66,26.95),box(81.63,63.55,84.68,72.88)])
    podium=lot.difference(holes).simplify(.015)
    prism(7,'Ground','pavement',podium,-.31,-.021)
    # Surrounding road surface is trimmed at all underground openings.
    ground=sheet
    reserve=sh.union_all([lot,drive]).buffer(.016,join_style='mitre')
    prism(7,'Street','road',ground.difference(reserve).simplify(.035),-.49,-.16)
    # Continuous path in front of the rail station and a park on the western approach.
    park,green,edges=districts()
    gardens=plantbeds()
    # Paving joints in the open plazas, interrupted by the beds and building perimeter.
    paving=podium.difference(sh.union_all(gardens).buffer(.08,quad_segs=2))
    for y in np.arange(-19.2,77,4.2):
        for seg in sh.get_parts(paving.intersection(LineString([(-11,y),(111,y)]))):
            if seg.length>1.4:pathbox(7,'Plaza','tile',seg.coords[0],seg.coords[-1],.022,-.021,-.015)
    for x in np.arange(-8.4,110,4.2):
        for seg in sh.get_parts(paving.intersection(LineString([(x,-23),(x,79)]))):
            if seg.length>1.4:pathbox(7,'Plaza','tile',seg.coords[0],seg.coords[-1],.022,-.021,-.015)
    for a,b in [((-112,-35.62),(151,-37.74)),((116.45,-28),(119.75,123)),((128.62,-26),(131.86,123)),((20.9,81.43),(107,81.43))]:
        n=int(dist(a,b)/6.)
        for k in range(n):
            p=segment(a,b,k*6.0)
            q=segment(a,b,k*6.0+2.9)
            pathbox(7,'Street','stripe',p,q,.116,-.16,-.146)
    for x,y in [(91,-29),(117.1,3.1)]:
        for k in range(8):
            if x<100:cuboid(7,'Street','stripe',x-2,y-6.5+1.34*k,-.16,x+2,y-5.84+1.34*k,-.146)
            else:cuboid(7,'Street','stripe',x-5.6+1.45*k,y-2,-.16,x-4.91+1.45*k,y+2,-.146)
    for x,y in [(12.3,-16.06),(22.5,-16.16),(32.75,-16.23),(49.84,-5.56),(50.48,1.25),(61.7,-6.39),
        (67.8,1.63),(75.9,-16.4),(79.4,-11.8),(-6.05,2.87),(-6.80,10.22),(-6.7,17.12),
        (-6.7,30.45),(-6.7,38.05),(29.20,69.01),(37.2,69.11),(45.2,69.05),(53.2,69.05),(61.2,69.05),
        (103,44.8),(103,52.77),(103,60.16),(103,68.04),(89.38,29.2),(95.20,22.94),(100.62,27.95)]:
        tree(x,y,rng.uniform(1.8,2.59),.48,rng.uniform(5.62,7.19))
    for x,y in [(i,-20.11) for i in [16,22,28,34,76,83,90]]+[(107.98,j) for j in range(23,73,7)]+[(i,74.56) for i in range(27,75,7)]:
        tree(x,y,rng.uniform(1.63,2.12),-.02,rng.uniform(5.36,6.32))
    alltrees=[]
    for x,y in json.loads((inputs/'trees.json').read_text('utf8')):
        if -111<x<-16 and -27<y<121 and green.contains(Point(x,y)) and (y<56 or y>75) and (x>-72 or x<-104):
            if all(dist((x,y),other)>4.36 for other in alltrees):alltrees.append((x,y))
    for _ in range(176):
        x,y=rng.uniform(-71,-23.9),rng.uniform(-24.5,121.)
        if green.contains(Point(x,y)) and (y<56 or y>76) and all(dist((x,y),other)>5.1 for other in alltrees):alltrees.append((x,y))
    for x,y in alltrees:tree(x,y,rng.uniform(1.98,3.04),0,rng.uniform(5.91,8.14))
    corner_trees(tree)
def metro():
    # Only the station edge and the adjacent portion of the 13 line are shown.
    station=Polygon([(-103.89,-3.61),(-77.55,-4.3),(-75.624,124),(-101.652,124)])
    prism(8,'Station','concrete',station,10.35,11.40)
    pathbox(8,'Station','limestone',(-103.72,-3.65),(-101.5,124),.295,11.40,12.65)
    for start in [-3.62,72.22]:
        end=62.93 if start<0 else 123.94
        pathbox(8,'Station','limestone',(-77.52+(start+4.30)*.015,start),(-77.52+(end+4.3)*.015,end),.26,11.40,12.65)
    for offset in [-10,8.87]:
        for y in [2.0,26.5,51.2,76.1,97.2,119.55]:
            x=-91.05+offset+.015*y
            cuboid(8,'Station','concrete',x-.89,y-4.14,-.029,x+.89,y+4.14,10.36)
    for x in [-93.8,-88.28]:
        a,b=(x-.73,-48.95),(x+1.86,123.95)
        pathbox(8,'Track','track',a,b,4.84,11.4,11.62)
        for off in [-.73,.73]:
            pathbox(8,'Track','aluminium',a,b,.122,11.62,11.77,off)
        for j in range(93):
            y=-48+1.86*j
            xx=x+.015*y
            cuboid(8,'Track','rail',xx-1.50,y-.113,11.62,xx+1.50,y+.113,11.69)
    pathbox(8,'Station','concrete',(-91.78,-49),(-91.05,-3.61),14.66,10.06,11.40)
    cuboid(8,'Station','concrete',-92.76,-25.5,-.15,-90.06,-20.38,10.06)
    for y in [5,18,31,44,57,70,83,96,109,122]:
        for x in [-100.3,-82.0]:
            cylinder(8,'Station','aluminium',x+.015*y,y,11.4,14.52,.18,10)
    for x in [-100.3,-82.]:
        pathbox(8,'Station','porcelain',(x,-3.8),(x+1.905,123.94),6.12,14.48,14.86)
    prism(8,'Station','concrete',[(-76.663,63.36),(-76.50,63.36),(-76.41,71.93),(-76.56,71.93)],10.70,11.399)
def make_site():
    garage()
    site()
    metro()
