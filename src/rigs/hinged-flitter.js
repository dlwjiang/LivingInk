import { LivingInk } from '../core/registry.js';
import { smooth } from '../core/math.js';
import { articulated } from './articulation.js';

LivingInk.registerArchetype('hingedFlitter',s=>{
  const {axis,wings,hinge}=s;
  const anchors={head:axis[0],tail:axis.at(-1),feet:s.feet??s.center};
  const trails=hinge?.trails??[];
  trails.forEach((line,j)=>anchors['tip'+j]=[...line.at(-1),'wing'+(j+2)]);
  return articulated('body',anchors,{body:axis},(p,e,set,chain)=>{
    const still=p.mode==='perch',t=p.t;
    const start=[axis[0][0]+(still?0:3*Math.sin(2*t)+11*p.dart),axis[0][1]+(still?0:5*Math.cos(3*t))];
    const body=chain('body',start,u=>.14*p.turn*u+.09*Math.sin(t*4-u*3)*u);
    const power=still?0:p.mode==='glide'?.14:p.amp;
    wings.forEach(([root,tip],i)=>{
      const [a,b]=body(...root),dx=tip[0]-root[0],dy=tip[1]-root[1];
      const phase=(e.wingPhase??t*(s.buzz??51))-(hinge?.lag??.48)*Math.floor(i/2);
      const reach=Math.cos(Math.min(hinge?.maxFold??1.43,Math.abs(1.22*power*Math.sin(phase))));
      // A moth's streamer and a butterfly's eyespot lie well behind the
      // hinge. Fold their wings along the thorax, preserving the distance
      // along that axis. Reduce the apparent sweep as a wing turns edge-on.
      const side=i%2?1:-1,trail=trails[i-2];
      const spanSweep=hinge?(hinge.sweep??.18)*reach*(trail?.33:1):.18;
      const sweep=side*(still?(s.perchSweep??.62):spanSweep*power*Math.cos(phase));
      const c=Math.cos(sweep),sn=Math.sin(sweep);
      set('wing'+i,(x,y)=>{
        const rx=x-root[0],ry=y-root[1];
        const f=hinge?0:(rx*dx+ry*dy)/(dx*dx+dy*dy);
        let u=hinge?rx*reach:rx+dx*f*(reach-1);
        const v=ry+dy*f*(reach-1);
        if(trail&&power){
          const k=smooth(trail[1][1],trail.at(-1)[1],y);
          // Lag the free ribbon behind the lobe. A lateral displacement
          // shared by each row preserves area and avoids kinks at the root.
          const delayed=Math.cos(Math.min(hinge.maxFold??1.43,Math.abs(1.22*power*Math.sin(phase-.66*k))));
          const span=trail.at(-1)[0]-root[0];
          u+=span*.68*k*(delayed-reach)+k*k*power*(p.turn*9+side*3.5*Math.sin(phase-.9*k));
        }
        return [a+u*c-v*sn,b+u*sn+v*c];
      },[root,tip]);
    });
    trails.forEach((line,j)=>p.lines.push(p.rest?line:line.map(q=>p.transforms['wing'+(j+2)](...q))));
  });
});
