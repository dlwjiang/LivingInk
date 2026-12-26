// Reflect paired wings around the centre of the 506-unit drawing. Keep
// coordinates in the mark itself so recording and rig binding see the
// reflected brush tip and clip bounds. Each layer retains its own seed.
export function wingSide(b,right){
  const sign=right?-1:1;
  const x=n=>right?506-n:n;
  // Wing paths use absolute coordinate pairs (M, L, Q, C and Z).
  const path=d=>right?d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g,(_,u,v)=>x(+u)+' '+v):d;
  const stroke=(w,c,a,...points)=>b.stroke(points.map((n,i)=>i%2?n:x(n)),w,c,a,.32);
  const lines=rows=>{for(const row of rows)stroke(...row)};
  return {x,path,sign,lines,stroke};
}
