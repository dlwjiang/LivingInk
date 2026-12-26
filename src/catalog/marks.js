export function eye(b,x,y,r,angle=0){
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
