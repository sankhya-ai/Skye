/* Pip: Skye's little cloud. Drawn in code. Squash & stretch, blinks, expressions. */
const Pip=(()=>{
  const INK='#17181b', BODY='#e9f4ff', SHADE='#bcd9f7', ACC='#2f9dff';
  function cloudPath(c,w,h){
    c.beginPath();
    const r=Math.min(w,h);
    c.moveTo(-w*.42,h*.18);
    c.bezierCurveTo(-w*.62,h*.16,-w*.64,-h*.12,-w*.44,-h*.2);
    c.bezierCurveTo(-w*.46,-h*.52,-w*.12,-h*.6,0,-h*.44);
    c.bezierCurveTo(w*.16,-h*.64,w*.5,-h*.44,w*.44,-h*.16);
    c.bezierCurveTo(w*.66,-h*.08,w*.6,h*.2,w*.4,h*.2);
    c.bezierCurveTo(w*.3,h*.34,-w*.28,h*.34,-w*.42,h*.18);
    c.closePath();
  }
  /* opts: x,y,s(size px),sq(squash: >1 wide, <1 tall),tilt(rad),expr(happy|wow|curious|blink|determined|sleep),flip,alpha,outline,fill */
  function draw(c,o){
    const s=o.s||120, sq=o.sq==null?1:o.sq, w=s*1.35, h=s;
    c.save();
    c.translate(o.x||0,o.y||0);c.rotate(o.tilt||0);
    c.scale(sq,1/Math.sqrt(sq));
    c.globalAlpha=o.alpha==null?1:o.alpha;
    // feet
    c.fillStyle=INK;
    c.beginPath();c.ellipse(-w*.18,h*.30,w*.10,h*.055,0,0,7);c.fill();
    c.beginPath();c.ellipse(w*.18,h*.30,w*.10,h*.055,0,0,7);c.fill();
    // arms
    const arm=o.arm||0; // -1..1 raise
    c.strokeStyle=INK;c.lineWidth=s*.07;c.lineCap='round';
    c.beginPath();c.moveTo(-w*.46,h*.05);c.quadraticCurveTo(-w*.62,h*.05-arm*h*.25,-w*.66,-arm*h*.34);c.stroke();
    c.beginPath();c.moveTo(w*.46,h*.05);c.quadraticCurveTo(w*.62,h*.05-arm*h*.25,w*.66,-arm*h*.34);c.stroke();
    // body
    cloudPath(c,w,h);
    c.fillStyle=o.fill||BODY;c.fill();
    c.save();c.clip();
    const g=c.createLinearGradient(0,-h,0,h);
    g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.6,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(47,157,255,.14)');
    c.fillStyle=g;c.fillRect(-w,-h,2*w,2*h);
    c.fillStyle=SHADE;c.globalAlpha=.5*c.globalAlpha;
    c.beginPath();c.ellipse(w*.1,h*.22,w*.5,h*.16,0,0,7);c.fill();c.restore();
    c.globalAlpha=o.alpha==null?1:o.alpha;
    cloudPath(c,w,h);c.lineWidth=s*.075;c.strokeStyle=o.outline||INK;c.stroke();
    // cheeks
    c.fillStyle='rgba(47,157,255,.35)';
    c.beginPath();c.ellipse(-w*.26,h*.06,w*.075,h*.05,0,0,7);c.fill();
    c.beginPath();c.ellipse(w*.30,h*.06,w*.075,h*.05,0,0,7);c.fill();
    // face
    const e=o.expr||'happy', fy=-h*.06, ex=w*.15;
    c.fillStyle=INK;c.strokeStyle=INK;
    if(e==='blink'){
      c.lineWidth=s*.05;c.beginPath();c.moveTo(-ex-s*.06,fy);c.lineTo(-ex+s*.06,fy);c.stroke();
      c.beginPath();c.moveTo(ex-s*.06,fy);c.lineTo(ex+s*.06,fy);c.stroke();
    } else if(e==='happy'){
      c.lineWidth=s*.055;c.beginPath();c.arc(-ex,fy+s*.02,s*.085,Math.PI*1.15,Math.PI*1.85);c.stroke();
      c.beginPath();c.arc(ex,fy+s*.02,s*.085,Math.PI*1.15,Math.PI*1.85);c.stroke();
    } else if(e==='wow'){
      for(const dx of[-ex,ex]){c.beginPath();c.arc(dx,fy,s*.085,0,7);c.fill();
        c.fillStyle='#fff';c.beginPath();c.arc(dx+s*.03,fy-s*.03,s*.028,0,7);c.fill();c.fillStyle=INK;}
    } else if(e==='curious'){
      c.beginPath();c.arc(-ex,fy,s*.075,0,7);c.fill();
      c.beginPath();c.arc(ex,fy+s*.01,s*.09,0,7);c.fill();
      c.fillStyle='#fff';c.beginPath();c.arc(ex+s*.03,fy-s*.02,s*.028,0,7);c.fill();c.fillStyle=INK;
      c.lineWidth=s*.04;c.beginPath();c.moveTo(ex-s*.09,fy-s*.16);c.quadraticCurveTo(ex,fy-s*.22,ex+s*.1,fy-s*.15);c.stroke();
    } else if(e==='determined'){
      c.lineWidth=s*.05;
      c.beginPath();c.moveTo(-ex-s*.09,fy-s*.1);c.lineTo(-ex+s*.08,fy-s*.05);c.stroke();
      c.beginPath();c.moveTo(ex+s*.09,fy-s*.1);c.lineTo(ex-s*.08,fy-s*.05);c.stroke();
      for(const dx of[-ex,ex]){c.beginPath();c.arc(dx,fy+s*.04,s*.06,0,7);c.fill();}
    } else { // sleep
      c.lineWidth=s*.045;
      c.beginPath();c.arc(-ex,fy,s*.07,Math.PI*.15,Math.PI*.85);c.stroke();
      c.beginPath();c.arc(ex,fy,s*.07,Math.PI*.15,Math.PI*.85);c.stroke();
    }
    // mouth
    c.lineWidth=s*.05;
    if(e==='wow'){c.beginPath();c.ellipse(0,h*.12,s*.06,s*.085,0,0,7);c.fill();}
    else if(e==='determined'){c.beginPath();c.moveTo(-s*.1,h*.12);c.lineTo(s*.1,h*.12);c.stroke();}
    else if(e==='sleep'){c.beginPath();c.arc(0,h*.1,s*.045,0,Math.PI);c.stroke();}
    else{c.beginPath();c.arc(0,h*.04,s*.13,Math.PI*.18,Math.PI*.82);c.stroke();}
    c.restore();
  }
  /* vertical bounce: returns {dy,sq} for phase 0..1 of one hop */
  function hop(p){
    const up=Math.sin(Math.PI*Math.min(1,p));
    const sq= p<.12? 1+.28*Math.sin(Math.PI*p/.12) : 1-.12*up;
    return {dy:-up*.9, sq};
  }
  return {draw,hop,INK,BODY,ACC};
})();
