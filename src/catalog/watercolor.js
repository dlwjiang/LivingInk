// A stop can be a pigment, [pigment, strength] or [pigment, strength, position].
// Endpoints control the direction in which a brush runs out of colour.
function mix(axis,colors){
  return {axis,stops:colors.map((entry,i)=>{
    const [name,alpha=1,at=i/(colors.length-1)]=Array.isArray(entry)?entry:[entry];
    return [at,name,alpha];
  })};
}
export const flow=(x,y,u,v,...colors)=>mix([x,y,u,v],colors);
export const pool=(x,y,r,...colors)=>mix([x,y,0,x,y,r],colors);

// A few broad facets, then smaller tide marks, on top of a transparent ground.
// All the irregular marks use the layer seed and are recorded as one wet pass.
export function stain(b,x,y,w,h,angle,color,strength,count=11){
  const c=Math.cos(angle),s=Math.sin(angle);
  const pigment=Array.isArray(color)?color:[color];
  b.group('Pool pigment in the damp wash',.22,()=>{
    b.lobe(x,y,w,h,angle,pigment[0],strength*.31,.3);
    for(let i=0;i<count;i++){
      const a=b.r()*6.283,d=Math.sqrt(b.r()),u=w*d*Math.cos(a),v=h*d*Math.sin(a);
      const k=.19+.39*b.r(),t=angle+(b.r()-.5)*1.14;
      const col=pigment[Math.floor(b.r()*pigment.length)];
      b.lobe(x+c*u-s*v,y+s*u+c*v,w*k,h*k*(.55+.75*b.r()),t,col,strength*(.11+.48*b.r()),.22+.32*b.r());
    }
  },'bloom',()=>[x,y]);
}
export function stains(b,rows){for(const args of rows)stain(b,...args)}

// A ragged row of strokes, following a patch of down, scales or short fur.
// Both ends of the row may fan out or converge independently.
export function tufts(b,label,rows){
  for(const [x,y,u,v,dx,dy,width,colors,count,strength=1,curve=0] of rows){
    const cols=Array.isArray(colors)?colors:[colors];
    b.group(label,.24,()=>{
      for(let i=0;i<count;i++){
        const t=(i+b.r())/count,d=.38+b.r()*.98;
        const ax=x+(u-x)*t+(b.r()-.5)*width,ay=y+(v-y)*t+(b.r()-.5)*width;
        const slant=.4*(b.r()-.5),bend=curve+.14*(b.r()-.5);
        const ex=dx*d-slant*dy,ey=dy*d+slant*dx;
        const size=width*(.28+.97*b.r()),ink=cols[Math.floor(b.r()*cols.length)];
        const opacity=(.28+.62*b.r())*strength;
        // A loaded root, a lifted tip and sometimes a separated filament.
        const path=[ax,ay,ax+ex*.21-bend*dy,ay+ey*.21+bend*dx,
          ax+ex*.68-bend*dy,ay+ey*.68+bend*dx,ax+ex,ay+ey];
        if(size>3.1&&b.r()<.63){
          b.lobe(ax+ex*.24,ay+ey*.24,Math.hypot(ex,ey)*.33,size*.53,Math.atan2(ey,ex),ink,opacity*.53,.4);
        }
        b.stroke(path,size,ink,opacity,.52);
        if(width>2&&b.r()<.47){
          const h=(b.r()-.5)*size/Math.hypot(dx,dy);
          b.stroke([ax-dy*h,ay+dx*h,path[2]-dy*h,path[3]+dx*h,
            path[4]-dy*h,path[5]+dx*h,ax+1.25*ex,ay+1.25*ey],.73,ink,opacity,.18);
        }
      }
    });
  }
}
export function lines(b,rows){
  for(const [w,color,strength,...path] of rows)b.stroke(path,w,color,strength,.29);
}
