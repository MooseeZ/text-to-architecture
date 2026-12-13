import { unpack } from '#sculta';
import { summary } from '#parameters';
import * as T from '#three';

// The viewer reads the same binary offered for download. Merge draws per
// floor/category/material but retain an index range for each Sculta group.
function batches(glb){
  const [doc,bin]=unpack(glb);
  function read(i){
    const a=doc.accessors[i],v=doc.bufferViews[a.bufferView];
    const Type={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
    return new Type(bin.buffer,bin.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1));
  }
  const buckets=new Map();
  for(const fi of doc.scenes[0].nodes){
    const floor=doc.nodes[fi];
    for(const ci of floor.children)for(const i of doc.nodes[ci].children){
      const cat=doc.nodes[ci].name,n=doc.nodes[i],pr=doc.meshes[n.mesh].primitives[0];
      const key=[floor.name,cat,pr.material].join('/');
      if(!buckets.has(key))buckets.set(key,{level:floor.name,cat,mid:pr.material,items:[],size:0});
      const b=buckets.get(key);
      const pos=read(pr.attributes.POSITION),nor=read(pr.attributes.NORMAL),ind=read(pr.indices);
      b.items.push({name:n.name,pos,nor,ind});b.size+=ind.length;
    }
  }
  const materials=doc.materials.map(m=>{
    const q=m.pbrMetallicRoughness,[r,g,b,a]=q.baseColorFactor;
    const glass=a<.999,color=new T.Color().setRGB(r,g,b);
    if(glass)color.lerp(new T.Color(0x7dabb7),.24);
    const material=new T.MeshStandardMaterial({color,roughness:glass?.44:.84,
      metalness:glass?.03:Math.min(.11,q.metallicFactor),transparent:glass,opacity:glass?Math.min(.78,a*1.17):1,
      depthWrite:!glass,side:glass?T.FrontSide:T.DoubleSide});
    material.name=m.name;
    return material;
  });
  const group=new T.Group();
  const line=new T.LineBasicMaterial({color:0x324645,transparent:true,opacity:.19,depthWrite:false});
  for(const b of buckets.values()){
    const count=b.items.reduce((sum,p)=>sum+p.pos.length,0);
    const pos=new Float32Array(count),nor=new Float32Array(count),ind=new Uint32Array(b.size);
    const names=[];
    let at=0,ptr=0;
    for(const p of b.items){
      pos.set(p.pos,at);nor.set(p.nor,at);
      for(const v of p.ind)ind[ptr++]=v+at/3;
      at+=p.pos.length;names.push({end:ptr,name:p.name});
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));
    g.setIndex(new T.BufferAttribute(ind,1));g.computeBoundingSphere();
    const m=materials[b.mid],mesh=new T.Mesh(g,m);
    mesh.userData={level:b.level,cat:b.cat,names};
    mesh.castShadow=!m.transparent&&!['Plaza','Parking','Ground'].includes(b.cat);
    mesh.receiveShadow=!m.transparent;
    if(m.transparent)mesh.renderOrder=b.cat==='Winter'?4:b.cat==='Glazing'?3:2;
    if(!m.transparent&&['Slab','Front','Column','Roof','Cornice','Landing','Sidewall','Canopy','Bridge','Parapet','Skylight','Market','Wall','West'].includes(b.cat)){
      const edge=new T.LineSegments(new T.EdgesGeometry(g,29),line);
      edge.renderOrder=1;mesh.add(edge);
    }
    group.add(mesh);
  }
  return group;
}

export function createViewer(canvas,onPick,onScale){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-80,80,60,-60,.2,1200);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.setClearColor(0xebece6,1);renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  const hemi=new T.HemisphereLight(0xf9fcff,0xe9decb,1.94);
  const key=new T.DirectionalLight(0xfff4dd,1.94),fill=new T.DirectionalLight(0xe6f2ff,.42);
  key.castShadow=true;key.shadow.mapSize.set(2048,2048);
  key.shadow.normalBias=.042;key.shadow.bias=-.00021;
  fill.position.set(-.1,.26,-.94);
  const base=new T.Mesh(new T.PlaneGeometry(1800,1800),new T.ShadowMaterial({color:0x25434a,opacity:.22}));
  base.rotation.x=-Math.PI/2;base.receiveShadow=true;
  scene.add(hemi,key,key.target,fill,base);
  let model=null,project=null,group=null,level='',skin=true,context=true,mode='iso',w=1,h=1,request=0;
  let yaw=.65,pitch=.54,scale=1,fitX=120,fitY=85,zoom=1;
  const focus=new T.Vector3(),eye=focus.clone(),right=focus.clone(),up=focus.clone();
  const limit=(x,a,b)=>Math.min(b,Math.max(a,x));
  function draw(){
    request=0;
    eye.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    right.set(Math.cos(yaw),0,-Math.sin(yaw));up.crossVectors(eye,right);
    scale=Math.max(fitX/Math.max(1,w*.94),fitY/Math.max(1,h-(h>520?146:95)))/zoom;
    const x=w*scale/2,y=h*scale/2,off=(h>520?6:1)*scale;
    Object.assign(camera,{left:-x,right:x,top:y+off,bottom:-y+off});
    camera.position.copy(focus).addScaledVector(eye,460);camera.up.copy(up);camera.lookAt(focus);
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    renderer.render(scene,camera);
    const size=[.1,.2,.5,1,2,5,10,20,50,100,200,500].filter(x=>x<=93*scale).pop()||.1;
    onScale(size,size/scale);
  }
  function paint(shadow=false){
    if(shadow)renderer.shadowMap.needsUpdate=true;
    if(!request)request=requestAnimationFrame(draw);
  }
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h,false);paint();
  }
  new ResizeObserver(resize).observe(canvas);resize();
  const facade=new Set(['Front','Glazing','Frame','Cornice','Canopy','Door','Winter']);
  function show(){
    if(!group)return;
    const plaza=project.template==='plaza';
    for(const mesh of group.children){
      const {level:floor,cat}=mesh.userData;
      const site=floor==='Site'||floor==='Metro';
      let visible=site?context:!plaza||!floor.startsWith('B');
      if(level)visible=floor===level;
      if(!skin&&facade.has(cat))visible=false;
      mesh.visible=visible;
    }
    base.visible=!level&&(!plaza||!context);
    base.position.y=plaza?-.52:-.285;
    onPick('');paint(true);
  }
  function preset(next='iso'){
    if(!project)return;
    mode=next;zoom=1;
    const p=project.params,info=summary(project),plaza=project.template==='plaza';
    const W=plaza?75.6:info.width,H=plaza?58.8:info.depth,D=info.roof+p.parapet;
    const set=(x,y,z,a,e,u,v)=>{
      focus.set(x,z,-y);yaw=a;pitch=e;fitX=u;fitY=v;
    };
    if(mode==='plan'){
      set(W/2,(H-(plaza?0:p.canopy))/2,D/2,0,Math.PI/2,W+7,H+(plaza?8:6+p.canopy));
    }else if(mode==='entry'){
      if(plaza)set(48.6,7.4,5.1,.33,.27,42,22);
      else set((Math.floor((p.baysX-1)/2)+.5)*p.spacing,0,p.ground*.64,.28,.31,
        Math.min(W+4,p.spacing*3.4),p.ground*2.25+p.canopy);
    }else if(mode==='south'){
      set(W/2,H/2,D/2,0,.001,W+9,D+8);
    }else if(plaza){
      set(37,30.5,7.8,.685,.534,110.5,72.5);
    }else{
      const u=.8*(W+3)+.6*(H+p.canopy+3);
      set(W/2,(H-p.canopy*.6)/2,D/2,.625,.52,u*1.06,(.52*(.58*W+.82*(H+p.canopy))+.88*D+4)*1.04);
    }
    paint();
  }
  function swap(result,reset=false){
    const fresh=batches(result.glb);
    if(group){
      const old=new Set();
      scene.remove(group);group.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)old.add(o.material)});
      for(const m of old)m.dispose();
    }
    const changed=project?.template!==result.scene.template;
    project=result.scene;model=result.model;group=fresh;scene.add(group);
    if(changed){level='';skin=true;context=true}
    if(!model.levels.includes(level))level='';
    const info=summary(project),plaza=project.template==='plaza';
    const target=key.target.position;
    if(plaza)target.set(36,6,-32);else target.set(info.width/2,info.roof/2,-info.depth/2);
    const span=plaza?82:Math.max(24,.7*Math.hypot(info.width,info.depth,info.roof)+6);
    key.position.copy(target).add(new T.Vector3(-92,146,99));
    Object.assign(key.shadow.camera,{left:-span,right:span,bottom:-span,top:span,near:1,far:460});
    key.shadow.camera.updateProjectionMatrix();
    show();if(changed||reset)preset(changed?'iso':mode);
  }
  const ray=new T.Raycaster();
  function select(e){
    if(!group)return;
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/w*2-1,1-(e.clientY-rect.top)/h*2),camera);
    const hit=ray.intersectObjects(group.children.filter(m=>m.visible),false)[0];
    if(!hit){onPick('');return}
    const {level,cat,names}=hit.object.userData;
    const name=names.find(it=>it.end>hit.faceIndex*3).name;
    const count=model.parts.filter(p=>p.sculta===name).length;
    onPick(level+'  /  '+model.categories[cat]+'  ·  '+name+(count>1?'  × '+count:''));
  }
  const pointers=new Map();
  let drift=0;
  const gap=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    drift=pointers.size>1?10:0;canvas.classList.add('dragging');
  };
  canvas.onpointermove=e=>{
    const a=pointers.get(e.pointerId);if(!a)return;
    const dx=e.clientX-a.x,dy=e.clientY-a.y;
    drift+=Math.abs(dx)+Math.abs(dy);
    const len=pointers.size===2?gap():0;
    a.x=e.clientX;a.y=e.clientY;
    if(len)zoom=limit(zoom*gap()/len,.18,24);
    else if(e.buttons!==1||e.shiftKey){
      focus.addScaledVector(right,-dx*scale).addScaledVector(up,dy*scale);
    }else{
      yaw-=dx*.007;pitch=limit(pitch+dy*.007,.012,Math.PI/2);
    }
    paint();
  };
  canvas.onpointercancel=canvas.onpointerup=e=>{
    pointers.delete(e.pointerId);
    if(!pointers.size)canvas.classList.remove('dragging');
    if(drift<4&&e.button===0&&e.type==='pointerup')select(e);
  };
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onwheel=e=>{e.preventDefault();zoom=limit(zoom*Math.exp(-e.deltaY*.0014),.18,24);paint()};
  canvas.ondblclick=()=>preset(mode);
  return {swap,preset,filter(nextLevel,nextSkin,nextContext){
    level=nextLevel;skin=nextSkin;context=nextContext;show();
  },zoom(k){zoom=limit(zoom*k,.18,24);paint()}};
}
