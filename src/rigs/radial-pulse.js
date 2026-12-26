import { LivingInk } from '../core/registry.js';
import { articulated, indexed, pivot, sample } from './articulation.js';

LivingInk.registerArchetype('radialPulse',s=>{
  const {center,rim,tentacles}=s;
  const anchors={rim:rim[0],wake:center};
  tentacles.forEach((line,i)=>anchors['tip'+i]=[...line.at(-1),'tentacle'+i]);
  return articulated('bell',anchors,indexed('tentacle',tentacles),(p,e,set,chain)=>{
    const phase=p.t*(s.rate??2.7),pulse=Math.sin(phase)*p.amp;
    const [flow]=sample(p,e,'current');
    const bell=pivot(center,[center[0]+flow*5,center[1]+6*Math.cos(phase)],.07*p.turn,1-.17*pulse,1+.12*pulse);
    set('bell',bell,rim);
    tentacles.forEach((line,i)=>{
      const lag=.55*i;
      chain('tentacle'+i,bell(...line[0]),u=>
        .26*p.amp*Math.sin(phase-4*u-lag)*Math.exp(-u*.6)+u*(.18*p.turn-.24*flow));
    });
  });
});
