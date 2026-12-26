import { LivingInk } from '../../core/registry.js';
import { axis, dew, lance, stations } from './botanical.js';

const curves=[
  [252,462,221,353,223,239,181,145],
  [276,462,331,385,314,271,354,212],
  [221,453,202,346,122,302,69,206],
  [264,458,242,335,284,195,264,65],
  [282,463,368,364,395,327,454,266]
];
const stems=curves.map(c=>stations(c));
const clusters=[
  {stem:0,root:stems[0].at(-1),tip:[174,48]},
  {stem:1,root:stems[1].at(-1),tip:[360,136]}
];
function stalk(b,i){
  const [x,y,u,v,a,h,m,n]=curves[i];
  b.group('Draw a flowering stem',.43,()=>{
    b.wash('M'+[x-6,y]+' C'+[u-7,v,a-4,h,m-4,n]+' L'+[m+4,n]+' C'+[a+6,h,u+7,v,x+6,y]+'Z','jade',.91);
    b.stroke(curves[i],7,'coal',.57,.81);
    b.stroke([x-4,y,u-4,v,a-2,h,m-2,n],2.4,'sage',.92);
    lance(b,stems[i][10],[m+(i?-19:13),n-32],17,i?-14:11,'moss',.91);
    lance(b,stems[i][10],[m+(i?18:-22),n-20],14,i?10:-6,'jade',.87);
  });
  if(i){
    lance(b,stems[i][6],[301,155],17,-3,'moss',.86);
    lance(b,stems[i][5],[433,309],21,-19,'jade',.87);
  }else{
    lance(b,stems[i][4],[138,243],14,12,'moss',.84);
    lance(b,stems[i][1],[222,295],21,-9,'jade',.89);
  }
}
function sword(b,i,w,color){
  const [x,y,u,v,a,h,m,n]=curves[i];
  const path='M'+[x-w*.47,y]+' C'+[u-w*.93,v,a-w*.13,h,m,n]+' C'+[a+w*.8,h,u+w*.86,v,x+w*.58,y]+'Z';
  b.group('Fold a sword leaf',.34,()=>{
    b.wash(path,color,.81,1);
    b.clip(path,()=>{
      b.stroke([x,y,u-w*.5,v,a,h,m,n],w*.71,'coal',.54,.85);
      b.stroke([x,y,u+w*.51,v,a+w*.46,h,m,n],w*.38,'sage',.76,.81);
      b.stroke(curves[i],2.2,'buff',.83,.23);
    });
  });
}
function standard(b,root,tip,w,bow,shade){
  const p=axis(root,tip);
  const path='M'+root+' C'+[...p(.5,bow-w),...p(.54,bow-w*.45),...p(.88,-w*.5)]+
    ' Q'+[...p(.98,-w*.32),...tip]+' C'+[...p(.91,w*.92),...p(.6,bow+w),...root]+'Z';
  b.group('Lift the upright standard',.29,()=>{
    b.wash(path,shade,.87,1.12);
    b.clip(path,()=>{
      b.lobe(...p(.81),w*.69,w*.55,0,'ice',.6,.21);
      for(let i=-2;i<=2;i++){
        b.stroke([...root,...p(.26,bow+i*w*.52),...p(.75,bow+i*w*.34),...tip],
          i?1.4:w*.24,i?'blue':'ice',.68,.52);
      }
    });
  });
}
function fall(b,root,tip,w,bow,shade){
  const p=axis(root,tip);
  const outline='M'+root+' C'+[...p(.19,bow-.45*w),...p(.25,bow-.93*w),...p(.66,-w*.69)]+
    ' Q'+[...p(.95,-.74*w),...p(.91,-.42*w)]+' Q'+[...p(1.05,-.24*w),...tip]+
    ' Q'+[...p(1.06,.58*w),...p(.87,.47*w)]+' C'+[...p(.72,w),...p(.49,bow+.25*w),...root]+'Z';
  b.group('Let a ruffled fall spill outward',.43,()=>{
    b.wash(outline,shade,.98,1.27);
    b.clip(outline,()=>{
      b.lobe(...p(.68),w,w*.81,0,'slate',.55);
      b.lobe(...p(.95),w*.61,w*.71,0,'ice',.53,.28);
      for(let j=-5;j<=5;j++){
        const h=w*j*.125;
        const stroke=[...root,...p(.29,bow+h*.51),...p(.69,h*1.36),...p(1.04,h)];
        b.stroke(stroke,j%2?1.29:2.36,j%2?'ice':'blue',.49+.41*b.r(),.72);
      }
      const path='M'+root+' C'+[...p(.26,bow-.36*w),...p(.49,-w*.31),...p(.64,0)]+
        ' Q'+[...p(.39,bow*.87+.15*w),...root]+'Z';
      b.wash(path,b.opts.dark?'ink':'snow',.91,.59);
      b.stroke([...root,...p(.27,bow-.17*w),...p(.38,-w*.21),...p(.56)],w*.24,'amber',1,.73);
      for(let j=0;j<12;j++)b.dot(...p(.22+b.r()*.22,bow*.45+b.r()*w*.3),1.28,.98,'gold',.92);
    });
  });
}
function bloom(b,i){
  const {root:[x,y]}=clusters[i],s=i?.78:1,dir=i?-1:1;
  const q=(u,v)=>[x+u*s*dir,y+v*s],root=[x,y];
  const indigo=b.opts.dark?'#adbcf4':'#4e5081';
  standard(b,root,q(-61,-69),28*s,-11*dir,'slate');
  standard(b,root,q(53,-68),30*s,20*dir,indigo);
  standard(b,root,q(-7,-97),23*s,14*dir,indigo);
  fall(b,root,q(-118,40),48*s,38*dir,indigo);
  fall(b,root,q(96,28),44*s,-37*dir,'blue');
  fall(b,root,q(-4,99),45*s,17*dir,indigo);
  for(const side of [-1,1]){
    standard(b,root,q(side*43,-19),13*s,side*dir*9,'ice');
  }
  dew(b,q(-21,65),4*s);
}
LivingInk.registerSubject({
  id:'iris',name:'Japanese Iris',kind:'flora',archetype:'cantileverSway',group:'Sway Stems',
  summary:'Tall sword leaves and indigo falls traced with saffron signals',
  spec:{center:[250,254],stems,clusters,flexibility:.32,anchors:{
    perch:[181,145,'cluster0'],perch0:[174,48,'cluster0'],perch1:[354,212,'cluster1']
  }},
  labels:{stem0:'West stem and spathes',stem1:'Young flowering stem',stem2:'Pale blade',
    stem3:'Longest sword',stem4:'East blade',cluster0:'Indigo standards and falls',cluster1:'Second bloom'},
  layers:{stem3:b=>sword(b,3,19,'moss'),stem2:b=>sword(b,2,22,'sage'),stem1:b=>stalk(b,1),
    stem0:b=>stalk(b,0),stem4:b=>sword(b,4,22,'jade'),cluster1:b=>bloom(b,1),cluster0:b=>bloom(b,0)}
});
