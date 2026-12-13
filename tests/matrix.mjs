// Repeatable shape stress test. Keeps the slow cases separate from the edit/reload suite.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {loadSculta} from '../vendor/sculta/lib/index.mjs';
import {initial,plan} from '#parameters';
import {compile,unpack} from '#sculta';

const data=name=>JSON.parse(fs.readFileSync(new URL('../case/seed/'+name+'.json',import.meta.url),'utf8'));
const seed={...data('catalog'),parts:data('parts')};
const engine=await loadSculta();
const grid=[
  {floors:1,baysX:3,baysY:3,spacing:4,ground:3.6,typical:3,voidX:0,voidY:0,canopy:1.2,parapet:.4},
  {floors:12,baysX:10,baysY:8,spacing:10,ground:8,typical:6,voidX:4,voidY:4,canopy:5,parapet:2}
];
const plaza=[
  {skylightBays:4,canopy:1.2,parapet:.4,tables:0},
  {skylightBays:16,canopy:5,parapet:2,tables:6},
  {skylightBays:12,canopy:3.321,parapet:.706,tables:1}
];
let state=54321;
const rand=max=>Math.floor((state=(state*48271)%2147483647)/2147483647*max);
for(let j=0;j<45;j++){
  const baysX=3+rand(8),baysY=3+rand(6);
  const voidX=rand(Math.min(4,baysX-2)+1),voidY=voidX?1+rand(Math.min(4,baysY-2)):0;
  grid.push({floors:1+rand(12),baysX,baysY,spacing:[4,4.001,5,5.755,6.777,8.4,9,10][rand(8)],
    ground:3.6+rand(43)/10,typical:3+rand(30)/10,voidX,voidY,canopy:1.2+rand(38)/10,parapet:.4+rand(16)/10});
}
for(const [template,cases] of Object.entries({grid,plaza})){
  for(const set of cases){
    try{
      const s=plan(initial(),{version:1,action:'create',template,set}).after;
      const result=compile(s,seed,engine);
      const [doc]=unpack(result.glb);
      assert.equal(doc.nodes.filter(n=>n.mesh!==undefined).length,result.stats.groups);
      assert.equal(result.stats.components,result.model.parts.length);
      assert.equal(result.stats.warnings.length,0);
      assert.deepEqual(doc.scenes[0].nodes.map(i=>doc.nodes[i].name),result.model.levels);
      if(template==='grid'){
        const slabs=result.model.parts.filter(p=>p.cat==='Slab');
        assert.equal(slabs.length,set.floors);
        for(const p of slabs)assert.equal(p.args[3].length,p.f&&set.voidX?1:0);
      }
    }catch(error){
      console.error('失败的参数组合',template,set);throw error;
    }
  }
  console.log(template,cases.length,'组编译与模型结构检查通过');
}
