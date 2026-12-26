import { LivingInk } from '../../core/registry.js';
import { strokes } from '../marks.js';
import { lance, point, stations } from './botanical.js';

const bough=[[41,108],[92,87],[158,85],[226,72],[303,96],[378,92],[460,56]];
const drops=[
  [92,87,49,175,109,222,80,322],
  [158,85,203,183,139,343,174,448],
  [226,72,191,157,255,191,240,291],
  [303,96,339,198,260,282,309,396],
  [378,92,398,167,362,228,408,358]
];
const strands=drops.map(c=>stations(c));
function foliage(b,[x,y],tip,dir){
  const [u,v]=tip,c=[x,y,x+dir*62,y+8,u-dir*9,v-47,u,v];
  b.stem(c,3.8,'moss',.92);
  for(let i=0;i<4;i++){
    const t=.23+i*.17;
    for(const sign of [-1,1]){
      const [a,h]=point(c,t+sign*.025),s=sign*dir;
      lance(b,[a,h],[a+s*(22+18*b.r()),h+28+16*b.r()],15+5*b.r(),-s*8,sign>0?'jade':'moss',.87);
    }
  }
  lance(b,point(c,.84),tip,17,4,'moss',.96);
}
function vine(b){
  b.wash('M35 96 Q89 67 138 75 L211 61 Q230 58 267 73 Q358 114 464 54 Q381 118 287 99 Q225 80 208 84 Q177 94 128 95 Q74 98 43 123Z','bark',.92);
  strokes(b,[[12,'coal',.92,38,119,121,62,145,106,217,76],
    [9,'ink',.8,128,74,204,90,209,31,303,103],
    [7,'coal',.93,243,71,310,105,404,87,466,52],
    [6,'sage',.86,50,99,100,72,131,83,180,83]]);
  for(const [x,y] of bough.slice(1,-1)){
    b.group('Wind the vine around its support',.21,()=>{
      b.stroke([x-25,y-10,x-8,y-30,x+2,y+25,x+27,y+7],12,'coal',.92,.78);
      b.stroke([x-24,y-15,x-6,y-22,x+5,y+19,x+28,y+5],5,'moss',.94,.51);
    });
  }
  foliage(b,[144,85],[85,216],-1);
  foliage(b,[335,93],[419,218],1);
  foliage(b,[246,77],[226,190],-1);
}
// Pea flowers: a raised standard shelters two wings around a folded keel.
function flower(b,x,y,r,tilt,pale){
  const p=(u,v)=>[x+r*(u*Math.cos(tilt)-v*Math.sin(tilt)),y+r*(u*Math.sin(tilt)+v*Math.cos(tilt))];
  const violet=b.opts.dark?'#c1aff2':'#736596', shade=b.opts.dark?'#9b9bd2':'#483e6c';
  const light=b.opts.dark?'ink':'snow';
  b.group('Open the standard and folded keel',.18,()=>{
    const flag='M'+p(0,.23)+' C'+[...p(-1.56,.01),...p(-1.04,-.99),...p(-.06,-.63)]+
      ' C'+[...p(.84,-1.18),...p(1.21,.16),...p(0,.23)]+'Z';
    b.wash(flag,pale?'ice':violet,.85,1.13);
    b.stroke([...p(-.9,-.3),...p(-.59,-.96),...p(.16,-.21),...p(.67,-.71)],r*.2,light,.62);
    b.dot(...p(0,-.14),r*.23,r*.115,'buff',.97,tilt);
    b.lobe(...p(.03,.39),r*.26,r*.46,tilt,shade,.93,.07);
    for(const s of [-1,1]){
      b.lobe(...p(s*.29,.24),r*.28,r*.41,tilt+s*.52,violet,.91,.12);
      b.stroke([...p(s*.46,-.04),...p(s*.34,.11),...p(s*.45,.41),...p(s*.07,.53)],r*.13,light,.67);
    }
  });
}
function cascade(b,i,n,r){
  const c=drops[i];
  b.stem(c,4,'jade',.96);
  b.stroke(c,1.9,'bark',.93);
  for(let j=0;j<n;j++){
    const t=.148+j*.797/n,s=(j+i)%2?1:-1,[x,y]=point(c,t);
    const size=r*(1-.69*t*t)*(.8+.28*b.r());
    const u=x+s*size*(.65+.65*b.r()),v=y+size*.7;
    b.stroke([x,y,x+s*size,y,u,v-7,u,v],2.1,'moss',.95);
    if(t<.78)flower(b,u,v,size,-s*.5,j%5===1);
    else b.lobe(u,v,size*.51,size,-s*.49,'slate',.91,.11);
    if(j%3===1&&t<.74)flower(b,x,y+size*1.1,size*.78,s*.17,true);
  }
  b.lobe(c[6],c[7],4,8,.17,'slate',.84);
}
LivingInk.registerSubject({
  id:'wisteria',name:'Japanese Wisteria',kind:'flora',archetype:'pendulumStrand',group:'Hanging Canopy',
  summary:'Indigo racemes opening from the shoulder down to the last folded buds',
  spec:{center:[249,237],bough,strands,anchors:{
    perch:[224,59,'bough'],perch0:[118,75,'bough'],perch1:[351,90,'bough']
  }},
  labels:{bough:'Braided vine and compound leaves',strand0:'West raceme',strand1:'Long blue cascade',
    strand2:'Distant bells',strand3:'Violet standard petals',strand4:'Last pointed buds'},
  layers:{strand2:b=>cascade(b,2,10,16),strand4:b=>cascade(b,4,13,19),strand0:b=>cascade(b,0,12,18),
    bough:vine,strand1:b=>cascade(b,1,17,24),strand3:b=>cascade(b,3,15,22)}
});
