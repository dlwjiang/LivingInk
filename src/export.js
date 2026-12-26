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
function moduleExample(id,options){
  return `import { LivingInk } from './living-ink.esm.js';

const canvas = document.createElement('canvas');
canvas.width = canvas.height = 512;
canvas.style.cssText = 'width: 280px; max-width: 100%; height: auto;';
canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', ${JSON.stringify(subjectOf(id).name)});
document.body.append(canvas);
const player = LivingInk.mount(canvas, '${id}', ${JSON.stringify(options)});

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
