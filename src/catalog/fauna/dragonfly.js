import { LivingInk } from '../../core/registry.js';
import { flow, pool, stains, lines } from '../watercolor.js';
import { trace } from '../ribbons.js';

const wings=[[[242,173],[22,126]],[[264,173],[484,126]],[[242,193],[28,245]],[[264,193],[478,245]]];
// Distances from the midline followed by the leading and trailing margins.
// The broad hindwing heels carry extra rows of cross-veins.
const fore=[[11,165,182],[37,155,193],[69,143,198],[106,136,193],[139,126,186],
  [172,113,171],[191,110,159],[206,110,150],[226,115,140],[231,126,126]];
const back=[[11,187,204],[37,195,253],[70,202,274],[107,210,282],[139,212,278],
  [176,214,273],[194,218,268],[209,224,262],[221,231,255],[225,245,245]];

function wing(b,index){
  const d=index%2?1:-1,hind=index>=2,edges=hind?back:fore;
  const p=(x,y)=>[253+x*d,y];
  const top=edges.map(([x,y])=>p(x,y)),low=edges.map(([x,,y])=>p(x,y)).reverse();
  const shoulder=top.at(-2),heel=low[1];
  const round=' Q'+[top.at(-1)[0],shoulder[1]+3,...top.at(-1)]+' Q'+[low[0][0],heel[1]-3,...heel];
  const membrane='M'+top[0]+trace(top.slice(0,-1))+round+trace(low.slice(1))+'Z';
  const [x,y]=top[0],[u,v]=low[0];
  const at=(t,h)=>{
    const i=Math.min(edges.length-2,Math.floor(t)),f=t-i,[r,a,z]=edges[i],[s,c,k]=edges[i+1];
    return p(r+(s-r)*f,(1-h)*(a+(c-a)*f)+h*(z+(k-z)*f));
  };
  b.wash(membrane,flow(x,y,u,v,'mist',['pearl',.62],'pearl',['mist',.63]),.31,.72);
  b.clip(membrane,()=>{
    stains(b,[[...p(32,y+12),22,16,.17*d,['ash','wheat','silver'],.37]]);
    b.wash('M'+p(12,y-8)+' L'+p(113,y-31)+' '+p(83,y+18)+' '+p(13,y+33)+'Z',
      flow(x,y,...p(87,y),'stone',['mist',.01]),.57,.21);
    function join(a,z,width,color,opacity){
      const q=[(2*a[0]+z[0])/3,(2*a[1]+z[1])/3],r=[(a[0]+2*z[0])/3,(a[1]+2*z[1])/3];
      // Carry the brush past each intersection, keeping the dry skips
      // between veins rather than at every single corner of every cell.
      b.stroke([2*a[0]-q[0],2*a[1]-q[1],...a,...z,2*z[0]-r[0],2*z[1]-r[1]],
        width,color,opacity,.21);
    }
    const levels=hind?[0,.086,.19,.34,.51,.68,.83,.97,1.13]:[0,.12,.25,.41,.56,.72,.89,1.04];
    let last;
    for(let part=0;part<4;part++){
      b.group('Cross-veins in the transparent cells',.31,()=>{
        for(let i=part*7;i<(part+1)*7;i++){
          const column=[];
          for(let j=0;j<levels.length;j++){
            const step=i===27||i===0?i:i+(j%2?.42:.04)+.18*b.r();
            const t=step/27*9,h=levels[j]+(j?.054*(b.r()-.5):0);
            const q=at(t,h);
            if(last){
              const primary=j===0||j===1||j===2||j===4||j===levels.length-2;
              const w=j<2?1.3:primary?.97:.72;
              join(last[j],q,w,j<=2?'warm':'stone',j===0?.77:j<2?.62:primary?.45:.37);
            }
            if(j&&i>1&&i<27&&(i>8||j<2||i%2===0)){
              join(column[j-1],q,.67+.4*b.r(),i===13?'warm':'ash',.28+.24*b.r());
            }
            column.push(q);
          }
          last=column;
        }
      },'stagger');
    }
    b.group('Nodus and branching veins',.32,()=>{
      for(const [t,h,r,s] of [[0,.2,1,.21],[0,.49,1.7,.25],[0,.55,1.4,.4],[1.3,.36,2.8,.24],[1,.35,1.9,.7],
        [2,.26,3.4,.08],[2.7,.01,3,.15],[3,.15,3.3,.33],[4,.31,5.7,.08]]){
        join(at(t,h),at(r,s),1.19+b.r()*.55,'warm',.57+.31*b.r());
      }
      if(hind){
        join(at(.15,.5),at(1.1,.84),1.39,'warm',.61);
        join(at(.8,.72),at(2.25,.35),1.43,'ash',.62);
      }
    });
    b.stroke([x,y,...at(2,-.09),...at(5,-.13),u,v],3.4,'warm',.69);
    b.stroke([x,y+4,...at(1,.22),...at(3,.13),...at(4,.041)],1.91,'warm',.77);
    b.stroke([x,y+10,...at(2,.61),...at(3,.33),...at(6,.53)],1.3,'warm',.58);
  });
  const [r,s]=at(6.04,.073),angle=(hind?.31:-.16)*d;
  b.lobe(r,s,12,2.86,angle,'flint',.93,.18);
  b.dot(r-d*2,s-.55,7.9,.94,'shale',.94,angle);
  b.stroke([...at(5,.02),...at(7,0),...at(7.8,-.12),u,v],1.46,'warm',.86);
}

function abdomen(b){
  const stations=[[205,11],[224,14],[244,12],[264,10.6],[297,11],[334,12],[367,12.7],[395,10.9],[418,9.8],[432,6.2]];
  for(let i=0;i<stations.length-1;i++){
    const [y,w]=stations[i],[v,r]=stations[i+1],k=(y+v)/2;
    const shape='M'+[253-w,y]+' Q'+[254,y-7,253+w,y]+' Q'+[255+r,k,253+r,v]+' Q'+[250,v+5,253-r,v]+' Q'+[252-r,k,253-w,y]+'Z';
    b.group('Blue abdominal segment '+(i+1),.24,()=>{
      b.wash(shape,flow(253-w,k,253+w,k,'flint','river','azure','river','slate','blue'),.87,.65);
      b.clip(shape,()=>{
        b.lobe(250,k-4,w*.78,(v-y)*.39,.15,'ice',.57,.39);
        b.stroke([254,y-1,252,y+9,256,k+6,253,v+2],i<4?2.1:3.2,'slate',.68);
        for(const d of [-1,1]){
          const a=253+.65*w*d;
          b.lobe(a,k,w*.32,.44*(v-y),0,'azure',.71,.36);
          b.stroke([a,y+1,a+2,k-3,a-1,k+2,a,v-3],2.27,'ice',.87);
          b.lobe(a,y+1,w*.35,2.9+i*.37,-d*.27,'flint',.81,.32);
        }
      });
      b.stroke([252-r,v-2,248,v+2,260,v+1,254+r,v-2],2.4,'flint',.88);
      b.lobe(253,v-1,2.6,i>2?5.6:3.6,0,'coal',.76,.28);
      b.dot(249,k-6,1.2,2.9,'glacier',.76,.28);
    });
  }
  b.lobe(253,433,5.8,3.4,0,'warm',.97);
  for(const d of [-1,1])b.stroke([253+d*6,426,253+d*4,434,253+d*3,440,253+d*2,442],3.1,'coal',.98);
}

function body(b){
  abdomen(b);
  for(const d of [-1,1]){
    const p=(r,y)=>[253+d*r,y];
    b.group('Jointed legs and small hooked feet',.44,()=>{
      for(const leg of [[[9,156],[35,133],[35,109],[42,93]],[[12,170],[27,193],[29,228],[28,243]],
        [[11,187],[25,213],[27,256],[33,280]]]){
        for(let i=0;i<3;i++){
          const [u,v]=leg[i],[a,z]=leg[i+1];
          const path=[...p(u,v),...p(.71*u+.29*a,v+.21*(z-v)),...p(.11*u+.89*a,z-.2*(z-v)),...p(a,z)];
          b.stroke(path,[4.2,3.5,2][i],'coal',.77);
          b.lobe(...p(a,z),[2.6,1.72,1.28][i],2.26,0,'flint',.82);
        }
        const [a,z]=leg.at(-1);
        b.stroke([...p(a,z-4),...p(a,z),...p(a+3,z+3),...p(a,z+5)],1.75,'coal',.88);
      }
    });
  }
  const thorax='M253 133 C221 140 226 180 238 192 Q235 216 253 213 Q275 219 269 192 C279 171 277 139 253 133Z';
  b.wash(thorax,flow(230,173,275,173,'stone','warm','slate','warm','stone'),.97,.83);
  b.clip(thorax,()=>{
    stains(b,[[247,163,15,23,.39,['warm','flint','silver'],.74],[260,187,12,18,.19,['blue','flint','stone'],.76]]);
    for(const d of [-1,1]){
      b.lobe(253+d*8,155,8.3,14,-.27*d,'river',.89);
      b.lobe(253+d*10,154,4.8,11,-.26*d,'ice',.72);
      b.stroke([253,143,253+d*21,155,253+d*21,169,253+d*7,189],3,'mist',.91);
      b.stroke([253+d*14,175,253+d*17,183,253+d*9,192,253,210],4,'coal',.8);
      for(const y of [172,192]){
        b.dot(253+12*d,y,5,5.9,'coal',.84);
        b.dot(253+12*d,y-1,3.1,4.3,'lake',.76);
        b.dot(252+12*d,y-2,1.57,2.26,'mist',.91);
      }
    }
    for(const y of [172,197]){
      b.lobe(253,y,8.8,10,0,'blue',.98);
      b.lobe(253,y-1,5.7,8,-.16,'lake',.98);
      b.lobe(252,y-2,3.6,5.2,.32,'ice',.93);
      b.dot(251,y-4,1.6,2.3,'rice',.83);
    }
  });
  b.lobe(253,122,12,13,0,'warm',.92,.09);
  b.lobe(253,112,8,2.7,.13,'mist',.92);
  lines(b,[[2.5,'stone',.83,240,121,237,143,257,139,270,137],
    [3.4,'coal',.82,242,213,246,207,257,207,266,214]]);
  for(const d of [-1,1]){
    const x=253+d*12;
    b.dot(x,126,13.9,11.5,d===1?'warm':'coal',.99,.73*d);
    b.dot(x,125,13,10.1,pool(x-3,124,13,'ice','river','flint','ink'),.96,.73*d);
    b.group('Light on the compound eye',.32,()=>{
      for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
        if(i*i+j*j<10)b.dot(x+3.1*i+1.43*(j%2),124+3*j,1.15,.87,j>1?'slate':'ice',.18+.32*b.r(),d*.43);
      }
      b.dot(x-4,122,3.2,1.47,'rice',.87,-.4*d);
      b.dot(x+1,120,1.3,1,'paper',.87);
    });
  }
}

LivingInk.registerSubject({
  id:'dragonfly',name:'Pond Dragonfly',kind:'fauna',archetype:'hingedFlitter',group:'Flitterers',
  summary:'Four wings with a fine net of veins, dark stigmas and blue abdominal rings',
  spec:{center:[253,210],axis:[[253,122],[253,160],[253,194],[253,230],[253,295],[253,362],[253,439]],
    wings,buzz:44,perchSweep:.12,feet:[253,212]},
  labels:{wing0:'Left forewing and stigma',wing1:'Right forewing and stigma',wing2:'Left hindwing lattice',
    wing3:'Right hindwing lattice',body:'Faceted eyes and blue rings'},
  layers:{wing2:b=>wing(b,2),wing3:b=>wing(b,3),wing0:b=>wing(b,0),wing1:b=>wing(b,1),body}
});
