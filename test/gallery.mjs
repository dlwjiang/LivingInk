import { runGalleryCheck } from './browser.mjs';

const checks=()=>{
  function verify(value, label){ if(!value)throw Error(label) }
  function ink(c) {
    const p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    for(let i=3;i<p.length;i+=4)if(p[i]>30)return true;
    return false;
  }
  // Rebuild each layer from the individual steps. At the end of playback
  // the studio normally switches to a cached copy of the finished painting.
  const raw=Paper.canvas(stroke.rawCommitted.width),wicked=Paper.canvas(raw.width),direct=Paper.canvas(raw.width);
  function pixels(canvas){
    return canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
  }
  function compare(expected,actual){
    let changed=0,peak=0;
    const paper=[245,241,232];
    verify(expected.length===actual.length,'replay size');
    for(let i=0;i<expected.length;i+=4){
      const a=expected[i+3],b=actual[i+3];
      if(!a&&!b)continue;
      if(a===b&&expected[i]===actual[i]&&expected[i+1]===actual[i+1]&&expected[i+2]===actual[i+2])continue;
      changed++;
      peak=Math.max(peak,Math.abs(a-b));
      for(let c=0;c<3;c++)peak=Math.max(peak,Math.abs((expected[i+c]-paper[c])*a-(actual[i+c]-paper[c])*b)/255);
    }
    return {changed,peak};
  }
  let edgePixels=0,maxDelta=0;
  function checkReplay(id,layer){
    clearCanvas(raw);clearCanvas(wicked);clearCanvas(direct);
    const b=new Paper.Brush(settings,layer.seed,{canvas:raw}),plain=new Paper.Brush(settings,layer.seed,{canvas:direct});
    for (const step of layer.steps){
      Paper.replayOp(b,step,1);
      Paper.wickRect(raw,wicked,settings,layer.seed,step.bounds);
      Paper.replayOp(plain,step,1);
    }
    const expected=pixels(layer.finished),full=compare(expected,pixels(plain.finish())),incremental=compare(expected,pixels(wicked));
    const label=id+'/'+layer.part;
    verify(full.changed===0,label+' one-pass replay changed '+full.changed+' pixels');
    // Reading the canvas after every operation can round an antialiased
    // edge differently. Compare alpha and the result on daylight paper.
    verify(incremental.peak<=4,label+' incremental replay delta '+incremental.peak);
    edgePixels+=incremental.changed;
    maxDelta=Math.max(maxDelta,incremental.peak);
  }
  const cards=all('#plates article');
  verify(inGallery()&&cards.length===LivingInk.listSubjects().length&&cards.some(card=>card.dataset.id==='dragon'),'initial state');
  $('#galleryKinds [data-kind=flora]').click();
  verify(cards.filter(c=>!c.hidden).length===12,'plant filter');
  $('#find').value='no matches';
  galleryFilter(); verify(!$('#empty').hidden,'empty search');
  $('#clearSearch').click();
  $('#find').value='spine wave';
  galleryFilter();verify(cards.filter(c=>!c.hidden).length===4,'rig query');
  $('#clearSearch').click();
  const rig=new MeshRig.Renderer(Paper.canvas(1),true);
  gallery.wires=true;
  let checked=0,steps=0,count=0;
  film.open=false;
  for(const card of cards){
    const id=card.dataset.id;
    paintPlate(card,rig);
    verify(ink(card.querySelector('canvas')),id+' thumbnail');
    card.querySelector('[data-mode=rig]').click();
    const strip=$('#species').getBoundingClientRect();
    const chip=$('#species [data-id="'+id+'"]').getBoundingClientRect();
    verify(chip.left>=strip.left-1&&chip.right<=strip.right+1,id+' selected thumbnail in view');
    verify(state.wire&&state.id===id&&!stroke.enabled&&!inGallery()&&ink(live[0].overlay)&&ink(live[0].canvas),id+' rig');
    $('#browse').click();
    card.querySelector('[data-mode=strokes]').click();
    verify(!state.wire&&state.id===id&&stroke.enabled&&stroke.playing&&stroke.time===0&&!$('#strokeBar').hidden,id+' start');
    for(const layer of stroke.layers)checkReplay(id,layer);
    const buttons=all('#layerSteps button');
    verify(buttons.length===LivingInk.partList(id).length,id+' count');
    for(const b of buttons){
      b.click();
      verify(!stroke.playing&&b.hasAttribute('aria-current')&& +$('#strokeScrub').value===+b.dataset.end,id+' layer');
      ++count;
    }
    $('#strokePrev').click();
    verify(+$('#strokeScrub').value===stroke.timeline.length-1,id+' prev');
    $('#strokeNext').click();
    verify(+$('#strokeScrub').value===stroke.timeline.length,id+' next');
    const scrub=$('#strokeScrub');
    scrub.value=stroke.timeline.length*.5;
    scrub.dispatchEvent(new Event('input'));draw();
    verify(ink(live[0].canvas),id+' half');
    $('#strokeReplay').click();
    verify(stroke.time===0&&stroke.playing,id+' replay');
    $('#studyMode [data-study=live]').click();draw();
    verify(!state.wire&&!stroke.enabled&&ink(live[0].canvas),id+' restore');
    ++checked;steps+=stroke.timeline.length;
    $('#browse').click();verify(inGallery(),id+' return');
  }
  rig.dispose();
  return 'Passed '+checked+' gallery cards, rigs, replay, scrub, navigation and '+count+' layer jumps over '+steps+' steps. '+
    'All one-pass replays match. Incremental replay changed '+edgePixels+' pixels, max delta '+maxDelta.toFixed(2)+'/255.';
};

runGalleryCheck(checks);
