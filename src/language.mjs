import { DEFAULTS, FIELD, checkScene, plan } from '#parameters';

const digits='零一二三四五六七八九';
const units={米:1,m:1,毫米:.001,mm:.001,厘米:.01,cm:.01};
function hanNumber(s) {
  const [a,f]=s.replaceAll('两','二').replaceAll('〇','零').split('点');
  const ds=v=>[...v].map(c=>digits.indexOf(c)).join('');
  if(f && /[十百千]/.test(f))throw new Error('小数部分请写成数字。');
  let n=0;
  if(/[十百千]/.test(a)){
    let last=10000,pending=null;
    for(const c of a){
      const scale=({十:10,百:100,千:1000})[c];
      if(scale){
        if(scale>=last||(pending===null&&!(scale===10&&last===10000)))throw new Error('请用阿拉伯数字写清尺寸。');
        n+=(pending??1)*scale;pending=null;last=scale;
      } else {
        if(pending)throw new Error('请用阿拉伯数字写清尺寸。');
        pending=digits.indexOf(c);
      }
    }
    if(last>10&&pending && !a.includes('零'))throw new Error('请写完整的整数和单位。');
    n+=pending||0;
  }else n=ds(a);
  return String(n)+(f?'.'+ds(f):'');
}
const palette=new Map(Object.entries({
  浅砂岩:'sand',砂岩:'sand',原色:'sand',米白:'sand',陶土:'clay',陶土红:'clay',砖红:'clay',红砖:'clay',
  暖白:'white',白:'white',深灰:'slate',炭灰:'slate',灰蓝:'blue',蓝灰:'blue',灰绿:'sage',绿色:'sage'
}));
function normalize(text) {
  if(typeof text!=='string'||!text.trim()||text.length>300)throw new Error('请输入一条不超过 300 字的指令。');
  return text.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,'').replace(/[x*乘]/g,'×')
    .replace(/统一层高/g,'各层层高')
    .replace(/[零〇一二三四五六七八九十百千两]+(?:点[零〇一二三四五六七八九两]+)?/g,hanNumber)
    .replace(/^(?:请帮我|帮我|请|麻烦你)/,'').replace(/(?:然后|并且|再把|并把|同时|以及|并将)/g,',')
    .replace(/[。.!！]$/,'');
}
function lengthOf(raw){
  const m=raw.match(/^(\d+(?:\.\d+)?)(毫米|厘米|米|mm|cm|m)$/);
  if(!m)throw new Error('长度需要明确单位，例如 4.2 米、420 厘米或 4200 毫米。');
  const n=Number(m[1])*units[m[2]];
  if(!Number.isFinite(n)||n>1000||Math.abs(n*1000-Math.round(n*1000))>1e-8)
    throw new Error('请用不超过毫米精度的有效长度。');
  return +n.toFixed(3);
}
const absolute=/^(?:修改为|调整为|调整到|设定为|设置为|改成|改为|设为|增加到|提高到|加到|扩大到|降低到|减到|变为|调至|调到|调为|改到|变成|做到|为|是|做成|换成|换为|做|改|调成)/;
function change(raw){
  raw=raw.replace(/^再/,'');
  if(absolute.test(raw))return {mode:'set',num:raw.replace(absolute,'')};
  const delta=raw.match(/^(增加|加长|延长|伸长|加高|增高|提高|抬高|增大|加|减少|减小|减低|降低|缩短|减|缩小)(.+)$/);
  if(!delta)return {mode:'set',num:raw};
  return {mode:/^(减|降|缩)/.test(delta[1])?'minus':'plus',num:delta[2]};
}
const lengths = [
  [/^(?:首层|1层|底层)(?:层高|高度|高|(?=\d))/,'ground'],
  [/^(?:标准层|其余层|其他层|其它层)(?:层高|高度|高|(?=\d))/,'typical'],
  [/^(?:柱距|轴距|柱间距|柱网间距|每跨)/,'spacing'],
  [/^(?:主楼)?(?:屋顶|屋面)?女儿墙(?:总高度|总高|高度|高)?/,'parapet'],
  [/^(?:南侧入口|南入口|南门|南侧|南向|南大门)雨[棚篷](?:向外)?(?:出挑长度|出挑|深度|进深|挑出)?/,'canopy']
];
const counts=[
  [/^(?:建筑|地上)?(?:总层数|楼层数|层数)/,'floors',/^(\d+)(?:层)?$/],
  [/^(?:屋顶|屋面|中庭)?(?:采光顶|天窗)(?:每向|分格数|分格)?/,'skylightBays',/^(\d+)(?:格|等分)$/],
  [/^(?:2层|2f)?(?:集市平台|集市|平台)?(?:桌椅|座椅|长桌)(?:数量)?/,'tables',/^(\d+)(?:组|套)$/]
];
export function interpret(text,current) {
  current=checkScene(current);
  let t=current.template, action='edit', line=normalize(text);
  const isNew=line.match(/^(?:新建|创建|生成|建造|建|做(?!成)|设计|来(?=1?[个栋座]))(?:1?(?:个|栋|座))?/);
  if(isNew) {
    line=line.slice(isNew[0].length);
    action='create';t=line.startsWith('通勤广场')?'plaza':'grid';
    if(!line)throw new Error('请指定模板或层数，例如“新建一栋5层建筑”。');
    line=line.replace(/^(?:通勤广场|规则柱网建筑|规则建筑|柱网建筑|楼房|建筑)/,'').replace(/^的/,'');
  } else if(/^(?:恢复|载入|打开|重置为|切换到)通勤广场(?:原方案|原版)?$/.test(line)){
    return {version:1,action:'create',template:'plaza',set:{}};
  } else if(line.startsWith('通勤广场')){
    if(t!=='plaza')throw new Error('请先切换到通勤广场。');
    line=line.slice(4).replace(/^的/,'');
  }
  const params=action==='edit'?current.params:DEFAULTS[t],set={};
  function add(k,val,mode='set'){
    if(Object.hasOwn(set,k))throw new Error('同一句里重复指定了'+FIELD[k][0]+'，请保留一个值。');
    if(!Object.hasOwn(params,k))throw new Error(t==='plaza'?'通勤广场以原图为准，未开放'+FIELD[k][0]+'。要改柱网或层数请用“新建一栋5层建筑”。':'规则建筑尚不支持'+FIELD[k][0]+'。');
    if(mode!=='set' && action==='create')throw new Error('新建时请提供绝对值。');
    if(mode!=='set' && val===0)throw new Error('请指定非零增减量。');
    set[k]=mode==='set'?val:+(params[k]+(mode==='plus'?val:-val)).toFixed(3);
  }
  const clauses=line.split(/[,、;。]+/).filter(Boolean);
  if(clauses.length>12)throw new Error('一次最多指定 12 项。');
  for(const phrase of clauses){
    let s=phrase.replace(/^(?:再)?(?:把|将)/,'').replace(/的(?=高度|层高|出挑|颜色|分格|数量|柱距|总高|石材|外墙|雨棚|雨篷|桌椅)/g,'');
    let m=s.match(/^(?:这栋楼|这座楼|这栋建筑|建筑|楼房)?(?:改成|增加到|改为|调整为|设为|加到|减到|共|做成|地上)?(\d+)层(?:的)?(?:规则柱网建筑|建筑|楼房|楼|办公楼|商业楼|商业建筑|商业综合体|城市综合体|综合体|商场)?$/);
    if(m){add('floors',+m[1]);continue}
    m=s.match(/^(?:再)?(增加|加建|加|减少|减去|减|去掉)(\d+)层$/);
    if(m){add('floors',+m[2],/^(减|去)/.test(m[1])?'minus':'plus');continue}
    if(/^(?:关闭|取消|去掉|不设|移除)中庭$/.test(s)){
      add('voidX',0);add('voidY',0);continue;
    }
    s=s.replace(/^(?:(?:留出|留|设置|设|带)(?:1个)?)?(\d+)跨?×(\d+)跨?(?:的)?中庭$/,'中庭$1×$2跨');
    m=s.match(/^(柱网|轴网|中庭|中庭开口)(?:尺寸|大小)?(?:改为|改成|调成|调整为|扩大到|缩小到|设为|为|做成)?(\d+)跨?×(\d+)跨?$/);
    if(m){
      const k=m[1].startsWith('中庭')?'void':'bays';
      add(k+'X',+m[2]);add(k+'Y',+m[3]);continue;
    }
    if(/^(?:主楼)?(?:外墙|外立面|立面|石材|墙面|外墙石材)/.test(s)){
      const value=s.replace(/^(?:主楼)?(?:外墙石材|外墙|外立面|立面|石材|墙面)(?:颜色|面色|色彩)?/,'').replace(absolute,'');
      add('facade',palette.get(value)||palette.get(value.replace(/色$/,'')));continue;
    }
    if(/^(?:雨棚|雨篷)/.test(s)&&t==='grid')s='南入口'+s;
    if(/^(?:雨棚|雨篷)/.test(s))throw new Error('通勤广场有多处雨棚。当前只开放南入口雨棚出挑，请写明“南入口”。');
    if(/^(?:各层|所有层|每层)(?:层高|高度|高)/.test(s)){
      const {mode,num}=change(s.replace(/^(?:各层|所有层|每层)(?:层高|高度|高)/,''));
      add('ground',lengthOf(num),mode);add('typical',lengthOf(num),mode);continue;
    }
    if(s.startsWith('层高'))throw new Error('请写明首层层高、标准层高或统一层高。');
    const measure=lengths.find(([re])=>re.test(s));
    if(measure){
      const [re,k]=measure,{mode,num}=change(s.replace(re,''));
      add(k,lengthOf(num),mode);continue;
    }
    const count=counts.find(([re])=>re.test(s));
    if(count){
      const [re,k,pattern]=count,{mode,num}=change(s.replace(re,''));
      const found=pattern.exec(num);
      if(!found)throw new Error('请用整数指定'+FIELD[k][0]+'，单位为“'+FIELD[k][1]+'”。');
      add(k,+found[1],mode);continue;
    }
    throw new Error('没有识别「'+phrase.slice(0,42)+'」。请按示例写清对象和数值，多项用逗号分隔。');
  }
  const op={version:1,template:t,action,set};
  plan(current,op); // Reject the entire command if any clause is invalid.
  return op;
}
