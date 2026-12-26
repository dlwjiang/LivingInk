import { ribbon } from '../ribbons.js';
import { flow, stain } from '../watercolor.js';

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

// Press on the leading edge, then lift the heel of the brush into a fine tip.
// Width is the full breadth of the blade. An asymmetric bow gives the same
// flick both its darker fold and the largely unpainted streak along the midrib.
export function lance(b,root,tip,w,bow,color,alpha=1,edge='cedar'){
  const p=axis(root,tip),sign=bow<0?-1:1,a=.08+.11*b.r(),d=.46+.18*b.r();
  const line=k=>[...root,...p(a,bow*(1.24-a)+k*w*.89),...p(d,bow*.72+k*w*.44),...tip];
  const [,,x,y,u,v]=line(-.8),[,,j,k,h,l]=line(.79);
  const shape='M'+root+' C'+[x,y,u,v,...tip]+' C'+[h,l,j,k,...root]+'Z';
  const mid=line(0),angle=Math.atan2(tip[1]-root[1],tip[0]-root[0]);
  b.group('Press and lift a leaf',.21,()=>{
    b.wash(shape,flow(...root,...tip,[edge,.98],[color,.94,.46],[color,.39]),alpha,.48);
    b.clip(shape,()=>{
      b.stroke(line(-.53*sign),w*.52,edge,alpha*.21,.69);
      b.stroke(line(.45*sign),w*.49,'stone',alpha*.23,.57);
      if(w>8)stain(b,...point(mid,.25),w*.81,w*.62,angle,[edge,'stone'],.32*alpha,5);
      b.stroke(mid,Math.max(.92,w*.066),b.opts.dark?'paper':'rice',alpha*.26,.57);
    });
    if(w>12)b.stroke(line(.81*sign),.91,edge,.58*alpha,.29);
  },'feather',t=>point(mid,t));
}
// A local frame puts the same flower in different stages of opening. Expand
// the coordinates before painting so clip paths, replay and mesh binding agree.
export function frame(x,y,angle=0,sx=1,sy=sx){
  const c=Math.cos(angle),s=Math.sin(angle);
  const at=(u,v)=>[x+sx*u*c-sy*v*s,y+sx*u*s+sy*v*c];
  const path=d=>d.replace(/(-?\d+(?:\.\d+)?) +(-?\d+(?:\.\d+)?)/g,
    (_,u,v)=>at(+u,+v).join(' '));
  const curve=(x,y,a,h,m,n,u,v)=>[...at(x,y),...at(a,h),...at(m,n),...at(u,v)];
  return {at,path,curve};
}

export function stalk(b,line,r0,r1,col,back,alpha=1){
  const cane=ribbon(line,t=>r0+(r1-r0)*t);
  const wash=flow(...line[0],...line.at(-1),[col,0],[col,.82,.17],col);
  const shadow=flow(...line[0],...line.at(-1),[back,0],[back,.69,.27],back);
  b.group('Draw the flower stalk',.47,()=>{
    b.wash(cane.shape(),wash,alpha,.47);
    b.wash(cane.shape(-1,t=>-.51+.14*Math.sin(t*18)),shadow,alpha*.83,.51);
    b.wash(cane.shape(t=>.69+.22*Math.cos(t*13),1),shadow,alpha*.61,.38);
    for(let j=2;j<line.length-1;j++){
      const [x,y]=line[j],z=line[j+1],a=Math.atan2(z[1]-y,z[0]-x);
      b.lobe(x,y,4+b.r()*8,r1*(.56+.42*b.r()),a,j%3?'mist':back,alpha*.31,.38);
    }
  },'stagger',t=>line[Math.round(t*(line.length-1))]);
}

// Long grass and sword leaves. Both faces share the rig's own stations.
// At the fold the sunlit side disappears, then reappears across the rib.
export function blade(b,line,width,col,alpha,back='cedar',fold=.66){
  const root=line[0],tip=line.at(-1);
  const stalk=ribbon(line,t=>width*(.29+.71*Math.pow(Math.sin(Math.PI*t),.72))*(1-t**2.2)*.57);
  const path=stalk.shape(),shade=stalk.shape(t=>.12*Math.sin(6*t),t=>.97*Math.tanh(17*(t-fold)));
  const tint=flow(...root,...tip,[col,0],[col,.8,.16],[col,.98,.52],[col,.47]);
  b.group('Turn a ribbon of colour',.41,()=>{
    b.wash(path,tint,alpha,.52);
    b.wash(shade,flow(...root,...tip,[back,0],[back,.74],[back,.16]),alpha*.62,.37);
    b.clip(path,()=>{
      for(const t of [.21,.43,.7,.86]){
        const i=Math.round(t*(line.length-1)),[x,y]=line[i];
        const [u,v]=line[i+1];
        stain(b,x,y,width*1.83,width*.65,Math.atan2(v-y,u-x),[col,back,'mist'],.21*alpha,6);
      }
      // Fine glances along a few fibres, avoiding a continuous contour.
      for(const k of [-.93,.71,.08]){
        const pts=stalk.edge(k),i=Math.floor(b.r()*3);
        const sample=t=>pts[i+Math.round(t*(pts.length-i-1))];
        b.stroke([...sample(.04),...sample(.15),...sample(.29),...sample(.4)],
          width*.13,k>0?'mist':back,.59*alpha,.69);
      }
    });
  },'stagger',t=>line[Math.round(t*(line.length-1))]);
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
