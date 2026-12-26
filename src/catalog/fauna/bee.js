import { LivingInk } from '../../core/registry.js';
import { bloom } from '../marks.js';

function wing(b,right,hind){
  const x=n=>right?506-n:n;
  const path=d=>d.replace(/(\d+) (\d+)/g,(_,u,v)=>x(+u)+' '+v);
  const line=(p,w,c,a)=>b.stroke(p.map((v,i)=>i%2?v:x(v)),w,c,a,.31);
  const membrane=path(hind
    ?'M224 227 Q179 219 126 214 Q92 214 88 243 C80 285 155 292 185 268 Q216 248 224 227Z'
    :'M225 216 C170 174 114 86 62 100 Q22 111 39 166 C56 226 131 251 225 223Z');
  b.wash(membrane,'ice',.33,1.24);
  b.clip(membrane,()=>{
    bloom(b,x(170),222,55,32,.2,'buff',.79);
    bloom(b,x(86),hind?249:148,52,31,.5,'snow',.7);
    if(!hind) line([37,112,79,108,129,135,206,211],11,'buff',.77);
    const cells=hind?[
      [218,230,176,246,145,238,93,234],[215,231,189,258,159,255,119,257],
      [172,240,168,246,167,249,166,253],[151,239,149,245,146,250,143,256],
      [144,256,136,270,127,273,111,276],[170,253,151,267,144,274,141,282]
    ]:[
      [221,216,175,191,122,123,48,117],[222,218,183,198,132,155,80,149],
      [211,219,147,211,123,178,89,177],[89,177,69,169,54,166,37,169],
      [218,223,182,232,131,220,100,206],[100,206,89,203,67,202,52,211],
      [80,149,61,148,48,142,33,135],[80,149,89,158,93,163,89,177],
      [48,117,73,113,122,122,144,158],[155,172,153,186,148,187,134,196],
      [119,140,114,169,103,153,102,180],[131,169,129,177,117,178,117,185],
      [147,204,134,214,137,220,117,234],[90,176,102,188,102,195,100,206],
      [108,209,99,221,94,226,92,231]
    ];
    b.group('Branching amber veins',.49,()=>{
      cells.forEach((p,i)=>{
        line(p,i<4?3:1.65,'bark',.85);
        line(p.map((v,i)=>i%2?v+1.4:v),1.2,'snow',.97);
      });
      for(let j=0;j<55;j++) b.dot(x(53+138*b.r()),(hind?224:130)+b.r()*(hind?48:95),.8,.66,'warm',.52);
    });
  });
  if(hind){
    line([88,242,85,279,155,292,185,268],2.3,'warm',.87);
    line([224,227,150,215,92,194,88,243],3.6,'bark',.88);
  }else{
    line([225,216,170,174,114,86,62,100],4,'bark',.92);
    line([62,100,22,111,39,166,45,178],2.4,'warm',.92);
    line([42,177,66,226,131,251,225,223],2.5,'bark',.87);
    b.dot(x(119),131,13.3,3.9,'bark',.97,right?-.63:.63);
  }
}

function body(b){
  const deep=b.opts?.dark?'snow':'ink',glint=b.opts?.dark?'ink':'snow';
  for(const s of [-1,1]){
    const x=d=>253+d*s;
    b.group('Jointed legs and pollen basket',.49,()=>{
      for(const [a,h,d,v,e,y] of [[18,182,53,152,65,111],[27,205,73,219,106,249],[29,246,73,288,90,346]]){
        b.stroke([x(a),h,x(a+15),h,x(d-4),v,x(d),v],12,'coal',.98);
        b.dot(x(d),v,4.6,4,'ink');
        b.stroke([x(d),v,x(d+4),v+4,x(e),y+(y<140?9:-9),x(e),y],h>220?15:8,'bark',1);
        const k=y<140?-1:1;
        b.stroke([x(e),y,x(e+6),y+5*k,x(e+9),y+14*k,x(e+6),y+19*k],4.4,'ink',1);
        b.stroke([x(e+6),y+17*k,x(e+6),y+20*k,x(e+2),y+23*k,x(e+5),y+25*k],2,'coal',.92);
      }
      b.lobe(x(83),315,14,19,-.47*s,'amber',.99);
      for(let i=0;i<35;i++){
        const t=6.28*b.r(),r=15*b.r();
        b.dot(x(83+Math.sin(t)*r),315+Math.cos(t)*r,1+b.r(),1,i%4?'buff':'gold',.91);
      }
    });
    b.stroke([x(14),139,x(28),116,x(19),91,x(38),80],4.5,'coal',1);
    b.stroke([x(36),82,x(41),75,x(61),76,x(67),57],4.5,'ink',1);
  }
  const belly='M253 234 C171 248 204 388 253 427 C300 388 332 257 253 234Z';
  b.wash(belly,'amber',1);
  b.clip(belly,()=>{
    bloom(b,218,305,24,62,.37,'buff',.84);
    bloom(b,292,350,31,91,-.15,'bark',.87);
    for(const [i,y] of [258,290,325,362,394].entries()){
      const depth=12+i*1.3;
      b.group('Velvet band '+(i+1),.24,()=>{
        b.wash('M189 '+y+' Q254 '+(y-21)+' 316 '+y+' L316 '+(y+depth)+' Q265 '+(y+depth-8)+' 189 '+(y+depth)+'Z',b.opts?.dark?'slate':'coal',1);
        b.stroke([195,y,215,y-8,283,y-10,306,y+4],11,deep,.81,.67);
        for(let j=0;j<28;j++){
          const x=198+b.r()*108,h=y+depth-5+.0013*(253-x)**2;
          b.stroke([x,h-4,x,h,x+1,h+4,x+1,h+9],1+b.r()*1.8,j%4?(b.opts?.dark?'slate':'coal'):'buff',.79,.86);
        }
      });
    }
    b.stroke([219,256,184,318,244,426,254,424],16,'snow',.45,.91);
    b.stroke([284,243,327,306,279,399,251,427],22,'ink',.82,.72);
  });
  b.stroke([253,404,247,414,250,425,253,433],6,'ink',1);
  b.lobe(253,209,52,58,0,'bark',.99,.07);
  bloom(b,257,213,39,42,.8,'ink',1);
  b.group('Fine hairs on the thorax',.59,()=>{
    for(let j=0;j<210;j++){
      const t=b.r()*Math.PI*2,r=Math.sqrt(b.r());
      const u=Math.cos(t),v=Math.sin(t);
      const x=253+48*r*u,y=207+52*r*v,h=5+15*b.r();
      const c=r>.67?(j%4?'amber':'buff'):(j%3?'bark':'gold');
      b.stroke([x,y,x+u*h*.3,y+v*h*.3,x+u*h*.75,y+v*h*.6+5,x+u*h,y+v*h+8],2.6+b.r()*4,c,.92,.93);
    }
  });
  b.dot(253,142,37,35,'ink');
  bloom(b,252,134,23,16,.2,'bark',.9);
  for(const s of [-1,1]){
    const x=253+31*s;
    b.dot(x,143,14,26,'slate',.96,-s*.23);
    b.dot(x,142,13,22,deep,.97,-s*.23);
    b.dot(x-4,129,4,8,'ice',.79,.27);
    b.dot(x-5,128,2,3.5,glint,.97,.48);
    b.stroke([252,116,x,110,x,160,x-18*s,167],5,'gold',.88,.96);
  }
  for(const [x,y] of [[245,139],[253,131],[261,139]]){
    b.dot(x,y,3.9,4.3,deep);b.dot(x-1,y-1,1.2,1.1,'ice');
  }
}

LivingInk.registerSubject({
  id:'bee',name:'Honey Bee',kind:'fauna',archetype:'hingedFlitter',group:'Flitterers',
  summary:'A pollen-laden forager with amber veins and a velvet coat',
  seed:367,
  spec:{center:[253,235],axis:[[253,140],[253,195],[253,232],[253,278],[253,355],[253,426]],
    wings:[[[221,215],[49,112]],[[285,215],[457,112]],[[220,227],[90,254]],[[286,227],[416,254]]],buzz:68,feet:[253,260]},
  labels:{wing0:'Left forewing',wing1:'Right forewing',wing2:'Left hindwing',wing3:'Right hindwing',body:'Velvet, pollen and eyes'},
  layers:{wing2:b=>wing(b,false,true),wing3:b=>wing(b,true,true),wing0:b=>wing(b,false,false),wing1:b=>wing(b,true,false),body}
});
