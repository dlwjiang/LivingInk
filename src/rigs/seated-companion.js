import { LivingInk } from '../core/registry.js';
import { clamp } from '../core/math.js';
import { articulated, pivot, spring } from './articulation.js';

LivingInk.registerArchetype('seatedCompanion',s=>{
  const {center,head,feet,tail}=s;
  const anchors={head:[...head,'head'],feet};
  if(tail) anchors.tail=[...tail.at(-1),'tail'];
  const facing=(s.eye?s.eye[0]-head[0]:1)>=0?1:-1;
  return articulated('body',anchors,tail?{tail}:{},(p,e,set,chain)=>{
    const range=s.lookRange??1;
    const pw=e.pointer?clamp(e.pointerWeight??1,0,1):0;
    let aimX=clamp(p.gaze[0],-1,1),aimY=clamp(p.gaze[1],-1,1);
    let headPitch=facing*(.25*aimY)+.10*aimX;
    if(pw>0){
      const dx=e.pointer[0]-head[0],dy=e.pointer[1]-head[1];
      const px=clamp(dx/180,-1,1),py=clamp(dy/160,-1,1);
      const fwd=Math.hypot(Math.max(0,dx*facing),95);
      const behind=clamp(-dx*facing/200,0,1);
      const ptrPitch=facing*(.42*Math.atan2(dy,fwd)-.10*behind);
      aimX+=(px-aimX)*pw;
      aimY+=(py-aimY)*pw;
      headPitch+=(ptrPitch-headPitch)*pw;
    }
    const hop=s.hop?clamp(spring(e,'hop',0,8,18*(e.hop??p.boost)),-.5,1):0;
    const crouch=clamp((e.crouch??0)-Math.min(0,hop));
    const lift=[feet[0],feet[1]-36*Math.max(0,hop)];
    const bodyLean=.025*p.turn+range*.055*aimX;
    const body=pivot(feet,lift,bodyLean,1+.06*crouch,1+.022*p.breathe-.19*crouch);
    set('body',body,[feet,center,head]);
    const tilt=clamp(range*(headPitch+.038*Math.sin(p.t*1.7)),-.42*range,.38*range);
    const look=pivot(head,body(...head),tilt);
    set('head',look,[head,s.eye??[head[0]+15,head[1]]]);
    if(s.farSocket)set('farSocket',look);
    // Collapse each painted eye in its own lid plane while keeping the
    // corners attached to the turning skull. One clock for the pair.
    const phase=p.t*(s.blinkRate??1.38)+.16*Math.sin(p.t*.93);
    const opening=1-.93*Math.pow(Math.max(0,-Math.cos(phase)),92);
    for(const [i,[x,y,a=0]] of (s.eyes??[]).entries()){
      const co=Math.cos(a),sn=Math.sin(a);
      set('eye'+i,(u,v)=>{
        const d=((v-y)*co-(u-x)*sn)*(1-opening);
        return look(u+sn*d,v-co*d);
      });
    }
    if(s.throat){
      const [x,y]=s.throat;
      const swell=1+.055*p.breathe+.07*p.dart;
      set('throat',(u,v)=>body(x+(u-x)*(1+.38*(swell-1)),y+(v-y)*swell));
    }
    const earTrack=.08*range*aimX;
    for(const [i,ear] of (s.ears??[]).entries()){
      const flick=.12*Math.sin(4*p.t+i)*Math.pow(.5+.5*Math.cos(p.t*2+i),6);
      set('ear'+i,pivot(ear,look(...ear),tilt+earTrack+flick),[ear,s.earTips?.[i]??[ear[0],ear[1]-20]]);
    }
    // Long upright tails have a short sweep to clear the back at full flex.
    if(tail)chain('tail',body(...tail[0]),u=>u*(s.tailSweep??1)*(.61*p.amp*Math.sin(p.t*2.7-u*2)+.18*p.turn));
  });
});
