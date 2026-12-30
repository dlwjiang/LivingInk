import { runGalleryCheck } from './browser.mjs';

// No OS clipboard, downloads or servers. Intercept the browser boundary only.
// Feed each copied result unmodified into a fresh document with its own globals.
async function exportsAndMotion(){
  function check(ok,label){if(!ok)throw Error(label)}
  function pixels(canvas,color=false){
    const data=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
    let painted=0,chroma=0;
    for(let i=0;i<data.length;i+=4){
      if(data[i+3]<35)continue;
      painted++;
      if(Math.abs(data[i]-data[i+1])+Math.abs(data[i]-data[i+2])>10)chroma++;
    }
    check(painted>100&&data[3]===0,'missing ink or transparency');
    check(color?chroma>100:chroma===0,'unexpected pigment '+chroma);
    return data;
  }
  function changed(a,b){return a.some((x,i)=>Math.abs(x-b[i])>12)}
  function renderPastes(htmls,ids,color=false,reduce=false){
    const frame=document.createElement('iframe');
    document.body.append(frame);
    const w=frame.contentWindow,d=w.document;
    d.open();
    let next=0;
    const callbacks=new Map(),errors=[];
    w.onerror=msg=>errors.push(msg);
    w.IntersectionObserver=undefined;
    w.matchMedia=()=>({matches:reduce,addEventListener(){},removeEventListener(){}});
    w.requestAnimationFrame=cb=>{callbacks.set(++next,cb);return next};
    w.cancelAnimationFrame=id=>callbacks.delete(id);
    d.write('<!doctype html><body>'+htmls.join('\n'));
    d.close();
    check(errors.length===0,ids+' pasted script failed '+errors);
    const canvases=[...d.querySelectorAll('canvas')];
    check(canvases.length===ids.length&&!d.querySelector('[src],[href]'),ids+' external dependency');
    const before=canvases.map(c=>pixels(c,color));
    for(let i=0;i<7;i++){
      const pending=[...callbacks.values()];
      callbacks.clear();
      for(const cb of pending)cb(i*50);
    }
    for(const [i,c] of canvases.entries()){
      check(c.getAttribute('aria-label')===subjectOf(ids[i]).name,'subject label '+ids[i]);
      check(changed(before[i],pixels(c,color))!==reduce,'motion '+ids[i]);
    }
    frame.remove();
  }

  let copied='',picture,download;
  const clipboard={
    writeText:async value=>{copied=value},
    write:async ([item])=>{picture=await item.getType('image/png')}
  };
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:clipboard});
  downloadInk=(name,blob)=>download={name,blob};

  document.body.dataset.check='library guide';
  $('#libraryLink').click();
  check($('#library').open,'library panel');
  $('#copyCommand').click();
  await Promise.resolve();
  check(copied==='npm install github:dlwjiang/LivingInk','install command');
  for(const choice of ['dragon','flight']){
    const flight=choice==='flight', name=flight?'dragon.esm.js':'living-ink.esm.js';
    const picker=$('#exampleSubject');
    picker.value=choice;
    picker.dispatchEvent(new Event('change'));
    $('#installMethods [data-install=npm]').click();
    $('#copyExample').click();
    await Promise.resolve();
    check(copied.includes(flight?"from 'living-ink/dragon'":"from 'living-ink'"),choice+' npm import');
    $('#installMethods [data-install=file]').click();
    $('#copyExample').click();
    $('#downloadModule').click();
    await Promise.resolve();
    check(download.name===name&&copied.includes('./'+name),choice+' saved file import');
    const moduleUrl=URL.createObjectURL(download.blob);
    const example=copied.replace('./'+name,moduleUrl)+'\nexport {canvas, player};';
    const scriptUrl=URL.createObjectURL(new Blob([example],{type:'text/javascript'}));
    document.body.dataset.check='load '+choice;
    const run=await import(scriptUrl);
    document.body.dataset.check='draw '+choice;
    run.player.pause();
    run.player.seek(.81);
    const before=pixels(run.canvas,flight);
    run.player.seek(1.56);
    check(changed(before,pixels(run.canvas,flight)),choice+' example animation');
    if(flight){
      check(copied.includes("exit: 'archive'"),'default Archive toss');
      run.player.seek(run.player.duration);
      const c=run.canvas.getContext('2d');
      check(!c.getImageData(0,0,run.canvas.width,run.canvas.height).data.some(x=>x),'flight clears the sheet');
      check(dragonFile('study').includes('<title>Living Ink · Cloud dragon</title>'),'embedded flight');
      const {mountDragon}=await import(moduleUrl);
      for(const target of [{x:41,y:510},{x:39,y:42}]){
        const player=await mountDragon(run.canvas,{pearls:7,target,autoplay:false});
        player.seek(3.329);
        const marked=c.getImageData(target.x-4,target.y-4,8,8).data;
        check(marked.some((a,i)=>i%4===3&&a>200),'pearl reached the selected Archive target');
        player.seek(player.duration);
        check(!c.getImageData(0,0,run.canvas.width,run.canvas.height).data.some(x=>x),'toss cleared');
        player.dispose();
      }
    }
    run.player.dispose();
    run.canvas.remove();
    URL.revokeObjectURL(scriptUrl);
    URL.revokeObjectURL(moduleUrl);
  }
  $('#closeLibrary').click();

  document.body.dataset.check='gallery';
  check(inGallery()&&gallery.ink==='sumi'&&settings.monochrome===1,'initial sumi');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  check(gallery.playing===!reduced,'motion preference');
  if(reduced)$('#galleryMotion').click();
  measurePortraits();
  const cards=all('#plates article'),visible=[...gallery.actors.keys()];
  check(visible.length>=2&&visible.length<cards.length,'viewport');
  for(const card of visible)paintPlate(card,null);
  const images=visible.map(c=>c.querySelector('canvas'));
  const initial=images.map(c=>pixels(c));
  function frames(start){
    for(let i=0;i<visible.length*3;i++)galleryFrame(start+i*55,.05);
  }
  frames(0);
  for(const [i,c] of images.entries())check(changed(initial[i],pixels(c)),'gallery animation '+i);
  check(gallery.renderer.cache.size===visible.length,'offscreen rig allocation');
  const bindings=new Map(gallery.renderer.cache);
  $('#galleryMotion').click();
  const paused=pixels(images[0]);
  frames(5000);
  check(!gallery.playing&&!gallery.renderer.cache.size&&!changed(paused,pixels(images[0])),'pause');
  $('#galleryMotion').click();
  frames(7000);
  check(visible.every(card=>{
    const actor=gallery.actors.get(card);
    return bindings.has(actor)&&bindings.get(actor)===gallery.renderer.cache.get(actor);
  }),'resume must reuse visible meshes');
  check(changed(paused,pixels(images[0])),'resume must advance the pose');
  $('#galleryKinds [data-kind=flora]').click();
  frames(9000);
  check([...gallery.actors.values()].every(actor=>subjectOf(actor.id).kind==='flora'),'filter releases fauna');
  $('#clearSearch').click();

  document.body.dataset.check='pasted pages';
  let bytes=0;
  for(let i=0;i<cards.length;i+=2){
    const pair=cards.slice(i,i+2),ids=pair.map(c=>c.dataset.id),html=[];
    for(const card of pair){
      copied='';
      card.querySelector('.copyHtml').click();
      await Promise.resolve();
      check(copied.includes('<canvas')&&!copied.includes('data:image')&&!copied.includes('ASSETS='),'HTML '+card.dataset.id);
      check(copied.match(/\.registerSubject\(\{/g)?.length===1,'one subject per export');
      bytes+=copied.length;
      html.push(copied);
    }
    renderPastes(html,ids);
    if(i===0)renderPastes(html,ids,false,true);
  }

  const fox=$('#plates [data-id=fox]');
  $('#galleryInk [data-ink=color]').click();
  check(!gallery.renderer.cache.size&&!gallery.renderer.retained.size&&!gallery.portraits.size,'palette retained stale ink');
  const dragon=$('#plates [data-id=dragon]');
  paintPlate(dragon,null);
  pixels(dragon.querySelector('canvas'),true);
  dragon.querySelector('.copyHtml').click();
  renderPastes([copied],['dragon'],true);
  pixels(stillLife('dragon',{ink:'color',dark:false}),true);
  pixels(stillLife('dragon',{ink:'sumi',dark:false}));
  paintPlate(fox,null);
  pixels(fox.querySelector('canvas'),true);
  check(settings.monochrome===0,'studio watercolor');
  fox.querySelector('.copyHtml').click();
  renderPastes([copied],['fox'],true);
  $('#galleryInk [data-ink=sumi]').click();
  fox.querySelector('.formats').click();
  check($('#reuse').open&&selection.id==='fox'&&selection.format==='html','export dialog');
  document.body.dataset.check='save HTML';
  await saveSelected();
  check(download.name==='fox-sumi.html'&&(await download.blob.text()).includes($('#useCode').value),'saved HTML');
  $('#formats [data-format=png]').click();
  document.body.dataset.check='copy PNG';
  await copySelected();
  check(picture?.type==='image/png','copied PNG');
  document.body.dataset.check='read PNG';
  const bitmap=new Image(),src=URL.createObjectURL(picture);
  await new Promise((resolve,reject)=>{bitmap.onload=resolve;bitmap.onerror=reject;bitmap.src=src});
  check(bitmap.width===1024&&bitmap.height===1024,'PNG size');
  const image=Paper.canvas(bitmap.width);
  image.getContext('2d').drawImage(bitmap,0,0);
  pixels(image);URL.revokeObjectURL(src);
  document.body.dataset.check='save PNG';
  await saveSelected();
  check(download.blob.type==='image/png'&&download.name==='fox-sumi.png','saved PNG');
  $('#formats [data-format=js]').click();
  await copySelected();await saveSelected();
  check(download.name==='living-ink.esm.js'&&copied.includes('LivingInk.mount('),'module snippet');
  const url=URL.createObjectURL(download.blob);
  document.body.dataset.check='import library';
  const lib=await import(url);
  check(lib.LivingInk.listSubjects().length===cards.length,'saved library');
  const canvas=Paper.canvas(256);
  const player=lib.LivingInk.mount(canvas,'fox',{autoplay:false});
  const p0=pixels(canvas);
  player.seek(2);
  check(changed(p0,pixels(canvas)),'seek');
  player.play();player.pause();player.dispose();player.dispose();
  URL.revokeObjectURL(url);
  document.body.dataset.check='clipboard fallback';
  const closed=new Promise(resolve=>$('#reuse').addEventListener('close',resolve,{once:true}));
  $('#closeReuse').click();
  await closed;
  clipboard.writeText=async()=>{throw Error('Denied')};
  await copyHTML('heron');
  const code=$('#useCode');
  check($('#reuse').open&&$('#sourceBox').open&&code.selectionStart===0&&code.selectionEnd===code.value.length,'manual clipboard fallback');
  return 'Passed '+cards.length+' pasted animations, visible-card playback, pause, reduced motion, color, PNG, both library examples and clipboard fallback. Mean HTML size '+Math.round(bytes/cards.length/1024)+' KiB.';
}
runGalleryCheck(exportsAndMotion,['--virtual-time-budget=15000']);
