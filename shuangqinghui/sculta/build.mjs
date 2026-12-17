import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { generate, layout } from './atrium.mjs';

const local = new URL('../../vendor/sculta/lib/index.mjs',import.meta.url);
const {loadSculta}=await import(existsSync(local) ? local.href : 'sculta-3d');
const engine=await loadSculta();
const dir=new URL('./out/',import.meta.url);
const check=process.argv.includes('--check');
if (!check) await mkdir(dir,{recursive:true});

function unpack(bytes) {
  const data=Buffer.from(bytes);
  assert.equal(data.toString('ascii',0,4),'glTF');
  assert.equal(data.readUInt32LE(4),2);
  assert.equal(data.readUInt32LE(8),data.length);
  const end=20+data.readUInt32LE(12);
  return [JSON.parse(data.toString('utf8',20,end)),data.subarray(end+8)];
}

// 保留整场导出的层级和材质，按构件取回独立几何，避免细长扶手因实例缩放丢失精度。
function exportParts(session) {
  const [scene]=unpack(session.exportSceneBytes('glb'));
  const source=scene.meshes, buffers=[];
  let offset=0;
  scene.meshes=[]; scene.accessors=[]; scene.bufferViews=[];
  for (const node of scene.nodes) {
    if(node.mesh===undefined)continue;
    const [piece,data]=unpack(session.exportBytes('glb',{part:node.name}));
    assert.equal(piece.meshes.length,1);
    assert.equal(piece.meshes[0].primitives.length,1);
    assert.ok(piece.nodes.every(n=>!n.matrix&&!n.scale&&!n.rotation&&!n.translation));
    assert.equal(offset%4,0);
    const mesh=piece.meshes[0], p=mesh.primitives[0];
    p.material=source[node.mesh].primitives[0].material;
    const nextView=scene.bufferViews.length;
    for(const view of piece.bufferViews) {
      scene.bufferViews.push({...view,byteOffset:offset+(view.byteOffset??0)});
    }
    const start=scene.accessors.length;
    for(const attr of piece.accessors) {
      scene.accessors.push({...attr,bufferView:nextView+attr.bufferView});
    }
    p.indices+=start;
    for(const attr in p.attributes)p.attributes[attr]+=start;
    mesh.name=node.name;
    node.mesh=scene.meshes.push(mesh)-1;
    for(const key of ['translation','rotation','scale','matrix'])delete node[key];
    offset+=data.length; buffers.push(data);
  }
  scene.buffers=[{byteLength:offset}];
  const payload=Buffer.from(JSON.stringify(scene));
  const padded=Math.ceil(payload.length/4)*4;
  const header=Buffer.alloc(28+padded,0x20);
  header.write('glTF');header.writeUInt32LE(2,4);
  header.writeUInt32LE(header.length+offset,8);
  header.writeUInt32LE(padded,12);header.write('JSON',16);
  payload.copy(header,20);header.writeUInt32LE(offset,20+padded);
  header.write('BIN\0',24+padded);
  return Buffer.concat([header,...buffers]);
}

function verify(binary,{joined,axes,start}) {
  const [scene,bin]=unpack(binary);
  assert.equal(scene.meshes.length,joined?34:38);
  assert.equal(scene.buffers[0].byteLength,bin.length);
  assert.deepEqual(scene.scenes[0].nodes.map(i=>scene.nodes[i].name).sort(),['F3','F4']);
  for(const view of scene.bufferViews)assert.ok(view.byteOffset+view.byteLength<=bin.length);
  // Sculta 的 GLB 坐标为 (x,z,-y)。直接检查两台扶梯踏步的顶点。
  for(const [j,group] of ['Up','Down'].entries()) {
    const name='F3_'+group+'_';
    const p=scene.meshes.filter(m=>m.name.startsWith(name)).map(m=>m.primitives[0])
                 .find(p=>scene.materials[p.material].name==='tread');
    const a=scene.accessors[p.attributes.POSITION],view=scene.bufferViews[a.bufferView];
    assert.equal(a.componentType,5126);
    const coords=[[],[],[]];
    for(let i=0;i<a.count;i++) for(let k=0;k<3;k++) {
      const at=view.byteOffset+(a.byteOffset??0)+i*(view.byteStride??12)+k*4;
      coords[k].push(bin.readFloatLE(at));
    }
    const bounds=coords.flatMap(arr=>[Math.min(...arr),Math.max(...arr)]);
    const expected=[axes[j]-.555,axes[j]+.555,11.34,16.8,-start-11.04,-start];
    assert.ok(bounds.every((v,k)=>Math.abs(v-expected[k])<1e-4),name+bounds);
  }
  return scene.meshes.length;
}

for(const joined of [false,true]){
  const stem=joined?'after':'before';
  const inputs=layout(joined);
  const code=generate(joined);
  const session=engine.createSession();
  try {
    const result=session.eval(code,{strict:true});
    assert.ok(result.ok,result.text);
    assert.equal(result.warnings?.length??0,0);
    const binary=exportParts(session);
    const n=verify(binary,inputs);
    if(!check){
      await writeFile(new URL(stem+'.sculta',dir),code);
      const file=new URL(stem+'.glb',dir);
      await writeFile(file,binary);
      verify(await readFile(file),inputs);
    }
    console.log(stem,'| strict OK |',n,'meshes | openings',inputs.holes.length,
      '| x',inputs.axes.map(x=>x.toFixed(3)).join(' / '),'| start y',inputs.start.toFixed(2));
  } finally {session.free();}
}
