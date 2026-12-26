import { LivingInk } from '../core/registry.js';
import { clamp } from '../core/math.js';
import { articulated, indexed } from './articulation.js';

LivingInk.registerArchetype('segmentedFlick',s=>{
  const {axis,legs,antennae}=s;
  const anchors={head:axis[0],wake:axis.at(-1)};
  return articulated('body',anchors,{body:axis,...indexed('leg',legs),...indexed('antenna',antennae)},(p,e,_set,chain)=>{
    const flick=clamp(e.flick??p.dart),t=p.t;
    const origin=axis[0].map((v,i)=>v+(axis[1][i]-v)*1.8*flick);
    const body=chain('body',origin,u=>1.75*flick*u*u+.24*u*p.turn+.125*Math.sin(4*t-3*u));
    legs.forEach(([root],i)=>{
      const phase=t*11-i*.8;
      chain('leg'+i,body(...root),u=>.25*Math.sin(phase-.9*u)+.51*flick+u*(.11*Math.cos(phase)-.19*flick));
    });
    antennae.forEach((line,i)=>chain('antenna'+i,body(...line[0]),u=>
      .29*Math.sin(2.5*t-2*u+i)+.36*flick*(i?1:-1)*u));
  });
});
