import { smooth } from "../core/math.js";
import { Paper } from "../core/paper-brush.js";

const {sin,cos,abs}=Math;

export function heading({yaw,gaze,time}) {
  return yaw+gaze+.043*sin(2.7*time);
}

// Both the ballistic solver and painter use this point at the end of the
// muzzle. It moves with the nod, banking and the opening of the jaw.
export function muzzle(b,flight) {
  const grip=flight.grip;
  const angle=heading(flight);
  const size=1+.065*b.z;
  const sx=size*(1-.13*abs(b.pitch));
  const reach=3.95-.22*(grip?.close ?? 0);
  return {angle,sx,sy:size,reach,x:b.x+reach*sx*cos(angle),y:b.y+reach*sx*sin(angle)};
}

// Use a small reusable sheet in head coordinates. A feathered tide line
// travels from the pearl through the jaws, the brow and finally the mane.
const sheets=new Map();
export function paintHead(c,paint,flight,nose,draw,lipOnly=false) {
  const gold=flight.reveal;
  if (!gold || flight.grip.delta<=0) return draw(c,paint);
  const spill=16*smooth(0,.235,flight.grip.delta);
  if (spill>=(lipOnly ? 3 : 16)) return draw(c,gold);
  // Match the working sheet to the size of the on-screen dragon. The lip
  // crosses the edge of the pearl in a much smaller patch than the mane.
  const matrix=c.getTransform();
  const unit=Math.min(32,Math.max(8,Math.round(Math.hypot(matrix.c,matrix.d)/8)*8));
  const [left,top,w,h]=lipOnly ? [1,-2,4,4] : [-11,-12,16,24];
  const key=lipOnly ? -unit : unit;
  if (!sheets.has(key)) sheets.set(key,Paper.canvas(unit*w,unit*h).getContext("2d"));
  const wash=sheets.get(key);
  const x=nose.reach;
  const mask=wash.createRadialGradient(x,0,Math.max(0,spill-1),x,0,spill+1);
  mask.addColorStop(0,"#000");
  mask.addColorStop(1,"#0000");
  for (const ink of [paint,gold]) {
    wash.save();
    wash.setTransform(unit,0,0,unit,-unit*left,-unit*top);
    wash.clearRect(left,top,w,h);
    wash.save();
    draw(wash,ink);
    wash.restore();
    wash.globalCompositeOperation=ink===paint ? "destination-out" : "destination-in";
    wash.fillStyle=mask;
    wash.fillRect(left,top,w,h);
    wash.restore();
    c.drawImage(wash.canvas,left,top,w,h);
  }
}

// The stone sits behind the lip, with a small overlap along its near edge.
export function bite(c,paint,flight,bones) {
  const {delta,close}=flight.grip;
  if (delta<-.055) return;
  const b=bones[0], nose=muzzle(b,flight);
  c.save();
  c.translate(b.x,b.y);
  c.rotate(nose.angle);
  c.scale(nose.sx,nose.sy);
  const opening=1-close;
  const alpha=smooth(-.055,0,delta);
  paintHead(c,paint,flight,nose,(ctx,p)=>lip(ctx,p,opening,alpha),true);
  c.restore();
}

function lip(c,p,opening,alpha) {
  for (const side of [-1,1]) {
    c.save();
    c.scale(1,side);
    c.translate(2.8,.38);
    c.rotate(.46*opening);
    c.globalAlpha=alpha;
    // Little tapered canines curl over the rim, leaving the core clear.
    c.beginPath();
    c.moveTo(-.12,-.18);
    c.bezierCurveTo(.26,-.06,.54,.23,.96,.13);
    c.bezierCurveTo(.66,.37,.18,.28,-.08,.08);
    const edge=c.createLinearGradient(0,0,.91,.19);
    edge.addColorStop(0,p.middle);
    edge.addColorStop(.46,p.cream);
    edge.addColorStop(1,p.light);
    c.fillStyle=edge;
    c.fill();
    c.globalAlpha=alpha*.68;
    c.lineWidth=.032;
    c.strokeStyle=p.deep;
    c.stroke();
    c.restore();
  }
  c.beginPath();
  c.ellipse(3.1,0,.66,.77,0,0,Math.PI*2);
  c.clip();
  c.globalAlpha=alpha;
  c.drawImage(p.head,-4.13,-2.91,7.45,7.45*p.head.height/p.head.width);
}
