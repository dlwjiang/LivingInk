// Lay down the primaries in overlapping order. Each vane curves around
// one shaft. A few separated barbs let paper show through near the tip.
export function remiges(b,base,end,tips,ground,width,density,bow,shadow=ground){
  tips.forEach(([u,v],i)=>{
    const k=i/Math.max(1,tips.length-1);
    const x=base[0]+(end[0]-base[0])*k,y=base[1]+(end[1]-base[1])*k;
    const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
    const w=width*(.87+.26*b.r()),bend=bow+(b.r()-.5)*w*.3,alpha=density*(.77+.22*b.r());
    const at=(t,h=0)=>{
      const lift=(bend*4*t*(1-t)+w*h)/len;
      return [x+dx*t-dy*lift,y+dy*t+dx*lift];
    };
    const split=.70+b.r()*.19;
    const shape='M'+at(0)+' C'+[...at(.23,-.49),...at(.68,-.60),...at(split,-.27)]
      +' L'+at(split-.085,-.075)+' Q'+[...at(split,-.16),...at(split+.015,-.25)]
      +' Q'+[...at(.98,-.14),u,v]+' C'+[...at(.94,.41),...at(.55,.81),...at(.20,.48)]
      +' Q'+[...at(.11,.28),x,y]+'Z';
    b.group('Split the flight feather',.17,()=>{
      b.wash(shape,ground,alpha,.98);
      b.clip(shape,()=>{
        b.wash('M'+at(.04)+' Q'+[...at(.54,.07),u,v]+' L'+at(.76,.98)+' '+at(.14,.61)+'Z',shadow,alpha*.63,.8);
        b.stroke([...at(.24,-.21),...at(.51,-.14),...at(.71,-.28),...at(.92,-.08)],w*.29,'mist',alpha*.45,.91);
        for(let j=0;j<6;j++){
          const t=.22+j*.096+b.r()*.04,s=j%2?1:-1;
          b.stroke([...at(t),...at(t+.075,.08*s),...at(t+.13,.28*s),...at(t+.19,.54*s)],
            .7+b.r(),s>0?'ink':'snow',alpha*.41,.68);
        }
      });
      b.stroke([x,y,...at(.29),...at(.63),...at(.97)],w*.076,'snow',alpha*.82,.29);
      b.stroke([...at(.44,.04),...at(.7,.095),...at(.89,.14),u,v],w*.13,shadow,alpha*.75,.54);
    });
  });
}

// Broken contour strokes follow the direction of growth, with a few
// pale fibres picked out over the last wash.
export function down(b,bands){
  for(const [count,col,light,x,y,u,v,dx,dy,width=3] of bands){
    b.group('Lift the down',.26,()=>{
      for(let i=0;i<count;i++){
        const t=(i+b.r())/count,h=.68+b.r()*.61;
        const a=x+(u-x)*t+3*b.r(),c=y+(v-y)*t+4*b.r();
        const ex=a+h*dx+6*b.r()-3,ey=c+h*dy+5*b.r()-2.5;
        b.stroke([a,c,a+.32*dx,c+.45*dy,ex-.32*dx,ey-.18*dy,ex,ey],
          width*(.45+b.r()),i%3?col:light,.36+b.r()*.44,.87);
      }
    });
  }
}

export function gaze(b,x,y,r,iris='gold'){
  b.group('Iris and reflected sky',.24,()=>{
    const deep=b.opts?.dark?'paper':'ink',shine=b.opts?.dark?'ink':'snow';
    b.dot(x,y,r*1.44,r*1.28,'warm',.91);
    b.dot(x,y,r*1.25,r*1.15,shine,.85);
    b.dot(x,y,r*1.12,r*1.05,iris,.98);
    b.dot(x-.11*r,y-.04*r,r*.86,r*.91,deep);
    b.dot(x-.4*r,y-.43*r,.26*r,.21*r,shine,1,-.4);
    b.dot(x+.41*r,y+.38*r,.12*r,.095*r,shine,.88);
    b.stroke([x-r*1.64,y,x-r*.75,y-r*1.7,x+r*.64,y-r*1.7,x+r*1.76,y-r*.23],r*.29,deep,.93);
  });
}
