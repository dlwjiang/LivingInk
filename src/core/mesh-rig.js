import { Paper } from './paper-brush.js';
import { LivingInk } from './registry.js';
import { clamp, smooth } from './math.js';

const MeshRig=(()=>{
  // Unmatte the scanned cotton using a border sample. Keep colour information
  // in low-density washes; suppress only the noise floor of the bare sheet.
  function pigment(image,dark=false){
    const c=Paper.canvas(506),ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(image,0,0);
    const im=ctx.getImageData(0,0,506,506),d=im.data,m=[0,0,0];
    for(let i=0;i<506*12;i++)for(let j=0;j<3;j++)m[j]+=d[i*4+j]/(506*12);
    for(let i=0;i<d.length;i+=4){
      const diff=Math.max(m[0]-d[i],m[1]-d[i+1],m[2]-d[i+2]);
      const a=clamp(diff/218)*smooth(4,13,diff);
      if(a<.002){d[i+3]=0;continue}
      if(dark){
        const warm=clamp((d[i]-d[i+2])/65),k=clamp(diff/205);
        d[i]=135+99*k+warm*56;d[i+1]=166+75*k-warm*38;d[i+2]=194+56*k-warm*76;
      }else{
        for(let j=0;j<3;j++)d[i+j]=m[j]-(m[j]-d[i+j])/a;
      }
      d[i+3]=Math.round(a*255);
    }
    ctx.putImageData(im,0,0);return c;
  }
  // Decode a compact base64 occupancy bitset produced by offline baking.
  function decodeBits(b64,len){
    const bin=atob(b64),out=new Uint8Array(len);
    for(let i=0;i<len;i++)out[i]=(bin.charCodeAt(i>>3)>>(i&7))&1;
    return out;
  }
  // Extract tight non-transparent pixel crop from an uncropped canvas (e.g. scans).
  function cropFromCanvas(source,gutter=8){
    const w=source.width,h=source.height||w;
    const ctx=source.getContext('2d',{willReadFrequently:true});
    if(!ctx)throw Error('Canvas2D context unavailable');
    const raw=ctx.getImageData(0,0,w,h).data;
    const u32=new Uint32Array(raw.buffer,raw.byteOffset,w*h);
    let minX=w,minY=h,maxX=-1,maxY=-1;
    for(let y=0;y<h;y++){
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
    if(maxX<minX)return {x:0,y:0,w:2,h:2,fullW:w,pixels:new Uint8ClampedArray(16)};
    const x0=Math.max(0,minX-gutter),y0=Math.max(0,minY-gutter);
    const x1=Math.min(w,maxX+1+gutter),y1=Math.min(h,maxY+1+gutter);
    const cw=x1-x0,ch=y1-y0,pixels=new Uint8ClampedArray(cw*ch*4);
    for(let y=0;y<ch;y++){
      const srcOff=((y0+y)*w+x0)*4;
      pixels.set(raw.subarray(srcOff,srcOff+cw*4),y*cw*4);
    }
    return {x:x0,y:y0,w:cw,h:ch,fullW:w,pixels};
  }
  // Remap full-canvas UVs [0..1] into a target sub-rect inside (texW, texH).
  function remapUVs(uv,fullW,cropX,cropY,dstX,dstY,texW,texH){
    const invW=1/texW,invH=1/texH;
    for(let i=0;i<uv.length;i+=2){
      const px=uv[i]*fullW,py=uv[i+1]*fullW;
      uv[i]=(dstX+px-cropX)*invW;
      uv[i+1]=(dstY+py-cropY)*invH;
    }
  }
  // Resolve subtle per-layer atmospheric depth & distal brush metadata once at prep time.
  function layerMaterialMeta(part){
    switch(part){
      case 'wing0': return {depthGain:0.88,bankSign:-1.0,extremity:0.88};
      case 'wing1': return {depthGain:1.00,bankSign:1.0,extremity:0.88};
      case 'leg0':  return {depthGain:0.82,bankSign:-0.5,extremity:0.32};
      case 'leg1':  return {depthGain:0.96,bankSign:0.5,extremity:0.32};
      case 'fin0':
      case 'fin2':
      case 'fin3':  return {depthGain:0.87,bankSign:-0.7,extremity:0.65};
      case 'fin1':
      case 'fin4':  return {depthGain:0.97,bankSign:0.7,extremity:0.55};
      case 'tail':  return {depthGain:0.95,bankSign:0.0,extremity:0.95};
      default:      return {depthGain:1.00,bankSign:0.0,extremity:0.0};
    }
  }
  function resolveLayerGain(meta,depthStrength,bank){
    if(!meta||depthStrength<=0.001)return 1;
    const base=1+(meta.depthGain-1)*depthStrength;
    const shift=meta.bankSign*clamp(bank,-1,1)*0.04*depthStrength;
    return clamp(base*(1+shift),0.74,1.03);
  }
  // Cull transparent quads, leaving guard pixels for linear filtering.
  // For flattened scans, also prune tiny disconnected paper-dust islands (<20 quads).
  function prepare(id,{part,source,crop=source._crop||cropFromCanvas(source,8)}){
    const fullW=crop.fullW||source.width,s=fullW/506;
    const {x:cx,y:cy,w:cw,h:ch,pixels:pix}=crop;
    const step=LivingInk.getSubject(id).spec.meshStep??8;
    const nx=Math.ceil(506/step),ny=Math.ceil(506/step);
    const hasInk=(x,y,dx,dy)=>{
      const l=Math.max(cx,Math.floor(x*s)-2),t=Math.max(cy,Math.floor(y*s)-2);
      const r=Math.min(cx+cw,Math.ceil((x+dx)*s)+2),b=Math.min(cy+ch,Math.ceil((y+dy)*s)+2);
      if(l>=r||t>=b)return false;
      for(let j=t;j<b;j++){
        const row=(j-cy)*cw;
        for(let i=l;i<r;i++)if(pix[(row+(i-cx))*4+3]>1)return true;
      }
      return false;
    };
    let visible=hasInk;
    if(part==='scan'){
      const grid=new Uint8Array(nx*ny),keep=new Uint8Array(nx*ny),seen=new Uint8Array(nx*ny);
      const dx=506/nx,dy=506/ny;
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(hasInk(i*dx,j*dy,dx,dy))grid[j*nx+i]=1;
      for(let idx=0;idx<nx*ny;idx++){
        if(!grid[idx]||seen[idx])continue;
        const comp=[idx];seen[idx]=1;
        for(let h=0;h<comp.length;h++){
          const u=comp[h],ci=u%nx,cj=(u/nx)|0;
          for(let oj=-1;oj<=1;oj++)for(let oi=-1;oi<=1;oi++){
            const ni=ci+oi,nj=cj+oj;
            if(ni>=0&&ni<nx&&nj>=0&&nj<ny){
              const nu=nj*nx+ni;
              if(grid[nu]&&!seen[nu]){seen[nu]=1;comp.push(nu)}
            }
          }
        }
        if(comp.length>=20)for(const u of comp)keep[u]=1;
      }
      visible=(x,y)=>{
        const ci=Math.min(nx-1,Math.max(0,Math.round(x/dx)));
        const cj=Math.min(ny-1,Math.max(0,Math.round(y/dy)));
        return keep[cj*nx+ci]===1;
      };
    }
    const mesh=LivingInk.mesh(id,part,undefined,step,visible);
    remapUVs(mesh.uv,fullW,cx,cy,0,0,cw,ch);
    const vramBytes=Math.round(cw*ch*4*1.34);
    const mat=layerMaterialMeta(part);
    const spec=LivingInk.getSubject(id).spec;
    const twoSided=Boolean((spec.twoSidedWings||spec.aero?.twoSidedWings)&&(part==='wing0'||part==='wing1'));
    return {source,mesh,mat,twoSided,neutral:crop.neutral,crop:{x:cx,y:cy,w:cw,h:ch,fullW},texPixels:pix,texW:cw,texH:ch,fullW,vramBytes};
  }
  // Fast-path: build all layers of a species from a single pre-baked WebP atlas
  // + occupancy bitsets with zero runtime painting or pixel readbacks.
  function prepareFromBaked(id,manifest,atlasSource){
    const {atlasW,atlasH,fullW,step,layers:defs}=manifest;
    const nx=Math.ceil(506/step),ny=Math.ceil(506/step);
    const dx=506/nx,dy=506/ny;
    const shared={source:atlasSource,w:atlasW,h:atlasH,texture:null,pixels:null,refs:0};
    const atlasBytes=Math.round(atlasW*atlasH*4*1.34);
    const spec=LivingInk.getSubject(id).spec;
    const hasTwoSidedWings=Boolean(spec.twoSidedWings||spec.aero?.twoSidedWings);
    return defs.map((def,idx)=>{
      const bits=decodeBits(def.occ,nx*ny);
      const visible=(x,y)=>{
        const ci=Math.min(nx-1,Math.max(0,Math.floor((x+0.001)/dx)));
        const cj=Math.min(ny-1,Math.max(0,Math.floor((y+0.001)/dy)));
        return bits[cj*nx+ci]===1;
      };
      const mesh=LivingInk.mesh(id,def.part,undefined,step,visible);
      remapUVs(mesh.uv,fullW,def.cropX,def.cropY,def.ax,def.ay,atlasW,atlasH);
      return {
        source:null,
        mesh,
        mat:layerMaterialMeta(def.part),
        twoSided:hasTwoSidedWings&&(def.part==='wing0'||def.part==='wing1'),
        crop:{x:def.cropX,y:def.cropY,w:def.w,h:def.h,fullW},
        sharedAtlas:shared,
        texPixels:null,
        texW:atlasW,
        texH:atlasH,
        fullW,
        vramBytes:idx===0?atlasBytes:0,
      };
    });
  }
  // The drawings live in 506 units. Leave 28 extra units around each
  // edge of a moving portrait for a fin, tail or bending twig at full reach.
  const margin=28,span=506+margin*2;
  function portraitView(w,h=w,dpr=1){
    return {center:[253,253],x:w/2,y:h/2,c:Math.min(w,h)/span,s:0,dpr};
  }
  function project(view,x,y){
    const fx=view.flip?-1:1;
    const a=(x-view.center[0])*fx,b=y-view.center[1];
    return [view.x+view.c*a-view.s*b,view.y+view.s*a+view.c*b];
  }
  function move(layer,p,view){
    const {xy}=layer.mesh,fx=view.flip?-1:1;
    LivingInk.update(layer.mesh,p);
    for(let i=0;i<xy.length;i+=2){
      const x=(xy[i]-view.center[0])*fx,y=xy[i+1]-view.center[1];
      xy[i]=view.x+view.c*x-view.s*y;xy[i+1]=view.y+view.s*x+view.c*y;
    }
  }
  // Some subjects paint directly along moving bones. Give each such actor
  // one reusable sheet in painter's order. Both backends still apply the
  // scene's projection, ink controls, blend and depth in the usual pass.
  function frameLayer(subject,brush){
    return {renderFrame:subject.renderFrame,brush,
      mesh:{part:'body',xy:new Float32Array(8),uv:new Float32Array([0,0,1,0,0,1,1,1]),
        indices:new Uint16Array([0,1,2,2,1,3])}};
  }
  function place(driver,layer,p,view,style){
    if(!layer.renderFrame)return move(layer,p,view);
    const b=p.frameBounds;
    const left=b?b.left:-margin,top=b?b.top:-margin;
    const bw=b?b.width:span,bh=b?b.height:span;
    const pxScale=Math.hypot(view.c,view.s);
    let tw,th;
    if(b){
      const maxDim=Math.max(bw,bh)*pxScale;
      const cap=driver instanceof Software?768:1408;
      const target=Math.min(cap,Math.max(384,Math.ceil(maxDim/64)*64));
      const scale=target/Math.max(bw,bh);
      tw=Math.max(64,Math.round(bw*scale));
      th=Math.max(64,Math.round(bh*scale));
    }else{
      const side=pxScale*span;
      tw=th=side>768?1024:side>384?768:512;
    }
    const sheet=layer.source??=Paper.canvas(tw,th);
    if(sheet.width!==tw||sheet.height!==th){sheet.width=tw;sheet.height=th;}
    const c=sheet.getContext('2d',{willReadFrequently:driver instanceof Software});
    const sx=tw/bw,sy=th/bh;
    c.setTransform(sx,0,0,sy,-left*sx,-top*sy);
    c.clearRect(left,top,bw,bh);
    layer.renderFrame(c,p,{monochrome:style?.monochrome,...layer.brush});
    layer.fullW=506*Math.min(sx,sy);
    layer.texW=tw;layer.texH=th;
    driver.updateTexture(layer,sheet);
    const {xy,uv}=layer.mesh;
    for(let i=0;i<8;i+=2){
      const [x,y]=project(view,left+bw*uv[i],top+bh*uv[i+1]);
      xy[i]=x;xy[i+1]=y;
    }
  }
  class GPU{
    constructor(gl){
      this.gl=gl;
      const program=gl.createProgram();
      if(!program)throw Error('WebGL program allocation failed');
      const compiled=[];
      try{
        for(const [type,src] of [
          [gl.VERTEX_SHADER,`#version 300 es
            layout(location=0) in vec2 point;
            layout(location=1) in vec2 uv;
            uniform vec2 viewport;
            out vec2 coord;
            void main(){coord=uv;gl_Position=vec4((point/viewport*2.-1.)*vec2(1.,-1.),0.,1.);}`],
          [gl.FRAGMENT_SHADER,`#version 300 es
            precision highp float;
            in vec2 coord;
            uniform sampler2D ink;
            uniform sampler2D uPaper;
            uniform vec2 viewport;
            uniform vec2 uTexel;
            uniform vec2 uOriginCss;
            uniform float uInvRenderDpr;
            uniform float uInvPaperPeriod;
            uniform float uPaperAmt;
            uniform float uWetEdge;
            uniform float uLayerGain;
            uniform float uDry;
            uniform float uLifecycle;
            uniform float uOpacity;
            uniform float uMono;
            uniform vec3 uTint;
            uniform float uTintAmt;
            uniform float uDensity;
            uniform float uSoft;
            uniform float uVeil;
            uniform float uDark;
            out vec4 pixel;
            void main(){
              vec4 p=texture(ink,coord);
              float rawA=p.a;
              float rim=0.0;
              if(uSoft>0.001){
                vec2 r=uTexel*(uSoft*4.5);
                float bias=uSoft*1.8;
                vec4 b=(
                  texture(ink,coord+vec2(r.x,0.),bias)+
                  texture(ink,coord+vec2(-r.x,0.),bias)+
                  texture(ink,coord+vec2(0.,r.y),bias)+
                  texture(ink,coord+vec2(0.,-r.y),bias)+
                  texture(ink,coord+vec2(r.x*.7,r.y*.7),bias)+
                  texture(ink,coord+vec2(-r.x*.7,r.y*.7),bias)+
                  texture(ink,coord+vec2(r.x*.7,-r.y*.7),bias)+
                  texture(ink,coord+vec2(-r.x*.7,-r.y*.7),bias)
                )*0.125;
                rim=max(0.0,rawA-b.a);
                p=mix(p,max(p*0.62+b*0.48,b),uSoft*0.75);
              }
              float a=p.a;
              if(a<0.0005)discard;
              vec3 col=p.rgb/a;
              float luma=dot(col,vec3(0.299,0.587,0.114));
              if(uMono>0.001)col=mix(col,vec3(luma),uMono);
              if(uTintAmt>0.001){
                vec3 hi=mix(uTint,vec3(0.97),uDark>0.5?0.52:0.68);
                vec3 lo=uTint*(uDark>0.5?0.42:0.22);
                col=mix(col,mix(lo,hi,clamp(luma,0.,1.)),uTintAmt);
              }
              if(abs(uDensity-1.0)>0.001){
                col=uDark>0.5
                  ?clamp(col*(0.72+0.28*uDensity),0.,1.)
                  :clamp(1.0-(1.0-col)*(0.65+0.35*uDensity),0.,1.);
                a=clamp(pow(a,1.0/max(0.25,uDensity)),0.,1.);
              }
              if(uVeil>0.001){
                a*=mix(1.0,smoothstep(0.02,0.85,a),uVeil*0.85);
              }
              if(uWetEdge>0.001 && rim>0.001){
                float pool=uWetEdge*rim*0.16;
                if(uDark>0.5){
                  col=clamp(col+(vec3(1.0)-col)*(pool*0.42),0.,1.);
                  a=clamp(a+pool*0.28*(1.0-a),0.,1.);
                }else{
                  col=clamp(col*(1.0-pool*0.62),0.,1.);
                  a=clamp(a+pool*0.32*(1.0-a),0.,1.);
                }
              }
              float tooth=0.0;
              if(uPaperAmt>0.001 || uDry>0.001 || uLifecycle<0.999){
                vec2 localPx=vec2(gl_FragCoord.x,viewport.y-gl_FragCoord.y);
                vec2 paperPx=uOriginCss+localPx*uInvRenderDpr;
                tooth=texture(uPaper,paperPx*uInvPaperPeriod).r*2.0-1.0;
              }
              if(uPaperAmt>0.001){
                float wash=4.0*a*(1.0-a);
                float toothGain=(0.025+0.105*wash)*uPaperAmt;
                a=clamp(a*(1.0+toothGain*tooth),0.,1.);
              }
              if(uDry>0.001){
                float ridge=smoothstep(0.18,0.72,tooth);
                float edgeMask=1.0-smoothstep(0.65,0.96,rawA);
                a*=clamp(1.0-uDry*ridge*(0.04+0.09*edgeMask),0.,1.);
              }
              if(uLifecycle<0.999){
                float f=clamp(uLifecycle,0.,1.);
                float bias=0.50*tooth+0.35*(rawA-0.5);
                float localFade=clamp(f+1.45*f*(1.0-f)*bias,0.,1.);
                float wisp=smoothstep(0.0,0.32,f+0.22*tooth+0.14*(rawA-0.5));
                float dissolve=mix(localFade*wisp,localFade,smoothstep(0.15,0.45,f));
                a*=dissolve;
              }
              a=clamp(a*uOpacity*uLayerGain,0.,1.);
              if(a<0.0005)discard;
              pixel=vec4(col*a,a);
              gl_FragDepth=1.0-a;
            }`]
        ]){
          const shader=gl.createShader(type);
          if(!shader)throw Error('WebGL shader allocation failed');
          compiled.push(shader);
          gl.shaderSource(shader,src);gl.compileShader(shader);
          if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader)||'Shader compile failed');
          gl.attachShader(program,shader);
        }
        gl.linkProgram(program);
        if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'Program link failed');
        for(const s of compiled)gl.deleteShader(s);
      }catch(err){
        for(const s of compiled)gl.deleteShader(s);
        gl.deleteProgram(program);
        throw err;
      }
      this.program=program;
      gl.useProgram(program);
      this.viewport=gl.getUniformLocation(program,'viewport');
      this.uInk=gl.getUniformLocation(program,'ink');
      this.uPaper=gl.getUniformLocation(program,'uPaper');
      this.uTexel=gl.getUniformLocation(program,'uTexel');
      this.uOriginCss=gl.getUniformLocation(program,'uOriginCss');
      this.uInvRenderDpr=gl.getUniformLocation(program,'uInvRenderDpr');
      this.uInvPaperPeriod=gl.getUniformLocation(program,'uInvPaperPeriod');
      this.uPaperAmt=gl.getUniformLocation(program,'uPaperAmt');
      this.uWetEdge=gl.getUniformLocation(program,'uWetEdge');
      this.uLayerGain=gl.getUniformLocation(program,'uLayerGain');
      this.uDry=gl.getUniformLocation(program,'uDry');
      this.uLifecycle=gl.getUniformLocation(program,'uLifecycle');
      this.uOpacity=gl.getUniformLocation(program,'uOpacity');
      this.uMono=gl.getUniformLocation(program,'uMono');
      this.uTint=gl.getUniformLocation(program,'uTint');
      this.uTintAmt=gl.getUniformLocation(program,'uTintAmt');
      this.uDensity=gl.getUniformLocation(program,'uDensity');
      this.uSoft=gl.getUniformLocation(program,'uSoft');
      this.uVeil=gl.getUniformLocation(program,'uVeil');
      this.uDark=gl.getUniformLocation(program,'uDark');
      gl.uniform1i(this.uInk,0);
      gl.uniform1i(this.uPaper,1);
      this.paperTex=null;
      this.wingFbo=null;
      this.wingTex=null;
      this.wingDepth=null;
      this.wingW=0;
      this.wingH=0;
      this.blitProgram=null;
      this.blitVao=null;
      this.uBlitTex=null;
      this.wingFboFailed=false;
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    }
    ensureWingFbo(w,h){
      if(this.wingFboFailed)return false;
      const g=this.gl;
      if(!this.blitProgram){
        const bp=g.createProgram();
        const compiled=[];
        try{
          if(!bp)throw Error('Blit program allocation failed');
          for(const [type,code] of [
            [g.VERTEX_SHADER,`#version 300 es
              out vec2 uv;
              void main(){
                vec2 p=vec2((gl_VertexID==1)?3.:-1.,(gl_VertexID==2)?3.:-1.);
                uv=p*0.5+0.5;
                gl_Position=vec4(p,0.,1.);
              }`],
            [g.FRAGMENT_SHADER,`#version 300 es
              precision highp float;
              in vec2 uv;
              uniform sampler2D tex;
              out vec4 pixel;
              void main(){
                vec4 c=texture(tex,uv);
                if(c.a<0.0005)discard;
                pixel=c;
              }`]
          ]){
            const sh=g.createShader(type);
            if(!sh)throw Error('Blit shader allocation failed');
            compiled.push(sh);
            g.shaderSource(sh,code);g.compileShader(sh);
            if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh)||'Blit compile failed');
            g.attachShader(bp,sh);
          }
          g.linkProgram(bp);
          if(!g.getProgramParameter(bp,g.LINK_STATUS))throw Error(g.getProgramInfoLog(bp)||'Blit link failed');
          for(const sh of compiled)g.deleteShader(sh);
          this.blitProgram=bp;
          this.uBlitTex=g.getUniformLocation(bp,'tex');
          this.blitVao=g.createVertexArray();
          g.useProgram(bp);
          g.uniform1i(this.uBlitTex,0);
          g.useProgram(this.program);
        }catch{
          for(const sh of compiled)g.deleteShader(sh);
          if(bp)g.deleteProgram(bp);
          this.wingFboFailed=true;
          return false;
        }
      }
      if(this.wingFbo&&this.wingW===w&&this.wingH===h)return true;
      if(!this.wingFbo)this.wingFbo=g.createFramebuffer();
      if(!this.wingTex)this.wingTex=g.createTexture();
      if(!this.wingDepth)this.wingDepth=g.createRenderbuffer();
      if(!this.wingFbo||!this.wingTex||!this.wingDepth){this.wingFboFailed=true;return false;}
      g.activeTexture(g.TEXTURE0);
      g.bindTexture(g.TEXTURE_2D,this.wingTex);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);
      g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);
      g.bindRenderbuffer(g.RENDERBUFFER,this.wingDepth);
      g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT16,w,h);
      g.bindFramebuffer(g.FRAMEBUFFER,this.wingFbo);
      g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.wingTex,0);
      g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,this.wingDepth);
      const ok=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;
      g.bindFramebuffer(g.FRAMEBUFFER,null);
      if(!ok){this.wingFboFailed=true;return false;}
      this.wingW=w;this.wingH=h;
      return true;
    }
    ensurePaperTex(){
      if(this.paperTex)return this.paperTex;
      this.setPaperTooth(Paper.toothBytes(256),256);
      return this.paperTex;
    }
    setPaperTooth(bytes,size){
      const g=this.gl;
      if(!this.program||!bytes||!size)return;
      if(!this.paperTex){
        const tex=g.createTexture();
        if(!tex)return;
        this.paperTex=tex;
      }
      g.activeTexture(g.TEXTURE1);
      g.bindTexture(g.TEXTURE_2D,this.paperTex);
      g.pixelStorei(g.UNPACK_ALIGNMENT,1);
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.REPEAT);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
      g.texImage2D(g.TEXTURE_2D,0,g.R8,size,size,0,g.RED,g.UNSIGNED_BYTE,bytes);
      g.generateMipmap(g.TEXTURE_2D);
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
      g.pixelStorei(g.UNPACK_ALIGNMENT,4);
      g.activeTexture(g.TEXTURE0);
    }
    upload(layer){
      const g=this.gl,m=layer.mesh;
      // Clear any pre-existing error flag before transactional allocation
      for(let i=0;i<16 && g.getError()!==g.NO_ERROR;i++){}
      const vao=g.createVertexArray();
      const buffers=[];
      let texture=null;
      let createdShared=false;
      try{
        if(!vao)throw Error('VAO allocation failed');
        g.bindVertexArray(vao);
        const bufs=[m.xy,m.uv,m.indices];
        for(let i=0;i<3;i++){
          const b=g.createBuffer();
          if(!b)throw Error('Buffer allocation failed');
          buffers.push(b);
          const target=i===2?g.ELEMENT_ARRAY_BUFFER:g.ARRAY_BUFFER;
          g.bindBuffer(target,b);g.bufferData(target,bufs[i],i?g.STATIC_DRAW:g.DYNAMIC_DRAW);
          if(i<2){g.vertexAttribPointer(i,2,g.FLOAT,false,0,0);g.enableVertexAttribArray(i)}
        }
        const shared=layer.sharedAtlas;
        if(shared&&shared.texture){
          texture=shared.texture;
          shared.refs++;
        }else{
          texture=g.createTexture();
          if(!texture)throw Error('Texture allocation failed');
          g.bindTexture(g.TEXTURE_2D,texture);
          for(const param of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,param,g.CLAMP_TO_EDGE);
          g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
          g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
          if(shared){
            g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,shared.source);
            g.generateMipmap(g.TEXTURE_2D);
            shared.texture=texture;shared.refs=1;createdShared=true;
          }else if(layer.texPixels&&layer.texW>0&&layer.texH>0){
            g.texImage2D(g.TEXTURE_2D,0,g.RGBA,layer.texW,layer.texH,0,g.RGBA,g.UNSIGNED_BYTE,layer.texPixels);
            g.generateMipmap(g.TEXTURE_2D);
          }else if(layer.source){
            g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,layer.source);
            g.generateMipmap(g.TEXTURE_2D);
          }else{
            throw Error('Layer texture source missing');
          }
        }
        const err=g.getError();
        if(err!==g.NO_ERROR)throw Error('WebGL upload error '+err);
        layer.gpu={vao,buffers,texture,sharedAtlas:shared||null};
      }catch(e){
        if(texture&&layer.sharedAtlas&&!createdShared)layer.sharedAtlas.refs--;
        if(createdShared&&layer.sharedAtlas){layer.sharedAtlas.texture=null;layer.sharedAtlas.refs=0;}
        if(texture&&(!layer.sharedAtlas||createdShared))g.deleteTexture(texture);
        if(vao)g.deleteVertexArray(vao);
        for(const b of buffers)g.deleteBuffer(b);
        throw e;
      }
    }
    release(layer){
      const gpu=layer?.gpu;
      if(!gpu)return;
      const g=this.gl;
      if(gpu.sharedAtlas){
        gpu.sharedAtlas.refs=Math.max(0,gpu.sharedAtlas.refs-1);
        if(gpu.sharedAtlas.refs===0&&gpu.sharedAtlas.texture){
          g.deleteTexture(gpu.sharedAtlas.texture);
          gpu.sharedAtlas.texture=null;
        }
      }else if(gpu.texture){
        g.deleteTexture(gpu.texture);
      }
      if(gpu.vao)g.deleteVertexArray(gpu.vao);
      for(const b of gpu.buffers)if(b)g.deleteBuffer(b);
      layer.gpu=null;
    }
    updateTexture(layer,source){
      layer.source=source;
      const g=this.gl;
      if(layer.gpu){g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,layer.gpu.texture);}
      if(layer.crop&&source.getContext){
        const c=layer.crop,ctx=source.getContext('2d',{willReadFrequently:true});
        if(ctx){
          const sub=ctx.getImageData(c.x,c.y,c.w,c.h).data;
          layer.texPixels=sub;
          if(!layer.gpu)return;
          g.texImage2D(g.TEXTURE_2D,0,g.RGBA,c.w,c.h,0,g.RGBA,g.UNSIGNED_BYTE,sub);
          g.generateMipmap(g.TEXTURE_2D);
          return;
        }
      }
      if(!layer.gpu)return;
      g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,source);
      g.generateMipmap(g.TEXTURE_2D);
    }
    dispose(){
      const g=this.gl;
      if(this.wingFbo){g.deleteFramebuffer(this.wingFbo);this.wingFbo=null;}
      if(this.wingTex){g.deleteTexture(this.wingTex);this.wingTex=null;}
      if(this.wingDepth){g.deleteRenderbuffer(this.wingDepth);this.wingDepth=null;}
      if(this.blitVao){g.deleteVertexArray(this.blitVao);this.blitVao=null;}
      if(this.blitProgram){g.deleteProgram(this.blitProgram);this.blitProgram=null;}
      if(this.paperTex){g.deleteTexture(this.paperTex);this.paperTex=null;}
      if(this.program){g.deleteProgram(this.program);this.program=null;}
    }
    render(layers,w,h,style,clearRect){
      const g=this.gl;
      if(!this.program)return;
      g.disable(g.CULL_FACE);
      const op=style?.opacity??1,mono=style?.monochrome??0,tAmt=style?.tintStrength??0;
      const tint=style?.tintRgb||[0.12,0.13,0.14],dens=style?.density??1;
      const soft=style?.washSoftness??0,veil=style?.edgeFade??0,dark=style?.dark?1:0;
      const paperAmt=style?.paperStrength??0,wetEdge=style?.wetEdge??0;
      const depthStrength=style?.depthStrength??0,bank=style?.bank??0;
      const dryBrush=style?.dryBrush??0,lifecycle=style?.lifecycle??1;
      const originX=style?.originCssX??0,originY=style?.originCssY??0;
      const invDpr=style?.invRenderDpr??1,paperPeriod=style?.paperPeriodCss||264;
      if(paperAmt>0.001||dryBrush>0.001||lifecycle<0.999){
        const pt=this.ensurePaperTex();
        if(pt){g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,pt);}
      }
      g.activeTexture(g.TEXTURE0);
      g.viewport(0,0,w,h);g.uniform2f(this.viewport,w,h);
      g.uniform2f(this.uOriginCss,originX,originY);
      g.uniform1f(this.uInvRenderDpr,invDpr);
      g.uniform1f(this.uInvPaperPeriod,1/paperPeriod);
      g.uniform1f(this.uPaperAmt,paperAmt);
      g.uniform1f(this.uWetEdge,wetEdge);
      g.uniform1f(this.uLifecycle,lifecycle);
      g.uniform1f(this.uOpacity,op);g.uniform1f(this.uMono,mono);
      g.uniform3f(this.uTint,tint[0],tint[1],tint[2]);g.uniform1f(this.uTintAmt,tAmt);
      g.uniform1f(this.uDensity,dens);g.uniform1f(this.uSoft,soft);
      g.uniform1f(this.uVeil,veil);g.uniform1f(this.uDark,dark);
      if(clearRect){
        // Scissor-clear only the active actor rectangle (top-left origin -> GL bottom-left)
        const cw=Math.min(w,Math.max(1,clearRect.w|0)),ch=Math.min(h,Math.max(1,clearRect.h|0));
        g.enable(g.SCISSOR_TEST);
        g.scissor(0,Math.max(0,h-ch),cw,ch);
        g.clear(g.COLOR_BUFFER_BIT);
      }else{
        g.disable(g.SCISSOR_TEST);
        g.clear(g.COLOR_BUFFER_BIT);
      }
      let lastTex=null;
      for(const l of layers){
        if(l.hidden)continue;
        if(!l.gpu)this.upload(l);
        const {vao,buffers,texture}=l.gpu;
        const tw=l.texW||1012,th=l.texH||1012,sc=(l.fullW||1012)/1012;
        const mat=l.mat||layerMaterialMeta(l.mesh?.part);
        g.uniform2f(this.uTexel,sc/tw,sc/th);
        g.uniform1f(this.uLayerGain,resolveLayerGain(mat,depthStrength,bank));
        g.uniform1f(this.uDry,dryBrush*mat.extremity);
        const singleCover=Boolean(l.twoSided||l.mesh?.reversible)&&this.ensureWingFbo(w,h);
        g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,buffers[0]);g.bufferSubData(g.ARRAY_BUFFER,0,l.mesh.xy);
        if(singleCover){
          g.bindFramebuffer(g.FRAMEBUFFER,this.wingFbo);
          g.depthMask(true);
          g.clearColor(0,0,0,0);
          g.clearDepth(1);
          g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
          g.disable(g.BLEND);
          g.enable(g.DEPTH_TEST);
          g.depthFunc(g.LESS);
          g.activeTexture(g.TEXTURE0);
          g.bindTexture(g.TEXTURE_2D,texture);
          g.drawElements(g.TRIANGLES,l.mesh.indices.length,g.UNSIGNED_SHORT,0);
          g.bindFramebuffer(g.FRAMEBUFFER,null);
          g.disable(g.DEPTH_TEST);
          g.depthMask(false);
          g.enable(g.BLEND);
          g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
          g.useProgram(this.blitProgram);
          g.bindVertexArray(this.blitVao);
          g.bindTexture(g.TEXTURE_2D,this.wingTex);
          g.drawArrays(g.TRIANGLES,0,3);
          g.bindTexture(g.TEXTURE_2D,null);
          g.useProgram(this.program);
          lastTex=null;
        }else{
          if(texture!==lastTex){g.bindTexture(g.TEXTURE_2D,texture);lastTex=texture;}
          g.drawElements(g.TRIANGLES,l.mesh.indices.length,g.UNSIGNED_SHORT,0);
        }
      }
      if(clearRect)g.disable(g.SCISSOR_TEST);
    }
  }
  // Canvas2D fallback. A pixel-centre, half-open edge rule avoids clip-antialias
  // seams. Grade per layer before premultiplied source-over compositing so layer
  // overlap density matches WebGL2, then unpremultiply at presentation.
  class Software{
    constructor(ctx){
      this.ctx=ctx;this.frame=null;this.acc=null;this.cov=null;
      this.paperBytes=null;this.paperSize=0;this.alphaLut=new Float32Array(256);
    }
    setPaperTooth(bytes,size){
      if(!bytes||!size)return;
      this.paperBytes=bytes;this.paperSize=size;
    }
    ensurePaper(){
      if(!this.paperBytes){this.paperBytes=Paper.toothBytes(256);this.paperSize=256;}
      return this.paperBytes;
    }
    release(l){
      if(l?.sharedAtlas){l.sharedAtlas.pixels=null;l.sharedAtlas.pixelsSoft=null;}
      if(l){l.pixels=null;l.pixelsSoft=null;}
    }
    dispose(){this.frame=null;this.acc=null;this.cov=null;this.paperBytes=null;}
    softenSource(src,tw,th){
      const dst=new Uint8ClampedArray(src.length);
      const row=tw*4;
      for(let y=0;y<th;y++){
        const yU=y>0?y-1:0,yD=y<th-1?y+1:th-1;
        for(let x=0;x<tw;x++){
          const xL=x>0?x-1:0,xR=x<tw-1?x+1:tw-1;
          const c=(y*tw+x)*4;
          const l=(y*tw+xL)*4,r=(y*tw+xR)*4,u=(yU*tw+x)*4,d=(yD*tw+x)*4;
          if(!src[c+3]&&!src[l+3]&&!src[r+3]&&!src[u+3]&&!src[d+3])continue;
          for(let ch=0;ch<4;ch++){
            const b=(src[l+ch]+src[r+ch]+src[u+ch]+src[d+ch])*0.25;
            const mixB=Math.max(src[c+ch]*0.62+b*0.48,b);
            dst[c+ch]=src[c+ch]+(mixB-src[c+ch])*0.075;
          }
        }
      }
      return dst;
    }
    upload(l){
      if(l.sharedAtlas){
        if(!l.sharedAtlas.pixels){
          const sw=l.sharedAtlas.w,sh=l.sharedAtlas.h;
          const tmp=Paper.canvas(sw,sh),tctx=tmp.getContext('2d',{willReadFrequently:true});
          if(!tctx)throw Error('Canvas2D context unavailable');
          tctx.drawImage(l.sharedAtlas.source,0,0,sw,sh);
          const d=tctx.getImageData(0,0,sw,sh).data;
          tmp.width=0;tmp.height=0;
          for(let i=0;i<d.length;i+=4){const a=d[i+3]/255;for(let j=0;j<3;j++)d[i+j]*=a;}
          l.sharedAtlas.pixels=d;
        }
        l.pixels=l.sharedAtlas.pixels;
        l.texW=l.sharedAtlas.w;l.texH=l.sharedAtlas.h;
        return;
      }
      let raw;
      if(l.texPixels&&l.texW>0&&l.texH>0){
        raw=new Uint8ClampedArray(l.texPixels);
      }else if(l.source){
        const w=l.source.width,h=l.source.height||w;
        const sctx=l.source.getContext('2d',{willReadFrequently:true});
        if(!sctx)throw Error('Canvas2D context unavailable');
        raw=sctx.getImageData(0,0,w,h).data;
        l.texW=w;l.texH=h;
      }else{
        throw Error('Software layer source missing');
      }
      for(let i=0;i<raw.length;i+=4){
        const a=raw[i+3]/255;for(let j=0;j<3;j++)raw[i+j]*=a;
      }
      l.pixels=raw;
      l.texPixels=null;
    }
    updateTexture(layer,source){
      layer.source=source;
      layer.neutral=false;
      layer.pixels=null;
      layer.pixelsSoft=null;
      if(layer.sharedAtlas){
        layer.sharedAtlas.pixels=null;
        layer.sharedAtlas.pixelsSoft=null;
      }
      if(layer.crop&&source.getContext){
        const c=layer.crop,ctx=source.getContext('2d',{willReadFrequently:true});
        if(ctx)layer.texPixels=ctx.getImageData(c.x,c.y,c.w,c.h).data;
      }
    }
    render(layers,w,h,style){
      if(!this.frame||this.frame.width!==w||this.frame.height!==h)this.frame=this.ctx.createImageData(w,h);
      const len=w*h*4;
      if(!this.acc||this.acc.length<len)this.acc=new Float32Array(len);
      const acc=this.acc;
      acc.fill(0,0,len);
      const op=style?.opacity??1,mono=style?.monochrome??0,tAmt=style?.tintStrength??0;
      const tint=style?.tintRgb||[0.12,0.13,0.14],dens=style?.density??1;
      const soft=style?.washSoftness??0,veil=style?.edgeFade??0,dark=!!style?.dark;
      const paperAmt=style?.paperStrength??0,depthStrength=style?.depthStrength??0;
      const bank=style?.bank??0,dryBrush=style?.dryBrush??0,lifecycle=style?.lifecycle??1;
      const originX=style?.originCssX??0,originY=style?.originCssY??0;
      const invDpr=style?.invRenderDpr??1,paperPeriod=style?.paperPeriodCss||264;
      const needPaper=paperAmt>0.001||dryBrush>0.001||lifecycle<0.999;
      const pBytes=needPaper?this.ensurePaper():null;
      const pSize=this.paperSize||256,pMask=(pSize&(pSize-1))===0?pSize-1:-1;
      const pScale=pSize/paperPeriod;
      const hasColorGrade=mono>0.001||tAmt>0.001||Math.abs(dens-1)>0.001;
      const hasAlphaMod=op<0.999||Math.abs(dens-1)>0.001||veil>0.001||depthStrength>0.001||needPaper;
      const hiMix=dark?0.52:0.68,loMul=dark?0.42:0.22;
      const hi0=tint[0]+(0.97-tint[0])*hiMix,hi1=tint[1]+(0.97-tint[1])*hiMix,hi2=tint[2]+(0.97-tint[2])*hiMix;
      const lo0=tint[0]*loMul,lo1=tint[1]*loMul,lo2=tint[2]*loMul;
      const invDens=1/Math.max(0.25,dens);
      const densK=dark?(0.72+0.28*dens):(0.65+0.35*dens);
      const hasDens=Math.abs(dens-1)>0.001;
      const fLife=clamp(lifecycle,0,1);
      const lifeActive=lifecycle<0.999;
      const lifeMix=lifeActive?smooth(0.15,0.45,fLife):1;
      const lut=this.alphaLut;
      if(hasColorGrade||hasAlphaMod){
        for(let ai=0;ai<256;ai++){
          let a=ai/255;
          if(hasDens)a=clamp(Math.pow(a,invDens));
          if(veil>0.001){const sm=smooth(0.02,0.85,a);a*=1+(sm-1)*(veil*0.85);}
          lut[ai]=a;
        }
      }

      // Sumi is neutral before sampling. Keep one pigment channel when
      // every layer is neutral and there is no per-layer grading.
      const neutral=!hasColorGrade&&!hasAlphaMod&&layers.every(l=>l.neutral);
      let minX=w,minY=h,maxX=0,maxY=0;
      for(const l of layers){
        if(l.hidden)continue;
        if(!l.pixels)this.upload(l);
        const {indices,xy,uv}=l.mesh;
        const tw=l.texW||l.source?.width||1012,th=l.texH||l.source?.height||tw;
        let pix=l.pixels;
        if(soft>0.001){
          if(l.sharedAtlas){
            if(!l.sharedAtlas.pixelsSoft)l.sharedAtlas.pixelsSoft=this.softenSource(l.sharedAtlas.pixels,tw,th);
            pix=l.sharedAtlas.pixelsSoft;
          }else{
            if(!l.pixelsSoft)l.pixelsSoft=this.softenSource(l.pixels,tw,th);
            pix=l.pixelsSoft;
          }
        }
        const mat=l.mat||layerMaterialMeta(l.mesh?.part);
        const layerGain=resolveLayerGain(mat,depthStrength,bank);
        const layerDry=dryBrush*mat.extremity;
        const opGain=op*layerGain;
        const usePerLayerGrade=hasColorGrade||hasAlphaMod||layerGain<0.999;
        const maxU=tw-1.001,maxV=th-1.001;
        const singleCover=Boolean(l.twoSided||l.mesh?.reversible);
        let cov=null,bL=0,bT=0,bR=0,bB=0;
        if(singleCover){
          if(!this.cov||this.cov.length<len)this.cov=new Float32Array(len);
          cov=this.cov;
          let minX=w,minY=h,maxX=0,maxY=0;
          for(let vi=0;vi<xy.length;vi+=2){
            const vx=xy[vi],vy=xy[vi+1];
            if(vx<minX)minX=vx;
            if(vx>maxX)maxX=vx;
            if(vy<minY)minY=vy;
            if(vy>maxY)maxY=vy;
          }
          bL=Math.max(0,Math.floor(minX));
          bR=Math.min(w,Math.ceil(maxX));
          bT=Math.max(0,Math.floor(minY));
          bB=Math.min(h,Math.ceil(maxY));
          for(let j=bT;j<bB;j++){
            const rowOff=j*w*4;
            cov.fill(0,rowOff+bL*4,rowOff+bR*4);
          }
        }
        for(let i=0;i<indices.length;i+=3){
          let a=2*indices[i],b=2*indices[i+1],c=2*indices[i+2];
          let x=xy[a],y=xy[a+1],bx=xy[b],by=xy[b+1],cx=xy[c],cy=xy[c+1];
          let ex=bx-x,ey=by-y,fx=cx-x,fy=cy-y,det=ex*fy-ey*fx;
          if(Math.abs(det)<1e-6)continue;
          if(det<0){[b,c]=[c,b];[bx,cx]=[cx,bx];[by,cy]=[cy,by];ex=bx-x;ey=by-y;fx=cx-x;fy=cy-y;det=-det}
          // Only centres inside the triangle's bounds can pass the edge tests.
          const left=Math.max(0,Math.ceil(Math.min(x,bx,cx)-.5)),right=Math.min(w,Math.floor(Math.max(x,bx,cx)+.5));
          const top=Math.max(0,Math.ceil(Math.min(y,by,cy)-.5)),bottom=Math.min(h,Math.floor(Math.max(y,by,cy)+.5));
          if(left>=right||top>=bottom)continue;
          if(left<minX)minX=left;
          if(right>maxX)maxX=right;
          if(top<minY)minY=top;
          if(bottom>maxY)maxY=bottom;
          const ab=ey<0||(ey===0&&ex>0),bc=cy<by||(cy===by&&cx>bx),ca=fy>0||(fy===0&&fx<0);
          const du=(uv[b]-uv[a])*tw,dv=(uv[b+1]-uv[a+1])*th,gu=(uv[c]-uv[a])*tw,gv=(uv[c+1]-uv[a+1])*th;
          for(let j=top;j<bottom;j++){
            const pyPaper=needPaper?(originY+(j+.5)*invDpr)*pScale:0;
            const pyIdx=needPaper?(pMask>=0?(Math.floor(pyPaper)&pMask):((Math.floor(pyPaper)%pSize)+pSize)%pSize)*pSize:0;
            for(let k=left;k<right;k++){
              const dx=k+.5-x,dy=j+.5-y;
              const t=(dx*fy-dy*fx)/det,q=(dy*ex-dx*ey)/det;
              if(t<0||q<0||t+q>1||(!ca&&t===0)||(!ab&&q===0)||(!bc&&t+q===1))continue;
              const u=clamp(uv[a]*tw-.5+t*du+q*gu,0,maxU),v=clamp(uv[a+1]*th-.5+t*dv+q*gv,0,maxV);
              const f=(u|0),g=(v|0),s=u-f,r=v-g,idx=4*(g*tw+f),z=idx+tw*4,o=4*(j*w+k);
              const w00=(1-r)*(1-s),w10=(1-r)*s,w01=r*(1-s),w11=r*s;
              const a255=w00*pix[idx+3]+w10*pix[idx+7]+w01*pix[z+3]+w11*pix[z+7];
              if(a255<0.13)continue;
              const pR=w00*pix[idx]+w10*pix[idx+4]+w01*pix[z]+w11*pix[z+4];
              if(neutral){
                if(singleCover){
                  if(a255>cov[o+3]){cov[o]=pR;cov[o+3]=a255;}
                }else{
                  const remain=1-a255/255;
                  acc[o]=pR+remain*acc[o];
                  acc[o+3]=a255+remain*acc[o+3];
                }
                continue;
              }
              const pG=w00*pix[idx+1]+w10*pix[idx+5]+w01*pix[z+1]+w11*pix[z+5];
              const pB=w00*pix[idx+2]+w10*pix[idx+6]+w01*pix[z+2]+w11*pix[z+6];
              if(!usePerLayerGrade){
                if(singleCover){
                  if(a255>cov[o+3]){cov[o]=pR;cov[o+1]=pG;cov[o+2]=pB;cov[o+3]=a255;}
                }else{
                  const remain=1-a255/255;
                  acc[o]=pR+remain*acc[o];
                  acc[o+1]=pG+remain*acc[o+1];
                  acc[o+2]=pB+remain*acc[o+2];
                  acc[o+3]=a255+remain*acc[o+3];
                }
                continue;
              }
              const invA255=1/a255;
              let cr=pR*invA255,cg=pG*invA255,cb=pB*invA255;
              if(hasColorGrade){
                const luma=0.299*cr+0.587*cg+0.114*cb;
                if(mono>0.001){cr+=(luma-cr)*mono;cg+=(luma-cg)*mono;cb+=(luma-cb)*mono;}
                if(tAmt>0.001){
                  const lc=clamp(luma,0,1);
                  cr+=(lo0+(hi0-lo0)*lc-cr)*tAmt;
                  cg+=(lo1+(hi1-lo1)*lc-cg)*tAmt;
                  cb+=(lo2+(hi2-lo2)*lc-cb)*tAmt;
                }
                if(hasDens){
                  if(dark){cr=clamp(cr*densK);cg=clamp(cg*densK);cb=clamp(cb*densK);}
                  else{cr=clamp(1-(1-cr)*densK);cg=clamp(1-(1-cg)*densK);cb=clamp(1-(1-cb)*densK);}
                }
              }
              const rawA=a255/255;
              let ga=lut[Math.min(255,Math.round(a255))];
              let tooth=0;
              if(needPaper){
                const pxPaper=(originX+(k+.5)*invDpr)*pScale;
                const pxIdx=pMask>=0?(Math.floor(pxPaper)&pMask):((Math.floor(pxPaper)%pSize)+pSize)%pSize;
                tooth=pBytes[pyIdx+pxIdx]*(2/255)-1;
              }
              if(paperAmt>0.001){
                const wash=4*ga*(1-ga);
                ga=clamp(ga*(1+(0.025+0.105*wash)*paperAmt*tooth));
              }
              if(layerDry>0.001){
                const ridge=smooth(0.18,0.72,tooth);
                const edgeMask=1-smooth(0.65,0.96,rawA);
                ga*=clamp(1-layerDry*ridge*(0.04+0.09*edgeMask));
              }
              if(lifeActive){
                const bias=0.50*tooth+0.35*(rawA-0.5);
                const localFade=clamp(fLife+1.45*fLife*(1-fLife)*bias);
                const wisp=smooth(0,0.32,fLife+0.22*tooth+0.14*(rawA-0.5));
                ga*=localFade*(wisp+(1-wisp)*lifeMix);
              }
              ga=clamp(ga*opGain);
              if(ga<0.0005)continue;
              const ga255=ga*255;
              if(singleCover){
                if(ga255>cov[o+3]){cov[o]=cr*ga255;cov[o+1]=cg*ga255;cov[o+2]=cb*ga255;cov[o+3]=ga255;}
              }else{
                const remain=1-ga;
                acc[o]=cr*ga255+remain*acc[o];
                acc[o+1]=cg*ga255+remain*acc[o+1];
                acc[o+2]=cb*ga255+remain*acc[o+2];
                acc[o+3]=ga255+remain*acc[o+3];
              }
            }
          }
        }
        if(singleCover&&bL<bR&&bT<bB){
          for(let j=bT;j<bB;j++){
            let o=(j*w+bL)*4;
            const end=(j*w+bR)*4;
            for(;o<end;o+=4){
              const ca=cov[o+3];
              if(ca<=0.01)continue;
              const remain=1-ca/255;
              acc[o]=cov[o]+remain*acc[o];
              acc[o+1]=cov[o+1]+remain*acc[o+1];
              acc[o+2]=cov[o+2]+remain*acc[o+2];
              acc[o+3]=ca+remain*acc[o+3];
            }
          }
        }
      }
      const out=this.frame.data;
      out.fill(0);
      for(let row=minY;row<maxY;row++){
        const end=(row*w+maxX)*4;
        for(let i=(row*w+minX)*4;i<end;i+=4){
          const a=acc[i+3];
          if(a>0.01){
            const inv=255/a;
            out[i]=acc[i]*inv;
            out[i+1]=neutral?out[i]:acc[i+1]*inv;
            out[i+2]=neutral?out[i]:acc[i+2]*inv;
            out[i+3]=a;
          }
        }
      }
      this.ctx.putImageData(this.frame,0,0);
    }
  }
  // Topology stays fixed as positions move. A pair of Uint16 indices gives
  // an exact key, including at the grid's maximum 65,536 vertices.
  function wireEdges(indices){
    const seen=new Set(),edges=[];
    for(let i=0;i<indices.length;i+=3){
      for(let j=0;j<3;j++){
        const a=indices[i+j],b=indices[i+(j+1)%3];
        const key=Math.min(a,b)*65536+Math.max(a,b);
        if(seen.has(key))continue;
        seen.add(key);
        edges.push(a,b);
      }
    }
    return new Uint16Array(edges);
  }
  class Renderer{
    constructor(canvas,forceCPU=false){
      this.canvas=canvas;this.layers=[];
      const gl=!forceCPU&&canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true});
      if(gl){
        this.driver=new GPU(gl);
        canvas.addEventListener('webglcontextlost',this.onLost=e=>{e.preventDefault();this.lost=true});
        canvas.addEventListener('webglcontextrestored',this.onRestore=()=>{
          this.driver=new GPU(gl);for(const layer of this.layers)layer.gpu=null;
          if(this.live)this.live.gpu=null;
          this.lost=false;canvas.dispatchEvent(new Event('repaint'));
        });
      }else this.driver=new Software(canvas.getContext('2d'));
      this.backend=gl?'WebGL2':'Canvas2D';
    }
    dispose(){
      if(this.onLost){
        this.canvas.removeEventListener('webglcontextlost',this.onLost);
        this.canvas.removeEventListener('webglcontextrestored',this.onRestore);
      }
      for(const l of this.layers)this.driver.release(l);
      if(this.live)this.driver.release(this.live);
      this.live=null;
      this.layers=[];
      this.driver.dispose();
    }
    set(id,layers,brush=layers[0]?.brush){
      for(const l of this.layers)this.driver.release(l);
      if(this.live)this.driver.release(this.live);
      const subject=LivingInk.getSubject(id);
      this.live=subject.renderFrame&&brush ? frameLayer(subject,brush) : null;
      this.layers=layers.map(l=>prepare(id,l));
      // A flattened bird has a smaller stroke than the layered painting.
      // Bind its landmarks once so the overlay follows the same deformation
      // and area limiter as the ink, including the feet and tail.
      this.scanGuides=null;
      if(this.layers[0]?.mesh.isScan && LivingInk.getSubject(id).archetype==='wingedFlier'){
        const rest=LivingInk.pose(id,0,'rest');
        this.scanGuides=rest.lines.map(line=>line.map(pt=>LivingInk.bind(id,...pt,'scan')));
      }
    }
    updateSource(index,source,force=false){
      const l=this.layers[index];
      if(!l)return;
      if(!force&&l.source===source)return;
      this.driver.updateTexture(l,source);
    }
    setHidden(index,hidden){
      const l=this.layers[index];
      if(l)l.hidden=hidden;
    }
    draw(p,view,style){
      if(this.lost)return;
      const layers=this.live&&!p.rest?[this.live]:this.layers;
      for(const l of layers)if(!l.hidden)place(this.driver,l,p,view,style);
      this.driver.render(layers,this.canvas.width,this.canvas.height,style);
    }
    debug(ctx,p,view,dark){
      ctx.save();ctx.strokeStyle=dark?'#a7e2eb':'#325962';ctx.lineWidth=.68*view.dpr;ctx.globalAlpha=.47;
      ctx.beginPath();
      for(const l of this.layers){
        if(l.hidden||l.renderFrame||this.live)continue;
        const {indices,xy}=l.mesh;
        const edges=l.mesh.edges??=wireEdges(indices);
        for(let i=0;i<edges.length;i+=2){
          const a=edges[i]*2,b=edges[i+1]*2;
          ctx.moveTo(xy[a],xy[a+1]);ctx.lineTo(xy[b],xy[b+1]);
          if(i%256===254){ctx.stroke();ctx.beginPath()}
        }
      }
      ctx.stroke();ctx.globalAlpha=1;ctx.lineWidth=1.55*view.dpr;ctx.strokeStyle=dark?'#ff9876':'#bc4226';
      ctx.fillStyle=dark?'#141824':'#f5f1e8';
      const lines=this.scanGuides
        ?this.scanGuides.map(line=>line.map(v=>LivingInk.deformSafe(p,v,p.scanLambda)))
        :p.lines;
      for(const line of lines){
        ctx.beginPath();for(const pt of line)ctx.lineTo(...project(view,...pt));ctx.stroke();
        for(const pt of line){ctx.beginPath();ctx.arc(...project(view,...pt),2.55*view.dpr,0,Math.PI*2);ctx.fill();ctx.stroke()}
      }
      ctx.restore();
    }
  }
  // Every actor owns its dynamic positions, even when actors share a species.
  // Flatten in painter's order for one clear and one presentation on either backend.
  class SceneRenderer extends Renderer{
    constructor(canvas,forceCPU=false){
      super(canvas,forceCPU);
      this.cache=new Map();
      this.retained=new Map();
      // A context restore invalidates textures for cached actors even if
      // only one was bound to the renderer when the context was lost.
      if(this.onLost)this.canvas.addEventListener('repaint',this.onRepaint=()=>{
        for(const cache of [this.cache,this.retained]){
          for(const layers of cache.values())for(const layer of layers)layer.gpu=null;
        }
      });
    }
    layersFor(actor){
      let layers=this.cache.get(actor);
      if(!layers){
        layers=this.retained.get(actor);
        if(layers)this.retained.delete(actor);
        else if(LivingInk.getSubject(actor.id).renderFrame){
          layers=[frameLayer(LivingInk.getSubject(actor.id),actor.brush)];
        }else{
          const art=actor.layers??LivingInk.paint(actor.id,actor.brush);
          layers=art.map(layer=>prepare(actor.id,layer));
        }
        this.cache.set(actor,layers);
      }
      return layers;
    }
    // Present one portrait at a time on a shared canvas. The caller owns
    // visibility and removes the actor when its portrait leaves the window.
    drawOne(actor,style){
      if(this.lost)return;
      this.layers=this.layersFor(actor);
      super.draw(actor.pose,actor.view,style);
    }
    // Opt in to a bounded set of warm bindings for scrolling grids. Scenes
    // that call remove() keep their immediate resource release semantics.
    suspend(actor,limit){
      if(!Number.isSafeInteger(limit)||limit<1)return this.remove(actor);
      const layers=this.cache.get(actor);
      if(!layers)return;
      this.cache.delete(actor);
      if(this.layers===layers)this.layers=[];
      else this.layers=this.layers.filter(l=>!layers.includes(l));
      this.retained.set(actor,layers);
      while(this.retained.size>limit)this.remove(this.retained.keys().next().value);
    }
    remove(actor){
      const layers=this.cache.get(actor)??this.retained.get(actor);
      if(!layers)return;
      for(const l of layers)this.driver.release(l);
      this.cache.delete(actor);
      this.retained.delete(actor);
      this.layers=this.layers.filter(l=>!layers.includes(l));
    }
    clear(){
      for(const cache of [this.cache,this.retained]){
        for(const layers of cache.values())for(const layer of layers)this.driver.release(layer);
        cache.clear();
      }
      this.layers=[];
    }
    draw(actors,style){
      if(this.lost)return;
      const visible=new Set(actors);
      for(const actor of [...this.cache.keys()])if(!visible.has(actor))this.remove(actor);
      this.layers=[];
      for(const actor of [...actors].sort((a,b)=>a.z-b.z)){
        const layers=this.layersFor(actor);
        for(const layer of layers)place(this.driver,layer,actor.pose,actor.view,style);
        this.layers.push(...layers);
      }
      this.driver.render(this.layers,this.canvas.width,this.canvas.height,style);
    }
    debug(ctx,actors,dark){
      const saved=this.layers;
      for(const actor of [...actors].sort((a,b)=>a.z-b.z)){
        const layers=this.cache.get(actor);
        if(!layers||!actor.pose)continue;
        this.layers=layers;
        super.debug(ctx,actor.pose,actor.view,dark);
      }
      this.layers=saved;
    }
    dispose(){
      if(this.onLost)this.canvas.removeEventListener('repaint',this.onRepaint);
      this.clear();
      super.dispose();
    }
  }
  return {Renderer,SceneRenderer,GPU,Software,prepare,prepareFromBaked,move,pigment,project,portraitView};
})();

export { MeshRig };
