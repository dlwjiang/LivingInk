const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const icons={
  code:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  search:'<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/>',
  grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
  compare:'<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M9 4v16m6-16v16"/>',
  brush:'<path d="M8 14C10 10 18 1 21 3s-6 12-10 13M8 14c-5-1-3 5-6 6 4 2 11 0 9-4Zm2-3 3 3"/>',
  mesh:'<path d="m12 2 9 5v10l-9 5-9-5V7Zm0 0v20M3 7l18 10M3 17 21 7"/>',
  habitat:'<path d="M3 17c3-2 6-2 9 0s6 2 9 0"/><path d="M4 13c2.5-4.5 5-6.5 8-6.5S17.5 8.5 20 13"/><circle cx="16.5" cy="6" r="2"/>',
  ink:'<path d="M12 3.2C9.5 7.4 6 11 6 14.8a6 6 0 0 0 12 0C18 11 14.5 7.4 12 3.2Z"/><path d="M9.6 15.2a2.6 2.6 0 0 0 2.6 2.4"/>',
  pearl:'<circle cx="12" cy="12" r="4.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="8.2" stroke-dasharray="2.4 2.4" opacity=".55"/>',
  sun:'<circle cx="12" cy="12" r="4.3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/>',
  moon:'<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/>',
  swap:'<path d="m8 10 4-4 4 4m-8 4 4 4 4-4"/>',
  pause:'<path d="M5 3h5v18H5zm9 0h5v18h-5z"/>',play:'<path d="M5 2 22 12 5 22Z"/>',
  pointer:'<path d="m4 3 16 7-7 3-3 7Zm9 10 7 7"/>',
  bones:'<circle cx="5" cy="17" r="2.4"/><circle cx="11" cy="7" r="2.4"/><circle cx="19" cy="14" r="2.4"/><path d="m6 15 4-6m3 0 4 3"/>',
  reset:'<path d="M4 5v6h6M4 11a8 8 0 1 1 2 7"/>',
  loop:'<path d="M17 3l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 21l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  expand:'<path d="M14 4h6v6m0-6-7 7M4 14v6h6m-6 0 7-7"/>',
  shrink:'<path d="M20 10h-6V4m0 6 7-7M4 14h6v6m0-6-7 7"/>',
  zoom:'<circle cx="10" cy="10" r="6.75"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',back:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',
  copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'
};
function icon(el,key){el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[key]+'</svg>'}
all('[data-icon]').forEach(el=>icon(el,el.dataset.icon));
const names={sumi:'Sumi Koi',ochre:'Ochre Koi',swallow:'Barn Swallow',crane:'Red-Crowned Crane',heron:'Standing Heron',night:'Moonlit Heron'};
const images={},inks=[{},{}],keys=Object.keys(names);
const CATALOG_ORDER=[
  'sumi','ochre','swallow','crane','heron',
  'dragon','kingfisher','sparrow','butterfly','bee','dragonfly','moth',
  'betta','manta','cuttlefish','tadpole','turtle','shrimp','jellyfish',
  'frog','cat','fox','hare','fawn','hedgehog',
  'pine','bamboo','maple','plum-blossom','willow','wisteria',
  'fern','poppy','iris','reeds','water-lily','kelp'
];
const catalog=(()=>{
  const byId=new Map(LivingInk.listSubjects().map(s=>[s.id,s]));
  const ordered=[];
  for(const id of CATALOG_ORDER)if(byId.has(id)){ordered.push(byId.get(id));byId.delete(id)}
  for(const s of byId.values())ordered.push(s);
  return ordered;
})();
const hasScan=id=>Boolean(ASSETS[id]);
const subjectOf=id=>LivingInk.getSubject(id);
const hasPearl=id=>['spineWave','wingedFlier','sentinelIK'].includes(subjectOf(id).archetype);

const defaults={wet:.68,dry:.55,grain:.46,speed:1,flex:1,size:1,scaleMode:'fit',
  opacity:1,monochrome:1,tintStrength:0,density:1,washSoftness:0,edgeFade:0,
  tintHex:'#24272c',tintName:'sumi',blend:'normal',preset:'sumi'};
// Matches PROD_PX_PER_UNIT in apps/web/src/utils/sumieCritterRenderer.ts & HABITAT_STYLE (1.08)
const PROD_APP_SCALE={
  sumi:{pxPerUnit:.31,habitatScale:1.08,spanUnits:400,prod:true},
  ochre:{pxPerUnit:.30,habitatScale:1.08,spanUnits:411,prod:true},
  crane:{pxPerUnit:.432,habitatScale:1.08,spanUnits:370,prod:true},
  swallow:{pxPerUnit:.264,habitatScale:1.08,spanUnits:335,prod:true},
  heron:{pxPerUnit:.44,habitatScale:1.08,spanUnits:390,prod:false}
};
function appScaleMeta(id){
  return PROD_APP_SCALE[id]||{pxPerUnit:.36,habitatScale:1.0,spanUnits:360,prod:false};
}
const INK_SWATCHES=[
  {id:'sumi',label:'Sumi charcoal',light:'#24272c',dark:'#c7d4e2'},
  {id:'dawn',label:'Warm dawn',light:'#7d574c',dark:'#df9e8a'},
  {id:'indigo',label:'Aizome indigo',light:'#2d4766',dark:'#8cb2dc'},
  {id:'celadon',label:'Celadon mineral',light:'#3e645b',dark:'#7eb8a7'},
  {id:'sepia',label:'Aged sepia',light:'#6a543f',dark:'#cdb79a'},
  {id:'slate',label:'Mist slate',light:'#536273',dark:'#a4b6ca'}
];
const INK_PRESETS=[
  {id:'sumi',label:'Sumi ink',cfg:{opacity:1,monochrome:1,tintName:'sumi',tintStrength:0,density:1,washSoftness:0,edgeFade:0,blend:'normal'}},
  {id:'original',label:'Watercolor',cfg:{opacity:1,monochrome:0,tintName:'sumi',tintStrength:0,density:1,washSoftness:0,edgeFade:0,blend:'normal'}},
  {id:'prod',label:'Prod (Yubai)',cfg:{opacity:.61,monochrome:.86,tintName:'sumi',tintStrength:0,density:.63,washSoftness:.10,edgeFade:0,blend:'normal'}},
  {id:'living',label:'Living Ink',cfg:{opacity:.64,monochrome:.76,tintName:'sumi',tintStrength:.42,density:.94,washSoftness:.44,edgeFade:.26,blend:'multiply'}},
  {id:'whisper',label:'Dawn Whisper',cfg:{opacity:.48,monochrome:.62,tintName:'dawn',tintStrength:.56,density:.84,washSoftness:.56,edgeFade:.38,blend:'multiply'}},
  {id:'cloud',label:'Sumi Cloud',cfg:{opacity:.58,monochrome:1,tintName:'sumi',tintStrength:.68,density:1.08,washSoftness:.68,edgeFade:.22,blend:'multiply'}},
  {id:'indigo',label:'Indigo Mist',cfg:{opacity:.60,monochrome:.82,tintName:'indigo',tintStrength:.72,density:.96,washSoftness:.48,edgeFade:.24,blend:'multiply'}},
  {id:'celadon',label:'Celadon Wash',cfg:{opacity:.58,monochrome:.74,tintName:'celadon',tintStrength:.66,density:.94,washSoftness:.46,edgeFade:.22,blend:'multiply'}}
];
const settings={...defaults,dark:false};
function hexToRgb01(hex){
  const m=/^#?([0-9a-f]{6})$/i.exec(hex||'');
  if(!m)return [.14,.15,.17];
  const n=parseInt(m[1],16);
  return [((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255];
}
function liveInkStyle(invRenderDpr=1,bank=0,dryBrush=0){
  return {
    opacity:settings.opacity,
    monochrome:settings.monochrome,
    tintRgb:hexToRgb01(settings.tintHex),
    tintStrength:settings.tintStrength,
    density:settings.density,
    washSoftness:settings.washSoftness,
    edgeFade:settings.edgeFade,
    dark:settings.dark,
    paperStrength:1,
    paperPeriodCss:264,
    wetEdge:0.75,
    depthStrength:1,
    invRenderDpr,
    bank,
    dryBrush
  };
}
function syncInkControls(){
  if(settings.preset==='sumi'||settings.preset==='original')setGalleryInk(settings.preset==='sumi'?'sumi':'color');
  document.documentElement.classList.toggle('blend-multiply',settings.blend==='multiply');
  all('#inkPresets button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.preset===settings.preset));
  all('#inkSwatches button').forEach(b=>{
    const sw=INK_SWATCHES.find(s=>s.id===b.dataset.swatch);
    if(sw)b.firstElementChild.style.background=settings.dark?sw.dark:sw.light;
    b.setAttribute('aria-pressed',b.dataset.swatch===settings.tintName);
  });
  all('#inkBlend button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.blend===settings.blend));
  const pk=$('#inkColor'),hx=$('#inkHex');
  if(pk)pk.value=settings.tintHex;
  if(hx)hx.textContent=settings.tintHex.toUpperCase();
  if(typeof scheduleFilmstrips==='function')scheduleFilmstrips(70);
}
function applyInkPreset(presetId){
  const p=INK_PRESETS.find(x=>x.id===presetId);
  if(!p)return;
  Object.assign(settings,p.cfg,{preset:p.id});
  const sw=INK_SWATCHES.find(s=>s.id===settings.tintName);
  if(sw)settings.tintHex=settings.dark?sw.dark:sw.light;
  sliders.forEach(sync=>sync());
  syncInkControls();
  invalidate();
}
const CATCH_HITSTOP_HOLD_SEC=.032,CATCH_HITSTOP_RAMP_SEC=.036;
function evalImpactSimAdvance(wallAge,holdSec=CATCH_HITSTOP_HOLD_SEC,rampSec=CATCH_HITSTOP_RAMP_SEC){
  if(wallAge<=holdSec)return 0;
  const r=wallAge-holdSec;
  if(r<rampSec){const u=r/rampSec;return rampSec*(u*u*u-0.5*u*u*u*u)}
  return 0.5*rampSec+(r-rampSec);
}
function evalCatchRecoil(wallAge,strength=1){
  if(wallAge<0||wallAge>.17||strength<=0)return 0;
  const recoil=Rig.smooth(0,.024,wallAge)*(1-Rig.smooth(.024,.118,wallAge));
  const rebound=Rig.smooth(.046,.078,wallAge)*(1-Rig.smooth(.078,.15,wallAge));
  return (recoil-.24*rebound)*strength;
}
function pearlRadiusForView(cssW,cssH){
  if(settings.scaleMode==='app')return 13;
  return Rig.clamp(Math.min(cssW,cssH)*.024,9,15);
}
function projectFishOralBasis(spec,pose,view,dpr){
  const p0=pose.lines[0][0],p1=pose.lines[0][1];
  const [p0x,p0y]=MeshRig.project(view,...p0);
  const [p1x,p1y]=MeshRig.project(view,...p1);
  const fdx=(p0x-p1x)/dpr,fdy=(p0y-p1y)/dpr,fl=Math.hypot(fdx,fdy)||1;
  const fx=fdx/fl,fy=fdy/fl;
  const aftX=p1[0]-p0[0],aftY=p1[1]-p0[1],aftL=Math.hypot(aftX,aftY)||1;
  const bs=spec.bellySign||1;
  const upRigX=(aftY/aftL)*bs,upRigY=(-aftX/aftL)*bs;
  const [uPx,uPy]=MeshRig.project(view,p0[0]+upRigX*14,p0[1]+upRigY*14);
  const ux0=uPx/dpr-p0x/dpr,uy0=uPy/dpr-p0y/dpr;
  const dot=ux0*fx+uy0*fy;
  let ux=ux0-fx*dot,uy=uy0-fy*dot;
  const ul=Math.hypot(ux,uy)||1;
  ux/=ul;uy/=ul;
  return {noseX:p0x/dpr,noseY:p0y/dpr,fx,fy,ux,uy,angle:Math.atan2(fy,fx)};
}
function followProfile(id){
  const subj=subjectOf(id),spec=Rig.specs[id];
  if(!subj||subj.kind!=='fauna')return null;
  const arch=subj.archetype;
  if(arch==='coilingSpine')return {kind:'dragon',followScale:.90};
  if(arch==='sentinelIK'||arch==='seatedCompanion')return {kind:'watch'};
  if(arch==='radialPulse')return {kind:'drift',followScale:.68,maxSpeed:id==='cuttlefish'?.92:.78};
  if(arch==='wingedFlier'){
    const h=typeof spec.heading==='number'?spec.heading:Math.PI;
    const baseFacing=Math.cos(h)>=0?1:-1;
    const maxSpeed=id==='kingfisher'?2.15:id==='swallow'?2.05:id==='sparrow'?1.75:1.35;
    const maxPitch=id==='crane'?.44:id==='sparrow'?.52:.56;
    return {kind:'side',restHeading:h,baseFacing,followScale:id==='crane'?.68:.65,maxSpeed,maxPitch};
  }
  if(id==='betta'){
    const h=typeof spec.heading==='number'?spec.heading:3.05;
    return {kind:'side',restHeading:h,baseFacing:Math.cos(h)>=0?1:-1,followScale:.66,maxSpeed:1.15,maxPitch:.44};
  }
  if(arch==='segmentedFlick'){
    return {kind:'side',restHeading:Math.PI,baseFacing:-1,followScale:.66,maxSpeed:1.35,maxPitch:.42};
  }
  if(arch==='spineWave'){
    const h=typeof spec.heading==='number'?spec.heading:0;
    const fast=id==='tadpole';
    return {kind:'turn360',restHeading:h,turnSign:-1,followScale:fast?.62:.66,
      maxSpeed:fast?1.85:1.55,turnRate:fast?6.2:4.8,turnGain:fast?5.4:4.4};
  }
  if(arch==='rayGlide'){
    return {kind:'turn360',restHeading:spec.heading??-Math.PI/2,turnSign:1,followScale:.66,
      maxSpeed:1.25,turnRate:3.1,turnGain:3.4};
  }
  if(arch==='carapacePaddle'){
    return {kind:'turn360',restHeading:spec.heading??-Math.PI/2,turnSign:1,followScale:.66,
      maxSpeed:.92,turnRate:2.7,turnGain:3.0};
  }
  if(arch==='hingedFlitter'){
    const dart=id==='dragonfly'||id==='bee';
    return {kind:'turn360',restHeading:-Math.PI/2,turnSign:-1,followScale:id==='bee'?.60:.64,
      maxSpeed:id==='dragonfly'?2.25:id==='bee'?2.05:1.48,
      turnRate:dart?7.0:4.6,turnGain:dart?6.2:4.2};
  }
  return null;
}
function createNav(id,following=false){
  const prof=followProfile(id);
  const mobile=prof&&prof.kind!=='watch';
  return {
    x:0,y:0,vx:0,vy:0,speed:0,
    heading:prof?.restHeading??0,
    facing:prof?.baseFacing??1,
    pitch:0,steer:0,climb:0,bank:0,flare:0,
    mix:following&&mobile?1:0,
    ptrX:253,ptrY:253,ptrWeight:0
  };
}
function activeStage(){
  return state.view==='mesh'?live[1]:live[0];
}
function unproject(view,px,py){
  const dx=px-view.x,dy=py-view.y;
  const d=view.c*view.c+view.s*view.s||1;
  const rx=(view.c*dx+view.s*dy)/d,ry=(-view.s*dx+view.c*dy)/d;
  return [view.center[0]+(view.flip?-rx:rx),view.center[1]+ry];
}
function dragonStageMetrics(el){
  const w=el.canvas.width||900,h=el.canvas.height||600,dpr=el.dpr||1;
  const baseZ=scale(w,h,dpr);
  const followZ=settings.scaleMode==='app'?baseZ:baseZ*.90;
  const z=Rig.mix(baseZ,followZ,state.nav.mix);
  const unit=Rig.specs.dragon.unit;
  const halfW=(w/(2*z))/unit,halfH=(h/(2*z))/unit;
  const rx=Math.max(4.5,halfW-4.2),ry=Math.max(4,halfH-3.6);
  const pad=16;
  const frameBounds={left:253-w/(2*z)-pad,top:253-h/(2*z)-pad,width:w/z+pad*2,height:h/z+pad*2};
  return {w,h,dpr,z,halfW,halfH,view:{rx,ry},frameBounds};
}
function ensureDragonFlight(el=activeStage()){
  const subj=subjectOf('dragon'),dm=dragonStageMetrics(el);
  if(!state.dragonFlight){
    const seed=Rig.pose('dragon',state.t,state.mode,0,state.burst,state.lag.value,[state.gx,state.gy],{flex:settings.flex,field:state.field});
    state.dragonFlight=subj.rig.createFlight(dm.view,seed);
  }else{
    subj.rig.syncFlightView(state.dragonFlight,dm.view);
  }
  return state.dragonFlight;
}
const state={id:'sumi',view:'code',preferredStudyView:'code',catalogKind:'all',mode:'ambient',t:0,wingPhase:0,swimPhase:0,playing:!matchMedia('(prefers-reduced-motion: reduce)').matches,
  follow:false,wire:false,active:false,tx:0,ty:0,x:0,y:0,gx:0,gy:0,angle:0,burst:0,lag:new Rig.Spring(),
  nav:createNav('sumi',false),dragonFlight:null,
  field:new Field({breeze:[.26,-.03],current:[.18,.03]}),floraState:Object.create(null),landing:0,fallen:[],shedPrev:[],
  pearl:{active:false,age:0,catchTime:.96,duration:2.28,tx:0,ty:-.1,fromLeft:true,seq:0,cooldown:0,heronTarget:null,impactTriggered:false,impactWallAge:-1}};
let tile,archiveIndex=0,prevTime=0,dirty=true,brushTimer,frameRequest=0;
function requestFrame(){
  if(!frameRequest)frameRequest=requestAnimationFrame(frame);
}
function invalidate(){
  dirty=true;
  requestFrame();
}
const stroke={
  enabled:false,playing:false,loop:false,layers:null,timeline:[],totalTime:0,time:0,
  tip:null,builtLayer:-1,builtCount:0,lastTime:-1,hold:0,
  rawCommitted:Paper.canvas(1012),wickedCommitted:Paper.canvas(1012),
  rawLive:Paper.canvas(1012),wickedLive:Paper.canvas(1012)
};
const live=['code','mesh'].map(key=>{
  const art=$('#'+key+' .art'),canvas=art.firstElementChild;
  // A visit to the gallery shouldn't compile two hidden stages' shaders.
  let renderer;
  canvas.addEventListener('repaint',invalidate);
  return {key,art,canvas,overlay:art.lastElementChild,get renderer(){
    if(!renderer){
      renderer=new MeshRig.Renderer(canvas,location.hash==='#canvas2d');
      document.body.dataset.renderer=renderer.backend;
    }
    return renderer;
  }};
});
const habitatEl=(()=>{
  const art=$('#habitat .art'),canvas=art.firstElementChild,overlay=art.lastElementChild;
  return {key:'habitat',art,canvas,overlay,dpr:1,presetId:Habitats.PRESETS[0].id,scene:null};
})();
const legacyEl=(()=>{
  const art=$('#legacy .art'),canvas=art.firstElementChild,overlay=art.lastElementChild;
  return {key:'legacy',art,canvas,overlay,dpr:1,stage:new LegacyCritters.Stage(canvas,overlay)};
})();
const ref=$('#reference canvas');
// The studio can stream the preset's paintings while the field and controls
// are live. Repeated subjects share brushwork, never positions or simulation.
function prepareHabitat(scene){
  const {dark,wet,dry}=settings;
  const key=[dark,wet,dry].join('/');
  if(scene.brushKey===key)return;
  if(scene.brushKey)scene.setBrush({wet,dry},dark);
  scene.brushKey=key;
  const jobs=scene.paintJobs=new Map();
  const {actors,renderer}=scene.habitat;
  for(const actor of actors){
    actor.layers=[];
    const {id,brush}=actor;
    if(jobs.has(id))continue;
    jobs.set(id,{id,brush,ready:art=>{
      if(habitatEl.scene!==scene||scene.paintJobs!==jobs)return;
      for(const other of actors)if(other.id===id){
        renderer.remove(other);
        other.layers=art.layers;
      }
      jobs.delete(id);
      invalidate();
    }});
  }
  thumbnails();
}
function ensureHabitat(reset=false){
  if(reset&&habitatEl.scene){habitatEl.scene.dispose();habitatEl.scene=null}
  if(!habitatEl.scene){
    const w=habitatEl.canvas.width||960,h=habitatEl.canvas.height||560;
    habitatEl.scene=Habitats.createPreset(habitatEl.presetId,{
      canvas:habitatEl.canvas,
      forceCPU:location.hash==='#canvas2d',
      dark:settings.dark,
      brush:{wet:settings.wet,dry:settings.dry},
      width:w,height:h,dpr:habitatEl.dpr||1
    });
    document.body.dataset.renderer=habitatEl.scene.habitat.renderer.backend;
    prepareHabitat(habitatEl.scene);
  }
  return habitatEl.scene;
}
function setHabitatPreset(presetId){
  habitatEl.presetId=presetId;
  const meta=Habitats.PRESETS.find(p=>p.id===presetId)||Habitats.PRESETS[0];
  $('#habitatTitle').textContent=meta.name;
  all('#habitatPresets button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.preset===meta.id));
  if(state.view==='habitat'){
    ensureHabitat(true);syncStudyUrl();
    updateMeta();
  }else if(habitatEl.scene){
    habitatEl.scene.dispose();habitatEl.scene=null;
  }
  invalidate();
}
function sheet(){
  const c=$('#paper'),ctx=c.getContext('2d');
  c.width=innerWidth;c.height=innerHeight;
  ctx.globalAlpha=settings.grain;ctx.fillStyle=ctx.createPattern(tile,'repeat');ctx.fillRect(0,0,c.width,c.height);
}
function size(canvas,w,h){
  if(canvas.width!==w)canvas.width=w;
  if(canvas.height!==h)canvas.height=h;
}
function resize(){
  sheet();
  for(const el of [...live,habitatEl,legacyEl,{art:ref.parentElement,canvas:ref}]){
    const rect=el.art.getBoundingClientRect();
    if(!rect.width)continue;
    el.dpr=Math.min(devicePixelRatio||1,el.renderer?.backend==='Canvas2D'||location.hash==='#canvas2d'?1.15:2);
    const w=Math.round(rect.width*el.dpr),h=Math.round(rect.height*el.dpr);
    el.canvas._dpr=el.dpr;
    size(el.canvas,w,h);if(el.overlay)size(el.overlay,w,h);
    if(el===habitatEl&&habitatEl.scene)habitatEl.scene.resize(w,h,el.dpr);
  }
  drawRef();updateScaleUI();invalidate();
}
function loadScan(key){
  if(!ASSETS[key]||images[key])return;
  const image=images[key]=new Image();
  image.onload=()=>{if(state.id===key){drawRef();invalidate()}};
  // Keep a failed request out of the per-frame loading path.
  image.onerror=()=>{image.failed=true};
  image.src=ASSETS[key];
}
function ink(id){
  if(!ASSETS[id])return null;
  if(!images[id]){loadScan(id);return null}
  if(!images[id].complete||!images[id].naturalWidth)return null;
  const cache=inks[+settings.dark];return cache[id]||(cache[id]=MeshRig.pigment(images[id],settings.dark));
}
function drawRef(){
  if(state.view!=='compare')return;
  const w=ref.width,h=ref.height,ctx=ref.getContext('2d');
  ctx.clearRect(0,0,w,h);
  const src=ink(state.id);
  if(!src)return;
  const [x,y]=Rig.specs[state.id].center;
  const z=scale(w,h,ref._dpr||1);
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(src,w/2-x*z,h/2-y*z,506*z,506*z);
}
function updateScaleUI(){
  all('#scaleMode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.scale===settings.scaleMode));
  const out=$('#scaleReadout');
  if(!out)return;
  const el=state.view==='mesh'?live[1]:live[0];
  const w=el.canvas.width,h=el.canvas.height,dpr=el.dpr||1;
  const m=appScaleMeta(state.id);
  const appPx=Math.round(m.pxPerUnit*m.habitatScale*m.spanUnits);
  const z=w&&h?scale(w,h,dpr):m.pxPerUnit*m.habitatScale*dpr*settings.size;
  const renderedPx=Math.round((z/dpr)*m.spanUnits);
  if(settings.scaleMode==='app'){
    const pct=Math.abs(settings.size-1)<.005?'1:1 app':settings.size.toFixed(2)+'× app';
    out.textContent='~'+renderedPx+' px · '+pct;
  }else{
    const ratio=appPx>0?(renderedPx/appPx):1;
    out.textContent='~'+renderedPx+' px · '+ratio.toFixed(1)+'× app';
  }
}
function setScaleMode(modeName){
  settings.scaleMode=modeName==='app'?'app':'fit';
  drawRef();updateScaleUI();invalidate();
}
function clearCanvas(c){
  const ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,c.width,c.height);
}
function copyCanvas(src,dst){
  const ctx=dst.getContext('2d',{willReadFrequently:true});
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,dst.width,dst.height);ctx.drawImage(src,0,0);
}
function buildStrokeTimeline(layers){
  const tl=[];let acc=0;
  for(let li=0;li<layers.length;li++){
    const layer=layers[li],steps=layer.steps||[];
    for(let si=0;si<steps.length;si++){
      const step=steps[si],dur=step.duration||.12;
      tl.push({layerIndex:li,localIndex:si,part:layer.part,partName:layer.label||layer.part,label:step.label||'Stroke',duration:dur,startTime:acc,endTime:acc+dur,step});
      acc+=dur;
    }
  }
  stroke.layers=layers;stroke.timeline=tl;stroke.totalTime=acc;
  stroke.builtLayer=-1;stroke.builtCount=0;stroke.lastTime=-1;stroke.tip=null;stroke.hold=0;
  const scrub=$('#strokeScrub');
  if(scrub){scrub.max=String(tl.length);scrub.value='0';scrub.style.setProperty('--value','0%')}
}
function stepFloatFromTime(t){
  const tl=stroke.timeline;
  if(!tl.length||t<=0)return 0;
  if(t>=stroke.totalTime)return tl.length;
  for(let i=0;i<tl.length;i++){
    if(t<tl[i].endTime)return i+Rig.clamp((t-tl[i].startTime)/tl[i].duration,0,1);
  }
  return tl.length;
}
function timeFromStepFloat(val){
  const tl=stroke.timeline;
  if(!tl.length||val<=0)return 0;
  if(val>=tl.length)return stroke.totalTime;
  const i=Math.floor(val),f=val-i;
  return tl[i].startTime+f*tl[i].duration;
}
function setStrokePlaying(val){
  stroke.playing=val;
  if(val)requestFrame();
  const btn=$('#strokePlay');
  if(btn){
    icon(btn.firstElementChild,val?'pause':'play');
    btn.setAttribute('aria-label',val?'Pause stroke drawing':'Play stroke drawing');
  }
}
function updateStrokeUI(countText,detailText,stepFloat){
  const total=stroke.timeline.length,scrub=$('#strokeScrub');
  markLayer(stepFloat);
  $('#strokeCount').textContent=countText;
  $('#strokeDetail').textContent=detailText?'· '+detailText:'';
  if(scrub){
    scrub.value=String(stepFloat);
    scrub.style.setProperty('--value',(total?100*stepFloat/total:0)+'%');
  }
}
function syncStrokeFrame(force=false){
  if(!stroke.enabled||!stroke.layers)return;
  if(!force&&stroke.time===stroke.lastTime)return;
  stroke.lastTime=stroke.time;
  const renderer=live[0].renderer,layers=stroke.layers,tl=stroke.timeline;
  if(!tl.length||stroke.time>=stroke.totalTime){
    for(let i=0;i<layers.length;i++){
      renderer.setHidden(i,false);
      renderer.updateSource(i,layers[i].finished);
    }
    stroke.tip=null;
    updateStrokeUI(tl.length+' / '+tl.length,'Complete',tl.length);
    return;
  }
  if(stroke.time<=0){
    for(let i=0;i<layers.length;i++)renderer.setHidden(i,true);
    stroke.tip=null;
    updateStrokeUI('0 / '+tl.length,'Blank paper',0);
    return;
  }
  let idx=tl.length-1;
  for(let i=0;i<tl.length;i++){
    if(stroke.time<tl[i].endTime){idx=i;break}
  }
  const entry=tl[idx],li=entry.layerIndex,localIdx=entry.localIndex;
  const p=Rig.clamp((stroke.time-entry.startTime)/entry.duration,0,1);
  for(let i=0;i<li;i++){
    renderer.setHidden(i,false);
    renderer.updateSource(i,layers[i].finished);
  }
  for(let i=li+1;i<layers.length;i++)renderer.setHidden(i,true);
  renderer.setHidden(li,false);
  const layer=layers[li],steps=layer.steps;
  if(stroke.builtLayer===li&&stroke.builtCount<=localIdx){
    const committedBrush=new Paper.Brush(settings,layer.seed,{canvas:stroke.rawCommitted});
    for(let k=stroke.builtCount;k<localIdx;k++){
      Paper.replayOp(committedBrush,steps[k],1);
      Paper.wickRect(stroke.rawCommitted,stroke.wickedCommitted,settings,layer.seed,steps[k].bounds);
    }
    stroke.builtCount=localIdx;
  }else{
    clearCanvas(stroke.rawCommitted);clearCanvas(stroke.wickedCommitted);
    const committedBrush=new Paper.Brush(settings,layer.seed,{canvas:stroke.rawCommitted});
    const boxes=[];
    for(let k=0;k<localIdx;k++){
      Paper.replayOp(committedBrush,steps[k],1);
      boxes.push(steps[k].bounds);
    }
    if(localIdx>0){
      Paper.wickRect(stroke.rawCommitted,stroke.wickedCommitted,settings,layer.seed,Paper.unionBounds(boxes));
    }
    stroke.builtLayer=li;stroke.builtCount=localIdx;
  }
  if(p<=.001){
    renderer.updateSource(li,stroke.wickedCommitted,true);
    const prev=idx>0?tl[idx-1]:null;
    stroke.tip=null;
    updateStrokeUI(idx+' / '+tl.length,prev?prev.partName+' · '+prev.label:'Blank paper',idx);
  }else{
    copyCanvas(stroke.rawCommitted,stroke.rawLive);
    const liveBrush=new Paper.Brush(settings,layer.seed,{canvas:stroke.rawLive});
    Paper.replayOp(liveBrush,entry.step,p);
    copyCanvas(stroke.wickedCommitted,stroke.wickedLive);
    Paper.wickRect(stroke.rawLive,stroke.wickedLive,settings,layer.seed,entry.step.bounds);
    renderer.updateSource(li,stroke.wickedLive,true);
    const xy=entry.step.tip?entry.step.tip(p):null;
    stroke.tip=xy?{bind:Rig.bind(state.id,xy[0],xy[1],entry.part)}:null;
    updateStrokeUI((idx+1)+' / '+tl.length,entry.partName+' · '+entry.label,idx+p);
  }
}
function revealPainting(){
  for(const [i,layer] of (stroke.layers??[]).entries()){
    live[0].renderer.setHidden(i,false);
    live[0].renderer.updateSource(i,layer.finished);
  }
}
function setStrokeMode(on){
  stroke.enabled=on;
  if(on){state.dragonFlight=null;state.nav=createNav(state.id,false);}
  $('#strokeMode').checked=on;
  $('#strokeBar').hidden=!on;
  refreshStudyMode();
  resize();
  if(on){
    if(state.view==='mesh'||state.view==='legacy'||state.view==='habitat')changeView(hasScan(state.id)?'compare':'code');
    if(!stroke.layers){repaint(true);return}
    stroke.time=0;stroke.hold=0;stroke.lastTime=-1;
    setStrokePlaying(true);syncStrokeFrame(true);invalidate();
  }else{
    setStrokePlaying(false);stroke.tip=null;
    revealPainting();
    invalidate();
  }
}
function replayStroke(){
  if(!stroke.enabled){setStrokeMode(true);return}
  stroke.time=0;stroke.hold=0;stroke.lastTime=-1;
  setStrokePlaying(true);syncStrokeFrame(true);invalidate();
}
function seekStroke(step){
  setStrokePlaying(false);
  stroke.hold=0;
  stroke.time=timeFromStepFloat(step);
  syncStrokeFrame(true);invalidate();
}
function stepStroke(delta){
  if(!stroke.enabled||!stroke.timeline.length)return;
  const cur=stepFloatFromTime(stroke.time);
  const target=delta>0
    ?Math.min(stroke.timeline.length,Math.floor(cur+1e-4)+1)
    :Math.max(0,Math.ceil(cur-1e-4)-1);
  seekStroke(target);
}
function repaint(restartStroke=false){
  clearTimeout(brushTimer);
  if(state.view==='habitat'){
    prepareHabitat(ensureHabitat());
    stroke.pending=true;
  }else paintStudy(restartStroke);
  invalidate();
  scheduleFilmstrips(20);
}
function paintStudy(restartStroke=false){
  stroke.pending=false;
  const posed=subjectOf(state.id).renderFrame;
  const key=[state.id,settings.dark,settings.wet,settings.dry,settings.grain,posed&&gallery.ink].join('/');
  if(stroke.paintKey===key){
    if(!stroke.enabled)revealPainting();
    else if(restartStroke)replayStroke();
    refreshStudyMode();
    return;
  }
  const prevRatio=stroke.totalTime>0?stroke.time/stroke.totalTime:0;
  const layers=Creatures.paint(state.id,posed?{...settings,ink:gallery.ink}:settings,true);
  live[0].renderer.set(state.id,layers);
  stroke.paintKey=key;
  buildStrokeTimeline(layers);
  stroke.time=restartStroke?0:prevRatio*stroke.totalTime;
  listLayers(layers);
  if(stroke.enabled){
    if(restartStroke)setStrokePlaying(true);
    syncStrokeFrame(true);
  }
  invalidate();
  // The rig pivot can be far from the optical center (jellyfish bell,
  // tadpole skull). Fit the actual ink, leaving the rig origins untouched.
  if(!hasScan(state.id)){
    const edges=new Set();
    let x0=506,y0=506,x1=0,y1=0;
    for(const {mesh} of live[0].renderer.layers){
      const boundary=new Map();
      for(const v of mesh.vertices){
        x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);
        y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);
        // Keep one support point in each direction for every moving part.
        for(const [i,d] of [v.x,-v.x,v.y,-v.y,v.x+v.y,v.x-v.y,v.y-v.x,-v.x-v.y].entries()){
          if(!boundary.has(i)||boundary.get(i).d<d)boundary.set(i,{d,v});
        }
      }
      for(const {v} of boundary.values())edges.add(v);
    }
    extremities[state.id]=[...edges];
    artworkCenters[state.id]=[(x0+x1)/2,(y0+y1)/2];
  }
}
function setLegacySpecies(sp){
  legacyEl.stage.species=sp;
  all('#legacySpecies button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sp===sp));
  invalidate();
}
function setLegacyTint(tint){
  legacyEl.stage.tint=tint;
  all('#legacyTints button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tint===tint));
  invalidate();
}
function setLegacyFullOpacity(full){
  legacyEl.stage.fullOpacity=full;
  const btn=$('#legacyOpacity');
  if(btn){
    btn.setAttribute('aria-pressed',full);
    btn.textContent=full?'100%':'45%';
  }
  invalidate();
}
function setDropBtn(active){
  const btn=$('#dropPearl');
  if(btn)btn.dataset.active=active?'true':'false';
}
function syncActionButton(){
  const btn=$('#dropPearl');
  if(!btn)return;
  const subj=subjectOf(state.id);
  const label=state.view==='habitat'||subj.kind==='flora'?'Gust & ripple':state.id==='dragon'?'Pearl flight ↗':hasPearl(state.id)?'Drop pearl':'Impulse';
  btn.querySelector('span').textContent=label;
  btn.title=label+' (P)';
  btn.setAttribute('aria-label',label);
}
function updateMeta(){
  const el=$('#subjectMeta');
  if(!el)return;
  if(state.view==='habitat'){
    const meta=Habitats.PRESETS.find(p=>p.id===habitatEl.presetId)||Habitats.PRESETS[0];
    el.innerHTML='<strong>'+meta.name+'</strong> · '+meta.summary;
    return;
  }
  const subj=subjectOf(state.id);
  const group=subj.group?subj.group+' · ':'';
  el.innerHTML='<strong>'+(subj.name||subj.id)+'</strong> · '+group+rigTitle(subj.archetype)+(subj.summary?' · '+subj.summary:'');
}
function updateTip(){
  if(state.view==='habitat'){
    $('#tip').textContent='Move to sway & guide gaze · Click for wind gust & ripple · Press P to pulse';
    return;
  }
  const subj=subjectOf(state.id);
  if(subj.kind==='flora'){
    $('#tip').textContent='Drag to bend with wind · Click for gust & ripple · Press P to pulse';
    return;
  }
  const prof=followProfile(state.id);
  $('#tip').textContent=state.mode==='pearl'&&hasPearl(state.id)
    ?'Click any live study to drop a pearl · Press P to drop'
    :state.follow?(prof?.kind==='dragon'?'Move to lead flight · Hold to coil · Click to surge'
      :prof?.kind==='watch'?'Move to guide gaze · Click to impulse · Press P for action'
      :'Move to guide · Click to dart · Press P for action')
    :'Click a live study for impulse · Press P for action';
}
function filterCatalog(kind){
  state.catalogKind=kind;
  thumbnails();
  all('#catalogFilter button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind));
  let visible=0;
  for(const b of all('#species button')){
    const show=kind==='all'||b.dataset.kind===kind;
    b.hidden=!show;
    if(show)visible++;
  }
  $('#species').dataset.centered=visible<=6?'true':'false';
}
function triggerStudioField(nx=0,ny=0){
  const x=253+nx*180,y=253+ny*180;
  state.field.addGust(x,y,nx>=0?1.35:-1.35,-.28);
  state.field.addRipple(x,y,1.1);
  state.landing+=1.35;
  state.burst=1;
  if(!state.playing)playing(true);
  invalidate();
}
function dropPearl(tx,ty,fromLeft){
  if(state.view==='habitat'){
    const scene=ensureHabitat();
    const w=habitatEl.canvas.width||960,h=habitatEl.canvas.height||560;
    scene.pulse(typeof tx==='number'?(tx*.5+.5)*w:w*.5,typeof ty==='number'?(ty*.5+.5)*h:h*.5);
    if(!state.playing)playing(true);
    invalidate();
    return;
  }
  if(state.id==='dragon'&&tx==null){openDragonFlight();return}
  if(!hasPearl(state.id)){
    triggerStudioField(typeof tx==='number'?tx:0,typeof ty==='number'?ty:0);
    return;
  }
  const p=state.pearl,s=Rig.specs[state.id];
  p.seq++;
  const xs=[0,-.2,.18,-.12,.22],ys=[-.1,-.22,-.04,-.18];
  p.tx=typeof tx==='number'?Rig.clamp(tx,-.58,.58):xs[p.seq%xs.length];
  p.ty=typeof ty==='number'?Rig.clamp(ty,-.46,.24):ys[p.seq%ys.length];
  p.fromLeft=typeof fromLeft==='boolean'?fromLeft:(typeof tx==='number'&&Math.abs(tx)>.14?tx>0:p.seq%2===1);
  if(s.spine){p.catchTime=.96;p.duration=2.34;p.heronTarget=null}
  else if(s.wings){p.catchTime=.88;p.duration=2.16;p.heronTarget=null}
  else{
    p.catchTime=.84;p.duration=2.58;
    // Freeze a reachable 506-space bill-tip strike target inside the heron's neck arc
    const baseTx=Rig.clamp(113+p.tx*78,48,176);
    const baseTy=Rig.clamp(128+p.ty*84+24,78,228);
    const chest=[220,226],maxReach=s.neckTotalLen*.91+62;
    const dx=baseTx-chest[0],dy=baseTy-chest[1],d=Math.hypot(dx,dy)||1;
    const k=d>maxReach?maxReach/d:1;
    p.heronTarget=[chest[0]+dx*k,chest[1]+dy*k];
  }
  p.age=0;p.active=true;p.cooldown=0;p.impactTriggered=false;p.impactWallAge=-1;
  setDropBtn(true);
  if(!state.playing)playing(true);
  invalidate();
}
function stopPearl(){
  state.pearl.active=false;state.pearl.cooldown=0;state.pearl.impactTriggered=false;state.pearl.impactWallAge=-1;
  setDropBtn(false);
  for(const el of live)el.canvas.style.opacity='';
}
function syncScanNav(){
  const scan=hasScan(state.id);
  $('[data-open=code]').hidden=!scan;
  for(const view of ['compare','mesh']){
    const btn=$('#views [data-view='+view+']');
    if(!btn)continue;
    btn.disabled=!scan;
    btn.title=scan?'':'Available for reference-backed studies';
  }
}
function select(id,initialView){
  clearFilmInspect(false);
  if(images[id]?.failed)delete images[id];
  Object.assign(state,{id,t:0,wingPhase:0,swimPhase:0,active:false,x:0,y:0,gx:0,gy:0,angle:0,burst:0,lag:new Rig.Spring(),
    nav:createNav(id,state.follow&&!stroke.enabled),dragonFlight:null,
    floraState:Object.create(null),landing:0,fallen:[],shedPrev:[]});
  all('#species button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id&&state.view!=='habitat'));
  const activeBtn=$('#species [data-id="'+id+'"]');
  if(activeBtn){
    // A direct rig or replay link should open with the chosen study in view.
    const instant=gallery.navigating||matchMedia('(prefers-reduced-motion: reduce)').matches;
    activeBtn.scrollIntoView({inline:gallery.navigating?'center':'nearest',block:'nearest',behavior:instant?'instant':'smooth'});
  }
  setLegacySpecies(LegacyCritters.MAP_FROM_STUDIO[id]||'koi');
  syncScanNav();
  if(initialView)changeView(initialView);
  else if(hasScan(id)){
    if(state.view==='habitat'||state.view==='legacy')changeView(state.preferredStudyView);
    else if(state.view==='code'&&state.preferredStudyView==='compare'&&!stroke.enabled)changeView('compare');
  }else{
    if(state.view==='compare'||state.view==='mesh'||state.view==='habitat'||state.view==='legacy')changeView('code',false);
  }
  repaint(stroke.enabled);drawRef();updateScaleUI();syncActionButton();updateMeta();updateTip();
  if(state.mode==='pearl'&&hasPearl(id)&&state.view!=='habitat')dropPearl();
  else stopPearl();
}
function theme(){
  document.documentElement.classList.toggle('dark',settings.dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',settings.dark?'#141824':'#f5f1e8');
  $('#theme').setAttribute('aria-pressed',settings.dark);
  $('#theme span').textContent=settings.dark?'Aizome Nocturne':'Dawn Paper';
  $('#theme').title='Switch to '+(settings.dark?'Dawn Paper':'Aizome Nocturne');
  $('#theme').setAttribute('aria-label',$('#theme').title);
  icon($('#theme i'),settings.dark?'moon':'sun');
  clearPortraits(true);
  tile=Paper.substrate(settings.dark);sheet();
  const sw=INK_SWATCHES.find(s=>s.id===settings.tintName);
  if(sw)settings.tintHex=settings.dark?sw.dark:sw.light;
  syncInkControls();
  if(inGallery())return;
  drawRef();
  repaint();
}
function changeView(view,remember=true){
  if((view==='compare'||view==='mesh')&&!hasScan(state.id))view='code';
  if(remember&&(view==='compare'||view==='code'||view==='mesh'))state.preferredStudyView=view;
  state.view=view;$('#studies').dataset.view=view;state.active=false;
  thumbnails();
  refreshStudyMode();
  all('#views button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));
  all('#species button').forEach(b=>b.setAttribute('aria-pressed',view!=='habitat'&&b.dataset.id===state.id));
  for(const {key} of [...live,legacyEl]){
    const b=$('[data-open='+key+']');
    if(!b)continue;
    icon(b.firstElementChild,key===view?'shrink':'expand');
    const name=key==='code'?'procedural':key==='mesh'?'mesh':'Yubai';
    b.setAttribute('aria-label',key===view?'Return to comparison':'Expand '+name+' study');
  }
  if(view==='habitat'){
    $('#habitatPresets [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
    stopPearl();
    if(stroke.enabled)setStrokeMode(false);
    resize();
    prepareHabitat(ensureHabitat());
  }else{
    resize();
    if(stroke.pending)paintStudy();
  }
  syncActionButton();updateMeta();updateTip();syncStudyUrl();
}
function mode(name){
  state.mode=name;all('#loops button').forEach(b=>b.setAttribute('aria-pressed',b.textContent.toLowerCase()===name));
  if(name==='pearl'){if(!state.pearl.active)dropPearl()}
  else stopPearl();
  updateTip();invalidate();
}
function playing(value){
  state.playing=value;$('#play span').textContent=value?'Pause':'Play';icon($('#play i'),value?'pause':'play');
  if(value){clearFilmInspect(false);requestFrame()}
  if(stroke.enabled){
    if(!value)setStrokePlaying(false);
    else if(stroke.time<stroke.totalTime)setStrokePlaying(true);
  }
  prevTime=performance.now();
}
function follow(on){
  state.follow=on;state.active=false;$('#follow').checked=on;
  if(!on){
    state.dragonFlight=null;
    if(!state.playing)state.nav=createNav(state.id,false);
  }else if(!stroke.enabled){
    const prof=followProfile(state.id);
    if(prof?.kind==='dragon'){
      state.nav=createNav('dragon',false);
      ensureDragonFlight();
    }else if(prof?.kind==='turn360'&&state.nav.mix<.02){
      state.nav.heading=Rig.wrap(prof.restHeading+state.angle);
    }
  }
  updateTip();
  invalidate();
}
function original(index){
  archiveIndex=(index+keys.length)%keys.length;
  const key=keys[archiveIndex];
  $('#painting').src=images[key]?.src||ASSETS[key];$('#painting').alt=names[key]+' original watercolor';
  $('#originalTitle').textContent=names[key];$('#count').textContent='0'+(archiveIndex+1)+' / 06';
}
const sliders=[];
function range(key,label,min,max,step,targetSel){
  const motion=key==='speed'||key==='flex'||key==='size';
  const shader=targetSel==='#inkSliders';
  const container=document.createElement('label');container.className='range';
  container.innerHTML='<span>'+label+'</span><input type="range" id="range-'+key+'" min="'+min+'" max="'+max+'" step="'+step+'"><output></output>';
  $(targetSel||(motion?'#speed':'#brushes')).append(container);
  const input=container.querySelector('input');
  function sync(){
    const v=settings[key];input.value=v;input.style.setProperty('--value',100*(v-min)/(max-min)+'%');
    container.lastChild.textContent=(motion||key==='density')?v.toFixed(2)+'×':Math.round(v*100)+'%';
  }
  input.oninput=()=>{
    settings[key]=+input.value;sync();
    if(shader){settings.preset='custom';syncInkControls();invalidate();return}
    if(key==='size'){drawRef();updateScaleUI();invalidate();return}
    if(key==='grain')sheet();
    if(motion){invalidate();if(key==='flex'&&typeof scheduleFilmstrips==='function')scheduleFilmstrips(75)}else{clearTimeout(brushTimer);brushTimer=setTimeout(repaint,95)}
  };
  sliders.push(sync);sync();
}
function controls(){
  const faunaCount=catalog.filter(s=>s.kind==='fauna').length;
  const floraCount=catalog.filter(s=>s.kind==='flora').length;
  const filterBtns=all('#catalogFilter button');
  if(filterBtns[0])filterBtns[0].lastElementChild.textContent=String(catalog.length);
  if(filterBtns[1])filterBtns[1].lastElementChild.textContent=String(faunaCount);
  if(filterBtns[2])filterBtns[2].lastElementChild.textContent=String(floraCount);
  for(const b of filterBtns)b.onclick=()=>filterCatalog(b.dataset.kind);
  for(const s of catalog){
    const b=document.createElement('button');b.dataset.id=s.id;b.dataset.kind=s.kind;
    const title=s.name||names[s.id]||s.id;
    b.setAttribute('aria-label',title);
    b.title=title+(s.summary?' · '+s.summary:'');
    const label=document.createElement('span');label.textContent=title;
    b.append(Paper.canvas(136),label);
    b.onclick=()=>select(s.id);$('#species').append(b);
  }
  initGallery();
  for(const pr of Habitats.PRESETS){
    const b=document.createElement('button');b.dataset.preset=pr.id;b.textContent=pr.name;
    b.title=pr.summary;
    b.setAttribute('aria-pressed',pr.id===habitatEl.presetId);
    b.onclick=()=>setHabitatPreset(pr.id);
    $('#habitatPresets').append(b);
  }
  $('#habitatGust').onclick=()=>dropPearl();
  range('speed','Speed',.05,2,.05);
  range('flex','Joint flex',.35,1.5,.05);
  range('size','Size',.35,1.8,.05);
  range('wet','Wetness & pooling',0,1,.01);range('dry','Dry-brush split',0,1,.01);range('grain','Paper grain',0,1,.01);
  range('opacity','Opacity',.15,1,.01,'#inkSliders');
  range('monochrome','Sumi mono',0,1,.01,'#inkSliders');
  range('tintStrength','Tint strength',0,1,.01,'#inkSliders');
  range('density','Ink density',.45,1.6,.02,'#inkSliders');
  range('washSoftness','Wash bleed',0,1,.01,'#inkSliders');
  range('edgeFade','Ghost veil',0,1,.01,'#inkSliders');
  for(const pr of INK_PRESETS){
    const b=document.createElement('button');b.dataset.preset=pr.id;b.textContent=pr.label;
    b.setAttribute('aria-pressed',pr.id===settings.preset);
    b.onclick=()=>applyInkPreset(pr.id);
    $('#inkPresets').append(b);
  }
  for(const sw of INK_SWATCHES){
    const b=document.createElement('button');b.dataset.swatch=sw.id;b.title=sw.label;b.setAttribute('aria-label',sw.label);
    b.setAttribute('aria-pressed',sw.id===settings.tintName);
    const dot=document.createElement('span');dot.style.background=sw.light;b.append(dot);
    b.onclick=()=>{
      settings.tintName=sw.id;settings.tintHex=settings.dark?sw.dark:sw.light;
      if(settings.tintStrength<.05){settings.tintStrength=.55;sliders.forEach(sync=>sync())}
      settings.preset='custom';syncInkControls();invalidate();
    };
    $('#inkSwatches').append(b);
  }
  $('#inkColor').oninput=e=>{
    settings.tintName='custom';settings.tintHex=e.target.value;
    if(settings.tintStrength<.05){settings.tintStrength=.55;sliders.forEach(sync=>sync())}
    settings.preset='custom';syncInkControls();invalidate();
  };
  for(const b of all('#inkBlend button')){
    b.onclick=()=>{settings.blend=b.dataset.blend;settings.preset='custom';syncInkControls();invalidate()};
  }
  for(const b of all('#scaleMode button')){
    b.onclick=()=>setScaleMode(b.dataset.scale);
  }
  $('#copyInkConfig').onclick=()=>{
    const m=appScaleMeta(state.id);
    const el=state.view==='mesh'?live[1]:live[0];
    const w=el.canvas.width,h=el.canvas.height,dpr=el.dpr||1;
    const z=w&&h?scale(w,h,dpr):m.pxPerUnit*m.habitatScale*dpr*settings.size;
    const effPxPerUnit=(z/dpr)/m.habitatScale;
    const renderedCssPx=Math.round((z/dpr)*m.spanUnits);
    const cfg={
      species:state.id,
      preset:settings.preset,
      dark:settings.dark,
      scaleMode:settings.scaleMode,
      size:+settings.size.toFixed(2),
      appPxPerUnit:+effPxPerUnit.toFixed(3),
      renderedCssPx,
      opacity:+settings.opacity.toFixed(2),
      monochrome:+settings.monochrome.toFixed(2),
      tintName:settings.tintName,
      tintHex:settings.tintHex,
      tintStrength:+settings.tintStrength.toFixed(2),
      density:+settings.density.toFixed(2),
      washSoftness:+settings.washSoftness.toFixed(2),
      edgeFade:+settings.edgeFade.toFixed(2),
      blend:settings.blend,
      wet:+settings.wet.toFixed(2),
      dry:+settings.dry.toFixed(2),
      grain:+settings.grain.toFixed(2)
    };
    const json=JSON.stringify(cfg,null,2);
    const label=$('#copyInkConfig span');
    const flash=()=>{label.textContent='Copied!';setTimeout(()=>label.textContent='Copy config',1400)};
    if(navigator.clipboard?.writeText){navigator.clipboard.writeText(json).then(flash,()=>{prompt('Living Ink config:',json)})}
    else{prompt('Living Ink config:',json)}
  };
  syncInkControls();
  for(const b of all('#views button'))b.onclick=()=>changeView(b.dataset.view);
  for(const b of all('#loops button'))b.onclick=()=>mode(b.textContent.toLowerCase());
  for(const b of all('[data-open]'))b.onclick=()=>{
    const key=b.dataset.open;
    if(key==='reference'){original(keys.indexOf(state.id));$('#archive').showModal()}
    else changeView(key===state.view?'compare':key);
  };
  $('#close').onclick=()=>$('#archive').close();
  $('#next').onclick=()=>original(archiveIndex+1);$('#prev').onclick=()=>original(archiveIndex-1);
  $('#archive').onclick=e=>{if(e.target===$('#archive')&&!e.target.matches(':hover'))e.target.close()};
  $('#dropPearl').onclick=()=>dropPearl();
  $('#theme').onclick=()=>{settings.dark=!settings.dark;theme()};
  $('#play').onclick=()=>playing(!state.playing);
  $('#strokeMode').onchange=e=>{clearFilmInspect();setStrokeMode(e.target.checked)};
  $('#strokePlay').onclick=()=>{
    if(!stroke.enabled)return;
    if(!stroke.playing&&stroke.time>=stroke.totalTime){replayStroke();return}
    setStrokePlaying(!stroke.playing);prevTime=performance.now();
  };
  $('#strokePrev').onclick=()=>stepStroke(-1);
  $('#strokeNext').onclick=()=>stepStroke(1);
  $('#strokeReplay').onclick=()=>replayStroke();
  $('#strokeLoop').onclick=()=>{
    stroke.loop=!stroke.loop;
    $('#strokeLoop').setAttribute('aria-pressed',stroke.loop);
    if(stroke.loop&&stroke.enabled&&stroke.time>=stroke.totalTime&&!stroke.playing){replayStroke()}
  };
  $('#strokeScrub').oninput=e=>{if(stroke.enabled)seekStroke(+e.target.value)};
  $('#wire').onchange=e=>{state.wire=e.target.checked;refreshStudyMode();invalidate();scheduleFilmstrips(30)};
  $('#follow').onchange=e=>follow(e.target.checked);
  for(const s of LegacyCritters.SPECIES){
    const b=document.createElement('button');b.dataset.sp=s.id;b.textContent=s.short;
    b.title='Current app · '+s.label;
    b.onclick=()=>setLegacySpecies(s.id);
    $('#legacySpecies').append(b);
  }
  for(const b of all('#legacyTints button'))b.onclick=()=>setLegacyTint(b.dataset.tint);
  $('#legacyOpacity').onclick=()=>setLegacyFullOpacity(!legacyEl.stage.fullOpacity);
  $('#reset').onclick=()=>{
    Object.assign(settings,defaults);
    const sw=INK_SWATCHES.find(s=>s.id===settings.tintName);
    if(sw)settings.tintHex=settings.dark?sw.dark:sw.light;
    sliders.forEach(sync=>sync());syncInkControls();updateScaleUI();mode('ambient');follow(false);
    $('#wire').checked=state.wire=false;
    stroke.loop=false;$('#strokeLoop').setAttribute('aria-pressed','false');
    setStrokeMode(false);
    setLegacyTint('dawn');setLegacyFullOpacity(false);
    sheet();select(state.id);
  };
  document.addEventListener('keydown',e=>{
    if($('#reuse').open||$('#library').open)return;
    if(inGallery()){
      if(e.code==='Space'&&!e.repeat&&!e.target.closest('input,button')){
        e.preventDefault();galleryPlaying(!gallery.playing);
      }
      return;
    }
    if($('#archive').open){
      if(e.key==='ArrowRight')original(archiveIndex+1);
      if(e.key==='ArrowLeft')original(archiveIndex-1);
    }else if(stroke.enabled&&!e.target.matches('input,button')&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
      e.preventDefault();stepStroke(e.key==='ArrowRight'?1:-1);
    }else if(e.code==='Space'&&!e.target.matches('input,button')){
      e.preventDefault();playing(!state.playing);
    }else if((e.key==='p'||e.key==='P')&&!e.target.matches('input,button')){
      e.preventDefault();dropPearl();
    }
  });
  for(const {art} of [...live,legacyEl]){
    let lastPx=0,lastPy=0,hasLast=false;
    function aim(e){
      const r=art.getBoundingClientRect();
      state.tx=Rig.clamp((e.clientX-r.left)/r.width*2-1,-1,1);
      state.ty=Rig.clamp((e.clientY-r.top)/r.height*2-1,-1,1);
    }
    art.onpointermove=e=>{
      const flora=subjectOf(state.id).kind==='flora';
      if(state.follow||flora){
        aim(e);state.active=true;
        if(flora){
          const px=253+state.tx*220,py=253+state.ty*220;
          if(hasLast){
            const vx=(px-lastPx)/42,vy=(py-lastPy)/42;
            if(Math.hypot(vx,vy)>.05)state.field.addGust(px,py,Rig.clamp(vx,-1.8,1.8),Rig.clamp(vy,-1.2,1.2));
          }
          lastPx=px;lastPy=py;hasLast=true;
        }
      }
    };
    art.onpointerleave=()=>{state.active=false;hasLast=false};
    art.onpointerdown=e=>{
      aim(e);
      if(state.mode==='pearl'&&hasPearl(state.id)){
        dropPearl(state.tx,state.ty);
        return;
      }
      if(subjectOf(state.id).kind==='flora'){
        triggerStudioField(state.tx,state.ty);
        return;
      }
      state.burst=1;state.active=state.follow;
      if(!state.playing)playing(true);
    };
  }
  {
    const art=habitatEl.art;
    function habitatCoords(e){
      const r=art.getBoundingClientRect(),dpr=habitatEl.dpr||1;
      return [(e.clientX-r.left)*dpr,(e.clientY-r.top)*dpr];
    }
    art.onpointermove=e=>{
      if(!habitatEl.scene)return;
      const [px,py]=habitatCoords(e);
      habitatEl.scene.setPointer(px,py,true);
    };
    art.onpointerleave=()=>{
      if(habitatEl.scene)habitatEl.scene.setPointer(0,0,false);
    };
    art.onpointerdown=e=>{
      const scene=ensureHabitat();
      const [px,py]=habitatCoords(e);
      scene.setPointer(px,py,true);
      scene.pulse(px,py);
      if(!state.playing)playing(true);
      invalidate();
    };
  }
}
function scale(w,h,dpr=1){
  if(settings.scaleMode==='app'){
    const m=appScaleMeta(state.id);
    return m.pxPerUnit*m.habitatScale*dpr*settings.size;
  }
  return Math.min(w,h)*(state.view==='compare'?1.06:1.03)/506*settings.size;
}
function advance(dt){
  if(state.view==='habitat'){
    ensureHabitat().step(dt);
    return;
  }
  const s=state,spec=Rig.specs[s.id],subj=subjectOf(s.id),tracking=s.active||s.burst>.09;
  s.t+=dt;s.burst*=Math.exp(-3.35*dt);
  s.field.step(dt);
  for(const f of s.fallen){
    const [u,v]=s.field.wind(f.x,f.y);
    f.x+=dt*(12+u*28);f.y+=dt*(20+v*14);f.age+=dt;
  }
  s.fallen=s.fallen.filter(f=>f.age<4.5);
  let phaseDt=dt;
  if(s.pearl.active){
    const p=s.pearl;
    const prevAge=p.age;
    if(!p.impactTriggered){
      if(prevAge+dt>=p.catchTime){
        const preDt=Math.max(0,p.catchTime-prevAge);
        const remWall=Math.max(0,dt-preDt);
        p.impactTriggered=true;
        p.impactWallAge=remWall;
        p.age=p.catchTime+evalImpactSimAdvance(remWall);
        phaseDt=p.age-prevAge;
      }else{
        p.age=prevAge+dt;
      }
    }else{
      const prevWall=p.impactWallAge;
      const nextWall=prevWall+dt;
      p.impactWallAge=nextWall;
      const simDelta=evalImpactSimAdvance(nextWall)-evalImpactSimAdvance(prevWall);
      p.age+=simDelta;
      phaseDt=simDelta;
    }
    if(p.age>=p.duration){
      p.active=false;p.cooldown=.36;p.impactTriggered=false;p.impactWallAge=-1;setDropBtn(false);
      for(const el of live)el.canvas.style.opacity='';
    }
  }else if(s.mode==='pearl'&&hasPearl(s.id)){
    s.pearl.cooldown-=dt;
    if(s.pearl.cooldown<=0)dropPearl();
  }else if(s.mode==='pearl'&&subj.kind==='flora'){
    s.pearl.cooldown-=dt;
    if(s.pearl.cooldown<=0){s.pearl.cooldown=2.2;triggerStudioField(.18*Math.sin(s.t),-.1)}
  }
  const prof=followProfile(s.id),nav=s.nav;
  const followOn=s.follow&&!stroke.enabled&&!s.pearl.active&&!!prof;
  const stageEl=activeStage();
  const sw=Math.max(1,stageEl.canvas.width||900),sh=Math.max(1,stageEl.canvas.height||600);
  const halfMin=Math.min(sw,sh)*.5,aspectX=sw/(2*halfMin),aspectY=sh/(2*halfMin);
  const paceMul=s.mode==='dart'?1.36:s.mode==='glide'?.64:s.mode==='breathe'?.36:1;
  let speedBoost=0;
  if(prof?.kind==='dragon'){
    if(followOn){
      nav.mix+=(1-nav.mix)*(1-Math.exp(-5.5*dt));
      if(nav.mix>.998)nav.mix=1;
      const dm=dragonStageMetrics(stageEl);
      const flight=ensureDragonFlight(stageEl);
      if(tracking){
        flight.lead(s.tx*dm.halfW,s.ty*dm.halfH);
      }else if(flight.guide&&flight.release===Infinity){
        flight.letGo();
      }
      const stepDt=dt*paceMul*(tracking?1.25:1)*(1+.45*s.burst);
      if(stepDt>.025){flight.step(stepDt*.5);flight.step(stepDt*.5);}
      else flight.step(stepDt);
      s.x=Rig.clamp(flight.head.x/Math.max(1,dm.halfW),-1,1);
      s.y=Rig.clamp(flight.head.y/Math.max(1,dm.halfH),-1,1);
      s.gx=s.x;s.gy=s.y;s.angle=0;
      s.lag.update(.65*Math.sin(5.15*s.t)+s.burst*1.2,dt);
    }else{
      nav.mix=0;
      s.dragonFlight=null;
      const step=1-Math.exp(-(4.4+13*s.burst)*dt),x=s.x,y=s.y;
      s.x+=((tracking?s.tx:0)-x)*step;s.y+=((tracking?s.ty:0)-y)*step;
      const gStep=1-Math.exp(-(11+10*s.burst)*dt);
      s.gx+=((tracking?s.tx:0)-s.gx)*gStep;s.gy+=((tracking?s.ty:0)-s.gy)*gStep;
      s.angle*=Math.exp(-4*dt);
      s.lag.update(.65*Math.sin(5.15*s.t)+Rig.clamp((s.x-x+s.y-y)/Math.max(.001,dt),-2.4,2.4)+s.burst*1.2,dt);
    }
  }else if(prof&&prof.kind!=='watch'&&(followOn||nav.mix>.001)){
    const mixTarget=followOn?1:0;
    nav.mix+=(mixTarget-nav.mix)*(1-Math.exp(-(followOn?6.2:7.2)*dt));
    if(nav.mix<.002&&!followOn){
      nav.mix=0;nav.x=0;nav.y=0;nav.vx=0;nav.vy=0;nav.speed=0;
      nav.pitch=0;nav.steer=0;nav.climb=0;nav.bank=0;nav.flare=0;
      nav.heading=prof.restHeading??0;nav.facing=prof.baseFacing??1;
    }
    const baseZ=scale(sw,sh,stageEl.dpr||1);
    const z=settings.scaleMode==='app'?baseZ:baseZ*prof.followScale;
    const pad=Math.min(.42,(130*z)/halfMin);
    const boundX=Math.max(.22,aspectX-pad),boundY=Math.max(.22,aspectY-pad);
    const stopR=Math.min(.24,Math.max(.09,(92*z)/halfMin));
    let goalX=0,goalY=0,cruiseScale=1;
    if(followOn){
      if(tracking){
        goalX=Rig.clamp(s.tx*aspectX,-boundX,boundX);
        goalY=Rig.clamp(s.ty*aspectY,-boundY,boundY);
      }else{
        const rate=prof.kind==='drift'?.24:.38;
        goalX=boundX*.58*Math.sin(s.t*rate);
        goalY=boundY*.52*Math.sin(s.t*rate*2);
        cruiseScale=.52;
      }
    }
    const dx=goalX-nav.x,dy=goalY-nav.y,dist=Math.hypot(dx,dy);
    const prevX=nav.x,prevY=nav.y;
    if(prof.kind==='turn360'){
      let omega=0;
      if(followOn){
        if(dist>.035){
          const desH=Math.atan2(dy,dx),err=Rig.wrap(desH-nav.heading);
          const maxOmega=prof.turnRate*(1+.55*s.burst)*(dist<stopR*1.6?1.25:1);
          omega=Rig.clamp(err*prof.turnGain,-maxOmega,maxOmega);
          nav.heading=Rig.wrap(nav.heading+omega*dt);
          const reach=tracking?Rig.smooth(stopR*.72,stopR*2.4+.35,dist):Rig.smooth(.08,.45,dist);
          const align=.22+.78*Math.max(0,Math.cos(err));
          const targetSpd=prof.maxSpeed*paceMul*cruiseScale*(1+.65*s.burst)*reach*align;
          nav.speed+=(targetSpd-nav.speed)*(1-Math.exp(-7.5*dt));
        }else{
          nav.speed*=Math.exp(-9*dt);
        }
        nav.vx=Math.cos(nav.heading)*nav.speed;
        nav.vy=Math.sin(nav.heading)*nav.speed;
        nav.x=Rig.clamp(nav.x+nav.vx*dt,-boundX,boundX);
        nav.y=Rig.clamp(nav.y+nav.vy*dt,-boundY,boundY);
        const tSteer=Rig.clamp((omega/prof.turnRate)*1.08*prof.turnSign,-1,1);
        nav.steer+=(tSteer-nav.steer)*(1-Math.exp(-10*dt));
      }else{
        nav.x*=Math.exp(-7*dt);nav.y*=Math.exp(-7*dt);
        nav.speed*=Math.exp(-9*dt);nav.steer*=Math.exp(-9*dt);
        nav.heading=Rig.wrap(nav.heading+Rig.wrap(prof.restHeading-nav.heading)*(1-Math.exp(-7*dt)));
      }
      speedBoost=Rig.clamp(nav.speed/prof.maxSpeed,0,1.4);
    }else if(prof.kind==='side'){
      if(followOn){
        if(Math.abs(dx)>.09)nav.facing=dx>0?1:-1;
        const reach=tracking?Rig.smooth(stopR*.65,stopR*2.2+.35,dist):Rig.smooth(.08,.45,dist);
        const desSpd=prof.maxSpeed*paceMul*cruiseScale*(1+.65*s.burst)*reach;
        const desVx=dist>1e-4?(dx/dist)*desSpd:0,desVy=dist>1e-4?(dy/dist)*desSpd:0;
        const vStep=1-Math.exp(-5.8*dt);
        nav.vx+=(desVx-nav.vx)*vStep;nav.vy+=(desVy-nav.vy)*vStep;
        nav.speed=Math.hypot(nav.vx,nav.vy);
        nav.x=Rig.clamp(nav.x+nav.vx*dt,-boundX,boundX);
        nav.y=Rig.clamp(nav.y+nav.vy*dt,-boundY,boundY);
        const aimPitch=Math.atan2(dy,Math.max(.22,Math.abs(dx)));
        const velPitch=Math.atan2(nav.vy,Math.max(.28,Math.abs(nav.vx)));
        const vMix=Rig.smooth(.12,.75,nav.speed);
        const desPitch=Rig.clamp(Rig.mix(aimPitch*.55,velPitch,vMix),-prof.maxPitch,prof.maxPitch);
        const pDiff=desPitch-nav.pitch;
        nav.pitch+=pDiff*(1-Math.exp(-6.5*dt));
        const tClimb=Rig.clamp(-nav.vy/(prof.maxSpeed*.75),-1,1);
        const tFlare=tracking?Rig.clamp(Rig.smooth(stopR*2.2,stopR*.85,dist)*Rig.smooth(.05,.5,nav.speed)*.9,0,.95):0;
        const tBank=Rig.clamp(pDiff*1.4,-.9,.9);
        const aStep=1-Math.exp(-7*dt);
        nav.climb+=(tClimb-nav.climb)*aStep;
        nav.flare+=(tFlare-nav.flare)*aStep;
        nav.bank+=(tBank-nav.bank)*aStep;
        const tSteer=Rig.clamp(pDiff*1.5*(nav.facing>0?-1:1),-1,1);
        nav.steer+=(tSteer-nav.steer)*(1-Math.exp(-9*dt));
      }else{
        nav.x*=Math.exp(-7*dt);nav.y*=Math.exp(-7*dt);
        nav.vx*=Math.exp(-8*dt);nav.vy*=Math.exp(-8*dt);nav.speed=Math.hypot(nav.vx,nav.vy);
        nav.pitch*=Math.exp(-7*dt);nav.steer*=Math.exp(-8*dt);
        nav.climb*=Math.exp(-8*dt);nav.flare*=Math.exp(-8*dt);nav.bank*=Math.exp(-8*dt);
        if(nav.mix<.35)nav.facing=prof.baseFacing;
      }
      speedBoost=Rig.clamp(nav.speed/prof.maxSpeed,0,1.4);
    }else if(prof.kind==='drift'){
      if(followOn){
        const reach=tracking?Rig.smooth(stopR*.62,stopR*2.2+.35,dist):Rig.smooth(.08,.45,dist);
        const pulse=.72+.48*Math.max(0,Math.sin(s.t*2.15));
        const desSpd=prof.maxSpeed*paceMul*cruiseScale*pulse*(1+.6*s.burst)*reach;
        const desVx=dist>1e-4?(dx/dist)*desSpd:0,desVy=dist>1e-4?(dy/dist)*desSpd:0;
        const vStep=1-Math.exp(-3.2*dt);
        nav.vx+=(desVx-nav.vx)*vStep;nav.vy+=(desVy-nav.vy)*vStep;
        nav.speed=Math.hypot(nav.vx,nav.vy);
        nav.x=Rig.clamp(nav.x+nav.vx*dt,-boundX,boundX);
        nav.y=Rig.clamp(nav.y+nav.vy*dt,-boundY,boundY);
        const desTilt=Rig.clamp(nav.vx*.48,-.52,.52);
        nav.pitch+=(desTilt-nav.pitch)*(1-Math.exp(-4.5*dt));
        const tSteer=Rig.clamp(nav.vx*.95,-1,1);
        nav.steer+=(tSteer-nav.steer)*(1-Math.exp(-6*dt));
      }else{
        nav.x*=Math.exp(-6*dt);nav.y*=Math.exp(-6*dt);
        nav.vx*=Math.exp(-6*dt);nav.vy*=Math.exp(-6*dt);nav.speed=Math.hypot(nav.vx,nav.vy);
        nav.pitch*=Math.exp(-6*dt);nav.steer*=Math.exp(-6*dt);
      }
      speedBoost=Rig.clamp(nav.speed/prof.maxSpeed,0,1.2);
    }
    s.x=Rig.clamp(nav.x/Math.max(1e-3,aspectX),-1,1);
    s.y=Rig.clamp(nav.y/Math.max(1e-3,aspectY),-1,1);
    const gStep=1-Math.exp(-((s.id==='swallow'?24:11)+10*s.burst)*dt);
    const gxGoal=prof.kind==='side'&&followOn?Rig.clamp(dx*nav.facing*1.4,-1,1):(tracking?s.tx:0);
    const gyGoal=prof.kind==='side'&&followOn?Rig.clamp(dy*1.4,-1,1):(tracking?s.ty:0);
    s.gx+=(gxGoal-s.gx)*gStep;s.gy+=(gyGoal-s.gy)*gStep;
    s.angle=prof.kind==='turn360'?Rig.wrap(nav.heading-prof.restHeading):0;
    s.lag.update(.65*Math.sin(5.15*s.t)+Rig.clamp((nav.x-prevX+nav.y-prevY)/Math.max(.001,dt),-2.4,2.4)+s.burst*1.2,dt);
  }else{
    if(prof?.kind==='watch'){
      if(followOn&&tracking){
        const px=(s.tx*.5+.5)*sw,py=(s.ty*.5+.5)*sh;
        const v=stageEl.lastView||{x:sw/2,y:sh/2,center:artworkCenters[s.id]??spec.center,c:scale(sw,sh,stageEl.dpr||1),s:0};
        const [rx,ry]=unproject(v,px,py);
        if(nav.ptrWeight<.02){nav.ptrX=rx;nav.ptrY=ry;}
        else{
          const pStep=1-Math.exp(-13*dt);
          nav.ptrX+=(rx-nav.ptrX)*pStep;nav.ptrY+=(ry-nav.ptrY)*pStep;
        }
        nav.ptrWeight+=(1-nav.ptrWeight)*(1-Math.exp(-10*dt));
      }else{
        nav.ptrWeight*=Math.exp(-5.5*dt);
        if(nav.ptrWeight<.002)nav.ptrWeight=0;
      }
    }else{
      nav.ptrWeight=0;
    }
    const step=1-Math.exp(-(4.4+13*s.burst)*dt),x=s.x,y=s.y;
    s.x+=((tracking?s.tx:0)-x)*step;s.y+=((tracking?s.ty:0)-y)*step;
    const gStep=1-Math.exp(-((s.id==='swallow'?24:11)+10*s.burst)*dt);
    s.gx+=((tracking?s.tx:0)-s.gx)*gStep;s.gy+=((tracking?s.ty:0)-s.gy)*gStep;
    let angle=0;
    if(tracking&&spec.spine&&typeof spec.heading==='number'){
      const a=Math.atan2(s.ty,s.tx)-spec.heading;
      angle=Math.atan2(Math.sin(a),Math.cos(a))*Rig.smooth(.03,.3,Math.hypot(s.tx,s.ty));
    }
    const diff=Math.atan2(Math.sin(angle-s.angle),Math.cos(angle-s.angle));
    s.angle+=diff*(1-Math.exp(-4*dt));
    s.lag.update(.65*Math.sin(5.15*s.t)+Rig.clamp((s.x-x+s.y-y)/Math.max(.001,dt),-2.4,2.4)+s.burst*1.2,dt);
  }
  if(spec.wings&&spec.aero){
    const modeMul=s.pearl.active?1.18:s.mode==='dart'?1.34:s.mode==='glide'?.64:s.mode==='breathe'?.46:1;
    s.wingPhase+=phaseDt*spec.aero.omega*(modeMul+.36*s.burst+.42*speedBoost);
  }else if(spec.spine){
    const modeMul=s.mode==='dart'?1.36:s.mode==='glide'?.54:s.mode==='breathe'?.34:1;
    s.swimPhase+=phaseDt*5.15*(modeMul+.45*s.burst+.55*speedBoost);
  }
}
// Fit only the extremities. A common correction keeps the two views in sync
// and leaves room for trailing feathers even at the end of a pointer dart.
const tips={
  sumi:[[349,109,'body'],[177,142,'fin0'],[146,308,'fin3'],[319,283,'fin1'],[298,457,'tail'],[330,402,'tail']],
  ochre:[[72,328,'body'],[111,366,'body'],[247,381,'fin1'],[402,107,'tail'],[452,167,'tail'],[178,216,'fin0']],
  swallow:[[106,327,'body'],[232,84,'wing0'],[374,134,'tail'],[437,195,'tail'],[420,402,'wing1']],
  crane:[[93,434,'leg1'],[127,440,'leg0'],[74,112,'wing1'],[157,168,'wing1'],[348,89,'wing0'],[453,234,'body']],
  heron:[[113,123,'neck'],[181,100,'neck'],[386,338,'body'],[292,436,'leg0'],[251,446,'leg1']]
};
const extremities={},artworkCenters={};
for(const [id,points] of Object.entries(tips)){
  extremities[id]=points.flatMap(([x,y,part])=>[Rig.bind(id,x,y,'scan'),Rig.bind(id,x,y,part)]);
}
function contain(view,p,w,h,z){
  if(!extremities[p.id])return view;
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const v of extremities[p.id]){
    const [x,y]=MeshRig.project(view,...Rig.deform(p,v));
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  // Intentional zoom must crop symmetrically instead of chasing a corner.
  if(settings.size>1.01)return view;
  const m=z*8;
  view.x+=Math.max(0,m-left)-Math.max(0,right+m-w);
  view.y+=Math.max(0,m-top)-Math.max(0,bottom+m-h);
  return view;
}
function viewFor(el,p){
  const {id,t,x,y,angle,mode,nav}=state,w=el.canvas.width,h=el.canvas.height;
  if(p.frameBounds){
    const dm=dragonStageMetrics(el);
    return {x:w/2,y:h/2,center:[253,253],c:dm.z,s:0,dpr:el.dpr,flip:false};
  }
  const subj=subjectOf(id),arch=subj.archetype,prof=followProfile(id);
  const fish=arch==='spineWave',bird=arch==='wingedFlier';
  const mobile=fish||bird||arch==='rayGlide'||arch==='hingedFlitter'||arch==='radialPulse'||arch==='carapacePaddle'||arch==='segmentedFlick';
  const stage=state.view!=='compare',turn=mode==='turn';
  const glide=mode==='glide',amp=mode==='breathe'?.07:1;
  const baseZ=scale(w,h,el.dpr||1);
  const m=(prof&&prof.kind!=='watch'&&prof.kind!=='dragon')?nav.mix:0;
  const portZ=baseZ*(1-.15*Math.min(1,Math.abs(x)+Math.abs(y))*(mobile&&m===0?1:0));
  let dx=0,dy=0,pr=0;
  if(fish||bird){
    const a=bird?1.24:.96;
    dx=amp*(Math.sin(t*a)*(glide?24:12)+Math.cos(p.s.heading)*p.dart*28);
    // Bird heave is computed once in rig-math so crane head stabilization shares the exact signal
    const birdHeave=bird?(p.heave||0):0;
    dy=amp*(Math.cos(t*1.04)*8+Math.sin(p.s.heading)*p.dart*18)+birdHeave;
    // Keep anatomical pitch inside rig-math; apply only travel/pointer pitch here
    pr=fish?(m===0?angle:0)+amp*(turn?1.08:.12)*Math.sin(1.38*t)*settings.flex:(m===0?y*(id==='crane'?.24:-.24):0);
    if(stage)dx+=amp*Math.sin(t*.62)*Math.max(0,w/portZ-500)*.18*(1-Math.abs(m===0?x:0));
  }else if(mobile){
    const freq=arch==='radialPulse'?.72:arch==='carapacePaddle'?.62:1.15;
    dx=amp*Math.sin(t*freq)*(glide?20:10);
    dy=amp*Math.cos(t*freq*1.12)*(arch==='radialPulse'?14:8);
    pr=amp*(turn?.42:.1)*Math.sin(t*freq*.9)*settings.flex+(m===0?x*.16:0);
  }
  const xr=Math.max(0,w*.5-207*portZ),yr=Math.max(0,h*.5-208*portZ);
  const px=w/2+dx*portZ+(mobile&&m===0?x*xr:0),py=h/2+dy*portZ+(mobile&&m===0?y*yr:0);
  if(m<=.001){
    return contain({x:px,y:py,center:artworkCenters[id]??p.s.center,c:Math.cos(pr)*portZ,s:Math.sin(pr)*portZ,dpr:el.dpr},p,w,h,portZ);
  }
  const fz=settings.scaleMode==='app'?baseZ:baseZ*prof.followScale;
  const z=Rig.mix(portZ,fz,m);
  const halfMin=Math.min(w,h)*.5;
  const fx=w/2+nav.x*halfMin;
  const fy=h/2+nav.y*halfMin+(bird?(p.heave||0)*fz:0);
  let fr=0,flip=false;
  if(prof.kind==='turn360'){
    fr=Rig.wrap(nav.heading-prof.restHeading);
  }else if(prof.kind==='side'){
    flip=m>.04&&(nav.facing!==prof.baseFacing);
    const effRest=flip?Math.PI-prof.restHeading:prof.restHeading;
    const targetScreen=nav.facing>0?nav.pitch:Math.PI-nav.pitch;
    fr=Rig.wrap(targetScreen-effRest);
  }else if(prof.kind==='drift'){
    fr=nav.pitch;
  }
  const r=flip?fr:pr+Rig.wrap(fr-pr)*m;
  const view={x:Rig.mix(px,fx,m),y:Rig.mix(py,fy,m),center:artworkCenters[id]??p.s.center,
    c:Math.cos(r)*z,s:Math.sin(r)*z,dpr:el.dpr,flip};
  if(m<1){
    const cx=view.x,cy=view.y;
    contain(view,p,w,h,z);
    view.x=Rig.mix(view.x,cx,m);view.y=Rig.mix(view.y,cy,m);
  }
  return view;
}
const birdBeakBinds={};
for(const s of catalog){
  const bid=s.id,b=s.spec.beak;
  if(!b)continue;
  const part=s.archetype==='sentinelIK'?'neck':'body';
  const mk=pt=>({
    root:Rig.bind(bid,b.root[0],b.root[1],pt),
    tip:Rig.bind(bid,b.tip[0],b.tip[1],pt),
    up:Rig.bind(bid,b.root[0],b.root[1]-12,pt)
  });
  birdBeakBinds[bid]={code:mk(part),mesh:ASSETS[bid]?mk('scan'):mk(part)};
}
const speciesBillColors={
  swallow:{light:[34,36,42],dark:[212,222,236],lowerLight:[54,56,64],lowerDark:[174,188,208]},
  sparrow:{light:[58,48,40],dark:[212,196,174],lowerLight:[86,70,54],lowerDark:[184,166,144]},
  crane:{light:[46,44,40],dark:[206,216,228],lowerLight:[72,66,58],lowerDark:[168,180,198]},
  heron:{light:[116,96,64],dark:[214,196,158],lowerLight:[144,122,82],lowerDark:[184,166,132]}
};
const speciesLipColors={
  sumi:{light:[36,42,50],dark:[190,208,228]},
  ochre:{light:[68,62,56],dark:[198,210,224]},
  tadpole:{light:[32,34,40],dark:[186,204,224]}
};
function projectBirdBeak(id,elKey,pose,view,dpr,scanLam=1){
  const b=birdBeakBinds[id][elKey==='mesh'?'mesh':'code'];
  const evalPt=elKey==='mesh'?v=>Rig.deformSafe(pose,v,scanLam):v=>Rig.deform(pose,v);
  const rPx=MeshRig.project(view,...evalPt(b.root));
  const tPx=MeshRig.project(view,...evalPt(b.tip));
  const uPx=MeshRig.project(view,...evalPt(b.up));
  const root=[rPx[0]/dpr,rPx[1]/dpr],tip=[tPx[0]/dpr,tPx[1]/dpr];
  const ux0=uPx[0]/dpr-root[0],uy0=uPx[1]/dpr-root[1],uLen=Math.hypot(ux0,uy0)||1;
  const dx=tip[0]-root[0],dy=tip[1]-root[1],len=Math.hypot(dx,dy)||1;
  const fx=dx/len,fy=dy/len,dot=(ux0/uLen)*fx+(uy0/uLen)*fy;
  let ux=ux0/uLen-fx*dot,uy=uy0/uLen-fy*dot;
  const nLen=Math.hypot(ux,uy)||1;
  ux/=nLen;uy/=nLen;
  const gf=Rig.specs[id].beak.grip;
  return {root,tip,up:[ux,uy],grip:[root[0]+dx*gf,root[1]+dy*gf],len};
}
function sampleSpineBelly(spec,pose,view,dpr,u){
  const pts=pose.lines[0],n=pts.length-1;
  const f=Rig.clamp(u,0,1)*n,i=Math.min(n-1,Math.floor(f)),ft=f-i;
  const a=pts[i],b=pts[i+1];
  const sx=a[0]+(b[0]-a[0])*ft,sy=a[1]+(b[1]-a[1])*ft;
  const tx=b[0]-a[0],ty=b[1]-a[1],tl=Math.hypot(tx,ty)||1;
  const bs=spec.bellySign||1;
  const pPx=MeshRig.project(view,sx+(-ty/tl*bs)*5.5,sy+(tx/tl*bs)*5.5);
  return {x:pPx[0]/dpr,y:pPx[1]/dpr};
}
function sampleHeronNeck(spec,elKey,pose,view,dpr,u){
  const livePts=pose.lines[0],restPts=spec.neck,n=livePts.length-1;
  const f=Rig.clamp(u,0,1)*n,i=Math.min(n-1,Math.floor(f)),ft=f-i;
  const lx=Rig.mix(livePts[i][0],livePts[i+1][0],ft),ly=Rig.mix(livePts[i][1],livePts[i+1][1],ft);
  const rx=Rig.mix(restPts[i][0],restPts[i+1][0],ft),ry=Rig.mix(restPts[i][1],restPts[i+1][1],ft);
  const k=elKey==='mesh'?.92*(pose.scanLambda??1):1;
  const pPx=MeshRig.project(view,Rig.mix(rx,lx,k),Rig.mix(ry,ly,k));
  return {x:pPx[0]/dpr,y:pPx[1]/dpr};
}
function heronStrikeAmount(pearl){
  const t=pearl.age,tc=pearl.catchTime;
  const coil=-.58*Rig.smooth(tc-.62,tc-.24,t)*(1-Rig.smooth(tc-.22,tc-.08,t));
  const lunge=Rig.smooth(tc-.18,tc-.01,t)*(1-Rig.smooth(tc+.07,tc+.66,t));
  return coil+lunge;
}
function draw(){
  if(state.view==='habitat'){
    const scene=ensureHabitat();
    scene.draw(liveInkStyle(1/Math.max(1,habitatEl.dpr||1)));
    const c=habitatEl.overlay.getContext('2d');
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,habitatEl.overlay.width,habitatEl.overlay.height);
    if(state.wire)scene.debug(c);
    dirty=false;
    return;
  }
  const {id,t,x,y,mode,burst,lag,pearl}=state;
  if(state.view==='compare'||state.view==='mesh'){
    const scan=live[1].renderer,source=ink(id);
    // Don't deform the last subject's mesh while its replacement loads.
    if((scan.layers[0]?.source??null)!==source)scan.set(id,source?[{part:'scan',source}]:[]);
  }
  const spec=Rig.specs[id],subj=subjectOf(id),prof=followProfile(id),nav=state.nav;
  const pearlOn=pearl.active&&hasPearl(id);
  const baseExtra={flex:settings.flex,field:state.field,state:state.floraState,landing:state.landing,dt:1/60};
  if(spec.wings&&spec.aero)baseExtra.wingPhase=state.wingPhase;
  else if(spec.spine)baseExtra.swimPhase=state.swimPhase;
  if(prof?.kind==='dragon'&&state.follow&&!stroke.enabled&&!pearlOn){
    const dm=dragonStageMetrics(activeStage());
    baseExtra.flight=ensureDragonFlight(activeStage());
    baseExtra.frameBounds=dm.frameBounds;
  }else if(prof?.kind==='watch'&&nav.ptrWeight>.002&&!stroke.enabled&&!pearlOn){
    baseExtra.pointer=[nav.ptrX,nav.ptrY];
    baseExtra.pointerWeight=nav.ptrWeight;
  }else if(prof?.kind==='side'&&subj.archetype==='wingedFlier'&&nav.mix>.001){
    baseExtra.climb=nav.climb*nav.mix;
    baseExtra.bank=nav.bank*nav.mix;
    baseExtra.flare=nav.flare*nav.mix;
  }
  const gaze=(spec.wings||subj.archetype==='seatedCompanion'||subj.archetype==='sentinelIK')?[state.gx,state.gy]:[x,y];
  const poseSteer=(prof&&prof.kind!=='watch'&&prof.kind!=='dragon'&&nav.mix>.001)?nav.steer:x;
  const poseMode=stroke.enabled&&subj.renderFrame?'rest':mode;
  const basePose=pearlOn?null:Rig.pose(id,t,poseMode,poseSteer,burst,lag.value,gaze,baseExtra);
  state.landing=0;
  if(basePose&&basePose.shed?.length){
    const anchors=LivingInk.anchors(basePose);
    for(const key of basePose.shed){
      if(state.shedPrev.includes(key)||!anchors[key])continue;
      const [sx,sy]=anchors[key];
      state.fallen.push({x:sx,y:sy,age:0});
    }
    state.shedPrev=basePose.shed;
  }else{
    state.shedPrev=[];
  }
  if(film.inspect&&(state.view==='compare'||state.view==='code')){
    const el=live[0],w=el.canvas.width,h=el.canvas.height,dpr=el.dpr||1;
    const c=el.overlay.getContext('2d');
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
    const insp=film.inspect;
    const z=Math.min(w,h)*(insp.zoom||.68)/506;
    const r=insp.rot||0,flip=Boolean(insp.flip);
    const view={x:w*.5+(insp.offX||0)*w,y:h*.5+(insp.offY||0)*h,center:artworkCenters[id]??spec.center,c:Math.cos(r)*z,s:Math.sin(r)*z,dpr,flip};
    if(insp.anchorRig){
      const [ax,ay]=MeshRig.project(view,insp.anchorRig[0],insp.anchorRig[1]);
      view.x+=w*(insp.anchorNormX??.5)-ax;
      view.y+=h*(insp.anchorNormY??.5)-ay;
    }
    el.canvas.style.opacity='';
    el.renderer.draw(insp.pose,view,liveInkStyle(1/Math.max(1,dpr)));
    if(insp.drawCatch){
      c.save();c.setTransform(dpr,0,0,dpr,0,0);
      insp.drawCatch(c,view,dpr,w/dpr,h/dpr);
      c.restore();
    }
    if(state.wire)el.renderer.debug(c,insp.pose,view,settings.dark);
  }
  for(const el of live){
    if(el.key==='code'&&film.inspect)continue;
    if(state.view!=='compare'&&state.view!==el.key)continue;
    if(el.key==='mesh'&&!hasScan(id))continue;
    const w=el.canvas.width,h=el.canvas.height,dpr=el.dpr||1,cssW=w/dpr,cssH=h/dpr;
    const c=el.overlay.getContext('2d');
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,w,h);
    let pose=basePose,view;
    if(pearlOn){
      const Pearl=LegacyCritters.Pearl;
      if(spec.spine){
        const st=Pearl.evalFish(pearl,cssW,cssH,pearl.age);
        const facesRight=Math.cos(spec.heading)>0;
        const flip=(st.dir>0)!==facesRight;
        const restHeading=flip?Math.PI-spec.heading:spec.heading;
        const r=Math.atan2(Math.sin(st.angle-restHeading),Math.cos(st.angle-restHeading));
        const fishZoom=id==='ochre'?(state.view==='compare'?.50:.45):(state.view==='compare'?.54:.48);
        const z=settings.scaleMode==='app'?scale(w,h,dpr):(Math.min(w,h)*fishZoom/506)*settings.size;
        const pxPerUnit=z/dpr,spine=spec.spine;
        const fx=flip?-1:1,cr=Math.cos(r),sr=Math.sin(r);
        const swimPhase=(pearl.age-st.tBreach)*9.8+.6;
        const airborne=Rig.smooth(st.tBreach,st.tBreach+.09,pearl.age)*(1-Rig.smooth(st.tReentry-.09,st.tReentry,pearl.age));
        // Strong underwater breach kick, cleaner parabolic arch at apex
        const wagScale=(26-9*airborne)*settings.flex*pxPerUnit;
        const worldPts=new Array(spine.length);
        let tSample=pearl.age;
        for(let i=0;i<spine.length;i++){
          const pt=Pearl.evalFish(pearl,cssW,cssH,tSample);
          const nx=-pt.vy/pt.speed,ny=pt.vx/pt.speed;
          const u=i/(spine.length-1);
          const wag=Math.sin(swimPhase-u*4.8)*Math.pow(u,1.45)*wagScale;
          worldPts[i]=[pt.x+nx*wag,pt.y+ny*wag];
          if(i<spine.length-1){
            const segCss=spec.segLen[i+1]*pxPerUnit;
            const dt1=segCss/pt.speed;
            const mid=Pearl.evalFish(pearl,cssW,cssH,tSample-dt1*.5);
            tSample-=segCss/mid.speed;
          }
        }
        const pathAngles=new Array(spine.length-1);
        for(let i=0;i<spine.length-1;i++){
          const wx=worldPts[i+1][0]-worldPts[i][0],wy=worldPts[i+1][1]-worldPts[i][1];
          const ux=cr*wx+sr*wy,uy=-sr*wx+cr*wy;
          pathAngles[i]=Math.atan2(uy,ux*fx);
        }
        const breachPulse=Math.exp(-Math.pow((pearl.age-st.tBreach)/.18,2));
        const catchPulse=Math.exp(-Math.pow((pearl.age-st.tCatch)/.16,2));
        const pearlR=pearlRadiusForView(cssW,cssH);
        const openStart=st.tCatch-.165,openPeak=st.tCatch-.008,engulfStart=st.tCatch-.068,snapClose=st.tCatch+.085;
        let mouthOpen=0;
        if(pearl.impactTriggered){
          const wAge=pearl.impactWallAge;
          if(wAge<.028)mouthOpen=Rig.mix(1,.24,Rig.smooth(0,.028,wAge));
          else if(wAge<.095)mouthOpen=.24*(1-Rig.smooth(.028,.095,wAge));
        }else if(pearl.age>openStart&&pearl.age<openPeak){
          mouthOpen=Math.pow(Rig.smooth(openStart,openPeak,pearl.age),.78);
        }else if(pearl.age>=openPeak){
          mouthOpen=1;
        }
        const catchRecoil=pearl.impactTriggered?evalCatchRecoil(pearl.impactWallAge,1):0;
        const oral=Pearl.computeFishOralAperture(mouthOpen,pearlR,pxPerUnit);
        let swallowU=-1,swallowAmp=0,swallowAlpha=0;
        const pastThroat=pearl.impactTriggered&&pearl.impactWallAge>=.095;
        if(pastThroat){
          const slideT=Rig.clamp((pearl.age-snapClose)/Math.max(.22,st.tReentry-snapClose),0,1);
          swallowU=Rig.mix(.18,.44,Math.pow(slideT,.72));
          const env=Rig.smooth(.085,.135,pearl.impactWallAge)*(1-Rig.smooth(st.tReentry-.04,st.tReentry+.14,pearl.age));
          swallowAmp=env*(.48+(1-Rig.smooth(.18,.44,swallowU))*.52);
          swallowAlpha=env*.92;
        }
        pose=Rig.pose(id,t,'pearl',0,catchPulse*.75,lag.value,[0,0],{
          pathAngles,swimPhase,airborne,mouth:mouthOpen,mouthRadiusRig:oral.mouthRadiusRig,catchRecoil,
          swallowU,swallowAmp,roll:Rig.clamp(st.kappa*18,-.2,.2),
          flex:settings.flex,flapBoost:breachPulse*.55+catchPulse*.35,finFlare:catchPulse*.85+breachPulse*.4
        });
        view={x:st.x*dpr,y:st.y*dpr,center:spec.center,c:Math.cos(r)*z,s:Math.sin(r)*z,dpr,flip};
        const [nx,ny]=MeshRig.project(view,...pose.lines[0][0]);
        view.x+=st.x*dpr-nx;view.y+=st.y*dpr-ny;
        el.canvas.style.opacity=st.alpha<.999?st.alpha.toFixed(3):'';
        el.renderer.draw(pose,view,liveInkStyle(1/Math.max(1,dpr)));
        c.save();c.setTransform(dpr,0,0,dpr,0,0);
        const splashScale=Rig.clamp(Math.min(cssW,cssH)/315,.62,1.55);
        Pearl.drawWaterVeil(c,cssW,cssH,st.waterY,settings.dark,1);
        Pearl.drawSplash(c,st.breachX,st.waterY,pearl.age-st.tBreach,splashScale*.9,settings.dark,1);
        Pearl.drawSplash(c,st.reentryX,st.waterY,pearl.age-st.tReentry,splashScale*.95,settings.dark,1);
        const pearlInfo=Pearl.evalPearlPos(pearl,cssW,cssH);
        const basis=projectFishOralBasis(spec,pose,view,dpr);
        const mcX=basis.noseX+basis.fx*(oral.protrusion*.58);
        const mcY=basis.noseY+basis.fy*(oral.protrusion*.58);
        const mouthObj={
          x:mcX,y:mcY,angle:basis.angle,fx:basis.fx,fy:basis.fy,ux:basis.ux,uy:basis.uy,
          rx:oral.rx,ry:oral.ry,open:mouthOpen,speciesId:id
        };
        let engulf=null;
        if(pearl.impactTriggered&&pearl.impactWallAge<.095){
          const th=Rig.smooth(.008,.095,pearl.impactWallAge);
          const backDist=Math.pow(th,.85)*Math.max(oral.rx*1.25,pearlR*1.38);
          engulf={x:mcX-basis.fx*backDist,y:mcY-basis.fy*backDist,rMul:Rig.mix(1,.70,th),alpha:1-Rig.smooth(.45,.92,th),throatT:th};
        }else if(!pastThroat&&pearl.age>=engulfStart){
          const enterT=Rig.smooth(engulfStart,st.tCatch,pearl.age);
          engulf={x:Rig.mix(pearlInfo.x,mcX,enterT),y:Rig.mix(pearlInfo.y,mcY,enterT),rMul:1,alpha:1,throatT:0};
        }
        const swallowPt=swallowAlpha>.01?sampleSpineBelly(spec,pose,view,dpr,swallowU):null;
        const lipPal=speciesLipColors[id]||speciesLipColors.sumi;
        Pearl.drawFishCatchOverlay(c,{
          info:pearlInfo,mouth:mouthObj,engulf,swallowPt,swallowAlpha,
          dark:settings.dark,dpr:1,fishAlpha:st.alpha,lipRgb:settings.dark?lipPal.dark:lipPal.light,
          pearlRadius:pearlR,swimPhase,speciesId:id,scale:Math.max(.65,pxPerUnit/.30),
          impactWallAge:pearl.impactTriggered?pearl.impactWallAge:-1
        });
        c.restore();
      }else if(spec.wings){
        const sw=Pearl.evalBird(pearl,cssW,cssH,pearl.age);
        const facesRight=Math.cos(spec.heading)>0;
        const flip=(sw.dir>0)!==facesRight;
        const z=settings.scaleMode==='app'?scale(w,h,dpr):(Math.min(w,h)*(state.view==='compare'?.74:.64)/506)*settings.size;
        const climb=Rig.clamp(-sw.vy/(Math.abs(sw.vx)+40),-1,1);
        const pearlR=pearlRadiusForView(cssW,cssH);
        let gapeRatio=0,claspRatio=0;
        if(pearl.impactTriggered){
          const wAge=pearl.impactWallAge;
          if(wAge<.024){
            const u=Rig.smooth(0,.024,wAge);
            gapeRatio=Rig.mix(1.22,.94,u);claspRatio=u;
          }else{
            gapeRatio=Rig.mix(.94,.98,Rig.smooth(.024,.085,wAge));claspRatio=1;
          }
        }else if(pearl.age>=sw.tCatch-.145){
          gapeRatio=Math.pow(Rig.smooth(sw.tCatch-.145,sw.tCatch-.012,pearl.age),.82)*1.22;
        }
        const gapeLift=Rig.clamp(gapeRatio/1.22,0,1.25);
        const catchRecoil=pearl.impactTriggered?evalCatchRecoil(pearl.impactWallAge,1):0;
        const beakOpen=Rig.clamp(gapeRatio/1.22,0,1);
        const restBillLenRig=Math.hypot(spec.beak.tip[0]-spec.beak.root[0],spec.beak.tip[1]-spec.beak.root[1]);
        const jawAng=Pearl.computeBirdJawAngles(id,restBillLenRig*(z/dpr),pearlR,gapeRatio,claspRatio);
        const catchSnap=Math.exp(-Math.pow((pearl.age-sw.tCatch-.025)/.075,2))*.16;
        const pearlInfo=Pearl.evalPearlPos(pearl,cssW,cssH);
        let r;
        if(id==='crane'){
          const preDur=Math.max(.12,sw.tCatch),postDur=Math.max(.12,pearl.duration-sw.tCatch);
          const cfEval=evalCraneStoop({
            xRaw:pearl.age-sw.tCatch,preDur,postDur,dir:sw.dir,scale:z/dpr/.54,
            bodyPitch:sw.pitch,beakX:sw.x,beakY:sw.y,
            beakTipTarget:pearl.age<sw.tCatch+.12?{x:pearlInfo.x,y:pearlInfo.y,weight:1}:null
          });
          pose=Rig.pose('crane',t,'pearl',0,0,lag.value,[0,0],{
            wingPhase:cfEval.controls.secPhase,climb,flare:0,
            bank:cfEval.controls.brake*(sw.dir>0?.18:-.18),head:0,
            beakOpen,jawUpperRad:jawAng.upRad,jawLowerRad:jawAng.loRad,gapeLift,catchRecoil,catchSnap,flapBoost:0,flex:settings.flex,craneFlight:cfEval.controls
          });
          const torsoAxisAng=pose.torsoAxisAng??-.37;
          const targetT=cfEval.targetTorsoPitch;
          r=sw.dir>0?Rig.wrap(targetT-torsoAxisAng):Rig.wrap(torsoAxisAng-targetT);
        }else{
          const restHeading=flip?Math.PI-spec.heading:spec.heading;
          const worldAngle=sw.dir>0?sw.pitch:Math.PI-sw.pitch;
          const rawDelta=Math.atan2(Math.sin(worldAngle-restHeading),Math.cos(worldAngle-restHeading));
          r=rawDelta*.92;
          const climbBoost=sw.u>sw.uc?.48:.14;
          pose=Rig.pose(id,t,'pearl',sw.flare*.55,sw.flare*.65,lag.value,[0,0],{
            wingPhase:state.wingPhase,climb,flare:sw.flare,bank:sw.flare*(sw.dir>0?.52:-.52),
            head:sw.flare*.16,beakOpen,jawUpperRad:jawAng.upRad,jawLowerRad:jawAng.loRad,gapeLift,catchRecoil,catchSnap,
            flapBoost:sw.flare*.55+climbBoost,flex:settings.flex
          });
        }
        let scanLam=1;
        if(el.key==='mesh'&&el.renderer.layers[0]){
          Rig.update(el.renderer.layers[0].mesh,pose);
          scanLam=pose.scanLambda??1;
        }
        view={x:sw.x*dpr,y:sw.y*dpr,center:spec.center,c:Math.cos(r)*z,s:Math.sin(r)*z,dpr,flip};
        const bkBind=birdBeakBinds[id][el.key==='mesh'?'mesh':'code'];
        const evalPt=el.key==='mesh'?v=>Rig.deformSafe(pose,v,scanLam):v=>Rig.deform(pose,v);
        const rDef=evalPt(bkBind.root),tDef=evalPt(bkBind.tip),uDef=evalPt(bkBind.up),gf=spec.beak.grip;
        const [bx,by]=MeshRig.project(view,Rig.mix(rDef[0],tDef[0],gf),Rig.mix(rDef[1],tDef[1],gf));
        view.x+=sw.x*dpr-bx;view.y+=sw.y*dpr-by;
        const rP0=MeshRig.project(view,rDef[0],rDef[1]),tP0=MeshRig.project(view,tDef[0],tDef[1]),uP0=MeshRig.project(view,uDef[0],uDef[1]);
        const gClasp=Pearl.solveBirdOralGape({
          speciesId:id,rootX:rP0[0]/dpr,rootY:rP0[1]/dpr,tipX:tP0[0]/dpr,tipY:tP0[1]/dpr,
          ux:(uP0[0]-rP0[0])/dpr,uy:(uP0[1]-rP0[1])/dpr,gripFrac:gf,pearlRadius:pearlR,gapeRatio:0.96,claspRatio:1
        });
        view.x+=(sw.x-gClasp.gripX)*dpr;view.y+=(sw.y-gClasp.gripY)*dpr;
        el.canvas.style.opacity=sw.alpha<.999?sw.alpha.toFixed(3):'';
        el.renderer.draw(pose,view,liveInkStyle(1/Math.max(1,dpr)));
        c.save();c.setTransform(dpr,0,0,dpr,0,0);
        const bk=projectBirdBeak(id,el.key,pose,view,dpr,scanLam);
        const bPal=speciesBillColors[id]||speciesBillColors.swallow;
        const holding=pearl.impactTriggered||pearl.age>=sw.tCatch;
        let pearlPos=null;
        if(holding){
          const gHeld=Pearl.solveBirdOralGape({
            speciesId:id,rootX:bk.root[0],rootY:bk.root[1],tipX:bk.tip[0],tipY:bk.tip[1],
            ux:bk.up[0],uy:bk.up[1],gripFrac:gf,pearlRadius:pearlR,
            gapeRatio:Math.max(gapeRatio,0.94),claspRatio
          });
          pearlPos=[gHeld.gripX,gHeld.gripY];
        }
        Pearl.drawBirdCatchOverlay(c,{
          info:pearlInfo,root:bk.root,tip:bk.tip,up:bk.up,beakOpen,
          speciesId:id,gripFrac:spec.beak.grip,gapeRatio,claspRatio,
          holdingPearl:holding,pearlPos,pearlRadius:pearlR,pearlAlpha:1,
          dark:settings.dark,dpr:1,birdAlpha:sw.alpha,
          billRgb:settings.dark?bPal.dark:bPal.light,
          lowerBillRgb:settings.dark?bPal.lowerDark:bPal.lowerLight,
          showFalling:true,articulatedJaw:el.key!=='mesh',
          impactWallAge:pearl.impactTriggered?pearl.impactWallAge:-1
        });
        c.restore();
      }else{
        const strike=heronStrikeAmount(pearl);
        const target=pearl.heronTarget||[102,154];
        const tc=pearl.catchTime,pa=pearl.age;
        const preOpen=Rig.smooth(tc-.24,tc-.03,pa)*(1-Rig.smooth(tc-.005,tc+.05,pa));
        const tossStart=tc+.32,tossPeak=tc+.42,tossEnd=tc+.54;
        const tossOpen=Rig.smooth(tossStart,tossPeak,pa)*(1-Rig.smooth(tossPeak,tossEnd,pa))*.88;
        const holdGap=(pa>=tc&&pa<tossEnd)?.26:0;
        const beakOpen=Rig.clamp(Math.max(preOpen,holdGap,tossOpen),0,1);
        const headTilt=Rig.smooth(tc+.26,tc+.42,pa)*(1-Rig.smooth(tc+.54,tc+.86,pa))*.34;
        let swallowU=-1,swallowAmp=0,swallowAlpha=0;
        const swStart=tc+.48,swEnd=tc+1.38;
        if(pa>=swStart&&pa<=swEnd+.12){
          const uT=Rig.clamp((pa-swStart)/(swEnd-swStart),0,1);
          swallowU=Rig.mix(.94,.06,Math.pow(uT,.88));
          const env=Rig.smooth(swStart,swStart+.07,pa)*(1-Rig.smooth(swEnd-.10,swEnd+.08,pa));
          swallowAmp=env;
          swallowAlpha=env*.88;
        }
        pose=Rig.pose(id,t,'pearl',0,Math.max(0,strike)*.55,lag.value,[0,0],{
          strike,pearlTarget:target,beakOpen,headTilt,swallowU,swallowAmp,flex:settings.flex
        });
        view=viewFor(el,pose);
        el.canvas.style.opacity='';
        el.renderer.draw(pose,view,liveInkStyle(1/Math.max(1,dpr)));
        const hLam=el.key==='mesh'?(pose.scanLambda??1):1;
        const restTip=spec.beak.tip;
        const effTarget=el.key==='mesh'?[Rig.mix(restTip[0],target[0],.92*hLam),Rig.mix(restTip[1],target[1],.92*hLam)]:target;
        const [txPx,tyPx]=MeshRig.project(view,...effTarget);
        const txCss=txPx/dpr,tyCss=tyPx/dpr;
        const uFall=Rig.clamp(pa/Math.max(.1,tc),0,1),easeFall=1-Math.pow(1-uFall,2.25);
        const startY=Math.min(cssH*.08,tyCss-cssH*.32);
        const pearlInfo={
          x:txCss+Math.sin(uFall*4.5)*2*(1-uFall),y:Rig.mix(startY,tyCss,easeFall),
          catchX:txCss,catchY:tyCss,caught:pa>=tc,catchAge:pa-tc,u:uFall
        };
        const bk=projectBirdBeak('heron',el.key,pose,view,dpr,hLam);
        const bPal=speciesBillColors.heron;
        const holding=pa>=tc&&pa<swStart+.05;
        let pearlPos=null,pearlR=5.5,pearlAl=1;
        if(holding){
          const settle=Rig.smooth(tc,tc+.045,pa);
          const gx=Rig.mix(txCss,bk.grip[0],settle),gy=Rig.mix(tyCss,bk.grip[1],settle);
          const gulpT=Rig.smooth(tossStart,swStart+.04,pa);
          pearlPos=[Rig.mix(gx,bk.root[0],gulpT),Rig.mix(gy,bk.root[1],gulpT)];
          pearlR=Rig.mix(5.5,4.4,gulpT);
          pearlAl=1-Rig.smooth(swStart-.02,swStart+.05,pa);
        }
        c.save();c.setTransform(dpr,0,0,dpr,0,0);
        Pearl.drawBirdCatchOverlay(c,{
          info:pearlInfo,root:bk.root,tip:bk.tip,up:bk.up,beakOpen,
          holdingPearl:holding,pearlPos,pearlRadius:pearlR,pearlAlpha:pearlAl,
          dark:settings.dark,dpr:1,birdAlpha:1,
          billRgb:settings.dark?bPal.dark:bPal.light,
          lowerBillRgb:settings.dark?bPal.lowerDark:bPal.lowerLight,
          showFalling:true
        });
        if(swallowAlpha>.01){
          const np=sampleHeronNeck(spec,el.key,pose,view,dpr,swallowU);
          Pearl.drawInternalPearl(c,np.x,np.y,5.1,settings.dark,swallowAlpha);
        }
        c.restore();
      }
    }else{
      el.canvas.style.opacity='';
      view=viewFor(el,pose);
      el.lastView=view;
      el.renderer.draw(pose,view,liveInkStyle(1/Math.max(1,dpr)));
      if(pose.s.spine&&(mode==='turn'||Math.abs(x)>.3||pose.dart>.2||state.nav.speed>.35)){
        const head=MeshRig.project(view,...pose.lines[0][0]);
        c.save();c.strokeStyle=settings.dark?'#bdd8ed':'#5b7279';c.lineWidth=.9*el.dpr;
        for(let j=0;j<3;j++){
          const f=(t*.64+j/3)%1,r=(14+f*100)*Math.hypot(view.c,view.s);
          c.globalAlpha=.45*(1-f);c.beginPath();c.ellipse(...head,r,r*.59,-.24,.18,Math.PI*1.95);c.stroke();
        }
        c.restore();
      }
      if(subj.kind==='flora'&&(state.field.ripples.length||state.fallen.length)){
        const pal=Atmosphere.palette(settings.dark);
        c.save();
        for(const r of state.field.ripples){
          const rad=state.field.radius(r);
          if(rad<=0)continue;
          const [rx,ry]=MeshRig.project(view,r.x,r.y);
          const sc=Math.hypot(view.c,view.s);
          c.strokeStyle=pal.teal;c.lineWidth=1.1*el.dpr;
          c.globalAlpha=Math.min(.55,Math.abs(r.strength)*.4)*(1-rad/r.maxRadius);
          c.beginPath();c.arc(rx,ry,rad*sc*.65,.15,6.1);c.stroke();
        }
        for(const f of state.fallen){
          const [fx,fy]=MeshRig.project(view,f.x,f.y);
          c.fillStyle=pal.petal;c.globalAlpha=.85*(1-f.age/4.5);
          c.beginPath();c.ellipse(fx,fy,4.5*el.dpr,2.2*el.dpr,f.age*3,0,Math.PI*2);c.fill();
        }
        c.restore();
      }
    }
    if(el.key==='code'&&stroke.enabled&&stroke.tip){
      const [bx,by]=MeshRig.project(view,...Rig.deform(pose,stroke.tip.bind));
      c.save();
      c.strokeStyle=settings.dark?'#ed9476':'#ac4029';
      c.fillStyle=c.strokeStyle;
      c.lineWidth=1.15*el.dpr;c.globalAlpha=.42;
      c.beginPath();c.arc(bx,by,6.5*el.dpr,0,Math.PI*2);c.stroke();
      c.globalAlpha=.9;
      c.beginPath();c.arc(bx,by,2.1*el.dpr,0,Math.PI*2);c.fill();
      c.restore();
    }
    if(state.wire)el.renderer.debug(c,pose,view,settings.dark);
  }
  if(state.view==='compare'||state.view==='legacy'){
    legacyEl.stage.draw(state,settings,legacyEl.dpr||1);
  }
  dirty=false;
}
function frame(time){
  frameRequest=0;
  const dt=Math.min(.05,Math.max(0,(time-prevTime)*.001));prevTime=time;
  if(inGallery()){
    galleryFrame(time,dt);
    if(gallery.playing&&gallery.actors.size&&!$('#reuse').open&&!$('#library').open)requestFrame();
    return;
  }
  if(gallery.layout)measurePortraits();
  const open=$('#archive').open||$('#reuse').open||$('#library').open;
  if(state.playing&&!open){advance(dt*settings.speed);dirty=true}
  if(stroke.enabled&&stroke.playing&&!open){
    if(stroke.time<stroke.totalTime){
      stroke.time=Math.min(stroke.totalTime,stroke.time+dt*settings.speed);
      syncStrokeFrame();dirty=true;
    }else if(stroke.loop){
      stroke.hold+=dt;
      if(stroke.hold>=1.1){stroke.hold=0;stroke.time=0;syncStrokeFrame(true);dirty=true}
    }else{
      setStrokePlaying(false);
    }
  }
  if(dirty)draw();
  if(!open&&(state.playing||stroke.enabled&&stroke.playing))requestFrame();
}
async function start(){
  painter.warm();
  const params=new URLSearchParams(location.search);
  Paper.cotton();tile=Paper.substrate(false);controls();initFilmstrips();
  if(params.get('theme')==='dark'){settings.dark=true;theme()}
  if(params.get('ink')==='color')applyInkPreset('original');
  else thumbnails();
  const qStrip=params.get('strip');
  if(qStrip&&['stoop','catch','cycle','both'].includes(qStrip)){
    film.mode=qStrip;
    all('#filmMode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.strip===qStrip));
  }
  const qScale=params.get('scale');
  if(qScale==='app'||qScale==='fit')settings.scaleMode=qScale;
  const qSize=parseFloat(params.get('size'));
  if(Number.isFinite(qSize)&&qSize>=.35&&qSize<=1.8){settings.size=qSize;sliders.forEach(sync=>sync())}
  const qSpecies=params.get('species');
  const inspect=params.get('inspect');
  const subject=catalog.find(s=>s.id===qSpecies);
  playing(state.playing);
  const habitat=params.get('habitat'),view=params.get('view');
  const preset=Habitats.PRESETS.find(pr=>pr.id===habitat);
  if(preset)setHabitatPreset(habitat);
  if(view!=='gallery'&&(subject||preset||view||inspect||qStrip||qScale||qSize)){
    const initialView=preset?'habitat':['compare','mesh','legacy','habitat'].includes(view)?view:'code';
    openStudy(subject?.id||'sumi',initialView==='code'?inspect:'live',initialView,false);
  }else sheet();
  window.addEventListener('resize',()=>{
    // Resizing clears the backing surface, even on a paused study.
    if(inGallery()){sheet();return}
    resize();
    draw();
  });
  if(params.has('library'))$('#libraryLink').click();
  for(const dialog of [$('#archive'),$('#reuse'),$('#library')])dialog.addEventListener('close',()=>{
    prevTime=performance.now();
    requestFrame();
  });
  requestFrame();
}

// --- Staged Crane Dive -> Catch -> Upward Swoop controller (mirrors sumieCritterRenderer.ts) ---
const CRANE_STOOP_X=[-.87,-.69,-.51,-.33,-.15,-.057,.02,.12,.21,.30,.39,.48,.57,.66,.84,.93,1.11,1.20];
const CRANE_STOOP_E=[26,17,13,19,36,47,50,44,30,10,-13,-32,-44,-47,-20,1,37,45];
function buildMonotoneSlopes(xs,ys,zeroEnds){
  const n=xs.length,h=new Array(n-1),d=new Array(n-1);
  for(let i=0;i<n-1;i++){h[i]=xs[i+1]-xs[i];d[i]=(ys[i+1]-ys[i])/h[i]}
  const m=new Array(n).fill(0);
  m[0]=zeroEnds?0:d[0];m[n-1]=zeroEnds?0:d[n-2];
  for(let i=1;i<n-1;i++){
    if(d[i-1]*d[i]<=0)m[i]=0;
    else{const w1=2*h[i]+h[i-1],w2=h[i]+2*h[i-1];m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i])}
  }
  return m;
}
const CRANE_STOOP_M=buildMonotoneSlopes(CRANE_STOOP_X,CRANE_STOOP_E,true);
const CRANE_PHASE_X=[-.51,.02,.66,1.20];
const CRANE_PHASE_Y=[-Math.PI,0,Math.PI,2*Math.PI];
const CRANE_PHASE_M=buildMonotoneSlopes(CRANE_PHASE_X,CRANE_PHASE_Y,false);
function evalHermiteTable(xs,ys,ms,x,extrapolateLinear){
  const n=xs.length;
  if(x<=xs[0]){const s=extrapolateLinear?ms[0]:0;return {val:ys[0]+s*(x-xs[0]),deriv:s}}
  if(x>=xs[n-1]){const s=extrapolateLinear?ms[n-1]:0;return {val:ys[n-1]+s*(x-xs[n-1]),deriv:s}}
  let lo=0,hi=n-2;
  while(lo<hi){const mid=(lo+hi+1)>>1;if(xs[mid]<=x)lo=mid;else hi=mid-1}
  const h=xs[lo+1]-xs[lo],u=(x-xs[lo])/h,u2=u*u,u3=u2*u;
  const val=(2*u3-3*u2+1)*ys[lo]+(u3-2*u2+u)*h*ms[lo]+(-2*u3+3*u2)*ys[lo+1]+(u3-u2)*h*ms[lo+1];
  const deriv=((6*u2-6*u)*ys[lo]+(3*u2-4*u+1)*h*ms[lo]+(-6*u2+6*u)*ys[lo+1]+(3*u2-2*u)*h*ms[lo+1])/h;
  return {val,deriv};
}
function evalCraneStoop({xRaw,preDur=.87,postDur=1.20,dir=1,scale=1,bodyPitch=0,beakX=0,beakY=0,beakTipTarget=null}){
  const RAD=Math.PI/180;
  const preScale=Math.min(1,Math.max(.08,preDur)/.87);
  const postScale=Math.min(1,Math.max(.08,postDur)/1.20);
  const xC=xRaw<0?xRaw/Math.max(.25,preScale):xRaw/Math.max(.25,postScale);
  const brake=Rig.smooth(-.36,-.025,xC)*(1-Rig.smooth(.04,.36,xC));
  const tuck=Rig.smooth(-.87,-.54,xC)*(1-Rig.smooth(-.39,-.12,xC));
  const press=Rig.smooth(.015,.17,xC)*(1-Rig.smooth(.58,.83,xC));
  const reach=Rig.smooth(-.23,-.025,xC)*(1-Rig.smooth(.055,.27,xC));
  const recovery=Rig.smooth(.64,.88,xC)*(1-Rig.smooth(.96,1.20,xC));
  const e0=evalHermiteTable(CRANE_STOOP_X,CRANE_STOOP_E,CRANE_STOOP_M,xC,false);
  const e1=evalHermiteTable(CRANE_STOOP_X,CRANE_STOOP_E,CRANE_STOOP_M,xC-.045,false);
  const e2=evalHermiteTable(CRANE_STOOP_X,CRANE_STOOP_E,CRANE_STOOP_M,xC-.090,false);
  const secPhase=evalHermiteTable(CRANE_PHASE_X,CRANE_PHASE_Y,CRANE_PHASE_M,xC,true).val;
  const down=Rig.clamp(-e0.deriv/240,0,1);
  const fold=Rig.clamp(.55*tuck+.60*recovery-.35*brake,0,1);
  const fan=Rig.clamp(.30-.20*tuck+.62*brake+.46*press-.22*recovery,0,1);
  const targetTorsoPitch=bodyPitch-3*RAD*brake-2*RAD*press;
  const carryAim=Rig.clamp(.35*targetTorsoPitch,-.45,.45);
  let targetRf=carryAim,targetBlend=0;
  if(beakTipTarget&&beakTipTarget.weight>.001){
    const eyeX=beakX-dir*22*scale,eyeY=beakY-2*scale;
    const dx=beakTipTarget.x-eyeX,dy=beakTipTarget.y-eyeY;
    const dist=Math.hypot(dx,dy),fwd=dx*dir;
    if(dist>6&&fwd>4){
      targetRf=Rig.clamp(Math.atan2(dy,fwd),-30*RAD,30*RAD);
      const postFade=1-Rig.smooth(.01,.12,xRaw);
      targetBlend=Rig.clamp(beakTipTarget.weight,0,1)*Rig.smooth(6,22,dist)*postFade;
    }
  }
  const aimRf=carryAim+(targetRf-carryAim)*targetBlend;
  const billRelTorso=Rig.clamp(Rig.wrap(aimRf-targetTorsoPitch),-.58,.58);
  const billAimWeight=Rig.clamp(.55+.45*targetBlend,0,1);
  return {
    xCanon:xC,targetTorsoPitch,
    controls:{
      weight:1,brake,tuck,press,recovery,reach,
      elevDeg:[e0.val,e1.val,e2.val],down,fold,fan,
      billRelTorso,billAimWeight,secPhase
    }
  };
}

// --- 24-Frame Editing Playground Filmstrips ---
const FILM_W=260,FILM_H=208;
const film={
  mode:'stoop',
  open:true,
  dir:1,
  guides:true,
  timer:0,
  near:typeof IntersectionObserver==='undefined',
  pending:false,
  speciesKey:null,
  renderer:null,
  scratch:null,
  inspect:null,
  activeCellKey:''
};
function ensureFilmRenderer(){
  if(!film.scratch){
    film.scratch=document.createElement('canvas');
    film.scratch.width=FILM_W;film.scratch.height=FILM_H;
    film.renderer=new MeshRig.Renderer(film.scratch,location.hash==='#canvas2d');
  }
  if(stroke.pending)paintStudy();
  if(film.speciesKey!==stroke.paintKey){
    // Use the finished paintings even if a live layer is partially revealed.
    film.renderer.set(state.id,stroke.layers);
    film.speciesKey=stroke.paintKey;
  }
  return film.renderer;
}
function clearFilmInspect(redraw=true){
  if(!film.inspect)return;
  film.inspect=null;film.activeCellKey='';
  all('.film-cell[aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed','false'));
  const res=$('#filmResume');if(res)res.hidden=true;
  if(redraw){invalidate()}
}
function scheduleFilmstrips(delay=70){
  film.pending=true;
  clearTimeout(film.timer);
  if(!film.open||!film.near||inGallery())return;
  film.timer=setTimeout(renderFilmstrips,delay);
}
function meshAbsAreaRig(mesh,pose){
  LivingInk.update(mesh,pose);
  const {xy,indices}=mesh;
  let area=0;
  for(let k=0;k<indices.length;k+=3){
    const a=indices[k]*2,b=indices[k+1]*2,c=indices[k+2]*2;
    area+=Math.abs((xy[b]-xy[a])*(xy[c+1]-xy[a+1])-(xy[c]-xy[a])*(xy[b+1]-xy[a+1]))*.5;
  }
  return {area,lam:mesh.lambda??1};
}
function craneStoopPhaseTag(x){
  if(Math.abs(x)<.025)return {tag:'CATCH',isCatch:true};
  if(x<-.40)return {tag:'DIVE',isCatch:false};
  if(x<0)return {tag:'BRAKE',isCatch:false};
  if(x<.55)return {tag:'PRESS',isCatch:false};
  if(x<.88)return {tag:'LIFT',isCatch:false};
  return {tag:'CLIMB',isCatch:false};
}
const CATCH_WALL_MS=[-150,-115,-85,-60,-40,-24,-12,-4,0,10,20,30,42,56,72,92,115,145,180,220,265,315,370,430];
function catchPhaseTag(wMs){
  if(wMs<0)return {tag:wMs+'ms · OPEN',isCatch:false};
  if(wMs<=32)return {tag:'+'+wMs+'ms · HOLD',isCatch:true};
  if(wMs<=68)return {tag:'+'+wMs+'ms · RAMP',isCatch:false};
  if(wMs<=115)return {tag:'+'+wMs+'ms · CLAMP',isCatch:false};
  return {tag:'+'+wMs+'ms · CARRY',isCatch:false};
}
function buildStripFrames(stripKind){
  const id=state.id,spec=Rig.specs[id],dir=film.dir,RAD=Math.PI/180;
  const facesRight=Math.cos(spec.heading??0)>0;
  const flip=(dir>0)!==facesRight;
  const frames=[];
  if(stripKind==='catch'){
    const Pearl=LegacyCritters.Pearl;
    const mApp=appScaleMeta(id);
    const pearlRigR=13/(mApp.pxPerUnit*mApp.habitatScale);
    if(spec.spine){
      const zoom=id==='ochre'?1.62:1.68;
      const pTmp={tx:0,ty:-.08,fromLeft:dir>0,catchTime:.96,duration:2.34};
      const lipPal=speciesLipColors[id]||speciesLipColors.sumi;
      for(let i=0;i<CATCH_WALL_MS.length;i++){
        const wMs=CATCH_WALL_MS[i],wSec=wMs*.001;
        const hit=wSec>=0;
        const simDt=hit?evalImpactSimAdvance(wSec):wSec;
        const age=pTmp.catchTime+simDt;
        const st=Pearl.evalFish(pTmp,FILM_W,FILM_H,age);
        const restHeading=flip?Math.PI-spec.heading:spec.heading;
        const rot=Math.atan2(Math.sin(st.angle-restHeading),Math.cos(st.angle-restHeading));
        const catchPulse=Math.exp(-Math.pow((age-st.tCatch)/.16,2));
        const openStart=st.tCatch-.165,openPeak=st.tCatch-.008,snapClose=st.tCatch+.085;
        let mouthOpen=0;
        if(hit){
          if(wSec<.028)mouthOpen=Rig.mix(1,.24,Rig.smooth(0,.028,wSec));
          else if(wSec<.095)mouthOpen=.24*(1-Rig.smooth(.028,.095,wSec));
        }else if(age>openStart&&age<openPeak){
          mouthOpen=Math.pow(Rig.smooth(openStart,openPeak,age),.78);
        }else if(age>=openPeak){
          mouthOpen=1;
        }
        const catchRecoil=hit?evalCatchRecoil(wSec,1):0;
        const pastThroat=hit&&wSec>=.095;
        let swallowU=-1,swallowAmp=0,swallowAlpha=0;
        if(pastThroat){
          const slideT=Rig.clamp((age-snapClose)/Math.max(.22,st.tReentry-snapClose),0,1);
          swallowU=Rig.mix(.18,.44,Math.pow(slideT,.72));
          const env=Rig.smooth(.085,.135,wSec);
          swallowAmp=env*(.48+(1-Rig.smooth(.18,.44,swallowU))*.52);
          swallowAlpha=env*.92;
        }
        const swimPhase=(age-st.tBreach)*9.8+.6;
        const pose=Rig.pose(id,age,'pearl',0,catchPulse*.75,0,[0,0],{
          swimPhase,airborne:1,mouth:mouthOpen,mouthRadiusRig:Rig.clamp(pearlRigR,14,86),catchRecoil,
          swallowU,swallowAmp,flex:settings.flex,flapBoost:catchPulse*.45,finFlare:catchPulse*.85
        });
        const {tag,isCatch}=catchPhaseTag(wMs);
        const anchorRig=[pose.lines[0][0][0],pose.lines[0][0][1]];
        frames.push({
          idx:i,label:'F'+String(i+1).padStart(2,'0'),tag,isCatch,
          pose,rot,flip,zoom,offX:0,offY:0,pitch:st.angle,dir:st.dir,
          anchorRig,anchorNormX:dir>0?.58:.42,anchorNormY:.54,
          statText:'mouth '+Math.round(mouthOpen*100)+'% · rec '+(catchRecoil>=0?'+':'')+catchRecoil.toFixed(2),
          drawCatch(ctx,view,dpr){
            const pxPerUnit=Math.hypot(view.c,view.s)/dpr;
            const pearlR=pearlRigR*pxPerUnit;
            const oral=Pearl.computeFishOralAperture(mouthOpen,pearlR,pxPerUnit);
            const basis=projectFishOralBasis(spec,pose,view,dpr);
            const mcX=basis.noseX+basis.fx*(oral.protrusion*.58);
            const mcY=basis.noseY+basis.fy*(oral.protrusion*.58);
            const mouthObj={x:mcX,y:mcY,angle:basis.angle,fx:basis.fx,fy:basis.fy,ux:basis.ux,uy:basis.uy,rx:oral.rx,ry:oral.ry,open:mouthOpen,speciesId:id};
            let engulf=null;
            let info={x:mcX,y:mcY,catchX:mcX,catchY:mcY,caught:hit,catchAge:hit?wSec:-1,u:1};
            if(hit&&wSec<.095){
              const th=Rig.smooth(.008,.095,wSec);
              const backDist=Math.pow(th,.85)*Math.max(oral.rx*1.25,pearlR*1.38);
              engulf={x:mcX-basis.fx*backDist,y:mcY-basis.fy*backDist,rMul:Rig.mix(1,.70,th),alpha:1-Rig.smooth(.45,.92,th),throatT:th};
            }else if(!hit){
              const lead=Math.max(0,-wSec);
              const px=mcX+basis.fx*(lead*240*pxPerUnit*1.15);
              const py=mcY-lead*lead*520*pxPerUnit-lead*55*pxPerUnit;
              info={x:px,y:py,catchX:mcX,catchY:mcY,caught:false,catchAge:-1,u:Rig.clamp(1-lead/.16,0,1)};
              if(wSec>=-.068){
                const enterT=Rig.smooth(-.068,0,wSec);
                engulf={x:Rig.mix(px,mcX,enterT),y:Rig.mix(py,mcY,enterT),rMul:1,alpha:1,throatT:0};
              }
            }
            const swallowPt=swallowAlpha>.01?sampleSpineBelly(spec,pose,view,dpr,swallowU):null;
            Pearl.drawFishCatchOverlay(ctx,{
              info,mouth:mouthObj,engulf,swallowPt,swallowAlpha,
              dark:settings.dark,dpr:1,fishAlpha:1,lipRgb:settings.dark?lipPal.dark:lipPal.light,
              pearlRadius:pearlR,swimPhase,speciesId:id,scale:Math.max(.65,pxPerUnit/.30),
              impactWallAge:hit?wSec:-1
            });
          }
        });
      }
      return {title:'Catch Close-up · Mouth & Hit-Stop (24 frames)',frames};
    }
    if(spec.wings&&spec.beak){
      const zoom=id==='crane'?1.82:1.72;
      const bPal=speciesBillColors[id]||speciesBillColors.swallow;
      const pTmp={tx:0,ty:-.06,fromLeft:dir>0,catchTime:.88,duration:2.16};
      for(let i=0;i<CATCH_WALL_MS.length;i++){
        const wMs=CATCH_WALL_MS[i],wSec=wMs*.001;
        const hit=wSec>=0;
        const simDt=hit?evalImpactSimAdvance(wSec):wSec;
        const age=pTmp.catchTime+simDt;
        let gapeRatio=0,claspRatio=0;
        if(hit){
          if(wSec<.024){
            const u=Rig.smooth(0,.024,wSec);
            gapeRatio=Rig.mix(1.22,.94,u);claspRatio=u;
          }else{
            gapeRatio=Rig.mix(.94,.98,Rig.smooth(.024,.085,wSec));claspRatio=1;
          }
        }else if(wSec>=-.145){
          gapeRatio=Math.pow(Rig.smooth(-.145,-.012,wSec),.82)*1.22;
        }
        const gapeLift=Rig.clamp(gapeRatio/1.22,0,1.25);
        const catchRecoil=hit?evalCatchRecoil(wSec,1):0;
        const beakOpen=Rig.clamp(gapeRatio/1.22,0,1);
        const restBillLenRig=Math.hypot(spec.beak.tip[0]-spec.beak.root[0],spec.beak.tip[1]-spec.beak.root[1]);
        const jawAng=Pearl.computeBirdJawAngles(id,restBillLenRig,pearlRigR,gapeRatio,claspRatio);
        let pose,rot,pitch;
        if(id==='crane'){
          const x=simDt;
          const divePitch=23*RAD*(1-Rig.smooth(-.87,.02,x));
          const climbPitch=-19*RAD*Rig.smooth(-.04,.72,x);
          const bodyPitch=divePitch+climbPitch+3*RAD*Rig.smooth(-.18,.02,x)*(1-Rig.smooth(.02,.25,x));
          const climb=Rig.clamp(-Math.sin(bodyPitch)*1.35,-1,1);
          const cfEval=evalCraneStoop({
            xRaw:x,preDur:.87,postDur:1.20,dir,scale:1,bodyPitch,
            beakX:0,beakY:0,
            beakTipTarget:x<.12?{x:dir*36,y:x<0?-(x*x)*48:0,weight:1}:null
          });
          pose=Rig.pose('crane',1+x,'pearl',0,0,0,[0,0],{
            wingPhase:cfEval.controls.secPhase,climb,flare:0,
            bank:cfEval.controls.brake*(dir>0?.18:-.18),head:0,
            beakOpen,jawUpperRad:jawAng.upRad,jawLowerRad:jawAng.loRad,gapeLift,catchRecoil,catchSnap:0,flapBoost:0,flex:settings.flex,craneFlight:cfEval.controls
          });
          const torsoAxisAng=pose.torsoAxisAng??-.37;
          pitch=cfEval.targetTorsoPitch;
          rot=dir>0?Rig.wrap(pitch-torsoAxisAng):Rig.wrap(torsoAxisAng-pitch);
        }else{
          const sw=Pearl.evalBird(pTmp,FILM_W,FILM_H,age);
          const restHeading=flip?Math.PI-spec.heading:spec.heading;
          const worldAngle=sw.dir>0?sw.pitch:Math.PI-sw.pitch;
          rot=Math.atan2(Math.sin(worldAngle-restHeading),Math.cos(worldAngle-restHeading))*.92;
          pitch=sw.pitch;
          const climb=Rig.clamp(-sw.vy/(Math.abs(sw.vx)+40),-1,1);
          pose=Rig.pose(id,age,'pearl',sw.flare*.55,sw.flare*.65,0,[0,0],{
            wingPhase:age*7.4+.55,climb,flare:sw.flare,bank:sw.flare*(sw.dir>0?.52:-.52),
            head:sw.flare*.16,beakOpen,jawUpperRad:jawAng.upRad,jawLowerRad:jawAng.loRad,gapeLift,catchRecoil,
            flapBoost:sw.flare*.55+(sw.u>sw.uc?.48:.14),flex:settings.flex
          });
        }
        const bkBind=birdBeakBinds[id].code;
        const rD=Rig.deform(pose,bkBind.root),tD=Rig.deform(pose,bkBind.tip),uD=Rig.deform(pose,bkBind.up),gf=spec.beak.grip;
        const gRig=Pearl.solveBirdOralGape({
          speciesId:id,rootX:rD[0],rootY:rD[1],tipX:tD[0],tipY:tD[1],
          ux:uD[0]-rD[0],uy:uD[1]-rD[1],gripFrac:gf,pearlRadius:pearlRigR,gapeRatio:0.96,claspRatio:1
        });
        const anchorRig=[gRig.gripX,gRig.gripY];
        const {tag,isCatch}=catchPhaseTag(wMs);
        frames.push({
          idx:i,label:'F'+String(i+1).padStart(2,'0'),tag,isCatch,
          pose,rot,flip,zoom,offX:0,offY:0,pitch,dir,
          anchorRig,anchorNormX:dir>0?(id==='crane'?.64:.62):(id==='crane'?.36:.38),anchorNormY:.52,
          statText:'jaw '+Math.round((jawAng.upRad+jawAng.loRad)*180/Math.PI)+'° · rec '+(catchRecoil>=0?'+':'')+catchRecoil.toFixed(2),
          drawCatch(ctx,view,dpr){
            const pxPerUnit=Math.hypot(view.c,view.s)/dpr;
            const pearlR=pearlRigR*pxPerUnit;
            const bk=projectBirdBeak(id,'code',pose,view,dpr,1);
            const gView=Pearl.solveBirdOralGape({
              speciesId:id,rootX:bk.root[0],rootY:bk.root[1],tipX:bk.tip[0],tipY:bk.tip[1],
              ux:bk.up[0],uy:bk.up[1],gripFrac:spec.beak.grip,pearlRadius:pearlR,
              gapeRatio:Math.max(gapeRatio,0.94),claspRatio
            });
            const gX=gView.gripX,gY=gView.gripY;
            let info={x:gX,y:gY,catchX:gX,catchY:gY,caught:hit,catchAge:hit?wSec:-1,u:1};
            if(!hit){
              const lead=Math.max(0,-wSec);
              const px=gX+gView.fx*(lead*255*pxPerUnit*1.1);
              const py=gY-lead*110*pxPerUnit-lead*lead*460*pxPerUnit;
              info={x:px,y:py,catchX:gX,catchY:gY,caught:false,catchAge:-1,u:Rig.clamp(1-lead/.16,0,1)};
            }
            Pearl.drawBirdCatchOverlay(ctx,{
              info,root:bk.root,tip:bk.tip,up:bk.up,beakOpen,
              speciesId:id,gripFrac:spec.beak.grip,gapeRatio,claspRatio,
              holdingPearl:hit,pearlPos:hit?[gX,gY]:null,
              pearlRadius:pearlR,pearlAlpha:1,dark:settings.dark,dpr:1,birdAlpha:1,
              billRgb:settings.dark?bPal.dark:bPal.light,
              lowerBillRgb:settings.dark?bPal.lowerDark:bPal.lowerLight,
              showFalling:true,articulatedJaw:true,impactWallAge:hit?wSec:-1
            });
          }
        });
      }
      return {title:'Catch Close-up · Beak Gape & Hit-Stop (24 frames)',frames};
    }
  }
  if(stripKind==='stoop'){
    if(id==='crane'){
      // 24 frames across x in [-0.87s, +1.20s], pinning F11 to exact pickup x = 0.00s
      for(let i=0;i<24;i++){
        const x=i<=10?Rig.mix(-.87,0,i/10):Rig.mix(0,1.20,(i-10)/13);
        // Smooth stoop dive-to-climb pitch profile: +23 deg dive -> +3 deg pickup -> -19 deg climb
        const u=(x+.87)/2.07;
        const divePitch=23*RAD*(1-Rig.smooth(-.87,.02,x));
        const climbPitch=-19*RAD*Rig.smooth(-.04,.72,x);
        const bodyPitch=divePitch+climbPitch+3*RAD*Rig.smooth(-.18,.02,x)*(1-Rig.smooth(.02,.25,x));
        const climb=Rig.clamp(-Math.sin(bodyPitch)*1.35,-1,1);
        const preOpen=Rig.smooth(-.24,-.03,x)*(1-Rig.smooth(-.005,.06,x));
        const beakOpen=Rig.clamp(Math.max(preOpen,x>=0?.28:0),0,1);
        const catchSnap=Math.exp(-Math.pow((x-.02)/.11,2))*.07;
        const pearlYOff=x<0?-(x*x)*48:0;
        const cfEval=evalCraneStoop({
          xRaw:x,preDur:.87,postDur:1.20,dir,scale:1,bodyPitch,
          beakX:0,beakY:0,
          beakTipTarget:x<.12?{x:dir*36,y:pearlYOff+12*(1-Rig.smooth(-.87,0,x)),weight:1}:null
        });
        const pose=Rig.pose('crane',1+x,'pearl',0,0,0,[0,0],{
          wingPhase:cfEval.controls.secPhase,climb,flare:0,
          bank:cfEval.controls.brake*(dir>0?.18:-.18),head:0,
          beakOpen,catchSnap,flapBoost:0,flex:settings.flex,craneFlight:cfEval.controls
        });
        const torsoAxisAng=pose.torsoAxisAng??-.37;
        const targetT=cfEval.targetTorsoPitch;
        const rot=dir>0?Rig.wrap(targetT-torsoAxisAng):Rig.wrap(torsoAxisAng-targetT);
        const {tag,isCatch}=craneStoopPhaseTag(x);
        const ms=Math.round(x*1000);
        frames.push({
          idx:i,label:'F'+String(i+1).padStart(2,'0'),
          tag:(ms>=0?'+':'')+ms+'ms · '+tag,isCatch,
          pose,rot,flip,zoom:.90,offX:0,offY:.02,
          pitch:targetT,dir,
          pearl:x<.24?{held:x>=0,xNorm:.5+dir*(x<0?.22*(1-Rig.smooth(-.87,0,x)):0),yNorm:.52+(x<0?-.18*(1-Rig.smooth(-.87,0,x)):0)}:null,
          elev:cfEval.controls.elevDeg[0],brake:cfEval.controls.brake
        });
      }
      return {title:'Dive → Catch → Upward Swoop (24 frames)',frames};
    }
    if(spec.aero){
      const pTmp={tx:0,ty:-.06,fromLeft:dir>0,catchTime:.88,duration:2.16};
      for(let i=0;i<24;i++){
        const age=(i/23)*pTmp.duration;
        const sw=LegacyCritters.Pearl.evalBird(pTmp,FILM_W,FILM_H,age);
        const restHeading=flip?Math.PI-spec.heading:spec.heading;
        const worldAngle=sw.dir>0?sw.pitch:Math.PI-sw.pitch;
        const rot=Math.atan2(Math.sin(worldAngle-restHeading),Math.cos(worldAngle-restHeading))*.92;
        const climb=Rig.clamp(-sw.vy/(Math.abs(sw.vx)+40),-1,1);
        const phase=age*7.4+.55;
        const pose=Rig.pose(id,age,'pearl',sw.flare*.55,sw.flare*.65,0,[0,0],{
          wingPhase:phase,climb,flare:sw.flare,bank:sw.flare*(sw.dir>0?.52:-.52),
          head:sw.flare*.16,beakOpen:age>=sw.tCatch?.28:0,flapBoost:sw.flare*.55+(sw.u>sw.uc?.48:.14),flex:settings.flex
        });
        const ms=Math.round((age-sw.tCatch)*1000);
        const isCatch=Math.abs(age-sw.tCatch)<.055;
        frames.push({
          idx:i,label:'F'+String(i+1).padStart(2,'0'),
          tag:(ms>=0?'+':'')+ms+'ms'+(isCatch?' · CATCH':''),isCatch,
          pose,rot,flip,zoom:.86,offX:0,offY:0,pitch:sw.pitch,dir:sw.dir
        });
      }
      return {title:'Pearl Swoop (24 frames)',frames};
    }
    if(spec.spine){
      const pTmp={tx:0,ty:-.08,fromLeft:dir>0,catchTime:.96,duration:2.34};
      for(let i=0;i<24;i++){
        const age=.12+(i/23)*(pTmp.duration-.24);
        const st=LegacyCritters.Pearl.evalFish(pTmp,FILM_W,FILM_H,age);
        const restHeading=flip?Math.PI-spec.heading:spec.heading;
        const rot=Math.atan2(Math.sin(st.angle-restHeading),Math.cos(st.angle-restHeading));
        const catchPulse=Math.exp(-Math.pow((age-st.tCatch)/.16,2));
        const mouth=Rig.clamp(Rig.smooth(st.tCatch-.2,st.tCatch-.015,age)*(1-Rig.smooth(st.tCatch-.015,st.tCatch+.095,age)),0,1);
        const pose=Rig.pose(id,age,'pearl',0,catchPulse*.75,0,[0,0],{
          swimPhase:(age-st.tBreach)*9.8+.6,mouth,flex:settings.flex,flapBoost:catchPulse*.5,finFlare:catchPulse*.8
        });
        const ms=Math.round((age-st.tCatch)*1000);
        const isCatch=Math.abs(age-st.tCatch)<.06;
        frames.push({
          idx:i,label:'F'+String(i+1).padStart(2,'0'),
          tag:(ms>=0?'+':'')+ms+'ms'+(isCatch?' · CATCH':''),isCatch,
          pose,rot,flip,zoom:.82,offX:0,offY:0,pitch:st.angle,dir:st.dir
        });
      }
      return {title:'Pearl Leap (24 frames)',frames};
    }
  }
  // Full 0..360 deg wingbeat / motion cycle (24 frames)
  const isBird=Boolean(spec.aero);
  for(let i=0;i<24;i++){
    const deg=i*15,phase=deg*RAD;
    const tCyc=spec.buzz?phase/spec.buzz:isBird?(phase/(spec.aero?.omega||2.95)):(i/24)*3.2;
    const pose=isBird
      ?Rig.pose(id,tCyc,'dart',0,.2,0,[0,0],{wingPhase:phase,flex:settings.flex})
      :Rig.pose(id,tCyc,'ambient',0,.35,0,[0,0],{flex:settings.flex});
    let rot=0;
    if(id==='crane'&&pose.torsoAxisAng!=null){
      rot=dir>0?Rig.wrap(-pose.torsoAxisAng):Rig.wrap(pose.torsoAxisAng);
    }
    frames.push({
      idx:i,label:'F'+String(i+1).padStart(2,'0'),
      tag:deg+'°',isCatch:false,
      pose,rot,flip,zoom:isBird?.88:.82,offX:0,offY:0,pitch:0,dir
    });
  }
  return {title:isBird?'Full Wingbeat Cycle · 0°–360° (24 frames)':'Full Motion Cycle · 0°–360° (24 frames)',frames};
}
function renderFilmstrips(){
  if(!film.open||inGallery())return;
  film.pending=false;
  const host=$('#filmContent');
  if(!host)return;
  const renderer=ensureFilmRenderer();
  const id=state.id,spec=Rig.specs[id],style=liveInkStyle();
  const catchable=!!(spec.spine||spec.aero);
  const stripMode=catchable?film.mode:'cycle';
  for(const b of all('#filmMode button')){
    b.disabled=!catchable&&b.dataset.strip!=='cycle';
    b.setAttribute('aria-pressed',b.dataset.strip===stripMode);
  }
  const strips=stripMode==='both'?['stoop','cycle']:[stripMode];
  host.innerHTML='';
  const isBird=Boolean(spec.aero);
  for(const stripKind of strips){
    const {title,frames}=buildStripFrames(stripKind);
    const block=document.createElement('div');
    block.className='film-block';
    const sub=document.createElement('div');
    sub.className='film-subhead';
    const grid=document.createElement('div');
    grid.className='film-grid';
    let minW0=Infinity,minW1=Infinity,minLam=1;
    for(const f of frames){
      const cell=document.createElement('button');
      cell.type='button';cell.className='film-cell';
      const cellKey=stripKind+':'+f.idx;
      cell.setAttribute('aria-pressed',film.activeCellKey===cellKey?'true':'false');
      const meta=document.createElement('div');
      meta.className='film-meta';
      meta.innerHTML='<strong>'+f.label+'</strong><em'+(f.isCatch?' class="is-catch"':'')+'>'+f.tag+'</em>';
      const cv=document.createElement('canvas');
      cv.width=FILM_W;cv.height=FILM_H;
      const ctx=cv.getContext('2d');
      const z=Math.min(FILM_W,FILM_H)*(f.zoom||.62)/506;
      const view={
        x:FILM_W*.5+(f.offX||0)*FILM_W,
        y:FILM_H*.5+(f.offY||0)*FILM_H,
        center:artworkCenters[id]??spec.center,
        c:Math.cos(f.rot||0)*z,s:Math.sin(f.rot||0)*z,
        dpr:1,flip:Boolean(f.flip)
      };
      if(f.anchorRig){
        const [ax,ay]=MeshRig.project(view,f.anchorRig[0],f.anchorRig[1]);
        view.x+=FILM_W*(f.anchorNormX??.5)-ax;
        view.y+=FILM_H*(f.anchorNormY??.5)-ay;
      }
      // Measure wing areas & lambda in rig space before screen transform
      let w0a=0,w1a=0,cellLam=1;
      if(isBird&&renderer.layers.length){
        for(const l of renderer.layers){
          const part=l.mesh.part;
          if(part==='wing0'||part==='wing1'){
            const rA=meshAbsAreaRig(l.mesh,f.pose);
            if(part==='wing0')w0a=rA.area;else w1a=rA.area;
            cellLam=Math.min(cellLam,rA.lam);
          }
        }
        if(w0a>0)minW0=Math.min(minW0,w0a);
        if(w1a>0)minW1=Math.min(minW1,w1a);
        minLam=Math.min(minLam,cellLam);
      }
      renderer.draw(f.pose,view,style);
      ctx.clearRect(0,0,FILM_W,FILM_H);
      ctx.drawImage(film.scratch,0,0);
      if(f.drawCatch)f.drawCatch(ctx,view,1,FILM_W,FILM_H);
      if(state.wire)renderer.debug(ctx,f.pose,view,settings.dark);
      if(film.guides&&isBird&&!f.drawCatch){
        ctx.save();
        // Subtle velocity/pitch vector in bottom-left corner
        const ax=18,ay=FILM_H-16,len=16;
        const pAng=f.dir>0?(f.pitch||0):Math.PI-(f.pitch||0);
        ctx.strokeStyle=settings.dark?'rgba(199,212,226,.5)':'rgba(40,44,50,.45)';
        ctx.lineWidth=1.1;
        ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(ax+Math.cos(pAng)*len,ay+Math.sin(pAng)*len);ctx.stroke();
        if(f.isCatch&&spec.beak){
          const bk=birdBeakBinds[id]?.code||{root:Rig.bind(id,spec.beak.root[0],spec.beak.root[1],'body'),tip:Rig.bind(id,spec.beak.tip[0],spec.beak.tip[1],'body')};
          const rD=Rig.deform(f.pose,bk.root),tD=Rig.deform(f.pose,bk.tip),gf=spec.beak.grip;
          const [gx,gy]=MeshRig.project(view,Rig.mix(rD[0],tD[0],gf),Rig.mix(rD[1],tD[1],gf));
          ctx.fillStyle=settings.dark?'#e8775e':'#b63d28';
          ctx.beginPath();ctx.arc(gx,gy,3.4,0,Math.PI*2);ctx.fill();
        }
        ctx.restore();
      }
      const stat=document.createElement('div');
      stat.className='film-stat';
      if(f.statText){
        stat.textContent=f.statText;
      }else if(isBird){
        const eTxt=f.elev!=null?('E'+(f.elev>=0?'+':'')+Math.round(f.elev)+'° · '):'';
        stat.textContent=eTxt+'w0 '+(w0a/1000).toFixed(1)+'k · w1 '+(w1a/1000).toFixed(1)+'k · λ'+cellLam.toFixed(2);
      }else{
        stat.textContent='flex '+settings.flex.toFixed(2)+'× · op '+Math.round(settings.opacity*100)+'%';
      }
      cell.onclick=()=>{
        film.inspect=f;film.activeCellKey=cellKey;
        all('.film-cell').forEach(b=>b.setAttribute('aria-pressed','false'));
        cell.setAttribute('aria-pressed','true');
        const res=$('#filmResume');if(res)res.hidden=false;
        if(state.playing)playing(false);
        invalidate();
      };
      cell.append(meta,cv,stat);
      grid.append(cell);
    }
    const summary=isBird&&Number.isFinite(minW0)
      ?'Min area w0 '+(minW0/1000).toFixed(1)+'k / w1 '+(minW1/1000).toFixed(1)+'k · min λ '+minLam.toFixed(2)+' · Click any frame to inspect'
      :'Click any frame to freeze & inspect on Procedural stage';
    sub.innerHTML='<strong>'+title+'</strong><span>'+summary+'</span>';
    block.append(sub,grid);
    host.append(block);
  }
}
function initFilmstrips(){
  if(typeof IntersectionObserver==='function'){
    const observer=new IntersectionObserver(([entry])=>{
      film.near=entry.isIntersecting;
      if(!film.near)clearTimeout(film.timer);
      else if(film.pending)scheduleFilmstrips(0);
    },{rootMargin:'180px'});
    observer.observe($('#filmstrips'));
  }
  for(const b of all('#filmMode button')){
    b.onclick=()=>{
      film.mode=b.dataset.strip;
      all('#filmMode button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.strip===film.mode));
      renderFilmstrips();
    };
  }
  const dirBtn=$('#filmDir');
  if(dirBtn)dirBtn.onclick=()=>{
    film.dir=-film.dir;
    dirBtn.textContent=film.dir>0?'L → R':'R → L';
    renderFilmstrips();
  };
  const guideBtn=$('#filmOverlay');
  if(guideBtn)guideBtn.onclick=()=>{
    film.guides=!film.guides;
    guideBtn.setAttribute('aria-pressed',film.guides);
    renderFilmstrips();
  };
  const resBtn=$('#filmResume');
  if(resBtn)resBtn.onclick=()=>{clearFilmInspect(true);playing(true)};
  const togBtn=$('#filmToggle');
  if(togBtn)togBtn.onclick=()=>{
    film.open=!film.open;
    const content=$('#filmContent');
    if(content)content.hidden=!film.open;
    togBtn.setAttribute('aria-expanded',film.open);
    togBtn.textContent=film.open?'Hide':'Show';
    if(film.open)renderFilmstrips();
  };
}
start().catch(err=>{document.body.classList.remove('in-gallery');$('#tip').textContent='Unable to load the studio. '+err.message;console.error(err)});
