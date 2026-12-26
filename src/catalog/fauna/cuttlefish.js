import { LivingInk } from '../../core/registry.js';
import { spline } from '../../core/math.js';
import { bloom, strokes } from '../marks.js';

// Seen dorsally, with the mantle foremost. The two long feeding tentacles
// are withdrawn, leaving a crown of eight arms with curled tips.
const tentacles=[
  [[213,291],[175,326],[119,341],[95,364],[112,378],[132,367]],
  [[220,299],[209,348],[154,382],[154,408],[179,421]],
  [[232,306],[221,365],[194,397],[171,431],[189,451],[201,437]],
  [[244,306],[261,364],[244,417],[258,442],[277,438]],
  [[260,306],[250,359],[272,403],[271,448],[252,464]],
  [[274,305],[283,351],[327,391],[316,427],[295,413]],
  [[286,296],[307,338],[358,376],[358,394],[344,406]],
  [[293,289],[332,321],[380,328],[403,359],[383,366],[377,353]]
].map(line=>spline(line,17));
const rim=tentacles.map(line=>line[0]);

function arm(b,i){
  const axis=tentacles[i],outer=i===0||i===7;
  function p(j,w){
    const [x,y]=axis[j],a=axis[Math.max(0,j-1)],z=axis[Math.min(axis.length-1,j+1)];
    const angle=Math.atan2(z[1]-a[1],z[0]-a[0]);
    const r=(outer?13:11)*(1-j/(axis.length-.67))**.81;
    return [x-w*r*Math.sin(angle),y+w*r*Math.cos(angle)];
  }
  const side=d=>axis.map((_,j)=>p(j,d));
  const path='M'+[...side(1),...side(-1).reverse()].join(' L')+'Z';
  b.wash(path,i%3?'rust':'bark',.94,.83);
  b.clip(path,()=>{
    b.group('Turn the ribbon of suckers',.43,()=>{
      for(let j=0;j<axis.length-1;j++){
        const d=(i<4?1:-1)*Math.cos(.16*j+.8*i);
        const r=2.9*(1-j/19);
        b.dot(...p(j,-d*.6),r*1.3,r,'buff',.91);
        b.dot(...p(j,-d*.6),r*.6,r*.45,'bark',.88);
        b.stroke([...p(j,.86),...p(j,d*.61),...p(j,-d*.41),...p(j+1,-.9)],2.9*r/2,j%3?'bark':'amber',.72);
        if(j%3===0&&j+3<axis.length){
          b.stroke([...p(j,.8),...p(j+1,.88),...p(j+2,.83),...p(j+3,.83)],r,'snow',.67);
        }
      }
    });
  });
}

// Pearly lateral skirts undulate from the pointed apex to the short neck.
function skirt(b,d){
  const p=(t,h=0)=>{
    const w=109*Math.sin(Math.PI*.88*t)**.57;
    const scallop=6*Math.sin(46*t+d)+3.5*Math.cos(21*t);
    return [253+d*(w+h*(.44+.56*Math.sin(t*Math.PI))*scallop),47+203*t];
  };
  const edge=Array.from({length:73},(_,j)=>p(j/72,1));
  const path='M'+edge.join(' L')+' L253 260Z';
  b.wash(path,'buff',.58,1.05);
  b.clip(path,()=>{
    b.group('Ripple the fin skirt',.47,()=>{
      for(let j=1;j<63;j++){
        const t=j/63,[x,y]=p(t,1),u=253+(x-253)*.64;
        const wave=Math.sin(46*t+d)*8;
        b.stroke([u,y+11,u+16*d,y+5+wave,x-14*d,y+wave,x,y],
          2+b.r()*3,j%4?'rust':'ice',.56,.53);
      }
      for(let j=0;j<72;j+=3){
        const points=edge.slice(j,j+4).flat();
        b.stroke(points,3.4,'bark',.86,.45);
        b.stroke(points.map((v,k)=>k%2?v:v-d*3),2.6,'snow',.87,.22);
      }
    });
  });
}

function mantle(b){
  const bag='M253 48 C341 79 354 197 296 257 Q255 286 208 257 C150 192 166 81 253 48Z';
  b.wash(bag,'gold',.98,1.1);
  b.clip(bag,()=>{
    bloom(b,222,133,39,76,.22,'buff',.86);
    bloom(b,300,170,43,88,-.32,'rust',.84);
    b.wash('M253 48 Q261 121 244 177 Q241 234 276 253 Q300 253 338 153 L352 267 175 282 158 152 Q212 245 225 221 Q234 148 222 112Z','bark',.57,.82);
    for(const d of [-1,1]){
      b.group('Break the tiger bands',.55,()=>{
        for(let j=0;j<12;j++){
          const y=73+j*14+d*4,x=253+d*(6+b.r()*26);
          const sweep=12*b.r(),side=253+d*90;
          const band='M'+[x,y]+' Q'+[x+32*d,y+16,side,y-sweep]+' L'+[side,y+12]
            +' Q'+[x+26*d,y+24,x,y]+'Z';
          b.wash(band,j%3?'coal':'rust',.7+.13*b.r(),.76);
          b.stroke([x,y+2,x+18*d,y+14,side-24*d,y+10,side,y-sweep],3,'snow',.77,.61);
        }
      });
    }
    b.group('Salt the copper mantle',.3,()=>{
      for(let j=0;j<120;j++){
        const x=208+b.r()*82,y=65+b.r()*181;
        b.dot(x,y,1+b.r()*1.4,1+b.r()*1.8,j%3?'bark':'ice',.42+.46*b.r(),.47);
      }
    });
    b.stroke([246,50,191,109,209,204,239,238],12,'snow',.37,.76);
  });
  strokes(b,[[3,'coal',.81,253,48,176,72,148,181,207,256],[5,'bark',.94,296,257,352,196,339,77,254,48],
    [3,'ice',.86,247,54,192,79,170,141,191,213],[5,'ink',.86,196,239,228,260,277,259,312,238]]);
}

function head(b){
  const shield='M205 242 Q254 261 300 242 C318 265 333 247 333 279 Q328 302 300 302 Q266 319 253 347 Q235 321 205 303 Q169 301 173 272 Q177 257 189 260Z';
  b.wash(shield,'gold',.97,.76);
  b.clip(shield,()=>{
    bloom(b,254,281,54,43,0,'rust',.91);
    for(let j=0;j<13;j++){
      const x=253+(j-6)*9,v=(j-6)*4,y=282-Math.abs(v)*.75;
      b.stroke([x,y,x-v,y+17,x-v*.4,310,253+v*.86,336],5,j%2?'bark':'buff',.79,.45);
    }
    for(const d of [-1,1]){
      const x=253+d*56;
      b.group('Set the W pupil',.31,()=>{
        b.dot(x,279,21,17,'coal',.91,d*.5);
        b.dot(x,279,18,15,'ice',.98,d*.5);
        b.dot(x,279,16,13,'amber',.99,d*.5);
        const pt=(u,v)=>[x+d*(.86*u-.5*v),279+.5*u+.86*v];
        b.wash('M'+pt(-16,-3)+' Q'+pt(-11,-6)+' '+pt(-6,-1)+' L'+pt(0,-6)+' '+pt(6,-1)
          +' Q'+pt(10,-6)+' '+pt(16,-3)+' Q'+pt(8,12)+' '+pt(0,2)+' Q'+pt(-9,12)+' '+pt(-16,-3)+'Z',
          b.opts.dark?'paper':'ink',1);
        b.dot(x-4,272,3.1,2,b.opts.dark?'ink':'snow',.94);
        b.stroke([x-20,267,x-8,251,x+12,252,x+21,273],4,'coal',.94);
      });
    }
  });
}

const names=['Left curl','Left trailing arm','Long left arm','Near left arm',
  'Near right arm','Long right arm','Right trailing arm','Right curl'];
const layers={},labels={bell:'Cuttle mantle, tiger bands and eyes'};
for(const i of [0,7,1,6,2,5,3,4]){
  layers['tentacle'+i]=b=>arm(b,i);
  labels['tentacle'+i]=names[i];
}
layers.bell=b=>{skirt(b,-1);skirt(b,1);mantle(b);head(b)};
LivingInk.registerSubject({
  id:'cuttlefish',name:'Reef Cuttlefish',kind:'fauna',group:'Drifters',archetype:'radialPulse',
  summary:'A copper mantle, pearly fin skirt and eight arms uncoiling in the current',
  spec:{center:[253,235],rim,tentacles,rate:1.68,anchors:{eye:[309,279,'bell']}},
  labels,layers
});
