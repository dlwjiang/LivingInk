import { LivingInk } from '../../core/registry.js';
import { spline, smooth } from '../../core/math.js';
import { flow, pool } from '../watercolor.js';
import { ribbon } from '../ribbons.js';

const {sin,PI}=Math;
const axis=spline([[329,135],[260,97],[168,88],[102,124],[87,189],[128,239],
  [216,263],[317,254],[392,287],[404,351],[349,404],[250,424],[179,401],[145,357],[111,337]],120);
const streams={
  face:[[321,136],[356,126],[383,133],[415,120]],
  mane:[[351,132],[310,171],[273,167],[217,194]],
  antlers:[[343,114],[306,70],[277,63],[227,32]],
  far:[[404,118],[430,81],[448,65],[434,32]],
  near:[[407,132],[458,150],[448,210],[391,202],[327,222]],
  plume:[[128,348],[88,323],[57,337],[40,385]]
};
const wrists=[[162,100],[304,271]];

function hairs(b,path,thick,tone='ink',opacity=.85,amount=5,spread=.22){
  b.stroke(path,thick,tone,opacity,.6);
  for(let i=0;i<amount;i++){
    const d=(b.r()-.5)*thick*spread*2;
    const line=path.map((x,j)=>x+(j%2?d:-d*.34)*(1+b.r()*.64));
    b.stroke(line,.5+b.r()*1.8,tone,opacity*(.2+b.r()*.49),.78);
  }
}

function plume(b){
  const tails=[
    [140,359,79,280,33,314,35,392],
    [137,351,91,312,83,378,46,381],
    [133,348,87,277,63,321,30,287],
    [126,349,100,326,96,397,49,424],
    [114,337,47,294,15,339,39,365],
    [122,344,96,311,57,365,35,359]
  ];
  tails.forEach((line,i)=>b.group('Split the tail into dry points',.24,()=>{
    const tone=['umber','amber','sepia','gold','ink','rice'][i];
    hairs(b,line,[21,14,7,5,2.5,2][i],tone,.8,7,.52);
  }));
  b.group('A scatter of ink',.3,()=>{
    for(let i=0;i<31;i++){
      const r=.27+2.1*b.r()**3;
      b.dot(34+76*b.r(),302+b.r()*99,r,r*.7,'sepia',.18+.65*b.r(),-1.1);
    }
  });
}

function body(b){
  const band=ribbon(axis,u=>(27+4.5*sin(8*u+.4)+2.8*sin(14*u))*(1-.83*smooth(.54,1,u)));
  const tone=flow(111,89,349,391,'sienna','gold','pollen','gold','umber','straw');
  b.wash(band.shape(-1.12,1.12),tone,.32,.65);
  b.wash(band.shape(),tone,.94,.78);
  b.wash(band.shape(-.92,-.8),'pollen',.86,.21);
  b.wash(band.shape(-.88,-.45),flow(90,80,381,399,'sepia','gold','gold','sepia'),.74,.44);
  b.wash(band.shape(.46,.89),flow(185,99,344,399,'wheat','cream','cream','silver'),.86,.42);
  b.clip(band.shape(),()=>{
    for(let i=3;i<115;i+=5){
      b.group('Pool the wash along the bend',.17,()=>{
        const [x,y]=band.at(i,.23*sin(i*.5));
        b.lobe(x,y,10+b.r()*18,5+b.r()*12,b.r()*PI,i%2?'pollen':'sepia',.14+.27*b.r());
        for(let j=0;j<9;j++){
          const [u,v]=band.at(i+j%4,b.r()*1.82-.94);
          b.dot(u,v,.6+b.r()*2,.7+b.r()*2,j%3?'rice':'ink',.09+.3*b.r(),.47);
        }
      });
    }
    // Each row turns with the spine, breaking into separate brush hairs
    // near the tail. Leave enough of the ground visible for a dry belly.
    for(let start=2;start<114;start+=8){
      b.group('Broken rows of scales',.38,()=>{
        for(let i=start;i<Math.min(start+8,115);i+=2){
          const a=band.at(i,.52),d=band.at(i,.97);
          b.stroke([...a,...band.at(i+1,.68),...band.at(i,.8),...d],1.35,'warm',.67,.24);
          for(let j=0;j<(i<85?3:2);j++){
            const u=-.68+j*.38;
            const k=i+j%2;
            const line=[...band.at(k,u),...band.at(k+1,u-.07),...band.at(k+1,u+.31),...band.at(k,u+.36)];
            b.stroke(line,1.1+b.r()*1.24,j===0?'straw':'cream',.26+.34*b.r(),.43);
          }
        }
      });
    }
    for(let i=0;i<9;i++){
      const u=-.95+.21*i;
      b.wash(band.shape(u,t=>u+.008+.045*sin(11*t+i)**2),i%3===0?'rice':'ink',.15,.28);
    }
  });
  b.group('Spines break the tide line',.66,()=>{
    for(let i=5;i<113;i+=2){
      const s=1.07+b.r()*.65;
      b.stroke([...band.at(i,-.68),...band.at(i,-1.3),...band.at(i+2,-1.08),...band.at(i+4,-s)],
        2+b.r()*6,i%3?'sepia':'gold',.5+.45*b.r(),.6);
    }
  });
}

function paws(b){
  for(const [i,line] of [[0,[160,97,229,133,133,177,206,196]],[1,[302,263,236,295,329,330,269,349]]]){
    const [x,y]=line.slice(6),d=i?-1:1;
    b.group(i?'Hind leg':'Foreleg',.29,()=>{
      hairs(b,line,18,'sepia',.94,6,.42);
      b.stroke(line,5,'straw',.6);
      b.lobe(x,y,12,8,.4*d,'umber',.87);
      b.stroke([x-4*d,y-2,x-17*d,y-18,x-46*d,y+7,x-54*d,y-28],6,'gold',.84);
    });
    b.group('Taper the talons',.32,()=>{
      for(let j=-1;j<=1;j++){
        const a=x+d*(30-6*Math.abs(j)),k=y+15*j;
        b.stroke([x-10*d,y,x+17*d,y+6*j,a-3*d,k-5,a+2*d,k+2],7,'sepia',.96);
        b.stroke([a-8*d,k-2,a,k-3,a+6*d,k+2,a+2*d,k+9],2.8,'gold',.95);
        b.dot(a-d,k,2.15,2,'umber',.95);
      }
    });
  }
}

function mane(b){
  const strands=[
    [358,126,298,57,284,119,225,56],
    [351,125,303,98,245,150,204,84],
    [352,126,298,183,252,110,210,148],
    [360,131,313,204,250,136,219,196],
    [355,141,325,150,323,222,261,191],
    [358,133,300,98,295,75,263,85],
    [364,141,317,169,338,203,296,217]
  ];
  for(const [i,line] of strands.entries()){
    b.group('Lift the mane on the wind',.28,()=>{
      hairs(b,line,[14,22,25,14,7,6,5][i],i%2?'sepia':'amber',.8,9,.51);
      b.stroke(line.map((x,j)=>x+(j%2?-3:2)),2.7,i%3?'rice':'gold',.86);
    });
  }
}

function antlers(b){
  for(const [i,line] of [
    [342,112,327,51,265,98,224,27],[313,77,289,77,296,53,269,43],
    [284,68,277,60,256,72,241,57],[347,110,325,64,384,57,337,24],
    [344,86,346,63,305,61,312,31],[355,58,366,50,382,58,385,41]
  ].entries()){
    b.group('Draw out a fork of the antler',.24,()=>{
      hairs(b,line,i%3===0?10:5,'sepia',.93,5,.42);
      b.stroke(line,2.3,'pollen',.84,.62);
    });
  }
}

function face(b){
  const skin='M301 129 C308 96 345 83 371 104 Q385 117 399 106 C417 98 425 117 419 128 '+
    'Q417 135 404 136 Q391 162 364 159 Q345 159 329 170 Q332 160 315 157Z';
  b.wash(skin,flow(324,89,366,164,'ink','sepia','straw','rice','wheat'),.98,.78);
  b.group('Swept ears and brow',.34,()=>{
    b.wash('M343 117 C336 83 308 107 289 81 C302 122 322 120 343 117Z','sepia',.93);
    b.stroke([294,89,311,112,324,96,338,117],4.2,'buff',.91);
    hairs(b,[378,118,366,91,342,107,322,82],10,'ink',.9);
    b.stroke([376,114,353,86,343,108,314,83],2.9,'cream',.88);
    b.stroke([376,115,371,86,399,98,400,76],4.3,'gold',.92);
    b.stroke([371,110,368,88,351,81,344,88],4.7,'sepia',.78);
  });
  b.group('Cheek and long bridge',.28,()=>{
    hairs(b,[392,126,358,142,351,108,309,135],11,'sepia',.88);
    b.stroke([383,127,357,131,341,161,299,149],6,'amber',.75);
    b.stroke([382,120,388,132,397,97,417,116],7,'rice',.86);
    b.stroke([408,121,382,119,361,166,319,156],4.8,'rice',.87);
    b.stroke([357,145,348,165,336,191,314,183],6,'umber',.8);
  });
  b.group('Muzzle and folded lip',.32,()=>{
    b.wash('M374 125 Q399 110 406 107 Q423 106 419 126 C408 121 399 135 374 125Z',flow(397,109,403,128,'pollen','wheat','umber'),.97,.78);
    b.stroke([378,123,392,117,403,95,421,116],4.4,'sepia',.98);
    b.stroke([376,136,398,122,402,138,420,123],4.2,'ink',.94);
    b.dot(412,116,4.8,2.6,'soot',.93,.57);
    b.dot(409,112,3.1,1.26,'cream',.88,-.3);
    b.wash('M366 136 Q382 150 416 128 Q400 159 389 156 Q373 157 366 136Z','sepia',.93);
    b.stroke([365,134,381,152,403,132,417,128],3.2,'ink',.98);
    b.stroke([401,133,402,139,399,144,395,144],3.4,'rice',1);
    b.stroke([359,144,391,173,418,134,417,133],6.2,'sepia',.94);
    b.stroke([366,149,388,168,401,152,416,138],2.6,'cream',.91);
    b.stroke([382,143,384,148,385,150,391,150],3.1,'cream',.93);
    b.stroke([384,155,381,185,354,159,342,187],5.3,'gold',.88);
    b.stroke([379,156,365,189,362,170,333,201],2.2,'ink',.8);
  });
  b.group('Light in the eye',.31,()=>{
    b.wash('M349 114 Q369 116 376 120 Q375 132 361 128Z','ink',1);
    b.dot(368,122,6.6,5.5,'pollen',1,.25);
    b.dot(369.6,122,3.3,5.1,'soot',1,.14);
    b.stroke([349,109,353,119,368,117,379,120],4.1,'ink',1);
    b.dot(371,120,1.66,1.5,'snow',1);
    b.stroke([373,130,341,118,343,168,306,147],2.9,'gold',.87);
  });
}

function far(b){
  hairs(b,[405,119,401,76,476,106,451,53],3.3,'ink',.9,3,.5);
  b.stroke([454,63,450,15,398,63,383,30],2.2,'gold',.9);
}
function near(b){
  hairs(b,[405,129,471,108,489,227,416,211],4.1,'ink',.91,5,.48);
  hairs(b,[449,208,406,232,368,149,327,222],3.8,'sepia',.91,3,.22);
  b.stroke([405,132,464,126,466,187,441,202],1.43,'gold',.96);
}

LivingInk.registerSubject({
  id:'dragon',name:'Cloud Dragon',kind:'fauna',archetype:'coilingSpine',group:'Mythical creatures',
  summary:'Antlers and whiskers trail a long coil of ink',
  spec:{center:[253,253],axis,streams,wrists,jaw:axis[0],mouth:[414,130]},
  labels:{plume:'Split-brush tail',body:'Sinuous spine and scales',paws:'Paired talons',mane:'Windblown mane',
    antlers:'Streaming antlers',far:'Far whisker',face:'Eyes and muzzle',near:'Near whisker'},
  layers:{plume,body,paws,mane,antlers,far,face,near}
});
