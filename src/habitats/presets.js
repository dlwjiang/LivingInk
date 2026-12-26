import { clamp, mix, smooth } from '../core/math.js';
import { Field } from '../core/field.js';
import { LivingInk } from '../core/registry.js';
import { Habitat } from './habitat.js';

function wrap(a){
  return Math.atan2(Math.sin(a),Math.cos(a));
}
function setView(actor,x,y,scale,angle,flip=false,dpr=1){
  const v=actor.view;
  v.x=x;v.y=y;v.c=scale*Math.cos(angle);v.s=scale*Math.sin(angle);v.flip=flip;v.dpr=dpr;
}
function orient(actor,x,y,scale,vx,vy,restHeading,allowFlip,dpr){
  const travel=Math.atan2(vy,vx);
  let flip=false,angle;
  if(allowFlip){
    const facesRight=Math.cos(restHeading)>=0;
    flip=(vx>=0)!==facesRight;
    const base=flip?Math.PI-restHeading:restHeading;
    angle=wrap(travel-base);
  }else{
    angle=wrap(travel-restHeading);
  }
  setView(actor,x,y,scale,angle,flip,dpr);
}
function gazeToward(actor,pointer,w,h){
  if(!pointer.active)return [0,0];
  const dx=(pointer.x-actor.view.x)/Math.max(120,w*.32);
  const dy=(pointer.y-actor.view.y)/Math.max(120,h*.32);
  const fx=actor.view.flip?-1:1;
  return [clamp(dx*fx,-1,1),clamp(dy,-1,1)];
}

export const PRESETS=[
  {
    id:'lotus-pond',
    name:'Lotus Pond',
    summary:'Koi and pond turtle waking beneath slit lily pads, a perched frog and reed dragonfly',
    preferredDark:false
  },
  {
    id:'blossom-perch',
    name:'Blossom Perch',
    summary:'Tree sparrow landing on gnarled plum blossom to shed drifting petals beneath soaring swallows',
    preferredDark:false
  },
  {
    id:'bamboo-mist',
    name:'Bamboo Mist',
    summary:'Grey heron and seated cat watching a tadpole school beside swaying bamboo and waterside reeds',
    preferredDark:false
  },
  {
    id:'nocturne-tide',
    name:'Nocturne Tide',
    summary:'Moon jellyfish, Qi Baishi shrimp, luna moth and alert fox beneath weeping willow curtains',
    preferredDark:true
  },
  {id:'maple-grove',name:'Maple Grove',preferredDark:false,
    summary:'A sika fawn and hedgehog watch each other between black pine and autumn maple'},
  {id:'poppy-meadow',name:'Poppy Meadow',preferredDark:false,
    summary:'A bee lifts from the poppy while a mountain hare follows a swallowtail'},
  {id:'iris-bank',name:'Iris Bank',preferredDark:false,
    summary:'A kingfisher dips toward a veiltail betta beneath a trailing willow'},
  {id:'kelp-forest',name:'Kelp Forest',preferredDark:true,
    summary:'A manta banks between kelp fronds over a drifting cuttlefish and moon jelly'}
];

function buildLotusPond(h,s,w,H,dpr,brush){
  h.stones=[
    [w*.13,H*.86,s*48],[w*.20,H*.91,s*30],[w*.86,H*.85,s*54],[w*.91,H*.91,s*32]
  ];
  const sumi=h.add('sumi',{x:w*.34,y:H*.54,z:0,scale:s*.38,wake:.52,brush});
  const ochre=h.add('ochre',{x:w*.62,y:H*.60,z:0,scale:s*.35,wake:.46,brush});
  const turtle=h.add('turtle',{x:w*.46,y:H*.76,z:1,scale:s*.31,wake:.38,brush});
  const lilyBack=h.add('water-lily',{x:w*.72,y:H*.31,z:2,scale:s*.42,flip:true,brush});
  const lilyMain=h.add('water-lily',{x:w*.31,y:H*.58,z:3,scale:s*.64,brush});
  const frog=h.add('frog',{x:w*.31,y:H*.54,z:5,scale:s*.24,brush});
  const reeds=h.add('reeds',{x:w*.86,y:H*.58,z:6,scale:s*.74,brush});
  const dragonfly=h.add('dragonfly',{x:w*.78,y:H*.34,z:8,scale:s*.22,brush});
  h.perch(frog,lilyMain,'seat0','feet',.75);
  h.perch(dragonfly,reeds,'perch0','feet',.6);

  const dragState={phase:0,flight:0,anchorIdx:0};
  const frogState={hopCooldown:4.5,hopAge:99};

  return {
    layout(nw,nH,ns,ndpr){
      w=nw;H=nH;s=ns;dpr=ndpr;
      h.stones=[[w*.13,H*.86,s*48],[w*.20,H*.91,s*30],[w*.86,H*.85,s*54],[w*.91,H*.91,s*32]];
      setView(lilyBack,w*.72,H*.31,s*.42,0,true,dpr);
      setView(lilyMain,w*.31,H*.58,s*.64,0,false,dpr);
      setView(reeds,w*.86,H*.58,s*.74,0,false,dpr);
      frog.view.c=s*.24;frog.view.s=0;frog.view.dpr=dpr;
      dragonfly.view.dpr=dpr;
    },
    pulse(px,py){
      h.field.addRipple(px,py,1.15);
      h.field.addGust(px,py,1.1,-.28);
      frogState.hopAge=0;
      frog.mode='dart';frog.boost=1;
      lilyMain.landing+=.9;
      if(dragonfly.attachment){
        h.release(dragonfly);
        dragState.flight=2.8;
        dragState.anchorIdx=(dragState.anchorIdx+1)%2;
      }
    },
    update(dt,t,pointer){
      // Figure-8 koi orbits
      const a1=t*.42,x1=w*(.48+.28*Math.cos(a1)),y1=H*(.54+.22*Math.sin(a1*2)*.65+.08*Math.sin(a1));
      const vx1=-w*.28*.42*Math.sin(a1),vy1=H*(.22*.84*.65*Math.cos(a1*2)+.08*.42*Math.cos(a1));
      orient(sumi,x1,y1,s*.38,vx1,vy1,LivingInk.getSubject('sumi').spec.heading,true,dpr);
      sumi.steer=clamp(.4*Math.sin(a1*2),-1,1);
      sumi.mode=Math.sin(a1*2)>.55?'turn':'ambient';

      const a2=t*.35+2.3,x2=w*(.52+.30*Math.cos(a2)),y2=H*(.46+.24*Math.sin(a2));
      const vx2=-w*.30*.35*Math.sin(a2),vy2=H*.24*.35*Math.cos(a2);
      orient(ochre,x2,y2,s*.35,vx2,vy2,LivingInk.getSubject('ochre').spec.heading,true,dpr);
      ochre.steer=clamp(.35*Math.cos(a2),-1,1);

      // Slow pond turtle orbit
      const a3=t*.19+.9,x3=w*(.49+.31*Math.cos(a3)),y3=H*(.72+.14*Math.sin(a3));
      const vx3=-w*.31*.19*Math.sin(a3),vy3=H*.14*.19*Math.cos(a3);
      orient(turtle,x3,y3,s*.31,vx3,vy3,-Math.PI/2,false,dpr);
      turtle.steer=clamp(.25*Math.sin(a3),-1,1);

      // Frog breathing & occasional playful hop pulse on the lily pad
      frogState.hopAge+=dt;
      frogState.hopCooldown-=dt;
      if(frogState.hopCooldown<=0){
        frogState.hopCooldown=6.5+2.5*Math.abs(Math.sin(t*.7));
        frogState.hopAge=0;frog.boost=.85;lilyMain.landing+=.65;
      }
      frog.boost*=Math.exp(-2.8*dt);
      frog.mode=frogState.hopAge<1.1?'dart':'ambient';
      frog.gaze=gazeToward(frog,pointer,w,H);

      // Dragonfly alternates between perching on reeds and darting over the lotus
      dragState.phase+=dt;
      if(dragState.flight>0){
        dragState.flight-=dt;
        const u=1-clamp(dragState.flight/2.8,0,1);
        const targetAnchor='perch'+dragState.anchorIdx;
        const target=reeds.anchors[targetAnchor]||reeds.anchors.perch0||[w*.82,H*.36];
        const midX=w*.56+Math.sin(t*3.1)*w*.12,midY=H*.26+Math.cos(t*2.4)*H*.08;
        const fx=mix(mix(target[0],midX,Math.sin(u*Math.PI)),target[0],smooth(.72,1,u));
        const fy=mix(mix(target[1],midY,Math.sin(u*Math.PI)),target[1],smooth(.72,1,u));
        const dx=fx-dragonfly.view.x,dy=fy-dragonfly.view.y;
        const ang=Math.hypot(dx,dy)>.5?wrap(Math.atan2(dy,dx)+Math.PI/2):-.3;
        setView(dragonfly,fx,fy,s*.22,ang*.55,false,dpr);
        dragonfly.mode='dart';dragonfly.boost=.45;
        if(dragState.flight<=0){
          dragonfly.mode='ambient';dragonfly.boost=0;
          setView(dragonfly,target[0],target[1],s*.22,-.25,false,dpr);
          if(reeds.anchors[targetAnchor])h.perch(dragonfly,reeds,targetAnchor,'feet',.75);
        }
      }else if(dragState.phase>5.8){
        dragState.phase=0;
        if(dragonfly.attachment){
          h.release(dragonfly);
          dragState.flight=2.8;
          dragState.anchorIdx=(dragState.anchorIdx+1)%2;
        }
      }else{
        dragonfly.view.c=s*.22*Math.cos(-.28);dragonfly.view.s=s*.22*Math.sin(-.28);
      }
    }
  };
}

function buildBlossomPerch(h,s,w,H,dpr,brush){
  h.stones=[[w*.86,H*.91,s*52],[w*.11,H*.92,s*36]];
  const bamboo=h.add('bamboo',{x:w*.15,y:H*.60,z:1,scale:s*.84,brush});
  const crane=h.add('crane',{x:w*.28,y:H*.24,z:2,scale:s*.36,brush});
  const plum=h.add('plum-blossom',{x:w*.71,y:H*.62,z:4,scale:s*.92,brush});
  const sparrow=h.add('sparrow',{x:w*.62,y:H*.44,z:6,scale:s*.34,brush});
  const moth=h.add('moth',{x:w*.43,y:H*.58,z:7,scale:s*.24,brush});
  const swallow=h.add('swallow',{x:w*.48,y:H*.32,z:8,scale:s*.36,brush});
  h.perch(sparrow,plum,'perch0','feet',1.1);

  const flit={timer:1.5,flight:0,targetIdx:0};

  return {
    layout(nw,nH,ns,ndpr){
      w=nw;H=nH;s=ns;dpr=ndpr;
      h.stones=[[w*.86,H*.91,s*52],[w*.11,H*.92,s*36]];
      setView(bamboo,w*.15,H*.60,s*.84,0,false,dpr);
      setView(plum,w*.71,H*.62,s*.92,0,false,dpr);
      sparrow.view.c=s*.34;sparrow.view.s=0;sparrow.view.dpr=dpr;
    },
    pulse(px,py){
      h.field.addGust(px,py,1.45,-.32);
      h.field.addRipple(px,py,.7);
      plum.landing+=1.4;
      if(sparrow.attachment){
        h.release(sparrow);
        flit.flight=2.4;
        flit.targetIdx=(flit.targetIdx+1)%2;
      }
    },
    update(dt,t,pointer){
      // Distant soaring crane across upper sky
      const cA=t*.22,cx=w*(.45+.34*Math.sin(cA)),cy=H*(.21+.07*Math.cos(cA*2));
      const cvx=w*.34*.22*Math.cos(cA),cvy=-H*.07*.44*Math.sin(cA*2);
      orient(crane,cx,cy,s*.34,cvx,cvy,LivingInk.getSubject('crane').spec.heading,true,dpr);
      crane.mode='glide';

      // Graceful sweeping swallow
      const sA=t*.58+1.1,sx=w*(.48+.36*Math.cos(sA)),sy=H*(.34+.16*Math.sin(sA*2)*.7);
      const svx=-w*.36*.58*Math.sin(sA),svy=H*.16*1.16*.7*Math.cos(sA*2);
      orient(swallow,sx,sy,s*.36,svx,svy,LivingInk.getSubject('swallow').spec.heading,true,dpr);
      swallow.steer=clamp(.5*Math.sin(sA*2),-1,1);
      swallow.mode=Math.abs(Math.cos(sA))<.35?'dart':'ambient';

      // Luna moth drifting softly around lower blossoms
      const mA=t*.46,mx=w*(.42+.18*Math.sin(mA)),my=H*(.62+.12*Math.sin(mA*1.7));
      const mvx=w*.18*.46*Math.cos(mA),mvy=H*.12*.78*Math.cos(mA*1.7);
      setView(moth,mx,my,s*.24,clamp(mvx/Math.max(30,w*.15),-.45,.45),false,dpr);
      moth.gaze=gazeToward(moth,pointer,w,H);

      // Sparrow perched on plum bough, periodically flitting & landing back to shake loose petals!
      flit.timer+=dt;
      if(flit.flight>0){
        flit.flight-=dt;
        const u=1-clamp(flit.flight/2.4,0,1);
        const key='perch'+flit.targetIdx;
        const home=plum.anchors[key]||plum.anchors.perch0||[w*.64,H*.44];
        const arcX=home[0]-w*.22*Math.sin(u*Math.PI);
        const arcY=home[1]-H*.24*Math.sin(u*Math.PI);
        const dx=arcX-sparrow.view.x,dy=arcY-sparrow.view.y;
        const facingRight=dx>0;
        const spHeading=LivingInk.getSubject('sparrow').spec.heading;
        const base=facingRight?Math.PI-spHeading:spHeading;
        const ang=clamp(wrap(Math.atan2(dy,dx)-base),-.45,.45);
        setView(sparrow,arcX,arcY,s*.34,ang,facingRight,dpr);
        sparrow.mode='dart';sparrow.boost=.5;
        if(flit.flight<=0){
          sparrow.mode='ambient';sparrow.boost=0;
          setView(sparrow,home[0],home[1],s*.34,0,false,dpr);
          if(plum.anchors[key])h.perch(sparrow,plum,key,'feet',1.45);
          h.field.addGust(home[0],home[1],1.25,-.2);
        }
      }else if(flit.timer>6.2){
        flit.timer=0;
        if(sparrow.attachment){
          h.release(sparrow);
          flit.flight=2.4;
          flit.targetIdx=(flit.targetIdx+1)%2;
        }
      }else{
        sparrow.gaze=gazeToward(sparrow,pointer,w,H);
        sparrow.view.c=s*.34;sparrow.view.s=0;sparrow.view.flip=false;
      }
    }
  };
}

function buildBambooMist(h,s,w,H,dpr,brush){
  h.stones=[
    [w*.22,H*.848,s*62],[w*.32,H*.89,s*36],[w*.76,H*.86,s*66],[w*.66,H*.90,s*38]
  ];
  const tadpoles=[0,1,2].map(i=>h.add('tadpole',{
    x:w*(.36+i*.09),y:H*(.72+i*.04),z:0,scale:s*(.18+i*.02),wake:i===0?.24:0,brush
  }));
  const bamboo=h.add('bamboo',{x:w*.14,y:H*.56,z:3,scale:s*.92,brush});
  const reeds=h.add('reeds',{x:w*.85,y:H*.60,z:5,scale:s*.76,brush});
  const heron=h.add('heron',{x:w*.72,y:H*.62,z:6,scale:s*.62,brush});
  const cat=h.add('cat',{x:w*.23,y:H*.68,z:7,scale:s*.44,flip:true,brush});
  const dragonfly=h.add('dragonfly',{x:w*.82,y:H*.34,z:9,scale:s*.21,brush});
  h.perch(dragonfly,reeds,'perch0','feet',.55);

  let strikePulse=0;

  return {
    layout(nw,nH,ns,ndpr){
      w=nw;H=nH;s=ns;dpr=ndpr;
      h.stones=[[w*.22,H*.848,s*62],[w*.32,H*.89,s*36],[w*.76,H*.86,s*66],[w*.66,H*.90,s*38]];
      setView(bamboo,w*.14,H*.56,s*.92,0,false,dpr);
      setView(reeds,w*.85,H*.60,s*.76,0,false,dpr);
      setView(heron,w*.72,H*.62,s*.62,0,false,dpr);
      setView(cat,w*.23,H*.848-s*(62*.2+(447-259)*.44),s*.44,0,true,dpr);
      dragonfly.view.c=s*.21;dragonfly.view.s=0;dragonfly.view.dpr=dpr;
    },
    pulse(px,py){
      h.field.addRipple(px,py,1.0);
      h.field.addGust(px,py,1.2,-.25);
      strikePulse=1;
      cat.boost=1;heron.boost=.85;
      for(const tp of tadpoles)tp.boost=.9;
    },
    update(dt,t,pointer){
      strikePulse*=Math.exp(-2.6*dt);
      cat.boost*=Math.exp(-2.5*dt);
      heron.boost*=Math.exp(-2.4*dt);

      // Tadpole school gliding across the lower river band
      const tHead=LivingInk.getSubject('tadpole').spec.heading;
      tadpoles.forEach((tp,i)=>{
        tp.boost*=Math.exp(-2.4*dt);
        const a=t*(.56+i*.07)+i*1.1;
        const tx=w*(.48+.22*Math.cos(a)+.03*Math.sin(a*2.3));
        const ty=H*(.76+.07*Math.sin(a*2+i*.6));
        const tvx=-w*.22*(.56+i*.07)*Math.sin(a);
        const tvy=H*.07*(1.12+i*.14)*Math.cos(a*2+i*.6);
        orient(tp,tx,ty,s*(.17+i*.022),tvx,tvy,tHead,true,dpr);
        tp.steer=clamp(.4*Math.sin(a*2),-1,1);
      });

      // Heron & cat track pointer (or lead tadpole if pointer is idle)
      const watch=pointer.active?pointer:{active:true,x:tadpoles[0].view.x,y:tadpoles[0].view.y};
      heron.gaze=gazeToward(heron,watch,w,H);
      cat.gaze=gazeToward(cat,pointer.active?pointer:{active:true,x:dragonfly.view.x,y:dragonfly.view.y},w,H);
      heron.mode=strikePulse>.25?'dart':'ambient';
      cat.mode=cat.boost>.3?'dart':'ambient';
    }
  };
}

function buildNocturneTide(h,s,w,H,dpr,brush){
  h.stones=[[w*.82,H*.87,s*70],[w*.90,H*.91,s*36],[w*.16,H*.90,s*40]];
  const jellyBack=h.add('jellyfish',{x:w*.28,y:H*.56,z:2,scale:s*.36,wake:.32,brush});
  const lily=h.add('water-lily',{x:w*.56,y:H*.76,z:3,scale:s*.52,brush});
  const shrimp=h.add('shrimp',{x:w*.44,y:H*.58,z:6,scale:s*.34,wake:.3,brush});
  const jellyFront=h.add('jellyfish',{x:w*.42,y:H*.38,z:5,scale:s*.48,wake:.42,brush});
  const fox=h.add('fox',{x:w*.81,y:H*.68,z:7,scale:s*.48,brush});
  const willow=h.add('willow',{x:w*.22,y:H*.44,z:8,scale:s*.96,brush});
  const moth=h.add('moth',{x:w*.64,y:H*.34,z:9,scale:s*.27,brush});

  let flickTimer=3.8;

  return {
    layout(nw,nH,ns,ndpr){
      w=nw;H=nH;s=ns;dpr=ndpr;
      h.stones=[[w*.82,H*.87,s*70],[w*.90,H*.91,s*36],[w*.16,H*.90,s*40]];
      setView(lily,w*.56,H*.76,s*.52,0,false,dpr);
      setView(fox,w*.81,H*.87-s*(70*.2+(451-262)*.48),s*.48,0,false,dpr);
      setView(willow,w*.22,H*.44,s*.96,0,false,dpr);
    },
    pulse(px,py){
      h.field.addRipple(px,py,1.15);
      h.field.addGust(px,py,1.35,.22);
      shrimp.boost=1;shrimp.mode='dart';flickTimer=4.5;
      jellyFront.boost=.85;fox.boost=.9;
    },
    update(dt,t,pointer){
      // Moon jellyfish slow buoyant diagonal drift
      const j1x=w*(.40+.09*Math.sin(t*.28)),j1y=H*(.42+.11*Math.cos(t*.36));
      setView(jellyFront,j1x,j1y,s*.48,.16*Math.sin(t*.42),false,dpr);
      jellyFront.boost*=Math.exp(-2.2*dt);

      const j2x=w*(.24+.08*Math.cos(t*.23+1.2)),j2y=H*(.58+.10*Math.sin(t*.31+.6));
      setView(jellyBack,j2x,j2y,s*.35,-.14*Math.cos(t*.37),false,dpr);

      // Qi Baishi shrimp gliding & periodic flick
      flickTimer-=dt;
      if(flickTimer<=0){flickTimer=5.2;shrimp.boost=.95;shrimp.mode='dart'}
      shrimp.boost*=Math.exp(-2.5*dt);
      if(shrimp.boost<.15)shrimp.mode='ambient';
      const shA=t*.34,shx=w*(.44+.15*Math.cos(shA)),shy=H*(.58+.09*Math.sin(shA*1.5));
      const shvx=-w*.15*.34*Math.sin(shA);
      setView(shrimp,shx,shy,s*.34,.12*Math.sin(shA*1.5),shvx>0,dpr);

      // Luna moth drifting under willow canopy
      const mA=t*.48,mx=w*(.62+.16*Math.cos(mA)),my=H*(.32+.12*Math.sin(mA*1.6));
      setView(moth,mx,my,s*.27,.32*Math.sin(mA),false,dpr);

      // Alert fox watches moth or pointer
      fox.boost*=Math.exp(-2.5*dt);
      fox.gaze=gazeToward(fox,pointer.active?pointer:{active:true,x:moth.view.x,y:moth.view.y},w,H);
    }
  };
}

// Places are normalized to the stage. The fifth entry is a horizontal
// reflection. The actor order is also the painting order.
function composition(places,rocks,direct){
  return (h,scale,width,height,ratio,brush)=>{
    let w=width,H=height,s=scale,dpr=ratio;
    const actors=places.map(([id],z)=>h.add(id,{brush,z}));
    function place(a,x,y,size,angle=0,flip=false){
      setView(a,w*x,H*y,s*size,angle,flip,dpr);
    }
    function layout(nw,nH,ns,ndpr){
      w=nw;H=nH;s=ns;dpr=ndpr;
      h.stones=rocks.map(([x,y,r])=>[w*x,H*y,s*r]);
      places.forEach(([id,x,y,size,flip,rock],i)=>{
        const a=actors[i];
        place(a,x,y,size,0,flip);
        if(rock!=null){
          const {feet,center}=LivingInk.getSubject(id).spec;
          const [,cy,r]=h.stones[rock];
          a.view.y=cy-.2*r-(feet[1]-center[1])*s*size;
        }
      });
    }
    layout(w,H,s,dpr);
    const actions=direct(h,actors,place);
    return {
      layout,
      pulse(x,y){
        h.field.addGust(x,y,1.25,-.19);
        h.field.addRipple(x,y,1.1);
        for(const a of actors){
          if(LivingInk.getSubject(a.id).kind==='flora')a.landing+=.95;
          else a.boost=.85;
        }
        actions.pulse?.();
      },
      update(dt,t,pointer){
        const look=(a,target)=>gazeToward(a,pointer.active?pointer:
          {active:true,x:target.view.x,y:target.view.y},w,H);
        for(const a of actors)a.boost*=Math.exp(-3.4*dt);
        actions.update(t,dt,look);
      }
    };
  };
}

const buildMapleGrove=composition([
  ['pine',.18,.47,1.05],['maple',.823,.263,.79],['fawn',.64,.597,.74,false,2],
  ['hedgehog',.355,.735,.36,true,4],['fern',.171,.735,.51],['fern',.842,.795,.355,true]
],[[.16,.88,71],[.27,.91,25],[.66,.885,110],[.81,.90,56],[.355,.866,67]],(h,[,,fawn,hog])=>({
  update(t,dt,look){
    fawn.gaze=look(fawn,hog);hog.gaze=look(hog,fawn);
    hog.extra.crouch=.21*(1+Math.cos(2.4*t))+.36*hog.boost;
    fawn.gaze[1]-=.36*fawn.boost;
  }
}));

const buildPoppyMeadow=composition([
  ['wisteria',.22,.26,.69],['iris',.855,.59,.68,true],['hare',.663,.622,.62,false,0],
  ['poppy',.32,.63,.74],['butterfly',.56,.36,.255],['bee',.29,.45,.145]
],[[.67,.852,83],[.57,.875,36],[.81,.894,28]],(h,[,,hare,poppy,fly,bee],place)=>{
  h.perch(bee,poppy,'perch','feet',.45);
  let flight=0,next=4;
  function takeOff(){
    if(!bee.attachment)return;
    h.release(bee);flight=3;next=8;
  }
  return {
    pulse:takeOff,
    update(t,dt,look){
      next-=dt;
      if(next<=0)takeOff();
      if(flight>0){
        flight=Math.max(0,flight-dt);
        const u=1-flight/3,arc=Math.sin(Math.PI*u);
        // Leave the flower from its moving center and return to that
        // same live point, even across a resize or a second gust.
        const [x,y]=poppy.anchors.perch;
        const size=Math.hypot(poppy.view.c,poppy.view.s);
        setView(bee,x+size*arc*(178+45*Math.sin(t*4)),y-size*arc*(130+47*Math.cos(t*3)),
          size*.195,.53*Math.cos(u*Math.PI),false,poppy.view.dpr);
        if(!flight)h.perch(bee,poppy,'perch','feet',.5);
      }
      place(fly,.52+.168*Math.sin(t*.77),.33+.12*Math.sin(t*1.24),.248,.46*Math.cos(t*.77));
      hare.gaze=look(hare,fly);
    }
  };
});

const buildReef=composition([
  ['kelp',.165,.62,.81],['jellyfish',.322,.26,.32],
  ['manta',.545,.4,.62],['cuttlefish',.715,.647,.40],['kelp',.86,.718,.56,true]
],[[.14,.923,66],[.83,.9,52],[.92,.93,37]],(h,[,jelly,manta,cuttle],place)=>({
  update(t){
    place(jelly,.31+.052*Math.sin(.48*t),.25+.096*Math.cos(.41*t),.32,.14*Math.sin(t*.68));
    const phase=t*.34;
    place(manta,.53+.16*Math.sin(phase),.415+.091*Math.sin(2*phase),.635,.56*Math.cos(phase));
    manta.steer=.65*Math.sin(phase);
    place(cuttle,.67+.091*Math.cos(.57*t),.673+.062*Math.cos(.96*t),.408,.22*Math.sin(t*.87));
  }
}));

const buildIrisBank=composition([
  ['willow',.817,.238,.685],['reeds',.14,.514,.85],['betta',.45,.73,.369],
  ['iris',.798,.586,.782],['kingfisher',.43,.32,.355]
],[[.155,.858,57],[.804,.86,70],[.70,.893,26]],(h,[,,fish,,bird],place)=>{
  fish.wake=.27;
  let dive=0;
  return {
    pulse(){dive=1.7},
    update(t,dt){
      dive=Math.max(0,dive-dt);
      const dip=Math.sin(Math.PI*dive/1.7),a=t*.53;
      const fx=.457+.17*Math.cos(a),fy=.755+.07*Math.sin(2*a);
      place(fish,fx,fy,.37,.12*Math.sin(a*2),Math.sin(a)<0);
      fish.steer=.39*Math.sin(a);
      place(bird,.50+.21*Math.sin(t*.42)+dip*(fx-.50)*.6,
        .286+.074*Math.cos(t*.75)+.244*dip,.372,-.31*dip,Math.cos(t*.42)>0);
      bird.mode=dip>.1?'dart':'glide';
    }
  };
});

const BUILDERS={
  'maple-grove':buildMapleGrove,
  'poppy-meadow':buildPoppyMeadow,
  'iris-bank':buildIrisBank,
  'kelp-forest':buildReef,
  'lotus-pond':buildLotusPond,
  'blossom-perch':buildBlossomPerch,
  'bamboo-mist':buildBambooMist,
  'nocturne-tide':buildNocturneTide
};

export function createPreset(id,{canvas,forceCPU=false,dark=false,brush={},width=960,height=560,dpr=1}={}){
  const meta=PRESETS.find(p=>p.id===id)||PRESETS[0];
  const w=canvas?.width||width,H=canvas?.height||height;
  const s=Math.min(w/960,H/560);
  const field=new Field({
    breeze:meta.id==='blossom-perch'?[.34,-.05]:meta.id==='nocturne-tide'?[.24,.04]:[.28,-.02],
    current:meta.id==='lotus-pond'?[.22,.05]:[.16,.02]
  });
  const habitat=new Habitat({canvas,field,forceCPU,dark,mist:true,particles:meta.id==='nocturne-tide'?22:14});
  const scene=BUILDERS[meta.id](habitat,s,w,H,dpr,brush);
  const pointer={active:false,x:w*.5,y:H*.5};
  let curW=w,curH=H,curDpr=dpr;

  // Prime first frame at t=0 so anchors & layout are immediately valid
  scene.layout(w,H,s,dpr);
  scene.update(0,0,pointer);
  habitat.step(0);

  return {
    id:meta.id,
    meta,
    habitat,
    resize(nw,nH,ndpr=1){
      if(!nw||!nH)return;
      curW=nw;curH=nH;curDpr=ndpr;
      scene.layout(nw,nH,Math.min(nw/960,nH/560),ndpr);
      scene.update(0,habitat.field.time,pointer);
      habitat.step(0);
    },
    setPointer(px,py,active){
      if(active&&pointer.active){
        const vx=(px-pointer.x)/Math.max(40,curW*.15);
        const vy=(py-pointer.y)/Math.max(40,curH*.15);
        if(Math.hypot(vx,vy)>.04)habitat.field.addGust(px,py,clamp(vx*1.4,-1.8,1.8),clamp(vy*1.4,-1.2,1.2));
      }
      pointer.x=px;pointer.y=py;pointer.active=active;
    },
    pulse(px=curW*.5,py=curH*.5){
      scene.pulse(px,py);
    },
    setBrush(nextBrush,nextDark){
      habitat.setBrush(nextBrush,nextDark);
    },
    step(dt){
      scene.update(dt,habitat.field.time+dt,pointer);
      return habitat.step(dt);
    },
    draw(style){
      habitat.draw(style);
    },
    debug(ctx){
      habitat.debug(ctx);
    },
    dispose(){
      habitat.dispose();
    }
  };
}
