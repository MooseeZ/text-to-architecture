import fs from 'node:fs';
import './schemas.mjs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=(file,encoding='utf8')=>fs.readFileSync(path.resolve(root,file),encoding);
const base64=file=>read(file,'base64');
const json=file=>JSON.parse(read(file));
const entries=Object.entries(json('package.json').imports);
const map={imports:Object.fromEntries(entries.map(([name,file])=>[name,'data:text/javascript;base64,'+base64(file)]))};
const seed={...json('case/seed/catalog.json'),parts:json('case/seed/parts.json')};
const license='Text to Architecture / GPL-3.0-or-later / https://github.com/MooseeZ/text-to-architecture\nSculta source / https://github.com/wrong-nebula/sculta/tree/c2d1aa94b5be42c4445678d0114efd30eaaed51a\nThree.js 0.160.1\n'+read('vendor/three/LICENSE')+'\nSculta 0.4.6\n'+read('vendor/sculta/LICENSE');
const values={
  '/*%CSS%*/':read('web/style.css'),
  '%SEED%':JSON.stringify(seed).replaceAll('<','\\u003c'),
  '%WASM%':base64('vendor/sculta/wasm/sculta.wasm'),
  '%LICENSE%':license,
  '%IMPORTS%':JSON.stringify(map),
  '/*%APP%*/':read('web/app.mjs')
};
let html=read('web/index.html');
for(const [marker,value] of Object.entries(values)){
  if(!html.includes(marker))throw new Error('模板缺少 '+marker);
  html=html.replace(marker,()=>value);
}
const target=path.join(root,'studio.html');
fs.writeFileSync(target,html,'utf8');
console.log('已生成',target,fs.statSync(target).size,'bytes');
