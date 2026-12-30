// The pasted HTML is a classic script scoped to the canvas directly before
// it. Traverse the build's static dependency graph, including each chunk once.
// All code is local. The gallery never evaluates strings or downloads assets.
function animatedHTML(id,options){
  const subject=subjectOf(id),included=new Set(),blocks=[];
  function include(key){
    if(included.has(key))return;
    included.add(key);
    const {uses,code}=PLAYER_CHUNKS[key];
    uses.forEach(include);
    blocks.push(`(function(exports){\n${code}\n})(modules[${JSON.stringify(key)}]={});`);
  }
  const rig=subject.archetype.replace(/([a-z])([A-Z])/g,'$1-$2').toLowerCase();
  include('./'+rig+'.js');
  include('./'+id+'.js');
  include('./player.js');
  const canvas=Paper.canvas(512);
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',subject.name);
  canvas.style.cssText='width: 280px; max-width: 100%; height: auto;';
  const script=`(function(){
"use strict";
const canvas=document.currentScript.previousElementSibling;
const options=${JSON.stringify(options)};
const modules=Object.create(null);
const require=name=>modules[name];
${blocks.join('\n')}
require('./player.js').mount(canvas, ${JSON.stringify(id)}, options);
})();`;
  return canvas.outerHTML+'\n<script>\n'+script.replace(/<\/script/gi,'<\\/script')+'\n</'+'script>';
}
function moduleExample(id,options,source='./living-ink.esm.js'){
  return `import { LivingInk } from '${source}';

const canvas = document.createElement('canvas');
canvas.width = canvas.height = 512;
canvas.style.cssText = 'width: 280px; max-width: 100%; height: auto;';
canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', ${JSON.stringify(subjectOf(id).name)});
document.body.append(canvas);
const player = LivingInk.mount(canvas, '${id}', {
  ink: '${options.ink}', dark: ${options.dark}
});

// player.pause(); player.play(); player.seek(1.5);
// Call player.dispose() when removing the canvas.`;
}
function moduleFile(){
  // Reuse the offline studio bundle so Save library also works from file URLs.
  return 'export const { '+Object.keys(InkLibrary).join(', ')+' } = ('+createLibrary.toString()+')();\n';
}
function stillLife(id,options){
  const canvas=Paper.canvas(1024),ctx=canvas.getContext('2d');
  for(const {source} of LivingInk.paint(id,{...options,scale:canvas.width/506}))ctx.drawImage(source,0,0);
  return canvas;
}
function pngBlob(canvas){
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('PNG unavailable')),'image/png'));
}
function downloadInk(name,blob){
  const link=document.createElement('a'),url=URL.createObjectURL(blob);
  link.setAttribute('href',url);
  link.download=name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}

const exportOptions=()=>({ink:gallery.ink,dark:settings.dark});
let selection=null,noticeTimer;
function manualCopy(){
  $('#sourceBox').open=true;
  const code=$('#useCode');
  code.focus();
  code.select();
  $('#useStatus').textContent='Clipboard access is unavailable. Copy the selected code or save the file.';
}
async function copyHTML(id){
  const options=exportOptions();
  try{
    await navigator.clipboard.writeText(animatedHTML(id,options));
    const note=$('#copyNotice');
    note.textContent=subjectOf(id).name+' copied. Paste into an HTML file.';
    clearTimeout(noticeTimer);
    noticeTimer=setTimeout(()=>note.textContent='',3400);
  }catch{
    showReuse(id,options);
    manualCopy();
  }
}
function showReuse(id,options=exportOptions()){
  const name=subjectOf(id).name;
  selection={id,options,name};
  $('#useTitle').textContent=name;
  $('#useLabel').textContent=(options.ink==='sumi'?'Sumi ink':'Watercolor')+' · '+(options.dark?'Dark paper':'Light paper');
  $('#reuse').showModal();
  selectFormat('html');
}
function selectFormat(format){
  const {id,options}=selection;
  selection.format=format;
  const png=format==='png',js=format==='js';
  for(const b of all('#formats button'))b.setAttribute('aria-pressed',b.dataset.format===format);
  $('#useStatus').textContent='';
  $('#useHint').textContent=png?'A transparent 1024 × 1024 still for design tools, documents and slides.':
    js?'Save the library beside your JavaScript file, then paste this example into your module.':
    'Paste into a page that allows scripts. The drawing and its animated rig work offline with no other files.';
  $('#sourceBox').hidden=png;
  $('#sourceBox').open=js;
  $('#useCode').value=png?'':js?moduleExample(id,options):animatedHTML(id,options);
  $('#saveFile span').textContent=js?'Save library':png?'Save PNG':'Save HTML';
  $('#copyFile span').textContent=js?'Copy JS':png?'Copy PNG':'Copy HTML';
  const canvas=$('#usePreview canvas');
  if(png){
    selection.player?.dispose();
    selection.player=null;
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.imageSmoothingQuality='high';
    selection.still??=stillLife(id,options);
    ctx.drawImage(selection.still,0,0,canvas.width,canvas.height);
  }else{
    selection.player??=LivingInk.mount(canvas,id,{...options,forceCPU:true,autoplay:inGallery()?gallery.playing:state.playing});
  }
}
async function copySelected(){
  const current=selection,{format,still}=current;
  const png=format==='png';
  try{
    if(png)await navigator.clipboard.write([new ClipboardItem({'image/png':pngBlob(still)})]);
    else await navigator.clipboard.writeText($('#useCode').value);
    if(selection===current&&selection.format===format)$('#useStatus').textContent=png?'Transparent PNG copied.':
      format==='html'?'HTML copied. Paste it into your page.':'JavaScript copied. Use it with the saved library.';
  }catch{
    if(selection!==current||selection.format!==format)return;
    if(png)$('#useStatus').textContent='Image copying is unavailable here. Save the PNG instead.';
    else manualCopy();
  }
}
async function saveSelected(){
  const {id,options,format,still}=selection;
  const base=id+'-'+options.ink+(options.dark?'-night':'');
  if(format==='png')downloadInk(base+'.png',await pngBlob(still));
  else if(format==='js')downloadInk('living-ink.esm.js',new Blob([moduleFile()],{type:'text/javascript'}));
  else{
    const doc='<!doctype html>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n'+
      '<title>Living Ink · '+subjectOf(id).name+'</title>\n<style>body{margin:0;display:grid;min-height:100vh;place-items:center;background:'+
      (options.dark?'#141824':'#f5f1e8')+'}</style>\n'+$('#useCode').value;
    downloadInk(base+'.html',new Blob([doc],{type:'text/html'}));
  }
}
function initReuse(){
  for(const b of all('#formats button'))b.onclick=()=>selectFormat(b.dataset.format);
  $('#useStudy').onclick=()=>showReuse(state.id);
  $('#closeReuse').onclick=()=>$('#reuse').close();
  $('#reuse').onclose=()=>{
    selection?.player?.dispose();
    selection=null;
    $('#useCode').value='';
  };
  $('#copyFile').onclick=copySelected;
  $('#saveFile').onclick=()=>saveSelected().catch(()=>$('#useStatus').textContent='Could not save this file. Try copying it instead.');
}

// The offline gallery carries the entire flight. The hosted studio only
// loads its artwork when somebody opens or saves the flight.
function dragonFile(kind){
  const bytes=Uint8Array.from(atob(DRAGON_FILES[kind]),ch=>ch.charCodeAt(0));
  return new TextDecoder().decode(bytes).replace('__DRAGON_ART__',()=>DRAGON_FILES.art);
}
function openDragonFlight(){
  if(!DRAGON_FILES){
    window.open('./dragon.html#batch','_blank','noopener,noreferrer');
    return;
  }
  const url=URL.createObjectURL(new Blob([dragonFile('study')],{type:'text/html;charset=utf-8'}));
  window.open(url+'#batch','_blank','noopener,noreferrer');
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}

function flightExample(npm){
  const source=npm?'living-ink/dragon':'./dragon.esm.js';
  return `import { mountDragon } from '${source}';

const canvas = document.createElement('canvas');
canvas.width = 960;
canvas.height = 560;
canvas.style.cssText = 'width: 100%; height: auto;';
canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', 'Dragon catching pearls');
document.body.append(canvas);
const player = await mountDragon(canvas, {
  pearls: 7, finish: 'reveal', exit: 'archive'
});

// player.play();  // replay the flight
// player.dispose();`;
}

function initLibraryGuide(){
  const dialog=$('#library'),subject=$('#exampleSubject'),code=$('#libraryCode');
  const status=$('#libraryStatus'),install=$('#installCommand');
  const methods=all('#installMethods button');
  let method='npm';
  for(const entry of catalog){
    subject.add(new Option(entry.name,entry.id));
    if(entry.id==='dragon')subject.add(new Option('Cloud Dragon · Pearl flight','flight'));
  }
  $('#readDocs').setAttribute('href',$('#sourceLink').href+'#install');
  function update(){
    const npm=method==='npm',flight=subject.value==='flight';
    $('#installPackage').hidden=!npm;
    $('#installFile').hidden=npm;
    $('#downloadModule span').textContent=flight?'Save dragon.esm.js':'Save living-ink.esm.js';
    for(const b of methods)b.setAttribute('aria-pressed',b.dataset.install===method);
    code.value=flight?flightExample(npm):moduleExample(subject.value,exportOptions(),npm?'living-ink':'./living-ink.esm.js');
    code.scrollTop=0;
    status.textContent='';
  }
  async function copy(el,message){
    try{
      await navigator.clipboard.writeText(el.value??el.textContent);
      status.textContent=message;
    }catch{
      if(el===code){code.focus();code.select()}
      else{
        const range=document.createRange(),selection=window.getSelection();
        range.selectNodeContents(el);
        selection.removeAllRanges();selection.addRange(range);
      }
      status.textContent='Copy the selected text with your keyboard.';
    }
  }
  for(const b of methods)b.onclick=()=>{method=b.dataset.install;update()};
  $('#libraryLink').onclick=()=>{
    const filtered=$('#plates article:not([hidden])');
    const example=new URLSearchParams(location.search).get('library');
    subject.value=example==='flight'||subjectOf(example)?example:filtered?.dataset.id||state.id;
    update();
    dialog.showModal();
  };
  subject.onchange=update;
  $('#copyCommand').onclick=()=>copy(install,'Install command copied.');
  $('#copyExample').onclick=()=>copy(code,'JavaScript copied.');
  $('#downloadModule').onclick=()=>{
    const flight=subject.value==='flight';
    if(flight&&!DRAGON_FILES){
      const a=document.createElement('a');
      a.setAttribute('href','/dragon.esm.js');
      a.download='dragon.esm.js';
      a.click();
    }else{
      downloadInk(flight?'dragon.esm.js':'living-ink.esm.js',
        new Blob([flight?dragonFile('player'):moduleFile()],{type:'text/javascript'}));
    }
  };
  $('#closeLibrary').onclick=()=>dialog.close();
}
