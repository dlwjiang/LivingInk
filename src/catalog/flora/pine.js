import { LivingInk } from '../../core/registry.js';
import { flow, stain } from '../watercolor.js';
import { frame } from './botanical.js';
import { wood } from './wood.js';

const {at,path,curve}=frame(8,7,0,1.2);
const points=line=>line.map(p=>at(...p));
const trunk=points([[148,336],[151,295],[184,264],[226,249],[261,241],[284,210],
  [278,183],[236,160],[213,126],[238,102],[228,76],[241,60]]);
const branches=[
  [[226,249],[216,221],[191,203],[164,201],[151,210],[122,201],[93,215],[72,213],[43,226]],
  [[261,241],[281,244],[298,262],[312,260],[339,276],[368,282]],
  [[238,102],[216,93],[194,94],[176,107],[157,104],[137,114],[118,114]],
  [[238,102],[259,116],[281,118],[293,130],[320,135],[339,150],[370,154]],
  [[241,60],[224,57],[208,59],[187,69]]
].map(points);
const clusters=branches.map(line=>({root:line[0],tip:line.at(-1)}));

function roots(b){
  const lines=[
    [[143,297],[123,321],[111,345],[90,349],[65,361],[34,371]],
    [[151,311],[131,341],[119,345],[112,361],[88,375]],
    [[164,303],[187,339],[216,353],[233,367],[264,374],[286,382]],
    [[149,323],[167,345],[175,362],[197,376],[211,388]]
  ];
  const widths=[[11,15,12,6.7,4.3,.39],[16,10,9,5,.36],[17,14,11,7.8,4,.67],[15,16,11,5.5,.35]];
  lines.forEach((line,i)=>wood(b,points(line),widths[i],i===2?.43:.32));
}
function bole(b){
  roots(b);
  stain(b,...at(107,350),33,8,-.46,['mist','stone'],.42,11);
  stain(b,...at(196,352),46,10,.44,['mist','stone'],.51,12);
  // Paint around the sun-bleached stripe. Its thickness reverses at each
  // bend, making a single turn of wood visible through the exposed roots.
  const d=path('M109 358 L116 332 Q124 311 114 301 L119 292 Q118 286 138 277 L154 262 L162 262 Q167 238 204 235 L218 226 Q232 219 236 225 C256 217 271 218 269 193 L262 181 Q243 174 227 167 L220 155 Q211 151 206 140 L197 130 L203 120 Q210 119 209 114 Q238 104 223 93 L228 89 L218 79 L228 73 L237 57 L249 60 L230 77 L245 85 Q256 94 248 104 L239 118 Q221 119 229 132 L246 139 Q250 153 264 153 L283 166 L297 178 L309 176 Q318 191 306 202 L306 216 L295 224 L293 236 L282 246 Q260 264 237 268 L215 275 L207 273 L183 298 Q177 307 187 330 L205 347 L199 355 L181 348 L186 365 Q167 368 143 346 L132 360 L128 341Z');
  b.group('Turn a dark trunk through two bends',.59,()=>{
    b.wash(d,flow(...at(149,343),...at(263,126),'stone','warm','coal'),.71,.72);
    b.clip(d,()=>{
      b.wash(path('M158 364 Q142 295 213 263 C262 253 323 226 284 169 L339 164 L331 238 L208 307 L195 326 L237 377Z'),
        'coal',.44,.58);
      b.wash(path('M122 315 Q121 270 212 244 L202 215 L113 249 L101 326Z'),'ink',.43,.72);
      for(const [x,y,angle,radius] of [[174,276,-.69,38],[251,243,-.48,44],[293,195,-1.72,32],
        [241,153,-2.59,24],[212,126,-1,18],[154,314,.61,46]]){
        stain(b,...at(x,y),radius,radius*.53,angle,['ink','stone','bark'],.55,14);
      }
    });
  });
  const sap=path('M169 371 C132 337 108 301 167 264 Q183 247 204 248 L219 241 Q233 243 253 234 Q298 212 271 176 C291 192 299 213 279 233 Q265 254 213 259 L198 268 C125 302 174 341 193 366Z');
  b.group('Reserve a ribbon of bare wood',.54,()=>{
    b.wash(sap,flow(...at(150,319),...at(272,185),'mist','wheat','stone'),.96,.72);
    b.clip(sap,()=>{
      b.stroke(curve(161,366,121,323,129,251,204,257),13,'rice',.73,.83);
      b.stroke(curve(180,268,211,244,271,267,284,208),9,'rice',.92,.49);
      b.stroke(curve(166,361,144,343,120,303,156,281),4.21,'warm',.77,.73);
      b.stroke(curve(143,282,195,245,247,259,260,237),3.59,'warm',.8,.69);
      b.stroke(curve(168,344,129,280,175,290,199,244),5.11,'buff',.74,.43);
    });
  });
  const ridges=[
    [4.1,'ink',112,347,143,317,85,306,164,265],
    [4.9,'coal',114,302,130,282,162,279,178,248],
    [6.1,'ink',197,342,139,288,201,271,250,259],
    [5.2,'coal',163,340,132,276,203,257,232,264],
    [4.7,'warm',147,341,155,350,201,377,224,381],
    [3.4,'mist',155,328,171,347,182,344,196,362],
    [4.3,'coal',167,255,186,226,253,239,265,213],
    [4.6,'mist',183,243,214,237,277,245,278,196],
    [3.3,'stone',214,246,253,248,294,213,273,192],
    [4.9,'ink',243,263,301,258,326,156,252,160],
    [6.7,'mist',302,217,307,165,250,172,227,141],
    [3.4,'ink',295,234,331,166,233,165,230,137],
    [5.8,'ink',273,210,279,159,225,188,212,138],
    [9.1,'stone',253,163,223,136,199,135,222,112],
    [3.2,'ink',235,72,275,114,178,107,206,142],
    [4.6,'mist',213,148,203,109,268,116,222,75]
  ];
  for(const [w,color,...c] of ridges)b.stroke(curve(...c),w*1.07,color,.57,.82);
  b.group('Catch dry fissures on the bark',.43,()=>{
    for(const [x,y,a] of [[119,306,1.71],[177,284,-.67],[158,336,.94],[240,267,-.48],
      [180,247,-.39],[301,207,-1.26],[283,174,.65],[232,165,.5],[218,118,-.7],[232,92,.8]]){
      const f=frame(...at(x,y),a);
      for(let i=0;i<14;i++){
        const t=b.r()*35-17,h=13*b.r()-7;
        b.lobe(...f.at(t,h),.88+6*b.r(),.96+2.83*b.r(),a+b.r()*.72,
          i%4===0?'mist':i%3?'ink':'bark',.2+.53*b.r(),.51);
      }
    }
  });
  b.clip(d,()=>{
    stain(b,...at(282,211),23,26,-.72,['mist','warm','buff'],.45,17);
    stain(b,...at(216,254),26,16,-.22,['stone','mist','warm'],.67,15);
    stain(b,...at(183,272),23,11,-.81,['warm','wheat'],.66,15);
    stain(b,...at(153,333),31,16,.85,['wheat','mist'],.81,14);
    b.stroke(curve(138,319,144,287,182,236,243,246),5.4,'buff',.46,.62);
    b.stroke(curve(135,358,147,351,122,301,165,272),10.3,'mist',.73,.65);
  });
  wood(b,points([[232,159],[210,145],[186,150],[174,164],[163,161]]),[7,7.6,4,2,.44],.79);
  b.stroke(curve(162,200,171,195,158,169,194,151),4.61,'warm',.87,.71);
}

function needles(b,x,y,len,tilt,alpha,count){
  const root=at(x,y),f=frame(...root,tilt);
  count=Math.ceil(.76*count);
  b.group('Bury a knot below the needles',.15,()=>{
    b.lobe(...f.at(0,-8),len*1.07,len*.56,tilt,'lichen',alpha*.18,.44);
    b.lobe(...root,6.42,3.6,tilt,'ink',alpha,.41);
    b.stroke(f.curve(-len*.91,3,-len*.43,1,-2,-4,len*.8,5),2.42,'coal',alpha,.72);
  });
  // Separate pairs share a sheath. Backlit pairs flick outside the denser
  // comb and the central ones fall across it at a different angle.
  for(let rank=0;rank<2;rank++){
    b.group(rank?'Cross the short needles':'Fan the long needles',.37,()=>{
      for(let i=0;i<count;i++){
        const t=(i+b.r())/count,h=(t-.5)*len*.66,offset=6*b.r()-3;
        const a=(t-.5)*2.3+tilt+.46*(b.r()-.5);
        const f2=frame(...f.at(h,offset),a);
        const k=len*(rank?.71:1.08)*(.84+.38*b.r()),w=2.84+1.93*b.r();
        const col=rank?(i%3?'cedar':'coal'):(i%3?'warm':'lichen');
        const bow=9*(b.r()-.5);
        for(const s of [-1,1]){
          b.stroke(f2.curve(0,0,bow*.32+9*(t-.5),-k*.34,bow+s*1.75+15*(t-.5),-k*.69,bow+s*2.71,-k),
            w*(s>0?.65:1),col,(.38+.27*b.r())*alpha,.048);
        }
        if(i%4===1)b.stroke(f2.curve(1,0,0,-k*.22,3,-k*.78,4,-k*1.11),1.44,'cedar',.68*alpha,.15);
      }
    });
  }
}

function shelf(b,i){
  const line=branches[i],width=[9,5.8,5,4.94,3.1][i];
  wood(b,line,line.map((_,k)=>.44+width*(1-k/(line.length-1))),i===1?.52:.59);
  if(i===4){
    wood(b,points([[228,76],[238,65],[256,59],[270,62],[283,60]]),[3.8,3.6,2.3,2,.13],.74);
  }
  if(!i)b.stroke(curve(160,205,178,171,161,154,202,146),3.46,'warm',.77,.84);
  const sprays=[
    [[48,228,23,-.87,.79,11],[74,214,32,-.52,.9,16],[98,205,35,-.23,.81,17],[121,199,42,-.14,.91,20],[144,195,32,.24,.85,16]],
    [[308,255,24,.03,.59,11],[331,267,31,.38,.77,14],[360,279,24,.77,.76,13]],
    [[126,112,28,-.74,.73,14],[153,100,35,-.3,.83,16],[179,90,39,.12,.92,18],[202,93,22,.45,.78,14]],
    [[277,117,32,-.12,.84,15],[305,121,42,.23,.9,19],[332,133,34,.45,.87,16],[359,151,24,.78,.73,14]],
    [[209,62,33,-.45,.84,18],[239,60,33,-.13,.91,18],[268,61,28,.32,.9,17]]
  ][i];
  for(const [x,y,l,a,alpha,n] of sprays){
    b.stroke(curve(x-21,y+13,x-6,y+12,x-6,y+4,x,y),3.37,'coal',.81,.67);
    b.stroke(curve(x+4,y+14,x-5,y+8,x+15,y+8,x+26,y-3),1.86,'warm',.83,.76);
    needles(b,x,y,l,a,alpha,n);
  }
}
LivingInk.registerSubject({
  id:'pine',name:'Black Pine',kind:'flora',archetype:'cantileverSway',group:'Sway Stems',
  summary:'Twisting silver grain, exposed roots and wind-trained shelves of paired needles',
  spec:{center:[249,250],stems:[trunk],clusters,flexibility:.095,anchors:{
    perch:[...at(214,219),'cluster0'],perch0:[...at(286,121),'cluster3'],perch1:[...at(122,200),'cluster0']
  }},
  labels:{stem0:'Twisted trunk and roots',cluster0:'Westward branch',cluster1:'Low shelf',
    cluster2:'Distant needles',cluster3:'High shelf',cluster4:'Windswept crown'},
  layers:{cluster1:b=>shelf(b,1),cluster2:b=>shelf(b,2),cluster0:b=>shelf(b,0),
    stem0:bole,cluster3:b=>shelf(b,3),cluster4:b=>shelf(b,4)}
});
