import { LivingInk } from '../core/registry.js';
import { clamp } from '../core/math.js';
import { articulated, indexed, pivot, sample, spring } from './articulation.js';

LivingInk.registerArchetype('cantileverSway',s=>{
  const {stems,clusters=[]}=s;
  const anchors={root:stems[0][0],perch:stems[0].at(-1)};
  stems.forEach((line,i)=>anchors['perch'+i]=[...line.at(-1),'stem'+i]);
  clusters.forEach(({root,tip},i)=>anchors['shed'+i]=[...(tip??root),'cluster'+i]);
  return articulated('stem0',anchors,indexed('stem',stems),(p,e,set,chain)=>{
    const impact=spring(e,'landing',0,9,10*(e.landing??0));
    const bends=stems.map((line,i)=>{
      const [wind]=sample(p,e,'wind',line.at(-1));
      const breeze=.07*Math.sin(1.6*p.t+i*.8);
      // A linear change of tangent along arc length integrates to quadratic deflection.
      const bend=clamp((s.flexibility??.32)*wind+breeze+.48*impact,-.68,.68);
      const live=chain('stem'+i,line[0],u=>u*bend);
      return {live,bend};
    });
    clusters.forEach(({stem=0,root,tip},i)=>{
      const {live,bend}=bends[stem];
      const lag=spring(e,'cluster'+i,bend,5+i%4);
      const angle=lag+.07*Math.sin(p.t*2.6+i*.71);
      set('cluster'+i,pivot(root,live(...root),angle),[root,tip??root]);
    });
    p.shed=clusters.flatMap((_,i)=>Math.abs(impact)>(s.shedThreshold??.28)?['shed'+i]:[]);
  });
});
