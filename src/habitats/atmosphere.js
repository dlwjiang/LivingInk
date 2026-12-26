import { Paper } from '../core/paper-brush.js';

function ellipse(ctx,x,y,rx,ry,angle,color,alpha){
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,angle,0,2*Math.PI);
  ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.fill();
}

// Fixed washes for basalt, sandstone and a low river slab. Cache in
// paper space so the moss and dry seams never shimmer during playback.
const rockCache=new Map();
function stone(index,dark){
  const key=index+3*Number(dark);
  if(rockCache.has(key))return rockCache.get(key);
  Paper.cotton();
  const b=new Paper.Brush({dark,wet:.77,dry:.78,grain:.8,scale:.72},501+index);
  const contour=[
    'M43 306 Q53 227 128 211 L172 191 290 190 Q354 183 404 233 L439 244 465 303 Q372 346 211 325 L126 333Z',
    'M37 307 L78 243 162 228 198 206 Q241 189 321 195 L367 223 413 231 Q459 254 472 296 L409 311 274 324 129 318Z',
    'M35 294 L63 253 Q101 233 183 225 L280 206 366 216 392 236 Q451 245 467 285 Q391 310 300 316 L150 310Z'
  ][index];
  b.stroke([10,329,123,316,397,337,492,303],21,'warm',.28,.93);
  b.wash(contour,'stone',.78,.9);
  b.clip(contour,()=>{
    b.wash('M31 213 L411 161 478 225 362 218 248 240 197 224 79 272Z','mist',.93);
    b.wash('M97 322 L191 222 257 248 361 215 296 301 483 235 476 364Z','slate',.43);
    b.wash('M388 211 L300 289 194 296 150 330 427 356 485 299Z','coal',.42);
    for(let i=0;i<39;i++){
      const x=b.r()*432+36,y=203+b.r()*114;
      b.lobe(x,y,8+47*b.r(),4+12*b.r(),-.41,i%3?'warm':'slate',b.r()*.37);
      b.stroke([x,y,x-7,y+15,x-22,y+19,x-50,y+36],1+9*b.r(),i%3?'coal':'mist',.41,.97);
    }
    for(const c of [[246,239,303,239,335,211,400,223],[192,230,185,265,132,277,114,310],
      [248,296,293,281,331,250,367,247],[390,267,373,318,281,306,218,335]]){
      b.stroke(c,5,'ink',.52,.95);
    }
  });
  for(let j=0;j<4;j++){
    const x=93+85*j,y=[242,214,212,222][j];
    for(let k=0;k<15;k++){
      const u=x+b.r()*50-25,v=y+b.r()*24-7;
      b.lobe(u,v,1+b.r()*10,2+5*b.r(),-.4,k%3?'moss':'jade',.32+.63*b.r());
    }
  }
  const canvas=b.finish();
  rockCache.set(key,canvas);
  return canvas;
}
function stones(ctx,rocks,palette){
  ctx.save();
  rocks.forEach(([x,y,r],i)=>{
    ctx.drawImage(stone(i%3,palette===Paper.palettes[1]),x-1.25*r,y-1.25*r,2.5*r,2.5*r);
  });
  ctx.restore();
}

function ripples(ctx,field,palette){
  ctx.save();
  for(const r of field.ripples){
    const radius=field.radius(r);
    if(radius<=0)continue;
    ctx.strokeStyle=palette.teal;
    ctx.globalAlpha=Math.min(.68,Math.abs(r.strength)*.48)*(1-radius/r.maxRadius);
    for(const k of [1,.84]){
      ctx.lineWidth=k===1?1.4:.55;
      ctx.beginPath();ctx.arc(r.x,r.y,radius*k,.13,6.12);ctx.stroke();
    }
  }
  ctx.restore();
}

function mist(ctx,w,h,t,palette){
  ctx.save();
  for(let i=0;i<3;i++){
    const x=w*(.2+i*.32+.15*Math.sin(t*.18+i)),y=h*(.3+.18*i),r=w*.46;
    ctx.save();
    ctx.translate(x,y);ctx.rotate(-.08);ctx.scale(r,h*.33);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,palette.mist);g.addColorStop(1,palette.mist+'00');
    ellipse(ctx,0,0,1,1,0,g,.2);
    ctx.restore();
  }
  ctx.restore();
}

function drift(ctx,w,h,field,palette,dark,count,fallen=[]){
  ctx.save();
  const t=field.time;
  for(let i=0;i<count;i++){
    const x=(w*(.317*i%1)+t*(7+i%4))%w,y=(h*(.731*i%1)+t*(4+i%7))%h;
    const [u,v]=field.wind(x,y);
    const a=x+u*17,b=y+v*22+6*Math.sin(i+t);
    if(dark){
      const pulse=.6+.37*Math.cos(i*7+t*2);
      ellipse(ctx,a,b,5,5,0,palette.amber,pulse*.16);
      ellipse(ctx,a,b,1.6,1.6,0,palette.amber,pulse);
    }else ellipse(ctx,a,b,4,1.9,t+i,palette.blossom,.52);
  }
  for(const {x,y,age} of fallen) ellipse(ctx,x,y,4,2,age*3,palette.petal,.82*(1-age/5));
  ctx.restore();
}

export const Atmosphere={stones,ripples,mist,drift,palette:dark=>Paper.palettes[+dark]};
