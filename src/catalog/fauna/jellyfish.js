import { LivingInk } from '../../core/registry.js';
import { spline } from '../../core/math.js';
import { flow, pool, lines, stains } from '../watercolor.js';
import { ribbon } from '../ribbons.js';

const paths=[
  [[161,144],[163,184],[148,210],[109,230],[88,249],[75,280]],
  [[193,141],[175,191],[155,222],[138,244],[113,261],[86,297]],
  [[232,144],[216,196],[173,245],[140,260],[101,270],[78,292],[68,335]],
  [[252,149],[229,199],[196,236],[169,298],[159,364],[167,396],[126,467]],
  [[273,157],[260,213],[217,252],[204,272],[162,298],[134,362],[99,390],[84,429]],
  [[294,159],[278,219],[291,276],[272,315],[244,333],[217,388],[207,425],[178,444]],
  [[309,172],[293,213],[265,254],[232,277],[190,296],[157,337],[166,389],[143,438]],
  [[345,183],[327,227],[333,289],[316,324],[268,349],[223,395]],
  [[389,199],[381,229],[343,262],[331,314],[293,339],[235,355],[202,396]]
];
const tentacles=paths.map(line=>spline(line,26));
const rim=tentacles.map(line=>line[0]);

function arm(b,i){
  const axis=tentacles[i],x=axis.at(-1)[0],y=axis.at(-1)[1];
  if(i<3||i>6){
    const cord=ribbon(axis,t=>2.38*(1-.81*t)*(1.08+.2*Math.sin(13*t+i)));
    b.wash(cord.shape(),flow(...axis[0],x,y,'periwinkle','haze',['mauve',.47]),.62,.33);
    b.wash(cord.shape(-.8,-.23),flow(...axis[0],x,y,'slate',['periwinkle',.04]),.4);
    return;
  }
  const lace=ribbon(axis,(t,j,side)=>{
    const w=(i===6?17:22)*(1-t)**.49;
    return w*(.99+.21*Math.cos(j*1.53+i+side)+.11*Math.sin(j*3.51+i));
  });
  const wash=flow(...axis[0],x,y,i===3?'mauve':'periwinkle',i===3?'peach':'haze','pearl',['pearl',.48]);
  b.wash(lace.shape(),wash,.62,.68);
  b.wash(lace.shape((t,j)=>.3*Math.sin(.37*j+i),.89),
    flow(...axis[0],x,y,'haze','paper',['chalk',.5]),.73);
  b.wash(lace.shape(-.98,(t,j)=>.42*Math.cos(j*.5+i)),
    flow(...axis[0],x,y,i===3?'mauve':'slate','periwinkle',['mauve',.17]),i===3?.27:.39);
  for(const d of [-1,1]){
    b.group('Pleats along the free edge',.58,()=>{
      for(let j=1;j<axis.length-1;j++){
        const t=j/(axis.length-1),k=1-t*.9;
        const a=lace.at(j,d*.86),z=lace.at(j+1,d*.91);
        const path='M'+a+' Q'+[...lace.at(j,d*(1.35+b.r()*.64)),...z]+' Q'+
          [...lace.at(j+1,-.24*d),...a]+'Z';
        b.wash(path,d===1?'chalk':i===3?'dove':'haze',.31+.43*b.r(),.61);
        if(b.r()<.47)b.lobe(...a,6*k,9*k,b.r(),d===1?'rice':'periwinkle',.23,.4);
      }
    });
  }
  b.wash(lace.shape(-.11,.01),flow(...axis[0],x,y,'silver','periwinkle','mist'),.57,.29);
}

function rose(b,x,y,angle,scale){
  const c=Math.cos(angle),s=Math.sin(angle);
  const pt=(u,v)=>[x+scale*(u*c-v*s),y+scale*(u*s+v*c)];
  const path='M'+pt(-3,2)+' C'+[...pt(6,-24),...pt(52,-25),...pt(55,-2)]+' C'+
    [...pt(57,28),...pt(18,23),...pt(1,8)]+' Q'+[...pt(23,12),...pt(26,4)]+'Z';
  b.wash(path,'chalk',.61,.3);
  b.wash('M'+pt(5,1)+' C'+[...pt(20,-15),...pt(46,-17),...pt(48,-3)]+' C'+
    [...pt(51,14),...pt(17,17),...pt(5,1)]+'Z',
    flow(...pt(0,0),...pt(48,0),'pearl','peach','mauve'),.57);
  b.lobe(...pt(30,1),13*scale,6*scale,angle,'haze',.53);
  b.stroke([...pt(13,-6),...pt(32,-17),...pt(50,-11),...pt(47,4)],4,'coral',.45);
}

function bell(b){
  const underside='M151 141 Q143 184 188 193 L210 204 Q220 207 228 200 Q264 191 280 177 Q301 235 345 231 Q366 241 404 222 C344 129 205 94 151 141Z';
  b.wash(underside,flow(262,137,236,209,'periwinkle','haze',['haze',.58]),.71,.65);
  b.clip(underside,()=>{
    stains(b,[[200,165,49,23,.11,['periwinkle','haze','lilac'],.51],
      [343,197,49,25,.22,['slate','periwinkle','haze'],.61]]);
    for(const [x,y] of rim){
      b.stroke([x+6,y,x-7,y+8,x-16,y+44,x-8,y+60],9,'periwinkle',.38);
      b.stroke([x+12,y+3,x-3,y+19,x-9,y+37,x-6,y+66],4,'frost',.71);
    }
  });
  const dome='M147 162 C126 115 201 12 309 45 C398 68 466 165 405 225 Q399 212 385 215 Q373 217 366 201 Q351 201 341 188 Q322 185 318 180 Q304 183 294 170 Q275 171 261 159 Q247 161 232 147 Q220 150 210 143 Q190 148 183 143 Q150 137 147 162Z';
  b.wash(dome,pool(260,164,152,'paper','chalk','haze','periwinkle'),.79,.59);
  b.clip(dome,()=>{
    stains(b,[[236,72,56,16,-.35,['silver','periwinkle','haze'],.39,19],
      [365,100,61,26,.71,['haze','periwinkle','silver'],.47,22],
      [408,170,14,49,-.33,['haze','periwinkle','lilac'],.48],
      [220,112,53,29,-.45,['rice','haze','pearl'],.38]]);
    b.wash('M154 166 C171 37 347 12 414 189 Q325 128 154 166Z',
      flow(283,43,263,129,['periwinkle',.14],'haze',['paper',.07]),.53);
    b.group('Lost scallops in the clear rim',.71,()=>{
      for(let j=0;j<19;j++){
        const t=j/18,x=148+258*t,y=145+78*t*t-8*Math.sin(t*3.74);
        const dx=7+16*Math.sin(t*3.14);
        const p='M'+[x,y+1]+' C'+[x-8,y-21,x+dx,y-54,x+dx+12,y-53]+' Q'+[x+14,y-20,x+17,y+8]+'Z';
        b.wash(p,flow(x,y+3,x+14,y-45,j%3?'rice':'haze',['chalk',.03]),.45+.4*b.r(),.25);
        b.stroke([x+2,y,x-8,y-11,x+6,y-28,x+dx,y-50],3.6,j%3?'haze':'rice',.46);
      }
    });
    for(const row of [[298,88,-2.57,.96],[292,95,3.03,1.04],[301,102,1.1,1.03],[307,92,.31,.99]])rose(b,...row);
    b.wash('M161 125 C207 52 324 20 411 138 Q367 75 161 125Z','chalk',.14);
  });
  b.group('Round the lip of the bell',.64,()=>{
    for(let i=0;i<17;i++){
      const t=i/16,x=152+244*t,y=142+68*t*t-6*Math.sin(t*4.62);
      const h=7+5*b.r();
      b.lobe(x,y,h*.83,h,-.78,'haze',.42,.31);
      b.lobe(x-1,y-3,h*.98,h*1.18,.23,'chalk',.69,.13);
    }
  });
  lines(b,[[2.6,'periwinkle',.63,147,160,129,101,215,13,309,45],
    [2.5,'periwinkle',.61,299,43,395,57,463,170,405,225],
    [2.4,'haze',.39,146,165,162,91,338,186,397,220]]);
}

const names=['Left silk thread','Left fringe','Far thread','Rose veil','Trailing arm',
  'Right oral arm','Near oral arm','Right silk thread','Outer thread'];
const labels={bell:'Moon bell and four rose horseshoes'},layers={};
for(const i of [0,8,1,7,2,3,5,4,6]){
  labels['tentacle'+i]=names[i];
  layers['tentacle'+i]=b=>arm(b,i);
}
layers.bell=bell;

LivingInk.registerSubject({
  id:'jellyfish',name:'Moon Jellyfish',kind:'fauna',archetype:'radialPulse',group:'Drifters',
  summary:'Glass bell with rose horseshoes, pleated oral arms and fine drifting threads',
  spec:{center:[262,181],rim,tentacles,rate:2.28},labels,layers
});
