import { mix, clamp } from './math.js';

export function makeMesh(bind,part='scan',bounds=[0,0,506,506],step=9,visible=()=>true){
  const [x,y,r,b]=bounds,nx=Math.ceil((r-x)/step),ny=Math.ceil((b-y)/step);
  if(!(nx>0 && ny>0 && (nx+1)*(ny+1)<=65536)) throw RangeError('Invalid mesh size for Uint16 indices');
  const vertices=[],indices=[],uv=[],used=new Map();
  function vertex(i,j){
    const key=i+j*(nx+1);
    if(!used.has(key)){
      const a=mix(x,r,i/nx),c=mix(y,b,j/ny);
      used.set(key,vertices.length);vertices.push(bind(a,c,part));uv.push(a/506,c/506);
    }
    return used.get(key);
  }
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    if(!visible(mix(x,r,i/nx),mix(y,b,j/ny),(r-x)/nx,(b-y)/ny))continue;
    const a=vertex(i,j),c=vertex(i+1,j),d=vertex(i,j+1),e=vertex(i+1,j+1);
    indices.push(a,c,d,d,c,e);
  }
  const isScan=part==='scan';
  const triCount=indices.length/3,restArea=new Float32Array(triCount);
  for(let k=0;k<triCount;k++){
    const A=vertices[indices[k*3]],B=vertices[indices[k*3+1]],C=vertices[indices[k*3+2]];
    restArea[k]=(B.x-A.x)*(C.y-A.y)-(C.x-A.x)*(B.y-A.y);
  }
  return {
    part,isScan,vertices,uv:new Float32Array(uv),indices:new Uint16Array(indices),
    xy:new Float32Array(uv.length),restArea,baseXY:new Float32Array(uv.length)
  };
}
// Quadratic signed-area safety limiter: retain the original 20% floor for scans.
function limitArea(mesh,p){
  const {xy,vertices,indices,restArea,baseXY}=mesh;
  const triCount=restArea.length,minRatio=mesh.isScan ? .20 : .001;
  let violated=false;
  for(let k=0;k<triCount;k++){
    const rA=restArea[k];
    const a=indices[k*3]*2,b=indices[k*3+1]*2,c=indices[k*3+2]*2;
    const det=(xy[b]-xy[a])*(xy[c+1]-xy[a+1])-(xy[c]-xy[a])*(xy[b+1]-xy[a+1]);
    if(!(det>=rA*minRatio)){violated=true;break}
  }
  if(!violated) return 1;
  // Populate the positive affine baseline Q0
  for(let i=0;i<vertices.length;i++){
    const q0=baseline(p,vertices[i]);
    baseXY[i*2]=q0[0];baseXY[i*2+1]=q0[1];
  }
  let lam=1;
  for(let k=0;k<triCount;k++){
    const rA=restArea[k];
    const a=indices[k*3]*2,b=indices[k*3+1]*2,c=indices[k*3+2]*2;
    const thresh=rA*minRatio;
    // A positive endpoint can still cross zero twice on the way back
    // to the rigid pose. Include these roots when another face limits us.
    const e0x=baseXY[b]-baseXY[a],e0y=baseXY[b+1]-baseXY[a+1];
    const f0x=baseXY[c]-baseXY[a],f0y=baseXY[c+1]-baseXY[a+1];
    const dex=(xy[b]-baseXY[b])-(xy[a]-baseXY[a]),dey=(xy[b+1]-baseXY[b+1])-(xy[a+1]-baseXY[a+1]);
    const dfx=(xy[c]-baseXY[c])-(xy[a]-baseXY[a]),dfy=(xy[c+1]-baseXY[c+1])-(xy[a+1]-baseXY[a+1]);
    const qa=e0x*f0y-e0y*f0x-thresh;
    const qb=e0x*dfy-e0y*dfx+dex*f0y-dey*f0x;
    const qc=dex*dfy-dey*dfx;
    let root=1;
    if(Math.abs(qc)<1e-8){
      if(qb<-1e-8) root=clamp(-qa/qb,0,1);
    }else{
      const disc=qb*qb-4*qc*qa;
      if(disc>=0){
        const sd=Math.sqrt(disc);
        const r1=(-qb-sd)/(2*qc),r2=(-qb+sd)/(2*qc);
        let best=1;
        if(r1>=0&&r1<=1) best=Math.min(best,r1);
        if(r2>=0&&r2<=1) best=Math.min(best,r2);
        root=best;
      }
    }
    if(root<1) lam=Math.min(lam,root*.98);
  }
  // Guard the actual f32 write as well as the analytical f64 bound.
  // Halving travels toward the known positive baseline without re-skinning.
  for(let i=0;i<xy.length;i++) xy[i]=baseXY[i]+lam*(xy[i]-baseXY[i]);
  for(let k=0;k<triCount;k++){
    const a=indices[k*3]*2,b=indices[k*3+1]*2,c=indices[k*3+2]*2;
    const det=(xy[b]-xy[a])*(xy[c+1]-xy[a+1])-(xy[c]-xy[a])*(xy[b+1]-xy[a+1]);
    if(det>0)continue;
    if(!Number.isFinite(det)||lam<1e-6) throw Error('Invalid deformation for '+mesh.part);
    lam*=.5;
    for(let i=0;i<xy.length;i++) xy[i]=(baseXY[i]+xy[i])*.5;
    k=-1;
  }
  return lam;
}
function baseline(p,v){
  return p.rig.base?.(p,v.x,v.y,v.part)??[v.x,v.y];
}

export function safePoint(p,v,lam,deform){
  const q=deform(p,v);
  if(p.rest||lam>=1) return q;
  const q0=baseline(p,v);
  return [q0[0]+lam*(q[0]-q0[0]),q0[1]+lam*(q[1]-q0[1])];
}
export function updateMesh(mesh,p,deform){
  const {xy,vertices}=mesh;
  for(let i=0;i<vertices.length;i++){
    const q=deform(p,vertices[i]);xy[i*2]=q[0];xy[i*2+1]=q[1];
  }
  const reversible=p.s.aero?.twoSidedWings===true&&
    !mesh.isScan&&!p.rest&&!p.perched&&
    (mesh.part==='wing0'||mesh.part==='wing1');
  if(reversible){
    for(let i=0;i<xy.length;i++){
      if(!Number.isFinite(xy[i])) throw Error('Non-finite projected wing '+mesh.part);
    }
  }
  mesh.reversible=reversible;
  mesh.lambda=(p.rest||reversible)?1:limitArea(mesh,p);
  if(mesh.isScan) p.scanLambda=mesh.lambda;
  return xy;
}
