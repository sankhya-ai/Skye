/* The Scribe: a seated writer for the blog demo, built on ink.js.
   Cloth is the point: a three-link scarf on chained springs plus a shirt
   hem on a pendulum, so follow-through reads at 30fps. */
const Scribe=(()=>{
  const {el,pen,shape,blot,paint,limb,spring,pendulum,hang,f,pt,PEN}=Ink;
  function makeScribe(scene,accent='#b3412d'){
    const g=el('g',{},scene);
    // chair
    const chair=pen(g,PEN*0.9);
    // legs (seated, static-ish), torso, head
    const legF=limb(g,4.6),legB=limb(g,4.6),shoeF=blot(g),shoeB=blot(g);
    const body=shape(g),seam=pen(g,PEN*0.6);
    const hem=pen(g,PEN*0.7);                       // fluttering shirt hem
    const neck=pen(g,PEN*0.8);
    const head=el('ellipse',{rx:3.6,ry:4.6,fill:Ink.PAPER,stroke:'currentColor','stroke-width':PEN},g);
    const hair=blot(g);
    const wrap=paint(g,accent,PEN*0.8);
    const tail1=paint(g,accent,PEN*0.8),tail2=paint(g,accent,PEN*0.7),tail3=paint(g,accent,PEN*0.6);
    // arms: near arm scribbles with a pen, far arm rests on the desk
    const armF=limb(g,3.4),armN=limb(g,3.4);
    const penG=el('g',{},g),penBody=pen(penG,PEN*0.8);
    // paper on the desk
    const paper=shape(g,PEN*0.55),lines=pen(g,PEN*0.4);
    const desk=pen(g,PEN*0.9);
    const s1=spring(26,3.2),s2=spring(22,2.8),s3=spring(18,2.4);
    const hemP=pendulum(3.4,0.55);
    let scrib=0;
    return{g,draw(t,st){
      const sc=st.scale||4, x=st.x||0, y=st.y||0, lean=st.lean==null?8:st.lean;
      g.setAttribute('transform',`translate(${f(x)} ${f(y)}) scale(${f(sc)}) translate(-40 -120) rotate(${f(lean)} 40 118)`);
      const wind=st.wind==null?1:st.wind, dt=st.dt||1/30;
      const nod=Math.sin(t*1.7)*0.8+(st.nod||0);
      const sh=[44+nod*0.3,56], hc=[47.2,43.4+nod*0.4];
      // chair + desk
      chair.setAttribute('d','M26 118 L26 92 L30 92 M26 92 L42 92 L42 118 M30 92 L30 80');
      desk.setAttribute('d','M58 118 L58 80 L96 80 L96 118 M58 84 L96 84');
      // seated legs: hip [40,88], knee forward [56,96], ankle down [54,118]
      legF.draw([[40,88],[57,95],[54.5,117]],[0.2,0.3]);
      legB.draw([[40,88],[54,97],[51,117]],[0.2,0.3]);
      Ink.shoe(shoeF,[54.5,117],0);Ink.shoe(shoeB,[51,117],0);
      // torso + hem flutter
      body.setAttribute('d',`M40 88 Q37.5 72 ${f(sh[0]-2.6)} ${f(sh[1])} L${f(sh[0]+3.4)} ${f(sh[1])} Q43 74 42.5 88 L40 88Z`);
      seam.setAttribute('d',`M${f(sh[0]+1)} ${f(sh[1]+3)} L41.6 82`);
      const hw=hemP.step(Math.sin(t*2.6)*wind*0.5+(st.gust||0),dt);
      hem.setAttribute('d',`M40 88 Q${f(40+hw*2)} ${f(90.5+Math.abs(hw))} ${f(40.5+hw*4)} ${f(91.5+Math.abs(hw)*1.6)}`);
      // head + hair
      neck.setAttribute('d',`M${f(sh[0]+1.4)} ${f(sh[1])} L${f(hc[0])} ${f(hc[1]+4.4)}`);
      head.setAttribute('cx',f(hc[0]));head.setAttribute('cy',f(hc[1]));
      head.setAttribute('transform',`rotate(${f(10+nod)} ${f(hc[0])} ${f(hc[1])})`);
      hair.setAttribute('d',`M${f(hc[0]-4.6)} ${f(hc[1]-2.4)} Q${f(hc[0]-4.2)} ${f(hc[1]-8.6)} ${f(hc[0]+0.8)} ${f(hc[1]-9.4)} Q${f(hc[0]+4.6)} ${f(hc[1]-8.4)} ${f(hc[0]+4.8)} ${f(hc[1]-3)} Q${f(hc[0]+1.6)} ${f(hc[1]-5.4)} ${f(hc[0]-1.4)} ${f(hc[1]-4.6)}Z`);
      // scarf: wrap + three chained links trailing back-down
      wrap.setAttribute('d',`M${f(hc[0]-4.6)} ${f(hc[1]+4.4)} Q${f(hc[0])} ${f(hc[1]+8)} ${f(hc[0]+3.8)} ${f(hc[1]+4.6)} L${f(hc[0]+4.2)} ${f(hc[1]+7.2)} Q${f(hc[0])} ${f(hc[1]+10.4)} ${f(hc[0]-4.8)} ${f(hc[1]+7)}Z`);
      const drive=-8*wind+Math.sin(t*6.2)*1.4*wind+(st.gust||0)*-6;
      const f1=s1.step(drive,dt),f2=s2.step(f1*0.8+Math.sin(t*7.1+1)*1.1*wind,dt),f3=s3.step(f2*0.8+Math.sin(t*8.3+2)*0.9*wind,dt);
      const bx=hc[0]-4,by=hc[1]+6;
      tail1.setAttribute('d',`M${f(bx)} ${f(by)} Q${f(bx+f1*0.5)} ${f(by+3)} ${f(bx+f1)} ${f(by+6+f1*0.12)} L${f(bx+f1+2.4)} ${f(by+7.4+f1*0.12)} Q${f(bx+f1*0.5+1.2)} ${f(by+4.4)} ${f(bx+0.6)} ${f(by+1.4)}Z`);
      tail2.setAttribute('d',`M${f(bx+f1)} ${f(by+6+f1*0.12)} Q${f(bx+f1+f2*0.5)} ${f(by+9)} ${f(bx+f1+f2)} ${f(by+12+f2*0.14)} L${f(bx+f1+f2+2.2)} ${f(by+13.2+f2*0.14)} Q${f(bx+f1+f2*0.5+1)} ${f(by+10.4)} ${f(bx+f1+1)} ${f(by+7.2+f1*0.12)}Z`);
      tail3.setAttribute('d',`M${f(bx+f1+f2)} ${f(by+12+f2*0.14)} Q${f(bx+f1+f2+f3*0.5)} ${f(by+15)} ${f(bx+f1+f2+f3)} ${f(by+17+f3*0.16)} L${f(bx+f1+f2+f3+2)} ${f(by+18+f3*0.16)} Q${f(bx+f1+f2+f3*0.5+1)} ${f(by+16.2)} ${f(bx+f1+f2+1)} ${f(by+13+f2*0.14)}Z`);
      // arms
      const scribble=(st.scribble==null?1:st.scribble);
      scrib+=(scribble>0?dt*9:0);
      const sx=Math.sin(scrib)*1.3*scribble, sy2=Math.cos(scrib*1.7)*0.5*scribble;
      armF.draw([[sh[0]-1,sh[1]+2],[52,68],[61,79]],[0.3,0.5]);                     // resting on desk
      const hand=[64+sx,79.5+sy2];
      armN.draw([[sh[0]+1.6,sh[1]+2.4],[57+sx*0.4,68],[hand[0],hand[1]]],[0.3,0.5]);
      penG.setAttribute('transform',`translate(${f(hand[0])} ${f(hand[1])}) rotate(${f(-38+sx*6)})`);
      penBody.setAttribute('d','M0 0 L3.4 -6.2');
      // paper + accumulating lines
      paper.setAttribute('d','M62 80 L86 80 L88 92 L64 92Z');
      const prog=Math.max(0,Math.min(1,st.progress==null?1:st.progress));
      const rows=4;let d='';
      for(let r=0;r<rows;r++){
        const rp=Math.max(0,Math.min(1,prog*rows-r));
        if(rp<=0)continue;
        const y0=83.4+r*2.1,w=16*rp;
        d+=`M66 ${f(y0)} q${f(w*0.3)} ${r%2?0.9:-0.8} ${f(w*0.55)} 0 t${f(w*0.45)} ${r%2?-0.5:0.6} `;
      }
      lines.setAttribute('d',d);
    }};
  }
  return{makeScribe};
})();
