import { LivingInk } from '../core/registry.js';
import { clamp, mix, smooth, wrap, rotate, bindChain, frames, skin, skinFrame, chainMeta, RAD, norm3, rot3, cross3, hermiteSlopes, evalLinear, evalHermite, evalHermiteDeriv } from '../core/math.js';

const {sin,cos,hypot,atan2,PI}=Math;

// Solve 3D-projected 3-link wing skeleton + Rodrigues-twisted chord vectors.
function solveBirdWing3D(s,side,phase,beat,coast,bankBeta,tiltZ,flare,liveShoulder,shoulderAng=0,craneFlight=null,swallowFlight=null){
  const aero=s.aero;
  const cS=cos(shoulderAng),sS=sin(shoulderAng);
  const F=[s.F[0]*cS-s.F[1]*sS,s.F[0]*sS+s.F[1]*cS];
  const U=[s.U[0]*cS-s.U[1]*sS,s.U[0]*sS+s.U[1]*cS];
  const crane=!!s.torso;
  const cf=(crane&&craneFlight&&craneFlight.weight>1e-4)?craneFlight:null;
  const cfW=cf?clamp(cf.weight,0,1):0;
  const cfBrake=cf?clamp(cf.brake??0,0,1):0;
  const cfPress=cf?clamp(cf.press??0,0,1):0;
  const cfRec=cf?clamp(cf.recovery??0,0,1):0;
  const cfFold=cf?clamp(cf.fold??0,0,1):0;
  const cfFan=cf?clamp(cf.fan??0,0,1):0;
  const cfDown=cf?clamp(cf.down??0,0,1):0;
  const sf=(!crane&&swallowFlight)?swallowFlight:null;
  const sfTuck=sf?clamp(sf.tuck??0,0,1):0;
  const sfBrake=sf?clamp(sf.brake??0,0,1):0;
  const drive=crane?1-coast:0;
  // Roll through the change of face so the two wings present their
  // narrowest profiles at different times, even on an unsteered beat.
  const press=drive*(1-cos(phase+.55))*.5;
  const crossing=smooth(.1,1,cos(2*phase-2));
  const transition=4*coast*drive;
  const rollAmb=bankBeta+(crane
    ?press*.12-drive*crossing*.12-.12*transition
    :coast*.58-sfTuck*.18+sfBrake*.14);
  const rollStaged=bankBeta+cfPress*.09-cfBrake*.04;
  const roll=cf?mix(rollAmb,rollStaged,cfW):rollAmb;
  const psiAmb=(aero.yaw-12*press-(crane?0:23*coast-10*sfTuck-8*sfBrake))*RAD;
  const psiStaged=(aero.yaw-10*cfPress+6*cfBrake)*RAD;
  const psi=cf?mix(psiAmb,psiStaged,cfW):psiAmb;
  const eps=aero.pitchCam*RAD;
  const cB=cos(roll),sB=sin(roll);
  const cP=cos(psi),sP=sin(psi),cE=cos(eps),sE=sin(eps);
  const cT=cos(tiltZ),sT=sin(tiltZ);
  const projVec=([X,Y,Z])=>{
    const Yb=Y*cB-Z*sB,Zb=Y*sB+Z*cB;
    const f=X*cP-Zb*sP,d=X*sP+Zb*cP;
    const u=Yb*cE-d*sE;
    return [F[0]*f+U[0]*u,F[1]*f+U[1]*u];
  };
  const J3=[[0,0,0]],T3=[],H=[],REC=[];
  // Level the stroke plane as the bird puts power into the beat. In
  // a coast the crane holds a shallow V, clear of the camera horizon.
  const lift=(aero.meanElev+(crane?12:0)*flare)*coast-(crane?0:7*sfTuck);
  const foldSweeps=[-8,12,-23];
  const brakeSweeps=[3,7,8];
  const swTuckSweeps=[4,-9,-17];
  const swBrakeSweeps=[3,7,9];
  for(let j=0;j<3;j++){
    const q=phase-aero.delays[j];
    const h=q+(crane?.12*sin(q)+.06*sin(2*q):.15*(1-cos(q)));
    const rec=smooth(0,.85,-sin(h));
    // The humerus initiates the push. The wrist leads forward as
    // the hand trails, then flexes inward on the return.
    // Maintain an arch while easing into a glide. The elbow and
    // primaries pass through horizontal at different elevations.
    const cup=crane?(j-1)*3:0;
    const arch=(1-j)*15*transition;
    const aAmb=(lift+arch+beat*(aero.excursion+cup)*cos(h))*RAD;
    const aStaged=cf?((cf.elevDeg?.[j]??0)*RAD):aAmb;
    const a=cf?mix(aAmb,aStaged,cfW):aAmb;
    const push=drive*(1-cos(h))*.5;
    const swSweep=sf?(swTuckSweeps[j]*sfTuck+swBrakeSweeps[j]*sfBrake):0;
    const bAmb=(aero.restSweep[j]+beat*(aero.foldSweep[j]*rec+5*sin(h))
      +push*(j===1?15:13)+flare*(j===2?6:3)+swSweep)*RAD;
    const bStaged=(aero.restSweep[j]+foldSweeps[j]*cfFold+brakeSweeps[j]*cfBrake)*RAD;
    const b=cf?mix(bAmb,bStaged,cfW):bAmb;
    const dx=aero.lengths[j]*sin(b);
    const dy=aero.lengths[j]*cos(b)*sin(a);
    const dz=side*aero.lengths[j]*cos(b)*cos(a);
    // Tilt stroke plane slightly during steep climb/flare
    const rx=dx*cT-dy*sT,ry=dx*sT+dy*cT;
    const prev=J3[j];
    J3.push([prev[0]+rx,prev[1]+ry,prev[2]+dz]);
    T3.push(norm3([rx,ry,dz]));
    H.push(h);REC.push(rec);
  }
  const P2D=J3.map(pt=>{
    const v=projVec(pt);
    return [liveShoulder[0]+v[0],liveShoulder[1]+v[1]];
  });
  const m=s.wingMeta[side>0?1:0];
  const sk=m.sk;
  const px=P2D.map(q=>q[0]),py=P2D.map(q=>q[1]);
  const mx=hermiteSlopes(sk,px),my=hermiteSlopes(sk,py);
  // Compute 3D Rodrigues-rotated leading-edge chord & aerodynamic camber at each joint station.
  const C2D=[],B2D=[];
  let tipN=[0,0];
  for(let k=0;k<4;k++){
    const T=k===0?T3[0]:k===3?T3[2]:norm3([T3[k-1][0]+T3[k][0],T3[k-1][1]+T3[k][1],T3[k-1][2]+T3[k][2]]);
    // Project +X (forward/leading edge) perpendicular to wingbone tangent T
    const dotX=T[0];
    const C0=norm3([1-dotX*T[0],-dotX*T[1],-dotX*T[2]]);
    const hk=H[Math.min(2,k)];
    // Negative side sign pitches leading edge nose-down on downstroke (sin h > 0) for both sides;
    // keep recovery supination gentler so the far wing never collapses edge-on against the camera.
    const sinTw=sin(hk+.22);
    const twistAmb=-side*((5+13*sk[k])*RAD)*beat*(sinTw<0?sinTw*.62:sinTw)+side*flare*13*RAD*sk[k];
    const twistStaged=side*sk[k]*(10*cfBrake-12*cfDown+7*cfRec)*RAD;
    const twist=cf?mix(twistAmb,twistStaged,cfW):twistAmb;
    const Crot=rot3(C0,T,twist);
    const cp=projVec(Crot);
    const invC=(crane&&side<0?1.18:1)/aero.chordScale;
    // Aerodynamic normal perpendicular to wing surface for trailing camber bow
    const N3=norm3(cross3(T,Crot));
    const bp=projVec([N3[0]*side,N3[1]*side,N3[2]*side]);
    if(k===3){
      const bpl=hypot(bp[0],bp[1])||1;
      tipN=[bp[0]/bpl,bp[1]/bpl];
    }
    const bowAmb=.52*beat*sin(hk);
    const bowStaged=.52*(cfDown-.35*cfRec+.25*cfBrake);
    const bowAmt=cf?mix(bowAmb,bowStaged,cfW):bowAmb;
    C2D.push([cp[0]*invC,cp[1]*invC]);
    B2D.push([bp[0]*bowAmt,bp[1]*bowAmt]);
  }
  // Blend the innermost coverts onto the body axis at the shoulder.
  const baseC=projVec([1,0,0]);
  const baseChord=[baseC[0]/aero.chordScale,baseC[1]/aero.chordScale];
  const downOut=Math.max(0,sin(H[2]));
  const recOut=REC[2];
  const splayAmb=.14*downOut+.22*flare-.10*recOut+(sf?.16*sfBrake-.08*sfTuck:0);
  const splayStaged=.20*cfFan-.06*cfFold;
  const splayCoeff=cf?mix(splayAmb,splayStaged,cfW):splayAmb;
  // Elastic primary feather reversal lag (bows outer primaries against stroke reversal velocity)
  const tipLagAmb=beat*clamp((cos(H[2]-.38)-cos(H[2]))*(crane?7.5:5.5),-8,8);
  const tipLagStaged=cf&&Number.isFinite(cf.tipLagDeg)?clamp(cf.tipLagDeg,-8,8):0;
  const tipLagSw=sf&&Number.isFinite(sf.tipLagDeg)?clamp(sf.tipLagDeg,-7,7):tipLagAmb;
  const tipLagDeg=cf?mix(tipLagAmb,tipLagStaged,cfW):tipLagSw;
  const tipLagPx=tipLagDeg*(crane?1.35:.95);
  return {
    P2D,sk,px,py,mx,my,cx:C2D.map(c=>c[0]),cy:C2D.map(c=>c[1]),
    bx:B2D.map(c=>c[0]),by:B2D.map(c=>c[1]),baseChord,side,
    down:downOut,rec:recOut,flare,splayCoeff,
    tipLagPx,tipNx:tipN[0],tipNy:tipN[1]
  };
}

function birdTorsoRigidPt(p,x,y,gain=1){
  const anchor=p.s.axial[p.s.anchorIdx];
  const ang=p.bodyPitch*gain;
  return ang?rotate(x,y,anchor,ang):[x,y];
}

function birdAxialSkinPt(p,v,breatheGain=1){
  const mat=p.axialMat,[i,t]=v.ax;
  const a=mat[i],b=mat[i+1];
  const r=a[0]+wrap(b[0]-a[0])*t,c=cos(r),sn=sin(r);
  let ox=v.x-mix(a[1],b[1],t),oy=v.y-mix(a[2],b[2],t);
  if(v.chestMask && p.breathe){
    const lat=ox*v.axNx+oy*v.axNy;
    const dLat=lat*.018*p.breathe*v.chestMask*breatheGain;
    ox+=v.axNx*dLat;oy+=v.axNy*dLat;
  }
  return [mix(a[3],b[3],t)+ox*c-oy*sn,mix(a[4],b[4],t)+ox*sn+oy*c];
}

function craneLegPt(p,li,x,y,legBind,toeRig,useScan=false){
  const mats=useScan?p.legMatsScan:p.legMats;
  const lives=useScan?p.legLivesScan:p.legLives;
  const toeAngs=useScan?p.legToeAngsScan:p.legToeAngs;
  const q=skin(x,y,mats[li],legBind);
  if(!toeRig) return q;
  const rAnkle=p.s.legChains[li][2],lAnkle=lives[li][2];
  const tr=rotate(x-rAnkle[0],y-rAnkle[1],[0,0],toeAngs[li]);
  const tPt=[lAnkle[0]+tr[0],lAnkle[1]+tr[1]];
  return toeRig>=1?tPt:[mix(q[0],tPt[0],toeRig),mix(q[1],tPt[1],toeRig)];
}

function wingPoint3D(p,v){
  if(p.rest) return [v.x,v.y];
  // The wash behind a socket belongs inside the torso. Extrapolating
  // the rotating humerus backwards would poke it through the back.
  const w=p.wing3D[v.wi],ws=v.ws,wv=v.wv;
  if(ws<0){
    const root=w.P2D[0],L0=p.s.wingMeta[v.wi].L0;
    const tLen=hypot(w.mx[0],w.my[0]);
    let t0x,t0y;
    if(tLen>1e-5){
      t0x=w.mx[0]/tLen;t0y=w.my[0]/tLen;
    }else{
      const bdx=w.P2D[1][0]-root[0],bdy=w.P2D[1][1]-root[1],bl=hypot(bdx,bdy);
      if(bl>1e-5){t0x=bdx/bl;t0y=bdy/bl}
      else{t0x=p.s.wingMeta[v.wi].e0[0];t0y=p.s.wingMeta[v.wi].e0[1]}
    }
    const ell=16,u=ws*L0;
    const ext=ell*Math.tanh(u/ell);
    return [root[0]+w.baseChord[0]*wv+t0x*ext,
      root[1]+w.baseChord[1]*wv+t0y*ext];
  }
  const qx=evalHermite(w.sk,w.px,w.mx,ws);
  const qy=evalHermite(w.sk,w.py,w.my,ws);
  const sCl=clamp(ws,0,1);
  let cx=evalLinear(w.sk,w.cx,sCl);
  let cy=evalLinear(w.sk,w.cy,sCl);
  // Pin proximal shoulder wash smoothly to the torso chord
  const rootBlend=smooth(0,.16,ws);
  cx=mix(w.baseChord[0],cx,rootBlend);
  cy=mix(w.baseChord[1],cy,rootBlend);
  const dqx=evalHermiteDeriv(w.sk,w.px,w.mx,sCl);
  const dqy=evalHermiteDeriv(w.sk,w.py,w.my,sCl);
  const dql=hypot(dqx,dqy)||1,ex=dqx/dql,ey=dqy/dql;
  const bx=evalLinear(w.sk,w.bx,sCl);
  const by=evalLinear(w.sk,w.by,sCl);
  // Trailing-edge aerodynamic camber, outer primary splay/whip & elastic stroke-reversal lag
  const trail=Math.max(0,-wv);
  const camber=Math.min(18,(trail/48)*(trail/48)*12)*smooth(.14,.75,ws);
  const prim=smooth(.52,1.02,ws);
  const splay=prim*trail*(w.splayCoeff??(.14*w.down+.22*w.flare-.10*w.rec));
  const tipW=smooth(.62,1,ws);
  const elastic=w.tipLagPx?w.tipLagPx*tipW*tipW*(.42+.58*smooth(0,44,trail)):0;
  return [
    qx+cx*wv+bx*camber+ex*splay*.32+w.tipNx*elastic,
    qy+cy*wv+by*camber+ey*splay*.32+w.tipNy*elastic
  ];
}

// Scan-safe rest-relative wing deformation for 03 Mesh-rigged (zero triangle inversions).
// Crane's rest painting is already raised high in a V, so downstroke sweeps generously outward
// while inward upstroke is restrained to avoid compressing the inter-wing seam.
function wingPointScan(p,i,x,y){
  const [root,elbow,wrist]=p.s.wings[i],swift=!p.s.torso;
  const side=i?1:-1,span=hypot(x-root[0],y-root[1]);
  const f=smooth(45,155,span),primary=smooth(12,96,hypot(x-elbow[0],y-elbow[1]))*f;
  const sgn=swift?side:-side;
  const shape=v=>swift?v:(v>=0?v*1.52:v*.40);
  const aRoot=sgn*shape(p.scanFlap),aMid=sgn*shape(p.scanMid),aTip=sgn*shape(p.scanTip);
  const foldC=p.scanFold;
  let q=rotate(x,y,wrist,(aTip*.16+side*.09*foldC)*primary,1-.06*foldC*primary,1);
  q=rotate(...q,elbow,(aMid*.17-side*.07*foldC)*f,1-.03*foldC*f,1-.07*foldC*f);
  return rotate(...q,root,.19*aRoot+.06*p.bank,1-.03*foldC*f,clamp(1-.06*foldC-.04*side*p.bank,.86,1.10));
}

LivingInk.registerArchetype('wingedFlier',s=>{
  if(s.torso) s.axial=[...s.torso,...s.neckChain.slice(1)];
  s.occiput??=s.torso?s.axial.at(-1):s.axial[0];
  const fx=cos(s.heading),fy=sin(s.heading),sg=Math.sign(fx)||1;
  s.F=[fx,fy];
  s.U=[sg*fy,-sg*fx];
  s.axialMeta=chainMeta(s.axial);
  s.axialSeg=s.axial.slice(0,-1).map((a,i)=>{
    const dx=s.axial[i+1][0]-a[0],dy=s.axial[i+1][1]-a[1],l=hypot(dx,dy)||1;
    const tx=dx/l,ty=dy/l;
    return [tx,ty,-ty,tx];
  });
  if(s.torso){
    s.torsoMeta=chainMeta(s.torso);
    s.neckMeta=chainMeta(s.neckChain);
    s.tailMeta=chainMeta(s.tailChain);
    s.tailRootBind=bindChain(s.tailChain[0][0],s.tailChain[0][1],s.axial);
    s.legMetas=s.legChains.map(c=>chainMeta(c));
    s.legRootBinds=s.legChains.map(c=>bindChain(c[0][0],c[0][1],s.axial));
  }
  if(!s.torso && s.tailChain) s.tailRootBind=bindChain(...s.tailChain[0],s.axial);
  if(s.streamers){
    s.streamerMetas=s.streamers.map(c=>chainMeta(c));
    s.streamerRootBinds=s.streamers.map(c=>bindChain(c[0][0],c[0][1],s.axial));
  }
  s.wingShoulderBinds=s.wings.map(W=>bindChain(W[0][0],W[0][1],s.axial));
  s.wingMeta=s.wings.map((W,i)=>{
    const R0=W[0],T0=W[3],dx=T0[0]-R0[0],dy=T0[1]-R0[1],L0=hypot(dx,dy)||1;
    const e0=[dx/L0,dy/L0];
    const nRaw=[-e0[1],e0[0]];
    const leadSign=(s.F[0]*nRaw[0]+s.F[1]*nRaw[1])>=0?1:-1;
    const n0=[nRaw[0]*leadSign,nRaw[1]*leadSign];
    const sk=W.map(pt=>((pt[0]-R0[0])*e0[0]+(pt[1]-R0[1])*e0[1])/L0);
    sk[0]=0;sk[3]=1;
    const hk=W.map(pt=>(pt[0]-R0[0])*n0[0]+(pt[1]-R0[1])*n0[1]);
    hk[0]=0;hk[3]=0;
    const hm=hermiteSlopes(sk,hk);
    return {R0,T0,L0,e0,n0,leadSign,sk,hk,hm,side:i?1:-1};
  });

  function bind(x,y,part){
    const v={x,y,part,scan:part==='scan'};

    const bindAx=()=>{
      v.ax=bindChain(x,y,s.axial);
      const uAx=v.ax[0]+v.ax[1];
      const seg=s.axialSeg[v.ax[0]];
      v.axTx=seg[0];v.axTy=seg[1];v.axNx=seg[2];v.axNy=seg[3];
      if(!s.scanProfile){
        const along=(x-s.occiput[0])*s.F[0]+(y-s.occiput[1])*s.F[1];
        v.skullBlend=smooth(-18,0,along);
        v.chestMask=1-v.skullBlend;
      }else if(s.torso){
        // Smooth 2D transition across nape/throat (no vertical shear cliff at x=381);
        // strictly 1.0 on eye (397,225) and entire bill (405..453).
        v.skullBlend=Math.max(smooth(12.6,14.85,uAx),smooth(372,392,x));
        v.chestMask=smooth(1.0,2.4,uAx)*smooth(5.4,4.1,uAx);
      }else{
        // Strictly 1.0 on eye (143,309) and entire bill (134..106), smooth across throat.
        v.skullBlend=Math.max(smooth(1.35,.05,uAx),smooth(166,146,x));
        v.chestMask=smooth(1.6,2.7,uAx)*smooth(5.8,4.4,uAx);
      }
    };
    if(!v.scan){
      v.w=[+(part==='wing0'),+(part==='wing1')];
      if(part==='wing0'||part==='wing1'){
        const wi=part==='wing1'?1:0,m=s.wingMeta[wi];
        const dx=x-m.R0[0],dy=y-m.R0[1];
        v.wi=wi;
        v.ws=(dx*m.e0[0]+dy*m.e0[1])/m.L0;
        v.wv=(dx*m.n0[0]+dy*m.n0[1])-evalHermite(m.sk,m.hk,m.hm,v.ws);
      }else if(part==='tail'){
        if(s.streamers){
          v.st0=bindChain(x,y,s.streamers[0]);
          v.st1=bindChain(x,y,s.streamers[1]);
          v.stAlpha=smooth(-16,16,(x-258)*.561+(y-259)*.828);
        }else{
          v.tailBind=bindChain(x,y,s.tailChain);
          v.tailU=(v.tailBind[0]+v.tailBind[1])/(s.tailChain.length-1);
        }
      }else if(part==='leg0'||part==='leg1'){
        const li=part==='leg1'?1:0;
        v.legIdx=li;
        v.legBind=bindChain(x,y,s.legChains[li]);
        v.toeRig=smooth(1.82,2.02,v.legBind[0]+v.legBind[1]);
      }else if(part==='jawUpper'||part==='jawLower'){
        v.jaw=part==='jawUpper'?1:-1;
      }else{
        bindAx();
      }
    }else{
      bindAx();
      if(!s.scanProfile){
        v.w=s.wings.map((_,i)=>s.wingMasks?.[i]?.(x,y)??0);
      }else if(!s.torso){
        const upper=smooth(285,224,y)*smooth(286,243,x);
        const lower=smooth(273,329,y)*smooth(172,220,x);
        v.w=[upper,lower];
        const dx=x-258,dy=y-259;
        const tailS=dx*.828-dy*.561,tailD=dx*.561+dy*.828;
        v.tailMask=smooth(18,66,tailS)*smooth(304,248,y)*(1-upper*.85)*(1-lower*.85);
        v.st0=bindChain(x,y,s.streamers[0]);
        v.st1=bindChain(x,y,s.streamers[1]);
        v.stAlpha=smooth(-16,16,tailD);
      }else{
        const wingEdgeX=295+(276-y)*.80;
        const wing=smooth(301,212,y)*smooth(wingEdgeX+24,wingEdgeX-24,x);
        const far=smooth(-22,22,x-(235+(y-201)*.36));
        v.w=[wing*far,wing*(1-far)];
        const legSep=y-(322+(206-x)*.42);
        v.tailMask=smooth(206,154,x)*smooth(284,306,y)*smooth(14,-14,legSep)*(1-wing*.85);
        v.legMask=smooth(-10,18,legSep)*smooth(266,212,x)*(1-wing*.85);
        v.legFar=smooth(-14,16,(x-212)+(y-334)*.62);
        v.legBind0=bindChain(x,y,s.legChains[0]);
        v.legBind1=bindChain(x,y,s.legChains[1]);
        v.toeRig0=smooth(1.82,2.02,v.legBind0[0]+v.legBind0[1]);
        v.toeRig1=smooth(1.82,2.02,v.legBind1[0]+v.legBind1[1]);
        v.tailBind=bindChain(x,y,s.tailChain);
        v.tailU=(v.tailBind[0]+v.tailBind[1])/(s.tailChain.length-1);
      }
    }
    return v;
  }

  function pose(p,extra){
    const {t,mode,lag,gaze,flex,turn,dart,amp}=p;
    const swift=!s.torso,aero=s.aero,isRest=mode==='rest';
    const dir=Math.sign(s.F[0])||1;
    const flexEff=isRest?0:clamp(flex,.35,1.5);
    const phase=extra?.wingPhase??(t*aero.omega*(mode==='flit'?1.65:1)+.55*dart);
    const flare=isRest?0:clamp(extra?.flare||0,0,1.25);
    const inPearl=mode==='pearl';
    // Intermittent flap-and-glide cadence in ambient
    p.perched=mode==='perch';
    const glideGate=isRest||p.perched?0:mode==='ambient'
      ?(swift?(.14+.86*smooth(-.58,.16,cos(t*aero.glideFreq))):(.16+.84*smooth(-.48,.24,cos(t*aero.glideFreq))))
      :mode==='glide'?.14:mode==='breathe'?.08:1;
    const sf=(swift&&!isRest&&!p.perched&&extra?.swallowFlight)?extra.swallowFlight:null;
    const sfBrake=sf?clamp(sf.brake??0,0,1):0;
    const powerAmb=isRest||p.perched?0:clamp(amp*glideGate*(.66+.36*flex)+flare*.26,.06,1.24);
    const power=sf&&Number.isFinite(sf.power)?clamp(sf.power,.04,1.24):powerAmb;
    // Flare is a narrow Gaussian around contact. Spread the braking
    // stroke over the approach and departure without resetting phase.
    const brake=sf?Math.max(Math.sqrt(clamp(flare)),sfBrake):Math.sqrt(clamp(flare));
    const beat=clamp(power*(swift?1:1.12),0,1.08);
    const coastAmb=mix(1-smooth(.12,.84,beat),1,brake);
    const coast=sf&&Number.isFinite(sf.coast)?clamp(sf.coast,0,1):coastAmb;
    const wingBeat=sf?clamp(beat*(1-.82*coast)*(1-.70*sfBrake),0,1.08):beat*(1-.94*brake);
    const cf=(!swift&&!isRest&&!p.perched&&extra?.craneFlight&&extra.craneFlight.weight>1e-4)?extra.craneFlight:null;
    const cfW=cf?clamp(cf.weight,0,1):0;
    const cfBrake=cf?clamp(cf.brake??0,0,1):0;
    const cfTuck=cf?clamp(cf.tuck??0,0,1):0;
    const cfPress=cf?clamp(cf.press??0,0,1):0;
    const cfReach=cf?clamp(cf.reach??0,0,1):0;
    const cfSecPhase=cf&&Number.isFinite(cf.secPhase)?cf.secPhase:phase;
    const bank=isRest?0:clamp((turn*.74+.18*sin(phase*.35)+(extra?.bank||0))*flexEff,-1.2,1.2);
    const bankBeta=clamp(bank*.13,-.15,.15);
    const climbIn=isRest?0:clamp(extra?.climb||0,-1,1);
    const tiltZAmb=clamp(flare*.14+climbIn*.10,-.14,.14);
    const tiltZStaged=clamp(.10*climbIn+.10*cfBrake,-.16,.16);
    const tiltZ=cf?mix(tiltZAmb,tiltZStaged,cfW):tiltZAmb;
    const gX=isRest?0:gaze[0],gY=isRest?0:gaze[1];
    const beatPitch=isRest?0:-dir*(swift?.105:.085)*power*sin(phase-.45);
    const glidePitch=isRest?0:-dir*(swift?.048:.068)*sin(t*(swift?1.25:.92))*flexEff;
    const flarePitch=isRest?0:-dir*(swift?.135:.125)*flare;
    const climbPitch=isRest?0:-dir*(swift?.075:.065)*climbIn;
    const bodyPitchAmb=clamp(beatPitch+glidePitch+flarePitch+climbPitch,-.34,.34);
    const bodyPitchStaged=clamp(-dir*.032*sin(cfSecPhase-.45),-.035,.035);
    const bodyPitch=cf?mix(bodyPitchAmb,bodyPitchStaged,cfW):bodyPitchAmb;
    const heave=(isRest||inPearl)?0:-(swift?8.5:15.5)*power*cos(phase-.55);
    const catchSnap=isRest?0:(extra?.catchSnap||0)*(swift?-.20:.18);
    const gapeLift=isRest?0:clamp(extra?.gapeLift||0,0,1.35);
    const catchRecoil=isRest?0:clamp(extra?.catchRecoil||0,-.5,1.5);
    const catchRecoilPos=Math.max(0,catchRecoil);
    if(isRest){p.breathe=0;p.turn=0;p.amp=0;p.dart=0}
    p.rest=isRest;p.wingPhase=phase;p.power=power;p.flare=flare;p.bank=bank;
    p.bodyPitch=bodyPitch;p.beatPitch=beatPitch;p.heave=heave;
    p.beakOpen=isRest?0:clamp(extra?.beakOpen||0,0,1);
    p.gapeLift=gapeLift;p.catchRecoil=catchRecoil;
    // Anatomically asymmetric rigid jaw kinesis: ~76-78% lower mandibular drop, ~22-24% subtle upper prokinesis
    const defaultUpRad=p.beakOpen*(swift?12.5*RAD:10.5*RAD);
    const defaultLoRad=p.beakOpen*(swift?40*RAD:33*RAD);
    const upRad=isRest?0:clamp(Number.isFinite(extra?.jawUpperRad)?extra.jawUpperRad:defaultUpRad,0,16*RAD);
    const loRad=isRest?0:clamp(Number.isFinite(extra?.jawLowerRad)?extra.jawLowerRad:defaultLoRad,0,48*RAD);
    p.jawUpperAng=-dir*upRad;
    p.jawLowerAng=dir*loRad;
    p.scanLambda=1;
    const tailFanAmb=isRest?0:.18*(flare+.35*Math.max(0,sin(phase-.6))*power);
    const tailFanStaged=isRest?0:(.16*cfBrake+.05*cfPress-.035*cfTuck);
    p.tailFanGain=cf?mix(tailFanAmb,tailFanStaged,cfW):tailFanAmb;

    if(!swift){
      // Crane: sleek streamlined flight posture (un-hunches rest shoulder/neck dip during flight),
      // fluid head-to-tail traveling spine wave, gracefully extended S-neck & poised level skull.
      const tm=s.torsoMeta,nm=s.neckMeta,aIdx=s.anchorIdx;
      const flightAng=-.34;
      const streamline=isRest?0:(mode==='glide'?.54:mode==='dart'?.58:mode==='breathe'?.24:.42)*clamp(flexEff,.45,1.15);
      const torsoLive=new Array(s.torso.length);
      torsoLive[aIdx]=s.torso[aIdx].slice();
      for(let i=aIdx+1;i<s.torso.length;i++){
        const uF=(i-aIdx)/(s.torso.length-1-aIdx);
        // Relax the rest chest dip toward the sleek flight axis + traveling wave (no hunchback arch!)
        const relax=streamline*.34*uF*wrap(flightAng-tm.restAng[i]);
        const waveAmb=flexEff*(.11*power*uF*sin(phase-.45-.55*uF)+.075*bank*uF*uF+.045*sin(t*1.12)*uF);
        const waveStaged=.028*uF*sin(cfSecPhase-.20)+.036*cfBrake*uF-.018*cfPress*uF;
        const wave=cf?mix(waveAmb,waveStaged,cfW):waveAmb;
        const th=tm.restAng[i]+bodyPitch+relax+wave,l=tm.segLen[i];
        torsoLive[i]=[torsoLive[i-1][0]+l*cos(th),torsoLive[i-1][1]+l*sin(th)];
      }
      for(let i=aIdx-1;i>=0;i--){
        const uB=(aIdx-i)/aIdx;
        const relax=streamline*.22*uB*wrap(flightAng-tm.restAng[i+1]);
        // Continuous traveling wave (same sign with lag, NOT opposite-sign hunching!)
        const waveAmb=flexEff*(.13*power*uB*sin(phase-.95-.70*uB)+.085*bank*uB*uB+.050*sin(t*1.12-.7)*uB);
        const waveStaged=.032*uB*sin(cfSecPhase-.75)-.022*cfBrake*uB;
        const wave=cf?mix(waveAmb,waveStaged,cfW):waveAmb;
        const th=tm.restAng[i+1]+PI+bodyPitch+relax+wave,l=tm.segLen[i+1];
        torsoLive[i]=[torsoLive[i+1][0]+l*cos(th),torsoLive[i+1][1]+l*sin(th)];
      }
      const chestRoot=torsoLive[torsoLive.length-1];
      const chestPrev=torsoLive[torsoLive.length-2];
      const chestAng=isRest?0:wrap(atan2(chestRoot[1]-chestPrev[1],chestRoot[0]-chestPrev[0])-tm.restAng[torsoLive.length-1]);
      const torsoAxisAng=atan2(chestRoot[1]-torsoLive[0][1],chestRoot[0]-torsoLive[0][0]);
      p.torsoAxisAng=torsoAxisAng;
      const restBillAngle=atan2(s.beak.tip[1]-s.beak.root[1],s.beak.tip[0]-s.beak.root[0]);
      const hasBillRel=cf&&cf.billRelTorso!=null&&Number.isFinite(cf.billRelTorso);
      const hasBillAim=cf&&(hasBillRel||(cf.billLocalTarget!=null&&Number.isFinite(cf.billLocalTarget)));
      const billAimW=cf?clamp(cf.billAimWeight??0,0,1):0;
      const resolvedBillLocal=hasBillRel?wrap(torsoAxisAng+cf.billRelTorso):hasBillAim?cf.billLocalTarget:torsoAxisAng;
      const aimLocal=resolvedBillLocal;
      const neckTargetAng=mix(torsoAxisAng,aimLocal,.58*billAimW);
      // Gracefully extended flying crane neck: straightens out the deep U-scoop while keeping a living,
      // buoyant wave and horizon-poised head.
      const neckTipAng=isRest?0:clamp(
        -.18*beatPitch+.48*climbPitch+.25*flare
        +flexEff*(.14*bank+.15*sin(t*1.04)+gY*.24)
        -(extra?.head||0)*.72+catchSnap*.75,
        -.38,.38);
      const neckSweep=isRest?0:clamp(
        flexEff*(-.15*power*sin(phase-.20)+.13*sin(t*.88)+.08*bank+gY*.2)+.25*flare,
        -.46,.46);
      const sCoil=isRest?0:clamp(
        flexEff*(.12*power*sin(phase-.85)+.09*sin(t*1.18)+.05*bank)+.09*flare,
        -.38,.38);
      const neckLive=[chestRoot.slice()];
      let prevDA=chestAng;
      for(let i=1;i<s.neckChain.length;i++){
        const u=i/(s.neckChain.length-1);
        const neckStraightAmb=isRest?0:streamline*smooth(0,.32,u)*(.44+.16*sin(PI*u))*wrap((flightAng-.03)-nm.restAng[i]);
        const dAAmb=isRest?0:(
          neckStraightAmb
          +mix(chestAng,neckTipAng,smooth(0,1,u))
          +neckSweep*sin(PI*u)
          +sCoil*sin(2*PI*u)
        );
        const reachStraight=mix(.56,.96,cfReach)*smooth(0,.22,u);
        const bendDamp=1-.74*cfReach;
        const neckAimU=mix(torsoAxisAng,aimLocal,mix(.42,.66,smooth(.30,1,u))*billAimW);
        const dAStaged=isRest?0:(
          reachStraight*wrap(neckAimU-nm.restAng[i])
          +chestAng*(1-smooth(0,.42,u))
          +bendDamp*(.045*sin(PI*u)*(cfBrake-.45*cfTuck)+.022*sin(2*PI*u)*sin(cfSecPhase-.55))
        );
        let dA=cf?mix(dAAmb,dAStaged,cfW):dAAmb;
        if(!isRest&&Math.abs(catchRecoil)>1e-4) dA+=-dir*catchRecoil*.068*sin(PI*u);
        if(!isRest) dA=prevDA+clamp(dA-prevDA,-.22,.22);
        prevDA=dA;
        const th=nm.restAng[i]+dA,l=nm.segLen[i]*(isRest?1:(1-.038*catchRecoilPos*sin(PI*u)));
        neckLive.push([neckLive[i-1][0]+l*cos(th),neckLive[i-1][1]+l*sin(th)]);
      }
      const axialLive=[...torsoLive,...neckLive.slice(1)];
      p.axialLive=axialLive;
      p.torsoLive=torsoLive;
      p.neckLive=neckLive;
      p.axialMat=frames(s.axial,axialLive);
      p.liveOcciput=neckLive[neckLive.length-1];
      // Rigid skull glides level on the horizon with subtle independent gaze/catch response
      const headPoise=isRest?0:clamp(
        -.22*beatPitch+.52*climbPitch+.23*flare
        +flexEff*(.10*bank+.09*sin(t*1.25)+gY*.22)
        -(extra?.head||0)*.78+catchSnap*.85,
        -.36,.36);
      const skullAngAmb=isRest?0:clamp(mix(prevDA,headPoise,.62),-.42,.42);
      const poiseSkullStaged=clamp(wrap(torsoAxisAng-restBillAngle)+.05*cfBrake,-.46,.46);
      const targetSkullStaged=hasBillAim?clamp(wrap(resolvedBillLocal-restBillAngle),-.65,.65):poiseSkullStaged;
      let skullStaged=mix(poiseSkullStaged,targetSkullStaged,billAimW);
      skullStaged=clamp(skullStaged,prevDA-.52,prevDA+.52);
      const skullOral=isRest?0:(-dir*gapeLift*.045+dir*catchRecoil*.068);
      const skullAng=isRest?0:clamp((cf?mix(skullAngAmb,skullStaged,cfW):skullAngAmb)+skullOral,-.72,.72);
      p.skullAng=skullAng;
      p.head=skullAng;
      // Articulated crane tail fan
      const tFr=skinFrame(p.axialMat,s.tailRootBind);
      const tRoot=skin(s.tailChain[0][0],s.tailChain[0][1],p.axialMat,s.tailRootBind);
      const tailLive=[tRoot];
      for(let i=1;i<s.tailChain.length;i++){
        const u=i/(s.tailChain.length-1);
        const dAAmb=tFr[0]+flexEff*(.13*p.turn*u+.16*power*u*sin(phase-1.15)+.09*bank*u+.08*sin(t*1.2)*u-.14*flare*u);
        const dAStaged=tFr[0]+clamp(.07*bank*u+.045*sin(cfSecPhase-1.1)*u-.06*cfBrake*u,-.09,.09);
        const dA=cf?mix(dAAmb,dAStaged,cfW):dAAmb;
        const th=s.tailMeta.restAng[i]+dA,l=s.tailMeta.segLen[i];
        tailLive.push([tailLive[i-1][0]+l*cos(th),tailLive[i-1][1]+l*sin(th)]);
      }
      p.tailLive=tailLive;
      p.tailMat=frames(s.tailChain,tailLive);
      // Two articulated 3-joint trailing legs: aerodynamic hip/knee flexion wave, flare tuck, delayed ankle/toe droop
      // Procedural layers align cleanly behind the live torso axis; single-sheet scan stays coherent without pinching.
      p.legLives=[];p.legMats=[];p.legToeAngs=[];
      p.legLivesScan=[];p.legMatsScan=[];p.legToeAngsScan=[];
      const buildCraneLeg=(k,delayK,scissorK,alignToTorso)=>{
        const lm=s.legMetas[k],lFr=skinFrame(p.axialMat,s.legRootBinds[k]);
        const hip=skin(s.legChains[k][0][0],s.legChains[k][0][1],p.axialMat,s.legRootBinds[k]);
        const legL=[hip];
        let lastDA=0;
        const slowDrift=sin(t*.92-delayK);
        const hipDAAmb=isRest?0:lFr[0]*.85+.13+flexEff*(
          .09*power*sin(phase-.85-delayK)+.035*flare+.06*bank+.055*slowDrift+scissorK
        );
        const kneeBendAmb=isRest?0:flexEff*(
          .115*power*sin(phase-1.45-delayK)-.19*flare+.075*sin(t*1.05-delayK)+scissorK*.45
        );
        const ankleLagAmb=isRest?0:flexEff*(
          .105*power*sin(phase-2.05-delayK)-.09*flare+.06*sin(t*1.12-.6-delayK)
        );
        const hipDAStaged=isRest?0:lFr[0]*.65+.03*sin(cfSecPhase-.9-delayK)+scissorK;
        const kneeBendStaged=isRest?0:.04*sin(cfSecPhase-1.45-delayK)-.06*cfBrake+.03*cfPress;
        const ankleLagStaged=isRest?0:.055*sin(cfSecPhase-2.0-delayK)-.04*cfBrake;
        const hipDA=(cf&&alignToTorso)?mix(hipDAAmb,hipDAStaged,cfW):hipDAAmb;
        const kneeBend=(cf&&alignToTorso)?mix(kneeBendAmb,kneeBendStaged,cfW):kneeBendAmb;
        const ankleLag=(cf&&alignToTorso)?mix(ankleLagAmb,ankleLagStaged,cfW):ankleLagAmb;
        const jointDAs=[0,hipDA,hipDA+kneeBend,hipDA+kneeBend+ankleLag];
        for(let j=1;j<s.legChains[k].length;j++){
          const dA=isRest?0:clamp(jointDAs[j],-.68,.56);
          const th=lm.restAng[j]+dA,l=lm.segLen[j];
          legL.push([legL[j-1][0]+l*cos(th),legL[j-1][1]+l*sin(th)]);
          lastDA=dA;
        }
        if(alignToTorso&&!isRest&&!p.perched){
          const toe=legL[legL.length-1];
          const liveLegAxis=atan2(hip[1]-toe[1],hip[0]-toe[0]);
          const sideSign=k===0?-1:1;
          const legDrag=cf&&Number.isFinite(cf.legDragRad)?clamp(cf.legDragRad,-.035,.035):0;
          const lagAng=cf
            ?clamp(-.05*cfBrake+.04*cfPress+.028*sin(cfSecPhase-1.05-delayK)+legDrag,-.10,.10)
            :clamp(.045*power*sin(phase-1.15-delayK),-.08,.08);
          const targetLegAxis=torsoAxisAng+lagAng+sideSign*(1.8*RAD);
          const alignRot=wrap(targetLegAxis-liveLegAxis);
          for(let j=1;j<legL.length;j++){
            legL[j]=rotate(legL[j][0],legL[j][1],hip,alignRot);
          }
          lastDA=wrap(lastDA+alignRot);
        }
        return {legL,mat:frames(s.legChains[k],legL),lastDA};
      };
      for(let k=0;k<2;k++){
        const sideSign=k===0?-1:1;
        const scissor=sideSign*(.022*sin(t*1.18)+.018*bank);
        const proc=buildCraneLeg(k,k===0?.24:0,scissor,true);
        p.legLives.push(proc.legL);p.legMats.push(proc.mat);p.legToeAngs.push(proc.lastDA);
        // Coherent non-crossing pair for single-sheet scan (keeps full 3-joint hip/knee/ankle bend!)
        const spreadOut=sideSign*Math.max(0,.035*power*sin(phase-.9)+.03*Math.abs(bank));
        const sc=buildCraneLeg(k,0,spreadOut,false);
        p.legLivesScan.push(sc.legL);p.legMatsScan.push(sc.mat);p.legToeAngsScan.push(sc.lastDA);
      }
    }else{
      // Swallow: agile shoulder-anchored flexing torso + expressive cervical neck + rigid skull + dynamic forked streamers
      const am=s.axialMeta,aIdx=s.anchorIdx;
      const glideSway=isRest?0:sin(t*1.25)*(sf?.12:.45);
      const bankEff=isRest?0:clamp(bank+(sf?.15*(sf.bank||0):0)+glideSway*flexEff,-1.35,1.35);
      const axialLive=new Array(s.axial.length);
      axialLive[aIdx]=s.axial[aIdx].slice();
      for(let i=aIdx+1;i<s.axial.length;i++){
        const u=(i-aIdx)/(s.axial.length-1-aIdx);
        const dA=bodyPitch+flexEff*(.16*wingBeat*u*sin(phase-.55-1.10*u)+.14*bankEff*u*u+.06*flare*u);
        const th=am.restAng[i]+dA,l=am.segLen[i];
        axialLive[i]=[axialLive[i-1][0]+l*cos(th),axialLive[i-1][1]+l*sin(th)];
      }
      // Keep the short neck and bill aimed into the dive while the
      // shoulders rise and the fork opens for the catch.
      const neckDelta=isRest?0:clamp(
        .35*beatPitch+glidePitch+.95*climbPitch-.11*flare
        +flexEff*(.14*bankEff-.20*gY+.08*gX+.125*wingBeat*sin(phase-.95)+.08*sin(t*1.45)*(sf?.45:1))
        +dir*catchRecoil*.095,
        -.54,.54);
      for(let i=aIdx-1;i>=0;i--){
        const uF=(aIdx-i)/aIdx;
        const dA=mix(bodyPitch,neckDelta,uF);
        const th=am.restAng[i+1]+PI+dA,l=am.segLen[i+1]*(isRest?1:(1-.032*catchRecoilPos*uF));
        axialLive[i]=[axialLive[i+1][0]+l*cos(th),axialLive[i+1][1]+l*sin(th)];
      }
      p.axialLive=axialLive;
      p.axialMat=frames(s.axial,axialLive);
      p.liveOcciput=axialLive[0];
      const skullOral=isRest?0:(-dir*gapeLift*.055+dir*catchRecoil*.095);
      const skullAng=isRest?0:clamp(
        .18*beatPitch+glidePitch+.85*climbPitch+.12*bankEff*flexEff
        -.24*gY*flexEff+.09*gX*flexEff+.11*wingBeat*sin(phase-.95)*flexEff+.08*sin(t*1.45)*flexEff*(sf?.45:1)
        -(extra?.head||0)*.88+catchSnap+skullOral,-.64,.64);
      p.skullAng=skullAng;
      p.head=skullAng;
      // Two independent 10-link forked tail streamers: continuous rudder sweep + dynamic scissor flare/tuck + whip wave
      const sfRudder=sf&&Number.isFinite(sf.rudder)?sf.rudder:0;
      const sfSpread=sf&&Number.isFinite(sf.tailSpread)?sf.tailSpread:0;
      const sfLag=sf&&Number.isFinite(sf.streamerLag)?clamp(sf.streamerLag,-.24,.24):0;
      const rudder=isRest?0:clamp((.17*p.turn+.13*glideSway+.08*lag+sfRudder)*flexEff,-.45,.45);
      const spread=isRest?0:clamp((.12*(1-clamp(power,0,1))+.19*flare+.14*catchRecoilPos+.11*Math.abs(bankEff)+.06*sin(t*1.3)*(sf?.4:1)+sfSpread)*(.55+.45*flexEff),-.03,.52);
      p.rudder=rudder;p.tailSpread=spread;
      p.streamerLives=[];p.streamerMats=[];
      for(let k=0;k<(s.streamers?.length??0);k++){
        const sm=s.streamerMetas[k],sigma=k===0?-1:1;
        const sFr=skinFrame(p.axialMat,s.streamerRootBinds[k]);
        const sRoot=skin(s.streamers[k][0][0],s.streamers[k][0][1],p.axialMat,s.streamerRootBinds[k]);
        const stL=[sRoot];
        for(let i=1;i<s.streamers[k].length;i++){
          const u=i/(s.streamers[k].length-1);
          const dA=isRest?0:sFr[0]
            +smooth(0,.38,u)*rudder
            +sigma*smooth(.08,.80,u)*spread
            +u*u*sfLag
            +flexEff*(.19*wingBeat*u*u*sin(phase-.55-1.95*u)+sigma*.08*bankEff*u*u+.085*u*u*sin(t*2.1-u*2.4-k*.9)*(sf?.55:1));
          const th=sm.restAng[i]+dA,l=sm.segLen[i];
          stL.push([stL[i-1][0]+l*cos(th),stL[i-1][1]+l*sin(th)]);
        }
        p.streamerLives.push(stL);
        p.streamerMats.push(frames(s.streamers[k],stL));
      }
    }
    if(swift && s.tailChain){
      const root=s.tailChain[0], live=skin(...root,p.axialMat,s.tailRootBind);
      const angle=skinFrame(p.axialMat,s.tailRootBind)[0]+p.rudder;
      p.tailLive=s.tailChain.map(([x,y])=>rotate(x-root[0]+live[0],y-root[1]+live[1],live,angle));
      p.tailMat=frames(s.tailChain,p.tailLive);
    }
    // Scan-safe flap signals derived from the same continuous phase
    const scanEff=isRest?0:clamp(power*.82,0,.92)*(1-.94*brake);
    // The painted crane already has both wings raised. Its outward
    // scan rotation belongs on the downstroke.
    const scanBeat=swift?scanEff:-scanEff;
    p.scanFlap=cos(phase)*scanBeat;
    p.scanMid=cos(phase-.32)*scanBeat;
    p.scanTip=cos(phase-.64)*scanBeat;
    p.scanFold=smooth(0,.85,-sin(phase))*scanEff;
    p.flap=cos(phase)*power;
    // Wings stay locked to the live flexing torso
    p.liveShoulders=s.wings.map((W,i)=>skin(W[0][0],W[0][1],p.axialMat,s.wingShoulderBinds[i]));
    p.shoulderAngs=s.wings.map((_,i)=>skinFrame(p.axialMat,s.wingShoulderBinds[i])[0]);
    p.wing3D=[0,1].map(i=>solveBirdWing3D(s,i?1:-1,phase,wingBeat,coast,bankBeta,tiltZ,flare,p.liveShoulders[i],p.shoulderAngs[i],cf,sf));
    // Preserve p.lines[0] and p.lines[1] as the two wing chains
    for(let i=0;i<2;i++) p.lines.push(isRest?s.wings[i]:p.perched?s.wings[i].map(q=>foldedWing(p,i,...q)):p.wing3D[i].P2D);
    const eyeR=rotate(s.eye[0]-s.occiput[0],s.eye[1]-s.occiput[1],[0,0],p.skullAng);
    const tipR=rotate(s.beak.tip[0]-s.occiput[0],s.beak.tip[1]-s.occiput[1],[0,0],p.skullAng);
    const liveEye=[p.liveOcciput[0]+eyeR[0],p.liveOcciput[1]+eyeR[1]];
    const liveTip=[p.liveOcciput[0]+tipR[0],p.liveOcciput[1]+tipR[1]];
    if(!swift){
      p.lines.push([...p.axialLive,liveEye,liveTip]);
      p.lines.push(p.tailLive);
      p.lines.push(p.legLives[0],p.legLives[1]);
    }else{
      p.lines.push([liveTip,liveEye,...p.axialLive]);
      p.lines.push(...p.streamerLives);
      if(p.tailLive) p.lines.push(p.tailLive);
    }
  }

  function foldedWing(p,i,x,y){
    const m=s.wingMeta[i],root=p.liveShoulders[i];
    const fold=s.foldAngle?.[i]??wrap(s.heading+PI-atan2(m.e0[1],m.e0[0]));
    return rotate(root[0]+.56*(x-m.R0[0]),root[1]+.56*(y-m.R0[1]),root,fold+p.bodyPitch);
  }

  function deform(p,v){
    const {x,y}=v;
    if(!v.scan){
      if(v.wi!==undefined){
        if(p.perched) return foldedWing(p,v.wi,x,y);
        return wingPoint3D(p,v);
      }
      if(v.part==='tail'){
        if(s.streamers){
          const q0=skin(x,y,p.streamerMats[0],v.st0);
          const q1=skin(x,y,p.streamerMats[1],v.st1);
          return [mix(q0[0],q1[0],v.stAlpha),mix(q0[1],q1[1],v.stAlpha)];
        }
        const q=skin(x,y,p.tailMat,v.tailBind);
        const fanGain=p.tailFanGain??(.18*(p.flare+.35*Math.max(0,sin(p.wingPhase-.6))*p.power));
        if(Math.abs(fanGain)>1e-4){
          const [ti,tt]=v.tailBind,tl=p.tailLive;
          const cx=mix(tl[ti][0],tl[ti+1][0],tt),cy=mix(tl[ti][1],tl[ti+1][1],tt);
          const tx=tl[ti+1][0]-tl[ti][0],ty=tl[ti+1][1]-tl[ti][1],ll=hypot(tx,ty)||1;
          const nx=-ty/ll,ny=tx/ll,lat=(q[0]-cx)*nx+(q[1]-cy)*ny;
          const sg=fanGain*smooth(.12,.9,v.tailU);
          return [q[0]+nx*lat*sg,q[1]+ny*lat*sg];
        }
        return q;
      }
      if(v.legIdx!==undefined){
        return craneLegPt(p,v.legIdx,x,y,v.legBind,v.toeRig);
      }
      if(v.jaw){
        const h=v.jaw>0
          ?(s.beak?.hingeUpper??s.beak?.root??s.occiput)
          :(s.beak?.hingeLower??s.beak?.root??s.occiput);
        const jAng=v.jaw>0?(p.jawUpperAng||0):(p.jawLowerAng||0);
        const jr=jAng?rotate(x-h[0],y-h[1],[0,0],jAng):[x-h[0],y-h[1]];
        const sr=rotate(h[0]+jr[0]-s.occiput[0],h[1]+jr[1]-s.occiput[1],[0,0],p.skullAng);
        return [p.liveOcciput[0]+sr[0],p.liveOcciput[1]+sr[1]];
      }
      // Body + connected neck + smooth transition to rigid skull child
      const qAx=v.skullBlend>=1?null:birdAxialSkinPt(p,v,1);
      if(v.skullBlend<=0) return qAx;
      const sr=rotate(x-s.occiput[0],y-s.occiput[1],[0,0],p.skullAng);
      const qSk=[p.liveOcciput[0]+sr[0],p.liveOcciput[1]+sr[1]];
      return v.skullBlend>=1?qSk:[mix(qAx[0],qSk[0],v.skullBlend),mix(qAx[1],qSk[1],v.skullBlend)];
    }
    // 03 Mesh-rigged scan: partition-of-unity displacement closely tracking live articulated rig
    const qTorso=birdTorsoRigidPt(p,x,y,.92);
    const qAxFull=birdAxialSkinPt(p,v,.92);
    const qAxScan=[mix(qTorso[0],qAxFull[0],.92),mix(qTorso[1],qAxFull[1],.92)];
    let qBody=qAxScan;
    if(v.skullBlend>0){
      const occT=birdTorsoRigidPt(p,s.occiput[0],s.occiput[1],.92);
      const occS=[mix(occT[0],p.liveOcciput[0],.94),mix(occT[1],p.liveOcciput[1],.94)];
      const angS=mix(p.bodyPitch*.92,p.skullAng,.94);
      const sr=rotate(x-s.occiput[0],y-s.occiput[1],[0,0],angS);
      const qSk=[occS[0]+sr[0],occS[1]+sr[1]];
      qBody=v.skullBlend>=1?qSk:[mix(qAxScan[0],qSk[0],v.skullBlend),mix(qAxScan[1],qSk[1],v.skullBlend)];
    }
    let dx=0,dy=0,wSum=0;
    if(v.tailMask>0){
      let qTail;
      if(!s.torso){
        const q0=skin(x,y,p.streamerMats[0],v.st0);
        const q1=skin(x,y,p.streamerMats[1],v.st1);
        const qF=[mix(q0[0],q1[0],v.stAlpha),mix(q0[1],q1[1],v.stAlpha)];
        qTail=[mix(qBody[0],qF[0],.88),mix(qBody[1],qF[1],.88)];
      }else{
        const qF=skin(x,y,p.tailMat,v.tailBind);
        qTail=[mix(qBody[0],qF[0],.90),mix(qBody[1],qF[1],.90)];
      }
      dx+=(qTail[0]-qBody[0])*v.tailMask;dy+=(qTail[1]-qBody[1])*v.tailMask;wSum+=v.tailMask;
    }
    if(v.legMask>0){
      const q0=craneLegPt(p,0,x,y,v.legBind0,v.toeRig0,true);
      const q1=craneLegPt(p,1,x,y,v.legBind1,v.toeRig1,true);
      const qF=[mix(q1[0],q0[0],v.legFar),mix(q1[1],q0[1],v.legFar)];
      const qLeg=[mix(qBody[0],qF[0],.94),mix(qBody[1],qF[1],.94)];
      dx+=(qLeg[0]-qBody[0])*v.legMask;dy+=(qLeg[1]-qBody[1])*v.legMask;wSum+=v.legMask;
    }
    for(let i=0;i<2;i++){
      const wi=v.w[i];
      if(wi>0){
        const qw=wingPointScan(p,i,x,y);
        const qWing=birdTorsoRigidPt(p,qw[0],qw[1],.92);
        dx+=(qWing[0]-qBody[0])*wi;dy+=(qWing[1]-qBody[1])*wi;wSum+=wi;
      }
    }
    const inv=wSum>1?1/wSum:1;
    return [qBody[0]+dx*inv,qBody[1]+dy*inv];
  }

  const anchors={eye:s.eye,beak:s.beak.tip,feet:s.feet??s.center};
  if(s.legChains) anchors.feet=[...s.legChains[0].at(-1),'leg0'];
  function base(p,x,y,part){
    if(part!=='wing0' && part!=='wing1') return birdTorsoRigidPt(p,x,y,.75);
    // Even when the projected chord flips, the positive fallback must share
    // the live shoulder and projected span. Never pull a wing back to rest.
    const i=part==='wing0'?0:1,{R0,L0,e0}=s.wingMeta[i];
    const root=p.liveShoulders[i],tip=p.lines[i][3];
    const dx=tip[0]-root[0],dy=tip[1]-root[1],span=hypot(dx,dy);
    const ex=span>1e-6?dx/span:e0[0],ey=span>1e-6?dy/span:e0[1];
    const u=x-R0[0],v=y-R0[1];
    const along=(u*e0[0]+v*e0[1])*Math.max(.05,span/L0);
    const across=v*e0[0]-u*e0[1];
    return [root[0]+along*ex-across*ey,root[1]+along*ey+across*ex];
  }
  return {bind,pose,deform,base,anchors};
});
