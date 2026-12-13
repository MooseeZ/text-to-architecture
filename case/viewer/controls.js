 function capSection(){
  const dest=[],z=-state.slice-.000083;
  // Intersect the plane with each closed component separately. Stitch the
  // resulting segments so that slab openings stay open when the plane moves.
  for(const p of pieces){
   const obj=p.b.mesh;if(!obj.visible||obj.material.transparent)continue;
   const box=obj.geometry.boundingBox;
   if(box.min.z>=z||box.max.z<=z)continue;
   const pts=[],edge=[],links=new Map(),ps=p.ps,idx=p.ind;
   const cache=new Map();
   function id(x,y){
    const k=Math.round(x*1000000)+','+Math.round(y*1000000);
    if(!cache.has(k)){cache.set(k,pts.length);pts.push(new T.Vector2(x,y))}
    return cache.get(k);
   }
   for(let k=0;k<idx.length;k+=3){
    let v=-1,j=-1;
    for(let r=0;r<3;r++){
     const a=idx[k+r]*3,b=idx[k+(r+1)%3]*3;
     const l=ps[a+2],m=ps[b+2];
     if((l<z)===(m<z))continue;
     const s=(z-l)/(m-l);
     const n=id(ps[a]+s*(ps[b]-ps[a]),ps[a+1]+s*(ps[b+1]-ps[a+1]));
     if(v<0)v=n;else j=n;
    }
    if(v<0||j<0||j===v)continue;
    for(const n of [v,j]){
     if(!links.has(n))links.set(n,[]);
     links.get(n).push(edge.length);
    }
    edge.push([v,j]);
   }
   const done=new Set();
   for(let i=0;i<edge.length;i++){
    if(done.has(i))continue;
    const start=edge[i][0];
    let v=start,k=i;
    const loop=[];
    do{
     loop.push(pts[v]);done.add(k);
     v=edge[k][0]===v?edge[k][1]:edge[k][0];
     k=links.get(v).find(q=>!done.has(q));
    }while(v!==start&&k!==undefined);
    if(v!==start||loop.length<3)continue;
    for(const f of T.ShapeUtils.triangulateShape(loop,[])){
     for(const j of f)dest.push(loop[j].x,loop[j].y,z);
    }
   }
  }
  caps.geometry.dispose();
  caps.geometry=new T.BufferGeometry();
  caps.geometry.setAttribute('position',new T.Float32BufferAttribute(dest,3));
 }
 function clearSelection(){
  $('picked').hidden=true;
  if(!marked)return;
  scene.remove(marked);marked.material.dispose();marked.geometry.dispose();marked=null;
 }
 function select(p){
  clearSelection();
  if(!p){paint();return}
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(p.ps.slice(),3));
  g.setIndex(new T.BufferAttribute(p.ind.slice(),1));
  marked=new T.Mesh(g,new T.MeshBasicMaterial({color:0xf07a32,transparent:true,opacity:.72,side:T.DoubleSide,
   depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1.6,polygonOffsetUnits:-2}));
  marked.position.copy(p.b.mesh.position);marked.renderOrder=6;scene.add(marked);
  $('pickedname').textContent=short[p.f]+' · '+categories[p.cat];
  $('code').textContent=p.name;
  $('picked').hidden=false;paint();
 }
 function point(clientX,clientY){
  const r=canvas.getBoundingClientRect();
  return new T.Vector2((clientX-r.left)/w*2-1,-(clientY-r.top)/h*2+1);
 }
 function pick(e){
  const ray=new T.Raycaster();
  cameraSetup();scene.updateMatrixWorld(true);
  ray.setFromCamera(point(e.clientX,e.clientY),camera);
  const hits=ray.intersectObjects(gr.children.filter(o=>o.visible),false);
  const hit=hits.find(k=>state.mode!=='cut'||plane.distanceToPoint(k.point)>=0);
  if(!hit)return select(null);
  const b=hit.object.userData.bucket;
  select(b.items.find(x=>x.first<=3*hit.faceIndex&&x.last>3*hit.faceIndex));
 }
 function pan(dx,dy){
  const d=look.width/w;
  focus.addScaledVector(right,-dx*d).addScaledVector(up,dy*d);
  paint();
 }
 function zoom(factor,x=null,y=null){
  const start=look.width;
  look.width=range(look.width*factor,3,820);
  if(x!==null&&y!==null){
   const q=point(x,y);
   const a=(start-look.width)/start;
   focus.addScaledVector(right,(camera.left+camera.right+q.x*(camera.right-camera.left))*.5*a);
   focus.addScaledVector(up,(camera.top+camera.bottom+q.y*(camera.top-camera.bottom))*.5*a);
  }
  paint();
 }
 const pointers=new Map();
 listen(canvas,'contextmenu',e=>e.preventDefault());
 listen(canvas,'pointerdown',e=>{
  if(e.button>2)return;
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,total:0,pan:e.button!==0||e.shiftKey});
  if(pointers.size>1)for(const p of pointers.values())p.total=100;
 });
 listen(canvas,'pointermove',e=>{
  const p=pointers.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  p.total+=Math.abs(dx)+Math.abs(dy);
  if(pointers.size===1){
   if(p.pan||state.plan||e.shiftKey)pan(dx,dy);
   else{
    look.yaw-=dx*.0075;
    look.pitch=range(look.pitch+dy*.0075,-1.54,Math.PI/2);
    paint();
   }
  }else if(pointers.size===2){
   const q=Array.from(pointers.values()).find(a=>a!==p);
   const d0=Math.hypot(p.x-q.x,p.y-q.y),d1=Math.hypot(e.clientX-q.x,e.clientY-q.y);
   if(d1>6&&d0>6)zoom(d0/d1,(e.clientX+q.x)*.5,(e.clientY+q.y)*.5);
   pan(dx*.5,dy*.5);
  }
  p.x=e.clientX;p.y=e.clientY;
 });
 listen(canvas,'pointerup',e=>{
  const p=pointers.get(e.pointerId);
  if(p&&p.total<5&&!p.pan&&pointers.size===1)pick(e);
  pointers.delete(e.pointerId);
 });
 listen(canvas,'pointercancel',e=>pointers.delete(e.pointerId));
 listen(canvas,'lostpointercapture',e=>pointers.delete(e.pointerId));
 listen(canvas,'wheel',e=>{
  e.preventDefault();
  zoom(Math.exp(range(e.deltaY*(e.deltaMode===1?.039:.00125),-.58,.58)),e.clientX,e.clientY);
 },{passive:false});
 listen(canvas,'dblclick',()=>setView(state.mode,state.level));
 for(const btn of modes)once(btn,()=>setView(btn.dataset.mode));
 for(const btn of levels)once(btn,()=>setView(+btn.dataset.level<0?'hero':'level',Number(btn.dataset.level),state.plan));
 click('plan',()=>{
  state.plan=!state.plan;update();
  if(state.plan&&look.pitch!==Math.PI/2)orientation(true);
 });
 for(const id of ['site','skin','roof'])click(id,()=>{
  state[id]=!state[id];update();
  if(['hero','full'].includes(state.mode)&&id==='site')fit(look.pitch===Math.PI/2);
 });
 click('top',()=>orientation(true));
 click('iso',()=>{if(state.plan){state.plan=false;update()}orientation(false,true)});
 click('reset',()=>setView(state.mode,state.level));
 click('plus',()=>zoom(.78));click('minus',()=>zoom(1/.78));
 click('deselect',()=>select(null));
 click('review',()=>{
  orientation(true);
  focus.copy(vec(69.3,27.3,-9));
  look.width=extent(18,16);paint();
 });
 listen($('param'),'input',e=>{
  const v=Number(e.target.value);
  if(state.mode==='cut')state.slice=v;else state.spread=v;
  update();
  if(state.mode==='exp')fit();
 });
 click('save',()=>{
  const s=renderer.getPixelRatio();
  renderer.setPixelRatio(Math.min(3072/w,3072/h,4));
  draw();
  const a=document.createElement('a');
  a.download='通勤广场-'+$('viewname').textContent.trim()+'.png';
  a.href=canvas.toDataURL('image/png');a.click();
  renderer.setPixelRatio(s);paint();
 });
 listen(window,'keydown',e=>{
  if($('info').open||e.target.tagName==='INPUT'||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Escape')select(null);
  if(e.key==='Home')setView(state.mode,state.level);
  if(e.key==='+'||e.key==='=')zoom(.8);if(e.key==='-')zoom(1.25);
 });
 listen(window,'resize',()=>resize());
 listen(canvas,'webglcontextlost',e=>{e.preventDefault();fallback()});
 resize(false);setView('hero');draw();$('loading').hidden=true;
}
if(!$('screen').getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})){
 fallback();
}else{
 try{interactive()}catch(err){console.error(err);fallback()}
}
