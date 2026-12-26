import { LivingInk } from '../../core/registry.js';
import { spline } from '../../core/math.js';
import { flow, lines, stains } from '../watercolor.js';
import { ribbon } from '../ribbons.js';

// Eight arms, with the two longer feeding tentacles withdrawn.
const tentacles=[
  [[216,251],[198,296],[155,333],[137,365],[148,386]],
  [[223,255],[208,311],[179,343],[170,382],[180,397]],
  [[236,253],[230,327],[212,352],[191,385],[199,414],[211,426]],
  [[247,263],[243,310],[238,344],[216,385],[225,411]],
  [[254,263],[242,314],[256,360],[251,388],[236,427],[227,451],[233,466],[244,470]],
  [[264,253],[267,309],[286,351],[278,394],[264,425],[266,434]],
  [[277,255],[283,323],[305,359],[302,389],[286,411]],
  [[283,252],[306,299],[339,327],[349,356],[328,384]]
].map(line=>spline(line,21));
const rim=tentacles.map(line=>line[0]);

function arm(b,i){
  const axis=tentacles[i],d=i<4?-1:1;
  const outer=i===0||i===7,near=i===2||i===4||i===6;
  const lace=ribbon(axis,t=>(outer?14:near?17:14)*(1-t)**.53*(1+.09*Math.cos(t*10+i)));
  const path=lace.shape();
  b.wash(path,flow(...axis[0],...axis.at(-1),'flax',near?'cinnamon':'flax','wheat',near?'stone':'flax'),.91,.82);
  b.clip(path,()=>{
    b.wash(lace.shape(-d*.86,t=>.46*d*Math.sin(t*7+i)),
      flow(...axis[0],...axis.at(-1),'ash',near?'bark':'clay','ash'),.64,.72);
    b.wash(lace.shape(.41*d,d),'rice',.78,.42);
    b.group('Chromatophores along each arm',.54,()=>{
      axis.slice(1,-1).forEach(([x,y],j)=>{
        const r=1-j/21;
        b.lobe(x,y,(3+4*b.r())*r,(5+5*b.r())*r,.32,j%3?'bark':'flax',.2+.4*b.r(),.42);
        b.lobe(...lace.at(j+1,-d*.41),4.1*r,6*r,-.76,j%2?'sepia':'ash',.44,.41);
        if(j%3!==1)b.dot(...lace.at(j+1,d*(.3+.58*b.r())),r*2.7,r*3.8,'rice',.89,.84);
      });
    });
  });
  b.group('Tiny suckers on the turning edge',.44,()=>{
    for(let j=8;j<19;j++){
      const r=3.5*(1-j/23);
      b.lobe(...lace.at(j,d*.91),r*1.04,r,.76,'mist',.91,.31);
      b.dot(...lace.at(j,d*.94),r*.53,r*.68,'rice',.93);
    }
  });
}

function skirt(b,d){
  const p=(u,v)=>[252+d*u,v];
  const path='M'+p(0,32)+' Q'+[...p(15,26),...p(30,43)]+' C'+[...p(48,40),...p(53,59),...p(66,61)]
    +' C'+[...p(85,64),...p(110,78),...p(103,105)]+' Q'+[...p(106,126),...p(125,147)]
    +' Q'+[...p(147,176),...p(117,202)]+' C'+[...p(103,210),...p(114,242),...p(75,249)]+' L'+p(46,214)+'Z';
  b.wash(path,flow(...p(70,154),...p(130,151),'clay','wheat','flax'),.82,.87);
  b.clip(path,()=>{
    stains(b,[[...p(82,111),21,54,-d*.5,['stone','flax','rice'],.76],
      [...p(99,193),19,36,d*.56,['mist','rice','clay'],.66]]);
    b.group('Waves crossing the lateral fin',.59,()=>{
      for(let i=0;i<26;i++){
        const t=(i+b.r())/26,y=53+191*t,u=34+48*Math.sin(t*2.13),k=(t-.5)*80+21*b.r()-10;
        b.stroke([...p(u-13,y),...p(u,y),...p(u+25,y+k),...p(u+51,y+k-6)],5+12*b.r(),i%3?'rice':'buff',.12+.31*b.r(),.64);
      }
    });
    b.wash('M'+p(25,34)+' C'+[...p(88,78),...p(103,151),...p(64,270)]+' L'+p(0,220)+'Z',
      flow(...p(71,109),...p(97,108),'ash',['stone',.16]),.4);
  });
  b.stroke([...p(60,60),...p(122,86),...p(81,110),...p(127,144)],1.6,'buff',.76);
}

function mantle(b){
  const hood='M176 251 C137 165 223 31 256 36 C304 58 365 181 319 252 Q302 202 258 236 Q242 245 224 231 Q190 205 176 251Z';
  b.wash(hood,flow(247,41,247,245,'cinnamon','flax','wheat','stone'),.96,.64);
  b.clip(hood,()=>{
    stains(b,[[252,80,31,49,.01,['sepia','bark','chestnut'],.53,22],
      [217,161,31,69,.32,['bark','ash','wheat'],.59],[271,166,43,52,.15,['chestnut','buff','wheat'],.59],
      [304,129,13,73,-.39,['wheat','clay','flax'],.79],[194,193,14,57,.24,['rice','pearl','flax'],.63]]);
    // These are broken saddle markings. Pair the two halves loosely and
    // lose different portions to the pale stripe along either edge.
    for(const [y,w,k] of [[44,15,11],[58,32,14],[78,39,6],[93,47,13],[114,54,9],[134,61,17],[151,63,11],[168,65,17],[189,62,21],[205,39,13]]){
      b.group('Mottle a broken band',.34,()=>{
        for(const d of [-1,1]){
          const offset=b.r()*7-4,slant=12*b.r()-6;
          const p=(u,v)=>[251+d*u,y+offset+v+slant*u/w];
          b.stroke([...p(-7,3),...p(w*.27,-2),...p(w*.75,2),...p(w,k+12)],
            7+b.r()*8,d===-1?'sepia':'bark',.21+b.r()*.21,.65);
          for(let j=0;j<13;j++){
            const t=b.r(),x=w*t,v=t*t*k+14*b.r()-6.5+4*Math.sin(y*.2+t*5);
            b.lobe(...p(x,v),4+8*b.r(),3+5*b.r(),d*t*.74,j%3?'bark':'umber',.19+.38*b.r(),.59);
          }
          b.stroke([...p(2,9),...p(w*.42,17),...p(w*.62,3),...p(w+6,k+23)],5+6*b.r(),'wheat',.54,.51);
        }
      });
    }
    stains(b,[[231,133,21,18,.25,['warm','bark','ash'],.67],
      [252,107,24,12,-.14,['sepia','clay','umber'],.78],
      [252,180,24,27,-.15,['flax','clay','chestnut'],.64],
      [205,167,18,26,.42,['bark','stone','wheat'],.58],
      [288,161,25,19,.5,['umber','clay','wheat'],.72]]);
    b.group('Dust the mantle',.62,()=>{
      for(let i=0;i<250;i++){
        const x=171+b.r()*156,y=43+b.r()*187,r=.63+2.3*b.r();
        b.lobe(x,y,r,r*.81,b.r(),i%3?'wheat':'sepia',.17+.46*b.r(),.44);
      }
    });
    lines(b,[[14,'rice',.64,171,220,159,137,220,60,249,33],
      [10,'wheat',.87,273,42,310,81,346,148,323,236],
      [4,'peach',.77,177,243,201,203,250,255,281,224]]);
  });
  lines(b,[[2.1,'bark',.68,173,244,145,154,213,68,249,37],
    [2.3,'bark',.69,262,37,325,94,346,192,321,247],
    [2.3,'rice',.88,174,249,200,195,218,232,241,233]]);
}

function head(b){
  b.wash('M177 245 Q196 206 229 232 Q249 245 277 228 Q307 212 320 249 Q297 286 283 298 Q244 314 201 286Z',
    flow(213,228,230,300,'bark','flax',['flax',.14]),.85);
  stains(b,[[246,261,17,27,-.17,['bark','warm','clay'],.86,23],[274,250,18,17,-.31,['chestnut','buff','wheat'],.67]]);
  for(const d of [-1,1]){
    const p=(u,v)=>[249+d*u,v];
    b.wash('M'+p(66,252)+' Q'+[...p(53,198),...p(26,235)]+' Q'+[...p(53,227),...p(47,270)]+'Z',
      flow(...p(60,231),...p(46,254),'warm','bark'),.91);
    b.stroke([...p(76,248),...p(61,207),...p(43,214),...p(21,231)],3.4,'pearl',.91);
    b.lobe(...p(50,256),9,18,.22*d,'warm',.97,.08);
    const black=b.opts.dark?'paper':'ink',light=b.opts.dark?'ink':'snow';
    b.dot(...p(50,255),8,15,'mist',1,.21*d);
    b.dot(...p(52,254),5,11,black,1,.22*d);
    b.stroke([...p(55,246),...p(52,249),...p(57,260),...p(47,267)],2,'flax',.89);
    b.dot(...p(54,250),1.4,2.3,light,.99);
    b.stroke([...p(19,235),...p(36,253),...p(21,286),...p(35,304)],5.1,'wheat',.68);
    stains(b,[[...p(33,263),10,22,.2*d,['cinnamon','umber','flax'],.65]]);
    b.group('Fleck the eyebrow',.28,()=>{
      for(let j=0;j<39;j++){
        const u=5+b.r()*37,v=233+b.r()*57;
        b.lobe(...p(u,v),1+2*b.r(),2+3*b.r(),d*b.r(),j%3?'wheat':'bark',.48,.42);
      }
    });
  }
}

const names=['Left curl','Left trailing arm','Long left arm','Far central arm',
  'Near central arm','Long right arm','Right trailing arm','Right curl'];
const layers={},labels={bell:'Mottled mantle, lateral fins and eyes'};
for(const i of [0,7,1,6,3,5,2,4]){
  layers['tentacle'+i]=b=>arm(b,i);
  labels['tentacle'+i]=names[i];
}
layers.bell=b=>{skirt(b,-1);skirt(b,1);mantle(b);head(b)};
LivingInk.registerSubject({
  id:'cuttlefish',name:'Reef Cuttlefish',kind:'fauna',group:'Drifters',archetype:'radialPulse',
  summary:'A copper mantle, pearly fin skirt and eight arms uncoiling in the current',
  spec:{center:[253,235],rim,tentacles,rate:1.68,anchors:{eye:[301,254,'bell']}},
  labels,layers
});
