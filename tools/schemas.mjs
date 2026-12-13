import fs from 'node:fs';
import {schema} from '#assistant';
import {DEFAULTS,initial} from '#parameters';

const dir=new URL('../schema/',import.meta.url);
fs.mkdirSync(dir,{recursive:true});
for(const k of ['project','action','reply']){
  fs.writeFileSync(new URL(k+'.schema.json',dir),JSON.stringify(schema(k),null,2)+'\n');
}
for(const t of Object.keys(DEFAULTS)){
  fs.writeFileSync(new URL('../examples/'+t+'-project.json',import.meta.url),JSON.stringify(initial(t),null,2)+'\n');
}
