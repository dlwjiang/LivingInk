import { LivingInk } from '../core/registry.js';
import { clamp } from '../core/math.js';
import { articulated, indexed, pivot, sample, spring } from './articulation.js';

LivingInk.registerArchetype('cantileverSway',s=>{
  const {stems,clusters=[],parents={}}=s;
  // A fork inherits both the position and the turn of its parent. Keep the
  // order topological so any number of forks can be solved in one pass.
  stems.forEach((_,i)=>{
    const j=parents[i];
    if(j!=null&&!(Number.isInteger(j)&&j>=0&&j<i))throw Error('Expected an earlier parent for stem'+i);
  });
  const anchors={root:stems[0][0],perch:stems[0].at(-1)};
  stems.forEach((line,i)=>anchors['perch'+i]=[...line.at(-1),'stem'+i]);
  clusters.forEach(({root,tip},i)=>anchors['shed'+i]=[...(tip??root),'cluster'+i]);
  return articulated('stem0',anchors,indexed('stem',stems),(p,e,set,chain)=>{
    const impact=spring(e,'landing',0,9,10*(e.landing??0));
    const bends=[];
    stems.forEach((line,i)=>{
      const [flow]=sample(p,e,s.submerged?'current':'wind',line.at(-1));
      const breeze=.07*Math.sin(1.6*p.t+i*.8);
      // A linear change of tangent along arc length integrates to quadratic deflection.
      // A gust changes the load instantly. Ease the stem into that load so
      // the branch and its rider cannot snap to a new position on contact.
      const load=clamp((s.flexibility??.32)*flow+breeze+.48*impact,-.68,.68);
      const bend=spring(e,'bend'+i,load,s.submerged?13:19);
      const parent=bends[parents[i]];
      let origin=line[0],base=0;
      if(parent){
        const [x,y]=line[0],q=parent.live(x+1,y);
        origin=parent.live(x,y);
        base=Math.atan2(q[1]-origin[1],q[0]-origin[0]);
      }
      const turn=parent ? .52*bend : bend;
      // Kelp follows the water. The ripple propagates from float to tip
      // without translating the holdfast or changing any segment length.
      const live=chain('stem'+i,origin,u=>{
        const wave=s.submerged ? .13*u*u*Math.sin(1.83*p.t-7*u+i*.43) : 0;
        return base+u*turn+wave;
      });
      bends.push({live,bend:base+turn});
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
