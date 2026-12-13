// Compile the Python-generated scene with exactly the same backend as the studio.
import fs from 'node:fs';
import path from 'node:path';
import {initial} from '#parameters';
import {compile} from '#sculta';
import {loadSculta} from '../../vendor/sculta/lib/index.mjs';
const out=process.env.PLAZA_OUT;
const read=name=>JSON.parse(fs.readFileSync(path.join(out,name+'.json'),'utf8'));
const write=(name,data)=>fs.writeFileSync(path.join(out,name),data,{flag:'wx'});
const scene=initial('plaza');
const catalog=read('catalog'),parts=read('parts');
const result=compile(scene,{...catalog,parts},await loadSculta(),{validation:true});
write('Plaza.glb',result.glb);
write('Plaza.sculta',result.source);
write('validation.json',JSON.stringify(result.validation));
write('settings.json',JSON.stringify({...catalog,template:scene.template,params:scene.params}));
write('project.json',JSON.stringify(scene,null,2)+'\n');
console.log(result.stats);
