import { LivingInk } from '../core/registry.js';
import { smooth } from '../core/math.js';
import { sample } from './articulation.js';

const {sin,cos,hypot,exp}=Math;

// Two adjacent turns move in different directions. Blend the four
// surrounding spine stations at bind time so the inside of each turn
// keeps its thickness, even as the tail passes under the chin.
LivingInk.registerArchetype('coilingSpine',s=>{
  const {axis,streams}=s;
  const knots=axis.filter((_,i)=>i%5===0);
  const normals=knots.map(([x,y],i)=>{
    const a=knots[i-1]??[x,y],b=knots[i+1]??[x,y];
    const dx=b[0]-a[0],dy=b[1]-a[1],d=hypot(dx,dy);
    return [-dy/d,dx/d];
  });
  function bind(x,y,part){
    const ranks=knots.map(([a,b],i)=>[i,(x-a)**2+(y-b)**2]).sort((a,b)=>a[1]-b[1]);
    // Fade the least significant station to zero before it drops out.
    let sum=0;
    const weights=ranks.slice(0,4).map(([index,d])=>{
      const w=exp((ranks[0][1]-d)/2400)*Math.max(.00001,1-d/ranks[4][1]);
      sum+=w;
      return [index,w];
    });
    for(const w of weights)w[1]/=sum;
    const root=streams[part]?.[0]??s.jaw;
    const dx=x-root[0],dy=y-root[1];
    return {x,y,part,weights,dx,dy,u:smooth(1,125,hypot(dx,dy))};
  }
  function deform(p,v){
    const {x,y,part,weights,u,dx,dy}=v;
    let a=x,b=y;
    for(const [i,w] of weights){
      a+=w*p.shift[i][0];
      b+=w*p.shift[i][1];
    }
    if(part==='body'||part==='scan')return [a,b];
    const face=part!=='plume'&&part!=='paws';
    if(face){
      // Join the drifting neck at the cheek. The mouth, eyes, and the
      // roots of the whiskers use the same turn before tips trail behind.
      const k=smooth(242,317,x);
      const ax=x-s.jaw[0],ay=y-s.jaw[1];
      a+=k*(p.shift[0][0]+ax*(p.faceCos-1)-ay*p.faceSin-(a-x));
      b+=k*(p.shift[0][1]+ax*p.faceSin+ay*(p.faceCos-1)-(b-y));
    }
    const t=p.time;
    let angle=0;
    if(part==='far'||part==='near'){
      const side=part==='far'?-1:1;
      angle=.21*sin(3.3*t-3*u+.6*side)+side*.075*cos(t*1.76-6*u);
    }else if(part==='antlers')angle=.13*sin(t*2.7-2.7*u);
    else if(part==='mane')angle=.16*sin(t*3.2-3*u+dy*.038);
    else if(part==='plume')angle=.34*sin(t*2.8-1.8*u-1.2);
    else if(part==='paws'){
      const j=x<240?0:1,wrist=s.wrists[j];
      const k=smooth(0,77,hypot(x-wrist[0],y-wrist[1]));
      return [a+8*k*p.amp*cos(2*t+j*2),b+11*k*p.amp*sin(2*t+j*2)];
    }
    angle*=u*p.amp;
    return [a+(cos(angle)-1)*dx-sin(angle)*dy,b+sin(angle)*dx+(cos(angle)-1)*dy];
  }
  const debug={body:knots,...streams};
  const guides=Object.entries(debug).map(([part,line])=>line.map(([x,y])=>bind(x,y,part)));
  function pose(p,extra){
    const [wind]=sample(p,extra,'wind',s.jaw);
    const t=p.time=p.t*1.05,amp=p.amp*p.flex;
    const pitch=amp*(.133*sin(t*1.8)+.13*p.turn+.06*wind+.16*p.gaze[1]);
    p.faceCos=cos(pitch);p.faceSin=sin(pitch);
    p.shift=normals.map(([nx,ny],i)=>{
      const u=i/(knots.length-1);
      const phase=t*2.1-u*10.7;
      const flick=sin(phase)*(.62+.38*u)+.16*sin(phase*2.1)+p.dart*.46;
      const r=amp*(22+10*u)*flick;
      return [r*nx+amp*(5*sin(t*1.6)+8*p.gaze[0]*(1-u)),
        r*ny+amp*(6*cos(t*1.53)+8*p.gaze[1]*(1-u))];
    });
    p.lines=guides.map(line=>line.map(v=>p.rest?[v.x,v.y]:deform(p,v)));
  }
  return {primary:'body',anchors:{mouth:[...s.mouth,'face'],eye:[369,121,'face'],tail:[...axis.at(-1),'plume']},bind,pose,deform};
});
