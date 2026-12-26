import { LivingInk } from '../core/registry.js';
import { clamp, rotate } from '../core/math.js';
import { articulated, pivot } from './articulation.js';

LivingInk.registerArchetype('carapacePaddle',s=>{
  const {center,head,tail,flippers}=s;
  return articulated('shell',{nose:[...head[1],'head'],wake:[...tail[1],'tail']},{},(p,e,set)=>{
    const angle=e.angle??.22*p.turn;
    const scale=1+.007*p.breathe;
    const shell=pivot(center,center,angle,scale,scale);
    set('shell',shell,[head[0],center,tail[0]]);
    flippers.forEach(([root,tip],i)=>{
      const phase=p.t*3.7+[0,Math.PI,Math.PI+.65,.65][i];
      set('flipper'+i,pivot(root,shell(...root),angle+.58*p.amp*Math.sin(phase)),[root,tip]);
    });
    for(const [key,line] of [['head',head],['tail',tail]]){
      const [root,tip]=line;
      const retract=clamp((e.retract??0)+.12*(1+Math.sin(p.t*1.7+(key==='tail'?2:0))));
      const live=shell(...root).map((v,i)=>v-(tip[i]-root[i])*.72*retract);
      set(key,pivot(root,rotate(...live,shell(...root),angle),angle+.065*Math.sin(p.t*2)),line);
    }
  });
});
