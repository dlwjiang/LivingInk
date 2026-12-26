import { LivingInk } from '../../core/registry.js';
import { trace } from '../ribbons.js';
import { flow, pool, stain } from '../watercolor.js';
import { axis, dew, frame, stalk, stations } from './botanical.js';

// An oblique view foreshortens and turns each rim differently. Sample the
// painted contour for the debug guide, including both lips of the notch.
function leaf(x,y,angle,radius,h,slit){
  const {at}=frame(x,y,angle,radius,h);
  const rim=Array.from({length:39},(_,j)=>{
    const a=slit+.15+(2*Math.PI-.3)*j/38;
    const k=1+.012*Math.cos(a*7)+.009*Math.sin(a*15)-.043*(j===0||j===38);
    return at(k*Math.cos(a),k*Math.sin(a));
  });
  return {center:[x,y],angle,radius,h,slit,rim};
}
const pads=[
  leaf(334,377,.23,118,68,.64),
  leaf(127,316,-.21,101,61,-.55),
  leaf(392,250,-.17,91,48,2.67)
];
const root=[233,226];
const petals=[[231,82],[164,93],[330,102],[88,167],[366,135],[231,131],[126,258],[369,219],[232,168]]
  .map(tip=>({pad:0,root,tip}));

function pad(b,i,tone,colour){
  const {center:[x,y],angle,radius:r,h,slit,rim}=pads[i];
  const f=frame(x,y,angle,r,h);
  const p=(a,d=1)=>f.at(d*Math.cos(a),d*Math.sin(a));
  const d='M'+[x,y]+' C'+[...p(slit+.13,.32),...p(slit+.08,.94),...rim[0]]+
    trace(rim)+' C'+[...p(slit-.065,.91),...p(slit-.16,.61),x,y]+'Z';
  b.group('Float the notched pad',.41,()=>{
    b.wash(d,flow(...p(-1.58),...p(1.42),colour,['lichen',.69],['willow',.57]),tone,.8);
    b.clip(d,()=>{
      const q=p(i===2?-.32:-2.54,.65);
      b.wash(d,pool(...q,r*1.1,['cedar',.76],[colour,.38],['willow',.06]),.59,.48);
      stain(b,...q,r*.57,h*.56,angle,['cedar','olive','sage'],.39,13);
      stain(b,x,y,r*.43,h*.51,angle,['cedar','lichen'],.44,11);
      stain(b,...p(1.62,.79),r*.56,h*.52,angle,['mist','buff','willow'],.35,11);
    });
  },'bloom',()=>[x,y]);
  b.clip(d,()=>{
    b.group('Mottle the rim with copper and olive',.52,()=>{
      for(let j=0;j<31;j++){
        const a=slit+6.28*b.r(),k=.57+.47*b.r(),size=.026+.14*b.r();
        b.lobe(...p(a,k),r*size,h*size*(1+b.r()),a*.31,j%3?'olive':'warm',.045+.13*b.r(),.42);
        if(j%4===0)stain(b,...p(a,.94),r*.17,h*.27,a,['gold','olive','warm'],.19,7);
      }
    });
    for(let j=0;j<10;j++){
      const a=slit+.17+(j+b.r()*.6)*.59,drift=(b.r()-.5)*.23;
      const rib=[x,y,...p(a+drift,.33),...p(a,.61),...p(a,1.03)];
      b.group('Branch a submerged vein',.16,()=>{
        const load=flow(x,y,...p(a),'cedar',['warm',.42]);
        b.stroke(rib,r*.059,load,.16,.78);
        b.stroke(rib,1.13,load,.41,.33);
        b.stroke([...p(a+drift*.33,.54),...p(a+.04,.66),...p(a+.13,.76),...p(a+.19,.88)],
          .85,'olive',.38,.49);
      },'parallel');
    }
    for(let j=0;j<6;j++){
      const a=slit+.23+j*.96+b.r()*.33;
      b.stroke([...p(a,1),...p(a+.17,1.027),...p(a+.32,1.03),...p(a+.51,.99)],
        2.49,'cedar',.69,.44);
    }
    for(const a of [slit-.15,slit+.15]){
      b.stroke([x,y,...p(a,.31),...p(a,.63),...p(a)],2.51,'cedar',.56,.62);
    }
  });
  b.lobe(x,y,6.2,3.4,angle,'cedar',.74,.33);
  b.dot(x,y-1,3.37,2.1,'straw',.98,angle);
  if(i===0){
    dew(b,p(-1.42,.51),4.2);
    dew(b,p(-1.23,.62),2.03);
  }
}

function cup(b,tip,w,bow,tone=.79,base=root){
  w*=1.29;
  const p=axis(base,tip),a=Math.atan2(tip[1]-base[1],tip[0]-base[0]);
  const shape='M'+base+' C'+[...p(.18,bow-1.21*w),...p(.66,bow-.83*w),...p(.97,-1.62)]+
    ' Q'+[...p(1.02,0),...p(.96,2.24)]+' C'+[...p(.78,bow+.87*w),...p(.24,bow+w),...base]+'Z';
  b.group('Float rose into a pale petal',.28,()=>{
    const mid=b.opts.dark?'mauve':'peach';
    const wash=b.opts.dark?'snow':'rice';
    b.wash(shape,flow(...base,...tip,[wash,.47],[wash,.89],[wash,.52]),.83,.31);
    b.wash(shape,flow(...base,...tip,'blossom',['petal',.86,.26],[mid,.58,.65],['blossom',.72]),tone,.73);
    b.clip(shape,()=>{
      b.lobe(...p(.56,bow*.76),w*1.19,w*.63,a,b.opts.dark?'petal':'rice',.18,.27);
      stain(b,...p(.15,bow*.49),w*.91,w*.64,a,['carmine','petal','blossom'],.34,7);
      b.stroke([...base,...p(.32,bow*.68),...p(.71,bow),...tip],1.1,'blossom',.28,.61);
      b.stroke([...base,...p(.24,bow-w*1.39),...p(.8,bow-w*.63),...tip],4.2,'blossom',.54,.64);
    });
    b.stroke([...base,...p(.21,bow+w*.94),...p(.76,bow+w*.89),...tip],
      1.12,'blossom',.6*tone,.42);
  },'bloom',t=>p(t,4*t*(1-t)*bow*.74));
}
function gold(b){
  b.lobe(233,181,36,22,.06,'gold',.79,.27);
  for(let j=0;j<3;j++){
    b.group('Raise anthers above the cup',.32,()=>{
      for(let i=0;i<8;i++){
        const k=(i+b.r())/8-.5;
        const x=233+k*(90-12*j),y=143+j*7+23*k*k-7*b.r();
        const p=axis([233+21*k,199],[x,y]);
        b.stroke([...p(0),...p(.35,-4),...p(.79,1),...p(1)],3.21,'amber',.96);
        b.lobe(x,y,3.36,7+4*b.r(),k*.64,'amber',.84,.13);
        b.stroke([...p(.87),...p(.91,-3),...p(.97,-3),...p(1.07,-1)],2.11,'pollen',.97);
        b.dot(x-1,y-2,1.76,3.9,'pollen',.95,k*.64);
      }
    });
  }
}

LivingInk.registerSubject({
  id:'water-lily',name:'Water Lily',kind:'flora',archetype:'buoyantPad',group:'Water Flora',
  summary:'Blush petals and saffron stamens above three notched, copper-mottled pads',
  spec:{center:[250,262],pads,petals},
  labels:{pad0:'The near pad and flower stalk',pad1:'West leaf',pad2:'Distant leaf',
    petal0:'High cup',petal1:'Blush at the left',petal2:'Light through the right',petal3:'The outer fold',
    petal4:'Back petals',petal5:'Gold stamens',petal6:'Lower left petals',petal7:'Open to the right',petal8:'Near cup'},
  layers:{pad2:b=>pad(b,2,.49,'olive'),pad1:b=>pad(b,1,.53,'cedar'),
    pad0(b){
      stalk(b,stations([249,305,240,285,235,256,...root]),4.73,6.2,'buff','bark',.91);
      pad(b,0,.59,'cedar');
    },
    petal0(b){cup(b,[286,88],27,-3,.74);cup(b,petals[0].tip,27,-4,.78)},
    petal1(b){cup(b,petals[1].tip,25,2,.8);cup(b,[118,122],23,-3,.73)},
    petal2(b){cup(b,petals[2].tip,24,-5,.73);cup(b,[287,118],19,0,.82);cup(b,[204,111],19,0,.79)},
    petal3(b){cup(b,petals[3].tip,21,-4,.91);cup(b,[153,148],24,-7,.82)},
    petal4(b){cup(b,petals[4].tip,24,7,.93);cup(b,[311,152],19,6,.86)},
    petal5:gold,
    petal6(b){cup(b,petals[6].tip,19,3,.78);cup(b,[135,190],18,0,.85);cup(b,[176,157],20,1,.88)},
    petal7(b){cup(b,petals[7].tip,22,9,.83);cup(b,[315,176],27,7,.84);cup(b,[283,143],21,10,.88)},
    petal8(b){cup(b,[176,205],16,-5,.91);cup(b,[277,177],17,2,.93);cup(b,petals[8].tip,29,1,.94)}
  }
});
