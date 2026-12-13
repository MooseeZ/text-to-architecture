import { loadSculta } from '#engine';
import { EXAMPLES, FINISHES, FIELD, TITLES, checkScene, display, initial, plan, summary } from '#parameters';
import { interpret } from '#language';
import { compareParts } from '#geometry';
import { compile } from '#sculta';
import { createViewer } from '#viewer';
import { makePrompt,readReply } from '#assistant';

const $=id=>document.getElementById(id);
const all=q=>Array.from(document.querySelectorAll(q));
const listen=(id,fn)=>$(id).addEventListener('click',fn);
const label=(id,s)=>$(id).textContent=s;
const pressed=(node,v)=>node.setAttribute('aria-pressed',v?'true':'false');
const pause=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
const node=(tag,s='')=>{const e=document.createElement(tag);e.textContent=s;return e};
const use=(id,flag)=>$(id).hidden=!flag;
const seed=JSON.parse($('seed').textContent);
const bytes=Uint8Array.from(atob($('binary').textContent),c=>c.charCodeAt(0));
$('seed').remove();$('binary').remove();
let engine,viewer,shown,current,draft=null,target='plaza',busy=true,previous=false,flatURL;
let history=[],cursor=0;
const changedSize=new Set(['floors','ground','typical','baysX','baysY','spacing']);
const creation=[
  EXAMPLES.grid[0],
  '新建一栋8层建筑，柱网8×6跨，中庭4×2跨，外墙陶土红',
  '新建3层建筑，柱网4×3跨，柱距6米，取消中庭，外墙暖白'
];
function error(text=''){label('error',text);use('error',!!text)}
function status(s){label('status',s)}
function setMenu(open){
  $('exportBtn').setAttribute('aria-expanded',String(open));use('fileMenu',open);
}
function lock(){
  const locked=busy||!!draft||!current;
  document.body.dataset.state=busy?'loading':draft?'draft':'ready';
  for(const id of ['openBtn','saveBtn','exportBtn','plazaTab','gridTab','preview','input','assist'])$(id).disabled=locked;
  for(const id of ['compare','apply','cancel'])$(id).disabled=busy;
  for(const b of all('#examples button'))b.disabled=locked;
  $('undo').disabled=locked||cursor===0;
  $('redo').disabled=locked||cursor+1===history.length;
  $('action').disabled=!history[cursor]?.action;
  use('draftBox',!!draft);
  use('choices',!!draft);
  use('loader',busy);
}
function choose(t,changeText=true){
  target=t;error();
  for(const k of ['plaza','grid'])pressed($(k+'Tab'),t===k);
  const same=t===current.scene.template;
  const values=same?EXAMPLES[t]:t==='grid'?creation:[
    '恢复通勤广场原方案','新建通勤广场，外墙改为陶土红','新建通勤广场，采光顶改为6格，二层桌椅改成4组'];
  const list=$('examples');list.replaceChildren();
  for(const v of values){
    const b=node('button',v);
    b.onclick=()=>{if(busy||draft)return;error();$('input').value=v;$('input').focus()};
    list.append(b);
  }
  label('target',(same?'当前模型 · ':'切换模板 · ')+TITLES[t]);
  if(changeText){
    let i=same&&t==='grid'?1:0;
    if(same&&t==='plaza'&&current.scene.params.facade==='clay'&&current.scene.params.canopy===4.5)i=1;
    $('input').value=values[i];
  }
}
function displayValue(key,value){
  const b=node('b',display(key,value));
  if(key==='facade'){
    const i=node('i');i.style.background='#'+FINISHES[value][1];b.prepend(i);
  }
  return b;
}
function info(result,tag){
  const {scene,stats}=result,s=summary(scene),q=scene.params;
  label('title',s.title);
  label('metrics',[s.below?'地下 2 层 · 地上 4 层':s.floors+' 层',s.bays+' 跨','柱距 '+s.spacing+' m','屋面 +'+s.roof+' m'].join('　'));
  label('tag',tag);$('tag').classList.toggle('pending',!!draft&&!previous);
  const params=$('params');params.replaceChildren();
  for(const [k,v] of Object.entries(q)){
    const row=node('div');row.append(node('span',FIELD[k][0]),displayValue(k,v));params.append(row);
  }
  label('count',stats.components.toLocaleString('zh-CN')+' 个构件');
}
function showModel(result,reset=false){
  const changed=shown?.scene.template!==result.scene.template;
  if(viewer){
    if(shown!==result)viewer.swap(result,reset);
    if(changed){
      for(const b of all('#modes button'))pressed(b,b.dataset.view==='iso');
      pressed($('skin'),true);pressed($('context'),true);
    }
    const selected=changed?'':$('floor').value;
    $('floor').replaceChildren(new Option('整体模型',''));
    result.model.levels.forEach((k,i)=>{
      if(k!=='Site'&&k!=='Metro')$('floor').append(new Option(result.model.titles[i],k));
    });
    $('floor').value=result.model.levels.includes(selected)?selected:'';
    use('context',result.scene.template==='plaza');
  }else{
    if(flatURL)URL.revokeObjectURL(flatURL);
    flatURL=URL.createObjectURL(new Blob([result.png],{type:'image/png'}));
    $('flat').src=flatURL;
  }
  shown=result;
  info(result,draft?(previous?'修改前':'未应用'):(cursor?'版本 '+String(cursor).padStart(2,'0'):'原方案'));
}
function details(change,result){
  const diff=$('diff');diff.replaceChildren();
  const same=change.before.template===change.after.template;
  label('draftTitle',change.action.action==='create'?'重建'+TITLES[change.after.template]:'确认参数变化');
  for(const {key,label:caption,from,to} of change.diff){
    const row=node('div'),left=node('span',caption+(change.defaults.includes(key)?' · 默认':''));
    const value=displayValue(key,to);
    if(from!==undefined)value.prepend(node('del',display(key,from)+' →'));
    row.append(left,value);diff.append(row);
  }
  if(same){
    const c=compareParts(current.model,result.model);
    let msg='变更 '+c.changed.length+' 件，新增 '+c.added.length+' 件，移除 '+c.removed.length+' 件。';
    if(!c.changed.length&&!c.added.length&&!c.removed.length)msg='参数已变化，当前形体未受影响。';
    label('affected',msg+(change.action.action==='create'?' 此操作将用模板重建。':''));
  }else{
    label('affected','共 '+result.stats.components+' 个构件。应用后可用撤销返回原方案。');
  }
  label('compare','查看修改前');pressed($('compare'),false);
  label('target','预览 · '+TITLES[change.after.template]);
}
async function task(message,fn){
  if(busy)return;
  busy=true;error();label('loadingText',message);setMenu(false);lock();
  try{await pause();await fn()}
  catch(e){error(e.message||String(e));status('操作未完成，已应用的版本保持不变。')}
  finally{busy=false;lock()}
}
function build(scene){return compile(scene,seed,engine,{png:!viewer})}
function preview(action=null){
  if(draft||busy)return;
  task('正在生成并检查构件',()=>{
    const op=action||interpret($('input').value,current.scene),change=plan(current.scene,op);
    if(!change.diff.length)throw new Error('参数与当前模型相同。请换一个数值或选择另一条示例。');
    const result=build(change.after);
    previous=false;draft={change,result};
    details(change,result);
    showModel(result,change.diff.some(d=>changedSize.has(d.key)));
    $('form').nextElementSibling.scrollTop=0;
    if(innerWidth<=820)window.scrollTo(0,0);
    status(action?'请核对外部动作的对象与数值。尚未应用。':'几何检查通过。预览中的修改尚未应用。');
  });
}
function activate(result,notify){
  draft=null;previous=false;current=result;
  showModel(current,true);choose(current.scene.template);
  status(notify);lock();$('form').nextElementSibling.scrollTop=0;
  if(innerWidth<=820)window.scrollTo(0,0);
}
function addVersion(result,action){
  history=history.slice(0,cursor+1);
  history.push({scene:result.scene,action});cursor++;
  activate(result,'已应用。点“保存项目”下载当前参数。');
}
function step(dir){
  if(busy||draft||cursor+dir<0||cursor+dir>=history.length)return;
  task(dir<0?'正在撤销':'正在重做',()=>{
    const result=build(history[cursor+dir].scene);
    cursor+=dir;activate(result,dir<0?'已撤销一次修改。':'已重做一次修改。');
  });
}
function cancel(){
  if(!draft||busy)return;
  const text=$('input').value;
  activate(current,'已取消预览，原有参数未改变。');
  $('input').value=text;
}
function save(name,data,kind){
  if(draft||busy)return;
  const url=URL.createObjectURL(new Blob([data],{type:kind}));
  const a=node('a');a.href=url;a.download=TITLES[current.scene.template]+'-'+name;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);
  setMenu(false);status('已请求下载 '+a.download+'。');
}
function help(rhino=false){
  setMenu(false);$('guide').showModal();$('guide').scrollTop=rhino?$('guide').scrollHeight:0;
}
listen('help',()=>help());listen('rhino',()=>help(true));listen('close',()=>$('guide').close());
listen('assist',()=>{
  try{
    $('prompt').value=makePrompt($('input').value,current.scene);
    $('reply').value='';label('bridgeMessage','');label('copy','复制提示词');
    $('bridge').showModal();
  }catch(e){error(e.message)}
});
listen('dismiss',()=>$('bridge').close());
listen('copy',async()=>{
  try{await navigator.clipboard.writeText($('prompt').value);label('copy','已复制')}
  catch{$('prompt').focus();$('prompt').select();label('copy','已全选，请复制')}
});
listen('sample',()=>{
  const s=current.scene;
  const sample={version:1,action:'edit',template:s.template,
    set:{facade:s.params.facade==='clay'?'sage':'clay',canopy:s.params.canopy===4.5?3.2:4.5}};
  $('reply').value=JSON.stringify(sample,null,2);
  label('bridgeMessage','演示回复只演示外墙和雨棚参数，与输入内容无关。');
});
listen('accept',()=>{
  try{
    const value=readReply($('reply').value,current.scene);
    if(value.question){label('bridgeMessage',value.question);return}
    $('bridge').close();preview(value.proposal.action);
  }catch(e){label('bridgeMessage',e.message)}
});
listen('plazaTab',()=>choose('plaza'));listen('gridTab',()=>choose('grid'));
listen('preview',()=>preview());listen('cancel',cancel);
listen('apply',()=>{if(draft&&!busy)addVersion(draft.result,draft.change.action)});
listen('compare',()=>{
  if(!draft||busy)return;
  previous=!previous;showModel(previous?current:draft.result,true);
  label('compare',previous?'回到预览':'查看修改前');pressed($('compare'),previous);
  status(previous?'正在查看修改前的模型。确认应用将保留新方案。':'正在查看未应用的方案。');
});
listen('undo',()=>step(-1));listen('redo',()=>step(1));
listen('openBtn',()=>$('file').click());
$('file').onchange=()=>{
  const file=$('file').files[0];$('file').value='';
  if(!file||draft||busy)return;
  task('正在校验项目文件',async()=>{
    if(file.size>65536)throw new Error('请选择小于 64 KiB 的项目参数 JSON。');
    let doc;
    try{doc=JSON.parse((await file.text()).replace(/^\uFEFF/,''))}catch{throw new Error('请打开由本工作台保存的项目 JSON。')}
    const scene=checkScene(doc);
    addVersion(build(scene),null);status('已打开 '+file.name+'。可以撤销此次载入。');
  });
};
listen('exportBtn',()=>setMenu($('fileMenu').hidden));
document.addEventListener('click',e=>{if(!e.target.closest('.popup'))setMenu(false)});
listen('saveBtn',()=>save('项目.json',JSON.stringify(current.scene,null,2)+'\n','application/json'));
listen('glb',()=>save('模型.glb',current.glb,'model/gltf-binary'));
listen('dsl',()=>save('模型.sculta',current.source,'text/plain;charset=utf-8'));
listen('action',()=>save('动作.json',JSON.stringify(history[cursor].action,null,2)+'\n','application/json'));
document.addEventListener('keydown',e=>{
  if($('guide').open||$('bridge').open||busy)return;
  if(e.key==='Escape'){setMenu(false);cancel()}
  if(!e.ctrlKey&&!e.metaKey)return;
  if(e.key==='Enter'){e.preventDefault();preview()}
  if(e.target===$('input'))return;
  if(e.key.toLowerCase()==='z'){e.preventDefault();step(e.shiftKey?1:-1)}
  if(e.key.toLowerCase()==='s'){e.preventDefault();$('saveBtn').click()}
});
$('input').oninput=()=>error();
function filters(){
  viewer?.filter($('floor').value,$('skin').getAttribute('aria-pressed')==='true',$('context').getAttribute('aria-pressed')==='true');
}
$('floor').onchange=filters;
for(const id of ['skin','context'])listen(id,()=>{pressed($(id),$(id).getAttribute('aria-pressed')!=='true');filters()});
for(const b of all('#modes button'))b.onclick=()=>{
  for(const c of all('#modes button'))pressed(c,c===b);
  viewer?.preset(b.dataset.view);
};
listen('plus',()=>viewer?.zoom(1.25));listen('minus',()=>viewer?.zoom(.8));
listen('reset',()=>viewer?.preset(document.querySelector('#modes [aria-pressed=true]').dataset.view));
try{
  engine=await loadSculta(bytes);
  try{
    if(!$('screen').getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'}))throw new Error('WebGL2');
    viewer=createViewer($('screen'),s=>{label('picked',s);use('picked',!!s)},(n,w)=>{
      label('scaleValue',n+' m');$('scale').lastElementChild.style.width=w+'px';
    });
  }catch{
    for(const e of all('.viewtools'))e.hidden=true;
    use('screen',false);use('flat',true);use('flatLabel',true);
  }
  await pause();
  const result=build(initial());
  history.push({scene:result.scene,action:null});busy=false;
  activate(result,'本地规则解析 · 无需联网 · 关闭前请保存项目');
}catch(e){
  busy=false;lock();error('初始化失败。'+e.message);status('请在新版 Edge 或 Chrome 中重新打开。');
}
