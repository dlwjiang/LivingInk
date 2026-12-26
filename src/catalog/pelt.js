import { flow } from './watercolor.js';

// Keep the pupil dark under both palettes. The iris and reflections share
// the lid's local plane, so a blink closes all of them together.
export function gaze(b,x,y,r,angle=0,iris='bark',h=.82,slit=false){
  const black=b.opts.dark?'paper':'ink',white=b.opts.dark?'ink':'snow';
  const c=Math.cos(angle),s=Math.sin(angle);
  const pt=(u,v)=>[x+r*(u*c-v*s*h),y+r*(v*c*h+u*s)];
  b.group('Lay in the iris beneath the upper lid',.24,()=>{
    b.dot(x,y,r*1.1,r*h,black,1,angle);
    b.dot(...pt(0,.07),r*.95,r*h*.89,flow(...pt(0,-.9),...pt(0,1),black,iris,slit?'buff':'stone'),1,angle);
    for(let i=0;i<10;i++){
      const a=i*.28+.26;
      b.stroke([.44,.54,.73,.87].flatMap(d=>pt(d*Math.cos(a),d*Math.sin(a))),.077*r,'gold',.54);
    }
    b.dot(...pt(.09,-.06),r*(slit?.29:.71),r*h*.84,black);
    b.stroke([...pt(-1.55,-.18),...pt(-.5,-1.53),...pt(.68,-1.4),...pt(1.35,.46)],r*.28,black,.98);
    b.stroke([...pt(-1.24,-.21),...pt(-.7,1.32),...pt(.84,1.3),...pt(1.4,.3)],r*.12,black,.85);
  });
  b.group('Catch light',.13,()=>{
    b.dot(...pt(-.28,-.43),r*.24,r*.16,white,.95,angle-.41);
    b.dot(...pt(.36,-.26),r*.085,r*.085,white,.76);
  });
}

export function whiskers(b,x,y,dir,length,n){
  b.group('Whiskers',.28,()=>{
    for(let i=0;i<n;i++){
      const t=i/(n-1),h=t*length*.55,u=x+dir*b.r()*11,v=y+t*9,k=dir*length;
      b.dot(u,v,.92,.76,'warm',.76);
      b.stroke([u,v,u+k*.41,v-7+12*t,u+k*.73,v-12+h*.45,u+k*(.73+.34*b.r()),v-9+h],
        .46+b.r()*.43,i%3?'warm':'snow',.72,.15);
    }
  });
}
// A foreshortened paw. The two short ink cuts stop well before the wrist.
export function paw(b,x,y,w,h,dark=false){
  const toe=dark?'coal':'rice',shadow=dark?'ink':'warm';
  const pt=(u,v)=>[x+w*u,y+h*v];
  b.group('Separate the toes',.23,()=>{
    b.wash('M'+pt(.13,-.08)+' Q'+[...pt(-.01,-.26),...pt(.07,-.55)]+' Q'+
      [...pt(.23,-1.24),...pt(.64,-.98)]+' Q'+[...pt(1.08,-.92),...pt(1,-.36)]+
      ' Q'+[...pt(.96,.17),...pt(.13,-.08)]+'Z',
      flow(...pt(.39,-1),...pt(.18,0),dark?'warm':'mist',toe,dark?'coal':'flax'),.97);
    for(let i=0;i<8;i++){
      const u=.41+.47*b.r(),v=-.79-.42*b.r();
      b.stroke([...pt(u,v),...pt(u-.07,v+.19),...pt(u-.26,v+.31),...pt(u-.23,v+.49)],
        w*(.05+.12*b.r()),dark?i%2?'warm':'coal':i%2?'pearl':'rice',.83);
    }
    for(const u of [.04,.28,.56]){
      const yoff=-.045-.41*(.54-u)**2,root=u+.12+.1*b.r();
      b.stroke([...pt(root,-.51-.27*b.r()),...pt(u+.01,-.66),...pt(u-.06,yoff),...pt(u+.09,yoff)],
        w*.047,shadow,.78);
      b.stroke([...pt(u+.08,-.49),...pt(u+.07,-.31),...pt(u+.14,-.13),...pt(u+.21,-.09)],
        w*.076,dark?'stone':'snow',.86);
    }
    b.stroke([...pt(.29,-.11),...pt(.55,.05),...pt(.97,.14),...pt(1,-.52)],w*.049,shadow,.74);
  });
}
