import { clamp, mix, smooth } from "../core/math.js";
import { evalPearlPos, solvePearlTimeToY } from "../core/pearl-motion.js";
import { CONTACT, arrival } from "./timing.js";

const { sin, cos, PI, min, max, abs }=Math;

// Retain the actual position, velocity and gravity at the DOM/canvas seam.
// Ease out of free flight before reaching a viewport edge, then curl round
// in front of the moving mouth. All coordinates returned are in rig units.
export function intakePoint(visit,state,item,last,t=state.t) {
  const {pearl:p,start,hit,index,count}=item;
  const {unit,w,h,socket}=visit;
  if (t<start) return null;
  const elapsed=t-start, age=t-hit;
  const a=state.t>=CONTACT ? state.flight.grip.anchor : socket;
  // A large flock narrows into a stream. Keep the last pearl full size,
  // so its ink core remains legible through the turn.
  const crowd=last ? 0 : smooth(8,55,count);
  const r=p.radius/unit, biteRadius=clamp(r,.84,1.07)*(1-.57*crowd);
  const dx=cos(a.angle),dy=sin(a.angle);
  if (age>=0) {
    if (last) {
      if (!state.pearl.visible) return null;
      const {x,y,scale}=state.pearl;
      return {x,y,r:biteRadius*scale,alpha:1};
    }
    if (age>=.125) return null;
    const gulp=smooth(0,.125,age);
    return {x:a.x-dx*gulp*1.14,y:a.y-dy*gulp*1.14,r:biteRadius*(1-gulp),alpha:1-gulp};
  }
  const duration=hit-start;
  const u=elapsed/duration;
  const edgeX=(p.vx<0 ? p.startX-p.radius : w*unit-p.radius-p.startX)/max(1,abs(p.vx));
  const edgeY=solvePearlTimeToY(p.startY,p.vy0,p.gravity,h*unit-p.radius);
  const limit=max(.004,min(edgeX,edgeY,.24,.43*duration));
  const travel=elapsed<=limit*.4 ? elapsed : limit*(1-.6*Math.exp((.4*limit-elapsed)/(.6*limit)));
  const ball=evalPearlPos(p,travel);
  const x=ball.x/unit,y=ball.y/unit;
  const lane=(index+.5)/count-.5;
  const phase=index*2.399963;
  const fan=count>1 ? min(1,.32+.14*count) : 0;
  const k=clamp((u-.048)/.952), f=k*k*(2-k), z=1-f;
  // Two separated banks of ink wind inward. The final tangent is always
  // outside the jaw, so even a launch from behind goes around the head.
  const reach=clamp(min(w,h)*.30,4,9.5)*(1+fan*.30*cos(phase));
  const arc=reach*(-.81+fan*(1.37*lane+.72*sin(phase)));
  const midX=clamp(mix(x,a.x,.35)+fan*reach*.8*cos(phase),1.5,w-1.5);
  const midY=clamp(y-reach*(.85+fan*1.12*sin(phase)),1.5,h-1.5);
  const pullX=clamp(a.x+dx*reach-dy*arc,1.5,w-1.5);
  const pullY=clamp(a.y+dy*reach+dx*arc,1.5,h-1.5);
  const arcPoint=(p,q,r,s)=>z*z*z*p+3*z*z*f*q+3*z*f*f*r+f*f*f*s;
  const drift=fan*reach*.19*sin(PI*f)**2;
  return {
    x:arcPoint(x,midX,pullX,a.x)+drift*cos(phase+5.83*f),
    y:arcPoint(y,midY,pullY,a.y)+drift*sin(phase+5.83*f),
    r:mix(r,biteRadius,smooth(.71-.57*crowd,1,u)),alpha:1,
  };
}

// Repeatable sample throw for the two offline studies. Actual Yubai throws
// pass their own measured ballistic handoffs, including per-task ink cores.
export function burst(visit,count,from=null) {
  const width=visit.w*visit.unit, height=visit.h*visit.unit;
  return Array.from({length:count},(_,index)=>{
    const k=(index+.5)/count, angle=index*2.4;
    const startX=from?.x ?? width*(.11+.78*k);
    const startY=from?.y ?? height*(.24+.24*sin(angle)**2);
    return {
      index,count,start:.18*k,hit:arrival(index,count),
      pearl:{startX,startY,radius:min(16,visit.unit*.9),gravity:1500,
        vx:width*(.13*cos(angle)+.34*(.5-k)),vy0:-min(95+173*sin(angle)**2,Math.sqrt(2600*max(0,startY-19)))},
    };
  });
}
