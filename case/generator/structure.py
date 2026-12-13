from solid import *
from shapely.ops import triangulate

def arcxy(cx,cy,r,start,end,count=14):
    return [(cx+r*cos(radians(a)),cy+r*sin(radians(a))) for a in np.linspace(start,end,count+1)]

main=Polygon([(24.9,8.1),(67.5,8.1),(75.9,16.5),(75.9,59.1),(24.9,59.1)])
f1=Polygon([(-.30,8.10),(8.1,-.30),(42.30,-.30),(42.30,8.1),(67.5,8.1),
    (67.5,16.50),(75.9,16.50),(75.9,59.1),(24.9,59.1),(24.9,50.70),
    (16.5,50.70),(16.5,48.02),(7.5,48.02),(2.10,43.11),(2.10,33.9),(-.3,33.9)])
f2=Polygon([(-.3,8.1),(8.1,-.3),(42.3,-.3),(42.3,8.1),(67.5,8.1),(75.9,16.5),
    (75.9,59.1),(24.9,59.1),(24.9,50.7),(16.5,50.7),(16.5,48.02),(8.35,48.02),
    (8.35,43.77),(4.68,43.77),(4.68,38.58),(8.35,38.58),(8.35,25.18),(-.30,25.18)])
b2=Polygon([(-.3,8.1),(8.1,-.3),(41.7,-.3),(41.7,-25.50),(50.7,-25.50),
    (50.7,-8.70),(58.5,-8.70),(58.5,-25.50),(67.5,-25.50),(67.5,8.10),
    (75.90,16.5),(75.90,59.1),*arcxy(8.1,50.7,8.4,90,180)])
b1=Polygon([(-.3,8.1),(8.1,-.3),(42.3,-.3),(42.3,8.1),(67.5,8.1),
    (75.9,16.5),(75.9,33.30),(84.3,33.3),(84.3,59.1),(16.5,59.1),
    (15.1,59.45),(13.99,60.30),(13.30,61.61),(13.23,62.8),(2.22,57.84),(.74,54.53),(.01,52.67),(-.3,50.68)])
outline=[b2,b1,f1,f2,main,main,main]
atrium=Polygon(P[11894][0][:,:2]).simplify(.009)
well=Polygon([(42.15,25.65),(58.5,25.50),(58.5,41.70),(42.30,41.70)])
# The lower landing of the atrium has two radiused wings in the CAD layer.
def chain(ids):
    return [tuple(q) for j in ids for q in P[abs(j)][0][::1 if j>0 else -1,:2]]
nw=Polygon([*chain([9534,9535,9537,9538,9539,9540,9541,9542,9543,9544]),(46.1,36.32),(47.66,37.7)])
se=Polygon([*chain([9545,-9551,9552,-9553,-9550]),(51,29.7),(54.8,30.3),(54.8,32.42),*chain([-9546,9548,-9547])])
assert se.is_valid and nw.is_valid
atrium_low=sh.union_all([atrium,nw,se]).buffer(.013,join_style='mitre').buffer(-.013,join_style='mitre').simplify(.016)
lift_voids=[box(39.67,8.51,42.08,11.16),box(39.67,11.4,42.08,13.72),box(39.68,13.96,42.07,16.80),
    box(58.80,56.21,61.17,58.65),box(61.43,56.21,63.85,58.65)]
# First landing along the two flight edges, stair width and run.
cores={
    'south':((33.74,14.93),-90,2.71,4.30),
    'east':((75.435,27.10),90,3.05,4.29),
    'ne':((67.22,52.24),90,3.05,4.29),
    'north':((40.37,58.56),180,3.10,4.31),
    'west':((20.02,35.72),90,3.06,4.33),
    'westB':((11.65,35.72),90,3.06,4.33)}
def core_list(f):
    names=['south','east','ne']
    if f in [0,1,2]:names.append('westB' if f==0 else 'west')
    if f>=2:names.append('north')
    return names
def cpoints(key):
    start,angle,w,d=cores[key]
    u=np.rint([cos(radians(angle)),sin(radians(angle))])
    n=np.array([-u[1],u[0]])
    return np.array(start),angle,w,d,u,n
def cutcore(key):
    a,ag,w,d,u,n=cpoints(key)
    return Polygon([a-.015*u-.02*n,a+(d+.02)*u-.02*n,a+(d+.02)*u+(w+.02)*n,a-.015*u+(w+.02)*n])
# Pair of parallel escalators, CAD centreline bank and lower to upper comb.
esc_banks=[[(6.33,25.15,37.96)],[(10.46,25.46,38.36),(64.53,29.55,42.72)],
           [(6.45,25.56,38.57),(64.53,24.9,38.0)],[(6.45,42.40,55.51),(64.53,24.9,38.0)],[(64.53,24.9,38.0)]]
ramp_top=np.array([15.0635,77.1575])
ramp_bottom=np.array([5.888,56.727])
ramp_dir=(ramp_top-ramp_bottom)/np.linalg.norm(ramp_top-ramp_bottom)
ramp_perp=np.array([-ramp_dir[1],ramp_dir[0]])
drive=Polygon([ramp_top+ramp_perp*3.82,ramp_bottom+ramp_perp*3.82,ramp_bottom-ramp_perp*3.82,ramp_top-ramp_perp*3.82])
cut_west=box(11.10,25.20,16.485,41.70)
stairs_e=[(81.72,17.44,84.58,25.20),(81.70,65.29,84.61,72.78)]
slabs=[]
def deck(f):
    shape=outline[f]
    cuts=[]
    if f in [1,2,3,4,5]:
        cuts.extend(lift_voids)
        cuts.extend(cutcore(k) for k in core_list(f-1))
        for x,y0,y1 in esc_banks[f-1]:
            if f==4 and x<10:continue
            cuts.append(box(x-1.714,y0+.80,x+1.714,y1-.70))
    if f==1:
        cuts.extend([box(16.61,50.69,42.24,58.7),box(.36,26.05,4.54,37.82)])
        shape=shape.union(box(81.37,17.24,84.86,33.85)).union(box(81.37,58.72,84.86,72.96))
    if f==2:
        cuts.extend([atrium_low,box(12.31,26.19,16.38,37.91)])
    if f==3:cuts.append(cut_west)
    # The three return edges on the 3F floor layer form the roof of the 2F west wing.
    if f==4:shape=shape.union(box(16.493,16.498,25.2,50.70))
    if f in (3,4,5):cuts.append(atrium)
    if f==6: cuts.append(well)
    shp=shape.difference(sh.union_all(cuts)).simplify(.001)
    slabs.append(shp)
    z=Z[f]
    thickness=[.42,.34,.32,.32,.32,.32,.34][f]
    prism(f,'Roof' if f==6 else 'Slab','roof' if f==6 else ('asphalt' if f==0 else 'concrete' if f==1 else 'floor'),shp,z-thickness,z,origin='轮廓及预留洞按平面复原，板厚推定')
    print(LV[f],round(shp.area,3),shp.geom_type,len(shp.interiors) if shp.geom_type=='Polygon' else len(shp.geoms))
    if f in [3,4,5]:
        curb=atrium.buffer(.30,join_style='mitre')
        prism(f,'Atrium','porcelain',curb.difference(atrium),z,z+.13)
        rail=atrium.buffer(.19,join_style='mitre')
        circbed(f,'Atrium','clear',rail,z+.13,z+1.10,.042)
        circbed(f,'Atrium','bronze',rail.buffer(.02,join_style='mitre'),z+1.10,z+1.16,.085)
        for d in np.linspace(0,rail.length,24,endpoint=False):
            p=rail.exterior.interpolate(d)
            cylinder(f,'Atrium','steel',p.x,p.y,z+.13,z+1.11,.029,8)
    if f==4:
        cuboid(f,'Roof','roof',16.494,16.50,11.4,24.902,50.69,11.43)
        for a,b in [((16.54,16.55),(24.9,16.55)),((16.54,16.55),(16.54,50.64)),((16.54,50.64),(24.9,50.64))]:
            pathbox(f,'Roof','aluminium',a,b,.135,11.40,11.55)
    if f==3:
        barrier(f,'Railing',[(11.01,25.15),(11.01,41.8),(16.47,41.8)],z)
        barrier(f,'Railing',[(11.01,25.15),(16.47,25.15)],z)
        barrier(f,'Market',[(-.2,24.7),(-.2,8.16),(8.15,-.19),(42.18,-.19),(42.18,8.07)],z,1.04,True)
        pathbox(f,'Market','ash',(8.52,1.17),(32.84,1.17),1.33,z+.006,z+.04)
        for a,b in [((.88,9.25),(.88,22.93)),((9.04,.57),(32.24,.57)),((34.5,.57),(41.4,.57)),((41.39,.58),(41.39,7.05))]:
            pathbox(f,'Market','limestone',a,b,.87,z+.01,z+.5)
            pathbox(f,'Market','hedge',a,b,.73,z+.5,z+.88)
        prism(3,'Market','sand',Polygon([(2.4,8.65),(9.05,2.44),(33.45,2.44),(33.45,7.86),(24.69,7.86),(24.69,16.31),(16.27,16.31),(16.27,24.49),(2.4,24.49)]),6.001,6.03)
        for x in [6.4,12.4,18.4,24.4,30.4]:
            y=6.04
            cuboid(3,'Deck','ash',x-1.62,y-.42,6.82,x+1.62,y+.42,6.91)
            for dx in [-1.25,1.25]:cuboid(3,'Deck','steel',x+dx-.06,y-.32,6.03,x+dx+.06,y+.32,6.82)
            for dy in [-1,1]:
                cuboid(3,'Deck','ash',x-1.44,y+dy-.2,6.43,x+1.44,y+dy+.2,6.53)
                for dx in [-1.1,1.1]:cuboid(3,'Deck','steel',x+dx-.06,y+dy-.16,6.03,x+dx+.06,y+dy+.16,6.43)
# Only spans that are expressed as glazed openings in the perspective study.
slots=[
    ((8.36,-.11),(41.85,-.11),1.03),((-.11,8.44),(-.11,20.44),1.25),
    ((42.4,8.29),(59.04,8.29),1.05),((75.7,16.9),(75.7,24.7),1.05),
    ((75.70,34.12),(75.70,49.98),1.04),((42.45,58.88),(54.28,58.88),1.05),
    ((16.7,21.45),(16.7,33.26),1.1),((16.78,42.36),(16.78,46.20),1.0)]
upper_slots=[
    ((42.40,8.29),(59.04,8.29),1.1),((67.37,8.27),(75.72,16.62),.72),
    ((75.70,16.75),(75.70,24.83),1.10),((75.70,34.07),(75.70,50.17),1.1),
    ((42.45,58.88),(58.35,58.88),1.04),((25.09,50.74),(25.09,58.47),1.0)]
def window_list(f):
    if f<2:return []
    if f==2:return slots
    if f==3:return upper_slots+[((16.70,17.10),(16.70,33.23),1.06),((16.69,42.33),(16.69,47.75),1.0),((25.37,8.3),(33.19,8.3),.94)]
    return upper_slots+[((25.10,17.34),(25.10,47.68),.90),((25.33,8.28),(33.15,8.28),.96)]
def add_structure(f):
    layer=W[f]
    z=Z[f]
    t=Z[f+1]-(.34 if f+1 in (1,6) else .32)
    old=[]
    for i,p in iterlayer(layer+1):
        shape=Polygon(p)
        if any(g.intersection(shape).area>.34 for g in old):continue
        old.append(shape)
        ct=t
        if f==1 and i in [6833,6834,6837,6838,6852,6853]:ct=0.
        if f==1 and not f1.intersects(shape):ct=-.31
        prism(f,'Column','porcelain' if f>=2 else 'concrete',shape,z,ct,origin=str(i))
    mask=sh.union_all([LineString([a,b]).buffer(w/2,cap_style='flat') for a,b,w in window_list(f)])
    old=[]
    skip={5345,5347,5374,5375,5376,5377,5378,5379,5380,5381,6759,6760,6712,
          8617,8619,8620,8622,11474,11476,11477,11531,11533,11534,11535,
          13248,13249,13285,13287,13288,13289,13298,13299,13300,13301}
    for i,p in iterlayer(layer):
        shape=Polygon(p)
        if i in skip or shape.area<.028:continue
        c=shape.centroid
        if f==5 and c.x<24.86:continue
        if f>=2 and c.x<16.5 and c.y>45 and shape.area<2:continue
        if i==5367:continue
        if f>=2:shape=shape.difference(mask)
        if shape.is_empty:continue
        if any(g.intersection(shape).area>.95*shape.area for g in old):continue
        old.append(shape)
        cat='Wall'
        mat='bulkhead' if f<2 else 'porcelain'
        if f==0 and c.y<-.60:cat='Passage'
        if f>=2 and (outline[f].boundary.distance(c)<.52 or i in [14569,13286,11532,8628,8654,8655,11498,13266,14550]):
            cat='Front'
            mat='limestone'
        if f<2 and c.y>50.26 and c.x<43:cat='Garage'
        if i in [6713,6723]:continue
        if i in (11529,11530,11536,8621,8623):
            # Full-height returns follow the edge of the open stair where unobstructed.
            cat='Sidewall'
            t1=z+1.10
        else:t1=t
        if i in [8624,8669]:shape=shape.difference(box(8.22,33.20,16.49,34.10))
        if f==0 and 8.0<c.x<8.6 and 33<c.y<43:shape=shape.difference(box(8.0,34.97,8.6,40.55))
        if f==1 and i in [6797,6742]:shape=shape.difference(box(.31,24.88,16.36,25.42))
        if f==0 and i==5411:shape=shape.difference(box(43.82,8.0,49.7,8.6)).difference(box(59.4,8,65.06,8.6))
        if f==0 and i==5341:shape=shape.difference(box(41.79,-.4,42.2,.2))
        if f==0 and i==5436:shape=shape.difference(box(40.97,50.2,43,50.8))
        if f>=2 and c.x<10 and c.y>41:cat='Sidewall'
        if f==5 and i==14571:cat='Front'
        for sub in sh.get_parts(shape):
            if sub.area<.012:continue
            prism(f,cat,mat,sub.simplify(.001),z,t1,origin=str(i))

def make_structure():
    for f in range(7):
        deck(f)
        if f<6:add_structure(f)
if __name__=='__main__':
    make_structure()
    save()
