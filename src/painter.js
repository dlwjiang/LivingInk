// Gallery cards and habitat actors need only the tight pixel rectangles.
// Keep the replay closures and full-sized layer canvases out of the cache.
function paintCrops(ink,job,deadline=Infinity){
  const {id,brush,countSteps}=job;
  const work=job.work??={parts:ink.paintLayers(id,brush,countSteps),count:ink.partList(id).length,layers:[],steps:0};
  do{
    const {part,source,steps}=work.parts.next().value;
    work.steps+=steps?.length??0;
    work.layers.push({part,crop:source._crop});
    source.width=0;
    if(work.layers.length===work.count){
      job.work=null;
      return {layers:work.layers,steps:work.steps};
    }
  }while(performance.now()<deadline);
  return null;
}

// Use the same embedded library in a classic worker, including from file URLs.
// Only the cropped RGBA buffers cross the thread boundary.
function paintWorker(){
  const {LivingInk,Paper}=createLibrary();
  Paper.cotton();
  self.onmessage=({data})=>{
    const art=paintCrops(LivingInk,data);
    self.postMessage(art,art.layers.map(l=>l.crop.pixels.buffer));
  };
}

const painter=(()=>{
  let workers=null,jobs=new Set(),fallback=0;
  function finish(job,art){
    if(jobs.delete(job))job.ready(art);
    pump();
  }
  function useMainThread(){
    for(const {worker} of workers){
      worker.onmessage=worker.onmessageerror=worker.onerror=null;
      worker.terminate();
    }
    workers=[];
    pump();
  }
  function startWorkers(){
    workers=[];
    if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined')return;
    let url;
    try{
      const script=[createLibrary.toString(),paintCrops.toString(),'('+paintWorker.toString()+')()'].join('\n');
      url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}));
      const count=navigator.hardwareConcurrency>=4?2:1;
      for(let i=0;i<count;i++){
        const worker=new Worker(url),slot={worker,job:null};
        workers.push(slot);
        worker.onmessage=({data})=>{
          const job=slot.job;
          slot.job=null;
          finish(job,data);
        };
        worker.onerror=worker.onmessageerror=event=>{event.preventDefault();useMainThread()};
      }
    }catch{
      // Some browsers expose workers but block blob scripts or worker canvas.
      useMainThread();
    }finally{
      if(url)URL.revokeObjectURL(url);
    }
  }
  function pump(){
    if(!jobs.size||document.hidden)return;
    if(!workers)startWorkers();
    if(!workers.length){
      // Give input and animation a turn between layers. A separate task
      // also works when playback is paused and there is no frame loop.
      if(!fallback)fallback=setTimeout(()=>{
        fallback=0;
        if(!jobs.size||document.hidden)return;
        const job=jobs.values().next().value;
        const art=paintCrops(LivingInk,job,performance.now()+8);
        if(art)finish(job,art);
        else pump();
      },0);
      return;
    }
    for(const job of jobs){
      if(workers.some(slot=>slot.job===job))continue;
      const slot=workers.find(slot=>!slot.job);
      if(!slot)break;
      slot.job=job;
      const {id,brush,countSteps}=job;
      try{slot.worker.postMessage({id,brush,countSteps})}
      catch{useMainThread();return}
    }
  }
  document.addEventListener('visibilitychange',pump);
  // Replacing the queue drops obsolete work after a scroll, theme or view
  // change. A running request can only complete the same object identity.
  return {
    warm(){if(!workers&&!document.hidden)startWorkers()},
    schedule(next){
      for(const job of jobs)if(!next.has(job))job.work=null;
      jobs=next;
      pump();
    }
  };
})();
