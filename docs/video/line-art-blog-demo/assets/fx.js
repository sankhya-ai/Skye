/* shared motion + texture helpers */
const ease=t=>1-Math.pow(1-t,3);
const easeIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const back=t=>{const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const seg=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
const lerp=(a,b,t)=>a+(b-a)*t;
/* deterministic grain: pass integer frame; covers a fixed div */
function grain(el,f,op){
  if(!el)return;
  el.style.opacity=String(op==null?.07:op);
  el.style.backgroundPosition=((f*137)%512)+'px '+((f*211)%512)+'px';
}
const GRAIN_URL='data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.9 0"/></filter><rect width="512" height="512" filter="url(%23n)"/></svg>';
function grainDiv(op){
  const d=document.createElement('div');
  d.style.cssText='position:fixed;inset:0;background-image:url("'+GRAIN_URL+'");pointer-events:none;z-index:50;opacity:'+(op==null?.07:op);
  document.body.appendChild(d);return d;
}
/* moving layered gradient blobs on a canvas; cols: array of [color, radius, speed, phase] */
function blobs(ctx,W,H,t,cols,base){
  ctx.fillStyle=base;ctx.fillRect(0,0,W,H);
  for(const [col,r,sp,ph,dx,dy] of cols){
    const x=W*.5+Math.cos(t*sp+ph)*W*(dx==null?.32:dx);
    const y=H*.5+Math.sin(t*sp*.8+ph*1.7)*H*(dy==null?.3:dy);
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  }
}
/* word scatter/assemble: el gets transform from scattered state to 0 */
function scatterIn(el,p,seed,rot){
  const e=back(Math.min(1,p));
  const sx=Math.sin(seed*12.9)*420, sy=Math.cos(seed*78.2)*260, sr=Math.sin(seed*37.7)*(rot||24);
  el.style.opacity=String(Math.min(1,p*2.2));
  el.style.transform='translate('+(sx*(1-e))+'px,'+(sy*(1-e))+'px) rotate('+(sr*(1-e))+'deg) scale('+(0.6+0.4*e)+')';
}
function scatterOut(el,p,seed,rot){
  const e=ease(Math.min(1,p));
  const sx=Math.sin(seed*7.1+2)*520, sy=Math.cos(seed*3.3+1)*-320, sr=Math.sin(seed*5.7)*(rot||28);
  el.style.opacity=String(1-e);
  el.style.transform='translate('+(sx*e)+'px,'+(sy*e)+'px) rotate('+(sr*e)+'deg) scale('+(1-0.25*e)+')';
}
