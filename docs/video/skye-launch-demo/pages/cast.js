/* cast.js — the v3 crew as ink figures, built on ink.js. Original characters:
   the Runner (rust scarf), Scout (indigo, map), Chip (mustard, hammer), Lens
   (green, magnifier + stamp). Each make* returns {g, draw(t, st)}.
   st: {x, y, dir, scale, kind, phase, go, dt, lean, armN, armF, ...prop params} */
const Cast=(()=>{
  const {el,pen,shape,blot,paint,limb,shoe,place,gait,spring,pendulum,hang,f,pt,PEN}=Ink;
  const PI=Math.PI;
  const gaits={walk:gait({kind:'walk'}),run:gait({kind:'run'}),brisk:gait({kind:'walk',period:0.8,stride:26})};
  /* two-segment arm from a shoulder; deg from straight down, forward positive */
  function arm(node,sh,deg,bendDeg=10,l1=17,l2=16,gap=[0.2,0.4]){
    const a=deg*PI/180,b=(deg+bendDeg)*PI/180;
    const elb=[sh[0]+l1*Math.sin(a),sh[1]+l1*Math.cos(a)];
    const hand=[elb[0]+l2*Math.sin(b),elb[1]+l2*Math.cos(b)];
    node.draw([sh,elb,hand],gap);
    return hand;
  }
  function headEllipse(parent){
    return el('ellipse',{rx:3.6,ry:4.6,fill:Ink.PAPER,stroke:'currentColor','stroke-width':PEN},parent);
  }
  /* garment around the solved legs; hemY decides coat length, wide widens the chest */
  function torso(node,seam,p,sh,hemY,wide=0){
    const kF=p.feet[p.front].knee,aF=p.feet[p.front].ankle,b=p.bob;
    const fx=Math.max(kF[0]+2.4,46.4+wide);
    node.setAttribute('d',`M${f(sh[0]-6-wide)} ${f(sh[1]+1)} Q${f(sh[0]-1)} ${f(sh[1]-2.4)} ${f(sh[0]+5+wide)} ${f(sh[1]+1)} L${f(fx-0.6)} ${f(70+b*0.7)} Q${f(fx)} ${f(82+b*0.4)} ${f(Math.max(fx,aF[0]-4))} ${hemY} L${f(30.6-wide*0.5)} ${hemY+1} L${f(33.2-wide*0.4)} ${f(70+b*0.7)}Z`);
    if(seam)seam.setAttribute('d',`M${f(sh[0]+2.6+wide*0.5)} ${f(sh[1]+4)} L${f(sh[0]+3.8+wide*0.5)} ${f(66+b)}`);
    return b;
  }
  function baseFigure(svg,legW=4.2,armW=3.6){
    const g=el('g',{},svg), inner=el('g',{},g);
    const farArm=limb(inner,armW), legs=[limb(inner,legW),limb(inner,legW)], shoes=[blot(inner),blot(inner)];
    const coat=shape(inner), seam=pen(inner,PEN*0.6), neck=pen(inner,PEN*0.8);
    const mid=el('g',{},inner);           // costume layer (hair, apron, tube…)
    const nearArm=limb(inner,armW), props=el('g',{},inner);
    return{g,inner,farArm,legs,shoes,coat,seam,neck,mid,nearArm,props};
  }
  function drawBase(F,st,hemY,wide=0){
    const gt=gaits[st.kind||'walk'];
    const p=gt.pose(st.phase,st.go==null?1:st.go);
    place(F.g,st.x,st.y,st.dir||1,st.scale||2);
    F.inner.setAttribute('transform',st.lean?`rotate(${f(st.lean)} 40 120)`:'');
    p.feet.forEach((fo,i)=>{F.legs[i].draw([p.hip,fo.knee,fo.ankle],[0.25,0.45]);shoe(F.shoes[i],fo.ankle,fo.pitch);});
    F.inner.insertBefore(F.legs[p.front].g,F.coat);F.inner.insertBefore(F.shoes[p.front],F.coat);
    const sh=[41,41+p.bob];
    torso(F.coat,F.seam,p,sh,hemY,wide);
    const hc=[42.6,33.4+p.bob];
    F.neck.setAttribute('d',`M${f(sh[0]+2.5)} ${f(sh[1]-1)} L${f(hc[0])} ${f(hc[1]+4.5)}`);
    return{p,sh,b:p.bob,hc};
  }
  const swingArm=(p,legI,go,amp)=>{const sw=(p.feet[0].ankle[0]-40)/12;return(legI?-1:1)*sw*amp*(go==null?1:go);};

  /* ——— The Runner: rust scarf, rolled GOAL ticket ——— */
  function makeRunner(svg){
    const F=baseFigure(svg);
    const scarf=el('g',{},F.mid), wrap=paint(scarf,'#b3412d',PEN*0.8), tail=paint(scarf,'#b3412d',PEN*0.8);
    const hair=blot(F.mid), headEl=headEllipse(F.mid);
    const ticketG=el('g',{},F.props), tick=shape(ticketG,PEN*0.7), tickEnd=pen(ticketG,PEN*0.5);
    const tailS=spring(30,4);
    return{g:F.g,draw(t,st){
      const{p,sh,b,hc}=drawBase(F,st,74);
      headEl.setAttribute('cx',f(hc[0]));headEl.setAttribute('cy',f(hc[1]));
      hair.setAttribute('d',`M${f(hc[0]-4.6)} ${f(hc[1]-2.6)} Q${f(hc[0]-4.4)} ${f(hc[1]-8.8)} ${f(hc[0]+0.6)} ${f(hc[1]-9.6)} Q${f(hc[0]+4.8)} ${f(hc[1]-8.6)} ${f(hc[0]+4.9)} ${f(hc[1]-3.2)} Q${f(hc[0]+1.8)} ${f(hc[1]-5.6)} ${f(hc[0]-1.4)} ${f(hc[1]-4.8)}Z`);
      // scarf: wrap + streaming tail
      wrap.setAttribute('d',`M${f(hc[0]-4.6)} ${f(hc[1]+4.6)} Q${f(hc[0])} ${f(hc[1]+8.4)} ${f(hc[0]+4)} ${f(hc[1]+4.8)} L${f(hc[0]+4.4)} ${f(hc[1]+7.6)} Q${f(hc[0])} ${f(hc[1]+11)} ${f(hc[0]-4.8)} ${f(hc[1]+7.4)}Z`);
      const run=(st.kind==='run'?1.6:1)*(st.go==null?1:st.go);
      const flow=tailS.step(-6-run*7-(st.wind||0)*5+Math.sin(t*9)*0.8,st.dt||1/30);
      tail.setAttribute('d',`M${f(hc[0]-3.6)} ${f(hc[1]+6)} Q${f(hc[0]-6+flow*0.4)} ${f(hc[1]+9+Math.max(0,-flow)*0.45)} ${f(hc[0]-4+flow)} ${f(hc[1]+16+flow*0.2)} L${f(hc[0]-1+flow*0.9)} ${f(hc[1]+16.6+flow*0.2)} Q${f(hc[0]-3+flow*0.3)} ${f(hc[1]+10)} ${f(hc[0]-0.8)} ${f(hc[1]+7.4)}Z`);
      // arms
      const aF=st.armF==null?swingArm(p,0,st.go,30):st.armF;
      const aN=st.armN==null?swingArm(p,1,st.go,26):st.armN;
      const shF=[sh[0]-1,sh[1]+2],shN=[sh[0]+1.6,sh[1]+2.4];
      arm(F.farArm,shF,aF,12);
      const hand=arm(F.nearArm,shN,aN,10);
      // the rolled ticket in the near hand
      const tv=st.ticket==null?1:st.ticket;
      ticketG.setAttribute('opacity',f(tv));
      if(tv>0.01){
        ticketG.setAttribute('transform',`translate(${pt(hand)}) rotate(${f(-24+(st.ticketTilt||0))})`);
        tick.setAttribute('d','M-1.2 -3.4 L4.6 -3.4 Q6.6 0 4.6 3.4 L-1.2 3.4 Q-3.2 0 -1.2 -3.4Z');
        tickEnd.setAttribute('d','M1.2 -3.4 L1.2 3.4');
      }
    }};
  }

  /* ——— Scout: tall, indigo map tube, unrolling map, pointing arm ——— */
  function makeScout(svg){
    const F=baseFigure(svg);
    const tubeG=el('g',{},F.inner);F.inner.insertBefore(tubeG,F.coat);
    const tube=paint(tubeG,'#3f5a9a',PEN*0.8);
    const hat=blot(F.mid), headEl=headEllipse(F.mid);
    const mapG=el('g',{},F.props), map=shape(mapG,PEN*0.7), route=pen(mapG,PEN*0.45);
    return{g:F.g,draw(t,st){
      const{p,sh,b,hc}=drawBase(F,st,92);
      headEl.setAttribute('cx',f(hc[0]));headEl.setAttribute('cy',f(hc[1]));
      // wide-brim hat
      hat.setAttribute('d',`M${f(hc[0]-7.6)} ${f(hc[1]-3.2)} L${f(hc[0]+7.8)} ${f(hc[1]-3.2)} L${f(hc[0]+4.6)} ${f(hc[1]-4.4)} Q${f(hc[0]+4.2)} ${f(hc[1]-8.8)} ${f(hc[0])} ${f(hc[1]-9.6)} Q${f(hc[0]-4.2)} ${f(hc[1]-8.8)} ${f(hc[0]-4.6)} ${f(hc[1]-4.4)}Z`);
      // map tube on the back
      tube.setAttribute('d',`M${f(30)} ${f(46+b)} L${f(35.5)} ${f(44+b)} L${f(40.5)} ${f(63+b)} L${f(35)} ${f(65+b)}Z`);
      // arms
      const aF=st.armF==null?swingArm(p,0,st.go,26):st.armF;
      const aN=st.armN==null?swingArm(p,1,st.go,22):st.armN;
      arm(F.farArm,[sh[0]-1,sh[1]+2],aF,12);
      const hand=arm(F.nearArm,[sh[0]+1.6,sh[1]+2.4],aN,8);
      // the unrolling map, held out from the near hand
      const mv=st.map==null?0:st.map;
      mapG.setAttribute('opacity',f(mv));
      if(mv>0.01){
        const wdt=22*Math.min(1,mv*1.4);
        mapG.setAttribute('transform',`translate(${f(hand[0]+2)} ${f(hand[1]-2)}) rotate(${f(-8+(st.mapTilt||0))})`);
        map.setAttribute('d',`M0 -9 L${f(wdt)} -9 L${f(wdt)} 9 L0 9Z`);
        route.setAttribute('d',`M2.4 4.5 Q${f(wdt*0.4)} -6 ${f(wdt*0.62)} 0 T${f(wdt-3)} -2.2`);
      }
    }};
  }

  /* ——— Chip: stocky builder, mustard apron, hammer ——— */
  function makeChip(svg){
    const F=baseFigure(svg,4.6,4.4);
    const apron=paint(F.mid,'#c98a2d',PEN*0.7);
    const cap=paint(F.mid,'#c98a2d',PEN*0.8);
    const headEl=headEllipse(F.mid);
    const hammerG=el('g',{},F.props), hHandle=pen(hammerG,PEN*0.9), hHead=blot(hammerG);
    return{g:F.g,draw(t,st){
      const{p,sh,b,hc}=drawBase(F,st,80,2.4);
      headEl.setAttribute('cx',f(hc[0]));headEl.setAttribute('cy',f(hc[1]));
      cap.setAttribute('d',`M${f(hc[0]-4.4)} ${f(hc[1]-3.4)} Q${f(hc[0]-4)} ${f(hc[1]-8.6)} ${f(hc[0])} ${f(hc[1]-9)} Q${f(hc[0]+4)} ${f(hc[1]-8.6)} ${f(hc[0]+4.4)} ${f(hc[1]-3.4)} Q${f(hc[0])} ${f(hc[1]-5.6)} ${f(hc[0]-4.4)} ${f(hc[1]-3.4)}Z`);
      // apron over the torso
      apron.setAttribute('d',`M${f(sh[0]-3.4)} ${f(sh[1]+4+b*0)} L${f(sh[0]+5.4)} ${f(sh[1]+4)} L${f(sh[0]+8)} ${f(78+b*0.4)} L${f(sh[0]-5.4)} ${f(78+b*0.4)}Z`);
      const aF=st.armF==null?swingArm(p,0,st.go,24):st.armF;
      const aN=st.armN==null?swingArm(p,1,st.go,20):st.armN;
      arm(F.farArm,[sh[0]-1.4,sh[1]+2],aF,14);
      const hand=arm(F.nearArm,[sh[0]+2,sh[1]+2.4],aN,10);
      // hammer in the near hand
      const hv=st.hammer==null?1:st.hammer;
      hammerG.setAttribute('opacity',f(hv));
      if(hv>0.01){
        hammerG.setAttribute('transform',`translate(${pt(hand)}) rotate(${f(-30+(st.hammerTilt||0))})`);
        hHandle.setAttribute('d','M0 0 L9 -9');
        hHead.setAttribute('d','M7.4 -12.4 L13.4 -6.4 L11.2 -4.2 L5.2 -10.2Z');
      }
    }};
  }

  /* ——— Lens: slim reviewer, green visor, magnifier and PASS stamp ——— */
  function makeLens(svg){
    const F=baseFigure(svg,4.0,3.4);
    const visor=paint(F.mid,'#2e7d4f',PEN*0.6);
    const headEl=headEllipse(F.mid);
    const magG=el('g',{},F.props), magRim=el('circle',{r:5.2,fill:'none',stroke:'currentColor','stroke-width':PEN*0.8},magG), magGlass=el('circle',{r:5.2,fill:'rgba(46,125,79,.12)'},magG), magHandle=pen(magG,PEN*0.8);
    const stampG=el('g',{},F.props), stampBody=blot(stampG), stampFace=paint(stampG,'#2e7d4f',PEN*0.5);
    return{g:F.g,draw(t,st){
      const{p,sh,b,hc}=drawBase(F,st,90);
      headEl.setAttribute('cx',f(hc[0]));headEl.setAttribute('cy',f(hc[1]));
      visor.setAttribute('d',`M${f(hc[0]-4.4)} ${f(hc[1]-1.6)} L${f(hc[0]+4.6)} ${f(hc[1]-1.6)} L${f(hc[0]+4.6)} ${f(hc[1]+0.4)} L${f(hc[0]-4.4)} ${f(hc[1]+0.4)}Z`);
      const aF=st.armF==null?swingArm(p,0,st.go,18):st.armF;
      const aN=st.armN==null?swingArm(p,1,st.go,16):st.armN;
      const handF=arm(F.farArm,[sh[0]-1,sh[1]+2],aF,10);
      const handN=arm(F.nearArm,[sh[0]+1.6,sh[1]+2.4],aN,8);
      // magnifier before the face
      const mv=st.mag==null?0:st.mag;
      magG.setAttribute('opacity',f(mv));
      if(mv>0.01){
        magG.setAttribute('transform',`translate(${pt(handN)}) rotate(${f(st.magTilt||0)})`);
        magRim.setAttribute('cx','3.4');magRim.setAttribute('cy','-4.4');magGlass.setAttribute('cx','3.4');magGlass.setAttribute('cy','-4.4');
        magHandle.setAttribute('d','M0 0 L2 -2.5');
      }
      // stamp in the far hand
      const sv=st.stamp==null?0:st.stamp;
      stampG.setAttribute('opacity',f(sv));
      if(sv>0.01){
        stampG.setAttribute('transform',`translate(${pt(handF)}) rotate(${f(st.stampTilt||0)})`);
        stampBody.setAttribute('d','M-1.4 -5 L1.4 -5 L1.4 -2 L3 -2 L3 0 L-3 0 L-3 -2 L-1.4 -2Z');
        stampFace.setAttribute('d','M-3.4 0 L3.4 0 L3.4 1.6 L-3.4 1.6Z');
      }
    }};
  }
  return{makeRunner,makeScout,makeChip,makeLens,gaits};
})();
