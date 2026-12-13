from source import *
import json,struct,collections
import numpy as np
class Scene:
    def __init__(self,path=work/'Plaza.glb'):
        raw=path.read_bytes()
        magic,version,size,offset,typ=struct.unpack_from('<4sIII4s',raw)
        assert magic==b'glTF' and version==2 and size==len(raw) and typ==b'JSON'
        self.file=json.loads(raw[20:20+offset])
        self.binary=memoryview(raw)[28+offset:]
        assert len(self.binary)>=self.file['buffers'][0]['byteLength']
        self.mats=self.file['materials']
        self.meta={p['sculta']:p for p in json.loads((work/'parts.json').read_bytes())}
        self.meshes=[]
        for m in self.file['meshes']:
            assert len(m['primitives'])==1
            p=m['primitives'][0]
            pos=self.read(p['attributes']['POSITION'])
            idx=self.read(p['indices']).reshape((-1,3))
            assert idx.max()<len(pos)
            self.meshes.append((pos.astype(float),idx,p['material']))
        self.nodes={}
        for f in self.file['scenes'][0]['nodes']:
            floor=self.file['nodes'][f]
            for k in floor['children']:
                cat=self.file['nodes'][k]
                for j in cat['children']:
                    node=self.file['nodes'][j]
                    name=node['name']
                    assert 'matrix' not in node
                    pos,idx,mid=self.meshes[node['mesh']]
                    assert cat['name']==self.meta[name]['cat']
                    xyz=pos*node.get('scale',[1.,1.,1.])
                    if 'rotation' in node:
                        q=np.asarray(node['rotation'])
                        uv=np.cross(q[:3],xyz)
                        xyz+=2*(q[3]*uv+np.cross(q[:3],uv))
                    xyz+=node.get('translation',[0,0,0])
                    self.nodes[name]=(xyz[:,[0,2,1]]*[1.,-1.,1.],idx,mid)
    def read(self,k):
        a=self.file['accessors'][k]
        b=self.file['bufferViews'][a['bufferView']]
        count=a['count']
        n=3 if a['type']=='VEC3' else 1
        dtype={5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]
        assert b.get('byteStride') is None
        return np.frombuffer(self.binary,dtype=dtype,count=count*n,offset=b.get('byteOffset',0)+a.get('byteOffset',0)).reshape((count,n))
    def check(self):
        invariants=json.loads((work/'validation.json').read_bytes())
        assert self.meta.keys()==self.nodes.keys()==invariants.keys()
        table=collections.Counter()
        errors=[];deg=[];triangles=0
        for key,(pos,idx,mat) in self.nodes.items():
            p=self.meta[key];inv=invariants[key]
            assert np.all(np.isfinite(pos))
            assert inv['watertight'] and inv['consistent_winding'] and not inv['non_manifold_edges'] and not inv['boundary_edges']
            if self.mats[mat]['name']!=p['mat']:errors.append((key,'mat'))
            dif=np.max(np.abs(np.array([np.min(pos,axis=0),np.max(pos,axis=0)])-np.array([inv['bbox_min'],inv['bbox_max']])))
            if dif>.0005:errors.append((key,'bbox',round(float(dif),5)))
            points=pos[idx]-np.mean(pos,axis=0)
            normal=np.cross(points[:,1]-points[:,0],points[:,2]-points[:,0])
            if np.any(np.linalg.norm(normal,axis=1)<1e-9):deg.append(key)
            volume=np.sum(normal*points[:,0])/6
            if abs(volume-inv['volume'])>max(.00015,.0007*inv['volume']):errors.append((key,'volume',round(float(volume),6),inv['volume']))
            triangles+=len(idx)
            table[p['f']]+=inv['components']
        print(len(self.nodes),'parts',sum(table.values()),'components',triangles,'triangles')
        print('errors',len(errors),errors[:12], 'degenerate',len(deg),deg[:10])
        if errors or deg:raise ValueError("GLB integrity failed")
        return errors
if __name__=='__main__':Scene().check()
