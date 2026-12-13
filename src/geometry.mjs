import { checkScene, DEFAULTS, FINISHES, summary } from '#parameters';

const fix=x=>+x.toFixed(7);
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
const padded=x=>String(x).padStart(3,'0');
const blank=[0,0,0];
function palette(seed,p){
  return {...seed.materials,finish:[FINISHES[p.facade][1],1,.7,.04]};
}
function piece(f,cat,mat,kind,args,name) {
  return {f,cat,mat,kind,args,rot:[],shift:blank,name,src:null,origin:'',sculta:name};
}

// The source is immutable. Every edit is rebuilt from it, never from an edited mesh.
function plaza(scene,seed) {
  const p=scene.params,d=DEFAULTS.plaza,parts=[];
  const south='F1_Canopy_',sky='RF_Skylight_',deck='F2_Deck_';
  for(const item of seed.parts){
    const {name,cat,mat,args}=item;
    const i=Number(name.slice(-3));
    if(cat==='Front' && mat==='limestone' && p.facade!==d.facade){
      parts.push({...item,mat:'finish'});
    } else if(cat==='Parapet'&&p.parapet!==d.parapet){
      const top=fix(20+p.parapet),join=fix(top-.095);
      parts.push({...item,args:[args[0],i===1?20:join,i===1?join:top,args[3]]});
    } else if(name.startsWith(south)&&i<=8&&p.canopy!==d.canopy){
      // Anchor the glass on the building face. Refit each raking support between endpoints.
      const depth=p.canopy, run=depth-.05,tip=8.11-depth;
      if(i<=6){
        parts.push({...item,args:[[Math.hypot(run,.23),.108,.148],blank],
          rot:[[0,Math.atan2(.23,run)*180/Math.PI,0],[0,0,-90]],
          shift:[item.shift[0],fix((8.09+tip+.03)/2),3.285]});
      }else if(i===7){
        parts.push({...item,args:[[14.26,depth,.08],[49.73,fix(8.11-depth/2),3.4]]});
      }else{
        parts.push({...item,args:[args[0].map(([x,y])=>[x,fix(y+d.canopy-depth)]),...args.slice(1)]});
      }
    } else if(name.startsWith(sky)&&i>=5&&p.skylightBays!==d.skylightBays){
      if(i!==5)continue;
      for(let k=1;k<p.skylightBays;k++){
        const x=42.15+16.35*k/p.skylightBays,y=25.5+16.2*k/p.skylightBays;
        const bottom=k%3?19.1:18.93;
        const ribs=[rect(x-.0455,25.59,x+.0455,41.7),rect(42.24,y-.0455,58.5,y+.0455)];
        ribs.forEach((ring,j)=>parts.push(piece(6,'Skylight','steel','poly',
          [ring.map(pt=>pt.map(fix)),bottom,19.36,[]],sky+padded(3+2*k+j))));
      }
    } else if(name.startsWith(deck)&&p.tables!==d.tables){
      if(i!==1)continue;
      const kit=seed.parts.filter(q=>q.name.startsWith(deck)).slice(0,9);
      for(let k=0;k<p.tables;k++){
        const dx=p.tables===1?12:24*k/(p.tables-1);
        kit.forEach((q,j)=>{
          const [dims,[x,y,z]]=q.args;
          parts.push({...q,args:[dims,[fix(x+dx),y,z]],name:deck+padded(9*k+j+1)});
        });
      }
    } else parts.push(item);
  }
  return {...seed,parts,materials:palette(seed,p),categories:{...seed.categories,Canopy:'入口雨棚'}};
}

// The transferable template uses only metres, a local SW origin and parametric
// construction rules. No plaza dimensions or coordinates are copied into it.
function grid(scene,seed) {
  const p=scene.params,info=summary(scene);
  const {floors:n,baysX:nx,baysY:ny,spacing:s,voidX:vx,voidY:vy}=p;
  const {width:w,depth:h}=info;
  const levels=Array.from({length:n},(_,i)=>'F'+(i+1)).concat('RF');
  const titles=levels.map((v,i)=>v+'   '+(i===n?'屋面':i===0?'首层':'标准层'));
  const z=levels.map((_,i)=>i===0?0:fix(p.ground+(i-1)*p.typical));
  const [l,b,r,t]=[(w-vx*s)/2+.32,(h-vy*s)/2+.32,(w+vx*s)/2-.32,(h+vy*s)/2-.32].map(fix);
  const parts=[],batches=new Map();
  let f=0;
  function add(cat,mat,key,kind,args) {
    const name=levels[f]+'_'+cat+'_'+key;
    const q=piece(f,cat,mat,kind,args,name);
    if(kind==='box'){
      const shape=[f,cat,mat,...args[0]].join('/');
      const group=batches.get(shape);
      if(!group || group.count===64)batches.set(shape,{id:name,count:1});
      else{ q.sculta=group.id; group.count++; }
    }
    parts.push(q);
  }
  function box(cat,mat,key,x1,y1,z1,x2,y2,z2) {
    const dims=[x2-x1,y2-y1,z2-z1].map(fix);
    if(dims.some(d=>d<=0))throw new Error('无效尺寸 '+key);
    add(cat,mat,key,'box',[dims,[(x2+x1)/2,(y2+y1)/2,(z2+z1)/2].map(fix)]);
  }
  function plate(cat,mat,key,outline,low,high,inner){
    add(cat,mat,key,'poly',[outline.map(q=>q.map(fix)),fix(low),fix(high),
      inner?[inner.map(q=>q.map(fix)).reverse()]:[]]);
  }
  const outside=rect(-.42,-.42,w+.42,h+.42);
  const hole=vx?rect(l,b,r,t):null;
  for(f=0;f<n;f++){
    const low=z[f],top=z[f+1],high=top-.28;
    plate('Slab','floor','Main',outside,low-.28,low,f?hole:null);
    for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
      const x=i*s,y=j*s;
      if(vx&&x>l&&x<r&&y>b&&y<t)continue;
      box('Column','concrete','X'+i+'_Y'+j,x-.24,y-.24,low,x+.24,y+.24,high);
    }
    if(f&&vx){
      const rail=(d)=>rect(l-d,b-d,r+d,t+d);
      plate('Atrium','clear','Rail',rail(.1),low,low+1.07,rail(.06));
      plate('Atrium','steel','Cap',rail(.13),low+1.07,low+1.14,rail(.035));
    }
    plate('Front','finish','Fascia',rect(-.68,-.68,w+.68,h+.68),top-.76,top+.025,outside);
    plate('Cornice','porcelain','Edge',rect(-.74,-.74,w+.74,h+.74),top+.025,top+.115,outside);
    // Local coordinates on each side: u along the facade, d outward from its grid line.
    for(const [side,count] of [['S',nx],['N',nx],['E',ny],['W',ny]]){
      function strip(cat,mat,key,a,c,inset,edge,lo,hi){
        const coords={S:[a,-edge,c,-inset],N:[a,h+inset,c,h+edge],
          E:[w+inset,a,w+edge,c],W:[-edge,a,-inset,c]}[side];
        const [x1,y1,x2,y2]=coords;
        box(cat,mat,side+'_'+key,x1,y1,lo,x2,y2,hi);
      }
      const countBars=Math.max(2,Math.ceil(s/2));
      const sill=low+(f?.115:0),lintel=top-.76;
      for(let i=0;i<=count;i++){
        strip('Front','finish','Pier_'+i,i*s-.17,i*s+.17,.41,.79,sill,lintel);
        if(i===count)continue;
        const entry=!f&&side==='S'&&i===Math.floor((nx-1)/2);
        const a=i*s,c=a+s;
        // Keep a mullion joint. Coincident glass faces would fuse in a Sculta batch.
        if(!entry)strip('Glazing','glass','Pane_'+i,a+.025,c-.025,.29,.35,low,high);
        else{
          const doorTop=Math.min(3,lintel-.18),mid=(a+c)/2;
          strip('Door','clear','Leaf_L',a,mid-.012,.29,.35,low,doorTop);
          strip('Door','clear','Leaf_R',mid+.012,c,.29,.35,low,doorTop);
          strip('Door','steel','Jamb',mid-.032,mid+.032,.35,.45,low,doorTop);
          strip('Door','steel','Beam',a,c,.35,.45,doorTop-.055,doorTop+.055);
          strip('Glazing','glass','Transom',a,c,.29,.35,doorTop,high);
        }
        for(let k=1;k<countBars;k++){
          const x=a+k*s/countBars;
          strip('Frame','steel','Bar_'+i+'_'+k,x-.035,x+.035,.35,.45,sill,lintel);
        }
        if(!f)continue;
        strip('Frame','aluminium','Sill_'+i,a+.17,c-.17,.35,.5,sill+.055,sill+.14);
      }
    }
    if(!f){
      const x=Math.floor((nx-1)/2)*s-.45,end=x+s+.9;
      const a=Math.min(3.38,p.ground-.99),edge=-.42-p.canopy;
      box('Canopy','clear','Glass',x,edge,a,end,-.42,a+.09);
      box('Canopy','finish','Rim',x,edge-.08,a-.16,end,edge,a+.12);
      for(let k=0;k<=4;k++){
        const u=x+.12+(s+.66)*k/4;
        box('Canopy','steel','Beam_'+k,u-.055,edge,a-.16,u+.055,-.42,a);
      }
    }
  }
  const top=z[n],cap=top+p.parapet;
  plate('Roof','roof','Main',outside,top-.28,top,hole);
  plate('Parapet','finish','Wall',outside,top,cap-.07,rect(-.2,-.2,w+.2,h+.2));
  plate('Parapet','porcelain','Cap',rect(-.455,-.455,w+.455,h+.455),cap-.07,cap,rect(-.16,-.16,w+.16,h+.16));
  if(vx){
    plate('Skylight','steel','Curb',rect(l-.18,b-.18,r+.18,t+.18),top,top+.39,hole);
    box('Skylight','glass','Glass',l-.16,b-.16,top+.39,r+.16,t+.16,top+.45);
    const cx=Math.ceil((r-l)/2.1),cy=Math.ceil((t-b)/2.1);
    for(let i=0;i<=cx;i++){
      const x=l+(r-l)*i/cx;
      box('Skylight','steel','X'+i,x-.049,b-.12,top+.23,x+.049,t+.12,top+.47);
    }
    for(let i=0;i<=cy;i++){
      const y=b+(t-b)*i/cy;
      box('Skylight','steel','Y'+i,l-.12,y-.049,top+.28,r+.12,y+.049,top+.47);
    }
  }
  return {levels,titles,z,parts,origin:[0,0,0],angle:0,materials:palette(seed,p),
    categories:{...seed.categories,Canopy:'南入口雨棚',Front:'外墙饰面'}};
}
export function buildGeometry(scene,seed){
  const s=checkScene(scene);
  const result=s.template==='plaza'?plaza(s,seed):grid(s,seed);
  if(new Set(result.parts.map(p=>p.name)).size!==result.parts.length)throw new Error('构件标识重复。');
  return result;
}
export function compareParts(oldModel,newModel){
  const before=new Map(oldModel.parts.map(p=>[p.name,p]));
  const added=[],removed=[],changed=[];
  for(const p of newModel.parts){
    const q=before.get(p.name);
    if(!q)added.push(p.name);
    else if(q.mat!==p.mat||q.kind!==p.kind||JSON.stringify([q.args,q.rot,q.shift,oldModel.materials[q.mat]])!==
      JSON.stringify([p.args,p.rot,p.shift,newModel.materials[p.mat]]))changed.push(p.name);
    before.delete(p.name);
  }
  removed.push(...before.keys());
  return {added,removed,changed};
}
