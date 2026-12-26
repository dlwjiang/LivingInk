import { ribbon } from '../ribbons.js';
import { flow, stain } from '../watercolor.js';
import { axis } from './botanical.js';

// A broad, interrupted stroke follows the limb. Shorter marks of bark go
// around the joints, crossing the silhouette only at a few broken spurs.
export function wood(b,line,radii,alpha=1,fade=false){
  const last=line.length-1,root=line[0],tip=line[last];
  const limb=ribbon(line,(_,i)=>radii[i]);
  const shape=limb.shape(),dark='coal';
  b.group('Lay in weathered wood',.51,()=>{
    b.wash(shape,flow(...root,...tip,['warm',fade?0:.88],['warm',.93,.17],
      [dark,.95,.61],['bark',.85]),alpha,.72);
    b.wash(limb.shape(t=>.37*Math.cos(t*22),1),
      flow(...root,...tip,[dark,fade?0:.78],['ink',.94],[dark,.5]),.66*alpha,.61);
    b.clip(shape,()=>{
      b.wash(limb.shape(-1,t=>-.79+.25*Math.cos(32*t)),
        flow(...root,...tip,[dark,fade?0:.86],dark,dark),alpha*.55,.52);
      b.wash(limb.shape(t=>-.38+.16*Math.sin(t*39),t=>-.08+.35*Math.sin(t*41)),'mist',.45*alpha,.68);
    });
  },'bloom',t=>line[Math.round(t*last)]);
  for(let i=1;i<=last;i++){
    const a=line[i-1],z=line[i],p=axis(a,z),w=(radii[i]+radii[i-1])*.5;
    const angle=Math.atan2(z[1]-a[1],z[0]-a[0]);
    const split=fade&&i===1;
    b.group(split?'Let the bristles part':'Follow the grain around a knot',.25,()=>{
      b.clip(shape,()=>{
        stain(b,...p(.59),w*(split?1.34:2),w,angle,['stone','warm','coal'],.62*alpha,9);
        if(i<last&&!split)stain(b,...z,w,w*1.86,angle,['ink','bark'],.8*alpha,6);
      });
      for(let j=0;j<Math.max(split?15:4,w);j++){
        const offset=(b.r()-.5)*1.96,dx=w*(b.r()-.5)*.4;
        const t=split?.62*b.r()-.24:b.r()*.45;
        const h=w*offset,k=radii[i]*offset;
        const d=split?.47+b.r()*.45:.58+b.r()*.47;
        const pigment=j%3===1?'mist':(j%4===2?'bark':'ink');
        b.stroke([...p(t,h),...p(.43,h+dx),...p(.72,k-dx),...p(d,k)],
          Math.min(3.2,w*(.11+.28*b.r())),pigment,(.23+.41*b.r())*alpha,.88);
      }
      if(i!==last&&w>=2){
        const [x,y]=z;
        for(let j=0;j<6;j++){
          const side=b.r()>.45?1:-1,h=side*radii[i]*(.51+.61*b.r());
          const [u,v]=p(.75+b.r()*.29,h);
          const size=Math.min(w*.38,3.5);
          b.lobe(u,v,size*(.42+1.36*b.r()),size*(.43+.62*b.r()),angle+.81*b.r(),
            j%3?'ink':'warm',(.53+.42*b.r())*alpha,.48);
        }
        b.lobe(x,y,w*.54,w*.31,angle+.3,'ink',.48*alpha,.37);
        b.dot(x,y-1,Math.max(.77,w*.23),Math.max(.62,w*.11),'mist',alpha*.58,angle);
      }
    });
  }
}
