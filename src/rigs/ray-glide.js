import { LivingInk } from '../core/registry.js';
import { clamp, smooth } from '../core/math.js';
import { articulated, pivot, sample } from './articulation.js';

// Both pectoral fins carry a wave from the shoulder to the tip. Project
// elevation into span shortening, then let the trailing edge lag the leading
// edge. Keep the same transform across the disc to avoid a hinge at the root.
LivingInk.registerArchetype('rayGlide',s=>{
  const {center,tail,span,ridges}=s;
  const anchors={nose:s.nose,wake:[...tail.at(-1),'tail'],
    left:[...ridges[0].at(-1),'fin0'],right:[...ridges[1].at(-1),'fin1']};
  return articulated('body',anchors,{tail},(p,e,set,chain)=>{
    const [flow]=sample(p,e,'current');
    const t=p.t*2.58+p.dart*.68,eff=clamp(p.amp*p.flex,0,1.25);
    const yaw=.19*p.turn+.034*Math.sin(t);
    const base=pivot(center,[center[0]+flow*5,center[1]+6*eff*Math.cos(t)],yaw);
    function glide(x,y){
      const dx=x-center[0],u=clamp((Math.abs(dx)-42)/(span-42));
      const wave=t-1.46*u-.007*(y-180);
      const lift=.93*eff*Math.sin(wave)+.23*p.turn*Math.sign(dx);
      const fold=.39*(1-Math.cos(lift))*smooth(0,1,u);
      return base(x-dx*fold,y+u*u*(31*Math.sin(lift)+12*eff*Math.cos(wave)));
    }
    set('body',glide,[s.nose,center,tail[0]]);
    ridges.forEach((line,i)=>set('fin'+i,glide,line));
    chain('tail',glide(...tail[0]),u=>yaw+.24*eff*u*Math.sin(t-4.9*u)+u*(.3*p.turn-.22*flow));
  });
});
