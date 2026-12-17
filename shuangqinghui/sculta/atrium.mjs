/**
 * 双清汇 · 三至四层中庭局部。米制西南原点，+Y 向北，+Z 向上。
 * 平面轮廓和扶梯剖面来自同一组数值。切片边界不代表建筑外轮廓。
 */
import assert from "node:assert/strict";

const { PI, sin, cos } = Math;
const seq = n => Array.from({ length: n }, (_, i) => i);
const pt = p => "(" + p.map(v => +v.toFixed(5)).join(",") + ")";
const ring = ps => "[" + ps.map(pt).join(",") + "]";
const rect = (a,b,x,y) => [[a,b],[a,y],[x,y],[x,b]];
const arc = (x,y,r,a,b) => seq(17).map(j => {
  const t = (a + (b - a) * j / 16) * PI/180;
  return [x+r*cos(t), y+r*sin(t)];
});

const elevations = [11.4, 16.8];
const [lo, hi] = elevations;
const run = 11.04, rise = hi-lo;
const trim = rect(42,22.3,69,44.5);
const colours = {
  floor:"e0ded7", stone:"f3f0e8", bronze:"ba8356", steel:"63737a",
  tread:"8c999e", glass:"9ac5cf", belt:"3b4d56", amber:"dd964c"
};

// 旧版中庭沿原图的外包尺寸重建为规则圆角。新版采用项目的双侧平滑过渡。
function oldCourt(d=0) {
  const r=1.8285;
  const x=45.16454+r, X=55.62359-r, y=28.36722+r, Y=38.83525-r;
  return [...arc(x,y,r+d,-90,-180),...arc(x,Y,r+d,180,90),
          ...arc(X,Y,r+d,90,0),...arc(X,y,r+d,0,-90)];
}
function west(d=0) {
  const smooth=(a,b,y,Y) => seq(17).map(j=>{
    const t=j/16;
    return [a+(b-a)*t,y+(Y-y)*t*t*(3-2*t)];
  });
  const x=d ? 59.94 : 59.866;
  return [[x,27.78-d], ...smooth(58.85,55.18,27.78-d,28.36722-d),
          ...arc(46.99325,30.19572,1.8285+d,-90,-180),
          ...arc(46.99325,37.00675,1.8285+d,180,90),
          ...smooth(55.18,58.85,38.83525+d,39.45+d), [x,39.45+d]];
}
export function layout(joined) {
  const dx=joined ? -2.95 : 0, dy=joined ? 2.15 : 0;
  const axes=[63.698+dx,65.362+dx], start=25.93+dy;
  const [w,s,e,n]=joined?[59.866,27.78,63.294,39.45]:[62.816,25.70,66.244,37.30];
  const holes=joined ? [[...west(),[e,n],[e,s]]] : [oldCourt(),rect(w,s,e,n)];
  // 检查斜段投影和两条扶梯之间的余量，水平端板在板上。
  assert.ok(axes[0]-.785>w && axes[1]+.785<e && axes[1]-axes[0]>1.57);
  assert.ok(start>s && start+run<n);
  return {joined,axes,start,holes,w,s,e,n};
}

export function generate(joined) {
  const {axes,start,holes,w,s,e,n}=layout(joined);
  const out=['# Shuangqinghui / atrium study / '+(joined?'joined':'separate'),'units("m")'];
  for(const [m,hex] of Object.entries(colours)) {
    const rgb=hex.match(/../g).map(v=>parseInt(v,16)/255);
    const alpha=m==='glass'?',alpha=0.24,double_sided=true':'';
    out.push('def m_'+m+'(p) = p | mat("'+m+'",color='+pt(rgb)+',roughness=0.56'+alpha+')');
  }
  let i=0;
  function part(g,m,expr) {
    const id=g.replace('/','_')+'_'+String(++i).padStart(3,'0');
    out.push(id+' = m_'+m+'('+expr+') | group("'+g+'")');
  }
  function extrude(g,m,points,z,Z,voids=[]) {
    const h=voids.length ? ',holes=['+voids.map(ring).join(',')+']':'';
    part(g,m,'extrude2d('+ring(points)+','+(+z.toFixed(5))+','+(+Z.toFixed(5))+h+')');
  }
  for(const [j,z] of elevations.entries()) {
    const f='F'+(j+3);
    out.push('','# '+f+' / slab and guards');
    extrude(f+'/Slab','floor',trim,z-.32,z,holes);
    for (const [m,a,b,h,H] of [['stone',0,.30,0,.13],['glass',.148,.19,.13,1.10],['bronze',.128,.21,1.10,1.16]]) {
      if(joined) extrude(f+'/Atrium',m,[...west(a),...west(b).reverse()],z+h,z+H);
      else extrude(f+'/Atrium',m,oldCourt(b),z+h,z+H,[oldCourt(a)]);
    }
    function rail(x,y,X,Y) {
      for(const [m,a,h,H] of [['glass',.022,0,1.02],['steel',.0375,1.02,1.08]]) {
        const dx=x===X?a:0, dy=y===Y?a:0;
        extrude(f+'/Guards',m,rect(x-dx,y-dy,X+dx,Y+dy),z+h,z+H);
      }
    }
    rail(e+.066,s-.17,e+.066,n+.05);
    if(!joined)rail(w-.066,s-.17,w-.066,n+.05);
    if(j===1)rail(joined?59.94:w-.066,s-.17,e+.066,s-.17);
  }

  // YZ 剖面沿 X 挤出，先转两次，再定位。梯级按连续阶梯轮廓形成一个实体。
  out.push('','# F3 to F4 / up and down pair');
  const teeth=[[0,lo-.06],[run,hi-.06],[run,hi]];
  for(let i=28;i>=0;--i) {
    teeth.push([i*run/29,lo+(i+1)*rise/29]);
    if(i) teeth.push([i*run/29,lo+i*rise/29]);
  }
  for(const [j,x] of axes.entries()) {
    const g='F3/'+(j===0?'Up':'Down');
    function profile(m,cx,r,points) {
      part(g,m,'extrude2d('+ring(points)+','+(-r)+','+r+') | rot(90,0,0) | rot(0,0,90) | move'+pt([cx,start,0]));
    }
    profile('steel',x,.785,[[-1.03,lo-.37],[.075,lo-.54],[run+.06,hi-.60],[run+1.03,hi-.37],
                            [run+1.03,hi-.03],[run,hi-.03],[0,lo-.03],[-1.03,lo-.03]]);
    profile('tread',x,.555,teeth);
    for(const side of [-.7,.7]) {
      const cx=x+side;
      profile('glass',cx,.028,[[-.85,lo-.02],[0,lo-.02],[run,hi-.02],[run+.85,hi-.02],
                               [run+.85,hi+.76],[run+.67,hi+.97],[run,hi+.97],[0,lo+.97],[-.67,lo+.97],[-.85,lo+.76]]);
      profile('belt',cx,.0525,[[-.76,lo+.944],[0,lo+.944],[run,hi+.944],[run+.76,hi+.944],
                              [run+.76,hi+1.025],[run,hi+1.025],[0,lo+1.025],[-.76,lo+1.025]]);
    }
    for(const [y,z] of [[start-.5,lo],[start+run+.5,hi]]) {
      part(g,'steel','box(1.22,1,0.05,at='+pt([x,y,z-.017])+')');
      part(g,'amber','box(1.14,0.056,0.014,at='+pt([x,y,z+.016])+')');
    }
  }
  return out.join('\n')+'\n';
}
