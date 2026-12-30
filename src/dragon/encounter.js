import { clamp, mix, smooth, wrap } from "../core/math.js";
import {
  CATCH_HITSTOP_HOLD_SEC, CATCH_HITSTOP_RAMP_SEC, evalImpactSimAdvance,
  evalCatchRecoil, evalPearlPos, solvePearlTimeToY,
} from "../core/pearl-motion.js";
import { poseSpine, SPINE_LENGTH } from "./flight.js";
import { heading, muzzle } from "./grip.js";

const { atan2, cos, sin, hypot, min, max } = Math;
export const EXITS = ["sky", "archive", "dive"];
import { CONTACT, DURATION, TOSS_AT, LAND_AT } from "./timing.js";
export { CONTACT, DURATION, TOSS_AT, LAND_AT, HERO } from "./timing.js";
const lostTime = CATCH_HITSTOP_HOLD_SEC + .5*CATCH_HITSTOP_RAMP_SEC;

// A non-looping flight measured in arc length. The exact contact knot is
// distance zero. Continue the two end tangents outside the visible sheet.
function rail(start, approach, depart, follow=[]) {
  let length = 0;
  const points = [{x:start[0], y:start[1], s:0}];
  function add([ax,ay,bx,by,x,y]) {
    const a = points.at(-1);
    const n = Math.ceil(15*(hypot(ax-a.x,ay-a.y)+hypot(bx-ax,by-ay)+hypot(x-bx,y-by)));
    for (let i=1;i<=n;i++) {
      const t=i/n, u=1-t;
      const f=(p,q,r,s)=>u*u*u*p+3*t*u*u*q+3*t*t*u*r+t*t*t*s;
      const q=f(a.x,ax,bx,x), r=f(a.y,ay,by,y), last=points.at(-1);
      length += hypot(q-last.x,r-last.y);
      points.push({x:q,y:r,s:length});
    }
  }
  approach.forEach(add);
  const contact = length;
  depart.forEach(add);
  const turnEnd=length-contact;
  follow.forEach(add);
  function at(d) {
    const s = d+contact;
    let l=0, r=points.length-1;
    while (r-l>1) {
      const m=(l+r)>>1;
      if (points[m].s < s) l=m;
      else r=m;
    }
    const a=points[l], b=points[r], t=(s-a.s)/(b.s-a.s);
    return {x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)};
  }
  return {at, points, entry:contact, turnEnd, exit:length-contact, end:points.at(-1)};
}

// Keep the shallow upper-left sweep below the pearl's steeper arc.
function upperSweep(tx,ty,dx,dy,h) {
  return [[tx-dx,ty-dy,tx*.57,ty-.008*h,tx*.38,ty-.02*h],
          [tx*.19,ty-.032*h,0,.21*h,-4,.13*h]];
}

// World coordinates are measured in shoulder radii. Keep the same gestures
// on phones, wide paper and narrow comparison panels.
function course(kind, w, h, x, upper) {
  const reach = min(w*.35, h*.65, 16);
  if (kind==="archive") {
    const r = min(w*.285,h*.31,8.85), y=h*.455;
    const wide=clamp((x-r-6)/10);
    const edge=max(4.4,x-r*1.48-3.2*wide);
    // Keep the intake lane clear, then bank over the pearl. The last knot
    // of the turn is the toss. The spine follows a different path from the
    // pearl, peeling under it as the tail sweeps out of the frame.
    const landscape=smooth(.75,1.9,w/h);
    const tx=x+(upper ? .17 : .04)*r, ty=upper ? y-min(.15*h,1.24*r) : y-.73*r;
    const dx=upper ? .43*r : .56*r;
    const dy=upper ? min(.39*r,.079*h)*(1-.6*landscape) : -.115*r;
    // In landscape the tail can still be hanging across the throw.
    // Bring it in below that lane instead.
    const side=w>h*(upper ? 1 : 1.8);
    const entry=side ? [
      [edge*.43,y+.91*r,edge-.87*r,y+.05*r,edge,y+.21*r],
      [edge+.52*r,y+.306*r,x-r*1.14,y+r*.80,x-.51*r,y+r*.93],
    ] : [
      [x+.15*r-3.2*wide,y*.27,edge,y*.27,edge,y-.29*r],
      [edge,y+.35*r,x-r*1.14,y+r*.80,x-.51*r,y+r*.93],
    ];
    return {
      turn:TOSS_AT-CONTACT-lostTime,
      rail:rail(side ? [-9,y-.45*r] : [edge-8*wide,-10],entry,[
        [x+.23*r,y+1.083*r,x+r,y+.65*r,x+r,y],
        [x+r,y-.56*r,tx+dx,ty+dy,tx,ty],
      ],upper ? upperSweep(tx,ty,dx,dy,h) : [
        [tx-dx,ty-dy,tx-.65*r,h*.47,tx-.93*r,h*.63],
        [tx-1.21*r,h*.79,w*.23,h*.86,w*.13,h+4],
      ]),
    };
  }
  const r=reach;
  if (kind==="dive") {
    // Descend from the opposite side, then double back into the water.
    const y=h*.54;
    return {
      rail:rail([x+.81*r,-11],[
        [x+1.14*r,y-.38*r,x+1.00*r,y+.17*r,x+.62*r,y+.17*r],
        [x+.35*r,y+.17*r,x+.18*r,y+.12*r,x-.10*r,y],
      ],[
        [x-.38*r,y-.12*r,x-.81*r,y-.30*r,x-.84*r,y+.049*r],
        [x-.87*r,y+.398*r,x-.31*r,y+.22*r,x-.31*r,h*.855],
      ]),
    };
  }
  const y=h*.6;
  return {
    rail:rail([x-.72*r,h+12],[
      [x-1.12*r,y+.4*r,x-1.14*r,y-.25*r,x-.69*r,y-.25*r],
      [x-.33*r,y-.25*r,x-.21*r,y+.17*r,x+.11*r,y],
    ],[
      [x+.43*r,y-.17*r,x+.81*r,y-.08*r,x+.81*r,y-.46*r],
      [x+.81*r,y-.84*r,x-.11*r,y-.66*r,x+.12*r,-9],
    ]),
  };
}

// Integral of a smooth change in speed over the first `span` seconds.
function ramp(t,span) {
  if (t<=0) return 0;
  if (t>=span) return t-.5*span;
  const u=t/span;
  return t*u*u*(1-.5*u);
}

// Fit the turn once. The last part of the turn and the entire departure
// use one speed measured along the curve, including the offscreen plume.
function pace({rail,turn},length,entryTime) {
  const start=rail.entry*.17/entryTime;
  const end=rail.exit+SPINE_LENGTH*length+10;
  if (turn===undefined) {
    // Sky and dive carry the pearl all the way out after the bite.
    const ease=.65;
    const glide=(end-start*ease*.5)/(DURATION-CONTACT-lostTime-ease*.5);
    return {glide, distance:t=>start*t+(glide-start)*ramp(t,ease)};
  }
  const glide=(end-rail.turnEnd)/(DURATION-TOSS_AT);
  const coast=min(.24,.15*rail.turnEnd/glide);
  const span=turn-coast, arc=rail.turnEnd-glide*coast;
  // Short intercepts may have very little room to bank. Limit the
  // ramps so the middle of the turn always travels forward.
  const ease=min(span*.5,arc/(start+glide));
  const cruise=(arc-.5*ease*(start+glide))/(span-ease);
  return {glide, distance:t=>t>=span ? rail.turnEnd+glide*(t-turn)
    : start*t+(cruise-start)*ramp(t,ease)+(glide-cruise)*ramp(t-span+ease,ease)};
}

function travel(course, age) {
  const {rail} = course;
  if (age<0) {
    const s=clamp(-age/CONTACT);
    return -rail.entry*s*(.17+.83*s**.6);
  }
  return course.pace.distance(age);
}

// Reconstruct earlier poses on the flight path, even when seeking backwards.
// Only the current frame needs the full spine.
function helm(course, elapsed) {
  const delta = elapsed-CONTACT;
  const age = delta<0 ? delta : evalImpactSimAdvance(delta,CATCH_HITSTOP_HOLD_SEC,CATCH_HITSTOP_RAMP_SEC);
  const recoil = evalCatchRecoil(delta);
  const {rail} = course;
  const d=travel(course,age)-.26*recoil;
  const at = rail.at;
  const tangent=s=>{
    const a=at(s-.38), b=at(s+.38);
    return atan2(b.y-a.y,b.x-a.x);
  };
  const yaw = tangent(d);
  const time = age*1.53+1.7;
  const look=smooth(-.37,-.065,age)*(1-smooth(.015,.32,age));
  // Tuck the chin then lift the muzzle to cast the pearl off the lip.
  const toss=course.kind==="archive" ? elapsed-TOSS_AT : -10;
  const nod=-.10*smooth(-.25,-.13,toss)+.24*smooth(-.13,.012,toss)-.14*smooth(.012,.18,toss);
  const gaze=cos(yaw)*(-.27*look+.087*recoil)+nod;
  return {yaw,gaze,time,distance:d,tangent,age,delta,recoil};
}

function skeleton(course, elapsed, length, wave, lastHit=CONTACT) {
  const {rail, kind} = course;
  const {yaw,gaze,time,distance:d,tangent,age,delta,recoil}=helm(course,elapsed);
  const at=rail.at, head=at(d);
  const bank=clamp(wrap(tangent(d+1.4)-tangent(d-1.4))*.39,-.36,.36);
  // Keep the lips open for a whole breath. The small pulses settle into
  // a single firm bite on the last pearl, even for a very large throw.
  const sipping=lastHit>CONTACT ? .25+.14*sin(36*delta) : 0;
  const open=kind==="archive" ? smooth(TOSS_AT-.115,TOSS_AT,elapsed)*(1-smooth(TOSS_AT+.035,TOSS_AT+.18,elapsed)) : 0;
  const close=(1-open)*(sipping*smooth(0,.07,delta)+(1-sipping)*smooth(.004,.116,elapsed-lastHit));
  const flight = {
    yaw, bank, gaze, head, time, length, wave:wave*.78, distance:d,
    view:{rx:Infinity, ry:Infinity}, trace:{at:s=>at(d-s)},
    grip:{delta, recoil, close},
    past(seconds) {
      const prev=helm(course,elapsed-seconds);
      return {angle:heading(prev),distance:prev.distance};
    },
  };
  const bones = poseSpine(flight);
  flight.grip.anchor=muzzle(bones[0],flight);
  return {bones, flight, age, delta, left:rail.exit-d};
}

// Freeze the contact solution at construction. The free-fall path ends at
// the muzzle, including the head pitch and the gesture of looking up.
export function encounter({kind="archive", width, height, length=1, wave=1, flow=1, from=null,
  gravity=1500, pearlSize=34, target=null}) {
  const unit=min(width/28,height/20,Math.sqrt(width*height)/36,29);
  const w=width/unit, h=height/unit;
  const range=clamp(w*.5-15.6,0,w*.085);
  const centre=from ? w*.5+clamp(.69*(from.x/unit-w*.5),-range,range) : w*.5;
  const inset=min(32,width*.08,height*.13);
  const sink=target ?? {x:inset,y:width<=880 ? inset : height-inset};
  const route=course(kind,w,h,centre,sink.y<height*.5);
  const path={...route,kind,pace:pace(route,length,CONTACT)};
  const socket=skeleton(path,CONTACT,length,wave).flight.grip.anchor;
  // Sample the exact release pose once. Seeking and dropped frames must
  // never change which point on the muzzle the free pearl leaves from.
  const cast=kind==="archive" ? skeleton(path,TOSS_AT,length,wave).flight.grip.anchor : null;
  function toss(t,aim=sink) {
    const u=clamp((t-TOSS_AT)/(LAND_AT-TOSS_AT));
    const dx=aim.x/unit-cast.x, dy=aim.y/unit-cast.y;
    const bow=u*(1-u);
    const lift=dy<0 ? -dy*.84 : dy+min(.38*Math.abs(dx),cast.y*.85);
    return {x:cast.x+dx*(u+(dy<0 ? .74*(1-u) : .64)*bow),y:cast.y+dy*u-lift*bow,
      scale:1-.77*smooth(.83,1,u)};
  }
  const startX=from ? from.x : (socket.x+(kind==="dive" ? -1.85 : 1.85))*unit;
  const startY=from ? from.y : .105*height;
  const loft=startY-socket.y*unit+height*.055;
  const vy0=loft>0 ? -Math.sqrt(2*gravity*loft) : 24;
  const fall=min(CONTACT,solvePearlTimeToY(startY,vy0,gravity,socket.y*unit));
  const release=CONTACT-fall;
  const spec={startX,startY,gravity,vx:(socket.x*unit-startX)/fall,
    vy0:(socket.y*unit-startY)/fall-.5*gravity*fall};
  const radius=clamp(pearlSize/2/unit,.84,1.07);
  function sample(t,lastHit,aim=sink) {
    const state=skeleton(path,clamp(t,0,DURATION),length,wave,lastHit);
    const {flight,age,delta}=state;
    flight.flow=flow;
    const tossed=cast!==null && t>=TOSS_AT;
    const held=delta>=0 && !tossed;
    const p=evalPearlPos(spec,t-release);
    const a=flight.grip.anchor;
    const position=tossed ? toss(t,aim) : held ? a : {x:p.x/unit,y:p.y/unit};
    const scale=tossed ? position.scale : 1;
    const pearl={x:position.x,y:position.y,r:radius*scale,scale,tossed};
    // The pearl passes the waterline with its owner and never falls twice.
    const submerged=kind==="dive" && held && pearl.y-pearl.r>=path.rail.end.y;
    const done=t>=DURATION;
    const visible=!done && !submerged && (!tossed || t<LAND_AT) && (!held || pearl.y+pearl.r>-9);
    return {...state, pearl:{...pearl,held,visible}, done, t, kind, unit, w,h,
      tail:state.left+state.bones.at(-1).behind, end:path.rail.end, glide:path.pace.glide,
      pulse:1-smooth(.022,.32,Math.abs(delta)),
      gild:age<0 ? -1 : smooth(.07,.87,age)*1.19};
  }
  return {kind,unit,w,h,sample,rail:path.rail,spec,release,socket,sink,toss};
}
