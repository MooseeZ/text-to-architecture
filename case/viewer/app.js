'use strict';
const $=id=>document.getElementById(id);
const listen=(el,ev,fn,options)=>el.addEventListener(ev,fn,options);
const click=(id,fn)=>listen($(id),'click',fn);
const modes=Array.from(document.querySelectorAll('button[data-mode]'));
const levels=Array.from(document.querySelectorAll('button[data-level]'));
const short=['B2','B1','1F','2F','3F','4F','RF','场地','地铁'];
const floorCodes=['B2','B1','F1','F2','F3','F4','RF','Site','Metro'];
const names=['地库与 15 号线接口','地下大厅','城市门厅','集市平台','换乘连桥','顶层','屋面与采光顶'];
const grades=['−10.00','−5.00','±0.00','+6.00','+11.40','+16.80','+20.00'];
const info={
 hero:['东南鸟瞰','首层 ±0.00 m　·　柱网 8.40 m'],
 full:['场地总览','西侧 13 号线与换乘连桥　·　东侧城市广场'],
 west:['西侧换乘','从首层经二层平台，到达三层 +11.40 m 连桥'],
 cut:['中庭剖切','拖动滑块，从南往北查看楼板、扶梯和中庭'],
 exp:['楼层分解','地上四层　·　地下两层　·　屋盖']
};
const active=(el,b)=>el.setAttribute('aria-pressed',String(b));
const once=(el,handler)=>el.onclick=handler;
function caption(mode,level=-1){
 const label=level<0?info[mode]:[short[level]+'　'+names[level],'相对标高 '+grades[level]+' m'+(level===0?'　·　73 个白框，1 个橙框待核':'')];
 $('viewname').textContent=label[0];$('message').textContent=label[1];
 for(const b of modes)active(b,b.dataset.mode===mode&&level<0);
 for(const b of levels)active(b,+b.dataset.level===level);
}
click('help',()=>$('info').showModal());
document.querySelector('.close').onclick=()=>$('info').close();
listen($('info'),'click',e=>{if(e.target===$('info')){
 const r=e.target.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()
}});
function fallback(){
 $('page').classList.add('nogl');
 $('screen').hidden=$('sliderbox').hidden=$('picked').hidden=$('notice').hidden=true;
 $('fallback').hidden=$('noGL').hidden=false;
 const open=mode=>{
  $('fallback').src='data:image/png;base64,'+photos[mode];
  caption(mode);$('message').textContent='静态模型视图';
 };
 for(const b of modes)once(b,()=>open(b.dataset.mode));
 open('hero');$('loading').hidden=true;
}
function library(glb){
 const raw=atob(glb.trim()),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 const buf=bytes.buffer,dv=new DataView(buf);
 const jsonSize=dv.getUint32(12,true);
 const file=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+jsonSize)));
 if(dv.getUint32(0,true)!==0x46546C67||dv.getUint32(8,true)!==bytes.length)throw Error('GLB');
 const offset=28+jsonSize;
 function read(id){
  const acc=file.accessors[id],view=file.bufferViews[acc.bufferView];
  const Type={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[acc.componentType];
  return new Type(buf,offset+(view.byteOffset||0)+(acc.byteOffset||0),acc.count*(acc.type==='VEC3'?3:1));
 }
 return {file,read};
}
function interactive(){
 const T=THREE;
 const canvas=$('screen'),stage=$('stage');
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 renderer.setClearColor(0xf1f2ee,1);
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;
 const scene=new T.Scene();
 const camera=new T.OrthographicCamera(-90,90,60,-60,1,1200);
 const hemi=new T.HemisphereLight(0xf8fcff,0xe1d7c7,1.92);
 const key=new T.DirectionalLight(0xfff5df,2.0);
 const fill=new T.DirectionalLight(0xe2f2fe,.48);
 fill.position.set(-.2,.5,-.88);
 key.castShadow=true;
 key.shadow.mapSize.set(2048,2048);
 key.shadow.normalBias=.045;
 key.shadow.bias=-.00022;
 const shadowCam=key.shadow.camera;
 shadowCam.near=8;shadowCam.far=500;
 scene.add(hemi,key,key.target,fill);
 const gr=new T.Group();scene.add(gr);
 const vec=(x,y,z)=>new T.Vector3(x,z,-y);
 const {file,read}=library($('data').textContent);
 $('data').textContent='';
 const pieces=[];
 const buckets=new Map();
 const skinSet=new Set(['Front','Glazing','Winter','Frame','Cornice','Door','Canopy']);
 const spanSet=new Set(['Support','Bridge','Beam']);
 // Each component remains addressable by the same name as in the 3DM and Sculta files.
 for(const fi of file.scenes[file.scene||0].nodes){
  const floor=file.nodes[fi],f=floorCodes.indexOf(floor.name);
  for(const ci of floor.children){
   const category=file.nodes[ci],cat=category.name;
   for(const i of category.children){
    const n=file.nodes[i],pr=file.meshes[n.mesh].primitives[0];
    const key=f+'/'+cat+'/'+pr.material;
    if(!buckets.has(key))buckets.set(key,{f,cat,mid:pr.material,items:[],vertices:0,indices:0});
    const b=buckets.get(key);
    let ps=read(pr.attributes.POSITION),ns=read(pr.attributes.NORMAL),ind=read(pr.indices);
    if(n.scale||n.translation||n.rotation){
     const mat=new T.Matrix4().compose(new T.Vector3().fromArray(n.translation||[0,0,0]),new T.Quaternion().fromArray(n.rotation||[0,0,0,1]),new T.Vector3().fromArray(n.scale||[1,1,1]));
     ps=new T.BufferAttribute(ps.slice(),3).applyMatrix4(mat).array;
     ns=new T.BufferAttribute(ns.slice(),3).applyNormalMatrix(new T.Matrix3().getNormalMatrix(mat)).array;
    }
    const piece={f,cat,name:n.name,ps,ns,ind,b,first:b.indices,last:b.indices+ind.length};
    b.items.push(piece);b.vertices+=ps.length/3;b.indices+=ind.length;pieces.push(piece);
   }
  }
 }
 const groups=Array.from(buckets.values());
 const materials=file.materials.map(m=>{
  const params=m.pbrMetallicRoughness;
  const [r,g,b,a]=params.baseColorFactor;
  const glass=a<.999;
  const col=new T.Color().setRGB(r,g,b);
  if(glass)col.lerp(new T.Color(0x7fa6b4),.28);
  const material=new T.MeshStandardMaterial({color:col,roughness:glass?.41:.86,metalness:glass?.02:Math.min(.11,params.metallicFactor),
   transparent:glass,opacity:glass?Math.min(.77,a*1.12):1,depthWrite:!glass,side:glass?T.FrontSide:T.DoubleSide});
  material.name=m.name;
  return material;
 });
 for(const b of groups){
  const pos=new Float32Array(3*b.vertices),nor=new Float32Array(3*b.vertices),index=new Uint32Array(b.indices);
  let k=0,j=0;
  for(const p of b.items){
   pos.set(p.ps,3*k);nor.set(p.ns,3*k);
   for(const v of p.ind)index[j++]=v+k;
   k+=p.ps.length/3;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.BufferAttribute(nor,3));
  geo.setIndex(new T.BufferAttribute(index,1));
  geo.computeBoundingBox();geo.computeBoundingSphere();
  const m=materials[b.mid],obj=new T.Mesh(geo,m);
  b.mesh=obj;obj.name=short[b.f]+' / '+categories[b.cat];
  obj.userData.bucket=b;
  obj.castShadow=!m.transparent&&b.cat!=='Plaza'&&b.cat!=='Parking';
  obj.receiveShadow=!m.transparent;
  if(m.transparent)obj.renderOrder=b.cat==='Winter'?4:b.cat==='Glazing'?3:2;
  gr.add(obj);
  if(['Slab','Column','Wall','FireStair','Roof','Front','Landing','Seat','Sidewall','Garage','Passage','Parapet','West','Canopy','Bridge','Glazing','Skylight','Market'].includes(b.cat)&&!m.transparent){
   const g=new T.EdgesGeometry(geo,28);
   const edge=new T.LineSegments(g,new T.LineBasicMaterial({color:0x2f4243,transparent:true,opacity:.17,depthWrite:false}));
   edge.renderOrder=1;obj.add(edge);b.edge=edge;
  }
 }
 const caps=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:0x814a33,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 caps.frustumCulled=false;
 caps.visible=false;scene.add(caps);
 const plane=new T.Plane(new T.Vector3(0,0,-1),-32);
 const state={mode:'hero',level:-1,site:true,skin:true,roof:true,slice:32.2,spread:11,plan:false};
 const drawings=overlay.map((coords,f)=>{
  const verts=new Float32Array(coords.length/2*3);
  for(let i=0;i<coords.length;i+=2){
   const j=i*1.5;
   verts[j]=coords[i]*.001;verts[j+1]=[-10,-5,0,6,11.4,16.8][f]+.025;verts[j+2]=-coords[i+1]*.001;
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(verts,3));
  const material=new T.LineBasicMaterial({transparent:true,depthWrite:false,depthTest:false,color:f===0?0x53dafd:0x00638e,opacity:.90});
  const lines=new T.LineSegments(geo,material);
  lines.visible=false;lines.renderOrder=55;scene.add(lines);
  return lines;
 });
 const focus=new T.Vector3();
 const right=new T.Vector3(),up=new T.Vector3(),eye=new T.Vector3();
 const look={yaw:0,pitch:.7,width:150};
 let w=1,h=1,needs=0,marked=null;
 const radians=Math.PI/180;
 const range=(a,lo,hi)=>Math.min(hi,Math.max(lo,a));
 function vectors(){
  const t=look.yaw,p=look.pitch;
  eye.set(Math.sin(t)*Math.cos(p),Math.sin(p),Math.cos(t)*Math.cos(p));
  right.set(Math.cos(t),0,-Math.sin(t));up.crossVectors(eye,right);
 }
 function cameraSetup(){
  vectors();
  const d=look.width/w;
  const mobile=w<=720;
  const v0=mobile?60:8;
  const pad=mobile?115:h<570?44:64;
  const x=mobile?0:w<=850?4:25;
  const y=(v0+(state.level===0||['exp','cut'].includes(state.mode)?(mobile?40:46):0)-pad)*.5;
  camera.left=(-w/2-x)*d;camera.right=(w/2-x)*d;
  camera.top=(h/2+y)*d;camera.bottom=(-h/2+y)*d;
  camera.position.copy(focus).addScaledVector(eye,420);
  camera.up.copy(up);camera.lookAt(focus);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  const scal=[.1,.2,.5,1,2,5,10,20,50,100,200].filter(x=>x<=105*d).pop()||.1;
  $('scale').style.width=Math.round(scal/d)+'px';$('scalen').textContent=scal+' m';
  // North in the design study is slightly offset from local Y.
  const north=vec(Math.sin(.04513197),Math.cos(.04513197),0);
  const a=Math.atan2(north.dot(right),north.dot(up));
  $('needle').setAttribute('transform','rotate('+(a/radians)+')');
  $('north').setAttribute('x',(Math.sin(a)*21).toFixed(2));$('north').setAttribute('y',(-Math.cos(a)*21+3).toFixed(2));
 }
 function draw(){
  needs=0;cameraSetup();renderer.render(scene,camera);
 }
 function paint(){
  if(!needs)needs=requestAnimationFrame(draw);
 }
 function extent(xspan,yspan){
  const mobile=w<=720;
  const u=mobile?.93:1-(w<=850?144:228)/w;
  const v=(h-(mobile?184:h<570?65:91)-(state.level===0||['exp','cut'].includes(state.mode)?44:0))/h;
  return Math.max(xspan/Math.max(.45,u),yspan*w/h/Math.max(.33,v));
 }
 function includeInFit(b,top){
  if(!b.mesh.visible)return false;
  if(state.mode==='full')return true;
  if(state.level===4&&b.cat==='Bridge')return false;
  if(state.level>=0)return !spanSet.has(b.cat);
  if(b.f>6||spanSet.has(b.cat))return false;
  if(state.mode==='cut'&&b.cat==='Garage'&&b.f===1)return false;
  if(state.mode==='hero'&&state.site&&b.f<2)return false;
  return true;
 }
 function fit(top=false){
  vectors();
  let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity;
  const p=new T.Vector3();
  for(const g of groups){
   if(!includeInFit(g,top))continue;
   const ps=g.mesh.geometry.attributes.position.array;
   for(let k=0;k<ps.length;k+=3){
    p.set(ps[k],ps[k+1]+g.mesh.position.y,ps[k+2]);
    if(state.mode==='cut')p.z=Math.min(-state.slice,p.z);
    const x=right.dot(p),y=up.dot(p);a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);
   }
  }
  focus.copy(vec(state.mode==='full'?7:38,31,state.level>=0?[-7,-2,3,9,14,18,20][state.level]:6));
  focus.addScaledVector(right,(a+b)/2-focus.dot(right));focus.addScaledVector(up,(c+d)/2-focus.dot(up));
  look.width=extent((b-a)*1.075,(d-c)*1.09);
  if(state.mode==='west'&&!top){
   focus.copy(vec(10.2,39.4,6.9));look.width=extent(78,47);
  }
  if(state.mode==='exp')look.width*=1.018;
  if(!Number.isFinite(look.width)){focus.copy(vec(38,30,6));look.width=extent(119,74)}
 }
 function orientation(top=false,iso=false){
  let dir=state.level>=0?[.12,-.32,1.2]:{hero:[.86,-1.23,.81],west:[-1.15,-.66,.69],full:[.23,-1.05,1.35],cut:[.29,-1.64,.59],exp:[.66,-1.4,.86]}[state.mode];
  if(iso)dir=[.85,-1.23,1.05];
  if(top)dir=[0,0,1];
  look.yaw=top?0:Math.atan2(dir[0],-dir[1]);look.pitch=Math.atan2(dir[2],Math.hypot(dir[0],dir[1]));
  fit(top);paint();
 }
 function shadow(){
  const full=state.mode==='full'||state.mode==='exp';
  const main=vec(full?9:37.,31,5);
  key.target.position.copy(main);
  key.position.copy(main).add(vec(64,-104,148));
  const r=full?158:86;
  Object.assign(shadowCam,{left:-r,right:r,top:r,bottom:-r});
  shadowCam.updateProjectionMatrix();
  renderer.shadowMap.needsUpdate=true;
 }
 function visible(b){
  const s=state,g=b.cat;
  if(b.f>=7)return s.site;
  if(s.level>=0&&s.level!==b.f){
   if(s.level!==b.f+1||s.level>=6)return false;
   if(g==='FireStair'||g==='Escalator')return true;
   if(s.level<=4&&['West','Landing','Seat'].includes(g))return true;
   if(s.level===2&&(g==='GlassStair'||g==='Entrance'))return true;
   if(s.level===1&&g==='Garage'&&['basalt','stripe'].includes(b.mesh.material.name))return true;
   return false;
  }
  if(s.level<0&&b.f===6&&!s.roof)return false;
  if(b.f<6&&skinSet.has(g)&&!s.skin)return false;
  if(b.f===6&&g==='Winter'&&s.level<0&&!s.skin)return false;
  if(s.level===4&&['Beam','Bridge'].includes(g))return true;
  if(spanSet.has(g)&&!s.site)return false;
  // Detach the schematic ceiling above the two south exits when isolating B2.
  if(s.level===0&&g==='Passage'&&['concrete','ceiling'].includes(b.mesh.material.name))return false;
  return true;
 }
 function update(){
  clearSelection();
  for(const b of groups){
   b.mesh.visible=visible(b);
   b.mesh.position.y=state.mode==='exp'?(b.f-3)*state.spread:0;
   if(b.edge)b.edge.material.opacity=state.level>=0?.29:state.mode==='exp'?.24:.19;
  }
  caption(state.mode,state.level);
  drawings.forEach((line,f)=>{line.visible=state.plan&&state.level===f});
  if(state.plan)$('message').textContent='蓝线为本层 +1.2 m 模型剖线　·　拖动平移';
  const cut=state.mode==='cut',exp=state.mode==='exp';
  $('sliderbox').hidden=!cut&&!exp;$('notice').hidden=state.level!==0;
  if(cut||exp){
   $('paramlabel').textContent=cut?'剖切位置':'层间增加';
   const val=cut?state.slice:state.spread;
   Object.assign($('param'),{min:cut?1:1,max:cut?56:20,step:cut?.2:.5,value:val});
   $('paramvalue').textContent=Number(val).toFixed(1)+' m';
  }
  $('site').disabled=state.level>=0||cut||exp;
  $('skin').disabled=state.level===6||state.level===1||state.level===0;
  $('roof').disabled=state.level>=0;
  $('plan').hidden=state.level<0||state.level===6;
  active($('plan'),state.plan);
  for(const k of ['site','skin','roof']){
   active($(k),state[k]&&!$(k).disabled);$(k).hidden=$(k).disabled;
  }
  $('layers').hidden=state.level===6;
  plane.constant=-state.slice;
  renderer.clippingPlanes=cut?[plane]:[];
  caps.visible=cut;
  if(cut)capSection();
  shadow();paint();
 }
 function setView(mode,level=-1,keepPlan=false){
  Object.assign(state,{mode,level,site:level<0&&!['cut','exp'].includes(mode),roof:level===6||level<0,skin:true,slice:32.2,spread:11,plan:keepPlan&&level>=0&&level<=5});
  if(mode==='west')state.roof=false;
  if(mode==='exp')state.skin=false;
  update();orientation(state.plan);
 }
 function resize(reset=true){
  const old=w;
  w=Math.max(1,stage.clientWidth);h=Math.max(1,stage.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2,2490/w));
  renderer.setSize(w,h,false);
  if(reset&&old>1)fit(look.pitch===Math.PI/2);
  paint();
 }
