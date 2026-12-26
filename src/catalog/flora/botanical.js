// All points live in the same rest space as the rig. Use the painted cubic
// itself for both the joints and any growth attached between them.
export function point(c,t){
  const s=1-t;
  return [0,1].map(j=>c[j]*s**3+3*c[j+2]*s*s*t+3*c[j+4]*s*t*t+c[j+6]*t**3);
}
export function stations(c,n=12){
  return Array.from({length:n+1},(_,i)=>point(c,i/n));
}
export function axis([x,y],[u,v]){
  const dx=u-x,dy=v-y,d=Math.hypot(dx,dy)||1;
  return (t,h=0)=>[x+t*dx-h*dy/d,y+t*dy+h*dx/d];
}

// A loaded edge follows the convex side, a broken highlight the folded side.
// Offset the widest point towards the axil to give the tip a long taper.
export function lance(b,root,tip,w,bow,color,alpha){
  const p=axis(root,tip);
  const contour='M'+root+' C'+[...p(.16,bow-.76*w),...p(.54,bow-.48*w),...tip]+
    ' C'+[...p(.6,.74*bow+.41*w),...p(.21,bow+.86*w),...root]+'Z';
  b.group('Turn the brush to a point',.19,()=>{
    b.wash(contour,color,alpha,.77);
    b.clip(contour,()=>{
      b.stroke([...root,...p(.15,bow-.43*w),...p(.61,bow-.33*w),...tip],w*.52,'coal',.49*alpha,.76);
      b.stroke([...root,...p(.18,bow+.31*w),...p(.56,.83*bow+.12*w),...tip],w*.3,'sage',.41*alpha,.81);
    });
    b.stroke([...root,...p(.17,bow),...p(.55,bow*.92),...tip],Math.max(.82,w*.088),'buff',alpha*.81,.31);
  });
}
export function dew(b,[x,y],r){
  b.group('Catch the light in a bead',.15,()=>{
    const light=b.opts.dark?'ink':'snow';
    b.dot(x+r*.24,y+r*.35,r*1.12,r*.94,'coal',.36,-.24);
    b.dot(x,y,r,r*.89,'teal',.64,-.24);
    b.dot(x+r*.12,y+r*.17,r*.79,r*.6,'sage',.72,-.24);
    b.stroke([x-.85*r,y-.15*r,x-r,y+r,x+.67*r,y+r,x+.9*r,y-r*.32],r*.39,light,.83);
    b.dot(x-r*.33,y-r*.36,r*.32,r*.22,light,.97,-.51);
  });
}
