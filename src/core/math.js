const {sin,cos,hypot,atan2,PI}=Math;
const RAD=PI/180;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,k)=>a+(b-a)*k;
const wrap=a=>atan2(sin(a),cos(a));
function smooth(a,b,x){const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
function rotate(x,y,p,a,sx=1,sy=1){
  const c=cos(a),s=sin(a),u=(x-p[0])*sx,v=(y-p[1])*sy;
  return [p[0]+c*u-s*v,p[1]+s*u+c*v];
}
function spline(knots,n){
  const pts=[],lengths=[0];
  for(let k=0;k<knots.length-1;k++){
    const a=knots[Math.max(0,k-1)],b=knots[k],c=knots[k+1],d=knots[Math.min(k+2,knots.length-1)];
    for(let j=0;j<20;j++){
      const t=j/20;
      pts.push(b.map((v,i)=>v+.5*t*(c[i]-a[i]+t*(2*a[i]-5*v+4*c[i]-d[i]+t*(3*(v-c[i])+d[i]-a[i])))));
    }
  }
  pts.push(knots.at(-1));
  for(let i=1;i<pts.length;i++) lengths.push(lengths[i-1]+hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  let j=1;
  return Array.from({length:n+1},(_,i)=>{
    const s=lengths.at(-1)*i/n;
    while(j<pts.length-1 && lengths[j]<s) j++;
    return pts[j].map((v,k)=>mix(pts[j-1][k],v,(s-lengths[j-1])/(lengths[j]-lengths[j-1])));
  });
}
// Piecewise cubic Hermite with linear tangent extrapolation outside [xs[0], xs[last]].
function hermiteSlopes(xs,ys){
  const n=xs.length,d=new Array(n-1),m=new Array(n);
  for(let i=0;i<n-1;i++) d[i]=(ys[i+1]-ys[i])/Math.max(1e-5,xs[i+1]-xs[i]);
  m[0]=d[0];m[n-1]=d[n-2];
  for(let i=1;i<n-1;i++) m[i]=.5*(d[i-1]+d[i]);
  return m;
}
function evalHermite(xs,ys,ms,x){
  const n=xs.length;
  if(x<=xs[0]) return ys[0]+ms[0]*(x-xs[0]);
  if(x>=xs[n-1]) return ys[n-1]+ms[n-1]*(x-xs[n-1]);
  let i=0;
  while(i<n-2 && x>xs[i+1]) i++;
  const h=Math.max(1e-5,xs[i+1]-xs[i]),t=(x-xs[i])/h,t2=t*t,t3=t2*t;
  return (2*t3-3*t2+1)*ys[i]+(t3-2*t2+t)*h*ms[i]+(-2*t3+3*t2)*ys[i+1]+(t3-t2)*h*ms[i+1];
}
function evalHermiteDeriv(xs,ys,ms,x){
  const n=xs.length;
  if(x<=xs[0]) return ms[0];
  if(x>=xs[n-1]) return ms[n-1];
  let i=0;
  while(i<n-2 && x>xs[i+1]) i++;
  const h=Math.max(1e-5,xs[i+1]-xs[i]),t=(x-xs[i])/h,t2=t*t;
  return ((6*t2-6*t)*ys[i]+(3*t2-4*t+1)*h*ms[i]+(-6*t2+6*t)*ys[i+1]+(3*t2-2*t)*h*ms[i+1])/h;
}
function evalLinear(xs,ys,x){
  const n=xs.length;
  if(x<=xs[0]) return ys[0];
  if(x>=xs[n-1]) return ys[n-1];
  let i=0;
  while(i<n-2 && x>xs[i+1]) i++;
  return mix(ys[i],ys[i+1],(x-xs[i])/Math.max(1e-5,xs[i+1]-xs[i]));
}
// Rodrigues' rotation of 3D vector v about unit axis k by angle a.
function rot3(v,k,a){
  const c=cos(a),s=sin(a),d=k[0]*v[0]+k[1]*v[1]+k[2]*v[2];
  const cx=k[1]*v[2]-k[2]*v[1],cy=k[2]*v[0]-k[0]*v[2],cz=k[0]*v[1]-k[1]*v[0];
  return [v[0]*c+cx*s+k[0]*d*(1-c),v[1]*c+cy*s+k[1]*d*(1-c),v[2]*c+cz*s+k[2]*d*(1-c)];
}
function norm3(v){
  const l=Math.hypot(v[0],v[1],v[2])||1;
  return [v[0]/l,v[1]/l,v[2]/l];
}
function cross3(a,b){
  return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
}

function bindChain(x,y,chain){
  let best=Infinity,index=0;
  for(let i=0;i<chain.length-1;i++){
    const [a,b]=chain[i],u=chain[i+1][0]-a,v=chain[i+1][1]-b;
    const f=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v)),d=(x-a-u*f)**2+(y-b-v*f)**2;
    if(d<best){best=d;index=i+f}
  }
  const i=Math.min(Math.floor(index),chain.length-2);
  return [i,index-i];
}

function chainMeta(pts){
  const segLen=[0],restAng=[0],cum=[0];
  let totalLen=0;
  for(let i=1;i<pts.length;i++){
    const dx=pts[i][0]-pts[i-1][0],dy=pts[i][1]-pts[i-1][1];
    const l=hypot(dx,dy);
    segLen[i]=l;restAng[i]=atan2(dy,dx);
    totalLen+=l;cum[i]=totalLen;
  }
  const u=cum.map(v=>totalLen>1e-6?v/totalLen:0);
  return {pts,segLen,restAng,totalLen,u};
}

// Critically damped secondary response. Bounded substeps also handle a slow tab.
class Spring{
  constructor(){this.value=this.speed=0}
  update(target,dt,w=6){
    while(dt>0){
      const h=Math.min(.01,dt);
      this.speed+=((target-this.value)*w*w-1.65*w*this.speed)*h;
      this.value+=this.speed*h;dt-=h;
    }
    return this.value;
  }
}
function ik(a,b,l1,l2,sign){
  const dx=b[0]-a[0],dy=b[1]-a[1],r=clamp(hypot(dx,dy),Math.abs(l1-l2)+.001,l1+l2-.001);
  const angle=atan2(dy,dx)+sign*Math.acos(clamp((l1*l1+r*r-l2*l2)/(2*l1*r),-1,1));
  return [a[0]+l1*cos(angle),a[1]+l1*sin(angle)];
}
function frames(rest,live){
  return rest.map(([x,y],i)=>{
    const a=Math.max(0,i-1),b=Math.min(rest.length-1,i+1);
    const ang=p=>atan2(p[b][1]-p[a][1],p[b][0]-p[a][0]);
    return [wrap(ang(live)-ang(rest)),x,y,live[i][0],live[i][1]];
  });
}
function skin(x,y,mat,[i,t]){
  const a=mat[i],b=mat[i+1];
  const r=a[0]+wrap(b[0]-a[0])*t,c=cos(r),s=sin(r);
  const ox=x-mix(a[1],b[1],t),oy=y-mix(a[2],b[2],t);
  return [mix(a[3],b[3],t)+ox*c-oy*s,mix(a[4],b[4],t)+ox*s+oy*c];
}
function skinFrame(mat,[i,t]){
  const a=mat[i],b=mat[i+1];
  const r=a[0]+wrap(b[0]-a[0])*t;
  return [r,mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t),mix(a[4],b[4],t)];
}


const dist2=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);

function polyContains(x,y,poly){
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j];
    if((b>y)!=(d>y) && x<a+(y-b)*(c-a)/(d-b)) inside=!inside;
  }
  return inside;
}

export { RAD, clamp, mix, wrap, smooth, rotate, spline, hermiteSlopes, evalHermite,
  evalHermiteDeriv, evalLinear, rot3, norm3, cross3, chainMeta, bindChain, Spring,
  dist2, polyContains, ik, frames, skin, skinFrame };
