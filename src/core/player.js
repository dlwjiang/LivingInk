import { LivingInk } from './registry.js';
import { MeshRig } from './mesh-rig.js';

// A small, transparent player shared by the module and the one-subject HTML files.
// The caller owns the canvas and can change its drawing buffer between frames.
const players=new WeakMap();
export function mount(canvas,id,{ink='sumi',dark=false,autoplay,forceCPU=false,speed=1}={}){
  if(!LivingInk.getSubject(id))throw Error('Unknown subject '+id);
  if(!canvas?.getContext)throw TypeError('Expected a canvas');
  if(ink!=='sumi'&&ink!=='color')throw RangeError('Expected sumi or color');
  if(!Number.isFinite(speed)||speed<0)throw RangeError('Invalid playback speed');
  players.get(canvas)?.dispose();
  const scale=Math.min(2,Math.max(1,Math.min(canvas.width,canvas.height)/506));
  const brush={dark,ink,scale};
  const layers=LivingInk.getSubject(id).renderFrame?[]:LivingInk.paint(id,brush);
  const renderer=new MeshRig.Renderer(canvas,forceCPU);
  renderer.set(id,layers,brush);
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  let playing=autoplay??!preference.matches,disposed=false,visible=true;
  let seconds=0,previous=null,frame=0;
  function draw(){
    if(disposed)return;
    const {width:w,height:h}=canvas;
    if(!w||!h)return;
    renderer.draw(LivingInk.pose(id,seconds),MeshRig.portraitView(w,h));
  }
  function tick(now){
    frame=0;
    if(!playing||!visible||disposed)return;
    if(previous!==null)seconds+=Math.min(.06,(now-previous)/1000)*speed;
    previous=now;
    draw();
    frame=requestAnimationFrame(tick);
  }
  function schedule(){
    if(frame)cancelAnimationFrame(frame);
    previous=null;
    frame=playing&&visible&&!disposed?requestAnimationFrame(tick):0;
  }
  const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    schedule();
  }):null;
  function followPreference(){playing=!preference.matches;schedule()}
  function control(value){
    preference.removeEventListener('change',followPreference);
    playing=value;
    schedule();
  }
  const player={
    play(){control(true)},
    pause(){control(false)},
    seek(t){if(!Number.isFinite(t))throw RangeError('Invalid time');seconds=t;previous=null;draw()},
    dispose(){
      if(disposed)return;
      disposed=true;
      control(false);
      observer?.disconnect();
      canvas.removeEventListener('repaint',draw);
      renderer.dispose();
      players.delete(canvas);
    }
  };
  players.set(canvas,player);
  canvas.addEventListener('repaint',draw);
  if(autoplay==null)preference.addEventListener('change',followPreference);
  observer?.observe(canvas);
  draw();
  schedule();
  return player;
}
