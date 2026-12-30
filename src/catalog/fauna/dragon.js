import { LivingInk } from '../../core/registry.js';
import { Paper } from '../../core/paper-brush.js';
import { mix } from '../../core/math.js';
import { body, drawDragon, legs, motes, tail } from '../../dragon/dragon.js';
import { head } from '../../dragon/head-paint.js';
import { makePaint } from '../../dragon/wash.js';
import { stamps } from '../../dragon/art/stamps.js';

// Unpack only the selected skin, once per palette and paper. Keep the
// original flight's wash, split bristles, scale ranks and metal highlights.
function impression(name){
  const [width,height,encoded]=stamps[name],data=atob(encoded);
  const luma=new Uint8Array(width*height),coverage=new Uint8Array(luma.length);
  const foil=name.startsWith('ink-')?null:new Uint8Array(luma.length);
  let i=0,n=0;
  while(i<data.length){
    n+=data.charCodeAt(i++);
    const end=n+data.charCodeAt(i++);
    for(;n<end;n++){
      luma[n]=data.charCodeAt(i++);
      coverage[n]=data.charCodeAt(i++);
      if(foil)foil[n]=data.charCodeAt(i++);
    }
  }
  return {width,height,luma,coverage,foil};
}
// Retune the bristles when a Studio slider changes. Grain travels with
// the brush, and the live pass never needs to read back a finished frame.
const paints=new Map(),adjusted=new Map();
function skin({ink:mode,monochrome,dark=false,wet=.68,dry=.55,grain=.46}){
  const ink=mode==='color'||(!mode && monochrome<1)?'gold':'ink';
  const key=ink+'/'+dark;
  if(!paints.has(key)){
    const sources={};
    for(const name of Object.keys(stamps)){
      if(name.startsWith('ink-')===(ink==='ink'))sources[name]=impression(name);
    }
    paints.set(key,makePaint(sources,ink,dark));
  }
  const base=paints.get(key);
  if(wet===.68 && dry===.55 && grain===.46)return base;
  const previous=adjusted.get(key);
  if(previous&&previous.wet===wet&&previous.dry===dry&&previous.grain===grain)return previous.paint;
  const tooth=Paper.toothBytes(512);
  function tune(sheet){
    const {width:w,height:h}=sheet,out=Paper.canvas(w,h);
    const image=sheet.getContext('2d').getImageData(0,0,w,h),a=image.data;
    for(let i=0;i<a.length;i+=4){
      if(!a[i+3])continue;
      const level=tooth[(i/4)%tooth.length]/255;
      const speckle=(grain-.46)*(level-.5)*148;
      for(let j=0;j<3;j++)a[i+j]+=speckle;
      a[i+3]*=1+(wet-.68)*.76-(dry-.55)*level**3*2.2;
    }
    out.getContext('2d').putImageData(image,0,0);
    return out;
  }
  const paint={...base,nibs:base.nibs.map(row=>row.map(tune))};
  if(base.brush)paint.brush={...base.brush,imprints:base.brush.imprints.map(tune)};
  else paint.ranks=base.ranks.map(tune);
  adjusted.set(key,{wet,dry,grain,paint});
  return paint;
}
function paint(ctx,s,{flight,bones},opts,mark){
  const p=skin(opts);
  ctx.save();
  ctx.translate(...s.center);
  ctx.scale(s.unit,s.unit);
  if(!mark){
    motes(ctx,p,flight,bones);
    drawDragon(ctx,p,flight,bones);
  }else if(mark.part==='plume'){
    motes(ctx,p,flight,bones);
    tail(ctx,p,bones.at(-1),flight.time,mark.progress);
  }else if(mark.part==='paws'){
    legs(ctx,p,bones[mark.index],flight.time,flight.bank,mark.index===75,mark.side,mark.progress);
  }else if(mark.part==='body'){
    body(ctx,p,flight,bones,mark.progress,false);
  }else head(ctx,p,bones,flight,mark);
  ctx.restore();
}
function renderFrame(c,pose,opts){
  paint(c,pose.s,pose.dragon,opts);
}

// The Studio works on the still pose. A long wash travels up the spine,
// the head filaments grow along their curves and the stamps wet into place.
function pass(part){
  return (brush,s)=>{
    const {rest,paths,local}=LivingInk.getSubject('dragon').rig;
    const opts=brush.opts;
    function mark(label,duration,line,side,index){
      const pad=part==='paws'?72:part==='face'?74:26;
      const xs=line.map(p=>p[0]),ys=line.map(p=>p[1]);
      const bounds=part==='plume'||part==='body'?[0,0,506,506]:[
        Math.max(0,Math.min(...xs)-pad),Math.max(0,Math.min(...ys)-pad),
        Math.min(506,Math.max(...xs)+pad),Math.min(506,Math.max(...ys)+pad)
      ];
      const step={label,duration,bounds,
        tip(t){
          const u=t*(line.length-1),i=Math.min(line.length-2,Math.floor(u));
          return line[i].map((a,j)=>mix(a,line[i+1][j],u-i));
        },
        replay(b,progress){
          if(progress<=.001||!b.canvas.width)return;
          paint(b.c,s,rest,opts,{part,side,index,progress});
        }
      };
      if(brush.steps)brush.steps.push(step);
      step.replay(brush,1);
    }
    if(part==='plume')mark('Tail and suspended droplets',.52,paths.plume);
    if(part==='paws')for(const i of [75,22])for(const side of [-1,1])
      mark(i===75?'Hind paw':'Forepaw',.26,paths['paw'+i*side],side,i);
    if(part==='body')mark(opts.ink==='color'?'Gilded scale rows':'Tail to shoulder wash',1.65,[...paths.body].reverse());
    for(const {side,locks,horn,forks} of rest.flight.motion.sides){
      if(part==='mane')locks.forEach((line,i)=>mark('Trailing lock',.14,line.map(local),side,i));
      if(part==='antlers'){
        forks.forEach((line,i)=>mark('Split tip',.15,line.map(local),side,i));
        mark('Antler',.38,horn.map(local),side,forks.length);
      }
    }
    if(part==='face')mark('Muzzle and eyes',.58,[local({x:-2,y:0}),local({x:3.4,y:0})]);
    if(part==='far')mark('Far filament',.65,paths.far,-1);
    if(part==='near')mark('Near filament',.65,paths.near,1);
  };
}

LivingInk.registerSubject({
  id:'dragon',name:'Cloud Dragon',kind:'fauna',archetype:'coilingSpine',group:'Mythical creatures',
  summary:'A liquid mane and ink whiskers follow a rolling, 120-joint spine',
  spec:{center:[253,253],unit:17.6},
  labels:{plume:'Split-brush tail',paws:'Paired talons',body:'Sinuous spine and scales',mane:'Windblown mane',
    antlers:'Streaming antlers',face:'Eyes and muzzle',far:'Far whisker',near:'Near whisker'},
  layers:Object.fromEntries(['plume','paws','body','mane','antlers','face','far','near'].map(part=>[part,pass(part)])),
  renderFrame
});
