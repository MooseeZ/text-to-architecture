from structure import *
def screen(f,a,b,z,h,step=1.66,glass='glass',cat='Glazing',frame='Frame',split=True,offset=0.0,door=False):
    length=dist(a,b)
    count=max(1,round(length/step))
    htop=z+h
    um=.095 if cat=='Glazing' else .078
    pathbox(f,cat,glass,a,b,.046,z+.045,htop-.042,offset)
    step0=length/count
    for i in range(count+1):
        d=min(length-um/2,max(um/2,i*step0))
        p,q=segment(a,b,d-um/2),segment(a,b,d+um/2)
        pathbox(f,frame,'steel',p,q,.177,z,htop,offset)
        if door and i>0:
            pa=segment(a,b,d-.14)
            pb=segment(a,b,d-.095)
            pathbox(f,frame,'bronze',pa,pb,.23,z+.88,z+1.62,offset)
    for level in ([.06,h-.055]+([h*.65] if split and h>3.5 else [])):
        pathbox(f,frame,'steel',a,b,.135,z+level-.045,z+level+.045,offset)
    if cat=='Glazing' and not door:
        pathbox(f,frame,'aluminium',a,b,.235,z-.08,z+.036,offset)
def doors(f,a,b,z,top,glass='glass'):
    screen(f,a,b,z,2.95,1.2,glass,'Door','Door',False,door=True)
    pathbox(f,'Door','bronze',a,b,.285,z+2.95,z+3.085)
    if top>z+3.11:screen(f,a,b,z+3.085,top-z-3.085,1.64,glass,'Door','Door',False)
def screens():
    for f in [2,3,4,5]:
        z=Z[f]
        top=Z[f+1]
        for j,(a,b,w) in enumerate(window_list(f)):
            if f==2 and j in (2,4,6,7):
                if j==2:p,q=(42.42,8.29),(46.35,8.29)
                if j==4:p,q=(75.70,39.10),(75.70,41.21)
                if j==6:p,q=(16.70,21.5),(16.7,24.98)
                if j==7:p,q=a,b
                for start,end in ((a,p),(q,b)):
                    if dist(start,end)>.25:screen(f,start,end,z,top-z-.35)
                doors(f,p,q,z,top-.35)
            elif f==3 and j==6:
                doors(f,(16.7,19.04),(16.7,23.58),z,top-.35)
                screen(f,a,(16.7,19.04),z,top-z-.35)
                screen(f,(16.7,23.58),b,z,top-z-.35)
            else:
                screen(f,a,b,z,top-z-.35,1.62 if j!=1 else 1.55)
            pathbox(f,'Cornice','shadow',a,b,.273,top-.38,top-.305)
        # Border spandrels in front of the recessed plate edge.
        if f>2:
            for a,b in [((42.32,8.03),(59.06,8.03)),((67.49,8.01),(75.99,16.51)),((75.98,16.51),(75.98,24.89)),((75.98,34.01),(75.98,50.21)),((42.31,59.18),(58.47,59.18))]:
                pathbox(f,'Cornice','steel',a,b,.115,top-.39,top-.055)
                pathbox(f,'Cornice','aluminium',a,b,.148,top-.105,top)
            for a,b,spans in [((33.36,8.054),(42.31,8.054),5),((59.09,8.054),(67.47,8.054),5),((75.95,24.93),(75.95,34.03),5),((75.95,50.22),(75.95,59.12),5)]:
                panelline(f,a,b,z,top,spans)
        else:
            panelline(f,(33.36,8.054),(42.19,8.054),z,top,5)
            panelline(f,(59.09,8.054),(67.47,8.054),z,top,5)
            panelline(f,(75.95,26.88),(75.95,34.03),z,top,4)
            panelline(f,(75.95,50.22),(75.95,59.12),z,top,5)
    doors(2,(69.3,16.70),(75.54,16.70),0,5.66)
    doors(2,(4.99,4.34),(7.93,1.43),0,5.66)
    doors(2,(-.10,20.92),(-.10,24.27),0,5.66)
    doors(2,(25.1,50.62),(25.1,52.28),0,5.66)
    doors(2,(54.47,58.89),(58.54,58.89),0,5.66)
    for a,b in [((8.05,-.33),(42.35,-.33)),((-.33,8.11),(8.08,-.33)),((-.33,8.11),(-.33,24.91)),((42.35,-.33),(42.35,8.09)),((42.35,8.07),(67.5,8.07)),((67.5,8.07),(75.96,16.53)),((75.96,16.53),(75.96,24.9))]:
        pathbox(2,'Cornice','porcelain',a,b,.185,5.51,6.04)
        pathbox(2,'Cornice','steel',a,b,.192,5.46,5.52)
    # Set-back glass entry under the chamfer.
    for i in range(6):
        x=43.2+2.6*i
        beam(2,'Canopy','steel',(x,8.09,3.4),(x,4.82,3.17),.108,.148)
    cuboid(2,'Canopy','clear',42.60,4.79,3.36,56.86,8.11,3.44)
    pathbox(2,'Canopy','aluminium',(42.6,4.8),(56.86,4.8),.09,3.21,3.44)
def panelline(f,a,b,z,t,n):
    d=dist(a,b)
    pathbox(f,'Front','limestone',a,b,.086,z,t)
    for k in range(1,n):
        u=d*k/n
        pathbox(f,'Front','tile',segment(a,b,u-.013),segment(a,b,u+.013),.094,z,t)
    for h in np.linspace(z,t,round((t-z)/1.13)+1)[1:]:
        pathbox(f,'Front','tile',a,b,.094,h-.025,h-.003)
def west_glass():
    # Greenhouse shape follows the curtain-wall lines instead of a rectangular mass.
    # Work up to the actual underside of the two retained lower flights and half-landing.
    soffit=[(31.32,2.42),(32.114,2.93),(34.254,2.93),(38.574,5.68)]
    profile(2,'Winter','clear',(2.17,0),90,[(31.32,.042),(38.574,.042),*soffit[::-1]],.046)
    cuboid(2,'Winter','steel',2.095,31.32,.014,2.245,38.574,.105)
    for (a,ha),(b,hb) in pairwise(soffit):
        beam(2,'Winter','steel',(2.17,a,ha-.048),(2.17,b,hb-.048),.142,.096)
        for y in np.linspace(a,b,ceil((b-a)/1.53)+1)[:-1]:
            h=ha+(hb-ha)*(y-a)/(b-a)
            cuboid(2,'Winter','steel',2.09,y,.013,2.25,y+.08,h-.042)
    lower=[(2.17,38.574),(2.17,43.075),(7.53,47.945),(16.5,47.945)]
    for a,b in pairwise(lower):
        screen(2,a,b,0,5.68,1.53,'clear','Winter','Winter')
    full=[(33.825,8.11),(33.825,2.115),(8.83,2.21),(2.175,8.425),(2.175,43.075),(7.53,47.945),(24.9,47.945)]
    for f in (3,4,5):
        z=Z[f]
        top=min(19.,Z[f+1])
        for j,(a,b) in enumerate(pairwise(full)):
            if j==3 and f==3:b=(2.175,26.49)
            if j==4 and f==3:continue
            if j==5 and f==3:a,b=(8.82,47.945),(16.50,47.945)
            screen(f,a,b,z,top-z,1.73,'clear','Winter','Winter',False)
        if f in [3,4]:
            for pt in [full[1],full[2],full[3],full[4],full[5],(16.49,47.945)]:
                x,y=pt
                if f==3 and y>42 and x<8.3:continue
                cuboid(f,'Winter','aluminium',x-.095,y-.095,z,x+.095,y+.095,top)
    # Leave the escalator and stair crossing unobstructed below the truss.
    roofpath=Polygon([*full,(24.9,8.11)])
    prism(6,'Winter','clear',roofpath,18.94,19.015)
    for a,b in pairwise(list(roofpath.exterior.coords)):
        pathbox(6,'Winter','aluminium',a,b,.21,18.72,19.13)
    for axis in [0,1]:
        for k,c in enumerate(np.arange(2.20,48.00,2.75)):
            line=LineString([(c,0),(c,49)]) if axis==0 else LineString([(0,c),(34.0,c)])
            for part in sh.get_parts(roofpath.intersection(line)):
                if part.length<.1: continue
                a,b=part.coords[0],part.coords[-1]
                is_main=(k%3==0 and axis==1)
                pathbox(6,'Winter','aluminium' if is_main else 'steel',a,b,.16 if is_main else .073,18.52 if is_main else 18.87,19.045)
    # Frame the high roof over the market platform at its free corners.
    cuboid(3,'Winter','aluminium',-.30,24.91,11.08,16.49,25.43,11.40)
    for y in [16.78,33.60,42.0,50.35]:
        cuboid(3,'Winter','concrete',16.50,y-.18,10.72,24.92,y+.18,11.08)
    for x in [8.4,16.8]:
        cylinder(4,'Winter','aluminium',x,25.2,11.4,16.8,.115,12)
        cylinder(5,'Winter','aluminium',x,25.2,16.8,18.84,.115,12)
    for x,y in [(2.37,8.62),(8.96,2.45),(17.16,2.45),(25.4,2.45),(2.37,16.8),(2.37,24.65),(8.65,47.56),(16.70,47.56)]:
        for f,bot,top in [(3,6,11.4),(4,11.4,16.8),(5,16.8,18.87)]:
            cylinder(f,'Winter','aluminium',x,y,bot,top,.119,12)
def roofs():
    # The CAD round-corner opening is inset below the larger quadrilateral skylight.
    circbed(6,'Parapet','limestone',main,20.,20.61,.24)
    circbed(6,'Parapet','porcelain',main.buffer(.034,join_style='mitre'),20.61,20.705,.308)
    circbed(6,'Cornice','porcelain',main.buffer(.22,join_style='mitre'),19.88,20.135,.226)
    circbed(6,'Skylight','porcelain',well.buffer(.26,join_style='mitre'),20,20.51,.26)
    circbed(6,'Skylight','aluminium',well.buffer(.29,join_style='mitre'),20.51,20.59,.34)
    circbed(6,'Skylight','steel',well.buffer(.02,join_style='mitre'),19.13,19.73,.13)
    prism(6,'Skylight','clear',well,19.25,19.325)
    for i in range(1,9):
        x=42.15+16.35*i/9
        y=25.50+16.20*i/9
        for a,b in [((x,25.59),(x,41.70)),((42.24,y),(58.5,y))]:
            pathbox(6,'Skylight','steel',a,b,.091,19.10 if i%3 else 18.93,19.36)
    # Recessed roof edging along the atrium.
    circbed(6,'Roof','tile',main.buffer(-.36,join_style='mitre'),20.001,20.019,.13)
    circbed(6,'Roof','tile',well.buffer(.65,join_style='mitre'),20.001,20.019,.14)
    surface=main.buffer(-.62,join_style='mitre').difference(well.buffer(.78,join_style='mitre'))
    for c in [33.6,42,50.4,58.8,67.2]:
        for s in sh.get_parts(surface.intersection(LineString([(c,7),(c,61)]))):
            pathbox(6,'Roof','tile',s.coords[0],s.coords[-1],.033,20.001,20.010)
    for c in [16.8,25.2,33.6,42,50.4]:
        for s in sh.get_parts(surface.intersection(LineString([(23,c),(78,c)]))):
            pathbox(6,'Roof','tile',s.coords[0],s.coords[-1],.033,20.001,20.010)
def canopy():
    edge=[(75.90,28.374),(83.625,28.541),(84.086,66.55),(55.116,65.923),(55.03,59.10),(75.90,59.10)]
    prism(2,'Canopy','clear',edge,5.477,5.582)
    for a,b in pairwise(edge+[edge[0]]):pathbox(2,'Canopy','aluminium',a,b,.213,5.145,5.67)
    for k,y in enumerate(np.linspace(28.60,65.98,27)):
        a=(75.94,y)
        b=(83.61+.46*(y-28.6)/37.38,y+.15)
        pathbox(2,'Canopy','porcelain',a,b,.16,5.048,5.603)
        if k%5==0:
            beam(2,'Canopy','steel',(75.96,y,4.21),(81.14,y+.11,5.07),.11,.16)
    for x in np.linspace(55.45,75.44,15):
        pathbox(2,'Canopy','porcelain',(x,59.12),(x+.08,65.93+(x-55.12)*.022),.16,5.05,5.60)
    for x in [78.38,81.13]:pathbox(2,'Canopy','steel',(x,28.5),(x+.45,66.4),.093,5.27,5.63)
    for y in [61.38,63.6]:pathbox(2,'Canopy','steel',(55.12,y),(75.90,y+.08),.093,5.26,5.64)
    for x,y in [(82.65,29.94),(82.72,38.4),(82.82,46.9),(82.92,55.4),(83.02,64.95),(73.46,64.95),(64.98,64.86),(56.53,64.76)]:
        cylinder(2,'Canopy','aluminium',x,y,0,5.38,.137,12)
def make_facade():
    screens()
    west_glass()
    roofs()
    canopy()
if __name__=='__main__':
    from vertical import make_vertical
    make_structure()
    make_vertical()
    make_facade()
    save()
