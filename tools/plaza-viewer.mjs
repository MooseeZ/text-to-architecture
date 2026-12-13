// Build the standalone section viewer from the same local model as the studio.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {compile,unpack} from '#sculta';
import {initial} from '#parameters';
import {loadSculta} from '../vendor/sculta/lib/index.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const file=(name,enc='utf8')=>fs.readFileSync(path.join(root,name),enc);
const data=name=>JSON.parse(file('case/seed/'+name+'.json'));
const seed={...data('catalog'),parts:data('parts')};
const {glb,model}=compile(initial('plaza'),seed,await loadSculta());
const [doc,bin]=unpack(glb);
function accessor(i){
  const a=doc.accessors[i],v=doc.bufferViews[a.bufferView];
  const Type={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
  return new Type(bin.buffer, bin.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1));
}

// Intersect the public GLB triangles with a horizontal plane 1.2 m above
// each finished floor. The viewer takes line segments in millimetres.
const contours=model.z.slice(0,6).map(()=>[]);
for(const fi of doc.scenes[0].nodes){
  const floor=doc.nodes[fi],index=model.levels.indexOf(floor.name);
  if(index<0||index>=contours.length)continue;
  const h=model.z[index]+1.2,lines=contours[index];
  for(const ci of floor.children)for(const ni of doc.nodes[ci].children){
    const n=doc.nodes[ni],pr=doc.meshes[n.mesh].primitives[0];
    const pos=accessor(pr.attributes.POSITION),idx=accessor(pr.indices);
    for(let i=0;i<idx.length;i+=3){
      const ends=[];
      for(let j=0;j<3;j++){
        const a=idx[i+j]*3,b=idx[i+(j+1)%3]*3;
        const p=pos[a+1]-h,q=pos[b+1]-h;
        if((p<0)===(q<0))continue;
        const t=p/(p-q);
        ends.push(Math.round(1000*(pos[a]+(pos[b]-pos[a])*t)),
          Math.round(-1000*(pos[a+2]+(pos[b+2]-pos[a+2])*t)));
      }
      if(ends.length===4&&(ends[0]!==ends[2]||ends[1]!==ends[3]))lines.push(...ends);
    }
  }
}
if(contours.some(arr=>!arr.length))throw new Error('Empty horizontal section');
const photos=Object.fromEntries(['hero','west','full','cut','exp'].map(k=>[k,file('case/views/'+k+'.png','base64')]));
const assets={
  LICENSE:'Text to Architecture / GPL-3.0-or-later / https://github.com/MooseeZ/text-to-architecture\n'+file('LICENSE')+'\n'+file('vendor/three/LICENSE'),
  THREE:file('vendor/three/build/three.module.min.js','base64'),
  BINARY:Buffer.from(glb).toString('base64'),CATEGORIES:JSON.stringify(model.categories),
  PHOTOS:JSON.stringify(photos),OVERLAY:JSON.stringify(contours),
  JS:file('case/viewer/app.js')+'\n'+file('case/viewer/controls.js')
};
let html=file('case/viewer/view.html');
for(const [k,v] of Object.entries(assets)){
  const token='__'+k+'__';
  if(!html.includes(token)||/<\/script/i.test(v))throw new Error('Invalid viewer asset '+k);
  html=html.replace(token,()=>v);
}
const folder=path.join(root,'dist');
fs.mkdirSync(folder,{recursive:true});
fs.writeFileSync(path.join(folder,'plaza-viewer.html'),html,'utf8');
console.log('dist/plaza-viewer.html',contours.map(a=>a.length/4),'segments per floor');
