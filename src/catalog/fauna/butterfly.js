import { LivingInk } from '../../core/registry.js';
import { bloom } from '../marks.js';

const fore='M247 208 Q192 106 52 59 Q23 49 33 83 Q41 106 40 128 Q37 143 53 154 Q49 170 67 182 Q62 192 81 203 Q81 219 105 225 Q114 240 138 240 Q162 254 193 243 L244 224Z';
const hind='M246 227 C177 182 93 202 84 265 Q79 282 95 288 Q88 309 111 318 Q110 337 135 344 C135 377 95 408 109 429 Q119 442 132 408 L154 353 Q166 369 186 349 Q199 360 216 336 C231 322 237 260 246 227Z';

// The black veins are negative spaces between the pale markings.
const cells=[
  'M45 79 Q66 80 91 93 L85 111 61 98Z',
  'M97 95 Q117 102 130 113 L121 128 93 113Z',
  'M142 119 Q161 129 173 143 L156 150 134 134Z',
  'M184 151 Q215 173 234 201 L171 158Z',
  'M57 106 L122 137 105 147 Q66 125 57 106Z',
  'M67 133 L102 151 95 164 Q70 154 67 133Z',
  'M77 164 L97 170 102 188 Q80 180 77 164Z',
  'M107 158 L128 144 159 159 148 172Z',
  'M104 165 L148 177 152 188 Q130 193 108 186Z',
  'M113 193 L154 193 169 210 Q137 215 113 193Z',
  'M137 215 L173 214 200 227 Q148 230 137 215Z',
  'M157 175 L164 162 222 203Z',
  'M159 180 Q188 188 228 211 Q170 207 159 180Z',
  'M171 204 L234 215 215 222Z'
];
const hindCells=[
  'M101 258 Q104 243 120 236 L194 229 Q162 245 101 258Z',
  'M106 263 L194 239 Q169 256 119 279Z',
  'M122 282 Q172 261 215 235 L143 297 Q130 293 122 282Z',
  'M146 300 Q184 267 221 239 L174 308 Q158 310 146 300Z',
  'M179 307 Q184 285 226 240 Q215 282 198 302Z',
  'M209 297 L231 239 217 293Z'
];

function wing(b,right,back){
  const x=n=>right?506-n:n;
  const mirror=path=>path.replace(/(\d+) (\d+)/g,(_,u,v)=>x(+u)+' '+v);
  const stroke=(pts,w,c,a)=>b.stroke(pts.map((p,i)=>i%2?p:x(p)),w,c,a,.62);
  const shape=mirror(back?hind:fore);
  b.wash(shape,'ink',.98,.77);
  b.clip(shape,()=>{
    bloom(b,x(161),back?305:186,77,40,0,'blue',.84);
    if(back){
      stroke([143,349,143,362,110,417,111,427],5,'slate',.89);
      stroke([151,347,138,381,125,422,113,430],2,'buff',.97);
    }
    for(const cell of back?hindCells:cells){
      const cut=mirror(cell);
      b.group('Fill a window of ochre',.16,()=>{
        b.wash(cut,'amber',.97,.84);
        b.wash(cut,'buff',.47,.7);
        b.clip(cut,()=>{
          b.lobe(x(128),back?254:157,77,76,.28,'snow',.64);
          b.lobe(x(169),back?245:187,58,34,.79,'buff',.41);
        });
      });
    }
    if(back){
      b.group('Cobalt scales',.35,()=>{
        for(const [u,v,a] of [[102,276,.9],[113,294,.78],[130,308,.53],[152,321,.32],[177,324,-.08],[199,316,-.53]]){
          b.lobe(x(u),v,9,5,right?-a:a,'teal',1);
          b.lobe(x(u+1),v-2,7,3,right?-a:a,'ice',.97);
        }
      });
      b.dot(x(207),326,13,16,'ink',1,.37);
      b.dot(x(207),330,11,12,'red',.97);
      b.lobe(x(208),327,9,8,-.6,'ink',1);
      b.dot(x(210),324,5,3,'slate',.99);
      b.dot(x(213),325,2,1,'snow',.93);
    }
    const spots=back?[[93,283],[107,306],[128,329],[147,343],[175,347]]
      :[[42,79],[48,101],[52,125],[61,145],[74,164],[83,186],[99,205],[121,220],[150,232],[179,234]];
    b.group('Dust the scalloped margins',.39,()=>{
      for(const [u,v] of spots){
        stroke([u-4,v-11,u-4,v-5,u+1,v,u+11,v+3],7,'buff',1);
        stroke([u-4,v-8,u-3,v-3,u+3,v+1,u+7,v+1],2.3,'snow',.94);
        for(let i=0;i<13;i++) b.dot(x(u-7+19*b.r()),v-12+20*b.r(),.5+b.r(),.74,i%4?'buff':'ink',.62);
      }
    });
    if(!back) stroke([38,63,118,85,206,144,243,202],3,'gold',.91);
  });
}

function body(b){
  for(const s of [-1,1]){
    const x=d=>253+s*d;
    b.stroke([x(3),178,x(13),130,x(42),116,x(58),92],2.8,'coal',1,.3);
    b.dot(x(57),94,3.3,8,'ink',1,s*.55);
    b.dot(x(59),89,1.6,2,'buff',.92);
    for(const h of [197,212,228]) b.stroke([x(8),h,x(22),h+9,x(23),h+32,x(36),h+40],2.2,'coal',1);
  }
  b.wash('M243 225 Q230 282 252 329 Q270 293 263 225Z','ink',1);
  b.group('Segmented abdomen',.32,()=>{
    for(let i=0;i<8;i++){
      const y=239+i*11,w=11-i*i*.14;
      b.stroke([253-w,y,250,y+6,256,y+5,253+w,y],2.2,'stone',.96);
      for(const s of [-1,1]) b.dot(253+s*w*.68,y+5,1.86,4.2,'buff',.87,s*.1);
    }
  });
  b.dot(253,180,11,11,'ink');
  b.lobe(253,209,15,29,0,'coal',1);
  for(const s of [-1,1]){
    b.dot(253+s*10,180,5,7,b.opts?.dark?'snow':'ink');
    b.dot(252+s*10,177,2,1.5,b.opts?.dark?'ink':'snow');
    b.stroke([253+s*5,182,253+s*21,202,253+s*7,219,253+s*9,246],5,'amber',1,.91);
    b.stroke([253+s*5,182,253+s*16,202,253+s*8,220,253+s*8,231],3,'buff',.92,.7);
  }
}

LivingInk.registerSubject({
  id:'butterfly',name:'Swallowtail Butterfly',kind:'fauna',archetype:'hingedFlitter',group:'Flitterers',
  summary:'Ochre panes between ink veins, with blue crescents and two scarlet eyespots',
  seed:791,
  spec:{center:[253,230],axis:[[253,178],[253,209],[253,228],[253,273],[253,326]],buzz:8.3,feet:[253,227],
    wings:[[[246,213],[35,62]],[[260,213],[471,62]],[[246,230],[113,349]],[[260,230],[393,349]]]},
  labels:{wing0:'Left forewing',wing1:'Right forewing',wing2:'Left tail and eyespot',wing3:'Right tail and eyespot',body:'Clubbed feelers and striped thorax'},
  layers:{wing2:b=>wing(b,false,true),wing3:b=>wing(b,true,true),wing0:b=>wing(b,false,false),wing1:b=>wing(b,true,false),body}
});
