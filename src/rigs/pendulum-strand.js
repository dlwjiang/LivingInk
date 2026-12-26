import { LivingInk } from '../core/registry.js';
import { articulated, indexed, sample, spring } from './articulation.js';

LivingInk.registerArchetype('pendulumStrand',s=>{
  const {bough,strands}=s;
  const anchors={root:bough[0],perch:bough.at(-1)};
  strands.forEach((line,i)=>anchors['tip'+i]=[...line.at(-1),'strand'+i]);
  return articulated('bough',anchors,{bough,...indexed('strand',strands)},(p,e,set,chain)=>{
    const [wind]=sample(p,e,'wind',bough.at(-1));
    const impact=spring(e,'landing',0,8,7*(e.landing??0));
    const live=chain('bough',bough[0],u=>u*(.09*wind+.04*Math.sin(p.t)+.3*impact));
    strands.forEach((line,i)=>{
      const [local]=sample(p,e,'wind',line.at(-1));
      const swing=spring(e,'strand'+i,-.34*local,4+i%3);
      chain('strand'+i,live(...line[0]),u=>
        swing*(.5+.5*u)+.19*Math.sin(2.1*p.t-3*u-.47*i)*Math.exp(-.8*u));
    });
  });
});
