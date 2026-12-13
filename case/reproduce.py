"""Rebuild the complete public plaza case from its numeric design profiles."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import os,shutil,subprocess,sys

CASE = Path(__file__).resolve().parent
GEN = CASE/'generator'
GLB_SHA = 'b331f261044ff4ffe23e8aae827b75422f6c29955e0a6f3baf35cc890e5bc0c1'
VIEWS = {'hero':(2560,1536,2,24),'west':(1744,1038,2,15),'cut':(2024,1160,2,20),
         'exp':(1328,1536,2,18),'full':(1792,1100,2,14)}

def main():
    parser=argparse.ArgumentParser(description='Generate the Commuter Plaza example in a new directory.')
    parser.add_argument('--out',type=Path,default=CASE.parent/'runs'/'reproduction')
    parser.add_argument('--render',action='store_true',help='CPU render all five example views')
    parser.add_argument('--clearance',action='store_true',help='Sample selected circulation paths')
    parser.add_argument('--variant',action='store_true',help='Allow intentional changes to the reference hashes')
    args=parser.parse_args()
    if not __debug__:parser.error('Run without -O for geometry checks.')
    if not shutil.which('node'):parser.error('Could not find Node.js.')
    dst=args.out.expanduser().resolve()
    if dst.exists():parser.error('Choose a new output folder.')
    dst.mkdir(parents=True)
    env=dict(os.environ,PLAZA_OUT=str(dst),PYTHONDONTWRITEBYTECODE='1',PYTHONUTF8='1')
    def run(name,*params):
        executable=['node'] if name.endswith('.mjs') else [sys.executable,'-B','-X','utf8']
        subprocess.run(executable+[str(GEN/name),*map(str,params)],env=env,check=True)
    run('build.py')
    matches={k:json.loads((dst/k).read_bytes())==json.loads((CASE/'seed'/k).read_bytes())
             for k in ('parts.json','catalog.json')}
    run('compile.mjs')
    matches['Plaza.sculta']=(dst/'Plaza.sculta').read_text('utf8')==(CASE/'Commuter-Plaza.sculta').read_text('utf8')
    run('glb.py')
    run('rhout.py')
    import rhino3dm as rh
    model=rh.File3dm.Read(str(dst/'Plaza.3dm'))
    records=json.loads((dst/'parts.json').read_bytes())
    assert model.ArchiveVersion==80 and model.Settings.ModelUnitSystem==rh.UnitSystem.Meters
    assert len(model.Objects)==len(records)
    assert len(model.NamedViews)==len(model.NamedConstructionPlanes)==7
    for obj,part in zip(model.Objects,records):
        g=obj.Geometry
        assert g.IsValid and (g.IsClosed if isinstance(g,rh.Mesh) else g.IsSolid)
        assert obj.Attributes.GetUserString('构件')==part['name']
        assert obj.Attributes.GetUserString('Sculta')==part['sculta']
    glb=sha256((dst/'Plaza.glb').read_bytes()).hexdigest()
    matches['Plaza.glb']=glb==GLB_SHA
    if args.clearance:run('clearance.py')
    if args.render:
        for name,settings in VIEWS.items():run('render.py',name,*settings)
    report={'matches_reference':matches,'glb_sha256':glb,'components':len(records),
            'layers':len(model.Layers),'rendered':args.render,'sampled_clearance':args.clearance}
    (dst/'report.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
    print(json.dumps(report,indent=2))
    if not args.variant and not all(matches.values()):
        raise SystemExit('Geometry differs from the reference. Check library versions or use --variant for intentional design changes.')

if __name__=='__main__':main()
