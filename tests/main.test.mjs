import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {loadSculta} from '../vendor/sculta/lib/index.mjs';
import {initial,checkScene,plan,summary,DEFAULTS} from '#parameters';
import {interpret} from '#language';
import {schema,makePrompt,readReply,propose} from '#assistant';
import {buildGeometry,compareParts} from '#geometry';
import {compile,unpack} from '#sculta';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
const seed={...read('case/seed/catalog.json'),parts:read('case/seed/parts.json')};
const cases=read('tests/phrases.json');
const engine=await loadSculta();
const digest=data=>createHash('sha256').update(data).digest('hex');
const make=(template,set)=>plan(initial(template),{version:1,action:'edit',template,set}).after;
const shape=scene=>buildGeometry(scene,seed);
const change=(text,before)=>plan(before,interpret(text,before)).after;
const list=(model,cat)=>model.parts.filter(p=>p.cat===cat);
const distinct=arr=>new Set(arr.map(o=>o.name)).size===arr.length;
const counts=changes=>Object.fromEntries(Object.entries(changes).map(([k,l])=>[k,l.length]));

test('中文指令集，动作精确匹配或整句停下',()=>{
  assert.equal(cases.length,50);
  assert.equal(new Set(cases.map(c=>c.id)).size,cases.length);
  for(const item of cases){
    const scene=initial(item.template);
    if(item.expected)assert.deepEqual(interpret(item.text,scene),item.expected,item.id);
    else assert.throws(()=>interpret(item.text,scene),Error,item.id);
    assert.deepEqual(scene.params,DEFAULTS[scene.template]);
  }
});
test('相对指令以最近一次已应用状态计算，创建操作恢复缺省值',()=>{
  const a=change('新建5层楼，外墙陶土红，柱网8×6跨',initial());
  const b=change('再增加两层，标准层高减小10厘米',a);
  assert.equal(b.params.floors,7);assert.equal(b.params.typical,4.1);
  assert.equal(b.params.baysX,8);assert.equal(summary(b).roof,30.6);
  assert.equal(a.params.floors,5);assert.equal(a.params.typical,4.2);
  const c=change('新建5层楼',b);
  assert.equal(c.params.baysX,6);assert.equal(c.params.facade,'sand');
  assert.equal(change('恢复通勤广场原方案',b).template,'plaza');
});
test('状态和动作拒绝多余字段、非法值、跨模板编辑和不完整坐标',()=>{
  const s=initial('grid');
  assert.throws(()=>checkScene({...s,version:2}));
  assert.throws(()=>checkScene({...s,params:{}}));
  assert.throws(()=>checkScene({...s,script:'text'}));
  assert.throws(()=>checkScene({...s,template:'constructor'}));
  for(const set of [{},null,[],{floors:NaN},{floors:1.2},{ground:Infinity},{baysX:7},
    {voidY:0},{voidX:1,voidY:0},{canopy:'4.2'},{facade:'constructor'},{parapet:.4001},
    {script:'unauthorized'},JSON.parse('{"__proto__":{"canopy":3}}')]){
    assert.throws(()=>make('grid',set));
  }
  assert.throws(()=>make('plaza',{floors:1}));
  assert.throws(()=>plan(s,read('examples/plaza-action.json')));
  assert.throws(()=>interpret(' '.repeat(302),s));
  assert(Object.isFrozen(s.params));
});
test('协议文件和导出的默认项目与代码相同',()=>{
  for(const name of ['project','action','reply'])assert.deepEqual(schema(name),read('schema/'+name+'.schema.json'));
  for(const t of ['grid','plaza'])assert.deepEqual(initial(t),read('examples/'+t+'-project.json'));
});
test('手动对话适配器仅接受合法动作或单个澄清问题',async()=>{
  const scene=initial(),s=makePrompt('南入口雨棚延长一米',scene);
  assert.match(s,/3\.32/);assert.doesNotMatch(s,/\.3dm|Desktop|\.glb|SourceId/i);
  const proposal=await propose('南入口雨棚延长一米',scene,async(prompt,contract)=>{
    assert.equal(prompt,s);assert.deepEqual(contract,schema('reply'));
    return JSON.stringify({version:1,action:'edit',template:'plaza',set:{canopy:4.32}});
  });
  assert.equal(proposal.proposal.after.params.canopy,4.32);
  assert.deepEqual(readReply('{"question":"哪个入口？"}',scene),{question:'哪个入口？'});
  for(const raw of ['','null','{}','markdown','{"question":" "}','{"question":"?","set":{}}',
    '{"version":1,"action":"edit","template":"plaza","set":{"floors":7}}',
    '{"version":1,"action":"edit","template":"plaza","set":{"canopy":3},"code":"console.log(1)"}',
    JSON.stringify('a'.repeat(8193))])assert.throws(()=>readReply(raw,scene));
  assert.equal(scene.params.canopy,3.32);
});
test('通勤广场默认构件与归档相同，GLB 二进制、组名和坐标变换一致',()=>{
  const r=compile(initial(),seed,engine);
  assert.deepEqual(r.model.parts,seed.parts);
  assert.equal(r.source,fs.readFileSync(path.join(root,'case/Commuter-Plaza.sculta'),'utf8').replaceAll('\r',''));
  assert.equal(r.stats.components,4909);assert.equal(r.stats.groups,3823);
  assert.equal(r.stats.triangles,106084);assert.deepEqual(r.stats.warnings,[]);
  assert.equal(digest(r.glb),'b331f261044ff4ffe23e8aae827b75422f6c29955e0a6f3baf35cc890e5bc0c1');
  const [doc,bin]=unpack(r.glb);
  assert.equal(doc.buffers[0].byteLength,bin.length);
  assert.deepEqual(doc.scenes[0].nodes.map(i=>doc.nodes[i].name),seed.levels);
  assert(!doc.nodes.some(n=>n.translation||n.rotation||n.scale||n.matrix));
  assert.deepEqual(new Set(doc.nodes.filter(n=>n.mesh!==undefined).map(n=>n.name)),new Set(seed.parts.map(p=>p.sculta)));
});
test('南雨棚只变动八个构件，固定端、其他入口、柱、原实体和停车待核标记保持不动',()=>{
  const original=shape(initial()),next=shape(make('plaza',{canopy:4.5}));
  const delta=compareParts(original,next);
  assert.deepEqual(counts(delta),{added:0,removed:0,changed:8});
  assert(delta.changed.every(n=>/^F1_Canopy_00[1-8]$/.test(n)));
  const [dims,[,y]]=next.parts.find(p=>p.name==='F1_Canopy_007').args;
  assert.equal(dims[1],4.5);
  assert(Math.abs(y+dims[1]/2-8.11)<1e-8);
  assert.equal(list(next,'Column').length,373);
  assert.equal(next.parts.filter(o=>o.src!==null).length,33);
  assert.equal(list(next,'Review').filter(p=>p.kind==='poly'&&p.args[3].length).length,1);
});
test('广场五项组合变更，原几何不漂移',()=>{
  const before=initial(),op=read('examples/plaza-action.json');
  const saved=digest(JSON.stringify(seed));
  const after=plan(before,op).after,result=compile(after,seed,engine);
  const model=result.model,diff=compareParts(shape(before),model);
  assert.equal(result.stats.components,4885);
  assert.deepEqual(counts(diff),{added:0,removed:24,changed:164});
  assert([...diff.changed,...diff.removed].every(n=>/_(Front|Canopy|Skylight|Deck|Parapet)_/.test(n)));
  assert.equal(list(model,'Front').filter(it=>it.mat==='finish').length,124);
  assert.equal(list(model,'Deck').length,27);assert.equal(list(model,'Skylight').length,14);
  assert.equal(list(model,'Parapet')[1].args[2],21.005);
  assert.equal(saved,digest(JSON.stringify(seed)));
  assert.deepEqual(shape(change('恢复通勤广场原方案',after)).parts,seed.parts);
});
test('广场参数上下限均能实际生成',()=>{
  for(const [set,n] of [[{skylightBays:4,canopy:1.2,parapet:.4,tables:0},4854],
    [{skylightBays:16,canopy:5,parapet:2,tables:6},4932]]){
    const r=compile(make('plaza',set),seed,engine);
    assert.equal(r.stats.components,n);assert.deepEqual(r.stats.warnings,[]);
  }
});
test('五层柱网样例，标高、中庭洞口、柱子与屋盖协调',()=>{
  const s=plan(initial(),read('examples/grid-action.json')).after;
  const result=compile(s,seed,engine),m=result.model;
  assert.equal(result.stats.components,927);assert.equal(result.stats.triangles,11644);
  assert.equal(digest(result.glb),'2820b056a7926d3bba83ff0fc02da1484a49f412bfe7938e9b8f8087a628203f');
  assert.deepEqual(m.z,[0,6,10.2,14.4,18.6,22.8]);
  assert.deepEqual(list(m,'Slab').map(p=>p.args[3].length),[0,1,1,1,1]);
  assert.equal(list(m,'Roof')[0].args[3].length,1);
  assert.equal(list(m,'Column').length,5*34);
  assert(!list(m,'Column').some(p=>p.name.endsWith('_X3_Y2')));
  const closed=shape(change('取消中庭',s));
  assert.equal(list(closed,'Column').length,5*35);
  for(const cat of ['Skylight','Atrium'])assert.equal(list(closed,cat).length,0);
  assert(list(closed,'Slab').every(q=>!q.args[3].length));
});
test('一层与十二层边界样例可严格编译',()=>{
  for(const p of [
    {floors:1,baysX:3,baysY:3,spacing:4,ground:3.6,typical:3,voidX:0,voidY:0,canopy:1.2,parapet:.4},
    {floors:12,baysX:10,baysY:8,spacing:10,ground:8,typical:6,voidX:4,voidY:4,canopy:5,parapet:2}
  ]){
    const r=compile(make('grid',p),seed,engine);
    assert(distinct(r.model.parts));assert.deepEqual(r.stats.warnings,[]);
    assert.equal(r.model.levels.length,p.floors+1);
    assert.equal(r.stats.components,r.model.parts.length);
  }
});
test('命令行参数往返、只读预演及防覆盖',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'model-test-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const run=(...args)=>spawnSync(process.execPath,[path.join(root,'cli.mjs'),...args],{cwd:dir,encoding:'utf8'});
  const peek=run('新建5层楼','--dry-run');
  assert.equal(peek.status,0);assert.equal(JSON.parse(peek.stdout).after.params.floors,5);
  assert.deepEqual(fs.readdirSync(dir),[]);
  const a=run('新建5层楼','--out','a');assert.equal(a.status,0,a.stderr);
  assert.notEqual(run('新建3层楼','--out','a').status,0);
  const b=run('再增加两层','--project','a/project.json','--out','b');assert.equal(b.status,0,b.stderr);
  const get=name=>JSON.parse(fs.readFileSync(path.join(dir,name),'utf8'));
  assert.equal(get('a/project.json').params.floors,5);
  assert.equal(get('b/project.json').params.floors,7);
  assert.deepEqual(get('b/before.json'),get('a/project.json'));
  assert.deepEqual(plan(get('b/before.json'),get('b/action.json')).after,get('b/project.json'));
  assert.notEqual(run('新建13层楼','--out','not-created').status,0);
  assert(!fs.existsSync(path.join(dir,'not-created')));
});
