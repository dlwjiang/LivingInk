// The sumi body is drawn in long, wet passes. Pigment pools stay bound to
// the same places along the spine even when a bend travels through them.
import { Brush, Paper } from "../core/paper-brush.js";
import { smooth } from "../core/math.js";
import { JOINTS, TAU } from "./flight.js";
import { inkMotion, ripple } from "./head-flow.js";

const {sin,cos,PI}=Math;

// A load of diluted ink on a split brush. Cache the grain on the bristles,
// then turn and press the brush along each centreline sample. Dark tips,
// bare paper and a cloudy interior replace the repeating scale pattern.
function imprint(p,index) {
  const w=160,h=128,stamp=Paper.canvas(w,h);
  const ctx=stamp.getContext("2d",{willReadFrequently:true});
  const img=ctx.createImageData(w,h), data=img.data;
  const tooth=Paper.toothBytes(512);
  const cotton=(x,y)=>tooth[((x+79*index)&511)+(((y+43*index)&511)<<9)]/255-.5;
  const gray=p.night ? 248 : 20;
  for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
    const x=(i/w-.5)*2,y=(j/h-.5)*2,k=(i+w*j)*4;
    const bristle=cotton(i>>5,j), hold=cotton(i>>3,j>>2);
    const mottle=cotton(i>>2,j>>2), grain=cotton(i,j);
    const u=y+.09*sin(x*3+index)-.05*x*x;
    const d=Math.abs(u)+.22*x*x+.08*grain+.18*mottle+.22*bristle;
    const edge=.26*Math.exp(-(((d-.72)*13)**2));
    const wet=smooth(.84,.48,d);
    const ink=(wet+edge)*smooth(1,.35,Math.abs(x));
    const alpha=ink*(.69+.67*hold+.53*grain+.71*bristle);
    data[k]=data[k+1]=data[k+2]=gray;
    data[k+3]=255*alpha;
  }
  ctx.putImageData(img,0,0);
  return stamp;
}

export function inkBrushes(p) {
  const random=Paper.random(1972);
  const pools=Array.from({length:7},(_,index)=>{
    const brush=new Brush({wet:1.27,grain:1.12,dry:.04,scale:.35,dark:p.night},417+index);
    // Overlap successively smaller deposits. Leave a ragged tide line at
    // the outer edge, where the paper absorbs the most diluted ink.
    for (let i=0;i<18;i++) {
      const x=246+(random()-.5)*142, y=254+(random()-.5)*78;
      brush.lobe(x,y,149-i*5.6,101-i*3.3,random()-.5,p.deep,.032+i*.005,.27);
    }
    for (let i=0;i<50;i++) {
      const a=random()*TAU, r=.35+random()*.65;
      brush.dot(250+190*r*cos(a),250+119*r*sin(a),2+random()*11,1+random()*6,p.deep,random()*.53);
    }
    const sheet=brush.finish();
    delete sheet._crop;
    return sheet;
  });
  const imprints=Array.from({length:9},(_,i)=>imprint(p,i));
  const puddles=[];
  for (const [centre,strength] of [[9,.61],[21,.25],[36,.85],[55,.48],[78,.92],[90,.08],[109,.76]]) {
    const y=1.19*(random()-.49);
    for (let i=0;i<10;i++) {
      puddles.push({
        index:Math.round(centre+(random()-.5)*11), pool:pools[Math.floor(random()*pools.length)],
        offset:y+.69*(random()-.5), angle:(random()-.5)*.85,
        width:1.45+random()*3.72, height:1.24+random()*2.2,
        alpha:strength*(.44+random()*.54),
      });
    }
  }
  const lines=[];
  for (const side of [-1,1]) {
    for (let i=0;i<19;i++) {
      const a=Math.floor(random()*109), len=5+Math.floor(24*random());
      const rim=i%4!==0;
      lines.push({
        a, end:Math.min(JOINTS,a+len), offset:(rim ? .8 : .17)*side+.35*(random()-.5),
        width:rim ? .018+random()*.059 : .042+random()*.135, strength:.22+.42*random(),
        color:i%5===1 ? p.cream : i%4===2 ? p.middle : p.deep,
        seed:random()*TAU, drift:side*(.14+random()*.34),
      });
    }
  }
  const drops=Array.from({length:83},()=>({
    index:Math.floor(2+random()*111), side:(random()<.55 ? 1 : -1)*(1+1.75*random()**3),
    radius:.021+.131*random()**4, value:.23+.7*random(), pool:pools[Math.floor(random()*pools.length)],
  }));
  return {pools,puddles,lines,imprints,drops};
}

// Lay a ribbon on the changing normal of the animal. The two sides of the
// brush respond separately to pressure and to the roll of the surface.
function pass(c,spine,first,last,color,alpha,offset,width,drift,phase,taper=true) {
  const lower=Math.max(first,spine.begin);
  if (lower>=last) return;
  c.fillStyle=color;
  c.globalAlpha=alpha;
  c.beginPath();
  for (const side of [-1,1]) {
    for (let j=lower;j<=last;j++) {
      const i=side<0 ? j : last+lower-j;
      const b=spine[i], k=(i-first)/(last-first);
      const pressure=taper ? Math.max(.012,sin(PI*k**.78))**.66 : 1;
      const line=offset+drift*(k*k-.21)+.12*sin(i*.23+phase)+.074*sin(i*.53-phase);
      const tooth=.048*cos(i*2.14+phase)+.032*sin(i*1.22+side);
      const reach=side*pressure*width*(.88+.1*sin(.31*i+phase)+tooth);
      const y=line+reach+b.bank;
      c.lineTo(b.x+b.nx*y,b.y+b.ny*y);
    }
  }
  c.fill();
}

export function paintWash(c,p,bones,begin,flight) {
  if (begin>=JOINTS) return;
  c.save();
  // Carry the mane's current beneath the wash. The pressure wave from a
  // bite travels down the neck without displacing the spine or the jaws.
  const {t,phase,delta,flow}=inkMotion(flight);
  const spine=bones.map(b=>{
    const s=b.behind;
    const swell=flow*(.11*sin(.49*s-phase)+.047*sin(1.16*s-4.3*t)+.21*ripple(delta-.043*s));
    return {
      x:b.x,y:b.y,nx:-sin(b.angle)*b.radius,ny:cos(b.angle)*b.radius,
      bank:.16*sin(b.roll)+swell, swell,
    };
  });
  spine.begin=begin;
  // A thin reserve of paper keeps the pale belly visible over a dark
  // passage of the painting. Let the wash break around the outside.
  pass(c,spine,0,JOINTS,p.cream,.62,0,.97,0,3,false);
  const {imprints}=p.brush;
  for (let i=begin;i<=JOINTS;i++) {
    const b=bones[i], r=b.radius;
    if (r<.01) continue;
    const dx=.78*Math.max(.42,r);
    c.save();
    c.translate(b.x,b.y);
    c.rotate(b.angle);
    const tilt=.34*sin(b.roll+i*.14)+spine[i].swell;
    const load=.63+.26*cos(i*.31)+.13*sin(i*.78)+.43*spine[i].swell;
    c.globalAlpha=.078;
    c.drawImage(imprints[i%9],-1.2*dx,-1.42*r,2.4*dx,2.84*r);
    c.globalAlpha=.20*load;
    c.drawImage(imprints[(i+4)%9],-1.63*dx,(-1.18+tilt)*r,3.26*dx,1.69*r);
    c.globalAlpha=.46*load;
    c.drawImage(imprints[(i+2)%9],-1.26*dx,(-1.04+.51*tilt)*r,2.5*dx,.54*r);
    c.globalAlpha=.21*(1.23-load);
    c.drawImage(imprints[(i+5)%9],-1.45*dx,(.49+.42*tilt)*r,3*dx,.81*r);
    c.restore();
  }
  for (const v of p.brush.drops) {
    if (v.index<begin) continue;
    const b=bones[v.index], r=b.radius*v.radius, y=v.side*b.radius;
    c.globalAlpha=v.value;
    const x0=b.x-sin(b.angle)*y,y0=b.y+cos(b.angle)*y;
    c.drawImage(v.pool,x0-1.52*r,y0-1.45*r,3*r,2.91*r);
  }
  for (const v of p.brush.puddles) {
    if (v.index<begin) continue;
    const b=bones[v.index], r=b.radius;
    if (r<.01) continue;
    c.save();
    c.translate(b.x,b.y);
    c.rotate(b.angle);
    c.translate(0,(v.offset+.4*sin(b.roll)+spine[v.index].swell)*r);
    c.rotate(v.angle);
    c.globalAlpha=v.alpha;
    c.drawImage(v.pool,-v.width*r/2,-v.height*r/2,v.width*r,v.height*r);
    c.restore();
  }
  for (const v of p.brush.lines) {
    pass(c,spine,v.a,v.end,v.color,v.strength,v.offset,v.width,v.drift,v.seed);
    if (v.width>.1) pass(c,spine,v.a,v.end,v.color,v.strength*.61,v.offset+.13,.023,v.drift,v.seed);
  }
  // Short, split calligraphy strokes suggest the broken crest.
  for (let i=Math.max(5,begin);i<JOINTS-3;i++) {
    if (cos(i*2.371)<.72) continue;
    const b=bones[i],r=b.radius, length=2.36+.72*cos(i*.86);
    const side=sin(b.roll+.38*cos(i*1.28-t));
    c.save();
    c.translate(b.x,b.y);
    c.rotate(b.angle);
    c.scale(r,r);
    const a=.49*side;
    c.globalAlpha=.28+.21*sin(1.17*i)**2;
    c.fillStyle=p.shadow;
    c.beginPath();
    c.moveTo(.12,a);
    c.bezierCurveTo(-.45,a+.36,-1,.93*side,-length,1.58*side);
    c.bezierCurveTo(-1,.51*side,-.56,a-.26,.12,a);
    c.fill();
    c.restore();
  }
  c.restore();
}

export function washArm(c,p,len,r1,r2,bow) {
  c.save();
  c.fillStyle=p.deep;
  c.globalAlpha=.24;
  c.beginPath();
  c.moveTo(-r1*.55,-r1*.6);
  c.quadraticCurveTo(len*.56,bow-r1*1.65,len+r2*.7,-r2*.61);
  c.quadraticCurveTo(len+r2*1.42,r2*.3,len+r2*.44,r2*.69);
  c.quadraticCurveTo(.4*len,bow+r1*1.62,-r1*.55,r1*.65);
  c.quadraticCurveTo(-r1*1.28,0,-r1*.55,-r1*.6);
  c.fill();
  c.globalAlpha=.68;
  c.drawImage(p.brush.pools[2],-.48*len,-2*r1,1.84*len,3.76*r1);
  c.globalAlpha=.45;
  c.drawImage(p.brush.pools[5],len-r1*2,-1.4*r2,r1*3.9,r2*3);
  c.restore();
}
