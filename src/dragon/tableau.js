import { encounter, EXITS, LAND_AT } from "./encounter.js";
import { smooth } from "../core/math.js";
import { drawEncounter } from "./stone.js";
import { burst } from "./intake.js";

export const FINISHES = ["ink","gold","reveal"];
const TITLES = {
  ink:"Pure ink", gold:"Gold leaf", reveal:"Ink to gold",
  sky:"Skyward", archive:"Archive", dive:"Deep dive",
};

// A small stand-in for the real Archive control, only in the study.
// Lift the lid on approach and let it settle as the pearl lands.
function boxIcon(c,visit,t,night) {
  const {x,y}=visit.sink;
  const size=Math.min(1.42,x/15);
  const dt=t-LAND_AT;
  const open=smooth(-.24,-.075,dt)*(1-smooth(0,.095,dt));
  const press=smooth(-.025,.024,dt)*(1-smooth(.024,.12,dt));
  c.save();
  c.translate(x,y+size*(1+1.3*press));
  c.scale(size,size);
  c.globalAlpha=.74;
  c.strokeStyle=night ? "#eee4d2" : "#313c36";
  c.lineWidth=1.35;
  c.lineCap="round";
  c.lineJoin="round";
  c.beginPath();
  c.moveTo(-5.75,-2.5);
  c.lineTo(-5.75,4.5);
  c.quadraticCurveTo(-5.75,6,-4.25,6);
  c.lineTo(4.25,6);
  c.quadraticCurveTo(5.75,6,5.75,4.5);
  c.lineTo(5.75,-2.5);
  c.moveTo(-2,-2.5);
  c.quadraticCurveTo(0,1.5,2,-2.5);
  c.stroke();
  c.translate(-2.7*open,-5*open);
  c.rotate(-.28*open);
  c.beginPath();
  c.roundRect(-6.75,-6,13.5,3.5,1);
  c.stroke();
  c.restore();
}

// Comparison panels share one canvas, a single playback clock and the
// same catch instant. Only the property being compared varies by panel.
export function variations({compare,exit,finish}) {
  const keys=compare==="exit" ? EXITS : compare==="finish" ? FINISHES : [exit];
  return keys.map(key=>({
    kind:compare==="exit" ? key : exit,
    pigment:compare==="finish" ? key : finish,
    title:TITLES[key],
  }));
}

export function tableau({compare,exit,finish,width,height,triptych,from,length,wave,flow,count=1}) {
  const variants=variations({compare,exit,finish});
  const labels=[...triptych.children];
  if (compare) variants.forEach(({title},i)=>{
    labels[i].textContent=title;
    labels[i].title="Open "+title;
  });
  const box=triptych.getBoundingClientRect();
  const stacked=compare && labels[0].offsetTop!==labels[1].offsetTop;
  const w=compare ? box.width/(stacked ? 1:3) : width;
  const h=compare && stacked ? box.height/3 : box.height;
  const cap=compare && !stacked ? labels[0].offsetHeight+4 : 0;
  const plans=new Map();
  const views=variants.map(({kind,pigment},i)=>{
    const x=compare ? box.left+(stacked ? 0:i*w) : 0;
    const y=box.top+(stacked ? i*h:0);
    if (!plans.has(kind)) {
      const origin=!compare && from ? {x:from.x*width,y:from.y*height-y} : null;
      const room=Math.max(80,h-cap);
      const inset=Math.min(32,w*.09,room*.14);
      const target={x:inset,y:width<=880 ? inset : room-inset};
      const visit=encounter({kind,width:w,height:room,length,wave,flow,from:origin,target});
      plans.set(kind,{visit,intake:count>1 ? burst(visit,count,origin) : null});
    }
    return {x,y,pigment,...plans.get(kind)};
  });
  return {
    variants,
    paint(c,t,material,trail,night) {
      for (const [i,{x,y,visit,pigment,intake}] of views.entries()) {
        c.save();
        c.translate(x,y);
        if (compare) {
          if (i>0) {
            c.fillStyle=night ? "#fffdf32b" : "#28211829";
            if (stacked) c.fillRect(0,0,w,1);
            else c.fillRect(0,0,1,h);
          }
          c.beginPath();
          c.rect(0,cap,w,h-cap);
          c.clip();
          c.translate(0,cap);
        }
        const reveal=pigment==="reveal";
        if (visit.kind==="archive") boxIcon(c,visit,t,night);
        drawEncounter(c,visit,t,material(reveal ? "ink" : pigment),reveal ? material("gold") : null,trail,intake);
        if (compare) {
          // Soften the entry and exit edges inside each painting.
          const bleed=Math.min((h-cap)*.072,33);
          c.globalCompositeOperation="destination-out";
          for (const y of [0,h-cap]) {
            const inset=y ? -bleed : bleed;
            const fade=c.createLinearGradient(0,y,0,y+inset);
            fade.addColorStop(0,"#000");
            fade.addColorStop(1,"#0000");
            c.fillStyle=fade;
            c.fillRect(0,y,w,inset);
          }
        }
        c.restore();
      }
    },
  };
}
