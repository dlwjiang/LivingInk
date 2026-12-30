// Run after build.mjs. No DOM, browser, network or installed packages required.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import { fingerprint } from './sources.mjs';
import { stamps } from './src/dragon/art/stamps.js';
import { JOINTS, poseSpine } from './src/dragon/flight.js';
import { muzzle } from './src/dragon/grip.js';
import { headFlow } from './src/dragon/head-flow.js';
import { encounter, EXITS, TOSS_AT, LAND_AT, DURATION } from './src/dragon/encounter.js';
import * as library from './dist/living-ink.esm.js';
import { registerFixtures } from './test/fixtures.mjs';
import { verifyBrush } from './test/brush.mjs';
import { verifyPainter } from './test/painter.mjs';

const read=file=>readFile(new URL(file,import.meta.url),'utf8');
const html=await read('demo.html');
const scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)];
assert.equal(scripts.length,1);
assert.equal(scripts[0][1].trim(),'');
new vm.Script(scripts[0][2],{filename:'demo.html'});
const repoLink='href="https://github.com/dlwjiang/LivingInk"';
assert.ok(html.includes(repoLink),'Missing GitHub navigation');
assert.doesNotMatch(html.replace(repoLink,''),/<[^>]*\s(?:src|href|srcset)\s*=|\burl\s*\(|@import\b|\bfetch\s*\(|XMLHttpRequest|\bimport\s*\(|https?:\/\//i);
assert.ok(Buffer.byteLength(html)<5*1024*1024);
const pngs=[...html.matchAll(/data:image\/png;base64,([A-Za-z0-9+/=]+)/g)];
assert.equal(pngs.length,6);
for(const [,data] of pngs){
  const buf=Buffer.from(data,'base64');
  assert.equal(buf.toString('hex',0,8),'89504e470d0a1a0a');
  assert.equal(buf.readUInt32BE(16),506);assert.equal(buf.readUInt32BE(20),506);
}
console.log('Bundle OK · classic script, 6 PNGs, no external resources');
verifyPainter(await read('src/painter.js'));
console.log('Painter OK · queue replacement, worker fallback, idle tabs and layer disposal');
const {Rig:R,MeshRig:MProj,LivingInk:L,Field,Habitats}=library;
const esm=await read('dist/living-ink.esm.js');
const stamp=await fingerprint();
assert.ok(html.includes(stamp)&&esm.includes(stamp),'Rebuild demo.html and library before testing');
const embedded=JSON.parse(html.match(/^const DRAGON_FILES=(\{.+\});$/m)[1]);
const paintings=JSON.parse(embedded.art);
assert.equal(Object.keys(paintings).length,8);
assert.deepEqual(Object.keys(stamps).sort(),Object.keys(paintings).sort());
const stampHash=createHash('sha256');
for(const name of Object.keys(stamps)){
  stampHash.update(name).update(Buffer.from(paintings[name].split(',')[1],'base64'));
}
assert.ok((await read('src/dragon/art/stamps.js')).includes(stampHash.digest('hex')),
  'Dragon art changed. Run node bake-dragon.mjs and rebuild.');
for(const [key,path] of [['study','dragon.html'],['player','dist/dragon.esm.js']]){
  const standalone=await read(path);
  const bundled=Buffer.from(embedded[key],'base64').toString('utf8')
    .replace('__DRAGON_ART__',()=>embedded.art);
  assert.ok(standalone.includes(stamp)&&standalone===bundled,'Rebuild the embedded '+path);
  assert.ok(!/\bfetch\s*\(|XMLHttpRequest|\bimport\s*\(|^import |https?:\/\//m.test(standalone),
    path+' must work offline');
}
assert.equal(typeof (await import('./dist/dragon.esm.js')).mountDragon,'function');
for(const kind of EXITS)for(const [width,height] of [[1440,900],[390,844],[844,390]]){
  const visit=encounter({kind,width,height});
  const at=t=>visit.sample(t).flight.distance;
  const start=kind==='archive'?TOSS_AT:1.8;
  const speed=(at(start)-at(start-.1))/.1;
  assert.ok(speed>0);
  for(const t of [start+.25,LAND_AT,LAND_AT+.32,DURATION]){
    assert.ok(Math.abs(at(t)-at(start)-speed*(t-start))<1e-7,kind+' changed pace on exit');
  }
  if(kind==='archive'){
    const landed=visit.sample(LAND_AT);
    assert.ok(!landed.pearl.visible && landed.tail>0 && !landed.done);
  }
  assert.ok(visit.sample(DURATION).tail<-8);
}
// A catalog pose must still use the pearl flight's spine, filaments and
// mouth anchor, including after seeking backwards or into a turn.
for(const t of [0,2.4,-.7,11,.61]){
  const pose=L.pose('dragon',t,'turn',.4),{flight,bones}=pose.dragon;
  assert.equal(bones.length,JOINTS+1);
  assert.deepEqual(bones,poseSpine(flight));
  assert.deepEqual(flight.motion,headFlow(flight));
  const nose=muzzle(bones[0],flight),[x,y]=L.anchors(pose).mouth;
  assert.ok(Math.hypot(x-253-pose.s.unit*nose.x,y-253-pose.s.unit*nose.y)<1e-6);
  for(const [u,v] of pose.lines.flat()){
    assert.ok(u>-28 && v>-28 && u<534 && v<534,'Clipped dragon guide');
  }
}
console.log('Cloud dragon OK · shared spine, head and mouth, steady departures and matching offline downloads');
assert.doesNotMatch(esm,/^import |\bimport\s*\(|data:image|document\.querySelector/m);
assert.deepEqual(Object.keys(library).sort(),['Atmosphere','Creatures','Field','Habitats','LivingInk','MeshRig','Paper','Rig']);
const originals=['sumi','ochre','swallow','crane','heron'];
const modes=['ambient','glide','dart','turn','breathe','pearl'];
const finite=n=>Number.isFinite(n)&&Math.abs(n)<10000;
const dist2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let poses=0,vertices=0;
for(const id of originals){
  const s=R.specs[id];
  const parts=s.spine
    ?['tail','fin0','fin1','fin2','fin3','fin4']
    :s.wings
      ?(id==='crane'?['wing0','wing1','tail','leg0','leg1','jawLower','jawUpper']:['wing0','wing1','tail','jawLower','jawUpper'])
      :['neck','leg0','leg1'];
  const meshes=['scan','body',...parts].map(part=>R.mesh(id,part,undefined,part==='scan'?8:25));
  for(const mesh of meshes){
    assert.ok(mesh.indices.length%3===0&&mesh.indices.length>0);
    assert.ok(mesh.indices.every(i=>i<mesh.vertices.length));
    assert.ok(mesh.uv.every(a=>a>=0&&a<=1));
  }
  // Exact rest-pose reconstruction for flying birds (body, tail, legs, scan)
  if(s.wings){
    const restPose=R.pose(id,0,'rest',0,0,0,[0,0],{flex:1,wingPhase:0});
    const restParts=id==='crane'?['body','tail','leg0','leg1','jawLower','jawUpper','scan']:['body','tail','jawLower','jawUpper','scan'];
    for(const pt of restParts){
      const m=R.mesh(id,pt,undefined,25);
      const xy=R.update(m,restPose);
      for(let i=0;i<m.vertices.length;i++){
        const v=m.vertices[i];
        const q=R.deform(restPose,v);
        const err64=Math.hypot(q[0]-v.x,q[1]-v.y);
        assert.ok(err64<1e-9,id+' '+pt+' rest f64 error '+err64);
        const err32=Math.hypot(xy[i*2]-v.x,xy[i*2+1]-v.y);
        assert.ok(err32<1e-4,id+' '+pt+' rest f32 error '+err32);
      }
    }
  }
  const spring=new R.Spring();
  for(const mode of modes){
    let change=0,previous;
    for(let i=0;i<48;i++){
      const t=i*.213,steer=Math.sin(t*1.17),dart=i%16===0?1:0;
      const lag=spring.update(steer+dart,.1);
      const flex=[.35,1,1.5][i%3];
      const extra=mode==='pearl'
        ?{flex,flare:Math.pow(Math.max(0,Math.sin(t*2)),2),bank:steer*.6,head:id==='crane'?.10:.16,catchSnap:.16,beakOpen:.6}
        :{flex};
      const pose=R.pose(id,t,mode,steer,dart,lag,[steer,Math.cos(t)],extra);
      assert.ok(pose.lines.length>=3&&pose.lines.flat(2).every(finite));
      if(s.spine){
        assert.equal(pose.lines[0].length,15);
        const length=(a,i)=>Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);
        for(let j=1;j<=14;j++)assert.ok(Math.abs(length(s.spine,j)-length(pose.lines[0],j))<1e-6);
      }
      if(s.wings){
        // Preserve p.lines[0..1] as the two 4-point wing chains & verify wing roots coincide with live torso
        assert.equal(pose.lines[0].length,4);
        assert.equal(pose.lines[1].length,4);
        for(let wi=0;wi<2;wi++){
          assert.ok(dist2(pose.lines[wi][0],pose.liveShoulders[wi])<1e-6,id+' wing root detached');
        }
        // Fixed-length axial chain (torso + crane neck or swallow cervical+torso)
        const checkChain=(rest,live,label)=>{
          assert.equal(live.length,rest.length);
          for(let j=1;j<rest.length;j++){
            const diff=Math.abs(dist2(rest[j],rest[j-1])-dist2(live[j],live[j-1]));
            assert.ok(diff<1e-6,id+' '+label+' link '+j+' length drift '+diff);
          }
        };
        checkChain(s.axial,pose.axialLive,'axial');
        if(id==='crane'){
          checkChain(s.tailChain,pose.tailLive,'tail');
          checkChain(s.legChains[0],pose.legLives[0],'leg0');
          checkChain(s.legChains[1],pose.legLives[1],'leg1');
        }else{
          checkChain(s.streamers[0],pose.streamerLives[0],'streamer0');
          checkChain(s.streamers[1],pose.streamerLives[1],'streamer1');
          // Verify forked streamer branches retain ordering (upper stays CCW/above lower)
          for(let j=2;j<s.streamers[0].length;j++){
            const u0=pose.streamerLives[0][j],l0=pose.streamerLives[1][j];
            const dU=(u0[0]-258)*.561+(u0[1]-259)*.828;
            const dL=(l0[0]-258)*.561+(l0[1]-259)*.828;
            assert.ok(dL>dU+2,id+' streamer crossing at link '+j);
          }
        }
        // Rigid skull: eye-to-bill-root and bill-root-to-tip distances invariant
        const bEye=R.bind(id,s.eye[0],s.eye[1],'body');
        const bRoot=R.bind(id,s.beak.root[0],s.beak.root[1],'body');
        const bTip=R.bind(id,s.beak.tip[0],s.beak.tip[1],'body');
        const dEye=R.deform(pose,bEye),dRoot=R.deform(pose,bRoot),dTip=R.deform(pose,bTip);
        assert.ok(Math.abs(dist2(dEye,dRoot)-dist2(s.eye,s.beak.root))<1e-6,id+' eye-bill stretch');
        assert.ok(Math.abs(dist2(dRoot,dTip)-dist2(s.beak.root,s.beak.tip))<1e-6,id+' bill length stretch');
      }
      if(id==='heron'){
        for(const [j,chain] of [s.neck,...s.legs].entries()){
          const live=pose.lines[j];
          for(let n=1;n<chain.length;n++){
            const error=Math.abs(dist2(chain[n],chain[n-1])-dist2(live[n],live[n-1]));
            assert.ok(error<1e-6,'Heron chain '+j+' link '+n+' length drift '+error);
          }
        }
        const skull=[s.eye,s.beak.root,s.beak.tip];
        const live=skull.map(q=>R.deform(pose,R.bind(id,...q,'neck')));
        for(let j=1;j<3;j++)assert.ok(Math.abs(dist2(skull[j-1],skull[j])-dist2(live[j-1],live[j]))<1e-6);
        for(const leg of pose.lines.slice(1)){
          assert.ok(leg[1][1]>leg[0][1]&&leg[2][1]>leg[1][1]);
          assert.ok(leg[2][1]<=446);
        }
      }
      for(const mesh of meshes){
        const xy=R.update(mesh,pose);vertices+=xy.length/2;
        assert.ok(xy.every(finite),id+' '+mode+' at '+t);
        if(mesh.reversible){
          assert.equal(mesh.lambda,1,id+' '+mode+' '+mesh.part+' reversible wing must not clamp lambda');
        }else{
          // Every non-reversible triangle (including all scans) retains positive signed area
          const I=mesh.indices;
          for(let k=0;k<I.length;k+=3){
            const a=I[k]*2,b=I[k+1]*2,c=I[k+2]*2;
            const det=(xy[b]-xy[a])*(xy[c+1]-xy[a+1])-(xy[c]-xy[a])*(xy[b+1]-xy[a+1]);
            assert.ok(det>0,id+' '+mode+' '+mesh.part+' triangle inverted at k='+k);
          }
        }
      }
      const sample=meshes[0].xy;
      if(previous)for(let j=0;j<sample.length;j++)change+=Math.abs(sample[j]-previous[j]);
      previous=sample.slice();poses++;
    }
    assert.ok(change>1,id+' '+mode+' is static');
  }
  console.log(id+' · all loops, scanned and procedural bindings OK');
}
console.log(poses+' poses · '+vertices.toLocaleString('en-US')+' vertex transforms finite');

// Verify Pearl grip alignment < 0.5 CSS px in both travel directions for both birds (code + mesh)
for(const id of ['swallow','crane']){
  const spec=R.specs[id],scanMesh=R.mesh(id,'scan',undefined,8);
  for(const flip of [false,true]){
    for(const flex of [.35,1,1.5]){
      const pose=R.pose(id,1.2,'pearl',.55,.65,.2,[0,0],{flex,flare:1,bank:flip?-.52:.52,head:id==='crane'?.10:.16,catchSnap:.16,beakOpen:.5});
      R.update(scanMesh,pose);
      const lam=pose.scanLambda??1;
      for(const kind of ['body','scan']){
        const rBind=R.bind(id,spec.beak.root[0],spec.beak.root[1],kind);
        const tBind=R.bind(id,spec.beak.tip[0],spec.beak.tip[1],kind);
        const evalPt=kind==='scan'?v=>R.deformSafe(pose,v,lam):v=>R.deform(pose,v);
        const targetX=240,targetY=160,dpr=2,z=320/506,r=.28;
        const view={x:targetX*dpr,y:targetY*dpr,center:spec.center,c:Math.cos(r)*z,s:Math.sin(r)*z,dpr,flip};
        const rD=evalPt(rBind),tD=evalPt(tBind),gf=spec.beak.grip;
        const [bx,by]=MProj.project(view,R.mix(rD[0],tD[0],gf),R.mix(rD[1],tD[1],gf));
        view.x+=targetX*dpr-bx;view.y+=targetY*dpr-by;
        const rPx=MProj.project(view,...rD),tPx=MProj.project(view,...tD);
        const gCss=[R.mix(rPx[0],tPx[0],gf)/dpr,R.mix(rPx[1],tPx[1],gf)/dpr];
        const err=dist2(gCss,[targetX,targetY]);
        assert.ok(err<0.5,id+' '+kind+' flip='+flip+' pearl grip error '+err);
      }
    }
  }
}
console.log('Bird anatomical invariants & Pearl grip alignment (< 0.5 CSS px) OK');

// Verify crane two-sided downstroke wings & behind-shoulder root math (no toothpick collapse)
{
  const w0Mesh=R.mesh('crane','wing0',undefined,16);
  const w1Mesh=R.mesh('crane','wing1',undefined,16);
  const absArea=m=>{
    let a=0;const {xy,indices:I}=m;
    for(let k=0;k<I.length;k+=3){
      const i0=I[k]*2,i1=I[k+1]*2,i2=I[k+2]*2;
      a+=Math.abs((xy[i1]-xy[i0])*(xy[i2+1]-xy[i0+1])-(xy[i2]-xy[i0])*(xy[i1+1]-xy[i0+1]))*.5;
    }
    return a;
  };
  // F01 (phase = 0°): wing1 behind-shoulder root must keep positive signed area without clamping
  const p0=R.pose('crane',0,'dart',0,.2,0,[0,0],{wingPhase:0,flex:1});
  R.update(w0Mesh,p0);R.update(w1Mesh,p0);
  assert.equal(w0Mesh.reversible,true,'crane wing0 should be reversible in flight');
  assert.equal(w1Mesh.reversible,true,'crane wing1 should be reversible in flight');
  assert.equal(w1Mesh.lambda,1,'crane F01 wing1 lambda must be 1');
  assert.ok(absArea(w1Mesh)>9000,'crane F01 wing1 projected area collapsed: '+absArea(w1Mesh));
  // F10 (phase = 135° downstroke): both wings retain full ink panels (no toothpick collapse)
  const p135=R.pose('crane',135*Math.PI/180/2.95,'dart',0,.2,0,[0,0],{wingPhase:135*Math.PI/180,flex:1});
  R.update(w0Mesh,p135);R.update(w1Mesh,p135);
  assert.equal(w0Mesh.lambda,1,'crane F10 wing0 lambda must be 1');
  assert.equal(w1Mesh.lambda,1,'crane F10 wing1 lambda must be 1');
  const a0=absArea(w0Mesh),a1=absArea(w1Mesh);
  assert.ok(a0>7500&&a1>7500,'crane downstroke F10 wing area collapsed: w0='+a0.toFixed(0)+' w1='+a1.toFixed(0));
  // Scan mesh stays strictly non-reversible with positive det
  const scanMesh=R.mesh('crane','scan',undefined,16);
  R.update(scanMesh,p135);
  assert.equal(scanMesh.reversible,false,'crane scan mesh must remain non-reversible');
  console.log('Crane two-sided downstroke wings & root continuity OK (F10 w0='+a0.toFixed(0)+', w1='+a1.toFixed(0)+')');
}

// In a small bird's full downstroke both wings must clear the breast.
// A few isolated feather tips look like feet when the far wing is hidden.
for(const id of ['sparrow','kingfisher']){
  const {spec:s}=L.getSubject(id);
  for(let k=0;k<24;k++){
    const angle=Math.PI*k/12,t=angle/s.aero.omega,p=L.pose(id,t,'ambient');
    for(const j of [0,1]){
      const mesh=L.mesh(id,'wing'+j,undefined,22);
      L.update(mesh,p);
      assert.ok(mesh.reversible&&mesh.lambda===1,id+' wing reversal');
      const tip=L.deform(p,L.bind(id,...s.wings[j][3],'wing'+j));
      assert.ok(dist2(tip,p.lines[j][3])<5,id+' feather lag');
      if(k===12)assert.ok(tip[1]>L.anchors(p).feet[1]+32,id+' wing hidden on downstroke');
    }
  }
  const p=L.pose(id,1.2,'perch');
  for(const j of [0,1]){
    const folded=L.deform(p,L.bind(id,...s.wings[j][3],'wing'+j));
    assert.ok(folded[1]<L.anchors(p).feet[1]&&folded[0]>s.center[0],id+' folded wing');
  }
}
console.log('Small bird wing reversals, downstroke clearance and folds OK');

// Exercise the actual software rasterizer on a 1:1 shared diagonal. Every
// pixel must be covered exactly once, even with translucent pigment.
const {Software}=MProj;
const ctx={
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  putImageData:im=>{ctx.result=im.data}
};
const fallback=new Software(ctx);
const layer={
  pixels:new Uint8ClampedArray(16*16*4).fill(128),
  source:{width:16},
  mesh:{indices:[0,1,2,2,1,3],xy:[0,0,16,0,0,16,16,16],uv:[0,0,1,0,0,1,1,1]}
};
fallback.render([layer],16,16);
assert.ok(ctx.result.every((v,i)=>i%4===3?v===128:v===255),'Missing or overdrawn pixels on shared diagonal');
// Also verify negative-winding triangles (reversible two-sided wings) rasterize identically
const revLayer={
  pixels:layer.pixels,
  source:layer.source,
  mesh:{indices:[0,2,1,2,3,1],xy:layer.mesh.xy,uv:layer.mesh.uv}
};
fallback.render([revLayer],16,16);
assert.ok(ctx.result.every((v,i)=>i%4===3?v===128:v===255),'Reversed-winding triangles failed to rasterize in Software fallback');
// Verify Software per-layer grading matches WebGL2 overlap density (2 opaque strokes @ 0.61 -> ~0.848)
const solidPix=new Uint8ClampedArray(16*16*4);
for(let i=0;i<solidPix.length;i+=4){solidPix[i]=40;solidPix[i+1]=40;solidPix[i+2]=40;solidPix[i+3]=255;}
const ovA={pixels:solidPix,source:{width:16},mesh:{part:'wing0',indices:[0,1,2,2,1,3],xy:layer.mesh.xy,uv:layer.mesh.uv}};
const ovB={pixels:solidPix,source:{width:16},mesh:{part:'body',indices:[0,1,2,2,1,3],xy:layer.mesh.xy,uv:layer.mesh.uv}};
fallback.render([ovA,ovB],16,16,{opacity:0.61,density:0.63,depthStrength:0});
const expectedOv=Math.round((1-(1-0.61)*(1-0.61))*255);
assert.ok(Math.abs(ctx.result[3]-expectedOv)<=2,'Software overlap alpha diverged from WebGL2: '+ctx.result[3]+' vs '+expectedOv);
// Verify capillary lifecycle dissolve boundary: 0 -> 0 alpha, 1 -> full
fallback.render([ovB],16,16,{opacity:0.61,density:0.63,paperStrength:1,lifecycle:0});
assert.equal(ctx.result[3],0,'Lifecycle 0 must leave zero alpha residue');
// P1-1: Reversible two-sided wing self-overlapping triangles must NOT double-composite above single-layer ceiling
const foldedWing={
  pixels:solidPix,
  source:{width:16},
  twoSided:true,
  mesh:{part:'wing0',reversible:true,indices:[0,1,2,2,1,3,0,1,2,2,1,3],xy:layer.mesh.xy,uv:layer.mesh.uv}
};
fallback.render([foldedWing],16,16,{opacity:0.61,density:0.63,depthStrength:0});
const singleCeil=Math.round(0.61*255);
assert.ok(ctx.result[3]<=singleCeil+1,'Two-sided wing self-overdrew past single-layer ceiling: '+ctx.result[3]+' vs '+singleCeil);
// Verify folded swallow wing0/wing1 meshes at stoop reversal stay strictly <= single-layer ceiling
{
  const swPix=new Uint8ClampedArray(64*64*4);
  for(let i=0;i<swPix.length;i+=4){swPix[i]=36;swPix[i+1]=38;swPix[i+2]=42;swPix[i+3]=255;}
  const swPose=R.pose('swallow',0.82,'pearl',0.2,0.1,0,[0,0],{wingPhase:1.95,bank:0.75,flare:0.55,flex:1});
  for(const part of ['wing0','wing1']){
    const wm=R.mesh('swallow',part,undefined,16);
    R.update(wm,swPose);
    const xyScaled=new Float32Array(wm.xy.length);
    for(let k=0;k<wm.xy.length;k++)xyScaled[k]=wm.xy[k]*(64/506);
    const swLayer={pixels:swPix,texW:64,texH:64,twoSided:true,mesh:{part,reversible:true,indices:wm.indices,xy:xyScaled,uv:wm.uv}};
    fallback.render([swLayer],64,64,{opacity:0.61,density:0.63,depthStrength:0});
    let maxA=0;
    for(let k=3;k<ctx.result.length;k+=4)if(ctx.result[k]>maxA)maxA=ctx.result[k];
    assert.ok(maxA>0&&maxA<=singleCeil+1,'Swallow '+part+' self-overdrew in Software fallback: maxA='+maxA+' > '+singleCeil);
  }
}
// P1-4: Software.updateTexture must invalidate cached pixelsSoft
const softLayer={
  pixels:solidPix,
  texW:16,
  texH:16,
  source:{width:16,height:16},
  mesh:{part:'body',indices:[0,1,2,2,1,3],xy:layer.mesh.xy,uv:layer.mesh.uv}
};
fallback.render([softLayer],16,16,{opacity:0.61,washSoftness:0.1,depthStrength:0});
assert.ok(ctx.result[3]>100&&Boolean(softLayer.pixelsSoft),'Expected washSoftness to populate pixelsSoft');
const emptySource={
  width:16,
  height:16,
  getContext:()=>({getImageData:()=>({data:new Uint8ClampedArray(16*16*4)})})
};
fallback.updateTexture(softLayer,emptySource);
assert.equal(softLayer.pixelsSoft,null,'Software.updateTexture must clear pixelsSoft');
fallback.render([softLayer],16,16,{opacity:0.61,washSoftness:0.1,depthStrength:0});
assert.equal(ctx.result[3],0,'Stale pixelsSoft leaked after Software.updateTexture');
// Sumi can sample a single channel only when no colour grading or colour
// layer is involved. Cover translucent overlap, a folded wing and clearing.
{
  const pixels=new Uint8ClampedArray(16*16*4);
  for(let i=0;i<256;i++)pixels.set([i>>1,i>>1,i>>1,i],4*i);
  const gray=[{...ovB,pixels},{...foldedWing,pixels}];
  for(const [extra,style] of [[[],undefined],[[ovA],undefined],[[],{tintStrength:.8,density:.75}]]){
    const layers=[...gray,...extra];
    fallback.render(layers,16,16,style);
    const expected=ctx.result.slice();
    fallback.render([...gray.map(l=>({...l,neutral:true})),...extra],16,16,style);
    assert.deepEqual(ctx.result,expected,'Sumi fast path changed the drawing');
  }
  fallback.render([],16,16);
  assert.ok(ctx.result.every(value=>value===0),'Ink remained outside the new frame');
}
console.log('Canvas2D shared-edge, two-sided single-cover, overlap-density, updateTexture & capillary dissolve OK');

// Test every discovered module and every rig without shipping placeholder catalog art.
const catalog=L.listSubjects();
assert.ok(catalog.every(s=>s.id===L.getSubject(s.id).id));
registerFixtures(L);
const tested=new Set();
const field=new Field(7);
field.addGust(260,220,1.3,-.4);
field.addRipple(200,250,1.3,160);
function positive(mesh){
  const {indices:I,xy}=mesh;
  for(let i=0;i<I.length;i+=3){
    const a=2*I[i],b=2*I[i+1],c=2*I[i+2];
    if(!((xy[b]-xy[a])*(xy[c+1]-xy[a+1])>(xy[c]-xy[a])*(xy[b+1]-xy[a+1])))return false;
  }
  return true;
}
for(const {id,archetype,spec} of L.listSubjects()){
  tested.add(archetype);
  const meshes=['scan',...L.partList(id)].map(part=>L.mesh(id,part,undefined,31));
  const state={};
  for(const mode of ['rest',...modes,'perch','flit']){
    for(let i=0;i<(mode==='rest'?1:7);i++){
      const t=.37+i*.213;
      const p=L.pose(id,t,mode,.54,i===0?1:0,-.21,[.34,-.16],{
        field,state,dt:.04,landing:i===1?1:0,occupied:i<3,angle:i*1.23,pointer:[314,197],flex:1.3
      });
      const label=id+' '+mode;
      assert.ok(p.lines.length && p.lines.flat(2).every(finite),label+' skeleton');
      const anchors=L.anchors(p);
      assert.ok(Object.keys(anchors).length && Object.values(anchors).every(q=>q.length===2&&q.every(finite)),label+' anchors');
      for(const mesh of meshes){
        const xy=L.update(mesh,p);
        assert.ok(xy.length && xy.every(finite) && (mesh.reversible||positive(mesh)),label+' '+mesh.part);
        for(const [j,v] of mesh.vertices.entries()){
          const q=L.deform(p,v);
          assert.ok(q.every(finite),label);
          if(p.rest){
            assert.ok(dist2(q,[v.x,v.y])<1e-9,label+' f64');
            assert.ok(dist2([xy[j*2],xy[j*2+1]],[v.x,v.y])<1e-4,label+' f32');
          }
          const safe=L.deformSafe(p,v,mesh.lambda);
          assert.ok(dist2(safe,[xy[j*2],xy[j*2+1]])<1e-4,label+' safe deformation');
        }
      }
      if(archetype==='hingedFlitter'){
        spec.wings.forEach(([root,tip],j)=>{
          const at=(q,part)=>L.deform(p,L.bind(id,...q,part));
          assert.ok(dist2(at(root,'body'),at(root,'wing'+j))<1e-8,label+' wing hinge');
          assert.ok(dist2(at(tip,'wing'+j),p.lines[j+1][1])<1e-8,label+' wing tip');
        });
      }
      if(archetype==='rayGlide'){
        const [x,y]=spec.tail[0];
        assert.ok(dist2(L.deform(p,L.bind(id,x,y,'body')),L.deform(p,L.bind(id,x,y,'tail')))<1e-8,label+' detached tail');
      }
      for(const [j,[x,y,a]] of (spec.eyes??[]).entries()){
        for(const k of [-10,0,10]){
          const at=part=>L.deform(p,L.bind(id,x+k*Math.cos(a),y+k*Math.sin(a),part));
          assert.ok(dist2(at('head'),at('eye'+j))<1e-8,label+' eyelid pivot');
        }
      }
      if(archetype==='spineWave'){
        for(let j=1;j<spec.spine.length;j++)assert.ok(Math.abs(dist2(p.lines[0][j],p.lines[0][j-1])-spec.segLen[j])<1e-6);
        spec.finMeta.forEach(({tip},j)=>{
          const point=L.deform(p,L.bind(id,...tip,'fin'+j));
          assert.ok(dist2(point,p.lines[j+1][1])<1e-7,label+' fin guide '+j);
        });
      }
      if(archetype==='segmentedFlick'){
        let k=1;
        for(const [key,chains] of [['leg',spec.legs],['antenna',spec.antennae]]){
          chains.forEach((limb,j)=>{
            const line=p.lines[k++];
            assert.equal(line.length,limb.length,label+' articulated '+key);
            assert.ok(dist2(line[0],L.deform(p,L.bind(id,...limb[0],'body')))<1e-7,label+' '+key+' root');
            limb.forEach((q,i)=>{
              assert.ok(dist2(line[i],L.deform(p,L.bind(id,...q,key+j)))<1e-7,label+' '+key+' joint '+i);
            });
          });
        }
      }
      if(archetype==='wingedFlier'){
        for(let j=0;j<2;j++){
          const q=L.deform(p,L.bind(id,...spec.wings[j][0],'wing'+j));
          assert.ok(dist2(q,p.liveShoulders[j])<1e-6,label+' shoulder');
        }
      }
      if(archetype==='cantileverSway'||archetype==='pendulumStrand'){
        assert.ok(dist2(anchors.root,(spec.bough??spec.stems[0])[0])<1e-9,label+' detached root');
      }
      if(archetype==='buoyantPad'){
        for(const [i,{center,rim=[]}] of spec.pads.entries()){
          const at=q=>L.deform(p,L.bind(id,...q,'pad'+i));
          assert.ok(dist2(at(center),anchors['seat'+i])<1e-8,label+' pad seat '+i);
          rim.forEach((q,j)=>assert.ok(dist2(at(q),p.lines[i][j+1])<1e-8,label+' pad rim '+i));
        }
        for(const [i,{pad=0,root}] of (spec.petals??[]).entries()){
          const at=part=>L.deform(p,L.bind(id,...root,part));
          assert.ok(dist2(at('petal'+i),at('pad'+pad))<1e-8,label+' floating petal '+i);
        }
      }
      if(archetype==='cantileverSway'){
        for(const [i,parent] of Object.entries(spec.parents??{})){
          const q=spec.stems[i][0],at=j=>L.deform(p,L.bind(id,...q,'stem'+j));
          assert.ok(dist2(at(i),at(parent))<1e-8,label+' detached fork '+i);
        }
        for(const [i,{stem=0,root}] of (spec.clusters??[]).entries()){
          const at=part=>L.deform(p,L.bind(id,...root,part));
          assert.ok(dist2(at('cluster'+i),at('stem'+stem))<1e-8,label+' detached cluster '+i);
        }
      }
      if(archetype==='radialPulse'||archetype==='pendulumStrand'){
        const lines=spec.tentacles??spec.strands;
        lines.forEach((line,j)=>{
          const root=line[0],part=spec.tentacles?'bell':'bough',child=(spec.tentacles?'tentacle':'strand')+j;
          const point=key=>L.deform(p,L.bind(id,...root,key));
          assert.ok(dist2(point(part),point(child))<1e-8,label+' detached '+child);
        });
      }
    }
  }
}
assert.deepEqual(tested,new Set(L.listArchetypes()));
// Check delayed streamer motion, maximum fold and the return stroke.
for(const mode of ['ambient','turn','dart','perch']){
  for(let i=0;i<120;i++){
    const args=[i/23,mode,Math.sin(i),+(mode==='dart'),.2,[.3,.1],{flex:1.5}];
    const pose=L.pose('moth',...args),anchors=L.anchors(pose);
    const [left,right]=pose.lines.slice(5);
    for(let k=0;k<left.length;k++)assert.ok(left[k][0]+12<right[k][0],mode+' crossing streamers');
    assert.ok(dist2(anchors.tip0,left.at(-1))<1e-8&&dist2(anchors.tip1,right.at(-1))<1e-8,'trailing tip guides');
    const p=L.pose('butterfly',...args);
    for(const side of [0,1]){
      const point=(x,y,index)=>L.deform(p,L.bind('butterfly',side?506-x:x,y,'wing'+(index+side)));
      const mark=point(214,305,2);
      for(const x of [107,123,152,186]){
        assert.ok(mark[1]>point(x,228,0)[1]+18,mode+' obscured hindwing eyespot');
      }
    }
  }
}
console.log('Insect wing hinges, moth streamer clearance and swallowtail eyespots OK');
// Keep coverage of every shipped subject but allow additions by discovery.
for(const [kind,ids] of Object.entries({
  fauna:'sumi ochre swallow heron crane sparrow dragonfly moth tadpole shrimp turtle jellyfish cat fox frog bee butterfly kingfisher manta cuttlefish betta hare fawn hedgehog dragon',
  flora:'bamboo reeds plum-blossom willow water-lily iris maple poppy wisteria pine fern kelp'
})){
  for(const id of ids.split(' '))assert.equal(L.getSubject(id)?.kind,kind,id+' catalog');
}
const floraCount=catalog.filter(s=>s.kind==='flora').length;
const faunaCount=catalog.filter(s=>s.kind==='fauna').length;

for(const entry of catalog){
  assert.ok(entry.kind==='fauna' || entry.kind==='flora',entry.id+' kind');
  assert.ok(typeof entry.name==='string' && entry.name.length>0,entry.id+' name');
  assert.ok(typeof entry.summary==='string' && entry.summary.length>0,entry.id+' summary');
  assert.ok(typeof entry.group==='string' && entry.group.length>0,entry.id+' group');
  assert.ok(entry.labels && typeof entry.labels==='object',entry.id+' labels');
  for(const part of Object.keys(entry.layers)){
    assert.ok(typeof entry.labels[part]==='string' && entry.labels[part].length>0,entry.id+' label '+part);
  }
}
console.log(catalog.length+' catalog subjects ('+faunaCount+' fauna + '+floraCount+' flora) · '+tested.size+' archetypes · exact rest, finite anchors and positive areas OK');

// Opposing water currents must bend the kelp in opposite directions.
{
  const sample=u=>L.pose('kelp',1.7,'ambient',0,0,0,[0,0],{
    field:{current:()=>[u,0],wind:()=>{throw Error('Kelp sampled the wind')}}
  });
  const left=sample(-.5),right=sample(.5);
  const {stems}=left.s;
  assert.ok(dist2(L.anchors(left).perch0,L.anchors(right).perch0)>20,'Kelp failed to follow the current');
  for(const p of [left,right]){
    stems.forEach((line,i)=>{
      if(i<4)assert.ok(dist2(line[0],p.lines[i][0])<1e-8,'Floating holdfast');
      for(let j=1;j<line.length;j++){
        const delta=dist2(line[j],line[j-1])-dist2(p.lines[i][j],p.lines[i][j-1]);
        assert.ok(Math.abs(delta)<1e-7,'Stretched kelp blade');
      }
    });
  }
}
console.log('Plant forks, bloom roots, notched pad guides and submerged blades OK');

// Sample the painted lids in their own planes. The far eye sits behind
// the muzzle, but must close in phase and stay fixed to the skull.
{
  const {spec,layers}=L.getSubject('frog');
  assert.equal(spec.eyes.length,2);
  for(const part of ['eye0','eye1','farSocket'])assert.equal(typeof layers[part],'function');
  for(const t of [1.9,2.11,2.17,2.27,2.45]){
    const p=L.pose('frog',t,'turn',.7,.3,0,[.8,-.6]);
    const openings=spec.eyes.map(([x,y,a],i)=>{
      const point=part=>L.deform(p,L.bind('frog',x,y,part));
      assert.ok(dist2(point('farSocket'),point('head'))<1e-9);
      const top=L.bind('frog',x+10*Math.sin(a),y-10*Math.cos(a),'eye'+i);
      return dist2(L.deform(p,top),point('head'))/10;
    });
    assert.ok(Math.abs(openings[0]-openings[1])<1e-9,'frog lid timing');
    if(t===2.17)assert.ok(openings[0]<.1,'frog closed blink');
    if(t===1.9||t===2.45)assert.ok(openings[0]>.99,'frog reopens eyes');
  }
}
for(const id of ['fox','cat']){
  for(let i=0;i<90;i++){
    const p=L.pose(id,i/15,'dart',Math.sin(i*.7),1);
    const [x,y]=L.anchors(p).tail;
    assert.ok(x>300&&x<470&&y>120&&y<240,id+' plume must clear its back');
  }
}
console.log('Paired frog blink and seated tail clearance OK');

function replay(f){
  f.reset();
  f.addRipple(0,0,1,170);f.addGust(0,0,1,-1);
  const samples=[];
  for(let i=0;i<50;i++){
    f.step(.1);
    samples.push(...f.wind(22,45),...f.sampleRipple(85,0),...f.current(85,0));
  }
  assert.ok(samples.every(finite));
  assert.equal(f.gusts.length+f.ripples.length,0);
  assert.ok(samples[9*6+2]>.49);
  return samples;
}
const track=replay(field);
assert.deepEqual(track,replay(field));
assert.deepEqual(track,replay(new Field(7)));
assert.notDeepEqual(track,replay(new Field(8)));

const scene=new Habitats.Habitat();
const bird=scene.add('swallow',{x:50,y:100,scale:.41,flip:true,z:3});
const branch=scene.add('test-cantileverSway',{angle:.25,scale:.8,z:1});
const pad=scene.add('test-buoyantPad',{z:0});
const control=scene.add('test-buoyantPad',{z:0});
const rider=scene.add('test-seatedCompanion',{scale:.2});
const insect=scene.add('test-hingedFlitter',{angle:-.3,scale:.3});
scene.perch(bird,branch);
scene.perch(rider,pad,'seat');
for(let i=0;i<60;i++){
  scene.step(1/60);
  const contact=L.deform(bird.pose,L.bind(bird.id,191,340,'body'));
  assert.ok(dist2(MProj.project(bird.view,...contact),branch.anchors.perch)<1e-8);
  assert.ok(dist2(bird.anchors.feet,branch.anchors.perch)<1e-8);
  assert.ok(dist2(rider.anchors.feet,pad.anchors.seat)<1e-8);
}
assert.ok(scene.fallen.length>0);
assert.ok(pad.anchors.seat[1]>control.anchors.seat[1]+5);
scene.release(bird);
scene.perch(insect,branch,'perch1');
scene.step(.1);
assert.ok(dist2(insect.anchors.feet,branch.anchors.perch1)<1e-8);
assert.equal(bird.pose.mode,'ambient');
scene.remove(branch);
assert.equal(insect.attachment,null);
const fish=scene.add('sumi',{wake:.7,vx:16});
const count=scene.field.ripples.length;
scene.step(.1);
assert.equal(scene.field.ripples.length,count+1);
assert.equal(fish.view.x,fish.view.center[0]+1.6);
scene.dispose();
console.log('Field replay, live perch handoffs, spring response, shed events and wakes OK');

// Two opaque layers over the same pixels must composite in z order with a single presentation.
let frames=0;
const display={width:16,height:16,getContext:()=>({...ctx,putImageData:im=>{frames++;ctx.result=im.data}})};
const renderer=new MProj.SceneRenderer(display,true);
function flat(z,channel){
  const data=new Uint8ClampedArray(16*16*4);
  for(let i=0;i<data.length;i+=4)data[i+channel]=data[i+3]=255;
  const source={width:16,getContext:()=>({getImageData:()=>({data:data.slice()})})};
  const view={center:[0,0],x:0,y:0,c:16/506,s:0};
  return {id:'sumi',view,z,pose:L.pose('sumi',0,'rest'),layers:[{source,part:'body'}]};
}
const front=flat(3,0),back=flat(1,2);
renderer.draw([front,back]);
assert.equal(frames,1);assert.equal(ctx.result[0],255);
back.z=5;
renderer.draw([front,back]);
assert.equal(frames,2);assert.equal(ctx.result[2],255);
renderer.draw([front]);
assert.equal(renderer.cache.size,1);
const bound=renderer.cache.get(front);
renderer.suspend(front,1);
assert.equal(renderer.cache.size,0);
renderer.drawOne(front);
assert.equal(renderer.cache.get(front),bound,'Resume rebound the mesh');
renderer.suspend(front,1);
renderer.drawOne(back);
renderer.suspend(back,1);
assert.equal(renderer.retained.size,1);
assert.equal(bound[0].pixels,null,'Evicted software pixels still allocated');
const retained=renderer.retained.get(back);
renderer.clear();
assert.equal(renderer.retained.size,0);
assert.equal(retained[0].pixels,null,'Retained actor survived clear');
renderer.dispose();
console.log('Multi-subject Canvas2D compositing OK');

verifyBrush(library,catalog);
console.log('Reference brush traces, both palettes and full catalog stroke replay OK');

const habitats=new Set(Habitats.PRESETS.map(p=>p.id)),seen=new Set();
assert.equal(habitats.size,Habitats.PRESETS.length,'unique habitat names');
for(const id of ['lotus-pond','blossom-perch','bamboo-mist','nocturne-tide','poppy-meadow','maple-grove','kelp-forest','iris-bank'])assert.ok(habitats.has(id));
for(const preset of Habitats.PRESETS){
  const ctrl=Habitats.createPreset(preset.id,{width:960,height:560,dpr:1,dark:preset.preferredDark});
  const h=ctrl.habitat;
  for(const a of h.actors)seen.add(a.id);
  assert.ok(h.actors.length>=5,preset.id+' actor count');
  ctrl.setPointer(480,260,true);
  for(let i=0;i<60;i++)ctrl.step(1/30);
  if(preset.id==='lotus-pond'){
    const frog=h.actors.find(a=>a.id==='frog');
    const lily=h.actors.filter(a=>a.id==='water-lily')[1];
    assert.ok(frog && lily && frog.attachment,'lotus-pond frog perched');
    assert.ok(dist2(frog.anchors.feet,lily.anchors.seat0)<1e-6,'lotus-pond frog seat0 alignment');
  }
  ctrl.pulse(510,280);
  for(let i=0;i<60;i++)ctrl.step(1/30);
  if(preset.id==='blossom-perch'){
    assert.ok(h.fallen.length>0,'blossom-perch sheds petals on pulse');
  }
  if(preset.id==='poppy-meadow'){
    const bee=h.actors.find(a=>a.id==='bee'),flower=h.actors.find(a=>a.id==='poppy');
    assert.ok(!bee.attachment,'bee in flight');
    ctrl.resize(640,420,1);
    for(let j=0;j<40;j++)ctrl.step(1/30);
    assert.equal(bee.attachment?.host,flower);
    assert.ok(dist2(bee.anchors.feet,flower.anchors.perch)<1e-7,'bee landed');
  }
  ctrl.resize(480,280,1);
  if(preset.id==='lotus-pond'){
    const frog=h.actors.find(a=>a.id==='frog');
    const lily=h.actors.filter(a=>a.id==='water-lily')[1];
    const sumi=h.actors.find(a=>a.id==='sumi');
    assert.ok(dist2(frog.anchors.feet,lily.anchors.seat0)<1e-6,'lotus-pond paused resize keeps frog seated');
    assert.ok(sumi.view.x>=0&&sumi.view.x<=480&&sumi.view.y>=0&&sumi.view.y<=280,'lotus-pond paused resize keeps koi in bounds');
  }
  ctrl.resize(800,500,2);
  ctrl.step(1/30);
  for(const actor of h.actors){
    assert.ok(actor.pose && actor.pose.lines.flat(2).every(finite),preset.id+' '+actor.id+' pose finite');
    assert.ok(actor.anchors && Object.values(actor.anchors).every(q=>q.length===2&&q.every(finite)),preset.id+' '+actor.id+' anchors finite');
    assert.ok(finite(actor.view.x)&&finite(actor.view.y)&&finite(actor.view.c)&&finite(actor.view.s),preset.id+' '+actor.id+' view finite');
  }
  for(const p of h.fallen){
    assert.ok(finite(p.x)&&finite(p.y)&&finite(p.age),preset.id+' fallen particle finite');
  }
  ctrl.setPointer(0,0,false);
  ctrl.dispose();
  assert.equal(h.actors.length,0,preset.id+' disposed cleanly');
}
// Track the whole trip, including a second gust, a paused resize and the
// next automatic flight. The two perches can be hundreds of pixels apart.
for(const [id,rider] of [['blossom-perch','sparrow'],['lotus-pond','dragonfly'],['poppy-meadow','bee']]){
  const ctrl=Habitats.createPreset(id),a=ctrl.habitat.actors.find(a=>a.id===rider);
  const host=a.attachment.host,landings=[];
  const point=()=>[a.view.x,a.view.y];
  let scale=1;
  for(let i=0;i<720;i++){
    if(i===10||i===60)ctrl.pulse();
    if(i===78||i===510){
      const before=point(),next=scale===1?.5:1;
      ctrl.resize(960*next,560*next,1);
      assert.ok(dist2(point(),before.map(v=>v*next/scale))<9*next,rider+' resized in flight');
      scale=next;
    }
    const old=point(),airborne=!a.attachment;
    ctrl.step(1/60);
    assert.ok(dist2(old,point())<18*scale,rider+' jumped at frame '+i);
    if(a.attachment){
      const {anchor}=a.attachment;
      if(airborne)landings.push(anchor);
      assert.ok(dist2(a.anchors.feet,host.anchors[anchor])<1e-7,rider+' lost its perch');
    }
  }
  assert.deepEqual(landings,rider==='bee'?['perch','perch']:['perch1','perch0']);
  ctrl.dispose();
}
console.log(Habitats.PRESETS.length+' interactive habitat presets · stepping, perches, pulses, resize & disposal OK');

for(const {id} of catalog)assert.ok(seen.has(id),id+' missing from habitats');
