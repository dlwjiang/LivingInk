import { drawEncounter as draw } from "./finish.js";

// The player has no planner dependency. Several translucent layers turn
// over a warm core, with a small reflection that stays above the surface.
export function stone(c,x,y,r,t,night) {
  if (r<=0) return;
  c.save();
  c.translate(x,y);
  c.scale(r,r);
  const bead=(u,v,r,fill)=>{
    c.beginPath();
    c.arc(u,v,r,0,2*Math.PI);
    c.fillStyle=fill;
    c.fill();
  };
  const shell=c.createRadialGradient(-.29,-.44,.01,0,0,1);
  for (const [u,color] of [[0,"#fffdf1"],[.32,"#f4d7c7"],[.57,"#e69c82"],[.78,"#963723"],
    [.95,night?"#ffc993":"#ffa873"],[1,"#ac5b43"]]) shell.addColorStop(u,color);
  bead(0,0,1,shell);
  const angle=.8*t+.6, dx=.17*Math.cos(angle),dy=.09*Math.sin(angle);
  const heart=c.createRadialGradient(dx,dy,.03,dx,dy,.69);
  heart.addColorStop(0,"#ffd068f5");
  heart.addColorStop(.57,"#b4361acc");
  heart.addColorStop(1,"#df502600");
  bead(dx,dy,.7,heart);
  c.rotate(-.62);
  c.beginPath();
  c.ellipse(-.04,-.62,.39,.17,0,0,2*Math.PI);
  c.fillStyle="#fffdf4df";
  c.fill();
  bead(-.57,-.41,.074,"#fffbdded");
  c.beginPath();
  c.arc(0,0,.77,.86,2.04);
  c.lineWidth=.058;
  c.strokeStyle="#ffefdcb8";
  c.stroke();
  c.restore();
}

export function drawEncounter(c,visit,t,paint,gold,trail=false,intake=null) {
  draw(c,visit,t,paint,gold,stone,trail,intake);
}
