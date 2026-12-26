import { LivingInk } from '../core/registry.js';
import { articulated } from './articulation.js';

LivingInk.registerArchetype('hingedFlitter',s=>{
  const {axis,wings}=s;
  const anchors={head:axis[0],tail:axis.at(-1),feet:s.feet??s.center};
  return articulated('body',anchors,{body:axis},(p,e,set,chain)=>{
    const still=p.mode==='perch',t=p.t;
    const start=[axis[0][0]+(still?0:3*Math.sin(2*t)+11*p.dart),axis[0][1]+(still?0:5*Math.cos(3*t))];
    const body=chain('body',start,u=>.14*p.turn*u+.09*Math.sin(t*4-u*3)*u);
    const power=still?0:p.mode==='glide'?.14:p.amp;
    wings.forEach(([root,tip],i)=>{
      const [a,b]=body(...root),dx=tip[0]-root[0],dy=tip[1]-root[1];
      const phase=(e.wingPhase??t*(s.buzz??51))-.48*Math.floor(i/2);
      const reach=Math.cos(Math.min(1.43,Math.abs(1.22*power*Math.sin(phase))));
      const sweep=(i%2?1:-1)*(still?.62:.18*power*Math.cos(phase));
      const c=Math.cos(sweep),sn=Math.sin(sweep);
      set('wing'+i,(x,y)=>{
        const f=((x-root[0])*dx+(y-root[1])*dy)/(dx*dx+dy*dy);
        const u=x-root[0]+dx*f*(reach-1),v=y-root[1]+dy*f*(reach-1);
        return [a+u*c-v*sn,b+u*sn+v*c];
      },[root,tip]);
    });
  });
});
