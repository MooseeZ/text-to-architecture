import { TITLES, checkScene } from '#parameters';
import { buildGeometry } from '#geometry';

const number=x=>{
  if(!Number.isFinite(x))throw new Error('几何中出现无效数字。');
  return String(+x.toFixed(5));
};
const vec=a=>'('+a.map(number).join(',')+')';
const points=a=>'['+a.map(vec).join(',')+']';
function expression(batch){
  const p=batch[0],a=p.args;
  let s;
  if(p.kind==='poly'){
    const [ring,low,top,holes]=a;
    s='extrude2d('+points(ring)+','+number(low)+','+number(top)+
      (holes.length?',holes=['+holes.map(points).join(',')+']':'')+')';
  }else if(p.kind==='box'||p.kind==='cyl'){
    const place=batch.length===1?vec(a.at(-1)):points(batch.map(q=>q.args.at(-1)));
    const shape=p.kind==='box'?'box('+a[0].map(number).join(','):
      'cyl('+number(a[0])+','+number(a[1])+',segs='+number(a[2]);
    s=shape+',at='+place+')';
  }else if(p.kind==='crown'){
    const [r,h,x,y,z,n]=a;
    s='revolve('+points([[0,-.48*h],[.67*r,-.38*h],[.94*r,-.18*h],[r,.07*h],[.79*r,.31*h],
      [.45*r,.46*h],[0,.51*h]])+',segs='+number(n)+') | move'+vec([x,y,z]);
  }else throw new Error('未实现的构件类型。');
  for(const turn of p.rot)if(turn.some(Boolean))s+=' | rot'+vec(turn);
  if(p.shift.some(Boolean))s+=' | move'+vec(p.shift);
  return s;
}
function material(k,table){
  const [hex,alpha,rough,metal]=table[k];
  const color=vec([0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255));
  return 'mat("'+k+'",color='+color+',roughness='+number(rough)+',metallic='+number(metal)+
    (alpha<1?',alpha='+number(alpha)+',double_sided=true':'')+')';
}
export function emit(model,scene){
  const batches=new Map();
  for(const part of model.parts){
    const key=part.sculta;
    if(!batches.has(key))batches.set(key,[]);
    batches.get(key).push(part);
  }
  const lines=['# '+TITLES[scene.template]+' / v1 / local XYZ, Z up / metres',
    '# '+JSON.stringify(scene.params),'units("m")'];
  if(scene.template==='plaza')lines.push('# Rhino: rotate Z '+model.angle*180/Math.PI+' degrees, translate '+JSON.stringify(model.origin));
  let last='';
  for(const [key,batch] of batches){
    const p=batch[0],group=model.levels[p.f]+'/'+p.cat;
    if(batch.length>64||batch.some(q=>q.f!==p.f||q.cat!==p.cat||q.mat!==p.mat||q.kind!==p.kind))
      throw new Error('构件组不一致 '+key);
    if(last!==group){lines.push('','# '+group);last=group}
    lines.push(key+' = '+expression(batch)+' | '+material(p.mat,model.materials)+' | group("'+group+'")');
  }
  return {source:lines.join('\n')+'\n',batches};
}

// Sculta's glTF may reuse a scaled mesh for a very thin member. Resolve each such
// instance from the solid session at its own position before displaying/exporting.
const decoder=new TextDecoder(),encoder=new TextEncoder();
export function unpack(data){
  const view=new DataView(data.buffer,data.byteOffset,data.byteLength);
  if(view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||view.getUint32(8,true)!==data.length)
    throw new Error('GLB 文件头无效。');
  const n=view.getUint32(12,true);
  return [JSON.parse(decoder.decode(data.subarray(20,20+n))),data.subarray(28+n)];
}
function combine(root,bins,bytes){
  const json=encoder.encode(JSON.stringify(root)),n=(json.length+3)&~3;
  const out=new Uint8Array(28+n+bytes),view=new DataView(out.buffer);
  const put=(i,x)=>view.setUint32(i,x,true);
  put(0,0x46546c67);put(4,2);put(8,out.length);put(12,n);put(16,0x4e4f534a);
  out.fill(32,20,20+n);out.set(json,20);put(20+n,bytes);put(24+n,0x004e4942);
  let offset=28+n;
  for(const bin of bins){out.set(bin,offset);offset+=bin.length}
  return out;
}
function exactGlb(session,model,title){
  const [root,bin]=unpack(session.exportSceneBytes('glb'));
  const bins=[bin];
  let offset=bin.length,refitted=0;
  const transformed=n=>n.translation||n.rotation||n.scale||n.matrix;
  for(const node of root.nodes){
    if(node.mesh===undefined||!transformed(node))continue;
    const [one,raw]=unpack(session.exportBytes('glb',{part:node.name}));
    if(one.meshes.length!==1||one.meshes[0].primitives.length!==1||one.nodes.some(transformed))
      throw new Error('无法还原构件 '+node.name);
    const v0=root.bufferViews.length,a0=root.accessors.length;
    const mesh=one.meshes[0],pr=mesh.primitives[0];
    pr.material=root.meshes[node.mesh].primitives[0].material;
    for(const b of one.bufferViews){b.byteOffset=offset+(b.byteOffset||0);root.bufferViews.push(b)}
    for(const a of one.accessors){a.bufferView+=v0;root.accessors.push(a)}
    for(const k of Object.keys(pr.attributes))pr.attributes[k]+=a0;
    pr.indices+=a0;mesh.name=node.name;node.mesh=root.meshes.length;root.meshes.push(mesh);
    delete node.scale;delete node.rotation;delete node.translation;delete node.matrix;
    bins.push(raw);offset+=raw.length;refitted++;
  }
  root.buffers[0].byteLength=offset;
  const order=i=>model.levels.indexOf(root.nodes[i].name);
  root.scenes[0].nodes.sort((a,b)=>order(a)-order(b));
  root.scenes[0].name=title;
  return {glb:combine(root,bins,offset),refitted};
}
export function compile(scene,seed,engine,options={}){
  scene=checkScene(scene);
  const model=buildGeometry(scene,seed);
  const {source,batches}=emit(model,scene);
  const session=engine.createSession();
  try{
    const report=session.eval(source,{strict:true});
    if(!report.ok)throw new Error('Sculta 编译失败。'+report.text.slice(0,400));
    if(Object.keys(report.parts).length!==batches.size)throw new Error('几何输出数量不符。');
    let triangles=0,components=0;
    for(const [key,batch] of batches){
      const m=report.parts[key];
      if(!m||!m.watertight||!m.consistent_winding||m.non_manifold_edges||m.non_manifold_verts||
         m.boundary_edges||m.nan_verts||m.degenerate_faces||m.components!==batch.length||!(m.volume>0))
        throw new Error('几何检查未通过 '+key+'。');
      triangles+=m.tris;components+=m.components;
    }
    const {glb,refitted}=exactGlb(session,model,TITLES[scene.template]);
    const stats={components,groups:batches.size,triangles,refitted,warnings:report.warnings};
    const png=options.png?session.exportScenePngBytes(1152,'iso'):null;
    return {scene,model,source,glb,stats,png,validation:options.validation?report.parts:undefined};
  } finally {session.free()}
}
