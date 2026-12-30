import { smooth } from "../core/math.js";
import { TAU } from "./flight.js";
import { muzzle, paintHead } from "./grip.js";
import { headFlow } from "./head-flow.js";

const { sin, cos, PI }=Math;

// Follow both banks of a filament. The short quadratic arcs keep a fine
// edge continuous through tight curls, even in the close-up view.
function stroke(c,points,color,opacity,width,offset=0,split=0) {
  c.beginPath();
  for (const side of [-1,1]) {
    let px,py;
    for (let j=0;j<points.length;j++) {
      const b=points[side<0 ? j : points.length-1-j];
      const f=b.r*(side*width+offset)+split*sin(PI*b.u);
      const x=b.x+b.nx*f, y=b.y+b.ny*f;
      if (j===0) c.lineTo(x,y);
      else c.quadraticCurveTo(px,py,(px+x)*.5,(py+y)*.5);
      px=x; py=y;
    }
    c.lineTo(px,py);
  }
  c.fillStyle=color;
  c.globalAlpha=opacity;
  c.fill();
}

// Pack ragged impressions into each wet stroke. Align the grain with
// its own moving bristles and change the pressure along the length.
function wash(c,marks,line,alpha,width,stride,seed=0) {
  const step=Math.hypot(line[1].x-line[0].x,line[1].y-line[0].y);
  for (let i=Math.ceil(stride/2);i<line.length-1;i+=stride) {
    const b=line[i], r=b.r*width;
    // A long straight impression cuts across a curl. Shorten the brush
    // until the curve leaves its tangent by less than one stroke radius.
    const bend=Math.abs(b.angle-line[i-1].angle);
    const length=Math.min(1.21*stride*step+.29*r,Math.sqrt(1.8*r*step/(.001+bend)));
    c.save();
    c.transform(b.ny,-b.nx,b.nx,b.ny,b.x,b.y);
    c.globalAlpha=alpha*(.82+.18*cos(seed+1.35*i));
    c.drawImage(marks[seed++%4],-length,-r,length*2,r*2);
    c.restore();
  }
}

function drop(c,b,ink,alpha,r,d,side) {
  const x=b.x-cos(b.angle)*d, y=b.y+sin(b.angle)*d;
  c.fillStyle=ink;
  c.globalAlpha=alpha;
  c.beginPath();
  c.ellipse(x,y+side*d*d*.16,r*1.58,r,-b.angle,0,TAU);
  c.fill();
}

// A travelling bead thickens the wet stroke, then pulls away from its tip.
function pool(u,time) {
  const progress=time-Math.floor(time);
  return Math.exp(-(((u-progress*1.59)/.062)**2));
}

function gather(c,p,line,phase,r) {
  const u=phase-Math.floor(phase);
  const tip=line.at(-1);
  const pressure=smooth(.54,.65,u)*(1-smooth(.75,1,u));
  const drift=smooth(.66,1,u);
  drop(c,tip,p.rim,.69*pressure,r*pressure,drift*1.35,1);
  if (u>.66) drop(c,tip,p.middle,.48*pressure*drift,r*.49,drift*1.86,-1);
}

function whisker(c,p,line,side,motion) {
  const {t,phase}=motion;
  const tide=t*.71+side*.31;
  for (const b of line) {
    const flow=sin(phase-13*b.u+side)+.47*sin(b.u*17+1.2);
    const bead=.044*pool(b.u,tide)*sin(PI*b.u);
    b.r=((.053+.024*flow)*(1-b.u)**.52+bead)*smooth(0,.08,b.u);
  }
  if (!motion.small) stroke(c,line,p.cream,.32,1.65);
  stroke(c,line,p.deep,.83,motion.small ? .98 : .76,-.17);
  if (!motion.small) wash(c,p.nibs[0],line,.49,1.61,2);
  stroke(c,line,p.brush ? p.middle : p.gold,.7,.34,.58);
  // Split off into a shorter, fine brush hair beside the muzzle.
  const echo=line.slice(0,19).map((b,i)=>({...b,u:i/18,r:b.r*(1-smooth(.04,.41,b.u))}));
  stroke(c,echo,p.rim,.61,.48,-side*.27,-side*(.28+.12*sin(t*3.34+side)));
  gather(c,p,line,tide,.086);
}

function horn(c,p,line,side,phase,tide,fork,small) {
  const ink=p.brush;
  for (let i=0;i<line.length;i++) {
    const b=line[i],u=b.u;
    const load=.93+.32*sin(9*u-phase*.8)+.094*cos(2.48*i);
    const rise=fork ? smooth(-.08,.18,u) : smooth(0,.19,u);
    const bead=fork ? 0 : .10*pool(u,tide)*sin(PI*u);
    b.r=(fork ? .13 : .246)*(1-u)**.68*load*rise+bead;
  }
  // Wash out a narrow reserve and lay a darker edge into it. Light can
  // pass between the bristles where the antlers curl away from the face.
  stroke(c,line,p.cream,.52,1.08);
  if (!small && !fork) wash(c,p.nibs[2],line,.48,2.14,3);
  stroke(c,line,ink ? p.shadow : p.middle,small && fork ? .75 : .44,.81,side*.16);
  if (!small || !fork) wash(c,p.nibs[ink ? 0 : 3],line,ink ? .57 : .74,1.82,small ? 4 : 2,2);
  stroke(c,line,p.deep,ink ? .44 : .49,.24,-side*.56,.061*sin(phase));
  if (!small || !fork) stroke(c,line,ink ? p.middle : p.light,.47,.32,side*.47);
  if (!fork) {
    if (!small) {
      stroke(c,line,p.cream,.37,.15,-side*.05,.10*cos(phase));
      stroke(c,line,p.rim,.48,.09,side*1.16,.16*sin(phase));
    }
    gather(c,p,line,tide,.13);
  }
}

function mane(c,p,side,locks,motion,mark) {
  const {phase,small}=motion;
  const ink=p.brush;
  for (let j=0;j<locks.length;j++) {
    if (mark && mark.index!==j) continue;
    const line=trace(locks[j],mark),width=.46-.022*j;
    for (let i=0;i<line.length;i++) {
      const b=line[i],u=b.u;
      const pressure=.53+.44*sin(PI*u**.7)+.26*sin(11*u-phase+j*1.96);
      b.r=width*pressure*(1-u)**.68*(1+.15*cos(i*1.46+j))*smooth(0,.215,u);
    }
    const tone=[1,0,2,1,0,2,1,0][j];
    const color=ink ? p.light : p.middle;
    const power=ink ? .31 : .54;
    stroke(c,line,color,power*.78,1.42);
    stroke(c,line,tone===2 ? p.cream : p.shadow,power,.83);
    wash(c,p.nibs[tone],line,ink ? .58 : .79,1.88,small ? 3 : 2,j);
    if (!small) {
      stroke(c,line,p.deep,power,.27,side*.6,.08*cos(j+phase));
      stroke(c,line,j%2===0 ? p.deep : p.rim,.51,.068,side*1.2,.29*cos(j+phase*.81));
    }
    stroke(c,line,ink ? p.cream : p.gold,.43,.14,-side*.29,.131*sin(j));
  }
}

function trace(line,mark) {
  return mark?.progress<1 ? line.slice(0,Math.max(2,Math.ceil(line.length*mark.progress))) : line;
}

function face(c,p,motion,mark) {
  const sides=mark?.side ? motion.sides.filter(s=>s.side===mark.side) : motion.sides;
  if (!mark || mark.part==='mane') for (const {side,locks} of sides) mane(c,p,side,locks,motion,mark);
  if (!mark || mark.part==='antlers') for (const {side,horn:main,forks} of sides) {
    const phase=motion.phase+side, tide=motion.t*.88+side*.37;
    for(let i=0;i<forks.length;i++) if(!mark || mark.index===i)
      horn(c,p,trace(forks[i],mark),side,phase,tide,true,motion.small);
    if(!mark || mark.index===forks.length) horn(c,p,trace(main,mark),side,phase,tide,false,motion.small);
  }
  c.globalAlpha=1;
  if (!mark || mark.part==='face') {
    if(mark?.progress<1){
      c.beginPath();
      c.rect(-2,-3,5.4*mark.progress,6.2);
      c.clip();
    }
    c.drawImage(p.head,-4.13,-2.91,7.45,7.45*p.head.height/p.head.width);
  }
  if(!mark || mark.part==='far' || mark.part==='near') for (const {side,whisker:line} of sides) {
    whisker(c,p,trace(line,mark),side,motion);
  }
  c.globalAlpha=1;
}

export function head(c,p,bones,flight,mark) {
  const b=bones[0], nose=muzzle(b,flight);
  const motion=flight.motion??headFlow(flight);
  const matrix=c.getTransform();
  motion.small=Math.hypot(matrix.a,matrix.b)<18;
  c.save();
  c.translate(b.x,b.y);
  c.rotate(nose.angle);
  c.scale(nose.sx,nose.sy);
  paintHead(c,p,flight,nose,(ctx,ink)=>face(ctx,ink,motion,mark));
  c.restore();
}
