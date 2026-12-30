import { dragonParts } from "./art.js";
import { Flight, sheet, TAU } from "./flight.js";
import { clamp, wrap } from "../core/math.js";
import { CONTACT, DURATION, EXITS, HERO, TOSS_AT } from "./encounter.js";
import { stone } from "./stone.js";
import { FINISHES, tableau } from "./tableau.js";
import { makePaint } from "./wash.js";
import { drawDragon, motes } from "./dragon.js";

const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const scene = $("scene"), canvas = $("flight"), context = canvas.getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const parts = {}, paints = new Map();
let flight, view, paint, width, height, ratio;
let playing = !reduced.matches, night = false, today = false;
let last = 0, frame = 0, drag = null, ripple = null;
const settings = $("settings");
const scales = all('#settings input[type="range"]');
const initial=location.hash.slice(1);
let mode=initial==="head" ? "head" : "curl", ink="ink";
let study=mode==="head" ? "flight" : ["flight","compare"].includes(initial) ? initial : "catch";
let finish=FINISHES.includes(initial) ? initial : "reveal";
let exit=EXITS.includes(initial) ? initial : "archive";
if (initial==="batch") $("pearls").value="7";
let compareBy="finish", source=null, painting;
const repeats={landscape:true,today:false};
let cursor=playing ? 0 : HERO;
const free=()=>study==="flight";
const comparing=()=>study==="compare";
const taskPreview=()=>!free() && !comparing() && today;
const backdrop=()=>taskPreview() ? "today" : "landscape";
const compareExits=()=>comparing() && compareBy==="exit";
const pressed=(group,attr,value)=>{
  for (const b of all(group)) b.setAttribute("aria-pressed",b.dataset[attr]===value);
};

function circle(c, x, y, r, color, line = 0) {
  c.beginPath();
  c.arc(x,y,r,0,TAU);
  if (line) {
    c.strokeStyle = color;
    c.lineWidth = line;
    c.stroke();
  } else {
    c.fillStyle = color;
    c.fill();
  }
}

function pearl(c) {
  const {x,y} = flight.pearl, t = flight.time;
  const r = Math.max(9/view.unit,.585) * (1+.045*Math.sin(3*t));
  c.save();
  c.translate(x,y);
  c.scale(r,r);
  const halo = c.createRadialGradient(0,0,.36,0,0,4.7);
  halo.addColorStop(0,night ? "#f7ab4690" : "#d9773c48");
  halo.addColorStop(.55,"#f0a1371c");
  halo.addColorStop(1,"#e59c3000");
  circle(c,0,0,4.7,halo);
  circle(c,0,0,1.56+.10*Math.sin(2*t),paint.rim+"9b",.045);
  stone(c,0,0,1,t,night);
  c.rotate(t*1.25);
  circle(c,1.56+.10*Math.sin(2*t),0,.119,paint.gold);
  c.restore();
}

function draw() {
  if (!flight) return;
  const c = context;
  c.setTransform(ratio,0,0,ratio,0,0);
  c.clearRect(0,0,width,height);
  if (!free()) {
    painting?.paint(c,cursor,material,$("trail").checked,night);
    const scrub=$("scrub");
    scrub.value=cursor;
    scrub.style.setProperty("--pos",cursor*100/DURATION+"%");
    $("time").value=cursor.toFixed(2)+" s";
    $("again").hidden=cursor<DURATION || !$("restore").hidden || taskPreview();
    $("drop-hint").hidden=!taskPreview() || cursor<DURATION || !document.querySelector('.task[aria-pressed="false"]');
    return;
  }
  c.translate(view.x,view.y);
  c.scale(view.unit,view.unit);
  if (mode==="head") {
    // Follow the broad turn but leave the smaller nods and banks visible.
    const lag=wrap(flight.past(.22).angle-flight.yaw);
    c.rotate(view.tilt-flight.yaw-.52*lag);
    c.translate(-flight.head.x,-flight.head.y);
    if (drag) steer(drag.x,drag.y);
  }
  if ($("trail").checked) {
    c.save();
    c.setLineDash([.2,.31]);
    c.strokeStyle = night ? "#dce3df69" : "#435a5760";
    c.lineWidth = 1.15/view.unit;
    c.beginPath();
    for (const b of flight.track.points) c.lineTo(b.x,b.y);
    c.stroke();
    c.restore();
  }
  const bones = flight.pose();
  motes(c,paint,flight,bones);
  drawDragon(c,paint,flight,bones);
  if (ripple) {
    const f = (flight.time-ripple.start)/1.5;
    if (f >= 1) ripple = null;
    else {
      c.globalAlpha = (1-f)**2;
      for (const r of [3.8,5.6]) circle(c,ripple.x,ripple.y,.3+r*Math.sqrt(f),paint.gold,.06);
      c.globalAlpha = 1;
    }
  }
  pearl(c);
}

function loop(ms) {
  frame = 0;
  const dt = last ? Math.min((ms-last)/1000,.06) : 0;
  last = ms;
  const step=dt*$("speed").valueAsNumber;
  if (free()) flight.advance(step);
  else {
    cursor+=step;
    if (cursor>=DURATION) {
      if (repeats[backdrop()]) cursor%=DURATION;
      else { cursor=DURATION; pause(true); }
    }
  }
  draw();
  schedule();
}

function schedule() {
  if (frame) cancelAnimationFrame(frame);
  frame = playing && !document.hidden && flight ? requestAnimationFrame(loop) : 0;
}

function pause(paused) {
  if (!paused && !free() && cursor>=DURATION) cursor=0;
  playing = !paused;
  last = 0;
  scene.classList.toggle("paused", paused);
  $("pause").title = (paused ? "Play" : "Pause") + " (Space)";
  $("pause").setAttribute("aria-label", paused ? "Play" : "Pause");
  schedule();
}

function rebuild() {
  if (!free() && width && height) painting=tableau({
    compare:comparing() && compareBy, finish,exit,width,height,
    triptych:$("triptych"),from:source,length:$("length").valueAsNumber,
    wave:$("wave").valueAsNumber,flow:$("flow").valueAsNumber,
    count:$("pearls").valueAsNumber,
  });
}

function readings(event) {
  for (const input of scales) {
    const value = input.valueAsNumber;
    const fraction = (value-input.min)/(input.max-input.min);
    input.style.setProperty("--pos",fraction*100+"%");
    const label = input.id==="speed" ? value+"×" : input.id==="pearls" ? String(value) : Math.round(value*100)+"%";
    input.nextElementSibling.value = label;
    input.setAttribute("aria-valuetext",label);
    if (input.id==="speed") $("rate").textContent = label;
    else if (flight && input.id!=="pearls") flight[input.id] = value;
  }
  if (event?.target!==$("speed")) rebuild();
  draw();
}

function restart() {
  flight = new Flight(view, mode==="head" ? "curl" : mode, today);
  ripple = null;
  last = 0;
  readings();
}

function measure() {
  const compact = height <= 565;
  const top=compact ? 53 : width<=770 ? 106 : 78, bottom=compact ? 69 : 108;
  if (mode!=="head") return sheet(width,height,top,bottom,today);
  const room=height-top-bottom, tall=room>width;
  const unit=tall ? Math.min(width/14,room/17.3) : Math.min(width/17.3,room/14);
  return {x:width*(tall ? .525 : .555),y:top+room*(tall ? .46 : .5),
    rx:43,ry:20,tilt:tall ? -1.29 : -.16,unit:Math.max(6,unit)};
}

function resize() {
  const w = scene.clientWidth, h = scene.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(devicePixelRatio || 1, 2.5, Math.sqrt(5e6/(w*h)));
  if (w===width && h===height && ratio===dpr) return;
  width = w;
  height = h;
  ratio = dpr;
  canvas.width = Math.ceil(width*ratio);
  canvas.height = Math.ceil(height*ratio);
  view = measure();
  if (free() || !flight) restart();
  else { rebuild(); draw(); }
}

function material(color) {
  const key=color+night;
  if (!paints.has(key)) paints.set(key,makePaint(parts,color,night));
  return paints.get(key);
}

function pigment(color=ink) {
  ink=color;
  if (free()) paint=material(ink);
  pressed("#swatches button","ink",ink);
  draw();
}

function seek(t) {
  pause(true);
  cursor=clamp(t,0,DURATION);
  draw();
}

function replay(from=source) {
  if (source!==from) { source=from; rebuild(); }
  cursor=0;
  pause(false);
  draw();
}

function pick({pigment,kind}={}) {
  $("loop").setAttribute("aria-pressed",repeats[backdrop()]);
  if (pigment) finish=pigment;
  if (kind) exit=kind;
  $("toss").hidden=$("toss-mark").hidden=exit!=="archive" && !compareExits();
  pressed("#finishes button","ink",finish);
  pressed("[data-exit]","exit",exit);
  rebuild();
  if (playing || (cursor>=DURATION && !reduced.matches)) replay();
  else seek(cursor>=DURATION ? HERO : cursor);
}

function choose(next) {
  panel(false);
  const before=study;
  study=next;
  scene.dataset.study=study;
  source=null;
  drag=null;
  const isFree=free();
  if (isFree && today && mode==="head") mode="curl";
  pressed("[data-path]","path",mode);
  pressed("#studies button","study",study);
  pressed("[data-compare]","compare",compareBy);
  $("paths").hidden=!isFree;
  $("hint").hidden=!isFree || mode==="head";
  $("exits").hidden=isFree || compareExits();
  $("finish-strip").hidden=isFree;
  $("compare-by").hidden=!comparing();
  $("timeline").hidden=isFree;
  $("drop-hint").hidden=true;
  $("swatches").hidden=!isFree;
  $("pearls").parentElement.hidden=isFree;
  $("again").hidden=true;
  $("today").hidden=!today || comparing();
  scene.classList.toggle("planner",today && !comparing());
  $("triptych").style.visibility=comparing() ? "visible" : "hidden";
  $("triptych").setAttribute("aria-hidden",String(!comparing()));
  $("triptych").inert=!comparing();
  const finishes=$("finishes");
  finishes.hidden=isFree || (comparing() && !compareExits());
  if (compareExits()) $("dock").insertBefore(finishes,$("tune"));
  else $("finish-strip").prepend(finishes);
  canvas.setAttribute("aria-label",isFree ? "An ink dragon follows a pearl. Drag to steer or use the arrow keys." :
    "A dragon catches a falling pearl. Tap to replay. Press C for the catch, X for the Archive toss or use the arrow keys to scrub.");
  if (isFree) {
    paint=material(ink);
    view=measure();
    if (before!=="flight") {
      restart();
      if (cursor>=DURATION && !reduced.matches) pause(false);
    } else draw();
  } else {
    if (before==="flight" && !playing) cursor=HERO;
    pick();
  }
}

function setNight() {
  night = !night;
  document.documentElement.dataset.theme = night ? "dusk" : "dawn";
  document.querySelector('meta[name="theme-color"]').content = night ? "#161e2a" : "#f7f4ec";
  const label = "Switch to " + (night ? "dawn" : "dusk");
  $("night").title = label + " (D)";
  $("night").setAttribute("aria-label",label);
  if (free()) pigment();
  else draw();
}

function course(path) {
  if (path==="head" && today) return setPage(false,path);
  const changeCamera=mode==="head" || path==="head";
  mode = path;
  pressed("[data-path]","path",mode);
  $("hint").hidden=mode==="head";
  view=measure();
  if (playing && !changeCamera) {
    flight.view=view;
    flight.redirect(mode,today);
    draw();
  }
  else restart();
}

function setPage(enabled,path=enabled ? "curl" : mode) {
  if (today===enabled) return;
  today = enabled;
  $("page").setAttribute("aria-pressed",today);
  $("landscape").setAttribute("aria-pressed",!today);
  $("today").hidden = !today;
  scene.classList.toggle("planner",today);
  if (free()) {
    course(path);
  } else {
    source=null;
    pick();
  }
}

function panel(open) {
  settings.hidden = !open;
  $("tune").setAttribute("aria-expanded",open);
}

function focusMode(enabled) {
  panel(false);
  for (const row of all(".chrome")) row.hidden = enabled;
  $("restore").hidden = !enabled;
  $("triptych").classList.toggle("silent",enabled);
  draw();
  if (!enabled) $("focus").focus({preventScroll:true});
}

function steer(x,y) {
  // Use the same camera transform for the pointer as for the drawing.
  const p=context.getTransform().inverse().transformPoint({x:x*ratio,y:y*ratio});
  flight.lead(p.x,p.y);
}

function summon(x,y,hold = false) {
  steer(x,y);
  if (!hold) flight.letGo();
  ripple = {...flight.pearl,start:flight.time};
  $("hint").classList.add("quiet");
  if (!playing) pause(false);
  draw();
}

function controlKeys(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target instanceof HTMLInputElement && e.key!=="Escape") return;
  if (e.code==="Space" && e.target instanceof HTMLButtonElement) return;
  const key = e.key.toLowerCase();
  if (key==="escape") {
    if (!settings.hidden) { panel(false); $("tune").focus(); }
    else if (!$("restore").hidden) focusMode(false);
    else if (flight.guide) flight.redirect();
  }
  if (key===" ") { e.preventDefault(); pause(playing); }
  if (key==="f") focusMode($("restore").hidden);
  if (key==="t" && $("restore").hidden) panel(settings.hidden);
  if (key==="d") setNight();
  if (key==="r") free() ? restart() : replay();
  if (!free()) {
    if (key==="c") seek(CONTACT);
    if (key==="x" && !$("toss").hidden) seek(TOSS_AT);
    if (key==="l") $("loop").click();
    if (key==="arrowleft" || key==="arrowright") {
      e.preventDefault();
      seek(cursor+(key==="arrowright" ? 1 : -1)*(e.shiftKey ? .1 : 1/60));
    }
    if (["1","2","3"].includes(key)) {
      const i=Number(key)-1;
      pick(compareExits() ? {pigment:FINISHES[i]} : {kind:EXITS[i]});
    }
    return;
  }
  if (["1","2","3","4"].includes(key)) course(["curl","coil","eight","head"][Number(key)-1]);
  const dx = Number(key==="arrowright") - Number(key==="arrowleft");
  const dy = Number(key==="arrowdown") - Number(key==="arrowup");
  if (dx || dy) {
    e.preventDefault();
    const p=context.getTransform().transformPoint(flight.pearl);
    summon(p.x/ratio+2*dx*view.unit,p.y/ratio+2*dy*view.unit);
  }
}

function bind() {
  $("pause").onclick = () => pause(playing);
  $("tune").onclick = () => panel(settings.hidden);
  $("restart").onclick = () => free() ? restart() : replay(null);
  $("replay").onclick = () => replay();
  $("again").onclick = () => replay(null);
  $("scrub").max=DURATION;
  $("track").style.setProperty("--mark",CONTACT*100/DURATION+"%");
  $("toss-mark").style.setProperty("--mark",TOSS_AT*100/DURATION+"%");
  $("scrub").oninput=()=>seek($("scrub").valueAsNumber);
  $("contact").onclick=()=>seek(CONTACT);
  $("toss").onclick=()=>seek(TOSS_AT);
  $("loop").onclick=()=>{
    const key=backdrop();
    repeats[key]=!repeats[key];
    $("loop").setAttribute("aria-pressed",repeats[key]);
    if (repeats[key] && cursor>=DURATION) replay();
  };
  for (const b of all("#studies button")) b.onclick=()=>choose(b.dataset.study);
  for (const b of all("[data-compare]")) b.onclick=()=>{
    compareBy=b.dataset.compare;
    choose("compare");
  };
  for (const [i,b] of all("#triptych button").entries()) b.onclick=()=>{
    const variant=painting.variants[i];
    exit=variant.kind;
    finish=variant.pigment;
    choose("catch");
    document.querySelector('[data-study="catch"][aria-pressed]').focus({preventScroll:true});
  };
  for (const b of all("[data-exit]")) b.onclick=()=>pick({kind:b.dataset.exit});
  for (const b of all("#finishes button")) b.onclick=()=>pick({pigment:b.dataset.ink});
  $("reset").onclick = () => {
    for (const s of scales) s.value = s.defaultValue;
    $("trail").checked = false;
    if (free()) pigment("ink");
    readings();
  };
  $("focus").onclick = () => focusMode(true);
  $("restore").onclick = () => focusMode(false);
  $("landscape").onclick = () => setPage(false);
  $("page").onclick = () => setPage(true);
  $("night").onclick = setNight;
  $("trail").oninput = draw;
  for (const b of all("[data-path]")) b.onclick = () => course(b.dataset.path);
  for (const b of all("#swatches button")) b.onclick = () => pigment(b.dataset.ink);
  for (const s of scales) s.oninput = readings;
  for (const task of all(".task")) {
    task.onclick = () => {
      const done = task.getAttribute("aria-pressed")==="false";
      task.setAttribute("aria-pressed",done);
      if (done) {
        const box = task.getBoundingClientRect();
        if (free()) summon(box.left-24,box.top+box.height/2);
        else {
          const mark=task.querySelector("i").getBoundingClientRect();
          replay({x:(mark.left+mark.width/2)/width,y:(mark.top+mark.height/2)/height});
        }
      } else if (taskPreview()) draw();
    };
  }
  document.addEventListener("pointerdown",e => {
    if (!settings.hidden && !e.target.closest("#settings,#tune")) panel(false);
  });
  scene.addEventListener("pointerdown",e=>{
    if (free() || !e.isPrimary || e.button!==0 || e.target.closest("button,input,label,.chrome")) return;
    if (comparing()) replay();
    else replay({x:e.clientX/width,y:e.clientY/height});
  });
  canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button!==0) return;
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY};
    canvas.setPointerCapture(e.pointerId);
    summon(e.clientX,e.clientY,true);
  };
  canvas.onpointermove = e => {
    if (drag?.id!==e.pointerId) return;
    drag.x=e.clientX;
    drag.y=e.clientY;
    steer(drag.x,drag.y);
  };
  canvas.onlostpointercapture = canvas.onpointercancel = canvas.onpointerup = e => {
    if (drag?.id!==e.pointerId) return;
    flight.letGo();
    drag = null;
  };
  document.addEventListener("keydown",controlKeys);
  document.addEventListener("visibilitychange",() => { last = 0; schedule(); });
  reduced.addEventListener("change",() => { if (reduced.matches) pause(true); });
  window.addEventListener("resize",resize);
  new ResizeObserver(resize).observe(scene);
}

async function start() {
  await Promise.all(Object.entries(dragonParts).map(async ([name,src]) => {
    const img = new Image();
    await new Promise((resolve,reject)=>{
      img.onload=resolve;
      img.onerror=reject;
      img.src=src;
    });
    parts[name] = img;
  }));
  $("date").textContent = new Date().toLocaleDateString("en", {weekday:"short",month:"short",day:"numeric"});
  $("triptych").hidden=false;
  if (free()) pigment();
  resize();
  bind();
  choose(study);
  pause(!playing);
  document.fonts.ready.then(()=>{ rebuild(); draw(); });
}

start().catch(error => {
  $("error").hidden = false;
  console.error(error);
});
