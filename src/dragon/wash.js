import { Paper } from "../core/paper-brush.js";
import { clamp, mix, smooth } from "../core/math.js";

import { inkBrushes } from "./brush-dragon.js";

const { sin, cos, PI } = Math;
const colors = {
  jade:  ["#192427", "#344345", "#677e78", "#a4ad96", "#f7e9d0"],
  ink:   ["#101010", "#2c2c2c", "#656565", "#b1b1b1", "#f7f7f7"],
  gold:  ["#311b0b", "#78400b", "#ce8615", "#ffcf58", "#fff8d8"],
  amber: ["#271918", "#542d24", "#9e4b29", "#d49c5d", "#f9e8b6"],
};

function pigment(ink, night) {
  const tones = night
    ? {jade: ["#1c303e","#315763","#749f9f","#b7d5ce","#fff4db"],
       ink: ["#f3f5f6","#d3dee5","#a6b7c4","#8d99ab","#354459"],
       gold:["#45250c","#9c550c","#e7a423","#ffda74","#fffce5"],
       amber: ["#402224","#88442c","#ce7440","#efbb70","#fff1bc"]}[ink]
    : colors[ink];
  const [deep, shadow, middle, light, cream] = tones;
  const trim = {
    ink:[night ? "#cdcdcd" : "#616161", night ? "#efefef" : "#1e1e1e", "#686868"],
    gold:[night ? "#fff4ab" : "#ffdc56",night ? "#ffda65" : "#b37208","#da921b"],
  }[ink] ?? [night ? "#f7d48b" : "#c49955",night ? "#e4bd71" : "#aa7b3d",night ? "#9db7cd" : "#50776f"];
  const [gold, rim, mist] = trim;
  return {ink, night, tones, deep, shadow, middle, light, cream, gold, rim, mist};
}

function band(ctx, from, to, stops) {
  const g = ctx.createLinearGradient(0,from,0,to);
  for (const [f,c] of stops) g.addColorStop(f,c);
  return g;
}

// Paint a shingled rank in local coordinates. X is measured in vertebrae,
// Y in radii. The foreshortened scales on each flank wrap around the back.
function scutes(canvas, p, random, odd) {
  const c = canvas.getContext("2d", {willReadFrequently:true});
  c.setTransform(48,0,0,80,96,88);
  const outline = random() < .6 ? p.shadow : p.middle;
  c.fillStyle = band(c,-1,1,[
    [0,p.shadow],[.04,p.cream],[.105,p.light],[.28,p.middle],
    [.46,p.deep],[.72,outline],[.88,p.shadow],[.98,p.light],[1,p.deep],
  ]);
  c.fillRect(-.48,-1,1.92,2);
  c.lineJoin = "round";
  c.lineCap = "round";
  for (let i = -3; i <= 3; i++) {
    const lat = (i + odd*.5) * .49;
    if (Math.abs(lat) > 1.52) continue;
    const y = sin(lat);
    const width = .32*cos(lat) + .06;
    const d = 1.28 + random()*.37 - .38*Math.abs(y);
    c.save();
    c.translate(0,y);
    c.scale(d,width);
    const ridge = random() < .5;
    const color = Math.abs(lat) > .98
      ? (ridge ? p.light : p.middle)
      : (Math.abs(lat) < .38 ? p.deep : (ridge ? p.shadow : p.middle));
    const foil = Math.abs(lat)<.38 ? p.shadow : color;
    const shade = band(c,-1,1,p.ink==="gold"
      ? [[0,p.deep],[.13,p.middle],[.24,ridge ? p.cream : p.light],[.34,p.light],[.62,foil],[.92,p.shadow],[1,p.deep]]
      : [[0,p.shadow],[.2,color],[.7,color],[1,p.deep]]);
    c.beginPath();
    c.moveTo(.55,-.90);
    c.bezierCurveTo(-.04,-.92,-.79,-.80,-.97,-.16);
    c.bezierCurveTo(-1.02,.25,-.65,.7,-.13,.86);
    c.lineTo(.58,.8);
    c.fillStyle = shade;
    c.fill();
    c.globalAlpha = (.13+random()*.51);
    c.lineWidth = .045+random()*.053;
    c.strokeStyle = random() > .32 ? p.gold : p.cream;
    c.stroke();
    c.beginPath();
    c.moveTo(-.84,-.28);
    c.quadraticCurveTo(-.54,-.79,.27,-.57);
    c.lineTo(-.52,-.32);
    c.fillStyle = p.cream;
    c.globalAlpha = (.04+random()*.24);
    c.fill();
    c.restore();
  }
}

// Let some pigment bleed and break on the same cotton field as Living Ink.
// All variation is fixed in the skin. No per-frame randomness or readbacks.
function granulate(canvas, index, cotton) {
  const c = canvas.getContext("2d",{willReadFrequently:true});
  const {width:w,height:h} = canvas;
  const img = c.getImageData(0,0,w,h);
  const src = img.data.slice();
  const sample = (x,y) => cotton[((x+index*83)&511)+(((y+index*47)&511)<<9)]/255-.5;
  for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
    const i = 4*(y*w+x);
    const tooth = sample(x,y);
    const coarse = sample(x>>2,y>>2);
    const sx = clamp(x+Math.round(3.8*coarse+tooth*2),0,w-1);
    const sy = clamp(y+Math.round(3.5*sample(x>>1,y>>1)),0,h-1);
    const j = 4*(sy*w+sx);
    if (!src[i+3] && !src[j+3]) continue;
    const grain = (tooth*26 + coarse*36 + sample(x>>4,y>>4)*33)*(index>=12 ? 1.12 : .95);
    for (let k=0;k<3;k++) img.data[i+k] = mix(src[i+k],src[j+k],.64) + grain;
    img.data[i+3] = mix(src[i+3],src[j+3],.54);
  }
  c.putImageData(img,0,0);
}

// The face is painted with short overlapping impressions of a wet brush.
// Leave pigment around the edge and draw a few split bristles through it.
function nib(color,index,cotton) {
  const w=104,h=64,mark=Paper.canvas(w,h);
  const c=mark.getContext("2d",{willReadFrequently:true});
  const image=c.createImageData(w,h), pixels=image.data;
  const rgb=color.slice(1).match(/../g).map(s=>parseInt(s,16));
  const grain=(i,j)=>cotton[((index*61+i)&511)+512*((index*99+j)&511)]/255-.5;
  for(let j=0;j<h;j++) for(let i=0;i<w;i++) {
    const x=2*i/w-1, y=2*j/h-1, k=4*(j*w+i);
    const paper=grain(i,j), fibre=grain(i>>4,j), cloud=grain(i>>2,j>>2);
    const lat=y+.079*sin(x*2.7+index)-.11*x*x;
    const d=Math.abs(lat)+.31*x*x+.24*fibre+.09*paper+.23*cloud;
    const edge=.47*Math.exp(-(((d-.66)*11)**2));
    const ink=.61*smooth(.83,.32,d)+edge+.41*smooth(.7,-.9,lat);
    const tooth=1+.79*paper+.63*cloud+1.12*fibre;
    const density=ink*smooth(1,.42,Math.abs(x))*smooth(.98,.75,d)*tooth;
    for (let channel=0;channel<3;channel++) pixels[k+channel]=rgb[channel]+29*paper+16*cloud;
    pixels[k+3]=255*density;
  }
  c.putImageData(image,0,0);
  return mark;
}

function paintPart(source, p, head) {
  const natural=p.ink==="jade" && !p.night;
  if (natural && !head) return source;
  const canvas = Paper.canvas(source.width,source.height);
  const c = canvas.getContext("2d",{willReadFrequently:true});
  // The synchronous catalog carries just the three channels this wash
  // needs. The flight can still load the original full-resolution WebPs.
  const {luma,coverage,foil:metal}=source;
  if (!luma) c.drawImage(source,0,0);
  const image = luma ? c.createImageData(canvas.width,canvas.height)
    : c.getImageData(0,0,canvas.width,canvas.height);
  const a = image.data;
  const tones = p.tones.map(hex => hex.slice(1).match(/../g).map(n => parseInt(n,16)));
  for (let i=0;i<a.length;i+=4) {
    if (luma) a[i+3]=coverage[i/4];
    if (!a[i+3]) continue;
    if (head) {
      // Keep the painted muzzle, eyes and ears. The translucent edge at
      // the temples lets the moving mane replace the painted antlers.
      const x=(i/4%canvas.width)/canvas.width*7.45-4.13;
      const y=Math.floor(i/4/canvas.width)/canvas.width*7.45-2.91;
      const ear=smooth(1.06,2.22,Math.abs(y));
      a[i+3]*=smooth(-.42-1.23*ear,.63-.92*ear,x);
      if (!a[i+3] || natural) continue;
    }
    const y = (luma ? luma[i/4] : .26*a[i]+.60*a[i+1]+.14*a[i+2])/255;
    if (p.ink==="ink") {
      const gray=clamp((y-.065)/.91);
      const value=p.night ? 238-159*gray : 255*gray;
      a[i]=value;
      a[i+1]=value+(p.night ? 9*gray : 0);
      a[i+2]=value+(p.night ? 18*gray : 0);
      continue;
    }
    const f = 4 * Math.pow(y,p.ink==="gold" ? .99 : .78), j = Math.min(Math.floor(f),3);
    const warm = p.ink==="gold" ? 0 : clamp((a[i]-a[i+2]-5)/29);
    // Keep a dark eye, temple and muzzle in gilded ink. Offset the metal
    // toward the light where the original brushwork picked out the antler.
    const foil=p.ink==="gold" && y>.1 ? clamp((metal ? metal[i/4] : a[i]-a[i+2])/72)*.72 : 0;
    for (let k=0;k<3;k++) {
      const value=mix(tones[j][k],tones[j+1][k],f-j);
      a[i+k]=mix(mix(value,a[i+k],warm),tones[4][k],foil);
    }
  }
  c.putImageData(image,0,0);
  return canvas;
}

// The planner can yield between coats while the study builds them synchronously.
export function* paintPasses(sources, ink, night) {
  const p = pigment(ink,night);
  const random = Paper.random(768);
  const cotton = Paper.toothBytes(512);
  yield;
  p.nibs=[p.deep,p.middle,p.cream,p.gold].map((tone,j)=>
    Array.from({length:4},(_,i)=>nib(tone,i+j*4,cotton)));
  yield;
  if (ink==="ink") p.brush=inkBrushes(p);
  else {
    p.ranks=[];
    for (let i=0;i<24;i++) {
      const sheet = Paper.canvas(176,176);
      scutes(sheet,p,random,i%2);
      granulate(sheet,i,cotton);
      p.ranks.push(sheet);
      yield;
    }
  }
  for (const key of ["head","forepaw","hindpaw","plume"]) {
    yield;
    const source=sources[ink==="ink" ? "ink-"+key : key];
    p[key]=paintPart(source,p,key==="head");
  }
  p.flecks = Array.from({length:92},() => ({
    s:random(), drift:random()*2-1, phase:random()*2*PI, radius:.018+random()**3*.071,
  }));
  return p;
}

export function makePaint(sources, ink, night) {
  const passes=paintPasses(sources,ink,night);
  let step;
  do { step=passes.next(); } while (!step.done);
  return step.value;
}
