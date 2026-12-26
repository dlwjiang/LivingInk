import { LivingInk } from '../../core/registry.js';
import { bloom, strokes } from '../marks.js';
import { axis } from './botanical.js';

const stems=[
  [[47,448],[112,361],[176,335],[215,278],[300,250],[341,190],[404,163],[457,111]],
  [[113,361],[139,274],[131,223],[177,158],[185,104],[229,51]]
];
const clusters=[
  {stem:1,root:[177,158],tip:[156,134]},
  {stem:1,root:[185,104],tip:[214,89]},
  {stem:0,root:[300,250],tip:[325,268]},
  {stem:0,root:[404,163],tip:[402,137]}
];

function bark(b,path,grain,knots){
  b.wash(path,'bark',.87,1.1);
  b.clip(path,()=>{
    strokes(b,grain);
    for(const [x,y,r] of knots){
      b.group('Split the grain around a knot',.29,()=>{
        for(let i=0;i<18;i++){
          const t=(b.r()-.5)*r*2.4,d=b.r()*r;
          b.stroke([x-r-d,y+r+t,x-.44*r,y+t,x,y+.6*t,x+2*r,y-r+t],
            1+b.r()*3,i%3?'ink':'buff',.67,.94);
        }
      });
    }
    for(const [x,y,r] of knots)bloom(b,x,y,r,r*.74,-.72,'ink',.91);
  });
  for(const [x,y,r] of knots){
    b.group('Moss in the bark',.19,()=>{
      b.lobe(x,y,r*.6,r*.22,-.69,'coal',.87);
      for(let j=0;j<12;j++){
        const t=(b.r()-.5)*r*1.6;
        b.dot(x+t,y-t*.71-3+b.r()*6,1+b.r()*2,.7+b.r()*1.5,j%4?'moss':'sage',.79,-.4);
      }
    });
  }
}
function bough(b){
  bark(b,'M30 441 L63 408 Q92 350 112 347 L160 331 L181 305 L188 305 L208 268 L269 253 L298 243 L336 185 L399 160 L456 110 L411 166 L347 196 L308 257 L236 280 L218 290 L183 345 L129 368 Q101 377 63 462 L42 470Z',[
    [35,'coal',.82,30,464,88,401,79,354,174,334],
    [14,'ink',.85,54,466,94,368,109,369,196,333],
    [9,'mist',.51,41,442,74,407,90,355,145,344],
    [15,'coal',.98,149,354,211,303,185,279,256,261],
    [8,'ink',.84,194,306,211,276,274,273,317,240],
    [7,'warm',.8,162,334,214,280,194,278,309,247],
    [10,'ink',.92,291,265,339,209,308,186,410,161]
  ],[[91,386,20],[175,332,14],[220,276,11],[337,198,8]]);
  strokes(b,[
    [5,'ink',.85,37,443,83,397,75,348,147,341],[3,'ink',.93,153,349,202,345,182,282,245,267],
    [4,'coal',.91,299,250,348,210,311,152,332,112],[2,'ink',.93,325,151,314,131,300,128,294,105],
    [4,'ink',.89,339,191,389,170,395,187,463,164],[2,'coal',.88,395,164,427,138,453,117,461,90],
    [5,'coal',.91,173,336,209,326,233,365,289,328],[2,'ink',.88,245,344,269,345,274,354,301,352]
  ]);
  strokes(b,[
    [3,'bark',.92,119,359,156,367,177,383,192,414],
    [2,'coal',.88,167,383,192,383,203,401,230,387],
    [3,'ink',.89,325,157,351,121,339,98,361,74],
    [2,'coal',.84,389,175,426,176,421,209,458,222],
    [2,'warm',.92,255,340,280,318,303,341,318,309]
  ]);
  bud(b,294,106,5);bud(b,287,329,6);bud(b,455,165,5);
  bud(b,229,387,7);bud(b,362,74,5);bud(b,457,222,6);
  flower(b,191,411,17,.26,true);
  flower(b,315,311,17,.47,false);
  flower(b,330,118,15,.91,true);
}
function twig(b){
  bark(b,'M100 364 L133 275 L125 219 L170 156 L182 101 L229 51 L190 108 L182 161 L137 224 L145 278 L121 367Z',[
    [13,'coal',.94,111,368,154,266,130,273,132,214],
    [6,'ink',.86,126,237,125,189,181,175,185,110],
    [5,'mist',.55,138,223,158,177,178,176,183,98]
  ],[[138,273,11],[173,160,8]]);
  strokes(b,[
    [5,'ink',.8,136,268,129,203,93,223,62,163],[2,'coal',.84,91,199,72,201,61,195,45,189],
    [3,'coal',.9,177,161,183,105,177,99,230,48],[2,'ink',.92,197,90,212,69,241,79,270,63]
  ]);
  bud(b,63,164,6);bud(b,230,49,5);bud(b,266,65,6);
  bud(b,45,189,5);
  flower(b,100,203,15,.38,false);
  flower(b,208,75,15,-.75,true);
}
function bud(b,x,y,r){
  b.group('Close the sepals around a bud',.18,()=>{
    b.lobe(x,y,r,r*1.25,.36,'blossom',.95);
    b.dot(x-1,y-2,r*.53,r*.68,'petal',.85);
    b.stroke([x-r,y,x-r,y+r,x+2,y+r*2,x+r,y],r*.86,'rust',.95);
    b.stroke([x-r,y+r,x+1,y+r,x+2,y+r,x+2,y-1],2.8,'bark',.96);
    b.dot(x-r*.34,y-r*.63,r*.24,r*.16,b.opts.dark?'ink':'snow',.89,-.5);
  });
}
function flower(b,x,y,r,phase,pale){
  const foreshorten=.61+.36*b.r();
  b.lobe(x,y,r*.48,r*.43,phase,'rust',.89);
  for(let i=0;i<5;i++){
    const a=phase+i*Math.PI*.4+b.r()*.13,l=r*(.9+.21*b.r());
    const tip=[x+l*Math.cos(a),y+l*Math.sin(a)*foreshorten];
    const p=axis([x,y],tip),w=r*(.45+.09*b.r());
    // Broad curved shoulders and one offset indentation at the outer rim.
    const path='M'+[x,y]+' C'+[...p(.31,-w),...p(.97,-w*1.61),...p(1,-w*.38)]+
      ' Q'+[...p(1.04,-w*.09),...p(.94,0)]+
      ' C'+[...p(1.23,w*.48),...p(.64,w*1.57),...p(.32,w*.63)]+'Z';
    b.group('Wash a translucent plum petal',.19,()=>{
      b.wash(path,pale?'petal':'blossom',.86,1.07);
      b.clip(path,()=>{
        b.lobe(...p(.7,-w*.26),r*.41,w*.88,a,b.opts.dark?'petal':'snow',pale?.69:.43,.17);
        b.lobe(...p(.21),r*.27,w*.53,a,'red',.63,.29);
        for(const s of [-1,1]){
          b.stroke([x,y,...p(.23,s*w*.23),...p(.46,s*w*.29),...p(.79,s*w*.68)],1.17,'blossom',.61);
        }
      });
    });
  }
  b.group('A circle of golden pollen',.3,()=>{
    b.lobe(x,y,r*.26,r*.23,phase,'red',.81);
    for(let i=0;i<16;i++){
      const a=i*2.4+phase,l=r*(.21+.37*b.r()),u=x+l*Math.cos(a),v=y+l*Math.sin(a)*foreshorten;
      b.stroke([x,y,x+1,y-2,u-1,v+2,u,v],1.1,pale?'bark':'buff',.97);
      b.dot(u,v,1.31,.93,i%4?'amber':'rust',1,a);
    }
    b.dot(x,y,r*.092,r*.089,'moss',.92);
  });
}
function spray(b,i,satellite,budPoint,r){
  const {root:[x,y],tip:[u,v]}=clusters[i];
  for(const [a,h] of [[u,v],satellite,budPoint]){
    b.stroke([x,y,x+3,y-6,a,h+9,a,h],3.7,'rust',.97,.53);
  }
  bud(b,...budPoint,6);
  const extra=[x+(i%2?-19:21),y+(i%2?14:-14)];
  b.stroke([x,y,x+2,y-4,extra[0],extra[1]+6,...extra],3,'bark',.86);
  bud(b,...extra,7);
  flower(b,...satellite,r*.74,i*.94,i%2===0);
  flower(b,u,v,r*1.16,i*1.51,i%2!==0);
}

LivingInk.registerSubject({
  id:'plum-blossom',name:'Plum Blossom',kind:'flora',archetype:'cantileverSway',group:'Sway Stems',
  summary:'Gnarled ume bough with five-petal wash blooms',
  spec:{center:[249,253],stems,clusters,flexibility:.12,shedThreshold:.23,anchors:{
    perch:[264,255,'stem0'],perch0:[361,175,'stem0'],perch1:[147,190,'stem1']
  }},
  labels:{stem0:'Old wood under snow',stem1:'The rising fork',cluster0:'First crimson',
    cluster1:'Pale flowers at dawn',cluster2:'Ume below the bend',cluster3:'Last frost'},
  layers:{stem1:twig,stem0:bough,
    cluster0:b=>spray(b,0,[191,172],[128,158],24),cluster1:b=>spray(b,1,[181,86],[245,104],21),
    cluster2:b=>spray(b,2,[282,241],[352,248],27),cluster3:b=>spray(b,3,[370,167],[426,112],23)}
});
