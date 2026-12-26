import { LivingInk } from '../../core/registry.js';
import { bloom, strokes } from '../marks.js';

const wings=[[[242,173],[35,91]],[[264,173],[471,91]],[[242,193],[44,258]],[[264,193],[462,258]]];

function wing(b,index){
  const [[x,y],[u,v]]=wings[index],hind=index>1;
  // Span and chord coordinates keep cross veins joined to their long veins.
  const at=(t,h)=>[x+(u-x)*t,y+(v-y)*t+h];
  const edge=[...at(0,0),...at(.26,hind?-28:-18),...at(.97,-43),...at(1,0)];
  const rim=[...at(1,0),...at(1.03,30),...at(.66,27),...at(.45,23)];
  const heel=[...at(.45,23),...at(.22,hind?46:22),...at(.12,hind?39:12),...at(0,0)];
  const membrane='M'+at(0,0)+' C'+edge.slice(2)+' C'+rim.slice(2)+' C'+heel.slice(2)+'Z';
  b.wash(membrane,'ice',.29,1.24);
  b.clip(membrane,()=>{
    b.lobe(...at(.52,0),96,20,Math.atan2(v-y,u-x),'mist',.23);
    bloom(b,...at(.13,6),32,18,0,hind?'amber':'teal',.74);
    b.wash('M'+at(.01,-1)+' Q'+[...at(.09,-11),...at(.34,-1)]+' L'+at(.18,11)+' '+at(.27,25)+' '+at(0,22)+'Z',hind?'rust':'jade',.29,.83);
    b.wash('M'+at(.68,-32)+' L'+at(.92,-22)+' '+at(.77,31)+' '+at(.59,29)+'Z','snow',.38,.61);
    b.stroke([...at(0,0),...at(.22,-11),...at(.71,-28),...at(1,-3)],8,'snow',.58);
    // Stagger the cross-veins. Near the root the anal field opens
    // into extra rows of smaller cells, especially on the hindwing.
    let column=[];
    const join=(a,c,w,opacity,color='slate')=>{
      const mid=[(a[0]+c[0])/2,(a[1]+c[1])/2];
      b.stroke([...a,...mid,...mid,...c],w,color,opacity,.13);
    };
    const levels=[0,.13,.31,.5,.66,.79,.94,1.12];
    for(let span=0;span<4;span++){
      b.group('Wing cells',.18,()=>{
        for(let i=span===0?0:span*5+1;i<=span*5+5;i++){
          const points=[];
          for(const [j,level] of levels.entries()){
            const t=i===0||i===20?i/20:(i+(j%2?-.4:.06)+b.r()*.23)/20;
            const height=Math.sin(t*Math.PI)**.68;
            const top=-27*height;
            const base=26*height+(hind?20:5)*Math.sin(2*Math.PI*t)**2*Math.max(0,1-2*t);
            const point=at(t,top+(base-top)*level+(b.r()-.5)*1.8);
            if(i)join(column[j],point,j===1||j===3?1.83:.91,.78,j===1?'blue':'slate');
            if(j>0&&i>1&&i<20&&(j!==3||i>=9||i%2===1))join(points[j-1],point,.84,.59);
            points.push(point);
          }
          column=points;
        }
      });
    }
    b.group('Nodus and radial branches',.17,()=>{
      for(const [t,h,z,a] of [[.09,6,.31,9],[.17,-6,.29,5],[.32,7,.46,-25],[.31,8,.22,25],[.41,-11,.43,-25]]){
        join(at(t,h),at(z,a),2.15,.89,'blue');
      }
      b.dot(...at(.43,-22),2.1,2.6,'ink',.88);
    });
    b.stroke([...at(0,1),...at(.2,21),...at(.41,9),...at(.81,26)],2.2,'teal',.66);
    b.stroke([...at(.74,-23),...at(.8,-23),...at(.89,-19),...at(.93,-13)],7,'ink',.95);
  });
  b.stroke(rim,1.8,'slate',.82,.39);
  b.stroke(heel,1.88,'teal',.78,.24);
  b.stroke(edge,2.7,'blue',.91,.56);
  b.stroke([...at(0,1),...at(.06,-3),...at(.19,-9),...at(.34,-11)],4,'coal',.87);
  b.dot(...at(.84,-19),8,2.4,'coal',.96,Math.atan2(v-y,u-x));
}

function body(b){
  for(const s of [-1,1]){
    const x=d=>253+s*d;
    for(const [k,h,t,f] of [[29,143,47,126],[39,180,54,160],[34,213,53,228]]){
      b.stroke([x(8),181,x(16),180,x(k-6),h,x(k),h],4,'coal',.92);
      b.stroke([x(k),h,x(k+7),h,x(t-5),f,x(t),f],2.7,'ink',.94);
      b.dot(x(k),h,1.8,1.9,'ink');
      b.stroke([x(t-6),f,x(t),f,x(t+7),f-6,x(t+5),f-9],1.86,'ink',.91);
    }
  }
  b.wash('M246 192 Q245 251 248 320 C251 371 244 409 251 443 L256 443 C265 400 255 383 259 335 L263 197Z','ink',.98);
  for(let i=0;i<9;i++){
    const y=205+26*i,w=[11,9,7,6,5.8,5.5,6,7,5][i];
    b.group('Abdominal ring '+(i+1),.13,()=>{
      b.wash('M'+[253-w,y]+' Q'+[255,y-4,253+w,y]+' Q'+[251+w,y+11,253+w,y+26]+' L'+[253-w,y+26]+' Q'+[255-w,y+11,253-w,y]+'Z','blue',.97);
      b.stroke([252-w*.55,y,247,y+5,251,y+22,252,y+27],w,'teal',1,.72);
      b.stroke([254,y+3,257,y+9,257,y+19,255,y+26],w*.72,'ink',.92);
      b.dot(253,y+1,w,1.9,i%3?'ice':'buff',.95);
      for(const s of [-1,1]){
        b.lobe(253+s*w*.54,y+6,w*.28,4.1,.14*s,i===6||i===7?'gold':'ice',.95);
        b.stroke([253+s*w*.52,y+7,253+s*w*.45,y+11,253+s*w*.21,y+15,253+s*w*.53,y+22],1.8,'jade',.89);
      }
      b.dot(251,y+5,1.4,3,'snow',.82);
      b.dot(253,y+24,w*.94,2,'ink',.97);
    });
  }
  strokes(b,[[3,'ink',1,251,436,248,443,245,446,250,450],[3,'ink',1,255,436,260,444,259,447,256,450]]);
  const cuirass='M252 134 C214 148 229 203 247 215 Q254 219 263 212 C277 196 289 143 252 134Z';
  b.wash(cuirass,'blue',1);
  b.clip(cuirass,()=>{
    bloom(b,241,176,13,30,.1,'teal',1);
    bloom(b,268,178,14,35,-.1,'ink',.94);
    for(const s of [-1,1]){
      b.lobe(253+10*s,163,9,18,.26*s,'teal',.93);
      b.stroke([253,143,253+23*s,147,253+21*s,170,253+5*s,188],4,'jade',.9);
      b.stroke([253+21*s,175,253+18*s,189,253+6*s,192,253,210],3,'ice',.84);
      b.stroke([253+6*s,138,253+13*s,144,253+20*s,144,253+19*s,158],3.8,'buff',.86);
      for(const h of [171,191]){
        b.dot(253+15*s,h,5,5.4,'blue',.96);
        b.dot(253+15*s,h-1,3.4,4.4,'teal',1);
        b.dot(252+15*s,h-2,1.6,2.2,'ice',.94);
      }
    }
    b.stroke([247,144,255,157,246,172,252,195],3,'snow',.79);
  });
  b.dot(253,125,22,19,'coal');
  for(const s of [-1,1]){
    const x=253+15*s;
    b.stroke([x,116,x,104,x+s*5,100,x+s*8,94],2,'ink',.9);
    b.dot(x,121,15,19,'teal',1,s*.46);
    b.dot(x,119,13,16,b.opts?.dark?'paper':'ink',.95,s*.46);
    b.lobe(x-3,113,8,6,-.36,'slate',.86);
    b.dot(x-5,111,4,2.6,b.opts?.dark?'ink':'snow',.98,-.5);
    b.group('Facet the compound eye',.21,()=>{
      for(let j=-3;j<=4;j++) for(let i=-3;i<=3;i++){
        const t=i+Math.abs(j%2)*.5;
        if((t/3.5)**2+(j/4.6)**2>1)continue;
        b.dot(x+t*3-1,120+j*3,1.35,.92,j>1?'jade':'ice',.23+.38*b.r(),s*.36);
      }
    });
    b.stroke([x-10,115,x-15,128,x-5,145,x+8,132],2.3,'teal',.94);
    b.dot(x+4,109,1.8,1.1,b.opts?.dark?'ink':'snow',.91);
  }
  b.dot(253,129,3,2,'gold');
}

LivingInk.registerSubject({
  id:'dragonfly',name:'Pond Dragonfly',kind:'fauna',archetype:'hingedFlitter',group:'Flitterers',
  summary:'Four veined wings hovering and darting over reeds',
  spec:{center:[253,210],axis:[[253,120],[253,160],[253,194],[253,230],[253,295],[253,362],[253,445]],
    wings,buzz:44,feet:[253,212]},
  labels:{wing0:'Left forewing and stigma',wing1:'Right forewing and stigma',wing2:'Left hindwing lattice',
    wing3:'Right hindwing lattice',body:'Faceted eyes and indigo rings'},
  layers:{wing2:b=>wing(b,2),wing3:b=>wing(b,3),wing0:b=>wing(b,0),wing1:b=>wing(b,1),body}
});
