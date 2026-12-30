// Paint small studies with the same brushes and layer order used by the stage.
const gallery={kind:'all',wires:false,scroll:0,ink:'sumi',playing:false,
  renderer:null,actors:new Map(),portraits:new Map(),visible:[],stills:[],layout:true,time:0,next:0};
const inGallery = () => document.body.classList.contains('in-gallery');
const rigTitle = key => key.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,c=>c.toUpperCase());
const plateSize=450;
const plateView=MeshRig.portraitView(plateSize,plateSize,1.55);
const inkSize=Math.round(506*plateView.c),inset=(plateSize-inkSize)/2;
const plateScratch=Paper.canvas(inkSize).getContext('2d');
const warmPortraits=12;
const plateStamp=()=>[gallery.ink,settings.dark,gallery.wires].join('/');
const plateBrush=()=>({ink:gallery.ink,dark:settings.dark,scale:plateView.c});

function portrait(card){
  let actor=gallery.portraits.get(card);
  if(!actor){
    const id=card.dataset.id;
    actor={id,card,ctx:card.querySelector('.portrait').getContext('2d'),
      mini:$('#species [data-id="'+id+'"] canvas'),last:-Infinity,
      ready:art=>paintPlate(card,null,art),
      offset:+card.dataset.index*1.37,brush:plateBrush(),countSteps:!card.dataset.paint};
    gallery.portraits.set(card,actor);
  }
  return actor;
}
function paintPlate(card,rig,art){
  const actor=portrait(card),{ctx,mini,id}=actor;
  if(!actor.layers){
    art??=paintCrops(LivingInk,actor);
    actor.layers=art.layers;
    if(actor.countSteps)card.querySelector('.steps').textContent=art.steps+' steps';
  }
  ctx.clearRect(0,0,plateSize,plateSize);
  for(const {crop:{x,y,w,h,pixels}} of actor.layers){
    plateScratch.clearRect(0,0,inkSize,inkSize);
    plateScratch.putImageData(new ImageData(pixels,w,h),x,y);
    ctx.drawImage(plateScratch.canvas,inset,inset,inkSize,inkSize);
  }
  const small=mini.getContext('2d');
  small.clearRect(0,0,mini.width,mini.height);
  small.imageSmoothingQuality='high';
  small.drawImage(ctx.canvas,inset,inset,inkSize,inkSize,0,0,mini.width,mini.height);
  actor.wires=gallery.wires&&Boolean(rig||!gallery.playing);
  if(actor.wires){
    const guide=rig??new MeshRig.Renderer(Paper.canvas(1),true);
    guide.set(id,actor.layers);
    const rest=LivingInk.pose(id,0,'rest');
    for(const layer of guide.layers)MeshRig.move(layer,rest,plateView);
    guide.debug(ctx,rest,plateView,settings.dark);
    if(!rig)guide.dispose();
  }
  card.dataset.paint=plateStamp();
}
function thumbnails(){
  gallery.layout=true;
  requestFrame();
}
function clearPortraits(reset=false){
  if(reset){
    gallery.renderer?.clear();
    gallery.portraits.clear();
    painter.schedule(new Set());
  }else{
    for(const actor of gallery.actors.values())gallery.renderer?.suspend(actor,warmPortraits);
  }
  gallery.actors.clear();
  gallery.visible=[];
  gallery.stills=[];
  thumbnails();
}
function measurePortraits(){
  gallery.layout=false;
  const grid=inGallery(),rail=grid?null:$('#species').getBoundingClientRect();
  const visible=[],nearby=[];
  // Finish all layout reads before writing any of the step labels or canvases.
  for(const card of all('#plates article')){
    const item=grid?card.querySelector('.portrait'):$('#species [data-id="'+card.dataset.id+'"]');
    const rect=item.getBoundingClientRect();
    const distance=grid?Math.max(-rect.bottom,rect.top-innerHeight):Math.max(rail.left-rect.right,rect.left-rail.right);
    const hidden=grid?card.hidden:item.hidden;
    if(!hidden&&distance<0)visible.push(card);
    else if(!hidden&&distance<(grid?Math.min(420,innerHeight*.6):180))nearby.push(card);
    const actor=gallery.actors.get(card);
    if(actor&&(!grid||hidden||distance>=0||!gallery.playing)){
      gallery.renderer?.suspend(actor,warmPortraits);
      gallery.actors.delete(card);
    }
  }
  const jobs=new Set();
  gallery.stills=[];
  if(!grid&&state.view==='habitat'){
    for(const job of habitatEl.scene.paintJobs.values())jobs.add(job);
  }
  for(const card of [...visible,...nearby]){
    const actor=portrait(card);
    if(grid&&visible.includes(card)){
      if(gallery.playing&&!gallery.actors.has(card)){
        actor.last=-Infinity;
        gallery.actors.set(card,actor);
      }
      if(!gallery.playing&&actor.layers&&actor.wires!==gallery.wires)gallery.stills.push(card);
    }
    if(!actor.layers)jobs.add(actor);
  }
  gallery.visible=[...gallery.actors.values()];
  painter.schedule(jobs);
}
function galleryFrame(time,dt){
  if(gallery.layout)measurePortraits();
  if(document.hidden||$('#reuse').open)return;
  const deadline=performance.now()+10;
  if(!gallery.playing){
    while(gallery.stills.length&&performance.now()<deadline)paintPlate(gallery.stills.shift());
    if(gallery.stills.length)requestFrame();
    return;
  }
  gallery.time+=dt;
  const entries=gallery.visible;
  if(!entries.length)return;
  // Let shader compilation overlap the first background paintings.
  if(!gallery.renderer){
    const rig=gallery.renderer=new MeshRig.SceneRenderer(Paper.canvas(plateSize),location.hash==='#canvas2d');
    document.body.dataset.renderer=rig.backend;
    if(rig.backend==='Canvas2D')rig.canvas.width=rig.canvas.height=300;
    const ratio=rig.canvas.width/plateSize;
    gallery.view=MeshRig.portraitView(rig.canvas.width,rig.canvas.height,plateView.dpr*ratio);
  }
  const rig=gallery.renderer;
  if(rig.lost)return;
  // Round-robin with a frame budget so an expensive mesh never starves
  // the later cards, and scrolling/input still get a turn on the CPU path.
  for(let n=0;n<entries.length;n++){
    gallery.next%=entries.length;
    const actor=entries[gallery.next++];
    if(time-actor.last<1000/60-.75||!actor.layers)continue;
    actor.pose=LivingInk.pose(actor.id,gallery.time+actor.offset);
    actor.view=gallery.view;
    rig.drawOne(actor);
    const ctx=actor.ctx;
    ctx.save();
    ctx.scale(plateSize/rig.canvas.width,plateSize/rig.canvas.height);
    ctx.clearRect(0,0,rig.canvas.width,rig.canvas.height);
    ctx.drawImage(rig.canvas,0,0);
    if(gallery.wires)rig.debug(ctx,[actor],settings.dark);
    ctx.restore();
    if(actor.wires!==gallery.wires){
      actor.wires=gallery.wires;
      actor.card.dataset.paint=plateStamp();
    }
    actor.last=time;
    if(performance.now()>=deadline)break;
  }
}
function galleryPlaying(value){
  gallery.playing=value;
  const b=$('#galleryMotion');
  b.querySelector('span').textContent=value?'Pause':'Play';
  b.setAttribute('aria-label',value?'Pause gallery':'Play gallery');
  icon(b.querySelector('i'),value?'pause':'play');
  if(!value)clearPortraits();
  else{prevTime=performance.now();thumbnails()}
}
function setGalleryInk(ink){
  if(ink===gallery.ink)return;
  gallery.ink=ink;
  for(const b of all('#galleryInk button'))b.setAttribute('aria-pressed',b.dataset.ink===ink);
  clearPortraits(true);
  if(!inGallery()){
    if(state.view!=='habitat'&&subjectOf(state.id).renderFrame)paintStudy();
    syncStudyUrl();
  }
}
function galleryFilter(){
  thumbnails();
  const words=$('#find').value.toLowerCase().trim().split(/\s+/);
  let count=0;
  for(const c of all('#plates article')){
    c.hidden=(gallery.kind!=='all'&&gallery.kind!==c.dataset.kind)||!words.every(w=>c.dataset.text.includes(w));
    if(!c.hidden)count++;
  }
  $('#empty').hidden=count>0;
  $('#galleryStats').textContent=count+' of '+catalog.length+' studies';
  for(const b of all('#galleryKinds button'))b.setAttribute('aria-pressed',b.dataset.kind===gallery.kind);
}

function initGallery(){
  const plates=$('#plates'),find=$('#find');
  const first=['sumi','swallow','dragon','plum-blossom','fox','moth','manta','heron','water-lily'];
  const ordered=[...first.map(subjectOf).filter(Boolean),...catalog.filter(s=>!first.includes(s.id))];
  for(const [i,s] of ordered.entries()){
    const {id,name,kind,group,archetype,summary}=s;
    const card=document.createElement('article');
    card.dataset.id=id;
    card.dataset.index=i;
    card.dataset.kind=kind;
    card.dataset.text=[name,id,kind,group,archetype,rigTitle(archetype),summary].join(' ').toLowerCase();
    card.innerHTML=`<button class="image" data-mode="live" aria-label="Open ${name} in the studio">
        <span class="number">${String(i+1).padStart(2,'0')}</span>
        <canvas class="portrait" width="${plateSize}" height="${plateSize}"></canvas>
        <span class="plateName">${name}</span>
        <span class="plateInfo">${rigTitle(archetype)} &nbsp;·&nbsp; <span class="steps">${LivingInk.partList(id).length} layers</span></span>
      </button>
      <div class="getInk">
        <button class="copyHtml" aria-label="Copy animated HTML for ${name}" title="Copy standalone animated HTML"><i></i>Copy HTML</button>
        <button class="formats" aria-label="More ways to use ${name}" title="Copy or save HTML, PNG or JavaScript" aria-haspopup="dialog"><i></i></button>
      </div>
      <div class="plateActions">
        <button data-mode="rig" aria-label="Inspect ${name} rig"><i></i>Rig</button>
        <button data-mode="strokes" aria-label="Draw ${name} stroke by stroke"><i></i>Stroke by stroke</button>
      </div>`;
    icon(card.querySelector('[data-mode=rig] i'),'bones');
    icon(card.querySelector('[data-mode=strokes] i'),'brush');
    icon(card.querySelector('.copyHtml i'),'copy');
    icon(card.querySelector('.formats i'),'chevron');
    card.querySelector('.copyHtml').onclick=()=>copyHTML(id);
    card.querySelector('.formats').onclick=()=>showReuse(id);
    if(id==='dragon'){
      const button=document.createElement('button');
      button.className='openFlight';
      button.textContent='Pearl flight ↗';
      button.setAttribute('aria-label','Open Cloud Dragon pearl flight in a new tab');
      button.onclick=openDragonFlight;
      card.querySelector('.plateActions').append(button);
    }
    card.onclick=e=>{
      const button=e.target.closest('[data-mode]');
      if(button)openStudy(id,button.dataset.mode==='live'&&gallery.wires?'rig':button.dataset.mode);
    };
    plates.append(card);
  }
  for(const b of all('#galleryKinds button')){
    b.querySelector('span').textContent=catalog.filter(s=>b.dataset.kind==='all'||s.kind===b.dataset.kind).length;
    b.onclick=()=>{gallery.kind=b.dataset.kind;galleryFilter()};
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  galleryPlaying(!motion.matches);
  motion.addEventListener('change',()=>galleryPlaying(!motion.matches));
  $('#galleryMotion').onclick=()=>galleryPlaying(!gallery.playing);
  for(const b of all('#galleryInk button'))b.onclick=()=>{
    applyInkPreset(b.dataset.ink==='sumi'?'sumi':'original');
    syncGalleryUrl();
  };
  for(const event of ['scroll','resize'])window.addEventListener(event,thumbnails,{passive:true});
  $('#species').addEventListener('scroll',thumbnails,{passive:true});
  initReuse();
  const compact=matchMedia('(max-width: 600px)');
  const placeholder=()=>find.placeholder=compact.matches?'Search':'Search subjects or rigs';
  placeholder();
  compact.addEventListener('change',placeholder);
  find.oninput=galleryFilter;
  find.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing)plates.querySelector('article:not([hidden]) .image')?.click();
  };
  $('#clearSearch').onclick=()=>{find.value='';gallery.kind='all';galleryFilter();find.focus()};
  $('#showRigs').onclick=()=>{
    gallery.wires=!gallery.wires;
    $('#showRigs').setAttribute('aria-pressed',gallery.wires);
    $('#showRigs span').textContent=gallery.wires?'Hide rigs':'Show rigs';
    thumbnails();
  };
  $('#galleryStats').textContent=catalog.length+' studies · '+LivingInk.listArchetypes().length+' rigs';
  $('#browse').onclick=()=>showGallery();
  $('#galleryTop').onclick=()=>scrollTo(0,0);
  initLibraryGuide();
  $('#studioLink').onclick=()=>openStudy(state.id);
  $('#habitatLink').onclick=()=>openStudy(state.id,'live','habitat');
  if(webGallery){
    window.addEventListener('popstate',()=>{
      const p=new URLSearchParams(location.search);
      const ink=p.get('ink')==='color'?'color':'sumi';
      if(ink!==gallery.ink)applyInkPreset(ink==='color'?'original':'sumi');
      const subject=catalog.find(s=>s.id===p.get('species'));
      const preset=Habitats.PRESETS.find(s=>s.id===p.get('habitat'));
      if(!subject&&!preset)return showGallery();
      if(preset)setHabitatPreset(preset.id);
      const view=preset?'habitat':['compare','mesh','legacy'].includes(p.get('view'))?p.get('view'):'code';
      openStudy(subject?.id||state.id,p.get('inspect'),view,false);
    });
    const localDev=location.hostname==='127.0.0.1'||location.hostname==='localhost';
    if(localDev){
      $('#auditLink').hidden=false;
      $('#auditLink').onclick=()=>location.assign('audit/');
    }
  }
  for(const b of all('#studyMode button'))b.onclick=()=>chooseStudyMode(b.dataset.study);
}

// Keep the chosen subject and inspection mode through development reloads.
const webGallery=location.protocol==='http:'||location.protocol==='https:';
function syncTitle(){
  if(inGallery()){
    document.title='Living Ink Studio — Procedural Sumi-e & Watercolor';
    return;
  }
  if(state.view==='habitat'){
    const meta=Habitats.PRESETS.find(p=>p.id===habitatEl.presetId)||Habitats.PRESETS[0];
    document.title=meta.name+' — Living Ink Studio';
    return;
  }
  document.title=(subjectOf(state.id)?.name||'Study')+' — Living Ink Studio';
}
function syncGalleryUrl(){
  syncTitle();
  if(!webGallery)return;
  const query=gallery.ink==='color'?'?ink=color':'';
  if(location.search!==query)history.replaceState(null,'',location.pathname+query+location.hash);
}
function syncStudyUrl(){
  syncTitle();
  if(!webGallery||gallery.navigating||inGallery())return;
  const params=new URLSearchParams(location.search);
  for(const k of ['species','inspect','habitat','view'])params.delete(k);
  if(gallery.ink==='color')params.set('ink','color');
  else params.delete('ink');
  if(state.view==='habitat')params.set('habitat',habitatEl.presetId);
  else{
    params.set('species',state.id);
    if(state.view!=='code')params.set('view',state.view);
    else if(stroke.enabled||state.wire)params.set('inspect',stroke.enabled?'strokes':'rig');
  }
  const search="?" + params.toString();
  if(location.search!==search)history.replaceState(null,"",location.pathname+search+location.hash);
}
function showGallery(){
  syncGalleryUrl();
  clearTimeout(film.timer);
  document.body.classList.add('in-gallery');
  clearPortraits();
  sheet();
  scrollTo(0,gallery.scroll);
  $('#plates [data-id="'+state.id+'"] button')?.focus({preventScroll:true});
}
function openStudy(id,kind='live',view='code',push=true){
  if(webGallery&&push)history.pushState(null,'',location.href);
  gallery.navigating=true;
  clearPortraits();
  if(inGallery())gallery.scroll=scrollY;
  document.body.classList.remove('in-gallery');
  scrollTo(0,0);
  if(state.catalogKind!=='all'&&state.catalogKind!==subjectOf(id).kind)filterCatalog('all');
  // Select once, recording the new painting before enabling playback.
  state.wire=$('#wire').checked=kind==='rig';
  stroke.enabled=$('#strokeMode').checked=kind==='strokes';
  $('#strokeBar').hidden=!stroke.enabled;
  setStrokePlaying(false);
  select(id,view);
  gallery.navigating=false;
  syncStudyUrl();
  draw();
  prevTime=performance.now();
  $('#browse').focus({preventScroll:true});
}
function chooseStudyMode(mode){
  clearFilmInspect();
  state.wire=$('#wire').checked=mode==='rig';
  if(mode==='strokes')replayStroke();
  else setStrokeMode(false);
  refreshStudyMode();
  scheduleFilmstrips(30);
}
function refreshStudyMode(){
  syncStudyUrl();
  const current=stroke.enabled?'strokes':state.wire?'rig':'live';
  for(const b of all('#studyMode button'))b.setAttribute('aria-pressed',b.dataset.study===current);
  $('#codeTitle').textContent=state.view==='code'?subjectOf(state.id).name:'Procedural';
  $('#layerTip').textContent=stroke.enabled?'Use the arrows to step through the brushwork or select a layer to jump ahead.':
    state.wire?'Red joints drive the mesh. Select a layer to inspect its brushwork.':'Select a layer to see the painting up to that step.';
  markLayer(stroke.enabled?stepFloatFromTime(stroke.time):0);
}
function markLayer(step){
  const at=Math.ceil(step);
  for(const b of $('#layerSteps').children){
    const current=at>+b.dataset.start&&at<=+b.dataset.end;
    if(current!==b.hasAttribute('aria-current')){
      if(current){
        b.setAttribute('aria-current','step');
        const list=b.parentElement;
        const rect=b.getBoundingClientRect(),bounds=list.getBoundingClientRect();
        if(rect.bottom>bounds.bottom)list.scrollTop+=rect.bottom-bounds.bottom;
        if(rect.top<bounds.top)list.scrollTop+=rect.top-bounds.top;
        if(rect.right>bounds.right)list.scrollLeft+=rect.right-bounds.right;
        if(rect.left<bounds.left)list.scrollLeft+=rect.left-bounds.left;
      }
      else b.removeAttribute('aria-current');
    }
  }
}
function listLayers(layers){
  const list=$('#layerSteps');
  list.replaceChildren();
  let steps=0;
  for(const [i,layer] of layers.entries()){
    const button=document.createElement('button');
    button.dataset.start=steps;
    steps+=layer.steps.length;
    button.dataset.end=steps;
    button.title='Show the painting through '+layer.label;
    button.innerHTML=`<small>${String(i+1).padStart(2,'0')}</small><span>${layer.label}</span><small>${layer.steps.length}</small>`;
    button.onclick=()=>{
      clearFilmInspect();
      if(!stroke.enabled)setStrokeMode(true);
      seekStroke(+button.dataset.end);
    };
    list.append(button);
  }
  $('#totalSteps').textContent=steps+' steps';
  refreshStudyMode();
}
