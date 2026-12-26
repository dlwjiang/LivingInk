// Each lock travels in the direction of the underlying muscle. Scatter roots
// across the normal and vary the rake and length of each dry filament.
export function locks(b,label,rows){
  b.group(label,.42,()=>{
    for(const [x,y,u,v,spread,bow,color,n=10,width=3,alpha=.74] of rows){
      const dx=u-x,dy=v-y,len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;
      for(let i=0;i<n;i++){
        const h=((i+b.r())/n-.5)*spread,start=b.r()*.28,end=.76+b.r()*.46;
        const point=(t,r)=>[x+t*dx+r*nx,y+t*dy+r*ny];
        const curl=bow+(b.r()-.5)*len*.16;
        b.stroke([...point(start,h),...point(.38,h+curl),...point(.67,h*.84+curl),
          ...point(end,h*.68)],width*(.35+b.r()),color,alpha*(.52+.48*b.r()),.94);
      }
    }
  });
}

// The upper lid masks the iris. Keep a dark pupil even under the silver palette.
export function gaze(b,x,y,r,angle=0,slit=false){
  const black=b.opts.dark?'paper':'ink',white=b.opts.dark?'ink':'snow';
  const pt=(u,v)=>[x+r*(u*Math.cos(angle)-v*Math.sin(angle)),y+r*(v*Math.cos(angle)+u*Math.sin(angle))];
  b.group('Lid, iris and reflected sky',.36,()=>{
    const h=slit?.78:1;
    b.dot(x,y,r*1.13,r*h,black,1,angle);
    b.dot(...pt(0,.04),r*.92,r*h*.85,slit?'amber':'bark',1,angle);
    for(let i=0;i<13;i++){
      const a=i*.22+.1;
      b.stroke([.45,.56,.79,.87].flatMap(d=>pt(d*Math.cos(a),d*h*Math.sin(a))),
        .085*r,i%3?'buff':'gold',.75);
    }
    b.dot(...pt(-.09,-.04),r*(slit?.235:.7),r*h*.78,black);
    b.stroke([...pt(-1.5,.15),...pt(-.68,-h*1.64),...pt(.69,-h*1.34),...pt(1.38,-.05)],r*.31,black,1);
    b.dot(...pt(-.32,-.34),r*.23,r*.145,white,.97,angle-.3);
    b.dot(...pt(.41,.28),r*.078,r*.071,white,.88);
  });
}

export function whiskers(b,x,y,dir,length,n){
  b.group('Whiskers',.24,()=>{
    for(let i=0;i<n;i++){
      const t=i/(n-1),h=t*length*.59,u=x+dir*b.r()*11,v=y+t*16,k=dir*length;
      b.dot(u,v,1.5,1,'warm',.86);
      b.stroke([u,v,u+k*.41,v-12,u+k*.8,v-24+h*.56,u+k*(.8+.22*b.r()),v-15+h],
        1.3,i%3?'coal':'mist',.85,.22);
    }
  });
}
