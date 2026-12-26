import { LivingInk } from '../core/registry.js';
import { clamp } from '../core/math.js';
import { articulated, pivot, sample, spring } from './articulation.js';

LivingInk.registerArchetype('buoyantPad',s=>{
  const {pads,petals=[]}=s;
  const anchors={seat:pads[0].center,perch:pads[0].center};
  pads.forEach(({center},i)=>anchors['seat'+i]=[...center,'pad'+i]);
  return articulated('pad0',anchors,{},(p,e,set)=>{
    const live=pads.map(({center,radius,slit=0},i)=>{
      const [x,y]=center,phase=p.t*.84+i*1.7;
      const [wx,wy]=sample(p,e,'sampleRipple',center);
      const [cx,cy]=sample(p,e,'current',center);
      const seated=e.occupied && (e.seat??0)===i;
      const load=spring(e,'load'+i,seated?1:0,10,(e.seat??0)===i?9*(e.landing??0):0);
      const origin=[x+4*Math.sin(phase*.45)+cx*6+wx*9,y+2*Math.cos(phase)+cy*4+wy*6+load*7];
      const angle=.04*Math.sin(phase*.6)+clamp(wx*.14,-.28,.28);
      const pad=pivot(center,origin,angle,1,1-clamp(.06*load+.12*Math.abs(wy),0,.32));
      const rim=pads[i].rim??Array.from({length:17},(_,j)=>{
        const a=slit+.09+(Math.PI*2-.18)*j/16;
        return [x+radius*Math.cos(a),y+radius*Math.sin(a)];
      });
      set('pad'+i,pad,[center,...rim,center]);
      return pad;
    });
    petals.forEach(({pad=0,root,tip},i)=>{
      const open=.07*Math.sin(p.t*1.8+i*.25);
      set('petal'+i,pivot(root,live[pad](...root),open,1+open,1-open),[root,tip]);
    });
  });
});
