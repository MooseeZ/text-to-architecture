// The only entry point for authoring state. Neither natural language nor imported
// JSON carries executable modeling commands, file paths, expressions or source code.
export const FINISHES = Object.freeze({
  sand: ['浅砂岩','E5DCCA'], clay: ['陶土红','BD6744'], white: ['暖白','F6F3EB'],
  slate: ['深灰','4E5F66'], blue: ['灰蓝','69899E'], sage: ['灰绿','849E89']
});

// [Chinese label, unit, lower bound, upper bound, quantum]. Prototype limits, not codes.
export const FIELD = Object.freeze({
  floors: ['地上层数','层',1,12,1],
  baysX: ['X 向柱跨','跨',3,10,1], baysY: ['Y 向柱跨','跨',3,8,1],
  spacing: ['柱距','m',4,10,.001], ground: ['首层层高','m',3.6,8,.001],
  typical: ['标准层高','m',3,6,.001],
  voidX: ['中庭 X 向','跨',0,4,1], voidY: ['中庭 Y 向','跨',0,4,1],
  facade: ['外墙面色',''], canopy: ['南入口雨棚出挑','m',1.2,5,.001],
  parapet: ['女儿墙总高','m',.4,2,.001],
  skylightBays: ['采光顶每向分格','格',4,16,1], tables: ['二层桌椅','组',0,6,1]
});
export const DEFAULTS = Object.freeze({
  plaza: Object.freeze({facade:'sand',parapet:.705,canopy:3.32,skylightBays:9,tables:5}),
  grid: Object.freeze({floors:4,baysX:6,baysY:4,spacing:8.4,ground:6,typical:4.2,voidX:1,voidY:1,
    facade:'sand',canopy:3.2,parapet:.9})
});
export const TITLES = {plaza:'通勤广场',grid:'规则柱网建筑'};
export const EXAMPLES = {
  plaza: [
    '把外墙改成陶土红，南入口雨棚出挑改为4.5米',
    '采光顶改成6格，女儿墙提高300毫米',
    '二层桌椅改成3组，外墙改成灰蓝色'
  ],
  grid: [
    '新建一栋5层建筑，柱网6×4跨，柱距8.4米，首层高6米，标准层高4.2米，中庭2×2跨',
    '增加两层，标准层高改为3.9米，外墙改为暖白色',
    '柱网改成8×6跨，中庭改成4×2跨，南入口雨棚出挑4米'
  ]
};
function record(x,label) {
  if(!x || Array.isArray(x) || typeof x!=='object' || Object.getPrototypeOf(x)!==Object.prototype)
    throw new Error(label+'必须是 JSON 对象。');
}
function fields(obj,expected,label) {
  record(obj,label);
  for(const k of Object.keys(obj)) if(!expected.includes(k)) throw new Error('不支持的字段「'+k+'」。');
  for(const k of expected) if(!Object.hasOwn(obj,k)) throw new Error(label+'缺少 '+k+'。');
}
function templateOK(t) {
  if(typeof t!=='string'||!Object.hasOwn(DEFAULTS,t))throw new Error('未知模板。');
}
function validValue(t,k,x) {
  if(!Object.hasOwn(DEFAULTS[t],k)) {
    if(t==='plaza' && Object.hasOwn(FIELD,k))throw new Error('通勤广场的'+FIELD[k][0]+'跟随原图锁定。可试“新建一栋5层建筑”。');
    throw new Error('该模板不能修改字段「'+k+'」。');
  }
  const [label,u,min,max,q]=FIELD[k];
  if(k==='facade'){
    if(typeof x!=='string'||!Object.hasOwn(FINISHES,x))throw new Error('面色可选浅砂岩、陶土红、暖白、深灰、灰蓝或灰绿。');
    return x;
  }
  if(typeof x!=='number'||!Number.isFinite(x)||x<min||x>max||
     Math.abs(x/q-Math.round(x/q))>1e-8)
    throw new Error(label+'须为 '+min+' 至 '+max+' '+u+'，'+(q===1?'限整数。':'精确到毫米。'));
  return Number(x.toFixed(3));
}
export function display(k,x) {
  if(x===undefined)return '—';
  return k==='facade'?FINISHES[x][0]:String(x)+' '+FIELD[k][1];
}
export function checkScene(scene) {
  fields(scene,['version','template','params'],'模型');
  if(scene.version!==1)throw new Error('仅支持版本 1 的项目。');
  const t=scene.template;
  templateOK(t);
  const keys=Object.keys(DEFAULTS[t]);
  fields(scene.params,keys,'模型参数');
  const p={};
  for(const k of keys)p[k]=validValue(t,k,scene.params[k]);
  if(t==='grid'){
    if((p.voidX===0)!==(p.voidY===0))throw new Error('两个方向须同时为零才可关闭中庭。');
    if(p.baysX-p.voidX<2 || p.baysY-p.voidY<2)
      throw new Error('中庭四周需各留至少一跨。请缩小中庭或增加柱跨。');
  }
  return Object.freeze({version:1,template:t,params:Object.freeze(p)});
}
export function initial(template='plaza'){
  templateOK(template);
  return checkScene({version:1,template,params:DEFAULTS[template]});
}
// All lengths are metres. An action is resolved against a known scene, then applied atomically.
export function plan(before,action) {
  before=checkScene(before);
  fields(action,['version','action','template','set'],'指令');
  if(action.version!==1 || !['create','edit'].includes(action.action))throw new Error('指令版本或动作无效。');
  templateOK(action.template);
  const t=action.template,newScene=action.action==='create';
  if(!newScene&&t!==before.template)throw new Error('修改对象和当前模板不一致。');
  record(action.set,'set');
  const keys=Object.keys(action.set);
  if(!keys.length && !newScene)throw new Error('请提供要修改的参数。');
  for(const [a,b] of [['baysX','baysY'],['voidX','voidY']]){
    if(keys.includes(a)!==keys.includes(b))throw new Error('请同时提供 X 和 Y 两个方向的跨数。');
  }
  const p={...(newScene?DEFAULTS[t]:before.params)};
  for(const k of keys)p[k]=validValue(t,k,action.set[k]);
  const after=checkScene({version:1,template:t,params:p});
  const diff=Object.keys(p).filter(k=>before.template!==t || p[k]!==before.params[k])
    .map(k=>({key:k,label:FIELD[k][0],from:before.template===t?before.params[k]:undefined,to:p[k]}));
  return {before,after,action,diff,defaults:newScene?Object.keys(p).filter(k=>!keys.includes(k)):[]};
}
export function summary(scene) {
  scene=checkScene(scene);
  const p=scene.params;
  if(scene.template==='plaza')return {title:TITLES.plaza,roof:20,bays:'9 × 7',floors:4,below:2,spacing:8.4};
  return {title:TITLES.grid,roof:+(p.ground+(p.floors-1)*p.typical).toFixed(3),bays:p.baysX+' × '+p.baysY,
    floors:p.floors,below:0,spacing:p.spacing,width:+(p.baysX*p.spacing).toFixed(3),depth:+(p.baysY*p.spacing).toFixed(3)};
}
