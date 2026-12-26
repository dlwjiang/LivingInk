import { LivingInk } from '../../core/registry.js';
import { bloom } from '../marks.js';
import { axis, dew } from './botanical.js';

const pads=[
  {center:[232,314],radius:137,slit:1.09},
  {center:[114,189],radius:78,slit:3.56},
  {center:[395,270],radius:65,slit:-.51}
];
const root=[251,231];
const petals=[[236,47],[167,83],[329,77],[121,153],[383,145],[261,115]]
  .map(tip=>({pad:0,root,tip}));
const tau=2*Math.PI;

function pad(b,i,col,alpha){
  const {center:[x,y],radius:r,slit}=pads[i];
  const at=(a,t=1)=>[x+r*t*Math.cos(a),y+r*t*Math.sin(a)];
  // Keep both lips of the slit clear, including the reflected waterline.
  const start=slit+.09,end=slit+tau-.09;
  let outline='M'+[x,y]+' Q'+[...at(start+.016,.76),...at(start+.045,.91)];
  for(let j=1;j<=40;j++){
    const a=start+(end-start)*j/40,m=a-(end-start)/80;
    outline+=' Q'+[...at(m,1.02+b.r()*.018),...at(a,j===40?.91:.97+b.r()*.027)];
  }
  outline+=' Q'+[...at(end-.022,.52),x,y]+'Z';
  b.group('Water caught under the rim',.27,()=>{
    for(let j=0;j<12;j++){
      const a=start+j*(end-start)/12,h=.31+.17*b.r();
      b.stroke([...at(a,1.01),...at(a+h*.31,1.075),...at(a+h*.69,1.075),...at(a+h,1.01)],
        j%3?2.9:4.5,'teal',.28,.47);
      if(j%3===0)b.stroke([...at(a,1.054),...at(a+h*.26,1.13),...at(a+h*.69,1.13),...at(a+h,1.06)],1.8,'ice',.69);
    }
  });
  b.wash(outline,col,alpha,1.27);
  b.clip(outline,()=>{
    bloom(b,x-r*.46,y+r*.47,r*.72,r*.39,.67,'jade',.84);
    bloom(b,x+r*.44,y-r*.42,r*.53,r*.46,-.6,'sage',.78);
    bloom(b,x,y,r*.29,r*.32,0,'moss',.71);
    b.group('Stain the edge with copper',.28,()=>{
      for(let j=0;j<18;j++){
        const a=start+(end-start)*b.r();
        b.lobe(...at(a,.86),r*.24,r*.113,a,j%3?'teal':'rust',.18+b.r()*.31,.41);
        for(let k=0;k<4;k++){
          b.dot(...at(a+b.r()*.19,.79+b.r()*.17),r*(.005+.019*b.r()),r*.012,
            k%3?'bark':'buff',.45,a);
        }
      }
    });
    for(let j=0;j<14;j++){
      const a=start+(end-start)*(j+.28)/14,drift=(b.r()-.5)*.23;
      b.group('Fork a vein at the rim',.18,()=>{
        const rib=[x,y,...at(a+drift,.35),...at(a,.73),...at(a+drift*.4,1)];
        b.stroke(rib,r*.054,'coal',.21,.68);
        b.stroke(rib,1.47,'sage',.84,.23);
        for(const k of [-1,1]){
          const arc=[...at(a+drift*.4,.51),...at(a,.66),...at(a+k*.14,.77),...at(a+k*.17,.94)];
          b.stroke(arc,1.05,'sage',.73,.22);
          b.stroke([...at(a+k*.08,.72),...at(a+k*.19,.71),...at(a+k*.2,.68),...at(a+k*.27,.71)],.91,'sage',.63);
          b.stroke([...at(a+k*.06,.7),...at(a+k*.035,.82),...at(a+k*.11,.86),...at(a+k*.07,.96)],.83,'sage',.67);
        }
        b.stroke([...at(a,.976),...at(a+.11,1.02),...at(a+.27,.91),...at(a+.34,1)],3.5,'coal',.58,.83);
      });
    }
    for(const a of [start,end])b.stroke([x,y,...at(a,.4),...at(a,.88),...at(a)],4,'ink',.53,.76);
    if(!i)b.lobe(246,250,122,47,.13,'blue',.4,.13);
  });
  b.lobe(x,y,r*.044,r*.035,0,'moss',.94);
  b.dot(x-1,y-1,r*.021,r*.013,'sage',.95);
  for(const [a,t,size] of [[2.87,.62,.061],[2.98,.71,.024],[.34,.78,.038],[.27,.73,.016]]){
    dew(b,at(a,t),r*size);
  }
}

function petal(b,tip,w,bend,rich=false){
  const p=axis(root,tip),angle=Math.atan2(tip[1]-root[1],tip[0]-root[0]);
  const path='M'+root+' C'+[...p(.21,-w*1.18),...p(.68,bend-w*.83),...tip]+
    ' C'+[...p(.77,bend+w*.55),...p(.26,w*1.38),...root]+'Z';
  b.group('Draw the rose tip into a pale wash',.42,()=>{
    b.wash(path,rich?'blossom':'petal',.97,1.17);
    b.clip(path,()=>{
      const light=b.opts.dark?'ink':'snow';
      b.lobe(...p(.49,bend*.34),w*1.42,w*.66,angle,light,rich?.44:.87,.13);
      b.lobe(...p(.13),w*.93,w*.71,angle,rich?'rust':'blossom',.61,.36);
      b.lobe(...tip,w*.84,w*.71,angle,'blossom',.96,.24);
      for(let j=-4;j<=4;j++){
        const h=w*j/5;
        b.stroke([...root,...p(.22,h*1.31),...p(.75,bend+h*.79),...tip],
          j%2?1.09:2.46,j%2?'blossom':light,.26+.33*b.r(),.53);
      }
      b.stroke([...p(.18),...p(.44,-w*.77),...p(.79,bend-w*.34),...tip],3.3,'blossom',.64,.76);
      b.stroke([...p(.13),...p(.31,w*1.27),...p(.76,bend+w*.49),...tip],4.1,light,.82,.85);
    });
  });
}
// Let each secondary petal travel with its nearest articulated neighbour.
function pair(b,i,w,bend,other){
  petal(b,other,w*.87,bend*.47,true);
  petal(b,petals[i].tip,w,bend);
}
function heart(b){
  petal(b,petals[5].tip,33,5);
  petal(b,[207,134],32,-12);
  petal(b,[306,127],29,13);
  b.group('Plant the outer whorl of stamens',.48,()=>{
    b.lobe(251,220,39,24,0,'blossom',.96);
    for(let j=0;j<44;j++){
      const a=j*2.4,h=29+b.r()*22,x=251+h*Math.cos(a),y=211+15*Math.sin(a)-b.r()*18;
      b.stroke([251,229,251,218,x,214,x,y],2.81,'gold',.97);
      b.dot(x,y,1.94,3.95,j%4?'amber':'buff',1,Math.cos(a)*.56);
    }
  });
  b.group('Touch gold to the stigma',.32,()=>{
    b.lobe(251,218,23,13,0,'gold',.99,.13);
    for(let j=0;j<21;j++){
      const a=j*tau/21;
      b.stroke([251,218,251,215,251+15*Math.cos(a),213+9*Math.sin(a),251+24*Math.cos(a),216+12*Math.sin(a)],3.6,'buff',1);
    }
    b.dot(251,217,6,3,'amber');
  });
  petal(b,[149,222],27,-27);
  petal(b,[345,238],30,16);
  petal(b,[202,261],21,-8);
  petal(b,[279,267],19,2);
  dew(b,[192,237],4.1);
}
LivingInk.registerSubject({
  id:'water-lily',name:'Water Lily',kind:'flora',archetype:'buoyantPad',group:'Water Flora',
  summary:'Copper-mottled floating pads and a rose-tipped flower with golden stamens',
  spec:{center:[249,263],pads,petals},
  labels:{pad0:'Deep jade mirror',pad1:'Moss on the far bank',pad2:'Young floating leaf',
    petal0:'First upright petals',petal1:'Left fold',petal2:'Right fold',petal3:'Opening west',
    petal4:'Opening east',petal5:'Golden heart'},
  layers:{pad2:b=>pad(b,2,'sage',.81),pad1:b=>pad(b,1,'moss',.81),pad0:b=>pad(b,0,'jade',.87),
    petal0:b=>pair(b,0,39,-9,[284,57]),petal1:b=>pair(b,1,41,-17,[202,71]),petal2:b=>pair(b,2,39,14,[357,122]),
    petal3:b=>pair(b,3,36,-23,[146,116]),petal4:b=>pair(b,4,37,22,[391,197]),petal5:heart}
});
