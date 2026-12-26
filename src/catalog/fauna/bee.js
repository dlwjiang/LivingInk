import { LivingInk } from '../../core/registry.js';
import { flow, pool, lines, stains, tufts } from '../watercolor.js';
import { wingSide } from '../wing-side.js';

function wing(b,right,hind){
  const {x,path,stroke,lines}=wingSide(b,right);
  const membrane=path(hind?
    'M225 190 Q182 190 114 211 C82 233 124 249 156 244 Q203 238 225 208Z':
    'M224 181 C170 168 89 129 48 159 C21 178 74 225 123 218 Q176 215 225 197Z');
  b.wash(membrane,flow(x(214),182,x(56),209,'flax',['wheat',.54],'pearl',['mist',.52]),.54,.81);
  b.clip(membrane,()=>{
    stains(b,[[x(186),196,29,7,.16,['buff','wheat','ash'],.41],
      [x(124),hind?227:185,21,9,-.48,['wheat','pearl','flax'],.43]]);
    const cells=hind?[
      [215,192,179,197,142,218,102,231],[218,194,187,211,160,211,131,246],
      [207,204,200,221,185,230,182,241],[216,195,202,213,179,214,165,222],
      [162,222,153,232,149,240,148,246]
    ]:[
      [216,184,157,168,102,143,54,156],[218,188,151,172,105,155,61,167],
      [219,189,176,185,136,169,103,175],[219,192,179,192,139,180,101,190],
      [216,195,182,195,144,195,117,201],[107,162,99,165,66,161,38,176],
      [109,161,94,169,78,171,66,191],[101,190,80,181,67,195,50,206],
      [116,201,81,199,99,191,72,181],[118,202,110,211,97,211,91,215],
      [102,189,108,177,90,181,106,165],[138,161,132,169,148,171,137,175],
      [170,189,162,201,153,206,141,218],[144,198,130,205,135,209,118,218],
      [87,149,107,157,126,168,143,168]
    ];
    b.group('Amber veins and crossbars',.56,()=>{
      cells.forEach((line,i)=>{
        const major=i<4&&!hind;
        stroke(major?1.58:1.18,major?'bark':'warm',major?.69:.41+.24*b.r(),...line);
      });
      for(let j=0;j<26;j++)b.dot(x(47+161*b.r()),(hind?200:154)+b.r()*(hind?44:58),.72,.64,'stone',.42);
    },'stagger');
  });
  if(hind){
    lines([[1.86,'ash',.63,113,211,81,230,123,249,157,244],
      [1.54,'buff',.74,151,244,182,243,205,232,222,204]]);
  }else{
    const ink=flow(x(42),160,x(220),183,'mist','ash','warm','bark');
    lines([[3.45,ink,.89,47,159,94,129,167,170,223,181],
      [1.85,'ash',.69,47,159,14,180,84,229,121,218],
      [1.52,'stone',.72,126,214,160,199,159,192,213,194]]);
    b.lobe(x(201),181,13,2.41,.21*(right?-1:1),'warm',.71);
  }
}

function legs(b,d){
  const p=(r,y)=>[253+d*r,y];
  const parts=[
    [[22,181],[46,145],[61,126],[73,113]],
    [[23,220],[61,237],[83,271],[103,302],[118,317]],
    [[27,242],[57,265],[61,309],[72,348],[86,383]]
  ];
  for(const [j,points] of parts.entries()){
    b.group(j===2?'Hind leg and pollen basket':'Jointed leg and tarsus',.53,()=>{
      for(let k=0;k<points.length-1;k++){
        const [a,y]=points[k],[r,v]=points[k+1];
        const w=(k===points.length-2?3:j===0?7.5:j===2?10:8.1);
        const angle=Math.atan2(v-y,d*(r-a)),len=Math.hypot(r-a,v-y);
        const tint=flow(...p(a,y),...p(r,v),'coal',j===2&&k===2?'buff':'warm','bark');
        b.stroke([...p(a,y),...p(a+(r-a)*.32+1,y+(v-y)*.38),...p(r-2,v-3),...p(r,v)],w*.62,'coal',.72);
        b.lobe(...p((a+r)*.5,(y+v)*.5),.53*len,w*.57,angle,tint,.97,.16);
        b.dot(...p(r,v),w*.3,w*.39,'warm',.89);
        b.stroke([...p(a,y),...p(a-1,y),...p(r+.3,v),...p(r,v)],w*.27,'flax',.59);
        if(j===2&&k===2){
          for(let i=0;i<22;i++){
            const t=b.r();
            b.dot(...p(58+13*t+6*b.r(),309+t*35),.82+1.2*b.r(),1.8,'buff',.76);
          }
        }
      }
      const [r,y]=points.at(-1),s=j?-1:1;
      for(let z=0;z<3;z++)b.dot(...p(r-4*z,y+5*s*z),2.2,3.1,'warm',.83,d*s*.56);
      b.stroke([...p(r-2,y+2*s),...p(r+2,y-s),...p(r-4,y-2*s),...p(r+4,y-6*s)],2.26,'warm',.89);
      b.stroke([...p(r,y+2*s),...p(r+4,y),...p(r,y-4*s),...p(r-3,y-3*s)],1.76,'ink',.93);
    });
  }
  tufts(b,'Fine hairs on the hind tibia',[[...p(61,269),...p(64,302),4*d,9,1.7,['stone','warm','buff'],18,.79],
    [...p(65,310),...p(77,340),5*d,12,1.3,['flax','warm','buff'],18,.78]]);
}

function abdomen(b){
  const belly='M253 221 C194 218 199 333 230 362 Q238 371 253 381 C294 353 309 285 283 235 Q273 221 253 221Z';
  b.wash(belly,flow(209,300,298,300,'ash','buff','apricot','buff','warm'),.96,.67);
  b.clip(belly,()=>{
    stains(b,[[230,270,16,41,.13,['wheat','buff','flax'],.79],[267,282,21,29,.35,['buff','pollen','gold'],.87],
      [253,343,26,32,-.28,['ash','dove','warm'],.83]]);
    for(const [i,[y,h,w]] of [[240,9,35],[273,15,45],[305,20,43],[335,16,37],[356,29,27]].entries()){
      const dark=flow(213,y,294,y,'warm','warm',i===0?'warm':'coal','coal','bark');
      const path='M205 '+y+' Q257 '+(y+10)+' 304 '+y+' L304 '+(y+h)+' Q263 '+(y+h+10)+' 205 '+(y+h)+'Z';
      b.wash(path,dark,i===0?.68:.93,.73);
      b.group('Feather the lower edge of band '+(i+1),.47,()=>{
        for(let j=0;j<57;j++){
          const u=(j+b.r())/57*2-1,x=253+w*u,v=y+h+5*(1-u*u)-6*b.r();
          const c=b.r()<.22?'mist':b.r()<.5?'coal':'warm';
          b.stroke([x,v-6,x-2*u,v-3,x-2*u,v,x-2*u,v+8*b.r()],.68+1.23*b.r(),c,.44+.49*b.r(),.68);
          b.stroke([x,y-3,x-2*u,y+1,x-2*u,y+4,x-u,y+6],.68+1.28*b.r(),j%3?'buff':'ash',.46,.68);
        }
      },'stagger');
    }
    b.wash('M210 248 Q198 302 243 374 Q211 295 231 246Z','wheat',.26);
    b.lobe(239,266,5,11,.32,'wheat',.68);
    b.lobe(240,294,4,6,.19,'rice',.64);
    b.dot(244,326,2.1,3.5,'pearl',.83,.12);
    tufts(b,'Velvet on the abdomen',[[222,255,226,322,4,16,3.3,['dove','stone','wheat'],28,.74],
      [280,257,277,324,-2,16,2.63,['buff','warm','stone'],22,.68]]);
  });
  for(const d of [-1,1])tufts(b,'Silhouette hairs',[
    [253+d*35,241,253+d*41,316,4*d,17,1.92,['buff','warm','stone'],35,.85],
    [253+d*37,324,253+d*21,358,-6*d,18,1.71,['warm','ash','coal'],24,.86]]);
  tufts(b,'Fur at the tapered tip',[[232,353,274,354,1,21,2.26,['coal','warm','ash','stone'],35,.83],
    [243,368,264,367,-1,13,1.65,['coal','warm','ash'],19,.93]]);
}

function body(b){
  for(const d of [-1,1])legs(b,d);
  abdomen(b);
  const pupil=b.opts.dark?'paper':'ink',light=b.opts.dark?'ink':'rice';
  for(const d of [-1,1]){
    const p=(r,y)=>[253+d*r,y];
    b.stroke([...p(9,124),...p(11,107),...p(34,98),...p(45,88)],3.7,'coal',.99);
    b.stroke([...p(43,89),...p(53,84),...p(57,78),...p(68,76)],4.9,'coal',.98);
    b.lobe(...p(45,88),2,1.6,.2,'coal',.96);
    b.lobe(...p(65,77),4.6,2.3,-d*.34,'coal',.92);
  }
  b.lobe(253,143,34,27,0,pool(253,138,29,'coal','warm','coal'),.99,.16);
  tufts(b,'Ochre between the antennae',[[241,132,269,132,-2,-18,2.2,['warm','stone','buff','wheat'],29,.97]]);
  for(const d of [-1,1]){
    const x=253+d*25;
    b.dot(x,139,11.7,13.3,'warm',.96,-.28*d);
    b.dot(x,140,9.9,12.4,pool(x-2,132,13,'ash',pupil,pupil),.99,-.28*d);
    b.dot(x-3,135,2.82,2.3,light,.92);
    b.dot(x+2,146,1.4,1.2,'mist',.88);
    b.stroke([x-11,140,x-8,120,x+9,128,x+12,138],1.81,'flax',.86);
  }
  b.lobe(253,192,41,45,.03,pool(251,178,51,'stone','warm','buff','warm'),.98,.12);
  stains(b,[[247,181,20,26,.16,['bark','stone','ash'],.81],[265,175,16,21,-.14,['coal','stone','warm'],.73]]);
  b.group('Halo of tawny hairs',.91,()=>{
    for(let j=0;j<345;j++){
      const a=6.283*b.r(),u=Math.cos(a),v=Math.sin(a),t=Math.sqrt(b.r());
      const x=253+37*u*t,y=191+41*v*t,k=5+b.r()*11;
      const c=t<.65?['warm','smoke','coal','stone']:['wheat','buff','ash','gold','flax'];
      const tone=c[Math.floor(b.r()*c.length)];
      b.stroke([x,y,x+u*3,y+v*3,x+u*5,y+v*6,x+u*k,y+v*k+2],.79+1.97*b.r(),tone,.35+.52*b.r(),.72);
    }
  },'stagger');
  tufts(b,'Fuzz at the nape',[[224,173,281,170,0,-16,2.3,['wheat','buff','gold'],64,.87],
    [231,213,274,212,1,12,2.1,['gold','wheat','buff'],43,.86]]);
  stains(b,[[255,187,20,19,.1,['warm','stone','coal','buff'],.47,22]]);
  tufts(b,'Down behind the thorax',[[227,209,279,209,1,14,3.8,['buff','flax','wheat'],31,.87],
    [231,225,275,225,0,11,3,['coal','bark','warm'],28,.87]]);
  for(const d of [-1,1]){
    const x=253+32*d;
    b.lobe(x,186,6,10,.09,'coal',.85);
    b.dot(x-1,183,3,4,'smoke',.86);
  }
  lines(b,[[5,'dove',.54,242,181,244,170,240,165,249,163],
    [3,'warm',.83,237,147,247,140,260,138,270,148]]);
}

LivingInk.registerSubject({
  id:'bee',name:'Honey Bee',kind:'fauna',archetype:'hingedFlitter',group:'Flitterers',
  summary:'Honey-dark bands, velvet thorax and a pair of pollen brushes',
  spec:{center:[253,226],axis:[[253,138],[253,184],[253,211],[253,250],[253,317],[253,378]],
    wings:[[[221,185],[40,168]],[[285,185],[466,168]],[[221,200],[106,228]],[[285,200],[400,228]]],buzz:68,feet:[253,230]},
  labels:{wing0:'Left forewing',wing1:'Right forewing',wing2:'Left hindwing',wing3:'Right hindwing',body:'Velvet, pollen and eyes'},
  layers:{wing2:b=>wing(b,false,true),wing3:b=>wing(b,true,true),wing0:b=>wing(b,false,false),wing1:b=>wing(b,true,false),body}
});
