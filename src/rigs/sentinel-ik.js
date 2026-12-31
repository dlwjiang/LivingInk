import { LivingInk } from '../core/registry.js';
import { clamp, mix, smooth, wrap, rotate, bindChain, frames, skin, ik } from '../core/math.js';

const {sin,cos,hypot,atan2,PI}=Math;

LivingInk.registerArchetype('sentinelIK',s=>{
  const {neck,legs,chest:HERON_CHEST}=s, HERON_BILL=s.bill=s.beak.tip;
  const HERON_SKULL=neck[neck.length-1];
  const HERON_BILL_VEC=[HERON_BILL[0]-HERON_SKULL[0],HERON_BILL[1]-HERON_SKULL[1]];
  const neckSegLen=[0];
  let neckTotalLen=0;
  for(let i=1;i<neck.length;i++){
    neckSegLen[i]=hypot(neck[i][0]-neck[i-1][0],neck[i][1]-neck[i-1][1]);
    neckTotalLen+=neckSegLen[i];
  }
  const neckRestSpan=hypot(HERON_SKULL[0]-neck[0][0],HERON_SKULL[1]-neck[0][1]);
  const legLens=legs.map(([a,k,b])=>[hypot(k[0]-a[0],k[1]-a[1]),hypot(b[0]-k[0],b[1]-k[1])]);
  s.skull=HERON_SKULL;
  s.neckTotalLen=neckTotalLen;

  // FABRIK length-preserving 12-link solver for the standing heron's S-neck.
  // Keeps upper cervical links entering the skull cleanly (no hairpin fold-back) while absorbing slack in the S-belly.
  function solveHeronNeck(chestRoot,goalSkull,coilBias,ext,headAng=0){
    const n=neck.length;
    const dx0=chestRoot[0]-neck[0][0],dy0=chestRoot[1]-neck[0][1];
    // Natural direction from skull back into upper neck (n-1 -> n-2) rotated smoothly by headAng
    const backRest=atan2(neck[n-2][1]-neck[n-1][1],neck[n-2][0]-neck[n-1][0]);
    const backDir=backRest+clamp(headAng,-.5,.5)*.65;
    const L=new Array(n);
    const chordX=goalSkull[0]-chestRoot[0],chordY=goalSkull[1]-chestRoot[1];
    const gd=hypot(chordX,chordY);
    const slack=Math.max(0,(neckRestSpan-gd)/Math.max(1,neckRestSpan));
    const effCoil=coilBias+slack*1.45;
    for(let i=0;i<n;i++){
      const u=i/(n-1);
      const rx=neck[i][0]+dx0,ry=neck[i][1]+dy0;
      const sx=chestRoot[0]+chordX*u,sy=chestRoot[1]+chordY*u;
      const flat=clamp(ext*.72,0,.78);
      const belly=sin(u*PI)*effCoil*(1-flat);
      L[i]=[mix(rx,sx,flat)+belly*18,mix(ry,sy,flat)-Math.abs(belly)*3];
    }
    const seed=L.map(pt=>pt.slice());
    // Clamp goal strictly inside reachable neck arc length
    const maxR=neckTotalLen*.972,minR=neckTotalLen*.38;
    let gx=goalSkull[0],gy=goalSkull[1];
    if(gd>maxR){const k=maxR/gd;gx=chestRoot[0]+chordX*k;gy=chestRoot[1]+chordY*k}
    else if(gd<minR && gd>1e-4){const k=minR/gd;gx=chestRoot[0]+chordX*k;gy=chestRoot[1]+chordY*k}
    // Ideal upper cervical anchor just behind the skull so the top link never kinks backwards
    const neckEntry=[gx+neckSegLen[n-1]*cos(backDir),gy+neckSegLen[n-1]*sin(backDir)];
    const attr=(1-clamp(ext,0,1))*.10;
    for(let iter=0;iter<12;iter++){
      L[n-1][0]=gx;L[n-1][1]=gy;
      for(let i=n-2;i>=0;i--){
        let vx=L[i][0]-L[i+1][0],vy=L[i][1]-L[i+1][1];
        if(i===n-2){
          const kE=.42*(1-clamp(ext,0,1)*.65);
          vx=mix(vx,neckEntry[0]-L[n-1][0],kE);
          vy=mix(vy,neckEntry[1]-L[n-1][1],kE);
        }else if(attr>0 && i>0){
          vx+=attr*(seed[i][0]-L[i][0]);vy+=attr*(seed[i][1]-L[i][1]);
        }
        const d=hypot(vx,vy)||1,len=neckSegLen[i+1];
        L[i][0]=L[i+1][0]+vx*len/d;L[i][1]=L[i+1][1]+vy*len/d;
      }
      L[0][0]=chestRoot[0];L[0][1]=chestRoot[1];
      for(let i=1;i<n;i++){
        let vx=L[i][0]-L[i-1][0],vy=L[i][1]-L[i-1][1];
        if(i===n-2){
          const kE=.28*(1-clamp(ext,0,1)*.65);
          vx=mix(vx,neckEntry[0]-L[i-1][0],kE);
          vy=mix(vy,neckEntry[1]-L[i-1][1],kE);
        }
        const d=hypot(vx,vy)||1,len=neckSegLen[i];
        L[i][0]=L[i-1][0]+vx*len/d;L[i][1]=L[i-1][1]+vy*len/d;
      }
    }
    return L;
  }


  function bind(x,y,part){
    const v={x,y,part,scan:part==='scan'};
    v.neck=bindChain(x,y,neck);
    const uNeck=v.neck[0]+v.neck[1];
    v.n=part==='neck'?1:!v.scan?0:Math.max(smooth(201,143,y),smooth(251,192,x)*smooth(260,173,y));
    // Rigid skull + eye + crown + entire bill (tip is at 113,123)
    if(!v.scan && part==='neck'){
      const inBillHead=smooth(148,128,y)*smooth(194,172,x);
      v.h=Math.max(inBillHead,smooth(9.2,11.2,uNeck));
    }else if(v.scan){
      // Purely vertical C-infinity head/bill/crown mask: bill (y<=127) & crown plume (y<=117) stay 1.0 rigid,
      // with a wide 56px vertical feather (y=128..184) down the S-neck and zero horizontal cliff.
      v.h=smooth(184,128,y);
      // Smooth Gaussian LBS weights along the 13 neck stations (eliminates medial-axis tear at (204,121))
      if(v.n>0){
        const inv2s=1/(2*19*19);
        const ws=new Float32Array(neck.length);
        let sum=0;
        for(let i=0;i<neck.length;i++){
          const dx=x-neck[i][0],dy=y-neck[i][1];
          const w=Math.exp(-(dx*dx+dy*dy)*inv2s);
          ws[i]=w;sum+=w;
        }
        if(sum>1e-8) for(let i=0;i<neck.length;i++) ws[i]/=sum;
        else ws[v.neck[0]]=1;
        v.neckW=ws;
      }
    }else{
      v.h=smooth(154,110,y);
    }
    v.l=part.startsWith('leg')?1:v.scan?smooth(303,345,y)*smooth(339,304,x):0;
    const split=y<365?286-(365-y)*.21:286-(y-365)*.16;
    const footSide=smooth(436,448,y);
    const footZone=smooth(268,278,x)*smooth(296,286,x);
    v.side=part==='leg0'?0:part==='leg1'?1:mix(smooth(11,-11,x-split),footSide,smooth(418,444,y)*footZone);
    v.body=part==='body'?1:smooth(162,230,y)*(1-v.l);
    // Folded back wing coverts/primaries on standing heron body (both procedural & scan)
    v.wingFold=(part==='body'||v.scan) ? smooth(252,295,x)*smooth(192,248,y)*(1-v.l) : 0;
    return v;
  }

  function pose(p,extra){
    const {t,mode,steer,lag,gaze,flex,breathe,turn,dart,amp}=p;
    if(p.rest){p.lines=[neck,...legs];p.liveSkull=s.skull;return}
    // Standing heron: deliberate stalking steps, shifting poise, expressive S-neck, breathing mantle & full-rig scan.
    const resting=mode==='breathe',inPearl=mode==='pearl'||!!extra?.pearlTarget;
    const effF=clamp(flex,.35,1.35);
    const strike=extra?.strike||0;
    p.scanLambda=1;
    // Deliberate single-foot stalking step in ambient/turn/dart; NEVER step during breathe or pearl strike
    const cyclePeriod=4.4,cyc=(t/cyclePeriod)%1;
    const stepLeg=cyc<.5?0:1;
    const localCyc=(cyc%.5)*2; // 0..1 within one leg's window
    const canStep=!resting && !inPearl && Math.abs(strike)<.05;
    const weightShift=canStep?smooth(.04,.22,localCyc)*(1-smooth(.68,.88,localCyc))*(stepLeg===0?-11.5:11.5):0;
    const swingR=canStep?clamp((localCyc-.24)/.40,0,1):0;
    const swingQ=swingR*swingR*swingR*(swingR*(swingR*6-15)+10);
    const swingLift=canStep&&swingR>0&&swingR<1?25*Math.pow(sin(PI*swingR),2)*Math.min(amp,1.15):0;
    const swingX=canStep&&swingR>0&&swingR<1?18*sin(PI*swingQ)*(stepLeg===0?-1:1):0;
    const feet=legs.map(([, ,b],i)=>{
      const active=i===stepLeg && swingLift>0;
      return [b[0]+(active?swingX:0),Math.min(b[1],b[1]-(active?swingLift:0))];
    });
    // Expressive stalking poise, breathing & weight transfer (still body during bill stab)
    const shiftReq=(resting?3.2*sin(t*.9):9.5*sin(t*.88)+weightShift+steer*10)*effF-strike*9;
    const dyReq=(4.2*breathe+(resting?0:2.6*sin(t*.72))+(strike>0?strike*4:0))*effF;
    const pitchReq=clamp((resting?.025*sin(t*.9):.065*sin(t*.88)+.045*steer)*effF-strike*.055,-.18,.16);
    const chestAt=(pt,al)=>{
      const q=rotate(pt[0],pt[1],HERON_CHEST,pitchReq*al);
      return [q[0]+shiftReq*al,q[1]+dyReq*al];
    };
    // Clamp pelvis transform strictly within BOTH legs' reachable radii (zero leg stretch!)
    let lo=0,hi=1;
    const reachable=al=>{
      for(let i=0;i<2;i++){
        const hip=chestAt(legs[i][0],al),ft=feet[i],[l1,l2]=legLens[i];
        const d=hypot(ft[0]-hip[0],ft[1]-hip[1]);
        if(d<Math.abs(l1-l2)+5 || d>l1+l2-1.5) return false;
        const kn=ik(hip,ft,l1,l2,-1);
        if(!(kn[1]>hip[1]+4 && ft[1]>kn[1]+4)) return false;
      }
      return true;
    };
    let alpha=reachable(1)?1:0;
    if(alpha===0){
      for(let k=0;k<8;k++){const mid=.5*(lo+hi);if(reachable(mid))lo=mid;else hi=mid}
      alpha=lo;
    }
    p.body=[shiftReq*alpha,dyReq*alpha];
    p.bodyPitch=pitchReq*alpha;
    const chestRoot=chestAt(neck[0],alpha);
    // Gaze fixation (1.8s hold, ~160ms saccadic glance) + smooth sinuous stalking neck reach/coil
    const gPeriod=2.1,gIdx=Math.floor(t/gPeriod),gFrac=(t/gPeriod)-gIdx;
    const gStep=gIdx+smooth(.82,.96,gFrac);
    const glance=(resting?.32:mode==='turn'?1.45:1.05)*effF;
    const watchAng=clamp((-.20*sin(gStep*1.618)-.12*cos(t*.92)-.30*gaze[1]+.12*steer)*glance,-.42,.38);
    const rawLean=(16*sin(gStep*1.17)+10*sin(t*.78)+20*gaze[0]-10*dart)*glance;
    const watchLean=clamp(rawLean-6,-34,12);
    const watchNod=clamp((12*cos(gStep*1.41)+8*sin(t*1.15)+15*gaze[1]+10*dart)*glance,-18,22);
    let goalSkull=[HERON_SKULL[0]+p.body[0]+watchLean,HERON_SKULL[1]+p.body[1]+watchNod];
    let headAng=watchAng;
    let coilBias=(resting?.15:.42*sin(t*.95))*effF;
    const pTarget=extra?.pearlTarget;
    if(pTarget){
      const sProg=clamp(strike,0,1),coil=clamp(-strike,0,1);
      const aimBase=atan2(pTarget[1]-goalSkull[1],pTarget[0]-goalSkull[0]);
      const restBillAng=atan2(HERON_BILL_VEC[1],HERON_BILL_VEC[0]);
      const aimDelta=clamp(wrap(aimBase-restBillAng),-.62,.58);
      const aimMask=smooth(.05,.45,Math.max(sProg,coil));
      headAng=mix(watchAng,aimDelta,aimMask);
      const rotBill=[HERON_BILL_VEC[0]*cos(headAng)-HERON_BILL_VEC[1]*sin(headAng),
        HERON_BILL_VEC[0]*sin(headAng)+HERON_BILL_VEC[1]*cos(headAng)];
      const strikeSkull=[pTarget[0]-rotBill[0],pTarget[1]-rotBill[1]];
      const coilSkull=[goalSkull[0]+20*coil,goalSkull[1]-9*coil];
      goalSkull=[mix(coilSkull[0],strikeSkull[0],sProg),mix(coilSkull[1],strikeSkull[1],sProg)];
      coilBias=coil*1.15-sProg*.4;
    }else if(extra?.pointer){
      const pw=clamp(extra.pointerWeight??1,0,1);
      const baseX=HERON_SKULL[0]+p.body[0],baseY=HERON_SKULL[1]+p.body[1];
      const dx=extra.pointer[0]-baseX,dy=extra.pointer[1]-baseY;
      const fwd=hypot(Math.max(0,-dx),115);
      const ptrAng=clamp(-atan2(dy,fwd)*.72,-.46,.42);
      const ptrSkull=[
        baseX+clamp(dx*.22,-44,24)+2.5*sin(t*.85),
        baseY+clamp(dy*.20,-24,34)+2.5*cos(t*1.12)
      ];
      goalSkull=[mix(goalSkull[0],ptrSkull[0],pw),mix(goalSkull[1],ptrSkull[1],pw)];
      headAng=mix(watchAng,ptrAng,pw);
      coilBias=mix(coilBias,clamp(dx/260,-.35,.55)*effF,pw*.65);
    }else if(strike){
      const sProg=clamp(strike,0,1),coil=clamp(-strike,0,1);
      headAng=clamp(watchAng-sProg*.22+coil*.12,-.52,.44);
      goalSkull=[goalSkull[0]-sProg*52+coil*20,goalSkull[1]+sProg*24-coil*10];
      coilBias=coil*1.1-sProg*.35;
    }
    const spanGoal=hypot(goalSkull[0]-chestRoot[0],goalSkull[1]-chestRoot[1]);
    const ext=clamp((spanGoal-neckRestSpan)/(neckTotalLen*.95-neckRestSpan),0,1);
    const liveNeck=solveHeronNeck(chestRoot,goalSkull,coilBias,ext,headAng);
    p.neck=frames(neck,liveNeck);
    p.neckCS=p.neck.map(m=>[cos(m[0]),sin(m[0])]);
    p.liveSkull=liveNeck[liveNeck.length-1];
    p.head=clamp(headAng+(extra?.headTilt||0),-.68,.78);
    p.beakOpen=clamp(extra?.beakOpen||0,0,1);
    p.swallowU=extra?.swallowU??-1;
    p.swallowAmp=clamp(extra?.swallowAmp||0,0,1.25);
    p.headShift=[p.liveSkull[0]-HERON_SKULL[0],p.liveSkull[1]-HERON_SKULL[1]];
    p.wingSettle=clamp((.062*breathe+.048*sin(t*.88-.6))*effF+Math.max(0,-strike)*.055,-.14,.14);
    p.lines.push(liveNeck);
    p.legChains=legs.map(([a,k,b],i)=>{
      const hip=chestAt(a,alpha),foot=feet[i],[l1,l2]=legLens[i];
      const knee=ik(hip,foot,l1,l2,-1);
      const chain=[hip,knee,foot];
      p.lines.push(chain);
      return {
        chain,
        lift:b[1]-foot[1],
        upperAng:wrap(atan2(knee[1]-hip[1],knee[0]-hip[0])-atan2(k[1]-a[1],k[0]-a[0])),
        lowerAng:wrap(atan2(foot[1]-knee[1],foot[0]-knee[0])-atan2(b[1]-k[1],b[0]-k[0])),
        deltas:chain.map((q,j)=>[q[0]-legs[i][j][0],q[1]-legs[i][j][1]])
      };
    });
    // Scan-safe leg chains: same hip/body weight transfer & stalking knee flexion, gentle toe-bridge step clearance
    p.legChainsScan=legs.map(([a,k,b],i)=>{
      const hip=chestAt(a,alpha),[l1,l2]=legLens[i];
      const active=i===stepLeg && swingLift>0;
      const foot=[b[0]+(active?swingX*.42:0),Math.min(b[1],b[1]-(active?swingLift*.42:0))];
      const knee=ik(hip,foot,l1,l2,-1);
      return {
        chain:[hip,knee,foot],
        lift:b[1]-foot[1],
        upperAng:wrap(atan2(knee[1]-hip[1],knee[0]-hip[0])-atan2(k[1]-a[1],k[0]-a[0])),
        lowerAng:wrap(atan2(foot[1]-knee[1],foot[0]-knee[0])-atan2(b[1]-k[1],b[0]-k[0]))
      };
    });
    p.legs=p.legChains.map(lc=>lc.deltas);
  }

  function deform(p,v){
    const {x,y}=v;
    // Standing heron
    const chestPt=(px,py)=>{
      const q=rotate(px,py,HERON_CHEST,p.bodyPitch);
      return [q[0]+p.body[0],q[1]+p.body[1]];
    };
    if(!v.scan){
      if(v.n){
        const q=skin(x,y,p.neck,v.neck);
        let nxOut=q[0],nyOut=q[1];
        if(p.swallowAmp>1e-3 && p.swallowU>=0){
          const uN=(v.neck[0]+v.neck[1])/(neck.length-1);
          const g=(uN-p.swallowU)/.135;
          const env=Math.exp(-g*g)*p.swallowAmp*(1-v.h)*smooth(.02,.12,uN)*smooth(.98,.84,uN);
          if(env>1e-4){
            const ni=v.neck[0],nt=v.neck[1],ln=p.lines[0];
            const cx=mix(ln[ni][0],ln[ni+1][0],nt),cy=mix(ln[ni][1],ln[ni+1][1],nt);
            const tx=ln[ni+1][0]-ln[ni][0],ty=ln[ni+1][1]-ln[ni][1],tl=hypot(tx,ty)||1;
            const nnx=-ty/tl,nny=tx/tl;
            const lat=(nxOut-cx)*nnx+(nyOut-cy)*nny;
            const sgn=lat>=0?1:-1;
            nxOut+=nnx*sgn*env*7.6;nyOut+=nny*sgn*env*7.6;
          }
        }
        const hr=rotate(x-HERON_SKULL[0],y-HERON_SKULL[1],[0,0],p.head);
        const hPt=[p.liveSkull[0]+hr[0],p.liveSkull[1]+hr[1]];
        return [mix(nxOut,hPt[0],v.h),mix(nyOut,hPt[1],v.h)];
      }
      if(v.l){
        const i=v.side>.5?1:0,lc=p.legChains[i],r=legs[i],ch=lc.chain;
        const uPt=rotate(x-r[0][0],y-r[0][1],[0,0],lc.upperAng);
        const upper=[ch[0][0]+uPt[0],ch[0][1]+uPt[1]];
        const lPt=rotate(x-r[1][0],y-r[1][1],[0,0],lc.lowerAng);
        const lower=[ch[1][0]+lPt[0],ch[1][1]+lPt[1]];
        const kBlend=smooth(r[1][1]-8,r[1][1]+8,y);
        const legX=mix(upper[0],lower[0],kBlend),legY=mix(upper[1],lower[1],kBlend);
        const fBlend=Math.max(smooth(r[2][1]-18,r[2][1]-6,y),smooth(r[2][1]-26,r[2][1]-14,y)*smooth(240,224,x));
        if(fBlend<=0) return [legX,legY];
        let fx=x+(ch[2][0]-r[2][0]),fy=y+(ch[2][1]-r[2][1]);
        if(lc.lift>.5){
          const curl=clamp(lc.lift/22,0,1)*.24;
          [fx,fy]=rotate(fx,fy,ch[2],curl);
        }
        return [mix(legX,fx,fBlend),mix(legY,fy,fBlend)];
      }
      // Body + folded wing breath/post-strike settle
      let [a,b]=chestPt(x,y);
      b+=(y-278)*.024*p.breathe;
      if(v.wingFold){
        const sh=chestPt(252,200);
        [a,b]=rotate(a,b,sh,p.wingSettle*v.wingFold);
      }
      return [a,b];
    }

    // 03 Scan standing heron: full articulated tracking (protected by the mesh area limiter)
    let [baseA,baseB]=chestPt(x,y);
    baseB+=v.body*(y-278)*.020*p.breathe;
    if(v.wingFold){
      const sh=chestPt(252,200);
      [baseA,baseB]=rotate(baseA,baseB,sh,p.wingSettle*v.wingFold*.85);
    }
    let dx=0,dy=0,wSum=0;
    if(v.n){
      let qx,qy;
      if(v.neckW){
        qx=0;qy=0;
        const m=p.neck,cs=p.neckCS,ws=v.neckW;
        for(let i=0;i<ws.length;i++){
          const w=ws[i];
          if(w<1e-4) continue;
          const mi=m[i],c=cs[i][0],sn=cs[i][1],ox=x-mi[1],oy=y-mi[2];
          qx+=w*(mi[3]+ox*c-oy*sn);
          qy+=w*(mi[4]+ox*sn+oy*c);
        }
      }else{
        const q=skin(x,y,p.neck,v.neck);qx=q[0];qy=q[1];
      }
      let sx=mix(baseA,qx,.92),sy=mix(baseB,qy,.92);
      if(p.swallowAmp>1e-3 && p.swallowU>=0){
        const uN=(v.neck[0]+v.neck[1])/(neck.length-1);
        const g=(uN-p.swallowU)/.14;
        const env=Math.exp(-g*g)*p.swallowAmp*(1-v.h)*smooth(.04,.16,uN)*smooth(.96,.82,uN);
        if(env>1e-4){
          const ni=v.neck[0],nt=v.neck[1];
          const cx=mix(neck[ni][0],neck[ni+1][0],nt),cy=mix(neck[ni][1],neck[ni+1][1],nt);
          const tx=neck[ni+1][0]-neck[ni][0],ty=neck[ni+1][1]-neck[ni][1],tl=hypot(tx,ty)||1;
          const nnx=-ty/tl,nny=tx/tl;
          const lat=(x-cx)*nnx+(y-cy)*nny;
          const sgn=lat>=0?1:-1;
          sx+=nnx*sgn*env*5.2;sy+=nny*sgn*env*5.2;
        }
      }
      const hr=rotate(x-HERON_SKULL[0],y-HERON_SKULL[1],[0,0],p.head*.92);
      const hSk=[mix(HERON_SKULL[0]+p.body[0],p.liveSkull[0],.92),mix(HERON_SKULL[1]+p.body[1],p.liveSkull[1],.92)];
      const hx=hSk[0]+hr[0],hy=hSk[1]+hr[1];
      const nx=mix(sx,hx,v.h),ny=mix(sy,hy,v.h);
      dx+=(nx-baseA)*v.n;dy+=(ny-baseB)*v.n;wSum+=v.n;
    }
    if(v.l){
      for(let i=0;i<2;i++){
        const j=v.l*(i?v.side:1-v.side);
        if(j>0){
          const lc=p.legChainsScan[i],r=legs[i],ch=lc.chain;
          const uPt=rotate(x-r[0][0],y-r[0][1],[0,0],lc.upperAng);
          const upper=[ch[0][0]+uPt[0],ch[0][1]+uPt[1]];
          const lPt=rotate(x-r[1][0],y-r[1][1],[0,0],lc.lowerAng);
          const lower=[ch[1][0]+lPt[0],ch[1][1]+lPt[1]];
          const kBlend=smooth(r[1][1]-10,r[1][1]+10,y);
          const legX=mix(upper[0],lower[0],kBlend),legY=mix(upper[1],lower[1],kBlend);
          const fBlend=Math.max(smooth(r[2][1]-22,r[2][1]-8,y),smooth(r[2][1]-30,r[2][1]-16,y)*smooth(242,224,x));
          let lx=legX,ly=legY;
          if(fBlend>0){
            let fx=x+(ch[2][0]-r[2][0]),fy=y+(ch[2][1]-r[2][1]);
            if(lc.lift>.5){
              const curl=clamp(lc.lift/22,0,1)*.18;
              [fx,fy]=rotate(fx,fy,ch[2],curl);
            }
            lx=mix(legX,fx,fBlend);ly=mix(legY,fy,fBlend);
          }
          lx=mix(baseA,lx,.90);ly=mix(baseB,ly,.90);
          dx+=(lx-baseA)*j;dy+=(ly-baseB)*j;wSum+=j;
        }
      }
    }
    const inv=wSum>1?1/wSum:1;
    return [baseA+dx*inv,baseB+dy*inv];
  }

  function base(p,x,y){
    const q=rotate(x,y,HERON_CHEST,p.bodyPitch*.85);
    return [q[0]+p.body[0]*.85,q[1]+p.body[1]*.85];
  }
  return {bind,pose,deform,base,anchors:{
    beak:[...s.bill,'neck'],eye:[...(s.eye??s.skull),'neck'],feet:[...legs[0][2],'leg0']
  }};
});
