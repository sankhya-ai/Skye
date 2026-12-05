/* Pip dioramas for the rapid-cut montage. Each renders one static-but-alive scene at time t. */
const PipScenes=(()=>{
  const INK='#17181b',ACC='#2f9dff';
  function stars(c,W,H,n,seed){for(let i=0;i<n;i++){const x=(Math.sin(i*127.1+seed)*.5+.5)*W,y=(Math.sin(i*311.7+seed*2)*.5+.5)*H,r=(Math.sin(i*74.7)*.5+.5)*1.8+.6;c.fillStyle='rgba(255,255,255,'+(0.25+0.55*((i*13)%7)/7)+')';c.beginPath();c.arc(x,y,r,0,7);c.fill();}}
  function terminal(c,W,H,t){
    c.fillStyle='#0a1020';c.fillRect(0,0,W,H);stars(c,W,H,40,3);
    // glow
    const g=c.createRadialGradient(W*.62,H*.44,0,W*.62,H*.44,700);
    g.addColorStop(0,'rgba(47,157,255,.35)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
    // monitor
    c.save();c.translate(W*.62,H*.46);c.rotate(-.02);
    c.fillStyle='#101a30';c.strokeStyle='#2c3d5e';c.lineWidth=6;
    c.beginPath();c.roundRect(-330,-220,660,440,26);c.fill();c.stroke();
    c.fillStyle='#0d1830';c.beginPath();c.roundRect(-300,-190,600,360,14);c.fill();
    c.font='700 34px Menlo,monospace';c.textBaseline='top';
    const lines=['$ skye "ship referral credits"','  planner  ... ok','  backend  ... ok','  emails   ... ok','  tests    ... 41 passing','  deploy   ... live'];
    const n=Math.min(lines.length,1+Math.floor(t*4.2));
    for(let i=0;i<n;i++){c.fillStyle=i==0?'#9fd0ff':(i==5?'#7dffb0':'#5f7ca6');c.fillText(lines[i],-276,-160+i*56);}
    if(Math.floor(t*7)%2===0&&n<6){c.fillStyle='#9fd0ff';c.fillRect(-276,-160+n*56,18,36);}
    c.restore();
    // Pip in front, lit by screen
    Pip.draw(c,{x:W*.30,y:H*.66,s:230,expr:'determined',tilt:-.04+Math.sin(t*3)*.02,sq:1+.05*Math.sin(t*6),fill:'#dff0ff'});
    const rg=c.createRadialGradient(W*.3,H*.6,0,W*.3,H*.6,340);rg.addColorStop(0,'rgba(47,157,255,.22)');rg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=rg;c.fillRect(0,0,W,H);
  }
  function rocket(c,W,H,t){
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#070b18');g.addColorStop(1,'#12224a');c.fillStyle=g;c.fillRect(0,0,W,H);
    stars(c,W,H,90,7);
    // speed lines
    c.strokeStyle='rgba(158,208,255,.5)';c.lineWidth=5;c.lineCap='round';
    for(let i=0;i<9;i++){const y=(i*137+((t*1600)%160))%H;const len=120+((i*53)%180);c.beginPath();c.moveTo(W-((t*2600+i*307)%(W+400))+200,y);c.lineTo(W-((t*2600+i*307)%(W+400))+200+len,y);c.stroke();}
    const bx=W*.42, by=H*.52+Math.sin(t*5)*14, tilt=-.32;
    // flame
    c.save();c.translate(bx-170,by+96);c.rotate(tilt+Math.PI*.5);
    const fl=90+30*Math.sin(t*31)+18*Math.sin(t*47);
    const fg=c.createLinearGradient(0,0,0,fl+90);fg.addColorStop(0,'#bfe4ff');fg.addColorStop(.4,'#2f9dff');fg.addColorStop(1,'rgba(47,157,255,0)');
    c.fillStyle=fg;c.beginPath();c.moveTo(-34,10);c.quadraticCurveTo(0,fl+90,34,10);c.closePath();c.fill();c.restore();
    // rocket body
    c.save();c.translate(bx,by);c.rotate(tilt);
    c.fillStyle='#f6f6f4';c.strokeStyle=INK;c.lineWidth=7;
    c.beginPath();c.moveTo(0,-190);c.quadraticCurveTo(64,-110,58,30);c.lineTo(-58,30);c.quadraticCurveTo(-64,-110,0,-190);c.fill();c.stroke();
    c.fillStyle=ACC;c.beginPath();c.moveTo(0,-190);c.quadraticCurveTo(64,-110,58,-40);c.lineTo(-58,-40);c.quadraticCurveTo(-64,-110,0,-190);c.fill();c.stroke();
    c.fillStyle='#dff0ff';c.beginPath();c.arc(0,-20,34,0,7);c.fill();c.stroke();
    c.fillStyle=INK;c.beginPath();c.moveTo(-58,30);c.lineTo(-108,116);c.lineTo(-52,86);c.closePath();c.fill();
    c.beginPath();c.moveTo(58,30);c.lineTo(108,116);c.lineTo(52,86);c.closePath();c.fill();
    c.restore();
    Pip.draw(c,{x:bx+150,y:by-40,s:150,expr:'wow',tilt:.2,sq:1+.06*Math.sin(t*8),arm:.9});
  }
  function moon(c,W,H,t){
    c.fillStyle='#0a1020';c.fillRect(0,0,W,H);stars(c,W,H,120,11);
    // earth
    const eg=c.createRadialGradient(W*.8,H*.24,10,W*.8,H*.24,150);eg.addColorStop(0,'#9fd0ff');eg.addColorStop(.7,'#2f9dff');eg.addColorStop(1,'#12325e');
    c.fillStyle=eg;c.beginPath();c.arc(W*.8,H*.24,120,0,7);c.fill();
    c.fillStyle='rgba(23,24,27,.25)';c.beginPath();c.arc(W*.84,H*.2,110,0,7);c.fill();
    // ground
    c.fillStyle='#cfd6e4';c.beginPath();c.moveTo(0,H*.72);c.quadraticCurveTo(W*.5,H*.62,W,H*.74);c.lineTo(W,H);c.lineTo(0,H);c.fill();
    c.fillStyle='#aeb7cc';
    for(const[cr,cx,cy] of[[60,.2,.82],[90,.55,.88],[46,.82,.8]]){c.beginPath();c.ellipse(W*cx,H*cy,cr*1.6,cr*.55,0,0,7);c.fill();}
    // flag
    const fx=W*.62,fy=H*.70;
    c.strokeStyle=INK;c.lineWidth=8;c.beginPath();c.moveTo(fx,fy);c.lineTo(fx,fy-230);c.stroke();
    const wv=Math.sin(t*6)*8;
    c.fillStyle=ACC;c.beginPath();c.moveTo(fx,fy-230);c.quadraticCurveTo(fx+90,fy-224+wv,fx+150,fy-206+wv);c.quadraticCurveTo(fx+92,fy-196+wv*.5,fx,fy-186);c.closePath();c.fill();
    c.fillStyle='#fff';c.font='700 44px Noto,sans-serif';c.fillText('skye',fx+22,fy-206+wv*.4);
    Pip.draw(c,{x:W*.44,y:H*.66,s:210,expr:'happy',tilt:.05,sq:1+.05*Math.sin(t*4),arm:.7});
  }
  function dj(c,W,H,t){
    const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#160b2e');g.addColorStop(1,'#0a1020');c.fillStyle=g;c.fillRect(0,0,W,H);
    // equalizer
    for(let i=0;i<26;i++){const h=(Math.abs(Math.sin(i*2.7+t*9))*.5+.12)*H*.5;const x=W*.08+i*(W*.84/26);
      const bg=c.createLinearGradient(0,H,0,H-h);bg.addColorStop(0,'#2f9dff');bg.addColorStop(1,'#7aa7ff');
      c.fillStyle=bg;c.globalAlpha=.85;c.beginPath();c.roundRect(x,H-h,W*.84/26*.62,h,10);c.fill();c.globalAlpha=1;}
    // headphones on Pip
    Pip.draw(c,{x:W*.5,y:H*.44,s:300,expr:'happy',tilt:Math.sin(t*3.2)*.06,sq:1+.09*Math.sin(t*6.4),fill:'#e9f4ff'});
    c.strokeStyle=INK;c.lineWidth=16;c.lineCap='round';
    c.beginPath();c.arc(W*.5,H*.44-40,150,Math.PI*1.05,Math.PI*1.95);c.stroke();
    c.fillStyle=ACC;
    for(const dx of[-148,148]){c.beginPath();c.roundRect(W*.5+dx-34,H*.44-40,68,110,26);c.fill();c.stroke();}
  }
  function tumble(c,W,H,t){
    c.fillStyle='#f6f6f4';c.fillRect(0,0,W,H);
    const p=(t%0.95)/0.95, rot=p*Math.PI*2;
    const sq=1+.22*Math.sin(p*Math.PI*4);
    Pip.draw(c,{x:W*.5,y:H*.54,s:280,tilt:rot*.5,sq:sq,expr:p>.4&&p<.6?'blink':'happy'});
    c.fillStyle='rgba(23,24,27,.12)';c.beginPath();c.ellipse(W*.5,H*.87,150*(1-.2*Math.sin(p*Math.PI*2)),22,0,0,7);c.fill();
  }
  const map={terminal,rocket,moon,dj,tumble};
  function render(name,c,W,H,t){(map[name]||terminal)(c,W,H,t);}
  return {render};
})();
