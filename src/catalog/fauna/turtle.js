import { LivingInk } from '../../core/registry.js';
import { bloom, eye, strokes } from '../marks.js';

const flippers=[
  [[176,189],[59,134]],[[330,189],[447,134]],
  [[177,337],[84,403]],[[329,337],[422,403]]
];

function paddle(b,i){
  const [x,y]=flippers[i][0],side=i%2?1:-1,rear=i>1;
  const pt=(u,v)=>[x+side*u*(rear?.8:1),y+v*(rear?-1.2:1)];
  const web='M'+pt(-12,-22)+' C'+pt(39,-35)+' '+pt(68,-95)+' '+pt(116,-73)
    +' Q'+pt(98,-59)+' '+pt(122,-54)+' Q'+pt(99,-47)+' '+pt(112,-31)
    +' Q'+pt(86,-33)+' '+pt(79,-14)+' Q'+pt(47,18)+' '+pt(-8,22)+'Z';
  b.wash(web,'sage',.96);
  b.clip(web,()=>{
    bloom(b,...pt(40,-10),40,27,0,'coal',.93);
    b.lobe(...pt(90,-52),34,23,0,'moss',.69);
    b.group('Overlap the wrist scales',.27,()=>{
      for(let row=0;row<4;row++) for(let j=0;j<7;j++){
        const u=35+9*j+3*(row&1),v=-.52*u-13+row*9;
        const plate='M'+pt(u-7,v)+' Q'+pt(u,v-8)+' '+pt(u+6,v-5)
          +' L'+pt(u+7,v)+' Q'+pt(u+4,v+4)+' '+pt(u-5,v+4)+'Z';
        b.wash(plate,j%3?'moss':'sage',.38+.28*b.r());
        b.stroke([...pt(u-5,v),...pt(u-2,v-2),...pt(u+4,v-7),...pt(u+6,v-4)],1.7,'buff',.81);
      }
      b.stroke([...pt(8,16),...pt(53,3),...pt(60,-3),...pt(85,-21)],6,'gold',.82);
    });
  });
  for(const [u,v] of [[115,-72],[120,-54],[111,-32],[83,-16]]){
    b.stroke([...pt(14,-4),...pt(54,-8),...pt(u-19,v+3),...pt(u,v)],5,'coal',.83,.72);
    b.stroke([...pt(19,-3),...pt(55,-5),...pt(u-16,v+5),...pt(u,v)],2.6,'buff',.79,.35);
    b.stroke([...pt(u-12,v+3),...pt(u,v),...pt(u+5,v),...pt(u+10,v-8)],3.4,'ink',.95,.91);
  }
  b.stroke([...pt(2,-17),...pt(53,-41),...pt(81,-97),...pt(116,-73)],6,'coal',.89);
}

function head(b){
  const path='M217 182 Q238 126 221 97 Q209 76 221 63 Q228 50 238 42 Q242 35 253 38 Q267 36 271 45 Q286 55 290 69 Q293 84 284 100 Q268 131 291 181Z';
  b.wash(path,'sage',1);
  b.clip(path,()=>{
    bloom(b,250,144,45,38,0,'coal',.91);
    bloom(b,255,73,22,33,0,'moss',.81);
    for(const x of [223,283]){
      const d=x<253?1:-1;
      b.stroke([x,58,x-4*d,85,x+17*d,112,x+6*d,150],14,'coal',.91);
      b.stroke([x,78,x+2*d,93,x+15*d,97,x+13*d,125],8,'amber',1);
      b.stroke([x+6*d,68,x+15*d,77,x+22*d,104,x+21*d,136],3,'buff',.91);
      b.lobe(x+7*d,90,4.6,11,-d*.33,'rust',.97,.09);
      b.dot(253-7*d,47,2,3,'ink',.89);
      b.group('Taper the temple stripes',.24,()=>{
        b.stroke([x,73,x+6*d,90,x+4*d,103,x+12*d,117],2.4,'buff',.92);
        b.stroke([x+16*d,48,x+12*d,61,x+10*d,71,x+25*d,96],5.5,'coal',.93);
        b.stroke([x+20*d,47,x+12*d,69,x+23*d,76,x+26*d,118],4,'sage',.88);
        b.stroke([x+7*d,51,x-2*d,56,x+10*d,57,x+14*d,74],3,'amber',.96);
        for(let j=0;j<9;j++){
          const u=x+d*(16+10*b.r()),v=76+31*b.r();
          b.dot(u,v,1.1,2.2,j%3?'gold':'buff',.73,-.33*d);
        }
      });
    }
    b.stroke([235,55,246,38,263,39,276,59],4,'snow',.7);
  });
  for(const x of [224,282]) eye(b,x,69,6.7,1.57);
}

function tail(b){
  b.wash('M229 378 Q263 415 239 468 Q275 436 276 372Z','moss',.9);
  b.stroke([270,382,276,423,255,454,239,468],7,'coal',.86);
  b.stroke([244,399,254,417,252,437,246,451],3,'buff',.83);
}

// Let each ring turn all the way around its own slightly offset growth
// centre, so even the narrow plates at the edge have a legible annulus.
function scute(b,points,col){
  const x=points.reduce((s,p)=>s+p[0],0)/points.length;
  const y=points.reduce((s,p)=>s+p[1],0)/points.length+3;
  const inset=k=>points.map(([u,v])=>[x+(u-x)*k,y+(v-y)*k]);
  const path='M'+inset(.96).join(' L')+'Z';
  b.group('Layer horn and amber',.48,()=>{
    b.wash(path,col,.88,1.1);
    b.clip(path,()=>{
      b.lobe(x-7,y-8,30,21,-.6,'sage',.42);
      b.lobe(x+12,y+16,28,20,-.46,'ink',.46);
      b.lobe(x,y,11,8,-.17,'amber',.37,.37);
      for(const k of [.91,.7,.54,.31]){
        const ring=inset(k);
        for(let i=0;i<ring.length;i++){
          const a=ring[i],z=ring[(i+1)%ring.length];
          const r=(t,w)=>a.map((v,j)=>v+(z[j]-v)*t+([x,y][j]-v)*w);
          b.stroke([...a,...r(.32,.07),...r(.74,-.06),...z],
            1.4+b.r()*1.3,'coal',.61,.41);
          b.stroke([...r(-.04,.07),...r(.27,.14),...r(.63,0),...r(.94,.07)],1.6,'buff',.72,.25);
        }
      }
      for(let j=0;j<10;j++){
        const u=x+46*b.r()-23,v=y+30*b.r()-15;
        b.dot(u,v,.7+b.r()*2,1.4,j%3?'bark':'sage',.67);
      }
      b.stroke([x-6,y-11,x-3,y-1,x+1,y+1,x+1,y+10],4,'gold',.61);
    });
  });
}

function shell(b){
  const oval='M253 109 C338 107 388 196 381 289 C376 372 321 422 250 424 C168 419 122 360 124 266 C126 176 175 111 253 109Z';
  b.wash(oval,'coal',1,1.2);
  b.clip(oval,()=>{
    b.dot(253,266,123,152,'buff',.87);
    b.dot(253,266,117,146,'coal',.99);
    b.group('Band the marginal plates',.56,()=>{
      for(let j=0;j<26;j++){
        const p=(t,h)=>[253+(111+h)*Math.cos((j+t)*Math.PI/13),266+(140+h)*Math.sin((j+t)*Math.PI/13)];
        b.wash('M'+p(.14,5)+' Q'+p(.55,12)+' '+p(.9,5)+' L'+p(.79,16)+' Q'+p(.55,13)+' '+p(.28,16)+'Z',
          j%3?'gold':'rust',.8);
        b.stroke([...p(0,0),...p(-.03,5),...p(.05,13),...p(0,20)],4,'ink',.91);
        b.stroke([...p(.27,3),...p(.48,11),...p(.62,10),...p(.81,4)],2,'coal',.87);
      }
    });
    // Each lateral plate shares its inner corners with two vertebral plates.
    const poles=[123,181,238,298,355,408],widths=[35,47,50,46,34];
    for(let i=0;i<5;i++){
      const a=poles[i],z=poles[i+1],w=widths[i];
      scute(b,[[253,a],[253+w,a+13],[253+w,z-14],[253,z],[253-w,z-14],[253-w,a+13]],i%2?'warm':'moss');
    }
    for(const d of [-1,1]){
      const edge=[[42,141],[108,208],[116,268],[106,327],[43,391]];
      const side=(u,v)=>[253+d*u,v];
      scute(b,[side(42,141),side(79,157),side(97,181),side(108,208)],'moss');
      scute(b,[side(106,327),side(92,361),side(71,381),side(43,391)],'warm');
      for(let i=0;i<4;i++){
        const y=poles[i+1];
        scute(b,[side(widths[i],y-14),side(widths[i],poles[i]+13),side(...edge[i]),
          side(...edge[i+1]),side(widths[i+1],y+13),side(0,y)],i%2?'moss':'warm');
      }
    }
    bloom(b,175,212,37,64,.28,'sage',.33);
    b.stroke([246,130,220,175,212,257,233,329],19,'mist',.24,.8);
    b.stroke([257,140,268,210,268,348,255,405],10,'coal',.42,.93);
    bloom(b,338,328,34,56,.5,'ink',.46);
  });
  strokes(b,[
    [8,'ink',.87,377,236,401,382,282,460,186,405],
    [5,'coal',.93,124,293,113,184,183,103,264,109],
    [5,'snow',.79,133,266,135,203,170,137,230,120],
    [3,'mist',.83,365,323,352,366,319,400,271,414]
  ]);
}

LivingInk.registerSubject({
  id:'turtle', name:'Pond Turtle', kind:'fauna', archetype:'carapacePaddle', group:'Swimmers',
  summary:'Top-down mosaic carapace with four paddling flippers',
  spec:{center:[253,266],heading:-Math.PI/2,head:[[253,163],[253,38]],tail:[[253,380],[239,468]],flippers},
  labels:{flipper0:'Left forefoot',flipper1:'Right forefoot',flipper2:'Left hindfoot',flipper3:'Right hindfoot',
    tail:'Pointed tail',head:'Striped neck and eyes',shell:'Carapace and growth rings'},
  layers:{flipper0:b=>paddle(b,0),flipper1:b=>paddle(b,1),flipper2:b=>paddle(b,2),flipper3:b=>paddle(b,3),tail,head,shell}
});
