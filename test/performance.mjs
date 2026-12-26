// Run on a build, or pass the path of an older offline demo for comparison.
// Measure main-thread time to submit a complete viewport, including all
// round-robin slices. This is not a GPU completion or display FPS measurement.
import { runGalleryCheck } from './browser.mjs';

function benchmark(){
  galleryPlaying(true);
  measurePortraits();
  const cards=[...gallery.actors.keys()];
  if(!cards.length)throw Error('No visible cards');
  for(const card of cards)paintPlate(card,null);

  let time=0;
  function update(){
    // Allow even the old 24 Hz gallery to draw at each sampled time.
    time+=50;
    for(let i=0;i<=cards.length;i++){
      galleryFrame(time,i===0?.05:0);
      if(cards.every(card=>gallery.actors.get(card)?.last===time))return;
    }
    throw Error('Did not submit the whole viewport');
  }
  function measure(n,fn){
    const times=[];
    for(let i=0;i<n;i++){
      const start=performance.now();
      fn();
      times.push(performance.now()-start);
    }
    times.sort((a,b)=>a-b);
    return times[n>>1].toFixed(2)+' ms';
  }
  for(let n=0;n<12;n++)update();
  const steady=measure(61,update);
  let paints=0;
  for(const key of ['paint','paintLayers']){
    const original=LivingInk[key];
    if(original)LivingInk[key]=(...args)=>{paints++;return original(...args)};
  }
  const resume=measure(9,()=>{
    galleryPlaying(false);
    galleryPlaying(true);
    update();
  });
  return 'Passed '+gallery.renderer.backend+' · '+cards.length+' visible portraits · medians '+steady+
    ' per full update, '+resume+' to pause, resume and update · '+paints+' repeat paintings in 9 resumes';
}

for(const forceCPU of [false,true])runGalleryCheck(benchmark,[],{forceCPU,source:process.argv[2]});
