// Cache each dried wash in rest space. The grain follows the pigment through a bend.
const Paper = (() => {
  const N=512,{sin,cos,PI,floor}=Math;
  function random(seed){
    let s=seed>>>0;
    const fn=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
    fn.state=()=>s;
    return fn;
  }
  function jitter(x,y,seed){
    let h=Math.imul(x+seed*31,374761393)^Math.imul(y+seed*17,668265263);
    h=Math.imul(h^(h>>>13),1274126177);
    return ((h^(h>>>16))>>>0)/4294967296-.5;
  }
  function clamp01(v){return v<0?0:v>1?1:v}
  function easeOut(t){const u=1-clamp01(t);return 1-u*u*u}
  function smoothstep(t){const u=clamp01(t);return u*u*(3-2*u)}
  function pathBounds(path,pad=16){
    if(typeof path!=='string')return [0,0,506,506];
    const nums=path.match(/-?\d+(?:\.\d+)?/g);
    if(!nums||nums.length<2)return [0,0,506,506];
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for(let i=0;i+1<nums.length;i+=2){
      const x=+nums[i],y=+nums[i+1];
      if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
    }
    return [Math.max(0,x0-pad),Math.max(0,y0-pad),Math.min(506,x1+pad),Math.min(506,y1+pad)];
  }
  function unionBounds(list){
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for(const b of list){
      if(!b)continue;
      if(b[0]<x0)x0=b[0];if(b[1]<y0)y0=b[1];if(b[2]>x1)x1=b[2];if(b[3]>y1)y1=b[3];
    }
    return x0<Infinity?[x0,y0,x1,y1]:[0,0,506,506];
  }
  function boxCenter(b){return [(b[0]+b[2])*.5,(b[1]+b[3])*.5]}
  function wickRect(srcCanvas,dstCanvas,opts,seed,bounds){
    const w=srcCanvas.width,srcCtx=srcCanvas.getContext('2d',{willReadFrequently:true});
    const dstCtx=dstCanvas.getContext('2d',{willReadFrequently:true});
    if(!srcCtx||!dstCtx)throw Error('Canvas2D context unavailable');
    const sc=w/506;
    let x0,y0,x1,y1,raw,rx0,ry0,rw,rh;
    if(bounds){
      x0=Math.max(0,floor(bounds[0]*sc));
      y0=Math.max(0,floor(bounds[1]*sc));
      x1=Math.min(w,Math.ceil(bounds[2]*sc));
      y1=Math.min(w,Math.ceil(bounds[3]*sc));
      if(x1<=x0||y1<=y0)return dstCanvas;
      const pad=8;
      rx0=Math.max(0,x0-pad);ry0=Math.max(0,y0-pad);
      const rx1=Math.min(w,x1+pad),ry1=Math.min(w,y1+pad);
      rw=rx1-rx0;rh=ry1-ry0;
      raw=srcCtx.getImageData(rx0,ry0,rw,rh).data;
    }else{
      // Single readback + fast 32-bit scan to restrict cotton wicking to the tight ink bbox
      raw=srcCtx.getImageData(0,0,w,w).data;
      const u32=new Uint32Array(raw.buffer,raw.byteOffset,w*w);
      let minX=w,minY=w,maxX=-1,maxY=-1;
      for(let y=0;y<w;y++){
        const row=y*w;
        for(let x=0;x<w;x++){
          if(u32[row+x]!==0){
            if(x<minX)minX=x;
            if(x>maxX)maxX=x;
            if(y<minY)minY=y;
            if(y>maxY)maxY=y;
          }
        }
      }
      if(maxX<minX){
        dstCanvas._crop={x:0,y:0,w:2,h:2,fullW:w,pixels:new Uint8ClampedArray(16)};
        return dstCanvas;
      }
      const gutter=8;
      x0=Math.max(0,minX-gutter);
      y0=Math.max(0,minY-gutter);
      x1=Math.min(w,maxX+1+gutter);
      y1=Math.min(w,maxY+1+gutter);
      rx0=0;ry0=0;rw=w;rh=w;
    }
    const bw=x1-x0,bh=y1-y0;
    if(bw<=0||bh<=0)return dstCanvas;
    const outIm=dstCtx.createImageData(bw,bh),out=outIm.data;
    const amount=.52+opts.grain*1.14,wet=opts.wet,a=.29+wet*.27,b=.09*wet,dark=opts.dark;
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const lx=x-rx0,ly=y-ry0,ri=(ly*rw+lx)*4;
      const leftA=lx>0?raw[ri-1]:0,rightA=lx<rw-1?raw[ri+7]:0;
      const upA=ly>0?raw[ri-4*rw+3]:0,downA=ly<rh-1?raw[ri+4*rw+3]:0;
      if(!raw[ri+3]&&!leftA&&!rightA&&!upA&&!downA)continue;
      const tooth=height[(x&511)+(y&511)*N],mottle=height[((x>>2)&511)+((y>>2)&511)*N];
      // Wick pigment along the cotton height field. A coherent displacement
      // breaks smooth edges, while a finer sample gives the tiny dry skips.
      const other=height[((x>>2)&511)+(((y>>2)+83)&511)*N];
      const dx=Math.round((mottle*1.6+tooth*.54)*(.35+wet));
      const dy=Math.round((other*1.6-tooth*.46)*(.35+wet));
      const kx=lx+dx<0?0:lx+dx>=rw?rw-1:lx+dx;
      const ky=ly+dy<0?0:ly+dy>=rh?rh-1:ly+dy;
      const sx=tooth>0?(lx+1<rw?lx+1:rw-1):(lx>0?lx-1:0);
      const sy=other>0?(ly+1<rh?ly+1:rh-1):(ly>0?ly-1:0);
      const k=(ky*rw+kx)*4,l=(ly*rw+sx)*4,m=(sy*rw+lx)*4;
      const A=raw[ri+3]*(1-a-2*b),B=raw[k+3]*a,C=raw[l+3]*b,D=raw[m+3]*b;
      const alpha=A+B+C+D;
      if(alpha<1)continue;
      const oi=((y-y0)*bw+(x-x0))*4;
      const r=(raw[ri]*A+raw[k]*B+raw[l]*C+raw[m]*D)/alpha;
      const g=(raw[ri+1]*A+raw[k+1]*B+raw[l+1]*C+raw[m+1]*D)/alpha;
      const bl=(raw[ri+2]*A+raw[k+2]*B+raw[l+2]*C+raw[m+2]*D)/alpha;
      const grain=(tooth*9+mottle*10+other*4+jitter(x,y,seed)*6)*amount;
      const pool=pools[((floor(x/sc)+seed)&511)+((floor(y/sc)+seed*37)&511)*N]*wet;
      const shade=.14+.86*(dark?r:255-r)/255;
      const tint=grain*shade+pool*(dark?1:-1)*(12+48*shade);
      // Neutralise pigment once, before both the thumbnail and mesh take their pixels.
      // Keep the dry skips and transparent edges identical to the watercolor wash.
      if(opts.ink==='sumi'){
        out[oi]=out[oi+1]=out[oi+2]=.299*r+.587*g+.114*bl+tint;
      }else{
        out[oi]=r+tint;out[oi+1]=g+tint;out[oi+2]=bl+tint;
      }
      out[oi+3]=alpha*(1+(tooth*.056+mottle*.072)*amount+pool*(.54-.31*alpha/255));
    }
    dstCtx.putImageData(outIm,x0,y0);
    if(!bounds){
      dstCanvas._crop={x:x0,y:y0,w:bw,h:bh,fullW:w,pixels:out,neutral:opts.ink==='sumi'};
    }
    return dstCanvas;
  }
  function canvas(w,h=w){
    if(typeof document==='undefined')return new OffscreenCanvas(w,h);
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  const height=new Float32Array(N*N);
  // Coarse pigment pools sampled in painting space. This field stays fixed as
  // a wash is replayed, across thumbnail resolutions and along moving joints.
  const pools=new Float32Array(N*N);
  let ready=false;
  function cotton(){
    if(ready)return;
    ready=true;
    const rng=random(73);
    // The two axes sample the same grid. Compute each index and weight
    // once per octave, keeping the seeded sequence and float writes intact.
    const cell=new Uint16Array(N),next=new Uint16Array(N),f=new Float64Array(N);
    function octave(dst,n,gain,ease){
      const samples=new Float32Array(n*n);
      for(let i=0;i<samples.length;i++)samples[i]=rng()-.5;
      for(let i=0;i<N;i++){
        const pos=i*n/N;
        cell[i]=floor(pos);
        next[i]=(cell[i]+1)%n;
        f[i]=ease?smoothstep(pos-cell[i]):pos-cell[i];
      }
      for(let y=0;y<N;y++){
        const y0=cell[y]*n,y1=next[y]*n,fy=f[y];
        for(let x=0;x<N;x++){
          const x0=cell[x],x1=next[x],fx=f[x];
          dst[y*N+x]+=gain*((1-fy)*((1-fx)*samples[y0+x0]+fx*samples[y0+x1])+
            fy*((1-fx)*samples[y1+x0]+fx*samples[y1+x1]));
        }
      }
    }
    for(const [n,gain] of [[8,.14],[32,.22],[64,.25],[128,.48],[256,.78],[512,1.4]])octave(height,n,gain,false);
    for(const [n,gain] of [[14,.64],[32,.55],[72,.36],[147,.26]])octave(pools,n,gain,true);
    for(let i=0;i<6500;i++){
      let x=rng()*N,y=rng()*N,a=rng()*PI,k=(rng()-.5)*1.4;
      for(let j=0;j<3+rng()*9;j++){
        height[(floor(x)&511)+(floor(y)&511)*N]+=k;
        x+=cos(a);y+=sin(a);a+=(rng()-.5)*.4;
      }
    }
  }
  const palettes=[
    {paper:'#f5f1e8',ink:'#171919',coal:'#383630',warm:'#706858',stone:'#978f7e',mist:'#cec5b4',snow:'#fffef8',blue:'#273e54',slate:'#526f85',ice:'#a0b6bd',buff:'#cCA876',gold:'#b47844',rust:'#964125',red:'#b63419',
      moss:'#697141',jade:'#387465',sage:'#9ba986',blossom:'#ba5365',petal:'#e9b0ac',bark:'#654d40',amber:'#c88a37',teal:'#326572',
      periwinkle:'#889bb4',haze:'#c4cbd7',chalk:'#eeeae7',mauve:'#b1939c',coral:'#d59d8a',
      soot:'#0b0c0c',flint:'#38424e',shale:'#646e75',pewter:'#909598',silver:'#b6bbba',smoke:'#89867f',
      wheat:'#ebd8c1',cinnamon:'#cb9873',umber:'#ad7353',pearl:'#e2dcd5',frost:'#e8e7e4',
      rice:'#fffcf3',flax:'#e0c7ac',clay:'#bf855e',chestnut:'#955837',sepia:'#624335',ash:'#968e82',dove:'#bbb8b3',
      willow:'#beb983',olive:'#767343',cedar:'#464937',lake:'#64969d',cloud:'#cad9dc',indigo:'#405474',iris:'#7875a6',violet:'#4e5083',amethyst:'#685080',orchid:'#9e85b1',wisteria:'#e0d7e7',
      lilac:'#b4a2c8',peach:'#e9b8a7',carmine:'#bc3431',poppy:'#de5840',pollen:'#efb448',
      river:'#39798e',azure:'#66a7be',glacier:'#b7dbe5',apricot:'#e5aa75',sienna:'#b06439',
      celadon:'#bbc5a4',mint:'#d9dfc5',lichen:'#939b72',vellum:'#f3e6c0',wine:'#70464a',straw:'#dfc58f',cream:'#f9e4aa'},
    {paper:'#141824',ink:'#f1f6fb',coal:'#cedfe9',warm:'#b3c9d8',stone:'#8daabe',mist:'#63829e',snow:'#243146',blue:'#d6edff',slate:'#9bbfdd',ice:'#607d9c',buff:'#c4bfa7',gold:'#e8ba85',rust:'#f09e73',red:'#ff7958',
      moss:'#adc074',jade:'#79c9ae',sage:'#b6ceb6',blossom:'#f28eaa',petal:'#ffd3db',bark:'#c5a48e',amber:'#ffd08a',teal:'#80c6ce',
      periwinkle:'#a5c4fc',haze:'#8ba4d2',chalk:'#65678c',mauve:'#cf99c7',coral:'#f0baa5',
      soot:'#fafbff',flint:'#d4e6f7',shale:'#aec6da',pewter:'#8baac4',silver:'#758da8',smoke:'#acc0d1',
      wheat:'#877c76',cinnamon:'#e1ae89',umber:'#ebb387',pearl:'#53667a',frost:'#475975',
      rice:'#354155',flax:'#a39282',clay:'#dcad83',chestnut:'#ebae7d',sepia:'#ebc39b',ash:'#b1b4b7',dove:'#75879b',
      willow:'#bac283',olive:'#afb879',cedar:'#c0cfab',lake:'#7bc5d2',cloud:'#637c93',indigo:'#b6c8ee',iris:'#aaa9ee',violet:'#bcbbfd',amethyst:'#d1b3ed',orchid:'#c29ae5',wisteria:'#8176ad',
      lilac:'#9a8fbe',peach:'#edac95',carmine:'#ff9091',poppy:'#fe856e',pollen:'#ffce6b',
      river:'#85cbe1',azure:'#78bce5',glacier:'#87b8de',apricot:'#e7a765',sienna:'#e99c68',
      celadon:'#88bea6',mint:'#a3cdb4',lichen:'#a7be83',vellum:'#cec4a2',wine:'#e2a4ab',straw:'#d8b97e',cream:'#f6d590'}
  ];
  const toothCache=new Map();
  // Seamless normalized cotton tooth in [0..255] centered at 128 (~[-1, 1] over ±2σ).
  function toothBytes(size=256){
    const sz=Math.max(16,size|0);
    if(toothCache.has(sz))return toothCache.get(sz);
    cotton();
    const raw=new Float32Array(sz*sz);
    const step=N/sz;
    let mean=0,sq=0;
    for(let y=0;y<sz;y++){
      const sy=(y*step)%N,y0=floor(sy),y1=(y0+1)&511,fy=sy-y0;
      for(let x=0;x<sz;x++){
        const sx=(x*step)%N,x0=floor(sx),x1=(x0+1)&511,fx=sx-x0;
        const v=(1-fy)*((1-fx)*height[x0+y0*N]+fx*height[x1+y0*N])+
                fy*((1-fx)*height[x0+y1*N]+fx*height[x1+y1*N]);
        raw[y*sz+x]=v;
        mean+=v;
      }
    }
    mean/=raw.length;
    for(let i=0;i<raw.length;i++){const d=raw[i]-mean;sq+=d*d;}
    const invSpan=1/Math.max(1e-4,Math.sqrt(sq/raw.length)*2.1);
    const out=new Uint8Array(sz*sz);
    for(let i=0;i<raw.length;i++){
      const t=Math.max(-1,Math.min(1,(raw[i]-mean)*invSpan));
      out[i]=Math.round(128+t*127);
    }
    toothCache.set(sz,out);
    return out;
  }
  function substrate(dark){
    const c=canvas(N),ctx=c.getContext('2d');
    if(!ctx)throw Error('Canvas2D context unavailable');
    const im=ctx.createImageData(N,N),rgb=dark?[20,24,36]:[245,241,232];
    for(let i=0;i<height.length;i++){
      const n=height[i]*(dark?6:10);
      for(let j=0;j<3;j++)im.data[i*4+j]=rgb[j]+n;
      im.data[i*4+3]=255;
    }
    ctx.putImageData(im,0,0);return c;
  }
  function curve(pts,t){
    const s=1-t;
    return [0,1].map(i=>s*s*s*pts[i]+3*s*s*t*pts[i+2]+3*s*t*t*pts[i+4]+t*t*t*pts[i+6]);
  }
  // Store colour stops in rest space. Build a fresh gradient for the canvas
  // receiving each mark, including the scratch canvases used during replay.
  function pigment(ctx,palette,paint){
    if(!paint?.stops)return palette[paint]||paint;
    const gradient=paint.axis.length===4
      ?ctx.createLinearGradient(...paint.axis)
      :ctx.createRadialGradient(...paint.axis);
    for(const [at,name,alpha] of paint.stops){
      const rgb=palette[name]||name;
      gradient.addColorStop(at,alpha===1?rgb:rgb+Math.round(clamp01(alpha)*255).toString(16).padStart(2,'0'));
    }
    return gradient;
  }
  class Brush{
    constructor(settings,seed,extra){
      this.opts=settings;this.seed=seed;this.r=random(seed);this.p=palettes[+settings.dark];
      this.scale=settings.scale||2;
      const dim=Math.round(506*this.scale);
      this.canvas=extra?.canvas||canvas(dim);
      this.c=this.canvas.getContext('2d',{willReadFrequently:true});
      if(!this.c)throw Error('Canvas2D context unavailable');
      this.c.setTransform(this.scale,0,0,this.scale,0,0);this.c.lineJoin='round';this.c.lineCap='round';
      this.steps=extra?.record?[]:null;
      this.clips=[];this.capture=null;this._suppress=0;
    }
    _pushOp(op){
      if(!this.steps||this._suppress)return;
      if(this.capture)this.capture.push(op);
      else this.steps.push(op);
    }
    group(label,duration,fn,timing='stagger',tipFn=null,boundsOverride=null){
      if(!this.steps||this._suppress){fn();return}
      const parent=this.capture,ops=[];
      this.capture=ops;
      try{fn()}finally{this.capture=parent}
      if(!ops.length)return;
      const bounds=boundsOverride||unionBounds(ops.map(o=>o.bounds));
      const step={
        label,duration,bounds,
        tip:p=>{
          if(tipFn)return tipFn(clamp01(p));
          const idx=Math.min(ops.length-1,floor(clamp01(p)*ops.length));
          return ops[idx].tip(clamp01(p*ops.length-idx));
        },
        replay:(b,p)=>{
          const pr=clamp01(p);
          if(pr<=0.001)return;
          const m=ops.length;
          for(let i=0;i<m;i++){
            let lp=pr;
            if(pr<1){
              if(timing==='feather'){
                const w=[[0,.56],[.14,.74],[.22,.70],[.40,.60]][i]||[0,1];
                lp=clamp01((pr-w[0])/w[1]);
              }else if(timing==='ray'){
                lp=i<m-1?clamp01(pr/.88):clamp01((pr-.62)/.38);
              }else if(timing==='bloom'){
                if(i===0)lp=clamp01(pr/.64);
                else{
                  const st=.10+((i-1)/Math.max(1,m-2))*.56;
                  lp=clamp01((pr-st)/.34);
                }
              }else if(timing==='stagger'&&m>1){
                const span=Math.max(.26,1/Math.sqrt(m));
                const st=(i/(m-1))*(1-span);
                lp=clamp01((pr-st)/span);
              }
            }
            if(lp<=0.001)continue;
            replayOp(b,ops[i],lp);
          }
        }
      };
      if(parent)parent.push(step);
      else this.steps.push(step);
    }
    // Staggered films, then a narrow tide line accrued inside the wet boundary.
    wash(path,color,opacity=1,pool=.45,progress=1){
      const pObj=typeof path==='string'?new Path2D(path):path;
      if(this.steps&&!this._suppress){
        const seed=this.r.state(),clips=this.clips.slice();
        const bounds=pathBounds(path,20),center=boxCenter(bounds);
        this._pushOp({
          label:'Wash',duration:.18,bounds,seed,clips,
          tip:()=>center,
          draw:(b,pr)=>b.wash(pObj,color,opacity,pool,pr)
        });
      }
      const pr=clamp01(progress);
      if(pr<=0.001)return;
      const c=this.c,w=this.opts.wet;
      const effOpacity=pr>=1?opacity:opacity*smoothstep(pr);
      const effPool=pr>=1?pool:pool*clamp01((pr-.2)/.8);
      c.save();c.fillStyle=c.strokeStyle=pigment(c,this.p,color);
      const strength=effPool*w;
      for(let i=0;i<3;i++){
        const ox=(this.r()-.5)*3.4*strength,oy=(this.r()-.5)*3.4*strength;
        c.save();c.translate(ox,oy);
        c.globalAlpha=effOpacity*(.087+strength*.09);c.fill(pObj);c.restore();
      }
      c.globalAlpha=effOpacity/(1+.22*(1-effOpacity));c.fill(pObj);
      if(strength>.01){
        c.clip(pObj);
        for(const [line,alpha] of [[7,.067],[3.1,.16],[1.35,.38]]){
          c.lineWidth=line;c.globalAlpha=Math.min(.94,alpha*strength*Math.sqrt(effOpacity));c.stroke(pObj);
        }
      }
      c.restore();
    }
    clip(path,fn){
      const p=typeof path==='string'?new Path2D(path):path;
      this.c.save();this.c.clip(p);this.clips.push(p);
      try{fn()}finally{this.clips.pop();this.c.restore()}
    }
    // An irregular scalloped perimeter gives wet-on-wet blooms small branching bays.
    lobe(x,y,rx,ry,angle,color,opacity,rough=.21,progress=1){
      if(this.steps&&!this._suppress){
        const seed=this.r.state(),clips=this.clips.slice();
        const m=Math.max(rx,ry)*(1+rough*2.2)+16;
        const bounds=[Math.max(0,x-m),Math.max(0,y-m),Math.min(506,x+m),Math.min(506,y+m)];
        this._pushOp({
          label:'Wash bloom',duration:.13,bounds,seed,clips,
          tip:()=>[x,y],
          draw:(b,pr)=>b.lobe(x,y,rx,ry,angle,color,opacity,rough,pr)
        });
      }
      const p=new Path2D(),n=22,points=[],a=cos(angle),b=sin(angle);
      for(let i=0;i<n;i++){
        const t=i*2*PI/n,r=1+(this.r()-.5)*rough*2+.066*sin(3*t);
        const u=rx*cos(t)*r,v=ry*sin(t)*r;
        points.push([x+a*u-b*v,y+b*u+a*v]);
      }
      const pr=clamp01(progress);
      if(pr<=0.001)return;
      for(let i=0;i<=n;i++){
        const q=points[i%n],s=points[(i+1)%n],u=(q[0]+s[0])/2,v=(q[1]+s[1])/2;
        if(!i)p.moveTo(u,v);else p.quadraticCurveTo(...q,u,v);
      }
      p.closePath();
      this._suppress++;
      try{
        if(pr>=1){
          this.wash(p,color,opacity,.86,1);
        }else{
          const e=easeOut(pr),sc=.55+.45*e;
          this.c.save();this.c.translate(x,y);this.c.scale(sc,sc);this.c.translate(-x,-y);
          this.wash(p,color,opacity*e,.86*clamp01((pr-.25)/.75),1);
          this.c.restore();
        }
      }finally{this._suppress--}
    }
    dot(x,y,rx,ry,color,opacity=1,a=0,progress=1){
      if(this.steps&&!this._suppress){
        const seed=this.r.state(),clips=this.clips.slice();
        const m=Math.max(rx,ry)+14;
        const bounds=[Math.max(0,x-m),Math.max(0,y-m),Math.min(506,x+m),Math.min(506,y+m)];
        this._pushOp({
          label:'Dot',duration:.11,bounds,seed,clips,
          tip:()=>[x,y],
          draw:(b,pr)=>b.dot(x,y,rx,ry,color,opacity,a,pr)
        });
      }
      const pr=clamp01(progress);
      if(pr<=0.001)return;
      const e=pr>=1?1:easeOut(pr),sc=pr>=1?1:.35+.65*e;
      const p=new Path2D();p.ellipse(x,y,rx*sc,ry*sc,a,0,2*PI);
      this._suppress++;
      try{this.wash(p,color,opacity*e,.08,1)}finally{this._suppress--}
    }
    stroke(pts,width,color,opacity=1,split=.32,progress=1){
      const len=Math.hypot(pts[6]-pts[0],pts[7]-pts[1]);
      if(this.steps&&!this._suppress){
        const seed=this.r.state(),clips=this.clips.slice();
        const pad=Math.max(18,width*3.8+14);
        const xs=[pts[0],pts[2],pts[4],pts[6]],ys=[pts[1],pts[3],pts[5],pts[7]];
        const bounds=[
          Math.max(0,Math.min(...xs)-pad),Math.max(0,Math.min(...ys)-pad),
          Math.min(506,Math.max(...xs)+pad),Math.min(506,Math.max(...ys)+pad)
        ];
        const copy=pts.slice();
        this._pushOp({
          label:'Brush stroke',duration:.085+Math.min(.14,len/1300),bounds,seed,clips,
          tip:p=>curve(copy,clamp01(p)),
          draw:(b,pr)=>b.stroke(copy,width,color,opacity,split,pr)
        });
      }
      const c=this.c,bristles=this.opts.dry*split;
      const n=Math.max(9,Math.ceil(len/4)),l=[],r=[];
      let speed=0;
      for(let i=0;i<=n;i++){
        const t=i/n,[x,y]=curve(pts,t),a=curve(pts,t-.002),b=curve(pts,t+.002);
        const dx=b[0]-a[0],dy=b[1]-a[1],v=Math.hypot(dx,dy)||1;
        speed=Math.max(speed,v);
        const w=width*.51*(.018+Math.pow(sin(PI*Math.pow(t,.78)),.69))*(.93+.14*this.r())*(1-.32*bristles*t);
        l.push([x-dy/v*w,y+dx/v*w]);r.push([x+dy/v*w,y-dx/v*w]);
      }
      const pr=clamp01(progress);
      if(pr<=0.001)return;
      const f=pr*n,last=Math.min(n,floor(f)),frac=f-last;
      c.save();c.fillStyle=c.strokeStyle=pigment(c,this.p,color);
      c.globalAlpha=opacity;c.beginPath();
      if(pr>=1){
        for(const q of l)c.lineTo(...q);
        for(const q of r.slice().reverse())c.lineTo(...q);
      }else{
        for(let i=0;i<=last;i++)c.lineTo(...l[i]);
        if(last<n&&frac>0){
          const lx=l[last][0]+(l[last+1][0]-l[last][0])*frac,ly=l[last][1]+(l[last+1][1]-l[last][1])*frac;
          const rx=r[last][0]+(r[last+1][0]-r[last][0])*frac,ry=r[last][1]+(r[last+1][1]-r[last][1])*frac;
          const [tx,ty]=curve(pts,pr);
          c.lineTo(lx,ly);c.lineTo(tx,ty);c.lineTo(rx,ry);
        }
        for(let i=last;i>=0;i--)c.lineTo(...r[i]);
      }
      c.fill();
      if(bristles>.04 && width>1.05){
        const count=Math.ceil((width*.52+speed*6)*bristles);
        for(let j=0;j<count;j++){
          const offset=(this.r()>.5?1:-1)*(.43+this.r()*.79),k=this.r()*.56;
          const lw=.28+this.r()*.76,ga=opacity*(.22+.53*this.r()),start=floor(k*n);
          const bpts=[];
          for(let i=start;i<=n;i++){
            const t=i/n,f2=offset*(.82+bristles*t*t*3.8);
            bpts.push([
              l[i][0]+(r[i][0]-l[i][0])*(.5+f2)+(this.r()-.5)*.44,
              l[i][1]+(r[i][1]-l[i][1])*(.5+f2)+(this.r()-.5)*.44
            ]);
          }
          if(pr<1&&start>=f)continue;
          c.lineWidth=lw;c.globalAlpha=ga;c.beginPath();
          if(pr>=1){
            for(const q of bpts)c.lineTo(...q);
          }else{
            const endIdx=Math.min(bpts.length-1,last-start);
            for(let i=0;i<=endIdx;i++)c.lineTo(...bpts[i]);
            if(endIdx+1<bpts.length&&frac>0){
              const a=bpts[endIdx],b2=bpts[endIdx+1];
              c.lineTo(a[0]+(b2[0]-a[0])*frac,a[1]+(b2[1]-a[1])*frac);
            }
          }
          c.stroke();
        }
      }
      c.restore();
    }
    feather(x,y,u,v,width,col,alpha,bend=0,tip=col){
      const dx=u-x,dy=v-y,d=Math.hypot(dx,dy),a=-dy/d,b=dx/d;
      const pt=(t,h)=>[x+t*dx+h*a,y+t*dy+h*b];
      const c1=pt(.31,bend-width*.52),c2=pt(.9,bend-width*.64),c3=pt(.9,bend+width*.5),c4=pt(.29,bend+width*.81);
      const p=new Path2D();
      p.moveTo(x,y);p.bezierCurveTo(...c1,...c2,u,v);
      p.bezierCurveTo(...c3,...c4,x,y);
      const pad=Math.max(18,width*.9+14);
      const xs=[x,u,c1[0],c2[0],c3[0],c4[0]],ys=[y,v,c1[1],c2[1],c3[1],c4[1]];
      const fBounds=[Math.max(0,Math.min(...xs)-pad),Math.max(0,Math.min(...ys)-pad),Math.min(506,Math.max(...xs)+pad),Math.min(506,Math.max(...ys)+pad)];
      this.group('Feather',.105,()=>{
        this.wash(p,col,alpha,.85);
        this.stroke([...pt(.15,bend*.34),...pt(.43,bend),...pt(.8,bend*.6),u,v],width*.52,tip,alpha*.53,.74);
        this.stroke([x,y,...pt(.3,bend),...pt(.74,bend),u,v],Math.max(.68,width*.057),'snow',alpha*.56,.12);
        this.stroke([...pt(.51,bend*.64-width*.19),...pt(.67,bend*.75-width*.24),...pt(.94,bend*.3-width*.15),u,v],1.2,tip,alpha*.9,.55);
      },'feather',pr=>pt(pr,bend*sin(PI*pr)),fBounds);
    }
    fin(path,root,tips,col='warm',density=.68){
      this.group('Fin wash',.16,()=>{
        this.wash(path,'mist',.27,1.25);this.wash(path,col,.1,1.1);
      },'parallel');
      this.clip(path,()=>{
        for(const [x,y,bend=0] of tips){
          const [a,b]=root,dx=x-a,dy=y-b,d=Math.hypot(dx,dy);
          const pts=[a,b,a+dx*.44-dy/d*bend,b+dy*.44+dx/d*bend,x-dx*.42-dy/d*bend,y-dy*.42+dx/d*bend,x,y];
          this.group('Fin ray',.085,()=>{
            this.stroke(pts,7+this.r()*6,col,density*.34,.7);
            this.stroke(pts,.8+this.r()*1.55,col,density,.44);
            this.stroke([a,b,pts[2],pts[3],pts[4],pts[5],a+dx*.64,b+dy*.64],4.3,'coal',density*.63,.45);
            this.lobe(x,y,5,2,Math.atan2(dy,dx),col,.13);
          },'ray',pr=>curve(pts,pr));
        }
      });
    }
    // Compose recorded primitives so replay, clipping and partial drying stay in sync.
    leaf(x,y,u,v,width,col='jade',opacity=.8,bend=0){
      const dx=u-x,dy=v-y,len=Math.hypot(dx,dy)||1;
      const mid=h=>[(x+u)/2-dy*h/len,(y+v)/2+dx*h/len];
      const path='M'+x+' '+y+' Q'+mid(bend-width).join(' ')+' '+u+' '+v+
        ' Q'+mid(bend+width).join(' ')+' '+x+' '+y+'Z';
      this.group('Leaf',.16,()=>{
        this.wash(path,col,opacity,.72);
        this.stroke([x,y,...mid(bend*.65),...mid(bend*.65),u,v],width*.085,'sage',opacity*.8);
      });
    }
    petal(x,y,rx,ry,angle=0,col='petal',opacity=.82){
      this.group('Petal',.15,()=>{
        this.lobe(x,y,rx,ry,angle,col,opacity,.09);
        this.lobe(x-rx*.46*cos(angle),y-rx*.46*sin(angle),rx*.4,ry*.6,angle,'blossom',opacity*.42);
      },'bloom');
    }
    stem(pts,width,col='bark',opacity=.85){
      this.group('Stem',.24,()=>{
        this.stroke(pts,width,col,opacity,.46);
        this.stroke(pts,width*.35,'sage',opacity*.37,.74);
      },'parallel',p=>curve(pts,p));
    }
    tendril(pts,width=1.5,col='moss',opacity=.75){
      this.group('Tendril',.18,()=>this.stroke(pts,width,col,opacity,.12));
    }
    finish(){
      return wickRect(this.canvas,this.canvas,this.opts,this.seed,null);
    }
  }
  function replayOp(brush,op,progress=1){
    if(op.replay){op.replay(brush,progress);return}
    brush.c.save();
    if(op.clips)for(const cp of op.clips)brush.c.clip(cp);
    brush.r=random(op.seed);
    op.draw(brush,progress);
    brush.c.restore();
  }
  const Cotton={cotton,substrate,wickRect,toothBytes};
  return {Cotton,Palettes:palettes,Brush,canvas,substrate,cotton,toothBytes,palettes,random,replayOp,wickRect,unionBounds};
})();

export const { Brush, Cotton, Palettes }=Paper;
export { Paper };
