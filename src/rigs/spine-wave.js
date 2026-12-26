import { LivingInk } from '../core/registry.js';
import { clamp, mix, smooth, wrap, rotate, bindChain, frames, skin, skinFrame } from '../core/math.js';

const {sin,cos,hypot,atan2,PI}=Math;

function region(x,y,poly,feather){
  let inside=false,d=1e9;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,e]=poly[j],u=c-a,v=e-b;
    if((b>y)!=(e>y) && x<a+(y-b)*u/v) inside=!inside;
    const t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v));
    d=Math.min(d,(x-a-u*t)**2+(y-b-v*t)**2);
  }
  return smooth(-feather,feather,(inside?1:-1)*Math.sqrt(d));
}

// Helper to evaluate koi distal spine angle at a slightly delayed time for caudal lobe drag.
function koiDistalAngle(s,t,mode,turn,dart,lag,flex,bias){
  const rawAmp=({ambient:1,glide:.34,dart:1.18,turn:1.05,breathe:.16,pearl:1.08}[mode]||1)+.56*dart;
  const amp=1.46*Math.tanh(rawAmp/1.46);
  const eff=1.5*Math.tanh((amp*flex)/1.5);
  const phase=t*5.15+dart*1.45;
  let base=s.restAng[1];
  for(let i=2;i<s.spine.length;i++) base+=s.restBend[i]*bias;
  const u=1,whip=1;
  const wave=eff*(.11+.44+.22)*sin(phase-u*4.4);
  const turnGain=1.32*Math.tanh((flex*(turn*.96+lag*.15))/1.32);
  const turnBend=turnGain*(u-.18)+(mode==='turn'?.15*eff*cos(1.38*t):0);
  return base+wave+turnBend;
}

LivingInk.registerArchetype('spineWave',s=>{
  s.fins??=[];
  s.finTypes??=[];
  s.finRoots??=s.fins.map(f=>f[0]);
  s.eye??=s.spine[0];
  const pivot=s.anchorIdx??Math.round((s.spine.length-1)*5/14);
  const stationScale=14/(s.spine.length-1);
  const r=s.spine,segLen=[0],restAng=[0],restBend=[0];
  for(let i=1;i<r.length;i++){
    segLen[i]=hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);
    restAng[i]=atan2(r[i][1]-r[i-1][1],r[i][0]-r[i-1][0]);
    restBend[i]=i===1?0:wrap(restAng[i]-restAng[i-1]);
  }
  s.segLen=segLen;s.restAng=restAng;s.restBend=restBend;
  if(s.tailSpec){
    const ts=s.tailSpec;
    const va=[ts.lobeA[0]-ts.root[0],ts.lobeA[1]-ts.root[1]],la=hypot(...va)||1;
    const vb=[ts.lobeB[0]-ts.root[0],ts.lobeB[1]-ts.root[1]],lb=hypot(...vb)||1;
    const bx=va[0]/la+vb[0]/lb,by=va[1]/la+vb[1]/lb,bl=hypot(bx,by)||1;
    ts.dir=[bx/bl,by/bl];ts.perp=[-ts.dir[1],ts.dir[0]];
    ts.spRoot=bindChain(...ts.root,r);
  }
  s.finMeta=s.finRoots.map((root,i)=>{
    const spRoot=bindChain(...root,r);
    const poly=s.fins[i][1];
    const tip=poly.reduce((q,z)=>hypot(z[0]-root[0],z[1]-root[1])>hypot(q[0]-root[0],q[1]-root[1])?z:q);
    const idx=spRoot[0];
    const tx=r[idx+1][0]-r[idx][0],ty=r[idx+1][1]-r[idx][1],tl=hypot(tx,ty)||1;
    const aft=[tx/tl,ty/tl];
    let out=[-aft[1],aft[0]];
    const toTip=[tip[0]-root[0],tip[1]-root[1]];
    const outSign=(toTip[0]*out[0]+toTip[1]*out[1])>=0?1:-1;
    out=[out[0]*outSign,out[1]*outSign];
    const len=Math.max(20,hypot(toTip[0],toTip[1]));
    return {root,spRoot,aft,out,outSign,len,tip,type:s.finTypes[i]};
  });
  // Ventral/belly normal sign relative to aft-directed spine normal (-ty, tx)
  s.bellySign=s.finMeta[1]?.outSign||1;

  function bind(x,y,part){
    const v={x,y,part,scan:part==='scan'};
    v.sp=bindChain(x,y,s.spine);
    v.fins=s.fins.map((f,i)=>v.scan?region(x,y,f[1],14):+(part==='fin'+i));
    v.finIdx=-1;
    if(!v.scan && part.startsWith('fin')){
      const fi=+part.slice(3);
      v.finIdx=fi;
      const fm=s.finMeta[fi];
      const dx=x-fm.root[0],dy=y-fm.root[1];
      v.fa=dx*fm.aft[0]+dy*fm.aft[1];
      v.fb=dx*fm.out[0]+dy*fm.out[1];
      v.fr=clamp(hypot(dx,dy)/fm.len,0,1.25);
      if(fm.type==='dorsal'){
        const idx=v.sp[0],tt=v.sp[1];
        const px=mix(s.spine[idx][0],s.spine[idx+1][0],tt);
        const py=mix(s.spine[idx][1],s.spine[idx+1][1],tt);
        const stx=s.spine[idx+1][0]-s.spine[idx][0],sty=s.spine[idx+1][1]-s.spine[idx][1],sl=hypot(stx,sty)||1;
        const nx=-sty/sl*fm.outSign,ny=stx/sl*fm.outSign;
        v.dBase=(x-px)*nx+(y-py)*ny;
        v.dTan=(x-px)*(stx/sl)+(y-py)*(sty/sl);
        v.dU=clamp(((idx+tt)*stationScale-2.5)/5,0,1);
      }
    }
    if(s.tailSpec && (v.scan || part==='tail')){
      const ts=s.tailSpec,dx=x-ts.root[0],dy=y-ts.root[1];
      v.tail=part==='tail'?1:0;
      v.tr=clamp((dx*ts.dir[0]+dy*ts.dir[1])/ts.len,0,1.2);
      v.tl=Math.tanh((dx*ts.perp[0]+dy*ts.perp[1])/17);
    }
    // Eye rigidity & gill/mouth masks for body skin
    const ed=hypot(x-s.eye[0],y-s.eye[1]);
    v.eyeRig=smooth(24,10,ed);
    return v;
  }

  function pose(p,extra){
    const {t,mode,lag,flex,breathe,turn,dart,amp}=p;
    if(p.rest){
      p.lines=[r,...s.finMeta.map(f=>[f.root,f.tip])];
      p.mat=frames(r,r);
      return;
    }
    const L=[r[0].slice()];
    const phase=extra?.swimPhase??(t*5.15+dart*1.45);
    const curve=extra?.curve||0,pathAngles=extra?.pathAngles;
    const cadence=mode==='ambient'?(.84+.24*sin(t*.68)):1;
    const eff=1.5*Math.tanh((amp*flex*cadence)/1.5);
    // Decouple rest curvature bias from flex so Sumi swims neutrally in travel
    const bias=s.relaxCurve
      ?(mode==='breathe'?.78:mode==='dart'?.05:mode==='glide'?.22:.14)
      :(mode==='breathe'?.85:mode==='dart'?.45:.64);
    const recoil=clamp(extra?.catchRecoil||0,-.5,1.5);
    const recoilPos=Math.max(0,recoil);
    if(pathAngles&&pathAngles.length===r.length-1){
      let prev=pathAngles[0];
      for(let i=1;i<r.length;i++){
        const u=(i-1)/Math.max(1,r.length-2);
        let a=pathAngles[i-1]+recoil*s.bellySign*.088*sin(PI*u);
        if(i>1)a=prev+clamp(wrap(a-prev),-.36,.36);
        prev=a;
        const len=s.segLen[i]*(1-.055*recoilPos*smooth(5.5,.4,i));
        L.push([L[i-1][0]+len*cos(a),L[i-1][1]+len*sin(a)]);
      }
    }else{
      let base=s.restAng[1],prev=base;
      for(let i=1;i<r.length;i++){
        if(i>1)base+=s.restBend[i]*bias;
        const u=(i-1)/Math.max(1,r.length-2);
        const whip=Math.max(0,(u-.58)/.42);
        const headYaw=-.09*eff*(1-u)*(1-u)*sin(phase+.55);
        const wave=eff*(.10+.42*Math.pow(u,1.35)+.20*Math.pow(whip,1.6))*sin(phase-u*4.4);
        const turnGain=1.24*Math.tanh((flex*(turn*.92+lag*.14))/1.24);
        const turnBend=turnGain*(u-.18)+(mode==='turn'?.14*eff*cos(1.38*t)*u*u:0);
        let a=base+headYaw+wave+turnBend+curve*(u-.12)*1.15+recoil*s.bellySign*.088*sin(PI*u);
        if(i>1)a=prev+clamp(wrap(a-prev),-.26,.26);
        prev=a;
        const len=s.segLen[i]*(1-.055*recoilPos*smooth(5.5,.4,i));
        L.push([L[i-1][0]+len*cos(a),L[i-1][1]+len*sin(a)]);
      }
    }
    const dx=L[pivot][0]-r[pivot][0],dy=L[pivot][1]-r[pivot][1];
    for(const a of L){a[0]-=dx;a[1]-=dy}
    p.mat=frames(r,L);p.lines.push(L);
    p.swimPhase=phase;
    // Subtle 2.5D body roll (up to ±12 deg) from signed turn or Pearl parabola curvature
    p.roll=clamp((turn*.15+(extra?.roll||0))*flex,-.21,.21);
    p.mouth=clamp(extra?.mouth||0,0,1);
    p.mouthRadiusRig=(extra?.mouthRadiusRig!=null&&Number.isFinite(extra.mouthRadiusRig)&&extra.mouthRadiusRig>0)
      ?clamp(extra.mouthRadiusRig,14,86):0;
    p.catchRecoil=recoil;
    p.swallowU=extra?.swallowU??-1;
    p.swallowAmp=clamp(extra?.swallowAmp||0,0,1.25);
    p.airborne=clamp(extra?.airborne||0,0,1);
    const hasPropulsion=extra?.propulsion!=null&&Number.isFinite(extra.propulsion);
    const accel=hasPropulsion?clamp(extra.propulsion,0,1.1):clamp(dart*.85+(mode==='dart'?.35:0),0,1.1);
    const brake=clamp((extra?.finFlare||0)+recoilPos*.45+(mode==='glide'?.35:0),0,1.25);
    const apexBloom=clamp(extra?.apexBloom||0,0,1.2);
    const coast=mode==='glide'?1:0;
    p.accel=accel;p.brake=brake;p.apexBloom=apexBloom;p.coast=coast;
    // Caudal fork lobe drag: honor true delayed distal tangents when supplied (prod ballistic path),
    // otherwise evaluate delayed ambient swim tangent (~75ms, +28ms on longer lobe).
    const curDistal=atan2(L.at(-1)[1]-(L.at(-3)??L[0])[1],L.at(-1)[0]-(L.at(-3)??L[0])[0]);
    const hasLagA=extra?.tailLagA!=null&&Number.isFinite(extra.tailLagA);
    const hasLagB=extra?.tailLagB!=null&&Number.isFinite(extra.tailLagB);
    const delA=hasLagA?curDistal+extra.tailLagA:(pathAngles?curDistal+.14*sin(phase-4.2):koiDistalAngle(s,t-.075,mode,turn,dart,lag,flex,bias));
    const delB=hasLagB?curDistal+extra.tailLagB:(pathAngles?curDistal+.16*sin(phase-4.55):koiDistalAngle(s,t-.103,mode,turn,dart,lag,flex,bias));
    p.tailLagA=clamp(wrap(delA-curDistal),-.42,.42);
    p.tailLagB=clamp(wrap(delB-curDistal),-.42,.42);
    if(s.tailSpec) p.liveTailRoot=skin(...s.tailSpec.root,p.mat,s.tailSpec.spRoot);
    // Anatomical fin transport parameters & debug lines
    const finFlare=extra?.finFlare||0;
    p.finLive=s.finMeta.map((fm,i)=>{
      const pec=fm.type==='pecFar'||fm.type==='pecNear';
      const sideSign=fm.type==='pecNear'?1:fm.type==='pecFar'?-1:(i%2?1:-1);
      const rowPulse=pec?.12*eff*cos(phase-.75*i):0;
      const airFold=p.airborne*(pec?(1-.80*apexBloom)*.36:.38);
      const E=fm.type==='dorsal'
        ?clamp(1-.40*accel-.34*p.airborne*(1-.42*apexBloom)+.16*brake,.46,1.12)
        :clamp(.84-.36*accel+.24*brake+(pec?.22*apexBloom:.08*apexBloom)+sideSign*.18*turn*flex+rowPulse-airFold,.32,1.18);
      const scull=clamp((pec?.36:.24)*eff*sin(phase-.75*i)+.07*breathe+finFlare*(pec?.28:.14)+lag*(pec?.20:.12),-.46,.46);
      const fr=skinFrame(p.mat,fm.spRoot);
      const rootLive=skin(...fm.root,p.mat,fm.spRoot);
      const c=cos(fr[0]),sn=sin(fr[0]);
      const aftLive=[fm.aft[0]*c-fm.aft[1]*sn,fm.aft[0]*sn+fm.aft[1]*c];
      const outLive=[fm.out[0]*c-fm.out[1]*sn,fm.out[0]*sn+fm.out[1]*c];
      // Livelier scan fin rowing for 03 Mesh-rigged (dorsal & small stabilizers stay clean on curved scans)
      const scanAng=fm.type==='dorsal'
        ?clamp(.07*eff*sin(phase-1.4)+.03*breathe,-.10,.10)
        :pec
          ?clamp(sideSign*(.25*eff*sin(phase-.85*i)+.06*breathe)+flex*.15*turn,-.30,.30)
          :clamp(sideSign*(.15*eff*sin(phase-.85*i)+.04*breathe)-flex*.08*turn,-.18,.18);
      return {rootLive,aftLive,outLive,E,scull,scanAng,type:fm.type,sideSign};
    });
    p.fins=p.finLive.map((fl,i)=>{
      const fm=s.finMeta[i];
      const tipA=(fm.tip[0]-fm.root[0])*fm.aft[0]+(fm.tip[1]-fm.root[1])*fm.aft[1];
      const tipB=(fm.tip[0]-fm.root[0])*fm.out[0]+(fm.tip[1]-fm.root[1])*fm.out[1];
      const a1=tipA+.28*(1-fl.E)*Math.abs(tipB),b1=tipB*fl.E;
      const cs=cos(fl.scull),ss=sin(fl.scull);
      const ra=a1*cs-b1*ss,rb=a1*ss+b1*cs;
      const tipLive=[fl.rootLive[0]+fl.aftLive[0]*ra+fl.outLive[0]*rb,fl.rootLive[1]+fl.aftLive[1]*ra+fl.outLive[1]*rb];
      p.lines.push([fl.rootLive,tipLive]);
      return fl.scanAng;
    });
  }

  function deform(p,v){
    const {x,y}=v;
    if(!v.scan && v.finIdx>=0){
      const fm=s.finMeta[v.finIdx],fl=p.finLive[v.finIdx];
      if(fm.type==='dorsal'){
        // Dorsal fin: station-bound along spine ridge, folds in acceleration/air
        const q=skin(x,y,p.mat,v.sp);
        const idx=v.sp[0],tt=v.sp[1];
        const fr=skinFrame(p.mat,v.sp);
        const spx=mix(p.lines[0][idx][0],p.lines[0][idx+1][0],tt);
        const spy=mix(p.lines[0][idx][1],p.lines[0][idx+1][1],tt);
        const c=cos(fr[0]),sn=sin(fr[0]);
        const stx=s.spine[idx+1][0]-s.spine[idx][0],sty=s.spine[idx+1][1]-s.spine[idx][1],sl=hypot(stx,sty)||1;
        const nx0=-sty/sl*fm.outSign,ny0=stx/sl*fm.outSign;
        const nx=nx0*c-ny0*sn,ny=nx0*sn+ny0*c;
        const tx=(stx/sl)*c-(sty/sl)*sn,ty=(stx/sl)*sn+(sty/sl)*c;
        const wave=1+.14*sin(p.swimPhase-v.dU*2.1-.95);
        const h=v.dBase*fl.E*wave;
        const drag=v.dBase*(1-fl.E)*.25;
        return [spx+tx*(v.dTan+drag)+nx*h,spy+ty*(v.dTan+drag)+ny*h];
      }
      // Paired pectorals, pelvic & anal fins: single-root rigid transport + aft/outward fold + scull
      const a1=v.fa+.28*(1-fl.E)*Math.abs(v.fb);
      const b1=v.fb*fl.E;
      const sc=fl.scull*smooth(.06,.88,v.fr)+.10*sin(p.swimPhase-.65*v.fr)*smooth(.2,1,v.fr)*(1-p.airborne*.7);
      const cs=cos(sc),ss=sin(sc);
      const ra=a1*cs-b1*ss,rb=a1*ss+b1*cs;
      // Opposite depth shift under 2.5D body roll
      const rollShift=fl.sideSign*p.roll*6*smooth(.1,1,v.fr);
      return [
        fl.rootLive[0]+fl.aftLive[0]*ra+fl.outLive[0]*(rb+rollShift),
        fl.rootLive[1]+fl.aftLive[1]*ra+fl.outLive[1]*(rb+rollShift)
      ];
    }
    // Body, tail, or 03 scan
    let a=x,b=y;
    if(v.scan){
      // Partition-of-unity safe fin rotation on scan
      let dx=0,dy=0,wSum=0;
      for(let i=0;i<v.fins.length;i++) if(v.fins[i]){
        const q=rotate(x,y,s.fins[i][0],p.fins[i]);
        dx+=(q[0]-x)*v.fins[i];dy+=(q[1]-y)*v.fins[i];wSum+=v.fins[i];
      }
      if(wSum>0){const inv=wSum>1?1/wSum:1;a=x+dx*inv;b=y+dy*inv}
    }
    const q=skin(a,b,p.mat,v.sp);
    const idx=v.sp[0],tt=v.sp[1],uSp=(idx+tt)*stationScale;
    const spx=mix(p.lines[0][idx][0],p.lines[0][idx+1][0],tt);
    const spy=mix(p.lines[0][idx][1],p.lines[0][idx+1][1],tt);
    const lx=p.lines[0][idx+1][0]-p.lines[0][idx][0],ly=p.lines[0][idx+1][1]-p.lines[0][idx][1],ll=hypot(lx,ly)||1;
    const tx=lx/ll,ty=ly/ll,nx=-ty,ny=tx;
    const lat=(q[0]-spx)*nx+(q[1]-spy)*ny;
    const tan=(q[0]-spx)*tx+(q[1]-spy)*ty;
    // Local-normal gill-cover breathing (2.2u)
    const gill=smooth(4.2,2.4,uSp)*smooth(.6,1.6,uSp)*(1-v.eyeRig);
    let latNew=lat+Math.sign(lat||1)*2.2*p.breathe*gill;
    // Subtle 2.5D roll on non-scan body skin (preserves gill breathing & exact spine centerline)
    if(!v.scan && !v.tail && Math.abs(p.roll)>1e-4){
      const bodyMask=smooth(.7,2.2,uSp)*smooth(10.5,8.2,uSp)*(1-v.eyeRig);
      const W=36;
      const z=W*.28*Math.max(0,1-(latNew/W)*(latNew/W));
      const rolled=latNew*cos(p.roll)+z*sin(p.roll);
      latNew=mix(latNew,rolled,bodyMask);
    }
    // Snout protrusion & pearl-proportional jaw/cheek flare during Pearl catch
    let tanNew=tan;
    if(p.mouth>1e-3 && uSp<2.8){
      if(p.mouthRadiusRig>0){
        const R=p.mouthRadiusRig,m=p.mouth;
        const snout=smooth(1.85,.10,uSp)*(1-v.eyeRig);
        const cheek=smooth(2.75,.62,uSp)*(1-v.eyeRig);
        const side=Math.tanh(lat/5);
        const lower=lat*s.bellySign>0;
        const weight=v.scan?.52:1;
        tanNew-=.34*R*m*snout*weight;
        latNew+=side*R*m*weight*((lower?.56:.42)*snout+.14*cheek);
      }else if(uSp<1.6){
        const snout=smooth(1.6,.12,uSp)*(1-v.eyeRig);
        const mScale=v.scan?.42:1;
        tanNew-=6.2*p.mouth*snout*mScale;
        latNew+=Math.sign(lat||s.bellySign)*4.4*p.mouth*snout*mScale;
      }
    }
    // Traveling peristaltic swallow bulge along throat -> belly after catch
    if(!v.tail && p.swallowAmp>1e-3 && p.swallowU>=0){
      const uCenter=p.swallowU*14;
      const g=(uSp-uCenter)/1.55;
      const env=Math.exp(-g*g)*p.swallowAmp*(1-v.eyeRig)*smooth(.25,1.2,uSp)*smooth(11.5,8.4,uSp);
      if(env>1e-4){
        const sideSign=lat>=0?1:-1;
        const bellyWeight=sideSign===s.bellySign?1.28:.72;
        latNew+=sideSign*env*bellyWeight*(v.scan?4.8:10.8);
      }
    }
    let out=[spx+tx*tanNew+nx*latNew,spy+ty*tanNew+ny*latNew];
    // Independent caudal fork lobe drag & spread beyond shared web (both procedural tail & scan)
    if((!v.scan && v.tail) || (s.tailSpec && v.scan && uSp>10.5)){
      const m=v.scan?smooth(10.5,13.6,uSp)*smooth(.15,.95,v.tr):smooth(.18,1,v.tr);
      const m2=m*m;
      if(m2>1e-4){
        const lobeMix=smooth(-.18,.18,v.tl);
        const lagAng=mix(p.tailLagA,p.tailLagB,lobeMix);
        const kScan=v.scan?.75:1;
        const ang=m2*kScan*clamp(.54*lagAng+v.tl*(.08*sin(p.swimPhase-.7)+.12*p.brake+.07*p.apexBloom-.04*p.coast),-.26,.26);
        out=rotate(out[0],out[1],p.liveTailRoot,ang);
      }
    }
    return out;
  }

  function base(p,x,y,part){
    if(part==='tail' && s.tailSpec){
      const {root,spRoot}=s.tailSpec;
      const live=p.liveTailRoot;
      return rotate(live[0]+x-root[0],live[1]+y-root[1],live,skinFrame(p.mat,spRoot)[0]);
    }
    const m=p.mat[pivot],c=cos(m[0]),sn=sin(m[0]),ox=x-m[1],oy=y-m[2];
    return [m[3]+ox*c-oy*sn,m[4]+ox*sn+oy*c];
  }
  return {bind,pose,deform,base,anchors:{nose:r[0],eye:s.eye,tail:[...r.at(-1),'tail']}};
});
