"""Rebuild a validated parameter project as editable Rhino 8 objects. No Rhino UI required."""
from pathlib import Path
import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
import rhino3dm as rh

ROOT=Path(__file__).resolve().parents[1]

def emit(project:Path, output:Path):
    if not __debug__:
        raise RuntimeError("请使用常规 Python 模式，去掉 -O。")
    if output.suffix.lower() != '.3dm':
        raise ValueError('输出文件名需要以 .3dm 结尾。')
    if output.exists():
        raise FileExistsError('文件已存在，请换一个文件名。')
    node=shutil.which('node')
    if not node:raise RuntimeError('找不到 Node.js。')
    with tempfile.TemporaryDirectory(prefix='building-') as tmp:
        build=Path(tmp)/'model'
        subprocess.run([node,str(ROOT/'cli.mjs'),'--project',str(project.resolve()),'--out',str(build)],
                       check=True,stdout=subprocess.DEVNULL)
        scene=json.loads((build/'project.json').read_text('utf8'))
        plaza=scene['template']=='plaza'
        env=dict(os.environ,PLAZA_OUT=str(build),
                 PYTHONUTF8='1',PYTHONDONTWRITEBYTECODE='1')
        subprocess.run([sys.executable,'-B','-X','utf8',str(ROOT/'case/generator/rhout.py')],env=env,check=True)
        target=build/('Plaza.3dm' if plaza else 'Grid.3dm')
        doc=rh.File3dm.Read(str(target))
        assert doc.Settings.ModelUnitSystem==rh.UnitSystem.Meters
        ids={item['name']:item['sculta'] for item in json.loads((build/'parts.json').read_text('utf8'))}
        total=len(ids)
        references,breps=0,0
        for item in doc.Objects:
            a,g=item.Attributes,item.Geometry
            assert g.IsValid
            assert not isinstance(g,rh.Curve)
            if isinstance(g,rh.Brep):breps+=1
            assert (g.IsClosed if isinstance(g,rh.Mesh) else g.IsSolid),a.Name
            assert ids.pop(a.GetUserString('构件'))==a.GetUserString('Sculta')
        assert not ids
        assert references==0 and breps==0
        assert len(doc.NamedConstructionPlanes)==(7 if plaza else scene['params']['floors']+1)
        assert len(doc.NamedViews)==(7 if plaza else 3)
        output.parent.mkdir(parents=True,exist_ok=True)
        with target.open('rb') as src, output.open('xb') as dst:
            shutil.copyfileobj(src,dst)
        print(f'已回读验证 {total} 个构件，{references} 条参考线，{len(doc.Layers)} 个图层。')
        print(output)

def main():
    ap=argparse.ArgumentParser(description='将离线原型或命令行导出的项目 JSON 另存为 Rhino 8 模型。')
    ap.add_argument('--project',type=Path,required=True)
    ap.add_argument('--out',type=Path,required=True)
    args=ap.parse_args()
    try:
        emit(args.project,args.out.expanduser().resolve())
    except (ValueError,OSError,subprocess.CalledProcessError) as err:
        ap.exit(1,str(err)+'\n')

if __name__=='__main__':main()
