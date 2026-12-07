import * as THREE from 'three';

export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const sm=x=>{x=clamp(x);return x*x*(3-2*x)};
export const lerp=(a,b,t)=>a+(b-a)*t;
export const easeOutBack=x=>{x=clamp(x);const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
export const easeOutCubic=x=>1-Math.pow(1-clamp(x),3);
// keyframes: [[t,v],...] smoothstep between
export function kf(t,a){
  if(t<=a[0][0])return a[0][1];
  for(let i=1;i<a.length;i++){
    if(t<=a[i][0]){const u=(t-a[i-1][0])/(a[i][0]-a[i-1][0]);return lerp(a[i-1][1],a[i][1],sm(u));}
  }
  return a[a.length-1][1];
}
export function rnd(seed){let s=seed*9301+49297;return()=>{s=(s*9301+49297)%233280;return s/233280}}

// ---------- materials
const gradTex=(()=>{const d=new Uint8Array([70,150,215,255]);const t=new THREE.DataTexture(d,4,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
export const toon=(c,extra={})=>new THREE.MeshToonMaterial({color:c,gradientMap:gradTex,...extra});
export const basic=(c,extra={})=>new THREE.MeshBasicMaterial({color:c,...extra});
const outlineMats={};
function outlineMat(th){
  const k=th.toFixed(3);
  if(!outlineMats[k])outlineMats[k]=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{th:{value:th}},
    vertexShader:'uniform float th;void main(){vec3 p=position+normalize(normal)*th;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader:'void main(){gl_FragColor=vec4(0.10,0.06,0.14,1.);}'});
  return outlineMats[k];
}
export function M(geo,color,o={}){
  const mat=o.mat||toon(color);
  const m=new THREE.Mesh(geo,mat);
  m.castShadow=o.cast!==false;m.receiveShadow=o.recv!==false;
  if(o.outline!==false){const ol=new THREE.Mesh(geo,outlineMat(o.th??0.022));ol.castShadow=false;ol.receiveShadow=false;ol.userData.outline=true;m.add(ol);}
  return m;
}
const S=(r,w=24,h=16)=>new THREE.SphereGeometry(r,w,h);
const CAP=(r,l)=>new THREE.CapsuleGeometry(r,l,8,20);

// ---------- character
export function makeChar(o){
  const legLen=o.leg??0.5,L=o.torso??0.5,r=o.r??0.3,hr=o.hr??0.42;
  const root=new THREE.Group();
  const hips=new THREE.Group();hips.position.y=legLen;root.add(hips);
  const body=new THREE.Group();hips.add(body);
  const torso=M(CAP(r,L),o.shirt);torso.position.y=L/2+r;body.add(torso);
  if(o.belly){torso.scale.set(1+o.belly,1,1+o.belly);}
  const topY=L+2*r;
  const c={root,hips,body,torso,topY,hr,r,legLen,o,legs:[],arms:[],state:{}};
  // legs
  for(const s of[-1,1]){
    const piv=new THREE.Group();piv.position.set(s*r*0.5,legLen,0);root.add(piv);
    const leg=M(CAP(0.11,legLen-0.22),o.pants);leg.position.y=-legLen/2+0.02;piv.add(leg);
    const shoe=M(S(0.15),o.shoe||0x2b2038);shoe.scale.set(1,0.62,1.45);shoe.position.set(0,-legLen+0.07,0.07);piv.add(shoe);
    c.legs.push(piv);
  }
  // arms
  for(const s of[1,-1]){
    const piv=new THREE.Group();piv.position.set(s*(r+0.02),topY-0.14,0);body.add(piv);
    const arm=M(CAP(0.088,0.28),o.sleeve||o.shirt);arm.position.y=-0.2;piv.add(arm);
    const hand=M(S(0.11),o.skin);hand.position.y=-0.46;piv.add(hand);
    piv.rotation.z=s*0.18;
    c.arms.push({piv,hand,s});
  }
  // head
  const head=new THREE.Group();head.position.y=topY+hr*0.72;body.add(head);c.head=head;
  const skull=M(S(hr,40,28),o.skin);skull.scale.set(1.04,0.96,0.98);head.add(skull);c.skull=skull;
  for(const s of[-1,1]){const ear=M(S(hr*0.2),o.skin,{th:0.015});ear.position.set(s*hr*1.0,-hr*0.02,0);ear.scale.set(0.5,1,0.9);head.add(ear);}
  // face
  const er=hr*(o.eye??0.27);
  c.eyes=[];
  const ex=hr*(o.eyeX??0.42),ey=hr*(o.eyeY??0.05);
  for(const s of[-1,1]){
    const g=new THREE.Group();
    const zz=Math.sqrt(Math.max(0.01,1-(ex/hr)**2-(ey/hr)**2))*hr*0.96;
    g.position.set(s*ex,ey,zz*0.94);g.rotation.y=s*0.28;g.rotation.x=-0.04;
    head.add(g);
    const white=M(S(er,28,20),0xfdfbf7,{mat:basic(0xfdfbf7),th:0.012});white.scale.set(1,1.12,0.55);g.add(white);
    const pg=new THREE.Group();g.add(pg);
    const pupil=new THREE.Mesh(S(er*0.62,20,14),basic(o.iris??0x1c1226));pupil.scale.set(1,1,0.35);pupil.position.z=er*0.34;pg.add(pupil);
    if(o.iris2){const ir=new THREE.Mesh(S(er*0.42,20,14),basic(o.iris2));ir.scale.set(1,1,0.3);ir.position.z=er*0.40;ir.position.y=-er*0.1;pg.add(ir);}
    const pp=new THREE.Mesh(S(er*0.27,12,8),basic(0xffffff));pp.position.set(er*0.2,er*0.26,er*0.5);pp.scale.set(1,1,0.4);pg.add(pp);
    const lid=new THREE.Group();g.add(lid);
    const dome=new THREE.Mesh(new THREE.SphereGeometry(er*1.12,24,12,0,Math.PI*2,0,Math.PI/2),toon(o.lid||o.skin));
    dome.scale.set(1,1.12,0.62);dome.castShadow=false;lid.add(dome);
    const blw=new THREE.Mesh(new THREE.TorusGeometry(er*1.1,er*0.06,6,24,Math.PI),basic(0x1a1020));blw.scale.set(1,1.1,0.4);lid.add(blw);
    c.eyes.push({g,pg,lid,s,er});
  }
  // brows
  c.brows=[];
  for(const s of[-1,1]){
    const b=new THREE.Mesh(CAP(hr*0.04,hr*(o.browLen??0.26)),basic(o.brow??0x1c1226));
    b.rotation.z=Math.PI/2;
    const bg=new THREE.Group();bg.add(b);
    const zz=Math.sqrt(Math.max(0.01,1-(ex/hr)**2-((ey+er*1.9)/hr)**2))*hr*0.99;
    bg.position.set(s*ex,ey+er*1.7,zz);bg.rotation.y=s*0.3;head.add(bg);
    bg.userData.base=bg.position.clone();
    c.brows.push({bg,b,s});
  }
  // mouth
  const mg=new THREE.Group();
  const my=-hr*0.34;const mz=Math.sqrt(1-(my/hr)**2)*hr*0.97;
  mg.position.set(0,my,mz);head.add(mg);c.mouth=mg;
  const mopen=new THREE.Mesh(S(hr*0.17,20,12),basic(0x4a1426));mopen.scale.set(1,0.1,0.25);mg.add(mopen);
  const tongue=new THREE.Mesh(S(hr*0.1,12,8),basic(0xe86d78));tongue.scale.set(1,0.5,0.2);tongue.position.set(0,-hr*0.05,0.005);mg.add(tongue);
  const arc=new THREE.Mesh(new THREE.TorusGeometry(hr*0.17,hr*0.028,8,24,Math.PI),basic(0x3a1424,{side:THREE.DoubleSide}));arc.position.z=0.01;mg.add(arc);
  c.mopen=mopen;c.tongue=tongue;c.arc=arc;
  // cheeks
  c.cheeks=[];
  for(const s of[-1,1]){
    const ck=new THREE.Mesh(new THREE.CircleGeometry(hr*0.13,20),new THREE.MeshBasicMaterial({color:0xff7f8e,transparent:true,opacity:0.0,depthWrite:false}));
    const cy=-hr*0.2,cx=hr*0.62;const cz=Math.sqrt(Math.max(.01,1-(cx/hr)**2-(cy/hr)**2))*hr*0.975;
    ck.position.set(s*cx,cy,cz);ck.rotation.y=s*0.65;head.add(ck);c.cheeks.push(ck);
  }
  c.face={open:0,smile:0.4,mw:1,browY:0,browL:0,browR:0,tilt:0,lid:0,lidL:null,lidR:null,blush:0.15,look:[0,0],blink:0};
  if(o.build)o.build(c);
  return c;
}

export function applyFace(c,t){
  const f=c.face,hr=c.hr;
  // blink
  const seed=c.o.seed||1;const per=3.1+seed*0.37;const ph=((t+seed*1.7)%per);
  let bl=0;if(ph<0.16){bl=Math.sin(ph/0.16*Math.PI);}
  if(f.blink)bl=Math.max(bl,f.blink);
  c.eyes.forEach((e,i)=>{
    const s=e.s;
    const lidBase=(i===0?(f.lidL??f.lid):(f.lidR??f.lid));
    const close=clamp(lidBase*0.9+bl*(1-lidBase*0.5),0,1);
    // open: -0.95, half: 0.0, closed: 1.5
    e.lid.rotation.x=lerp(-1.8,1.55,close);
    e.lid.rotation.z=-s*f.tilt*0.45;
    const lx=f.look[0],ly=f.look[1];
    e.pg.position.set(lx*e.er*0.38,ly*e.er*0.38,0);
    const sq=1-0.1*f.open;
    e.g.scale.set(1,1,1);
  });
  c.brows.forEach((b,i)=>{
    const y=f.browY+(i===0?f.browL:f.browR);
    b.bg.position.y=b.bg.userData.base.y+y*hr*0.12;
    b.b.rotation.z=Math.PI/2+b.s*f.tilt*0.55*(-1)+y*0.0;
    b.b.rotation.z=Math.PI/2 - b.s*(f.tilt*0.6) ;
  });
  // mouth
  const op=f.open;
  c.mopen.scale.set(f.mw*(0.6+0.4*op+0.35*Math.max(0,f.smile)),0.06+op*1.0,0.25);
  c.mopen.visible=op>0.04;
  c.tongue.visible=op>0.35;
  c.tongue.position.y=-hr*0.17*op*0.8;
  c.tongue.scale.set(0.9*f.mw,0.5*Math.min(1,op*1.5),0.2);
  c.arc.visible=op<0.5;
  c.arc.scale.set(f.mw,-f.smile*1.0+0.0001,1);
  c.arc.position.y=f.smile>0?hr*0.045*f.smile:-hr*0.02*(-f.smile);
  c.mouth.position.y=-hr*0.34;
  c.cheeks.forEach(k=>k.material.opacity=f.blush);
}

export function lookAt(c,target,amt=1,t=0){
  // target: world Vector3
  const p=c.root.worldToLocal(target.clone());
  const hy=c.legLen+c.topY+c.hr*0.72;
  const dx=p.x,dz=p.z,dy=p.y-hy;
  let yaw=Math.atan2(dx,dz);yaw=clamp(yaw,-1.1,1.1);
  let pitch=-Math.atan2(dy,Math.hypot(dx,dz));pitch=clamp(pitch,-0.5,0.5);
  c.head.rotation.y=yaw*0.75*amt;c.head.rotation.x=pitch*0.6*amt;
  c.face.look=[clamp(yaw*0.25*amt,-1,1),clamp(-pitch*0.3*amt,-1,1)];
}

export function walkPose(c,ph,amt){
  // ph: walk phase radians, amt 0..1
  c.legs[0].rotation.x=Math.sin(ph)*0.7*amt;
  c.legs[1].rotation.x=-Math.sin(ph)*0.7*amt;
  c.hips.position.y=c.legLen+Math.abs(Math.cos(ph))*0.07*amt;
  c.arms[0].piv.rotation.x=-Math.sin(ph)*0.6*amt;
  c.arms[1].piv.rotation.x=Math.sin(ph)*0.6*amt;
  c.body.rotation.z=Math.sin(ph)*0.04*amt;
}
export function idle(c,t,amt=1){
  const s=c.o.seed||1;
  c.body.scale.y=1+Math.sin(t*2.1+s)*0.012*amt;
  c.body.scale.x=1-Math.sin(t*2.1+s)*0.006*amt;
}
