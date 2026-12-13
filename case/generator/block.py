from structure import *
# Keep just the first street corners. Context is clipped to a physical-model edge.
sheet=box(-116,-49,154,124)
def pavement(ids,ends=(),mat='pavement'):
    s=Polygon([*chain(ids),*ends]).buffer(0).intersection(sheet).simplify(.078)
    assert s.area>15 and s.is_valid
    prism(7,'Street',mat,s,-.16,-.03,origin='一层综合平面的道路边线')
    return s
def districts():
    park=pavement([10778,10779,10792,10793,10897,-10958,-10967,-10957,-10969,-10959,10968,10971,10796])
    island=pavement([10798,10799,10808,10814,-10811,10813,-10810,-10812,-10809,-10865])
    triangle=pavement([10797,10864,-10824,10825,-10823,-10826,-10822,10832,-10821],[(80,181)])
    block=pavement([-10817,10828,10815,-10829,10816],[(85,176),*chain([-10818,10827])])
    east=pavement([10838,-10842,10839,-10841,10840],[(224,177)])
    # Rebuild the seven lawn outlines from PDF grass hatch strokes registered to the CAD grid.
    grass=sh.from_wkt((inputs/'lawns.wkt').read_text('utf8')).intersection(park.buffer(-.215))
    grass=grass.difference(Polygon([(-110,0),(-77.43,-4.25),(-75.48,129),(-110,129)]))
    grass=grass.difference(LineString([(-91.5,-49),(-91.05,-3.61)]).buffer(7.55))
    grass=grass.simplify(.09)
    prism(7,'Planting','lawn',grass,-.03,.07,origin='按总平 PDF 的草地填充边界配准')
    # Paving and building volumes only, as far as the nearest street fronts.
    edged=Polygon(chain([10800,10806,10801,10805,10802,10804,10803,10807])).buffer(0).intersection(sheet).simplify(.16)
    prism(7,'Context','floor',edged,-.03,5.97,origin='北侧邻楼轮廓取自总平，按原场景高度示意')
    raw=json.loads((inputs/'context.json').read_text('utf8'))
    for k in [515,521,522,527,528]:
        vert=np.array(raw[str(k)])
        base=np.unique(vert[:,:2],axis=0)
        if k==515:
            ids=[(140.62,-4.5),(172.9,-5.4),(173.4,9.3),(153.4,9.8),(154.4,47.5),(142.5,47.9)]
        elif k==522:
            ids=[(137.1,-19.5),(146,-19.6),(146.2,-9.1),(141.1,-9.0),(141,-14.7),(137.2,-14.6)]
        elif k==521:
            ids=[(147.8,-23),(155.7,-23),(155.6,-15.5),(164.3,-15.3),(164.1,-9.9),(157.2,-9.9),(157.2,-8.6),(151.9,-8.4),(151.9,-14.1),(147.9,-14.1)]
        else:ids=None
        if ids:
            outline=Polygon([base[np.argmin(np.linalg.norm(base-v,axis=1))] for v in ids])
        else:outline=sh.MultiPoint(base).convex_hull
        building=outline.intersection(sheet).simplify(.1)
        if building.area>6:
            prism(7,'Context','floor',building,-.03,5.97,origin='东侧邻楼取自原场景，地面归平')
    # Edge bands at the bicycle route and two major roads.
    for i in [10892,10893,10894]:
        shape=LineString(P[i][0][:,:2]).simplify(.063).buffer(.073,cap_style='flat',join_style='mitre')
        prism(7,'Plaza','bronze',shape,-.021,-.012)
    for k in [-44.55,-44.08]:
        pathbox(7,'Street','stripe',(-115,k+.93),(154,k-1.28),.135,-.16,-.149)
    for dx in [0,.41]:
        pathbox(7,'Street','stripe',(122.69+dx,-29.28),(125.99+dx,123.9),.107,-.16,-.15)
    return park,grass,sh.union_all([island,triangle,east,block])
def corner_trees(tree):
    pts=[(26.2,88.2),(33.3,90.32),(40.9,87.1),(48.4,90.76),(56.9,90.48),(65.1,90.43),(73.1,90.3),(82.12,89.1),
        (90.4,89.17),(98.7,89.18),(106.4,90.26),(110.1,96.5),(109.46,105.52),(88.9,108.63),
        (37.8,112.9),(40.3,119.04),(33.48,105.4),(70.67,103.65),(74.2,118.7)]
    pts+=[(137.63+.015*y,y)for y in [-6.1,1.55,9.32,17.52,25.66,33.7,41.67,49.83,59.2,67.2,75.2,83.2,91.2,99.2,107.2,115.2,120.66]]
    for i,(x,y) in enumerate(pts):
        tree(x,y,1.98+(i%4)*.109,-.03,5.82+(i%5)*.26)
