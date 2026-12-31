import { clamp, mix, smooth, wrap } from "../core/math.js";
import { heading } from "./grip.js";

const { sin, cos, atan2, hypot, abs, PI } = Math;
export const TAU = 2 * PI;
export const JOINTS = 120;
export const SPINE_LENGTH = 46;
const TRACE_STEP = .16;
const TRACE_SIZE = 600;
const mod = (n, m) => (n % m + m) % m;
const distance = (a, b) => hypot(a.x - b.x, a.y - b.y);

// One world unit is a shoulder radius. The usable sheet excludes the controls.
export function sheet(width, height, top, bottom, today = false) {
  const room = Math.max(120, height - top - bottom);
  const unit = Math.min(width / 32, room / 20, Math.sqrt(width * room) / 35, 44);
  return {
    unit, x: width / 2, y: top + room / 2,
    rx: width / (2 * unit) - (today ? 3.35 : 4.5), ry: room / (2 * unit) - 3.6,
  };
}

// Periodic Catmull–Rom through the flight's turning points. Record distances
// so the bird's-eye speed stays independent of aspect ratio and knot spacing.
export function route(view, mode, today = false) {
  const portrait = view.ry > view.rx;
  const a = Math.max(view.rx, view.ry), b = Math.min(view.rx, view.ry);
  let knots, start = 0;
  if (mode === "curl") {
    const widen = smooth(1.95,1,a/b);
    const paper = today
      ? [[.02,.49],[.06,.18],[.19,.02],[.39,.035],[.60,.01],[.82,.05],
          [.95,.20],[.99,.54],[.93,.86],[.79,.98],[.56,.97],[.32,.99],[.10,.89]]
      : [[.01,.54],[.08,.21],[.20,.18],[.30,.52],[.39,.86],[.50,.88],
          [.60,.53],[.70,.12],[.82,.04],[.95,.24],[.99,.60],[.92,.88],
          [.81,.92],[.71,.66],[.58,.19],[.44,.05],[.31,.15],
          [.20+.09*widen,.70],[.10+.045*widen,.96],[.02,.85]];
    knots = paper.map(([x,y]) => [a*(2*x-1), b*(2*y-1)]);
    start = today ? 6 : 7;
  } else {
    knots = Array.from({length: 96}, (_, i) => {
      const t = i * TAU / 96;
      if (mode === "eight") return [a*.98*sin(t), b*.96*sin(2*t)];
      // Two different-sized turns, with the centre drifting between them.
      const radius = Math.min(b, 8.4) * (.78 + .20*cos(t - .6));
      const drift = Math.min((a - radius*1.14)*.66, .91*b, 7.35);
      return [drift*sin(t) + radius*1.14*cos(2*t), radius*sin(2*t)];
    });
    start = mode === "eight" ? 9 : 31;
  }
  const points = [];
  let length = 0, launch = 0;
  const knot = i => knots[mod(i, knots.length)];
  for (let i = 0; i < knots.length; i++) {
    const [p,q,r,s] = [knot(i-1),knot(i),knot(i+1),knot(i+2)];
    const steps = Math.max(8, Math.ceil(hypot(r[0]-q[0], r[1]-q[1]) * 6));
    for (let j = 0; j < steps; j++) {
      const t = j / steps;
      const dim = k => q[k] + .5*t*(r[k]-p[k] + t*(2*p[k]-5*q[k]+4*r[k]-s[k]
        + t*(3*(q[k]-r[k])+s[k]-p[k])));
      const x = dim(0), y = dim(1);
      const point = portrait ? {x: y, y: -x} : {x,y};
      if (points.length) length += distance(point, points.at(-1));
      if (i === start && j === 0) launch = length;
      points.push({...point, s: length});
    }
  }
  length += distance(points[0], points.at(-1));
  points.push({...points[0], s: length});
  function at(s) {
    s = mod(s, length);
    let lo = 0, hi = points.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (points[mid].s < s) lo = mid;
      else hi = mid;
    }
    const l = points[lo], r = points[hi], k = (s-l.s)/(r.s-l.s);
    return {x: mix(l.x,r.x,k), y: mix(l.y,r.y,k)};
  }
  return {at, length, launch, points};
}

// Re-sample the actual flight by distance, not by frame count. Coasting and
// diving therefore take the same amount of body around a corner.
class Trace {
  constructor(track, s) {
    this.nodes = Array.from({length:TRACE_SIZE}, (_,i) => track.at(s-i*TRACE_STEP));
    this.first = 0;
    this.slack = 0;
  }
  record(from, to) {
    const travel = distance(from, to);
    for (let d = TRACE_STEP-this.slack; d <= travel; d += TRACE_STEP) {
      this.first = mod(this.first-1, TRACE_SIZE);
      const p = this.nodes[this.first];
      p.x = mix(from.x, to.x, d/travel);
      p.y = mix(from.y, to.y, d/travel);
    }
    this.slack = (this.slack + travel) % TRACE_STEP;
  }
  at(s, head) {
    if (s < this.slack) {
      const p = this.nodes[this.first];
      return {x:mix(head.x,p.x,s/this.slack), y:mix(head.y,p.y,s/this.slack)};
    }
    const f = (s-this.slack)/TRACE_STEP, i = Math.floor(f);
    const l = this.nodes[(this.first+i)%TRACE_SIZE];
    const r = this.nodes[(this.first+i+1)%TRACE_SIZE];
    return {x:mix(l.x,r.x,f-i), y:mix(l.y,r.y,f-i)};
  }
}

export class Flight {
  constructor(view, mode = "curl", today = false) {
    this.view = view;
    this.mode = mode;
    this.today = today;
    this.track = route(view, mode, today);
    this.s = this.track.launch;
    this.head = this.track.at(this.s);
    const ahead = this.track.at(this.s + .2);
    this.yaw = atan2(ahead.y-this.head.y, ahead.x-this.head.x);
    this.trace = new Trace(this.track, this.s);
    this.pearl = this.track.at(this.s+5.4);
    this.time = this.curve = this.bank = 0;
    this.gaze = .1;
    this.wave = this.length = this.flow = 1;
    this.speed = 6;
    this.guide = null;
    this.release = 0;
    this.distance = 0;
    this.history = [{time:0,angle:heading(this),distance:0}];
  }

  // The spine records travel. The free ends of the whiskers also need
  // elapsed time and the direction the eyes were following on each turn.
  past(seconds) {
    const t=this.time-seconds, h=this.history;
    if (t<=h[0].time) return h[0];
    let l=0, r=h.length-1;
    while (r-l>1) {
      const mid=(l+r)>>1;
      if (h[mid].time<t) l=mid;
      else r=mid;
    }
    const a=h[l], b=h[r], k=(t-a.time)/(b.time-a.time);
    return {angle:a.angle+wrap(b.angle-a.angle)*k,distance:mix(a.distance,b.distance,k)};
  }

  // Join a new course from the current pose. A heading penalty keeps the
  // dragon on the intended branch when it crosses its own wake.
  redirect(mode = this.mode, today = this.today) {
    this.guide = null;
    this.today = today;
    this.mode = mode;
    this.track = route(this.view, mode, today);
    let min = Infinity;
    for (const p of this.track.points) {
      const q = this.track.at(p.s+2);
      const dot = (q.x-p.x)*cos(this.yaw)+(q.y-p.y)*sin(this.yaw);
      const score = distance(p, this.head) - 1.7*dot;
      if (score < min) { min = score; this.s = p.s; }
    }
  }

  lead(x, y) {
    const {rx, ry} = this.view;
    x = clamp(x, -rx-2.6, rx+2.6);
    y = clamp(y, -ry-2.7, ry+2.7);
    const angle = atan2(y-this.head.y, x-this.head.x);
    const turn = wrap(angle-this.yaw);
    if (!this.guide) this.orbit = turn < 0 ? -1 : 1;
    else if (hypot(x-this.head.x, y-this.head.y) > 9.5 && abs(turn) > .45) this.orbit = turn < 0 ? -1 : 1;
    this.guide = {x,y};
    this.pearl = {x,y};
    this.release = Infinity;
  }

  letGo() {
    if (this.guide) this.release = this.time + Math.max(3.8,1.9 + distance(this.head,this.guide)/8.5);
  }

  advance(seconds) {
    const n = Math.ceil(seconds * 120);
    for (let i = 0; i < n; i++) this.step(seconds / n);
  }

  step(dt) {
    this.time += dt;
    const {time:t, head, yaw, view, track} = this;
    if (this.guide && t >= this.release &&
        (distance(this.guide,head) < 7 || t > this.release+3.4)) this.redirect();
    const pulse = .52 + .29*sin(.91*t-.4) + .19*sin(1.89*t+1);
    let target, cruise = 5.0 + 2.65*pulse;
    if (this.guide) {
      // Approach along a tangent, then wind around a held pearl. A slowly
      // changing radius gives the following coil room to pass inside the first.
      const space = Math.min(view.rx-abs(this.guide.x),view.ry-abs(this.guide.y));
      const maxR = Math.max(2.6, Math.min(view.rx, view.ry) * .78);
      const radius = Math.min(5.8 + 1.38*sin(t*.76), 3.6+4*smooth(-2,7,space), maxR);
      // Keep the centre of a bank far enough inboard to finish the circle
      // when the user leads the dragon all the way to a corner.
      const limX = Math.max(0, view.rx-radius), limY = Math.max(0, view.ry-radius);
      const cx = clamp(this.guide.x,-limX,limX);
      const cy = clamp(this.guide.y,-limY,limY);
      const d = hypot(cx-head.x,cy-head.y);
      const bearing = atan2(cy-head.y,cx-head.x);
      const tangent = bearing + this.orbit * Math.max(.66,Math.acos(clamp(radius/Math.max(.1,d))));
      const r = radius * (1 - smooth(7,18,d));
      target = {x:cx - r*cos(tangent), y:cy - r*sin(tangent)};
      cruise *= .78 + .9*smooth(4,18,d);
    } else {
      const near = track.at(this.s), ahead = track.at(this.s + .5);
      const along = ((head.x-near.x)*(ahead.x-near.x)+(head.y-near.y)*(ahead.y-near.y))*2;
      const alignment = 2*((ahead.x-near.x)*cos(yaw)+(ahead.y-near.y)*sin(yaw));
      const rate = this.speed * Math.max(0,alignment) + 4*along;
      // Keep the target moving forward through a crossing even if the head
      // must detour around a margin before rejoining the line.
      const floor = this.speed*.26*smooth(6,2,distance(near,head));
      this.s = mod(this.s + clamp(rate,floor,12)*dt, track.length);
      target = track.at(this.s + 2.65);
    }
    // Anticipate the boundary with enough room to bank, even if the pearl
    // has been dragged into a corner.
    const dx = cos(yaw), dy = sin(yaw);
    const px = head.x + 3.2*dx, py = head.y + 3.2*dy;
    const wallX = smooth(view.rx, view.rx+3, abs(px));
    const wallY = smooth(view.ry, view.ry+3, abs(py));
    const tx = target.x - head.x, ty = target.y - head.y;
    const inv = 1/Math.max(.001,hypot(tx,ty));
    const angle = atan2(ty*inv - 1.8*wallY*Math.sign(py), tx*inv - 1.8*wallX*Math.sign(px));
    const err = wrap(angle-yaw);
    const k = 2 * sin(clamp(err,-PI/2,PI/2)) / clamp(1/inv,1.8,4.4);
    const limit = .34 + .10*Math.max(wallX,wallY);
    // If a sudden reversal leaves little room to manoeuvre, compare the
    // extremities of both turning circles, allowing for steering inertia.
    // Once committed, favour the current bank rather than alternate turns.
    const lag = this.speed/13;
    const clearance = sign => Math.min(
      view.rx - Math.sign(dx)*head.x - lag*abs(dx) - (1-sign*dy*Math.sign(dx))/.42,
      view.ry - Math.sign(dy)*head.y - lag*abs(dy) - (1+sign*dx*Math.sign(dy))/.42,
    );
    const cw = clearance(1), ccw = clearance(-1);
    const bank = cw-ccw + this.curve*.7 + k*.1 > 0 ? 1 : -1;
    const steer = mix(clamp(k,-limit,limit),bank*.42,smooth(.6,-.04,Math.max(cw,ccw)));
    this.curve += (steer-this.curve) * (1-Math.exp(-dt*13));
    this.bank += (this.curve-this.bank)*(1-Math.exp(-dt*5));
    this.speed += (cruise*(1-.24*abs(this.curve)/limit)-this.speed) * (1-Math.exp(-dt*3));
    const travel = this.speed*dt;
    const turn = this.curve*travel;
    this.yaw = wrap(yaw+turn);
    this.head = {x:head.x + travel*cos(yaw+turn*.5), y:head.y + travel*sin(yaw+turn*.5)};
    this.trace.record(head, this.head);
    if (!this.guide) {
      const a = this.yaw + this.curve*2.3 + .07*sin(2*t);
      const reach = 5.7 + .65*sin(1.5*t);
      const approach = 1-Math.exp(-dt*7);
      this.pearl.x = mix(this.pearl.x,clamp(head.x+reach*cos(a),-view.rx-2.8,view.rx+2.8),approach);
      this.pearl.y = mix(this.pearl.y,clamp(head.y+reach*sin(a),-view.ry-2,view.ry+2),approach);
    }
    const look = atan2(this.pearl.y-head.y,this.pearl.x-head.x)-this.yaw;
    this.gaze += (.42*sin(look)-this.gaze)*(1-Math.exp(-dt*9));
    this.distance+=travel;
    this.history.push({time:t,angle:heading(this),distance:this.distance});
    while (this.history[1].time<t-1.35) this.history.shift();
  }

  pose() {
    return poseSpine(this);
  }
}

// Both a free flight and a single pearl catch provide positions measured
// backwards along the route. The same rig can therefore be played or scrubbed.
export function poseSpine({time:t, trace, head, wave, length:scale, bank}) {
  const length = SPINE_LENGTH * scale;
  const path = [];
  let arc = 0;
  // A lateral wave and a slower lift propagate independently. Keep the
  // neck stable and let the last third of the spine swing freely.
  for (let i = 0; arc < length && i < TRACE_SIZE-4; i++) {
    const s = i * TRACE_STEP, f = s / length;
    const p = trace.at(s,head), q = trace.at(s+.4,head);
    const a = atan2(p.y-q.y,p.x-q.x);
    const w = s*.335 - 2.77*t;
    const amplitude = wave * (.72+.25*sin(s*.27-t)) * smooth(0,5,s);
    const swing = amplitude * (sin(w) + .8*smooth(.65,1,f)*sin(1.81*w+1.2*t));
    const sway = 1.34*Math.tanh(swing/1.34);
    p.x -= sin(a)*sway;
    p.y += cos(a)*sway;
    p.z = 1.23*sin(s*.225-2.04*t+.75) + .38*sin(w+.4);
    if (i) {
      const prev = path[i-1];
      arc += hypot(p.x-prev.x, p.y-prev.y, p.z-prev.z);
    }
    path.push({...p,arc,s});
  }
  // Fit equally spaced bones in 3D, retaining foreshortening on dives.
  const bones = [];
  let j = 1;
  for (let i = 0; i <= JOINTS; i++) {
    const u = i/JOINTS, s = u*length;
    while (j < path.length-1 && path[j].arc < s) j++;
    const p = path[j-1], q = path[j], k = (s-p.arc)/(q.arc-p.arc);
    const z = mix(p.z,q.z,k);
    const girth = .75 + .32*smooth(0,.19,u) - .19*smooth(.22,.47,u) + .09*smooth(.50,.63,u);
    const radius = girth * (1-.88*smooth(.64,1.025,u)) * (1+.079*z);
    bones.push({x:mix(p.x,q.x,k), y:mix(p.y,q.y,k), z, radius, u, behind:mix(p.s,q.s,k)});
  }
  for (let i = 0; i <= JOINTS; i++) {
    const p = bones[Math.max(i-2,0)], q = bones[Math.min(i+2,JOINTS)], b = bones[i];
    b.angle = atan2(p.y-q.y,p.x-q.x);
    b.pitch = atan2(p.z-q.z,distance(p,q));
    b.roll = .44*sin(b.u*12.4-2.33*t) + .16*sin(b.u*21-1.1*t) + .7*bank*(1-b.u);
  }
  return bones;
}
