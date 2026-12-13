from source import *
from math import *
from collections import Counter,defaultdict
import json,numpy as np
import shapely as sh
from shapely.geometry import LineString, Polygon, box, Point
# Only the local, numeric profiles needed by the public example are consumed.
P={}
by=defaultdict(list)
for k,(layer,paths) in json.loads((inputs/'shapes.json').read_text('utf8')).items():
    i=int(k)
    P[i]=[np.asarray(p,dtype=float) for p in paths]
    by[layer].append(i)
LV=['B2','B1','1F','2F','3F','4F','RF']
W=[28,47,67,92,109,125]
Z=[-10.,-5.,0.,6.,11.4,16.8,20.]
def iterlayer(l):
    for i in by[l]: yield i,P[i][0][:,:2]
def geo(i):
    p=np.concatenate(P[i])
    return np.array([p.min(0),p.max(0)])
