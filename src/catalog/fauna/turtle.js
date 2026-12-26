import { LivingInk } from '../../core/registry.js';
import { flow, pool, lines, stains } from '../watercolor.js';

const flippers=[
  [[172,183],[92,162]],[[331,181],[407,149]],
  [[178,349],[98,416]],[[329,347],[404,412]]
];

function paddle(b,i){
  const [x,y]=flippers[i][0],d=i%2?1:-1,rear=i>1;
  const pt=(u,v)=>rear?[x+d*(u*.86-v*.54-9),y+u*.65+v*.94+33]:[x+d*u,y+v+u*(i?.05:-.02)];
  const web='M'+pt(-9,3)+' Q'+[...pt(14,6),...pt(30,-23)]+' L'+[...pt(56,-12),...pt(59,-27),...pt(58,-46)]
    +' Q'+[...pt(23,-69),...pt(3,-36)]+'Z';
  b.wash(web,flow(...pt(16,-10),...pt(34,-58),'coal','cedar','smoke'),.97);
  for(let j=0;j<(rear?4:5);j++){
    const t=j-(rear?1.5:2),u=80-Math.abs(t)*4.9+6*b.r()-t*1.2,v=-26+t*(rear?13:10)-i;
    const a=pt(27,-36+t*3),m=pt(51,-35+t*6),k=pt(u-6,v-1);
    const path=[...a,...pt(45,-40+t*5),...pt(u-14,v-3),...pt(u,v)];
    b.group('Webbed digit and claw',.23,()=>{
      b.stroke(path,rear?21:15,'mist',.75,.08);
      b.stroke(path,rear?15.8:10.7,flow(...m,...k,'cedar','warm'),.98,.1);
      b.stroke([...k,...pt(u-2,v-2),...pt(u+1,v),...pt(u+6,v+5)],2.6,'coal',.89);
      b.stroke([...m,...pt(54,-41+t*6),...pt(58,-35+t*7),...pt(63,-34+t*9)],1.5,'buff',.91);
      b.dot(...m,2,1.2,'mist',.77);
    });
  }
  for(let j=0;j<4;j++){
    b.group('Net of pale scales',.14,()=>{
      for(let n=0;n<4;n++){
        const u=4+j*9+n*2.8,v=-18-n*8-j*2;
        b.wash('M'+pt(u,v)+' L'+[...pt(u+1,v-6),...pt(u+7,v-9),...pt(u+10,v-3),...pt(u+8,v-1),...pt(u+6,v-7),...pt(u+3,v-5),...pt(u+2,v)]+'Z','flax',.64);
      }
    });
  }
}

function head(b){
  const shape='M221 169 Q235 143 224 110 Q214 85 234 55 Q240 50 245 44 Q253 33 262 44 Q278 53 283 89 Q281 117 273 138 L283 170Z';
  b.wash(shape,flow(222,101,282,100,'olive','cedar','warm','cedar','olive'),.99,.89);
  b.clip(shape,()=>{
    stains(b,[[240,96,13,39,-.03,['coal','moss','warm'],.74],[266,87,14,31,-.07,['coal','warm','cedar'],.67]]);
    for(const d of [-1,1]){
      const p=(u,v)=>[253+u*d,v];
      lines(b,[[3,'willow',.96,...p(3,41),...p(14,59),...p(9,114),...p(8,154)],
        [5,'buff',.97,...p(9,50),...p(9,70),...p(36,93),...p(16,129)],
        [2,'wheat',.83,...p(10,64),...p(21,90),...p(19,106),...p(15,143)],
        [2,'rice',.81,...p(18,70),...p(32,72),...p(26,106),...p(24,113)],
        [3,'willow',.94,...p(0,55),...p(7,84),...p(0,106),...p(4,130)]]);
    }
  });
  for(const d of [-1,1]){
    const x=253+d*19;
    b.dot(x,64,6.4,11,'cedar',1,-d*.32);
    b.dot(x,63,4.9,8.2,'buff',.9,-d*.29);
    b.dot(x,64,3.6,6,b.opts.dark?'paper':'ink',.96,-d*.31);
    b.dot(x+d,62,1.2,1.2,b.opts.dark?'ink':'rice',.95);
    b.dot(253+4*d,45,1.4,2,'coal',.92);
  }
}

function tail(b){
  b.wash('M232 382 Q250 418 251 467 Q257 419 273 382Z',
    flow(237,392,269,393,'olive','coal','olive'),.98);
  lines(b,[[3,'willow',.9,249,382,242,400,251,425,251,447],[2,'buff',.95,256,411,251,429,253,440,252,460]]);
}

// Each plate has one pooled perimeter. The ochre underpainting remains
// visible in the seams and the translucent middle of each plate.
function scute(b,path,x,y,w,h,light=false){
  b.wash(path,pool(x,y,Math.max(w,h),light?'wheat':'willow',light?'buff':'olive','olive'),.83,.71);
  b.clip(path,()=>{
    stains(b,[[x+(.5-b.r())*w*.44,y+h*.12,w*.69,h*.72,b.r()-.5,light?['stone','buff','willow','mist']:['warm','moss','olive','ash'],.73],
      [x+(b.r()-.5)*w,y-h*.69,w*.83,h*.33,-.24,['coal','warm','cedar'],.71]]);
    b.group('Cloud the edge of a scute',.23,()=>{
      for(let j=0;j<22;j++){
        const a=j*.29,r=(light?.47:.34)+.61*b.r();
        b.lobe(x+w*r*Math.cos(a),y+h*r*Math.sin(a),3+9*b.r(),4+9*b.r(),a,
          j%3?'cedar':'coal',.22+.33*b.r(),.42);
      }
      if(light){
        b.stroke([x,y-h,x+5,y-4,x-4,y+6,x,y+h],3.7,'wheat',.56);
        b.lobe(x+8*b.r()-4,y+4,5,10,.31,'willow',.61,.52);
        b.lobe(x-6,y+h*.42,11,7,-.31,'wheat',.37,.48);
      }
    });
  });
}

function shell(b){
  const oval='M252 135 C334 132 373 194 372 273 C372 346 322 408 252 408 Q142 405 129 288 C121 209 169 133 252 135Z';
  b.wash(oval,flow(146,195,350,351,'olive','buff','willow','moss'),.96,.84);
  // Unequal intervals around the rim keep the small rear scutes distinct.
  const rim=(a,t)=>[251+Math.sin(a)*(122-22*t)*(1-.07*Math.cos(a)),271-Math.cos(a)*(136-21*t)];
  for(let i=0;i<26;i++){
    const angle=i*Math.PI/13,delta=.235,mid=angle+delta*.5;
    const a=rim(angle,.04),u=rim(mid,-.2),c=rim(angle+delta,.04);
    const path='M'+a+' Q'+[...u,...c]+' L'+rim(angle+delta,.9)+' Q'+
      [...rim(mid,1),...rim(angle,.9)]+'Z';
    b.group('Marginal scute',.12,()=>{
      b.wash(path,flow(...rim(mid,0),...rim(mid,.99),'buff','olive','warm'),.93,.89);
      b.lobe(...rim(mid,.46),6+b.r()*6,5+b.r()*4,angle,'cedar',.73,.48);
      b.lobe(...rim(mid,.53),3+b.r()*5,3+b.r()*3,angle,'warm',.69,.36);
      b.stroke([...a,...u,...u,...c],1.7,'bark',.71);
      b.stroke([...a,...rim(angle,.41),...rim(angle,.63),...rim(angle,.98)],2,'warm',.83);
    });
  }
  b.wash('M251 155 C314 153 350 199 351 272 Q348 361 285 377 Q196 398 163 308 Q147 272 157 237 C166 182 192 152 251 155Z',
    flow(174,189,304,376,'mist','mist','buff'),.77);
  for(const d of [-1,1]){
    const p=(u,v)=>[251+d*u,v];
    scute(b,'M'+p(46,163)+' Q'+[...p(86,179),...p(96,241)]+' L'+[...p(54,232),...p(37,217)]+'Z',
      ...p(67,204),28,41);
    scute(b,'M'+p(54,234)+' L'+p(95,244)+' Q'+[...p(106,275),...p(89,313)]+' L'+[...p(50,297),...p(36,280)]+'Z',
      ...p(68,272),33,39);
    scute(b,'M'+p(50,299)+' L'+p(89,314)+' Q'+[...p(78,343),...p(50,364)]+' L'+p(25,336)+'Z',
      ...p(55,329),27,31);
  }
  scute(b,'M209 163 Q249 146 293 163 L286 214 Q250 211 216 216Z',251,189,42,35,true);
  scute(b,'M216 218 Q251 214 286 217 L303 233 L285 279 Q250 276 216 280 L199 233Z',251,249,47,33,true);
  scute(b,'M216 282 Q249 278 286 281 L299 298 L274 335 Q251 337 228 335 L202 298Z',251,306,44,32,true);
  scute(b,'M227 337 L274 337 L299 363 Q252 406 203 363Z',251,361,40,25);
  b.group('Soften the joins',.61,()=>{
    for(const [x,y] of [[214,211],[212,176],[284,210],[294,310],[224,333],[201,241],[304,234],[256,279],[275,336],[231,283],[218,365],[300,346]]){
      b.lobe(x,y,9,8,b.r(),x%3?'olive':'warm',.36,.53);
      b.lobe(x+3,y-7,6,4,b.r(),'cedar',.29,.61);
    }
  });
  lines(b,[[2.1,'wheat',.84,150,259,149,210,171,168,216,161],[2.5,'mist',.72,336,323,308,374,278,389,236,385],
    [1.6,'wheat',.86,218,281,227,278,268,278,283,280]]);
}

LivingInk.registerSubject({
  id:'turtle',name:'Pond Turtle',kind:'fauna',archetype:'carapacePaddle',group:'Swimmers',
  summary:'Top-down mosaic carapace with four webbed feet',
  spec:{center:[252,253],heading:-Math.PI/2,head:[[253,163],[253,40]],tail:[[252,383],[251,466]],flippers},
  labels:{flipper0:'Left forefoot',flipper1:'Right forefoot',flipper2:'Left hindfoot',flipper3:'Right hindfoot',
    tail:'Pointed tail',head:'Striped neck and eyes',shell:'Olive carapace and marginal scutes'},
  layers:{flipper0:b=>paddle(b,0),flipper1:b=>paddle(b,1),flipper2:b=>paddle(b,2),flipper3:b=>paddle(b,3),tail,head,shell}
});
