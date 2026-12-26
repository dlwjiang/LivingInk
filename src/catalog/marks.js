import { mix } from '../core/math.js';

function strokes(b,rows){for(const [w,c,a,...pts] of rows)b.stroke(pts,w,c,a,.84)}
function eye(b,x,y,r,angle=0){
  const pupil=b.opts.dark?'paper':'ink',glint=b.opts.dark?'ink':'snow';
  b.group('Eye',.24,()=>{
    b.dot(x,y,1.43*r,1.25*r,'stone',.85,angle);
    b.dot(x,y,1.21*r,1.1*r,'snow',.97,angle);
    b.dot(x,y,1.05*r,.94*r,b.opts.dark?'snow':'coal',1,angle);
    b.dot(x+.05*r,y+.04*r,.79*r,.84*r,pupil,1,angle);
    b.dot(x-r*.28,y-r*.33,r*.22,r*.18,glint);
    b.dot(x+r*.44,y+r*.37,r*.095,r*.085,glint,.84);
  },'stagger',()=>[x,y]);
}
function bloom(b,x,y,w,h,a,col,k){
  b.group('Ink bloom',.22,()=>{
    b.lobe(x,y,w,h,a,col,k*.44,.28);
    for(let j=0;j<16;j++){
      const t=b.r()*6.28,r=Math.sqrt(b.r()),u=w*Math.cos(t)*r,v=h*Math.sin(t)*r;
      b.lobe(x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a),
        w*(.17+.29*b.r()),h*(.25+.45*b.r()),a+b.r()*.61,col,k*(.13+.4*b.r()),.41);
    }
  },'bloom',()=>[x,y]);
}
function fan(b,base,end,tips,col,width,alpha,bend,tip=col){
  tips.forEach(([x,y],j)=>{
    const t=j/Math.max(1,tips.length-1);
    b.feather(mix(base[0],end[0],t),mix(base[1],end[1],t),x,y,width*(.82+.32*b.r()),col,alpha*(.76+b.r()*.24),bend,tip);
  });
}
// A loaded brush leaves a rounded end on a covert. Stagger the tips so
// adjacent rows overlap like plumage without lining up all the quills.
function coverts(b,rows){
  for(const [color,alpha,w,...marks] of rows){
    for(const [x,y,u,v] of marks){
      const dx=u-x,dy=v-y,r=w*(.4+.18*b.r())/Math.hypot(dx,dy);
      const at=(t,h)=>[x+dx*t-dy*r*h,y+dy*t+dx*r*h];
      const path='M'+[x,y]+' C'+[...at(.33,-.64),...at(.86,-1.55),...at(1,-.3)]
        +' C'+[...at(1.08,.82),...at(.76,1.4),x,y]+'Z';
      b.wash(path,color,alpha*(.74+.26*b.r()),.58);
    }
  }
}
export { strokes, eye, bloom, fan, coverts };
