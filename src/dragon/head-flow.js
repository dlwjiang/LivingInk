import { clamp, mix, smooth, wrap } from "../core/math.js";
import { heading } from "./grip.js";

const { sin, cos, tanh, exp, abs } = Math;
const STEP=.30, COUNT=50;

// A bend travels out from the temple in the moving ink. Measure how far
// each earlier heading has drifted, including the time spent nearly still
// at the bite. Sample at fixed intervals so scrubbing and playback match.
function current(flight) {
  const trail=new Float64Array(COUNT);
  let i=1, distance=0, turn=0;
  let last={angle:heading(flight),distance:flight.distance};
  for (let j=1;i<COUNT;j++) {
    const prev=flight.past(j/60);
    const flow=11/60+.66*Math.max(0,last.distance-prev.distance);
    const bend=wrap(prev.angle-last.angle);
    while (i<COUNT && i*STEP<=distance+flow) {
      const f=(i*STEP-distance)/flow;
      trail[i++]=1.36*tanh((turn+bend*f)/1.36);
    }
    turn+=bend;
    distance+=flow;
    last=prev;
  }
  // Attenuate the small, quick changes in gaze before they reach the tip.
  for (let k=1;k<COUNT-1;k++) trail[k]=.23*trail[k-1]+.54*trail[k]+.23*trail[k+1];
  return s=>{
    const u=clamp(s/STEP,0,COUNT-1);
    const j=Math.min(Math.floor(u),COUNT-2);
    return mix(trail[j],trail[j+1],u-j);
  };
}

// Integrate the tangents of an inextensible filament. Each link carries
// its normal for the edges, split bristles and travelling pools of ink.
function stream(x,y,length,count,angle) {
  const points=[{x,y,u:0}], step=length/count;
  for(let i=0;i<count;i++){
    const a=angle((i+.5)/count);
    const nx=sin(a), ny=cos(a);
    const p=points[i];
    const mid=i ? (points[i-1].angle+a)*.5 : a;
    p.nx=sin(mid);
    p.ny=cos(mid);
    p.angle=a;
    x-=ny*step;
    y+=nx*step;
    points.push({x,y,u:(i+1)/count,nx,ny,angle:a});
  }
  return points;
}

// The shock of closing the mouth displaces the roots first. Even during
// hit stop, the loose ends continue to stream past the stopped muzzle.
export function ripple(t) {
  if (t<=0 || t>.56) return 0;
  return sin(16*t)*exp(-5*t)*(1-smooth(.3,.56,t));
}

export function inkMotion(flight) {
  const delta=flight.grip?.delta ?? -1;
  const t=flight.grip ? 1.7+delta*1.24 : flight.time;
  const phase=3.31*t+.085*flight.distance;
  return {delta,t,phase,flow:flight.flow};
}

export function headFlow(flight) {
  const lag=current(flight);
  const {delta,t,phase,flow}=inkMotion(flight);
  const {rx,ry}=flight.view, {x,y}=flight.head;
  const room=smooth(.3,5,Math.min(rx-abs(x),ry-abs(y)));
  const sides=[];
  for(const side of [-1,1]) {
    const q=phase+side*.83, k=t*1.87+side*1.5;
    const twist=side*flight.bank;
    const flare=1-.12*twist+.09*sin(k);
    const length=(12.25+1.67*room)*(.98+.029*side);
    const whisker=stream(2.78,side*.43,length,54,u=>{
      // The root climbs round the pearl. Successive crests run outward
      // at different speeds, speeding up as the dragon accelerates.
      const bow=1.81*(1-smooth(0,.285,u))+.15+.14*sin(6*u);
      const swell=smooth(.03,.31,u)*(.71*sin(11.9*u-q*1.29)+.25*sin(8.5*u-k-1.2));
      const tip=smooth(.6,1,u)*(1.26*sin(15*u-q*1.23)+.60*cos(k-4*u));
      const beat=.67*ripple(delta-.46*u);
      const trail=.79*lag(length*u)*smooth(.18,.7,u);
      const a=side*(bow*flare+flow*(swell+beat))-trail;
      return mix(a,1.4*tanh(a/1.4),smooth(.15,.34,u))+side*tip*flow;
    });
    const horn=stream(.32,side*.46,6.67,30,u=>{
      const lift=.49+.21*cos(5.8*u+.65)+.11*sin(k);
      const curl=.59*sin(q*1.04-8.6*u)+.3*u*sin(13.1*u-k);
      const beat=.47*ripple(delta-.34*u);
      const bend=side*(lift+flow*(curl+beat)*smooth(0,.32,u))-lag(6.8*u)*.76*smooth(0,.38,u);
      return 1.43*tanh(bend/1.43)+side*flow*.74*sin(q-11*u)*smooth(.67,1,u);
    });
    // Each fork inherits the curve ahead of the divide. Its own eddy
    // curls along the parent stroke and lifts away at the finer tip.
    const forks=[];
    for(const [i,dir,len] of [[9,1,3.18],[15,-1,2.52],[21,1,2.24]]) {
      const joint=horn[i];
      const branch=stream(joint.x,joint.y,len,14,u=>{
        const pos=i+(len/6.67*30)*u, j=Math.min(Math.floor(pos),29);
        const tangent=mix(horn[j].angle,horn[j+1].angle,pos-j);
        const fork=side*dir*(.38+.45*sin(5.47*u+.36)+.17*cos(q-4.8*u));
        const flick=.69*flow*sin(q*1.23-i*.38-5.5*u)*u;
        return .22*joint.angle+.78*tangent+fork+flick;
      });
      forks.push(branch);
    }
    const locks=[];
    // Neighbouring locks share the large wave but have their own length
    // and phase. The finer ends accelerate around the heavier wet roots.
    for(let j=0;j<8;j++) {
      const f=j/7, reach=7.55-2.69*f+.84*sin(j*4.38+side);
      const root=.15+f*.82;
      const lock=stream(.69+f*.69,side*root,reach,18,u=>{
        const edge=.32*f+.085+.58*f*cos(4.7*u+.3);
        const wave=.54*sin(8.1*u-phase*1.14+side*.42-f*1.86)
          +.33*sin(10.2*u-q*1.35+2.87*j)+.16*cos(k-4*u+j*3.1);
        const loose=smooth(.04,.52,u)*flow;
        const beat=.54*ripple(delta-.38*u);
        return side*(edge+(wave+beat)*loose)-lag(reach*u)*(.67+.29*f);
      });
      locks.push(lock);
    }
    sides.push({side,whisker,horn,forks,locks});
  }
  return {sides,t,phase,flow};
}
