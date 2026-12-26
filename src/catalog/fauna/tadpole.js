import { LivingInk } from '../../core/registry.js';
import { spline } from '../../core/math.js';
import { bloom, eye, strokes } from '../marks.js';

const spine=spline([[427,119],[370,156],[301,203],[231,233],[151,261],[103,320],[91,401]],9);

function body(b){
  const membrane='M349 187 C291 260 188 254 143 315 Q110 351 91 401 C76 328 86 249 169 216 C222 194 269 218 324 163Z';
  b.wash(membrane,'ice',.26,1.25);
  b.clip(membrane,()=>{
    b.wash('M88 407 Q88 291 176 251 Q241 227 304 197 L312 149 71 192Z','slate',.21);
    bloom(b,193,232,54,14,-.31,'warm',.38);
    // A row of shallow chevrons tapers with the muscle of the tail.
    const axis=spline([[310,200],[248,224],[164,252],[116,290],[97,349],[91,400]],22);
    b.group('Taper the tail muscle',.5,()=>{
      for(let i=1;i<axis.length-1;i++){
        const [x,y]=axis[i],[u,v]=axis[i+1];
        const d=Math.hypot(u-x,v-y),w=1-i/axis.length;
        const p=(t,h)=>[x+((u-x)*t-(v-y)*h)/d,y+((v-y)*t+(u-x)*h)/d];
        for(const side of [-1,1]){
          b.stroke([x,y,...p(9,side*w*16),...p(-5,side*w*33),...p(12,side*w*53)],
            1.7+b.r(),side>0?'slate':'teal',.32,.17);
          b.stroke([...p(2,0),...p(12,side*w*16),...p(-2,side*w*33),...p(15,side*w*53)],
            2.2,'snow',.76,.24);
          if(i%3===0)b.stroke([...p(5,side*23*w),...p(18,side*31*w),...p(12,side*w*38),...p(26,side*w*51)],
            1.1,'rust',.55,.21);
          const r=.51+1.2*b.r();
          b.dot(...p(b.r()*12,side*(7+34*b.r())*w),r,r*.83,'bark',.57);
        }
      }
    });
  });
  strokes(b,[
    [3,'warm',.69,94,376,68,225,171,194,260,207],
    [2,'slate',.68,296,234,205,266,151,269,94,393],
    [9,'snow',.61,128,249,161,211,220,211,265,203],
    [23,'coal',.75,316,196,219,247,94,233,91,400],
    [9,'ink',.84,282,216,204,246,105,244,92,391],
    [3,'snow',.62,247,231,166,250,119,267,98,345]
  ]);
  const drop='M429 117 C455 159 407 210 352 212 Q307 214 237 237 Q280 206 299 161 C325 98 397 70 429 117Z';
  b.wash(drop,'warm',.93,1.3);
  b.clip(drop,()=>{
    b.wash('M226 240 C307 185 290 121 370 93 L447 83 443 182 Q386 226 332 202Z','coal',.95);
    bloom(b,384,150,55,55,-.7,'ink',1);
    bloom(b,318,184,36,18,-.6,'ink',.82);
    b.lobe(369,136,41,18,-.55,'slate',.24);
    // The underside catches a little olive reflected light. Keep the
    // centre of the head as a single dense pool of lampblack.
    bloom(b,364,188,49,19,-.42,'moss',.42);
    b.wash('M322 127 Q333 152 356 163 C374 178 390 186 413 178 Q355 221 320 207 Q355 178 322 127Z','ink',.79);
    b.group('Fleck the flanks',.35,()=>{
      for(const side of [-1,1]){
        for(let j=0;j<31;j++){
          const h=(22+26*b.r())*side,t=142*b.r();
          const x=286+.84*t-.54*h,y=211-.54*t-.84*h;
          b.dot(x,y,.72+b.r()*2.4,.61+b.r(),j%3?'buff':'sage',.26+.43*b.r(),-.47);
        }
      }
      b.stroke([292,206,315,171,327,154,337,116],3,'sage',.57,.69);
      b.stroke([310,211,355,190,402,188,428,163],3,'gold',.71,.89);
    });
    b.lobe(388,125,16,5,-.47,'slate',.71,.14);
    b.dot(392,120,6,2,'mist',.65,-.65);
    b.dot(404,110,3.3,1.8,'sage',.93,-.77);
    b.dot(424,137,3.1,1.85,'sage',.89,-.94);
    b.dot(404,110,2,1.1,'ink',1,-.77);
    b.dot(424,137,2,1.2,'ink',1,-.94);
  });
  strokes(b,[
    [6,'ink',.97,421,105,468,168,389,217,332,209],
    [7,'ink',.78,405,96,354,83,307,138,293,183],
    [10,'snow',.46,329,137,342,115,372,104,391,108],
    [3,'snow',.87,344,119,355,111,367,108,373,108],
    [3,'buff',.64,311,202,351,204,378,207,395,190]
  ]);
  b.dot(382,102,10.3,8.6,'gold',.94,-.26);
  b.dot(425,164,11.6,10,'gold',.97,-1.1);
  b.stroke([406,105,424,108,434,122,435,142],2.4,'warm',.98,.21);
  eye(b,382,102,6.2,-.26);
  eye(b,425,164,7.2,-1.1);
}

LivingInk.registerSubject({
  id:'tadpole', name:'Ink Tadpole', kind:'fauna', archetype:'spineWave', group:'Swimmers',
  summary:'An ink-drop swimmer with amber eyes and a translucent, silver-veined tail',
  spec:{center:spine[3],heading:-.58,spine,anchorIdx:3,eye:[425,164],anchors:{tail:[91,401,'body']}},
  labels:{body:'Ribbon fin, ink drop and eyes'}, layers:{body}
});
