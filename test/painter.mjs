import assert from 'node:assert/strict';
import vm from 'node:vm';

// Drive worker completions and task boundaries explicitly. No browser timing
// or thread scheduling assumptions are needed to exercise cancellation.
export function verifyPainter(source){
  const tasks=[],requests=[],results=[],canvases=[];
  let worker,onVisibility,now=0;
  const document={hidden:true,addEventListener(name,fn){
    if(name==='visibilitychange')onVisibility=fn;
  }};
  const painter=vm.runInNewContext(source+'\npainter',{
    Blob,URL,document,navigator:{hardwareConcurrency:2},OffscreenCanvas:class {},
    createLibrary(){},
    Worker:class {
      constructor(){worker=this}
      postMessage(request){requests.push(request)}
      terminate(){this.closed=true}
    },
    setTimeout(fn){return tasks.push(fn)},
    performance:{now:()=>now},
    LivingInk:{
      partList:()=>['tail','body'],
      *paintLayers(id,brush,record){
        for(const part of this.partList()){
          const source={width:405,_crop:{ink:brush.ink}};
          canvases.push(source);
          now+=9;
          yield {part,source,steps:record?[{}]:null};
        }
      }
    }
  });
  const job=ink=>({id:'sumi',brush:{ink},countSteps:true,ready:art=>results.push(art)});
  const first=job('sumi'),second=job('color');
  painter.schedule(new Set([first]));
  assert.equal(worker,undefined,'background tab started painting');
  document.hidden=false;
  onVisibility();
  painter.schedule(new Set([second]));
  assert.equal(requests.length,1,'busy worker received a duplicate request');
  worker.onmessage({data:{obsolete:true}});
  assert.equal(results.length,0,'old palette reached the screen');
  assert.equal(requests[1].brush.ink,'color');
  worker.onerror({preventDefault(){}});
  assert.ok(worker.closed);
  tasks.shift()();
  assert.equal(canvases.length,1,'fallback failed to yield after an expensive layer');
  const last=job('sumi');
  painter.schedule(new Set([last]));
  assert.equal(second.work,null,'cancelled job retained a partial painting');
  document.hidden=true;
  tasks.shift()();
  assert.equal(tasks.length,0,'hidden tab spun the fallback queue');
  document.hidden=false;
  onVisibility();
  tasks.shift()();
  tasks.shift()();
  assert.equal(tasks.length,0);
  assert.equal(results.length,1);
  assert.equal(results[0].steps,2);
  assert.deepEqual(Array.from(results[0].layers,l=>[l.part,l.crop.ink]),[['tail','sumi'],['body','sumi']]);
  assert.ok(canvases.every(c=>c.width===0),'retained a full layer canvas');
}
