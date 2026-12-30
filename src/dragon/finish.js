import { clamp, mix, smooth } from "../core/math.js";
import { Paper } from "../core/paper-brush.js";
import { TAU } from "./flight.js";
import { DURATION, TOSS_AT, LAND_AT } from "./encounter.js";
import { drawDragon, motes } from "./dragon.js";
import { bite } from "./grip.js";
import { intakePoint } from "./intake.js";

const {sin,cos,PI}=Math;
const random=Paper.random(2014);
const seeds=Array.from({length:88},()=>({
  a:random(),b:random(),d:random(),r:.019+random()**3*.108,t:random()*TAU,
}));

function oval(c,x,y,rx,ry,color,angle=0) {
  c.beginPath();
  c.ellipse(x,y,rx,ry,angle,0,TAU);
  c.fillStyle=color;
  c.fill();
}

function aura(c,x,y,r,color,alpha) {
  const glow=c.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,color);
  glow.addColorStop(1,color+"00");
  c.save();
  c.globalAlpha*=alpha;
  c.fillStyle=glow;
  c.fillRect(x-r,y-r,2*r,2*r);
  c.restore();
}

// A short, hollow bloom at the exact intercept. The stroke remains at the
// contact point as the reflected glow follows the stone away.
function impact(c,p,s,socket) {
  const {delta:t,pearl}=s;
  if (t<-.13 || t>.57) return;
  const u=clamp(t/.57), f=1-(1-u)**3;
  c.save();
  c.translate(socket.x,socket.y);
  for (let j=0;j<2;j++) {
    const r=pearl.r*(1.28+f*(j ? 2.3 : 4.2));
    c.globalAlpha=.55*smooth(-.13,.015,t)*(1-u)**2;
    c.beginPath();
    c.arc(0,0,r,1.2*j+u,TAU-j*.55+u);
    c.strokeStyle=j ? p.mist : p.rim;
    c.lineWidth=.043+.035*(1-f);
    c.stroke();
  }
  if (t>0) for (const v of seeds.slice(0,43)) {
    const a=v.t+u*.25, r=1.13+f*(.5+v.a*4.1);
    c.globalAlpha=(.41+.51*v.b)*(1-smooth(.05,.55+v.d*.45,u));
    oval(c,r*cos(a),r*sin(a)+u*u*.6,v.r*(2.45-1.3*u),v.r*.69,
      v.d>.55 ? p.rim : p.middle,a);
  }
  c.restore();
}

function water(c,p,s,front) {
  // Start the splash as the muzzle reaches the surface.
  const t=(5-s.left)/s.glide;
  if (t<0) return;
  c.save();
  c.translate(s.end.x,s.end.y);
  const intensity=smooth(0,.21,t)*(1-smooth(DURATION-.46,DURATION,s.t));
  for (let j=0;j<6;j++) {
    const u=t-j*.184;
    if (u<0 || u>1.22) continue;
    const rad=1.45+8.78*u-1.55*u*u;
    c.globalAlpha=intensity*.69*(1-u/1.22);
    c.strokeStyle=j%2===1 ? p.mist : p.rim;
    c.lineWidth=.029+.055*(1-u/1.22);
    c.beginPath();
    c.ellipse(0,0,rad,rad*(.13+j*.008),0,front ? .02 : PI,front ? PI : TAU);
    c.stroke();
  }
  if (front) {
    for (let i=0;i<seeds.length;i++) {
      const v=seeds[i], f=(t-v.a*.96)*1.55;
      if (f<0 || f>1) continue;
      const d=i%2===0 ? 1 : -1;
      const x=d*(.21+.69*v.d+f*(1.5+4.7*v.b));
      const y=-4*f*(1-f)*(1.06+3.66*v.d)+.24*v.b;
      c.globalAlpha=intensity*(1-smooth(.49,.98,f))*(.32+.64*v.b);
      oval(c,x,y,v.r*(1+2.4*(1-f)),v.r,p.rim,d*(f-.5)*2.4);
    }
    // Broken brush marks and a foaming lip soften the line where the
    // reflected body cuts through the surface.
    for (let i=0;i<36;i++) {
      const v=seeds[i];
      c.globalAlpha=intensity*(.15+v.b*.38);
      const x=(v.a-.5)*6.3+.36*sin(t*12+v.t);
      const y=(v.b-.38)*.93+.11*sin(t*16+v.t);
      oval(c,x,y,.24+v.d*1.6,v.r*(1+.48*cos(v.t+t*5)),i%3 ? p.light : p.rim);
    }
  }
  c.restore();
}

function updraft(c,p,s) {
  if (s.age<.49) return;
  const a=smooth(.49,.92,s.age)*(1-smooth(DURATION-.75,DURATION,s.t));
  c.save();
  for (const v of seeds) {
    const k=(s.age-.49)*.60-v.a*.8;
    if (k<0 || k>1) continue;
    const angle=k*4.8+v.t;
    const x=s.end.x+(.35+v.b)*4.1*cos(angle)+(1-k)*2.5;
    const y=s.h*(.51-.66*k)+1.63*sin(angle);
    c.globalAlpha=a*sin(PI*k)*.76;
    oval(c,x,y,v.r*2.7,v.r*.68,v.a>.36 ? p.rim : p.middle,
      Math.atan2(2*cos(angle)-5,-5*sin(angle)));
  }
  c.restore();
}

function shimmer(c,p,s) {
  const {flight,bones}=s;
  if (!flight.reveal || s.age<0 || s.gild>1) return;
  const b=bones[Math.round(s.gild*(bones.length-1))];
  const spill=smooth(0,.1,s.delta);
  const x=mix(s.pearl.x,b.x,spill), y=mix(s.pearl.y,b.y,spill);
  c.save();
  aura(c,x,y,3.4*b.radius,"#ffe58a",.68*smooth(.015,.105,s.delta));
  for (const v of seeds.slice(0,24)) {
    const d=1+v.a*1.7;
    c.globalAlpha=.42+.54*v.b;
    oval(c,x+d*sin(v.t),y+d*cos(v.t),v.r*1.75,v.r,p.rim,-v.t);
  }
  c.restore();
}

// Short wakes follow the curve of each pearl. Keep the final stretch
// clean so the arrival at the mouth reads even in a crowded throw.
function wake(c,visit,s,p,item,point) {
  const age=s.t-item.start;
  if (age<.06 || s.t>item.hit) return;
  const steps=item.count>18 ? 3 : 7;
  c.save();
  c.strokeStyle=p.rim;
  c.lineCap="round";
  let prev=point;
  for (let i=1;i<=steps;i++) {
    const q=intakePoint(visit,s,item,false,s.t-.127*i/steps);
    if (!q) break;
    const k=1-i/(steps+1);
    c.globalAlpha=k*.26;
    c.lineWidth=.093*k+.018;
    c.beginPath();c.moveTo(prev.x,prev.y);c.lineTo(q.x,q.y);c.stroke();
    prev=q;
  }
  c.restore();
}

// A tapered wake breaks away from the open jaw. Sample its short history
// analytically so playback, seeking and slow devices trace the same arc.
function tossWake(c,visit,s,ink,aim) {
  const fade=smooth(TOSS_AT,TOSS_AT+.12,s.t)*(1-smooth(LAND_AT-.13,LAND_AT,s.t));
  if (!fade) return;
  c.save();
  c.lineCap="round";
  c.strokeStyle=ink.rim;
  let prev=s.pearl;
  for (let i=1;i<=12;i++) {
    const k=1-i/13;
    const q=visit.toss(s.t-.011*i,aim);
    c.globalAlpha=.39*k*fade;
    c.lineWidth=.035+.13*k;
    c.beginPath();
    c.moveTo(prev.x,prev.y);
    c.lineTo(q.x,q.y);
    c.stroke();
    prev=q;
  }
  c.restore();
}

// Paint one self-contained visit using the local CSS pixel origin.
export function drawEncounter(c,visit,t,paint,gold,stone,trail=false,intake=null,target=null) {
  if (t>=DURATION) return;
  // Only the tail remains. Skip the per-pearl work even for a large batch.
  if (visit.kind==="archive" && t>=LAND_AT) intake=null;
  let last;
  if (intake) for (const item of intake) if (!last || item.hit>=last.hit) last=item;
  const aim=target ?? visit.sink;
  const s=visit.sample(t,last?.hit,aim), {flight,bones,pearl,kind}=s;
  const gilded=gold && s.delta>=0 ? gold : paint;
  flight.reveal=gold;
  flight.gild=s.gild;

  c.save();
  c.scale(s.unit,s.unit);
  if (trail) {
    c.save();
    c.setLineDash([.18,.32]);
    c.strokeStyle=paint.rim+"8c";
    c.lineWidth=1.18/s.unit;
    c.beginPath();
    for (const p of visit.rail.points) c.lineTo(p.x,p.y);
    c.stroke();
    c.restore();
  }
  if (pearl.tossed) tossWake(c,visit,s,gilded,aim);
  if (kind==="dive") water(c,gilded,s,false);
  if (kind==="sky") updraft(c,gilded,s);
  impact(c,gilded,s,visit.socket);
  c.save();
  if (kind==="dive" && pearl.held) {
    c.beginPath();
    c.rect(-s.w,-s.h,3*s.w,s.h+s.end.y);
    c.clip();
  }
  // Keep the strongest light behind the muzzle. A much fainter reflection
  // crosses the entire face once both lips have closed over the stone.
  const light=paint.night ? "#ff9e49" : "#f58648";
  const drops=[];
  if (intake) {
    for (const item of intake) {
      const point=intakePoint(visit,s,item,item===last);
      if (!point) continue;
      if (intake.length>1) wake(c,visit,s,gilded,item,point);
      drops.push({...point,item});
    }
  } else if (pearl.visible) {
    drops.push({...pearl,alpha:1});
  }
  for (const {x,y,r,alpha} of drops) {
    const weight=1/Math.sqrt(drops.length);
    aura(c,x,y,r*(3.3+1.9*s.pulse*weight),light,(.37+.24*s.pulse)*alpha*weight);
  }
  if (s.tail>-8) {
    motes(c,paint,flight,bones);
    drawDragon(c,paint,flight,bones);
    shimmer(c,gilded,s);
  }
  for (const {x,y,r,alpha,item} of drops) {
    c.save();
    c.globalAlpha=alpha;
    stone(c,x,y,r,t,paint.night,item);
    c.restore();
  }
  if (drops.length && (!pearl.tossed || t<TOSS_AT+.08)) bite(c,paint,flight,bones);
  if (s.pulse>0 && pearl.visible && (!intake || s.delta>=0)) {
    aura(c,pearl.x,pearl.y,pearl.r*3.1,light,.13*s.pulse);
  }
  c.restore();
  if (kind==="dive") water(c,gilded,s,true);
  c.restore();
}
