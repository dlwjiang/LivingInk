import { clamp, ik, mix, smooth, wrap } from "../core/math.js";
import { JOINTS, TAU } from "./flight.js";

import { head } from "./head-paint.js";
import { paintWash, washArm } from "./brush-dragon.js";

const { sin, cos, atan2, hypot, PI } = Math;

// A tapered brush mark. Offset the two sides of a cubic along its normal.
function lock(c, color, width, x,y, a,b, d,e, u,v) {
  const start = atan2(b-y,a-x), mid = atan2(e-y,d-x), end = atan2(v-b,u-a);
  const sx = sin(start)*width*.34, sy = cos(start)*width*.34;
  const ax = sin(mid)*width*.84, ay = cos(mid)*width*.84;
  const dx = sin(end)*width*.26, dy = cos(end)*width*.26;
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x-sx,y+sy);
  c.bezierCurveTo(a-ax,b+ay,d-dx,e+dy,u,v);
  c.bezierCurveTo(d+dx,e-dy,a+ax,b-ay,x+sx,y-sy);
  c.fill();
}

// Overlapping scale rows wrap around the muscles. Each bone has a curved
// silhouette, with a continuous joint hidden by the elbow tuft.
function arm(c, p, x, y, u, v, r1, r2, bow) {
  c.save();
  c.translate(x,y);
  c.rotate(atan2(v-y,u-x));
  const len = hypot(u-x,v-y), step = len/9;
  if (p.brush) washArm(c,p,len,r1,r2,bow);
  else for (let i=8;i>=0;i--) {
    const s = i/9, r = mix(r1,r2,s) * (1+.27*sin(PI*s*1.35));
    c.save();
    c.translate(len*s,bow*sin(PI*s));
    c.rotate(PI+atan2(bow*PI*cos(PI*s),len));
    c.drawImage(p.ranks[i*3%24],-2*step,-1.1*r,step*176/48,2.2*r);
    c.restore();
  }
  c.globalAlpha = .37;
  lock(c,p.light,.14, 0,-r1*.53, len*.36,bow-r1*.66, len*.75,bow-r2, len,-r2*.44);
  c.restore();
}

// Studio uses these same joints for its guides and the moving brush tip.
export function legPose(b,time,bank,rear,side) {
  const size=(rear ? .92 : .98)*(1+b.z*.055);
  const sy=side*size*(1-.39*Math.max(0,side*(b.roll+bank)));
  const stride=time*1.82+(rear ? 2.65 : 0)+side*1.16;
  const reach=.5+.5*sin(stride);
  const roll=clamp(side*bank*1.6,-.32,.32);
  const root=[0,.62];
  const wrist=rear
    ? [-1.48-.74*reach,2.14-.49*reach-roll]
    : [-.09+1.08*reach,2.16+.27*reach-roll];
  const elbow=ik(root,wrist,1.49,1.35,rear ? -1 : 1);
  const angle=(rear ? 2.64 : .27) + .37*sin(stride-.59) + .31*bank;
  return {size,sy,stride,root,wrist,elbow,angle};
}

export function legs(c,p,b,time,bank,rear,only,progress=1) {
  for (const side of [-1,1]) {
    if(only && side!==only) continue;
    c.save();
    c.translate(b.x,b.y);
    c.rotate(b.angle);
    const {size,sy,stride,root,wrist,elbow,angle}=legPose(b,time,bank,rear,side);
    c.scale(size,sy);
    if(progress<1){
      c.beginPath();
      c.arc(...root,4.65*progress,0,TAU);
      c.clip();
    }
    const [ex,ey] = elbow;
    arm(c,p,...root,...elbow,.5,.31,.13);
    arm(c,p,...elbow,...wrist,.355,.215,-.12);
    for (let i=0; i<8; i+=p.brush ? 3 : 1) {
      if (p.brush) c.globalAlpha=.54;
      const v = .095*i;
      const end = -1.26-.82*sin(i*1.8)**2;
      lock(c,[p.deep,p.middle,p.shadow,p.gold][i%4],i%4===3 ? .039 : .235,
        ex+.14,ey-.29+v,ex-.5,ey+.46-v,ex-1.06,ey-.48+v,
        ex+end+.19*sin(stride),ey+.14+.49*sin(stride*.9+i*.7));
    }
    c.globalAlpha=1;
    c.translate(...wrist);
    c.rotate(angle);
    c.scale(1,rear ? -1 : 1);
    const img = rear ? p.hindpaw : p.forepaw;
    const w = rear ? 1.90 : 1.98, h = w*img.height/img.width;
    c.drawImage(img,-.48,-h*.50,w,h);
    c.restore();
  }
}

export function tail(c, p, last, time,progress=1) {
  c.save();
  c.translate(last.x,last.y);
  c.rotate(last.angle + .24*sin(time*3.47) + .14*last.roll);
  const flick = sin(time*3.47-.6);
  c.scale(1+.03*last.z,.85+.16*flick);
  if(progress<1){
    c.beginPath();
    c.rect(1.1-7.4*progress,-4,7.4*progress,8);
    c.clip();
  }
  if (p.brush) c.globalAlpha=.54;
  for (const side of [-1,1]) {
    lock(c,p.rim,.069,.4,0,-1.54,side*.5,-3.3,side*1.25,-6.24,side*1.21+flick*.87);
    lock(c,p.middle,.135,0,0,-2,side*.5,-4.82,side*2.8,-5.42,side*.9+.32*flick);
  }
  c.globalAlpha=1;
  c.drawImage(p.plume,-4.55,-1.13,5.64,3.1);
  c.restore();
}

// A broken dorsal ridge. The roots follow the rolling surface of the spine
// while the tips stream in the direction of the next bones.
function fringe(c,p,b,i,t) {
  const r = b.radius;
  const rise = .15 + .23*cos(i*1.73)**2 + .48*smooth(.23,.05,b.u);
  const ripple = sin(i*.23-t*3.15);
  const y = sin(b.roll)*r;
  const len = (1.4 + rise*1.85) * r;
  const s = sin(b.roll + .22*ripple);
  lock(c,i%3 ? p.shadow : p.deep,.26*r,.32*r,y,
    -.49*r,y+s*r, -.95*r,y+s*r+rise*r*.67, -len,y+(s*.77+rise*.35)*r);
  lock(c,i%3 ? p.gold : p.light,.044*r,.15*r,y,
    -.46*r,y+s*r*.86, -1.15*r,y+s*r+.08*r, -len,y+(s*.77+rise*.35)*r);
}

export function drawDragon(c,p,flight,bones) {
  tail(c,flight.reveal && flight.gild>=1 ? flight.reveal : p,bones[JOINTS],flight.time);
  body(c,p,flight,bones);
  head(c,p,bones,flight);
}

// On a live frame each leg meets its scale rank in depth order. Studio
// paints the limbs separately before following the spine up to the head.
export function body(c,p,flight,bones,progress=1,withLegs=true) {
  const t = flight.time;
  const skin=flight.reveal || p;
  // The sumi layer is made of continuous brushstrokes. As the pearl
  // lights up, the gold scales replace these passes from muzzle to tail.
  const boundary=p.brush ? (flight.reveal ? Math.floor(flight.gild*JOINTS) : -1) : JOINTS;
  const first=Math.round((1-progress)*JOINTS);
  if (p.brush && boundary<JOINTS) {
    if (withLegs) for (const i of [75,22]) {
      if (i>boundary) legs(c,p,bones[i],t,flight.bank,i===75);
    }
    paintWash(c,p,bones,Math.max(first,boundary-1),flight);
  }
  for (let i=Math.min(JOINTS,boundary); i>=first; i--) {
    const b = bones[i], r = b.radius;
    if (r<.001) continue;
    if (withLegs && (i===22 || i===75)) legs(c,skin,b,t,flight.bank,i===75);
    const next = bones[i===0 ? 1 : i-1];
    const step = hypot(b.x-next.x,b.y-next.y);
    c.save();
    c.translate(b.x,b.y);
    c.rotate(b.angle);
    if (i%2 === 0) {
      const h = .21 + .16*cos(i*4.3)+.1*sin(i*.31-t*3);
      for (const side of [-1,1]) {
        const lift = .12+.88*smooth(-.33,.42,side*b.roll);
        lock(c,i%6 ? skin.middle : skin.gold,.155*r*lift, .03,side*.69*r,
          -.4*r,side*r*(1+h*lift), -.82*r,side*r, -1.37*r,side*r*(.94+(.09+h)*lift));
      }
    }
    const rank = skin.ranks[(i*7+Math.floor(i/24)*2)%skin.ranks.length];
    c.drawImage(rank,-2*step,-1.1*r,step*176/48,2.2*r);
    if (i%2 === 0) fringe(c,skin,b,i,t);
    if (skin.ink==="gold") gild(c,skin,b,i,t,flight);
    c.restore();
  }
}

export function motes(c,p,flight,bones) {
  const t = flight.time;
  c.save();
  for (const v of p.flecks) {
    const phase=v.s+.085*t;
    const s=phase-Math.floor(phase);
    const i = Math.floor(JOINTS*s);
    const b = bones[i], next = bones[i+1], f = JOINTS*s-i;
    const angle = b.angle + wrap(next.angle-b.angle)*f;
    const lateral = (v.drift*4.7+sin(v.phase+1.35*t))*(.86+s*.44);
    const x = mix(b.x,next.x,f) - lateral*sin(angle) + .62*cos(t+v.phase);
    const y = mix(b.y,next.y,f) + lateral*cos(angle) + .55*sin(t*.83+v.phase);
    const ink=flight.reveal && b.u<=flight.gild ? flight.reveal : p;
    c.fillStyle = v.drift > 0 ? ink.rim : ink.mist;
    c.globalAlpha = (.32+.27*sin(v.phase+1.65*t))*sin(PI*s);
    c.beginPath();
    c.ellipse(x,y,v.radius*1.3,v.radius,b.angle,0,TAU);
    c.fill();
  }
  c.restore();
}

// Light travels over the ridges as the spine rolls. The position of each
// flake is attached to a scale so it stays still when playback is paused.
function gild(c,p,b,i,t,flight) {
  const r=b.radius;
  const d=b.u;
  const flash=flight.reveal ? 1-smooth(.01,.12,Math.abs(d-flight.gild)) : 0;
  const gleam=Math.max(0,cos(12*b.u-4.8*t+.67*b.roll))**7;
  const shine=Math.max(flash,gleam);
  const y=r*(.54*sin(b.roll+i*1.62)-.12);
  c.globalAlpha=.16+.77*shine;
  lock(c,p.cream,.22*r,.29*r,y,-.13*r,y-.07*r,-.54*r,y+.1*r,-.98*r,y+.04*r);
  if (i%4 || shine<.12) return;
  c.translate(0,y);
  c.rotate(-b.angle+.23);
  const a=(.10+.35*shine)*r;
  c.scale(a*.73,a);
  c.globalAlpha=shine*.93;
  c.fillStyle="#fffde5";
  c.beginPath();
  c.moveTo(0,-1);
  for (let j=0;j<4;j++) {
    c.quadraticCurveTo(.075,-.075,1,0);
    c.rotate(PI/2);
  }
  c.fill();
}
