import { LivingInk } from '../../core/registry.js';
import { spline } from '../../core/math.js';
import { trace } from '../ribbons.js';
import { flow, pool, stain } from '../watercolor.js';
import { frame, point, stalk } from './botanical.js';

const stems=[
  spline([[226,480],[230,400],[232,297],[266,192],[275,127]],16),
  spline([[205,477],[189,415],[203,314],[193,266],[168,220]],15),
  spline([[254,479],[260,344],[262,270],[279,216],[308,185],[331,193],[338,232]],24),
  spline([[265,465],[290,367],[349,288],[389,231],[397,174]],16),
  spline([[242,478],[246,426],[218,386],[176,358],[128,359],[96,398]],12),
  spline([[247,472],[254,428],[286,371],[333,326],[403,309]],12)
];
const clusters=[
  {stem:0,root:stems[0].at(-1),tip:[272,24]},
  {stem:1,root:stems[1].at(-1),tip:[119,143]},
  {stem:2,root:stems[2].at(-1),tip:[339,278]},
  {stem:3,root:stems[3].at(-1),tip:[399,134]}
];

function bristles(b,line,w,n){
  b.group('Flick out the fine hairs',.33,()=>{
    for(let j=0;j<n;j++){
      const i=1+Math.floor(b.r()*(line.length-2));
      const p=line[i],q=line[i+1],t=b.r(),u=p[0]+t*(q[0]-p[0]),v=p[1]+t*(q[1]-p[1]);
      const angle=Math.atan2(q[1]-p[1],q[0]-p[0]);
      const dir=(j%2?1:-1)*(1.22+b.r());
      const {curve}=frame(u,v,angle+dir);
      b.stroke(curve(.5*w,0,w,0,w+1,0,w+1+4.4*b.r(),-.8),.85,'cedar',.49,.39);
    }
  });
}

function stem(b,i){
  stalk(b,stems[i],2.9,i<2?3.5:2.8,'willow','olive',i===2?.73:.81);
  bristles(b,stems[i],3,41);
}
function foliage(b,c,w){
  // Deep sinuses lie between the irregular lobes of the dry, glaucous leaves.
  const at=(t,h)=>{
    const [x,y]=point(c,t),[u,v]=point(c,t+.002),d=Math.hypot(u-x,v-y);
    return [x+h*(y-v)/d,y+h*(u-x)/d];
  };
  const side=s=>{
    const points=[at(0,0)];
    for(let j=0;j<6;j++){
      const t=.12+.122*j+(s>0?.042:0);
      const r=s*w*(.6+.48*b.r())*(1.28-.68*t);
      points.push(at(t-.09,r*.22),at(t-.057,r*.69),at(t+.032,r),at(t+.021,r*.58),at(t+.054,r*.51));
    }
    points.push(at(.93,s*w*.29),at(1,0));
    return points;
  };
  const left=side(-1),right=side(1).reverse();
  const d='M'+at(0,0)+trace(left)+trace(right)+'Z';
  b.group('Break the edges of a lobed leaf',.49,()=>{
    b.wash(d,flow(...at(0,0),...at(1,0),'olive','lichen','willow'),.49,.51);
    b.clip(d,()=>{
      b.stroke(c,w*.84,'olive',.24,.63);
      for(let i=1;i<=6;i++){
        const t=.127*i;
        b.stroke([...at(t-.17,0),...at(t-.08,w*.19),...at(t,w*.37),...at(t+.03,w*.71)],
          1.5,'warm',.64,.53);
        b.lobe(...at(t,w*(b.r()-.5)),w*.59,w*.57,t,'mist',.26,.41);
      }
    });
    b.stroke(c,2.1,'cedar',.7,.31);
  },'stagger',t=>point(c,t));
}

function bud(b){
  const shape='M338 228 C323 229 314 256 338 279 C359 272 364 240 338 228Z';
  b.group('Bend a closed bud',.38,()=>{
    b.wash(shape,flow(321,246,358,251,'olive','willow','moss'),.78,.63);
    b.stroke([337,229,339,240,335,258,340,277],1.2,'cedar',.72);
    b.wash('M339 279 Q325 265 339 249 Q339 258 346 261 Q348 266 339 279Z','poppy',.69,.64);
    b.stroke([341,232,354,240,355,264,339,280],3.61,'cedar',.62,.58);
  });
  bristles(b,spline([[336,229],[322,244],[325,263],[338,278],[353,267],[355,243],[343,230]],23),1.4,79);
}
function capsule(b){
  b.lobe(397,184,6,4,.06,'cedar',.84);
  const d='M382 132 Q391 138 415 136 C436 161 413 182 394 178 Q361 172 382 132Z';
  b.group('Round the empty capsule',.31,()=>{
    b.wash(d,pool(392,153,24,'mint','lichen','cedar'),.69,.62);
    b.clip(d,()=>{
      stain(b,403,168,22,11,.06,['warm','olive'],.33);
      for(let i=-3;i<=3;i++){
        b.stroke([398+i*4,132,398+i*9,144,398+i*8,170,395+i*3,180],1.64,'warm',.6,.29);
      }
    });
  });
  b.group('Trace the star of the stigma',.24,()=>{
    b.lobe(399,134,22,6,.08,'bark',.83,.33);
    for(let i=0;i<11;i++){
      const a=i*Math.PI*2/11;
      const {at,curve}=frame(399,133,.09,1,.31);
      const u=20*Math.cos(a),v=22*Math.sin(a);
      b.stroke(curve(0,0,u/2,v/2,.89*u,.94*v,u,v),2.7,'straw',.95,.25);
      b.dot(...at(u,v),2.2,1.64,'warm',.9,a);
    }
    b.dot(399,133,5.4,3.4,'gold',.8);
  });
}

// Each rim was drawn in the local plane of the flower, from one turned
// corner to the next. Accents follow a few particular puckers on that rim.
const petals=[
  [[-77,-24],[-72,-43],[-63,-48],[-57,-58],[-51,-59],[-41,-66],[-33,-64],[-26,-69],[-14,-67],[-9,-62],[1,-60],[12,-51],[20,-29],[7,-3]],
  [[-19,-9],[-23,-38],[-16,-59],[-5,-61],[6,-70],[19,-69],[27,-72],[40,-66],[49,-65],[56,-55],[65,-53],[70,-43],[57,-20],[25,4]],
  [[-5,25],[-23,38],[-47,36],[-64,26],[-81,25],[-91,17],[-94,9],[-101,7],[-106,-5],[-102,-10],[-104,-18],[-96,-27],[-94,-33],[-82,-35],[-74,-30],[-60,-32],[-45,-19],[-24,8]],
  [[9,6],[31,-7],[55,-37],[64,-50],[79,-51],[88,-45],[89,-40],[100,-36],[105,-24],[111,-20],[110,-10],[105,-6],[104,4],[95,7],[88,15],[75,17],[68,26],[51,31],[39,36],[17,32],[-1,24]]
];
function petal(b,f,i,s){
  const {at,curve}=f,rim=petals[i].map(([x,y])=>at(x,y)),front=i>=2;
  const d='M'+at(-4,23)+' Q'+[...at(i%2?-26:-53,i%2?21:14),...rim[0]]+
    trace(rim)+' Q'+[...at(13,23),...at(-4,23)]+'Z';
  b.group('Float vermilion into the paper',.33,()=>{
    const color=pool(...at(0,9),s*(front?109:76),'carmine',['poppy',.91,.46],['peach',.93,.8],['poppy',.71]);
    b.wash(d,color,front?.65:.82,.86);
    b.clip(d,()=>{
      stain(b,...at(i%2?24:-18,6),s*36,s*24,.24,['red','rust','carmine'],.59,13);
      for(let k=0;k<5;k++){
        const [x,y]=petals[i][2+Math.floor((petals[i].length-4)*b.r())];
        b.lobe(...at(x,y),18*s,11*s,b.r()*3.14,['carmine','peach','poppy'][k%3],.31,.42);
      }
    });
  },'bloom',()=>rim[Math.floor(rim.length*.5)]);
  b.group('Catch a crease in the crumpled rim',.23,()=>{
    b.clip(d,()=>{
      const folds=[
        ['M-31 13 C-47 0 -60 -53 -55 -62 Q-38 -15 -9 14Z','M-5 19 C-29 -3 -34 -46 -21 -73 Q-27 -27 2 -10Z'],
        ['M19 13 Q56 -24 33 -73 C54 -69 62 -27 36 -12Z','M-4 -4 Q-13 -23 -11 -59 C20 -41 19 -24 -4 -4Z'],
        ['M-86 -44 C-75 -22 -22 -9 -21 19 Q-29 30 -44 17 Q-60 10 -86 -44Z','M-43 24 C-62 -14 -94 -3 -103 -28 Q-68 4 -43 24Z'],
        ['M8 22 C38 -1 54 -56 68 -42 Q80 -9 39 3Z','M28 25 Q55 -11 108 -23 Q78 -12 28 25Z']
      ];
      for(const [j,fold] of folds[i].entries()){
        b.wash(f.path(fold),flow(...at(0,6),...at(i%2?56:-56,-48),
          'red',j?'peach':'carmine'),j?.34:.49,.57);
      }
      for(let j=3+i%2;j<petals[i].length-2;j+=4){
        const [x,y]=petals[i][j],dx=6+10*b.r();
        const p=curve(x*.36,11,x*.51-dx,y*.37+15,x*.71+dx,y*.78,x,y);
        b.stroke(p,s*(3+6*b.r()),j%3?'poppy':'carmine',.18+.08*b.r(),.51);
        b.stroke(p,.89,'rust',.24,.3);
        b.stroke(curve(x*.37,7,x*.49-dx,y*.41,x*.85+dx,y*.91,x+6,y),s*4,'rice',.13,.69);
      }
    });
  });
}

function bloom(b,x,y,s,a,tilt){
  const f=frame(x,y,a,s,s*tilt),{at,curve,path}=f;
  petal(b,f,0,s);petal(b,f,1,s);
  b.group('Dark spots at the base of the petals',.25,()=>{
    for(let i=0;i<4;i++){
      const t=i*Math.PI/2+.47;
      b.lobe(...at(14*Math.cos(t),8+13*Math.sin(t)),14*s,9*s,a+t,'sepia',.81,.32);
    }
    b.lobe(x,y,s*13,s*12,a,pool(...at(-4,-4),s*16,'straw','olive','bark'),.94,.26);
  });
  b.group('Dust the dark anthers with pollen',.48,()=>{
    for(let i=0;i<41;i++){
      const t=i*2.4,r=17+11*b.r(),u=r*Math.cos(t),v=.79*r*Math.sin(t)+2;
      b.stroke(curve(u*.48,v*.46+9,u*.66,v,u*.96,v+4,u,v),s*1.28,'bark',.97,.28);
      b.lobe(...at(u,v),s*(1.31+1.14*b.r()),s*1.56,a+t,'coal',.95,.23);
      if(i%3===0)b.dot(...at(u+1,v-1),.79,.68,'pollen',.97,t);
    }
    for(let i=0;i<11;i++){
      const t=i*.571,u=9*Math.cos(t),v=7*Math.sin(t);
      b.stroke(curve(-1,-2,0,0,u*.8,v-2,u,v-2),1.66,'straw',.86,.2);
    }
    b.dot(...at(0,-1),3.78*s,2.57*s,'olive',.96,a);
  });
  petal(b,f,2,s);petal(b,f,3,s);
  b.wash(path('M-61 24 C-36 32 -29 8 -14 16 Q-7 21 -3 14 Q17 9 27 16 Q38 17 45 27 Q33 34 12 32 Q8 39 -3 42 Q-25 46 -33 38 Q-47 36 -61 24Z'),
    flow(...at(-61,25),...at(38,25),'peach','poppy','peach'),.91,.76);
  b.stroke(curve(-49,26,-24,7,-7,25,5,12),3.6,'peach',.72,.52);
  b.stroke(curve(-16,16,-11,25,-5,37,7,38),2.91,'red',.44,.38);
  b.stroke(curve(29,17,17,17,8,29,1,34),1.89,'rust',.48,.67);
}

LivingInk.registerSubject({
  id:'poppy',name:'Field Poppy',kind:'flora',archetype:'cantileverSway',group:'Sway Stems',
  summary:'Crumpled vermilion cups, a nodding bud and the star of an empty capsule',
  spec:{center:[239,247],stems,clusters,flexibility:.38,shedThreshold:.17,anchors:{
    perch:[271,96,'cluster0'],perch0:[154,207,'cluster1'],perch1:[399,134,'cluster3']
  }},
  labels:{stem0:'Flowering stalk',stem1:'Low flowering stalk',stem2:'Shepherd’s crook',stem3:'Spent stem',
    stem4:'West leaves',stem5:'East leaves',cluster0:'Open corolla and stigma',cluster1:'Turned to the sun',
    cluster2:'Hairy bud',cluster3:'Seed capsule'},
  layers:{stem2:b=>stem(b,2),cluster2:bud,stem3:b=>stem(b,3),cluster3:capsule,stem1:b=>stem(b,1),
    stem0:b=>stem(b,0),stem5(b){
      foliage(b,[247,463,275,345,353,315,403,309],21);
      foliage(b,[260,433,300,379,367,378,378,452],17);
    },stem4(b){
      foliage(b,[241,455,218,326,122,330,96,398],17.6);
      foliage(b,[246,448,238,414,210,380,176,383],11);
    },cluster0:b=>bloom(b,271,96,1,.025,1),cluster1:b=>bloom(b,154,207,.91,-.62,.97)}
});
