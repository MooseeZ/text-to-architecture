from structure import *
def stairs(f,cat,mat,start,angle,w,run,z0,z1,n,t=.18,rails=(),rail_mat='steel',balustrade=False):
    a=np.array(start)
    u=np.array([cos(radians(angle)),sin(radians(angle))])
    normal=np.array([-u[1],u[0]])
    rise=(z1-z0)/n
    dt=run/n
    outline=[(0,z0-t),(run,z1-t)]
    for k in range(n,0,-1):outline.extend([(dt*k,z0+rise*k),(dt*(k-1),z0+rise*k)])
    profile(f,cat,mat,a,angle,outline,w)
    for v in rails:
        edge=a+normal*v
        if balustrade:
            profile(f,cat,'clear',edge,angle,[(0,z0),(run,z1),(run,z1+1),(0,z0+1)],.048)
        for s in np.linspace(0,1,ceil(run/1.8)+1):
            x,y=edge+u*run*s
            cylinder(f,cat,rail_mat,x,y,z0+(z1-z0)*s,z0+(z1-z0)*s+1,.025,8)
        beam(f,cat,rail_mat,(*edge,z0+1),(*(edge+run*u),z1+1),.065,.055)
def west():
    for idx,cat in [(140,'West'),(141,'Landing'),(142,'Sidewall'),(143,'Seat')]:
        for i in by[idx]:
            a,b=geo(i)
            f=2 if a[2]<5.74 else 3 if a[2]<11.14 else 4
            vs=np.unique(np.concatenate(P[i]).round(5),axis=0)
            mat='limestone' if cat=='Sidewall' else ('concrete' if cat=='Seat' else 'porcelain')
            if len(np.unique(vs[:,2].round(3)))==2:
                footprint=sh.MultiPoint(vs[:,:2]).convex_hull.simplify(.0003)
                prism(f,cat,mat,footprint,a[2],b[2],source=i)
            else:
                plane=sh.polygonize([LineString(e[:,1:]) for e in P[i] if max(e[:,0])<a[0]+.025])
                x0=np.mean(vs[vs[:,0]<a[0]+.025][:,0])
                x1=np.mean(vs[vs[:,0]>b[0]-.025][:,0])
                assert len(plane.geoms)==1,(i,plane)
                profile(f,cat,mat,((x0+x1)/2,0.),90,plane.geoms[0],x1-x0,source=i)
            if idx==140:
                x=b[0]-.095
                beam(f,'West','bronze',(x,a[1],a[2]+1.32),(x,b[1],b[2]+1.07),.074,.062)
                beam(f,'West','bronze',(a[0]+.04,a[1],a[2]+1.32),(a[0]+.04,b[1],b[2]+1.07),.074,.062)
                for x in [a[0]+.04,b[0]-.095]:
                    for s in np.linspace(.012,.988,5):
                        y=a[1]+s*(b[1]-a[1])
                        z=a[2]+.25+(b[2]-a[2]-.25)*s
                        cylinder(f,'West','steel',x,y,z,z+1.07,.027,8)
            if idx==141 and i in (15618,15620):
                barrier(f,'West',[(b[0]-.095,a[1]),(b[0]-.095,b[1])],b[2],1.07)
    cuboid(4,'Landing','porcelain',4.698,55.51,11.15,8.75,61.83,11.4)
    # Lower public stair pairs continuing the west transfer route.
    for f,x,sy,angle,run in [(0,2.44,26.08,90,11.66),(1,14.33,37.88,-90,11.66)]:
        width=3.92
        u=1 if angle==90 else -1
        for k in [0,1]:
            start=(x,sy+k*(run/2+.91)*u)
            stairs(f,'West','porcelain',start,angle,width,run/2-.91,Z[f]+k*2.5,Z[f]+(k+1)*2.5,16,.21,[-1.87,1.87])
        cuboid(f,'Landing','porcelain',x-width/2,sy+u*run/2-.91,Z[f]+2.27,x+width/2,sy+u*run/2+.91,Z[f]+2.50)
    # Follow the upper opening edges. The stair and escalator point in opposite directions on B1.
    barrier(1,'Railing',[(.31,37.75),(.31,25.97),(4.61,25.97),(4.61,26.17),(8.11,26.17),(8.11,37.25)],-5)
    barrier(1,'Railing',[(4.61,26.17),(4.584,37.69)],-5)
    barrier(2,'Railing',[(8.68,33.89),(8.68,37.65)],0)
    barrier(2,'Railing',[(8.70,26.18),(12.237,26.18),(12.237,37.985),(16.44,37.985)],0)
    barrier(2,'Railing',[(16.445,26.34),(16.445,37.98)],0)
    barrier(3,'Railing',[(.30,25.10),(8.04,25.10)],6.)
    barrier(3,'Railing',[(8.46,25.53),(8.46,32.94)],6.)
def firecores():
    for f in range(5):
        z=Z[f]
        top=Z[f+1]
        h=(z+top)/2
        for key in core_list(f):
            a,ag,w,d,u,n=cpoints(key)
            width=w/2-.06
            steps=round((top-z)/.33)
            low=a+n*width/2
            high=a+n*(w-width/2)+u*d
            stairs(f,'FireStair','concrete',low,ag,width,d,z,h,steps,.155,[(width/2-.07)])
            stairs(f,'FireStair','concrete',high,ag+180,width,d,h,top,steps,.155,[(width/2-.07)])
            prism(f,'FireStair','floor',[a+u*d,a+u*d+n*w,a+u*(d+1.57)+n*w,a+u*(d+1.57)],h-.21,h)
            if key=='westB':
                # B2 stair has an offset exit in the B1 west lobby.
                barrier(f+1,'Railing',[(8.51,35.73),(8.51,40.09),(11.72,40.09),(11.72,35.73)],top)
    for f in range(6):
        z=Z[f]
        for p in lift_voids:
            x,y=p.centroid.coords[0]
            if x<50:
                a,b=(39.418,y-.61),(39.418,y+.61)
            else:
                a,b=(x-.61,55.937),(x+.61,55.937)
            pathbox(f,'Lift','shadow',a,b,.10,z,z+2.49)
            for q in [0,.61]:
                pathbox(f,'Lift','aluminium',segment(a,b,q+.021),segment(a,b,q+.593),.129,z+.021,z+2.36)
            pathbox(f,'Lift','amber',segment(a,b,.47),segment(a,b,.75),.132,z+2.40,z+2.445)
            c=segment(a,b,1.34)
            cylinder(f,'Lift','bronze',c[0],c[1],z+1.13,z+1.43,.055,8)
def escalators():
    for f,banks in enumerate(esc_banks):
        z,top=Z[f:f+2]
        for x,y0,y1 in banks:
            d=y1-y0
            low=y0+1.03
            high=y1-1.03
            for xi in [x-.832,x+.832]:
                s=[(y0,z-.37),(low+.075,z-.54),(high+.06,top-.60),(y1,top-.37),
                    (y1,top-.03),(high,top-.03),(low,z-.03),(y0,z-.03)]
                profile(f,'Escalator','steel',(xi,0),90,s,1.57)
                cnt=round((top-z)/.185)
                stairs(f,'Escalator','tread',(xi,low),90,1.11,high-low,z,top,cnt,.06)
                for y,b in [(low-.50,z),(high+.50,top)]:
                    cuboid(f,'Escalator','aluminium',xi-.61,y-.50,b-.042,xi+.61,y+.50,b+.008)
                    cuboid(f,'Escalator','amber',xi-.57,y-.028,b+.009,xi+.57,y+.028,b+.023)
                for side in [-1,1]:
                    xx=xi+side*.70
                    profile(f,'Escalator','clear',(xx,0),90,[(y0+.18,z-.02),(low,z-.02),(high,top-.02),(y1-.18,top-.02),(y1-.18,top+.76),(y1-.36,top+.97),(high,top+.97),(low,z+.97),(y0+.36,z+.97),(y0+.18,z+.76)],.056)
                    for yy,zz,end,ee in [(y0+.27,z,low,z),(low,z,high,top),(high,top,y1-.27,top)]:
                        beam(f,'Escalator','shadow',(xx,yy,zz+.985),(xx,end,ee+.985),.105,.081)
                        beam(f,'Escalator','aluminium',(xx,yy,zz+.105),(xx,end,ee+.105),.145,.22)
            if x>50:
                # The guard belongs to the upper floor, the escalator to the lower one.
                barrier(f+1,'Railing',[(x-1.78,y1-.65),(x-1.78,y0+.73),(x+1.78,y0+.73),(x+1.78,y1-.65)],top,1.08)
def atrium_stair():
    for (a,ag,x0,y0,x1,y1,angle,xend,ledge) in [
        ((43.71,33.88),90,42.435,39.15,44.985,41.585,0,49.74,box(49.74,38.86,50.96,42.90)),
        ((57.085,32.95),-90,55.81,25.60,58.36,28.05,180,50.78,box(49.30,24.78,50.78,28.36))]:
        run=(y0-a[1]) if ag==90 else (a[1]-y1)
        w=x1-x0
        stairs(1,'GlassStair','frost',a,ag,w,run,-5,-2.5,15,.16,[-w/2+.095,w/2-.095],'bronze',True)
        cuboid(1,'GlassStair','frost',x0,y0,-2.68,x1,y1,-2.50)
        b=(x1 if angle==0 else x0,(y0+y1)*.5)
        run2=abs(xend-b[0])
        w=y1-y0
        stairs(1,'GlassStair','frost',b,angle,w,run2,-2.5,0,15,.16,[-w/2+.095,w/2-.095],'bronze',True)
        prism(2,'GlassStair','frost',ledge.intersection(atrium_low),-.19,0,origin='玻璃梯上平台衔接首层圆弧洞口')
        corner=[(x0,y0),(x0,y1),(x1,y1)] if angle==0 else [(x1,y1),(x1,y0),(x0,y0)]
        barrier(1,'GlassStair',corner,-2.5,1.01)
    boundary=atrium_low.buffer(.16,join_style='mitre').exterior
    rails=boundary.difference(box(49.54,39.03,51.48,41.66)).difference(box(48.63,25.54,50.95,28.15))
    for line in sh.get_parts(rails):
        path=line.simplify(.065)
        if path.length<.4:continue
        for m,h0,h1,w in [('clear',0,1.12,.055),('bronze',1.12,1.185,.088)]:
            prism(2,'GlassStair',m,path.buffer(w/2,cap_style='flat',join_style='mitre'),h0,h1)
        for d in np.arange(0,path.length,1.65):
            a=path.interpolate(d)
            cylinder(2,'GlassStair','steel',a.x,a.y,0,1.12,.027,8)
def bridge():
    # Western connector slab shares the level of the 3F arrival.
    deck=Polygon([(-76.72,63.38),(-.30,61.83),(-.30,55.53),(.54,55.53),(.54,61.83),
        (8.77,61.83),(8.70,70.70),(-76.72,71.90)])
    prism(4,'Bridge','floor',deck,10.68,11.40)
    cuboid(4,'Landing','floor',8.73,55.5,11.13,8.86,61.90,11.4)
    for start,end in [((-76.72,63.44),(-.16,61.89)),((-76.72,71.81),(8.61,70.61))]:
        pathbox(4,'Bridge','limestone',start,end,.28,10.47,12.23)
        pathbox(4,'Bridge','aluminium',start,end,.31,12.23,12.29)
        pathbox(4,'Bridge','clear',start,end,.06,12.29,12.68)
        pathbox(4,'Bridge','steel',start,end,.09,12.68,12.75)
        n=ceil(dist(start,end)/2.6)
        for i in range(n+1):
            x,y=segment(start,end,dist(start,end)*i/n)
            cuboid(4,'Bridge','steel',x-.035,y-.035,12.29,x+.035,y+.035,12.68)
    for a,b in [((8.59,55.53),(8.59,70.65)),((-.18,61.85),(-.18,55.53))]:
        barrier(4,'Bridge',[a,b],11.4,1.16,True)
    for offset in [1.7,6.9]:
        pathbox(4,'Beam','concrete',(-76.69,63.38+offset),(.09,61.83+offset),.55,10.18,10.68)
    for a,b in [((-76.7,64.53),(-.3,62.97)),((-76.7,70.78),(8.59,69.58))]:
        pathbox(4,'Bridge','hedge',a,b,1.03,11.41,11.88)
        for off in [-.55,.55]:pathbox(4,'Bridge','limestone',a,b,.11,11.4,11.78,off)
    for x in [-70.66,-61.91,-53.09,-44.34,-35.36,-26.5,-17.25,-8.48,.04,8.46]:
        y1=61.83-.02025*x if x<=0 else 61.83
        y2=70.82-.014*x
        pathbox(4,'Beam','concrete',(x,y1-.18),(x,y2+.18),.68,10.04,10.68)
        # Split supports at level boundaries for floor isolation.
        for y in [y1+.17,y2-.18]:
            for f,bot,top in [(2,0,6),(3,6,10.04)]:
                cuboid(f,'Support','concrete',x-.30,y-.30,bot,x+.30,y+.30,top)
    for x in [0,8.4]:
        for y in [42.0,50.4,58.8]:
            for f,bot,top in [(2,0,6),(3,6,11.15)]:
                cuboid(f,'Support','concrete',x-.30,y-.30,bot,x+.30,y+.30,top)
def make_vertical():
    west()
    firecores()
    escalators()
    atrium_stair()
    bridge()
if __name__=='__main__':
    make_structure()
    make_vertical()
    save()
