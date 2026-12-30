// Optional entry point. No dragon artwork is loaded by the gallery library.
import { dragonParts } from './art.js';
import { DURATION, HERO, EXITS, encounter } from './encounter.js';
import { burst } from './intake.js';
import { drawEncounter } from './stone.js';
import { makePaint } from './wash.js';

const players=new WeakMap();
const pigments=new Map();
function paint(kind,dark){
  const key=kind+'/'+dark;
  if(!pigments.has(key)){
    const names=['head','forepaw','hindpaw','plume'].map(name=>kind==='ink'?'ink-'+name:name);
    const pending=Promise.all(names.map(async name=>{
      const img=new Image();
      await new Promise((resolve,reject)=>{
        img.onload=resolve;
        img.onerror=()=>reject(Error('Cannot decode dragon part '+name));
        img.src=dragonParts[name];
      });
      return [name,img];
    })).then(entries=>makePaint(Object.fromEntries(entries),kind,dark));
    pigments.set(key,pending);
    pending.catch(()=>pigments.delete(key));
  }
  return pigments.get(key);
}

/** A single breath, drawn on a transparent canvas. All times are seconds. */
export async function mountDragon(canvas,{
  pearls=1,exit='archive',finish='reveal',target=null,dark=false,autoplay,loop=false,speed=1,flow=1.15,onFinish,
}={}){
  if(!canvas?.getContext)throw TypeError('Expected a canvas');
  if(!Number.isSafeInteger(pearls)||pearls<1)throw RangeError('Expected a positive pearl count');
  if(exit==='gate')exit='archive'; // Previously copied examples use this name.
  if(!EXITS.includes(exit))throw RangeError('Expected archive, sky or dive');
  if(target && !(Number.isFinite(target.x)&&Number.isFinite(target.y)))throw RangeError('Expected a point on the canvas');
  if(!['ink','gold','reveal'].includes(finish))throw RangeError('Expected ink, gold or reveal');
  if(!Number.isFinite(speed)||speed<=0)throw RangeError('Expected a positive speed');
  if(!Number.isFinite(flow)||flow<0)throw RangeError('Expected a nonnegative flow');
  const c=canvas.getContext('2d');
  if(!c)throw Error('Canvas2D context unavailable');
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let playing=autoplay??!motion.matches,visible=true,disposed=false,ready=false;
  let time=playing?0:HERO,frame=0,previous=null,visit,intake,width,height,base,gold;
  function draw(){
    if(disposed||!ready||!canvas.width||!canvas.height)return;
    if(width!==canvas.width||height!==canvas.height){
      width=canvas.width;height=canvas.height;
      const unit=Math.max(1,Math.min(width/1280,height/760));
      const inset=Math.min(32*unit,width*.08,height*.13);
      const aim=target ?? {x:inset,y:(canvas.clientWidth||width)<=880 ? inset : height-inset};
      visit=encounter({kind:exit,width:width/unit,height:height/unit,flow,
        target:{x:aim.x/unit,y:aim.y/unit}});
      intake=pearls>1?burst(visit,pearls):null;
    }
    c.save();
    const scale=width/(visit.unit*visit.w);
    c.setTransform(scale,0,0,scale,0,0);
    c.clearRect(0,0,width,height);
    drawEncounter(c,visit,time,base,finish==='reveal'?gold:null,false,intake);
    c.restore();
  }
  function schedule(){
    if(frame)cancelAnimationFrame(frame);
    frame=ready&&playing&&visible&&!disposed?requestAnimationFrame(tick):0;
  }
  function tick(now){
    frame=0;
    if(previous!=null)time+=Math.min(.06,(now-previous)/1000)*speed;
    previous=now;
    if(time>=DURATION){
      if(loop)time%=DURATION;
      else {time=DURATION;playing=false}
      draw();
      onFinish?.();
    }else draw();
    schedule();
  }
  function follow(){
    playing=!motion.matches;
    time=playing?0:HERO;
    previous=null;
    draw();schedule();
  }
  function control(play){
    motion.removeEventListener('change',follow);
    playing=play;
    previous=null;
    if(play&&time>=DURATION)time=0;
    schedule();
  }
  const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;previous=null;schedule();
  }):null;
  const player={
    duration:DURATION,
    play(){control(true)},
    pause(){control(false)},
    seek(t){
      if(!Number.isFinite(t))throw RangeError('Invalid time');
      time=Math.max(0,Math.min(t,DURATION));previous=null;draw();
    },
    dispose(){
      if(disposed)return;
      disposed=true;
      observer?.disconnect();
      control(false);
      canvas.removeEventListener('repaint',draw);
      players.delete(canvas);
    }
  };
  players.get(canvas)?.dispose();
  players.set(canvas,player);
  try{
    [base,gold]=await Promise.all([paint(finish==='gold'?'gold':'ink',dark),finish==='reveal'?paint('gold',dark):null]);
    if(disposed)return player;
    ready=true;
    if(autoplay==null)motion.addEventListener('change',follow);
    observer?.observe(canvas);
    canvas.addEventListener('repaint',draw);
    draw();schedule();
    return player;
  }catch(error){
    player.dispose();
    throw error;
  }
}
