import { spline } from '../core/math.js';
import { flow, pool } from './watercolor.js';

// A scale catches light on its inner face. Turn each row with the lateral
// line and let the individual glints die as it rounds the belly.
export function scales(b,axis,depth,n){
  const path=spline(axis,n*2);
  for(let row=2;row>=-3;row--){
    b.group('Scales across the curved flank',.32,()=>{
      for(let i=1+(row&1);i<path.length-1;i+=2){
        const t=i/(path.length-1),w=depth*(1-.46*t);
        const [x,y]=path[i],dx=path[i+1][0]-path[i-1][0],dy=path[i+1][1]-path[i-1][1];
        const angle=Math.atan2(dy,dx),offset=(row+(b.r()-.5)*.18)*w;
        const u=x-offset*Math.sin(angle),v=y+offset*Math.cos(angle);
        const k=(.48+.48*b.r())*[.31,.65,.96,.64,.36,.16][row+3];
        const r=Math.hypot(dx,dy)*(.38+.09*b.r());
        b.dot(u,v,r*1.1,w*.77,'flint',.58,angle-.18);
        b.dot(u-.54,v-.48,r,w*.63,flow(u,v-w*.7,u,v+w*.65,'shale','cloud','ice'),k,angle-.18);
        if(row<1&&b.r()<.68)b.dot(u+.4,v-w*.19,r*.5,w*.16,'pearl',k*.8,angle-.26);
      }
    });
  }
}

// The web is a single film. A handful of rays carry pigment from the
// insertion. Fade a ray before it reaches the edge to keep the tip clear.
export function veil(b,[path,root,tips],tone,shadow,density=.75,accent='mist'){
  const [x,y]=root;
  const reach=Math.max(...tips.map(([u,v])=>Math.hypot(u-x,v-y)));
  const base=pool(x,y,reach,[tone,.75],[accent,.84],[accent,.88],[accent,.68]);
  b.wash(path,base,density*.9,.68);
  b.clip(path,()=>{
    b.lobe(x,y,.23*reach,.17*reach,.5,shadow,density*.24,.4);
    for(const [i,[u,v,bend=0]] of tips.entries()){
      const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
      const p=(t,h)=>[x+dx*t-dy*h/len,y+dy*t+dx*h/len];
      const spread=i===0?4.4:2.6+1.9*b.r(),alpha=(.71+.47*b.r())*density;
      const pts=[x,y,...p(.35,bend),...p(.64,bend),u,v];
      const paint=flow(x,y,u,v,shadow,[shadow,.86],[tone,.62],[tone,.24]);
      b.group('Sweep a ray into the wet fin',.1,()=>{
        b.stroke(pts,spread*2,paint,alpha*.29,.48);
        b.stroke(pts,spread,paint,alpha,.4);
        b.stroke([x,y,...p(.31,bend+2.6),...p(.65,bend+2.6),u,v],spread*.67,'rice',alpha*.37);
        if(i===0||b.r()>.57){
          const t=.76+.24*b.r();
          b.stroke([...p(.19,bend*.48),...p(.54,bend*.85),...p(.7,bend*.61),...p(t,bend*(1-t)*2)],
            1.3,tone,alpha*.65,.19);
        }
      },'ray');
    }
  });
}
