import { LivingInk } from '../../core/registry.js';
import { bloom, strokes } from '../marks.js';

const rim=[[111,196],[163,211],[219,220],[285,220],[343,211],[395,196]];
const tips=[[81,386],[181,427],[207,466],[309,445],[325,405],[425,367]];
const tentacles=rim.map(([x,y],i)=>Array.from({length:13},(_,j)=>{
  const t=j/12,[u,v]=tips[i];
  return [x+(u-x)*t+Math.sin(Math.PI*t)*Math.sin(8*t+i*1.9)*24,y+(v-y)*t];
}));

// Interpolate the chain stations with a continuous tangent at each fold.
function curves(points){
  return points.slice(1).map((q,j)=>{
    const p=points[j],a=points[j-1]??p,z=points[j+2]??q;
    return [...p,...p.map((v,k)=>v+(q[k]-a[k])/6),...q.map((v,k)=>v-(z[k]-p[k])/6),...q];
  });
}

function arm(b,i){
  const line=tentacles[i],wide=i>0&&i<5,w=wide?16:6;
  const edge=(side,scale=1)=>line.map(([x,y],j)=>{
    const t=j/12;
    return [x+side*w*scale*(1-t)**.64*(.86+.29*Math.sin(j*2.3+side)),y];
  });
  const left=edge(-1),right=edge(1);
  const trace=points=>curves(points).map(c=>' C'+c.slice(2)).join('');
  const veil='M'+left[0]+trace(left)+' L'+right.at(-1)+trace(right.slice().reverse())+'Z';
  b.wash(veil,i%2?'ice':'mist',wide?.34:.22,.73);
  b.clip(veil,()=>{
    for(let j=1;j<11;j+=2){
      const [x,y]=line[j];
      b.lobe(x,y,w,15,Math.sin(j)*.4,j%4===1?'slate':'blossom',.22);
    }
  });
  for(const side of [-1,1]){
    const fringe=edge(side,1.08);
    b.group('Pleat the oral veil',.48,()=>{
      for(let j=0;j<12;j++){
        const [x,y]=fringe[j],[u,v]=fringe[j+1],h=side*(12-j)*(wide?1.13:.54);
        if(wide){
          const path='M'+[x,y]+' C'+[x+h*2,y+6,u-h*.4,v-7,u+h,v]
            +' Q'+[u-1.3*h,v-3,x,y]+'Z';
          b.wash(path,j%2?'petal':'ice',.35+.28*b.r(),.65);
          b.stroke([x,y,x+h*1.7,y+7,u-h*.2,v-8,u+h,v],2.8,'snow',.81);
          for(let k=0;k<4;k++){
            const t=b.r(),r=.54+1.65*b.r();
            b.dot(x+(u-x)*t+h*.45,y+(v-y)*t,r,r*.78,k%2?'slate':'blossom',.47);
          }
        }
        b.tendril([x,y,x+h,y+6,u+h,v-5,u,v],wide?2.7:1.6,side<0?'slate':'warm',.58);
      }
    });
  }
  // Long, loose filaments slip out from underneath each pleated arm.
  for(const d of [-1,0,1]){
    const thread=line.map(([x,y],j)=>[x+d*(j+14*Math.sin(j*.83+i)*Math.sin(j*Math.PI/12)),y]);
    const segments=curves(thread);
    b.group('Silk filament',.33,()=>{
      for(const c of segments) b.tendril(c,d?1.9:3.2,d===0?'coal':d<0?'slate':'blossom',d?.54:.69);
    });
  }
}

function bell(b){
  const dome='M83 193 C87 103 162 42 252 44 C347 40 420 112 423 193 Q406 214 378 209 Q360 228 333 221 Q304 239 278 229 Q252 244 227 229 Q196 238 171 221 Q146 227 125 208 Q100 213 83 193Z';
  const light=b.opts.dark?'ink':'snow';
  b.wash(dome,'ice',.38,1.24);
  b.clip(dome,()=>{
    b.wash('M77 194 Q242 124 433 188 L435 253 77 253Z','slate',.26);
    bloom(b,145,149,35,69,.6,'slate',.44);
    bloom(b,305,88,65,27,.28,'mist',.49);
    bloom(b,249,150,66,37,0,'blossom',.22);
    b.lobe(227,92,76,28,-.22,light,.27);
    // Branch the radial canals under the glass. Stagger the forks so
    // neighbouring channels leave a lacework of lighter, unpainted windows.
    function canal(d,t){
      const u=1-t;
      return [253+d*169*(1-u**2.1),52+u*t*(22+47*d*d)+t*t*(178-37*d*d)];
    }
    for(let i=-6;i<=6;i++){
      const d=i/6,x=253+d*169,y=231-38*d*d;
      const rib=[253,52,253+d*118,59+16*d*d,x,112,x,y];
      b.group('Branch a radial canal',.34,()=>{
        b.stroke(rib,9,'ice',.34);
        b.stroke(rib,2.4,'slate',.54);
        b.stroke([x-4,y,x-6,128,253+d*117,59+16*d*d,253,52],3.4,light,.47);
        for(const side of [-1,1]){
          const split=.42+b.r()*.21;
          const pt=(t,k=0)=>canal(d+side*.083*k,t);
          b.stroke([...pt(split),...pt(.72,.94),...pt(.87,.54),...pt(1,1)],1.4,'teal',.55,.28);
          b.stroke([...pt(.73,.53),...pt(.84,1),...pt(.84,.85),...pt(.96,1.42)],1.15,'slate',.59,.14);
        }
        for(let j=0;j<13;j++){
          const r=.86+1.54*b.r(),k=d+(b.r()-.5)*.14;
          b.dot(...canal(k,.4+b.r()*.56),r,r*.77,j%4?light:'teal',.69);
        }
      });
    }
    // Four open horseshoes face the centre of the bell.
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+.63;
      const pt=(u,v)=>[253+u*Math.cos(a)-v*Math.sin(a),137+.79*(u*Math.sin(a)+v*Math.cos(a))];
      const loop='M'+pt(11,-7)+' C'+pt(59,-51)+' '+pt(66,49)+' '+pt(11,8)
        +' C'+pt(49,26)+' '+pt(49,-27)+' '+pt(11,-7)+'Z';
      b.wash(loop,'blossom',.69,1.15);
      b.group('Granulate a rose horseshoe',.21,()=>{
        b.clip(loop,()=>{
          for(let j=0;j<26;j++){
            const a=(b.r()-.5)*4.45;
            b.dot(...pt(29+20*Math.cos(a),19*Math.sin(a)),2.8,2.1,j%3?'rust':'petal',.63);
          }
        });
      });
      b.stroke([...pt(12,-8),...pt(56,-46),...pt(64,47),...pt(12,8)],3,'coal',.58);
      b.stroke([...pt(16,-7),...pt(47,-32),...pt(55,30),...pt(16,8)],3,light,.81);
    }
  });
  strokes(b,[
    [6,'slate',.8,83,194,88,93,173,40,256,44],
    [5,'coal',.6,309,51,381,66,420,141,423,194],
    [9,light,.8,111,132,140,78,204,49,263,52],
    [4,'slate',.76,84,193,170,155,342,156,423,193],
    [8,'ice',.8,84,192,151,239,341,249,423,192],
    [4,light,.98,87,191,168,235,341,241,420,191]
  ]);
  for(let j=0;j<8;j++){
    const point=t=>[85+t*42,193+38*Math.sin(t*Math.PI/8)];
    const [x,y]=point(j),[u,v]=point(j+1);
    b.stroke([x,y,x+9,y+9,u-9,v+10,u,v],4,'slate',.83);
    b.stroke([x,y-2,x+10,y+5,u-8,v+7,u,v-2],3,light,.97);
    b.group('Fringe a scallop',.18,()=>{
      for(let i=0;i<13;i++){
        const t=i/13,[a,c]=point(j+t),h=4+17*b.r(),d=(j+t-4)*2;
        const z=c+Math.sin(Math.PI*t)*7;
        b.tendril([a,z,a+d*.51,z+5,a+d-3,z+h*.7,a+d,z+h],.92+b.r(),i%3?'slate':'blossom',.64);
      }
      b.dot(x,y,3.2,3.2,'teal',.83);
      b.dot(x-1,y-1,1.7,1.7,light,.94);
    });
  }
}

LivingInk.registerSubject({
  id:'jellyfish', name:'Moon Jellyfish', kind:'fauna', archetype:'radialPulse', group:'Drifters',
  summary:'Glass bell with branching canals, rose horseshoes and pleated oral arms',
  spec:{center:[253,149],rim,tentacles,rate:2.28},
  labels:{tentacle0:'Left fringe',tentacle1:'Left outer arm',tentacle2:'Left inner arm',
    tentacle3:'Right inner arm',tentacle4:'Right outer arm',tentacle5:'Right fringe',bell:'Moon bell and four horseshoes'},
  layers:{tentacle0:b=>arm(b,0),tentacle5:b=>arm(b,5),tentacle1:b=>arm(b,1),
    tentacle4:b=>arm(b,4),tentacle2:b=>arm(b,2),tentacle3:b=>arm(b,3),bell}
});
