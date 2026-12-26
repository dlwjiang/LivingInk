import { spline } from '../core/math.js';

// Each row of imbricated scales follows the lateral line. Fade out entire
// sections to leave areas of paper untouched, especially across the belly.
export function scales(b,axis,depth,n,shade,gleam){
  const path=spline(axis,n*2);
  for(let row=-2;row<=2;row++){
    b.group(row?'Glaze broken scales':'Follow the lateral line',.22,()=>{
      for(let i=1+(row&1);i<path.length-1;i+=2){
        const t=i/(path.length-1);
        if(b.r()<.08+Math.abs(row)*.13)continue;
        const [x,y]=path[i],dx=path[i+1][0]-path[i-1][0],dy=path[i+1][1]-path[i-1][1];
        const step=Math.hypot(dx,dy),w=depth*(1-.56*t)*(.91+.2*b.r());
        const lane=(row+(b.r()-.5)*.23)*w;
        const p=(a,h)=>[x+a*dx-(lane+h*w)*dy/step,y+a*dy+(lane+h*w)*dx/step];
        const k=(.52+.48*b.r())*(1-.2*Math.abs(row));
        const hook='M'+p(-.4,-.72)+' C'+p(.72,-.65)+' '+p(.72,.53)+' '+p(-.27,.7)
          +' Q'+p(.39,.08)+' '+p(-.4,-.72)+'Z';
        b.wash(hook,shade,.37*k,.41);
        if(b.r()>.29)b.stroke([...p(-.14,-.63),...p(.61,-.48),...p(.47,.46),...p(-.12,.58)],2.2,gleam,k*.71,.35);
        if(row===0)b.dot(...p(-.23,.08),1.1,.86,shade,.53,Math.atan2(dy,dx));
      }
    });
  }
}

// A loaded fin root gives way to a translucent web. Fork only the outer
// portion of each ray and allow the reserve to open towards the free edge.
export function veil(b,[path,root,tips],tone,shadow,density=.74,accent='snow'){
  b.fin(path,root,tips,tone,density);
  b.clip(path,()=>{
    b.group('Load the leading edge',.2,()=>{
      const [x,y]=root,[u,v]=tips[0];
      b.lobe(x,y,.38*Math.hypot(x-u,y-v),14,Math.atan2(v-y,u-x),shadow,density*.55,.25);
      for(let j=0;j<tips.length;j++){
        const [a,c,bend=0]=tips[j],dx=a-x,dy=c-y,len=Math.hypot(dx,dy);
        const p=(t,h=0)=>{
          const d=(3*t*(1-t)*bend+h)/len;
          return [x+dx*t-dy*d,y+dy*t+dx*d];
        };
        b.stroke([x,y,...p(.2,bend*.2),...p(.49,bend*.19),...p(.82)],j?3.5:6,shadow,density*.92,.57);
        for(const d of [-1,1]){
          const extent=(2+3*b.r())*d;
          b.stroke([...p(.37),...p(.58,.4*extent),...p(.78,.72*extent),...p(1,extent)],
            d===1?1.3:2.1,d===1?tone:accent,density*(.58+.36*b.r()),.16);
        }
      }
    });
  });
}
