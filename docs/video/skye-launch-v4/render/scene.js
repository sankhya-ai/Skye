import * as THREE from 'three';
import {clamp,sm,lerp,kf,easeOutBack,easeOutCubic,rnd,M,toon,basic,applyFace,lookAt,walkPose,idle} from './rig.js';
import {buildOffice} from './world.js';
import {makeMara,makeBolt,makeNix,makeMoth} from './chars.js';

const W=1920,H=1080;
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});
renderer.setSize(W,H,false);renderer.setPixelRatio(1);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x0c0714);
const cam=new THREE.PerspectiveCamera(50,W/H,0.1,60);
const OF=buildOffice(scene);

// characters
const mara=makeMara(),bolt=makeBolt(),nix=makeNix(),moth=makeMoth();
const chars={mara,bolt,nix,moth};
const HOME={mara:[-4.7,-3.3,0.9],bolt:[-2.4,-3.3,0.9],nix:[2.4,-3.3,-0.9],moth:[4.7,-3.3,-0.9]};
for(const k in chars){const c=chars[k];scene.add(c.root);c.base=JSON.parse(JSON.stringify(c.face));c.name=k;}

// props: ticket
const tkCanvas=document.createElement('canvas');tkCanvas.width=400;tkCanvas.height=280;
const tkx=tkCanvas.getContext('2d');
function paintTicket(stamped){
  tkx.fillStyle='#ffe27a';tkx.fillRect(0,0,400,280);tkx.strokeStyle='#1b1226';tkx.lineWidth=10;tkx.strokeRect(5,5,390,270);
  tkx.fillStyle='#1b1226';tkx.font='bold 34px InterB, sans-serif';tkx.fillText('TICKET #1',28,66);tkx.font='bold 44px InterB, sans-serif';tkx.fillText('Ship the',28,140);tkx.fillText('login page',28,196);
  tkx.fillStyle='rgba(27,18,38,.35)';tkx.fillRect(28,226,250,10);
  if(stamped){tkx.save();tkx.translate(270,195);tkx.rotate(-0.28);tkx.strokeStyle='#18a05a';tkx.fillStyle='#18a05a';tkx.lineWidth=9;tkx.strokeRect(-95,-42,190,84);tkx.font='900 62px Archivo Black, sans-serif';tkx.textAlign='center';tkx.fillText('PASS',0,22);tkx.restore();}
}
paintTicket(false);
const tkTex=new THREE.CanvasTexture(tkCanvas);tkTex.colorSpace=THREE.SRGBColorSpace;
const ticket=new THREE.Group();scene.add(ticket);
const tkMesh=new THREE.Mesh(new THREE.BoxGeometry(0.56,0.4,0.03),toon(0xffe27a));ticket.add(tkMesh);
const tkFace=new THREE.Mesh(new THREE.PlaneGeometry(0.56,0.4),new THREE.MeshBasicMaterial({map:tkTex}));tkFace.position.z=0.017;ticket.add(tkFace);
const tkBack=new THREE.Mesh(new THREE.PlaneGeometry(0.56,0.4),new THREE.MeshBasicMaterial({color:0xffd24a}));tkBack.position.z=-0.017;tkBack.rotation.y=Math.PI;ticket.add(tkBack);
let stampedState=false;
ticket.visible=false;

// red button + sign
const btn=new THREE.Group();btn.position.set(-1.75,0.98,-3.75);scene.add(btn);
const ped=M(new THREE.CylinderGeometry(0.34,0.38,0.14,24),0x2a2038);ped.position.y=0.07;btn.add(ped);
const cap=M(new THREE.CylinderGeometry(0.25,0.27,0.14,24),0xe0352f);cap.position.y=0.21;btn.add(cap);
const capTop=new THREE.Mesh(new THREE.CircleGeometry(0.17,24),new THREE.MeshBasicMaterial({color:0xff6a5a}));capTop.rotation.x=-Math.PI/2;capTop.position.y=0.285;btn.add(capTop);
const signC=document.createElement('canvas');signC.width=512;signC.height=160;const sx=signC.getContext('2d');
sx.fillStyle='#fffaf0';sx.fillRect(0,0,512,160);sx.strokeStyle='#e0352f';sx.lineWidth=10;sx.strokeRect(5,5,502,150);sx.fillStyle='#e0352f';sx.font='bold 40px InterB';sx.fillText('DO NOT PRESS',60,64);sx.fillStyle='#1b1226';sx.font='bold 46px monospace';sx.fillText('npm install',70,122);
const signT=new THREE.CanvasTexture(signC);signT.colorSpace=THREE.SRGBColorSpace;
const sign=new THREE.Mesh(new THREE.PlaneGeometry(0.8,0.25),new THREE.MeshBasicMaterial({map:signT}));sign.position.set(0,0.32,0.5);sign.rotation.x=-0.45;btn.add(sign);
const btnGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:OF.glowTex,color:0xff5040,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0.0}));btnGlow.scale.set(2.6,2.6,1);btnGlow.position.y=0.4;btn.add(btnGlow);

// confetti
const NCON=90;const conf=new THREE.InstancedMesh(new THREE.BoxGeometry(0.08,0.14,0.02),new THREE.MeshBasicMaterial({color:0xffffff}),NCON);scene.add(conf);
const confData=[];const RC=rnd(31);const palette=[0xff6a96,0xffe27a,0x7be0a0,0x8ab4ff,0xff9f5a];
for(let i=0;i<NCON;i++){confData.push({v:[(RC()-0.5)*4.5,3.5+RC()*3.2,(RC()-0.2)*2.4],r:[RC()*6,RC()*6,RC()*6],rs:[RC()*9,RC()*9,RC()*9],c:new THREE.Color(palette[i%5])});conf.setColorAt(i,confData[i].c);}
// sparks
const NSP=40;const sparkTex=OF.glowTex;const sparks=[];
for(let i=0;i<NSP;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:sparkTex,color:0xffd060,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.visible=false;scene.add(s);sparks.push(s);}
const RS=rnd(55);const sparkSeeds=[];for(let i=0;i<NSP;i++)sparkSeeds.push([RS(),RS(),RS(),RS()]);
const shock=new THREE.Mesh(new THREE.RingGeometry(0.9,1.0,48),new THREE.MeshBasicMaterial({color:0xfff2b0,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));scene.add(shock);

// DOM overlay system
const capsEl=document.getElementById('caps');
const el={};
function mk(id,cls,html,css){const d=document.createElement('div');d.className=cls;d.id=id;d.innerHTML=html;Object.assign(d.style,css||{});capsEl.appendChild(d);el[id]=d;return d;}
const big=(id,html,css)=>mk(id,'cap',html,Object.assign({fontSize:'104px',lineHeight:'1.08',left:'0',width:'1920px'},css));
big('h1','How much <span style="color:#ffe27a">rent</span> does<br>my engineering team pay?',{top:'380px',textShadow:'0 8px 0 #1b1226,0 0 40px rgba(0,0,0,.6)'});
big('h2','$0.',{fontSize:'340px',top:'70px',color:'#ffe27a',textShadow:'0 14px 0 #1b1226'});
big('h2b','They live on my laptop.',{fontSize:'84px',top:'800px',textShadow:'0 7px 0 #1b1226'});
const nameCard=(id,name,role,col)=>{const d=mk(id,'cap',`<div style="font-size:120px;line-height:1;color:${col};text-shadow:0 9px 0 #1b1226">${name}</div><div class="pill" style="position:relative;display:inline-block;opacity:1;margin-top:20px">${role}</div>`,{left:'0px',top:'800px',textAlign:'center',width:'1920px'});return d;};
nameCard('n_mara','Mara','plans the work','#ff8a66');nameCard('n_bolt','Bolt','builds it','#5fe3d3');nameCard('n_nix','Nix','reviews it','#d7dbe4');nameCard('n_moth','Moth','keeps the record','#ffb3cf');
big('c1','Every handoff<br>on the record.',{top:'110px',fontSize:'88px',textShadow:'0 7px 0 #1b1226'});
big('c2','Nothing ships until<br>review says pass.',{top:'110px',fontSize:'88px',textShadow:'0 7px 0 #1b1226'});
big('c3','You keep the say-so.',{top:'880px',fontSize:'84px',textShadow:'0 7px 0 #1b1226'});
big('t1','Skye',{fontSize:'210px',top:'10px',textShadow:'0 14px 0 #1b1226,0 0 60px rgba(255,200,120,.4)'});
big('t2','An engineering team of coding agents,<br>on your machine.',{fontSize:'56px',top:'225px',textShadow:'0 6px 0 #1b1226'});
big('e1','Free and open source',{fontSize:'92px',top:'90px',textShadow:'0 8px 0 #1b1226'});
big('e2','github.com/sankhya-ai/Skye',{fontSize:'70px',top:'230px',color:'#ffe27a',textShadow:'0 7px 0 #1b1226'});
const card=document.getElementById('card'),cursor=document.getElementById('cursor'),flash=document.getElementById('flash'),fade=document.getElementById('fade');
function setCap(id,t,t0,t1,o={}){const e=el[id];const inn=o.inDur??0.28,out=o.outDur??0.2;
  if(t<t0||t>t1){e.style.opacity=0;return;}
  const u=clamp((t-t0)/inn);const v=clamp((t1-t)/out);
  const sc=lerp(o.from??1.35,1,easeOutBack(u));
  const fadeO=Math.min(clamp(u*3),sm(v));
  const yo=(1-sm(v))*-60;
  e.style.opacity=fadeO;e.style.transform=`translateY(${yo}px) scale(${sc}) rotate(${(1-u)*(o.rot??-2)}deg)`;}

const ev={};

// ---------- camera
function camAt(t){
  const shots=[
   [0,2.4,[0,1.65,6.4],[0,1.65,4.6],[0,1.7,3.2],[0,1.7,3.2],44,44],
   [2.4,3.6,[0,1.65,4.6],[0,1.8,2.7],[0,1.7,3.2],[0,1.6,-3],44,58],
   [3.6,6.4,[0,1.8,2.7],[0,1.85,2.3],[0,1.6,-3],[0,1.6,-3.4],58,56],
   [6.4,7.6,[-4.5,1.85,0.3],[-4.4,1.85,-0.1],[-4.5,1.85,-3.3],[-4.5,1.85,-3.3],36,34],
   [7.6,8.8,[-2.3,1.7,0.2],[-2.3,1.7,-0.2],[-2.3,1.7,-3.3],[-2.3,1.7,-3.3],38,36],
   [8.8,10.0,[2.2,1.85,0.3],[2.2,1.85,-0.1],[2.2,1.85,-3.3],[2.2,1.85,-3.3],38,35],
   [10.0,11.2,[4.5,1.55,0.0],[4.5,1.55,-0.4],[4.6,1.55,-3.3],[4.6,1.55,-3.3],36,34],
   [11.2,13.0,[-1.0,1.6,0.2],[-1.2,1.55,-0.2],[-3.0,1.5,-3.4],[-3.2,1.5,-3.4],46,42],
   [13.0,15.0,[-0.8,1.7,1.4],[-1.0,1.65,1.0],[-2.0,1.4,-3.4],[-1.7,1.4,-3.4],48,44],
   [15.0,18.0,[0.2,1.5,0.4],[-0.2,1.5,0.3],[-1.2,1.4,-3.4],[-1.2,1.4,-3.4],42,42],
   [18.0,19.3,[0.4,1.7,0.2],[0.6,1.7,-0.2],[0.2,1.5,-3.4],[0.6,1.5,-3.4],42,38],
   [19.3,22.0,[0.8,1.8,0.8],[0.0,2.0,2.2],[0.6,1.6,-3.4],[0.0,1.8,-3.4],42,46],
   [22.0,31.6,[0.0,1.8,2.5],[0.0,1.8,2.1],[0.0,2.3,-3.3],[0.0,2.3,-3.3],50,48],
  ];
  for(const s of shots){
    if(t<=s[1]||s===shots[shots.length-1]){
      const u=clamp((t-s[0])/(s[1]-s[0]));const e=u;
      const L=(a,b)=>a.map((v,i)=>lerp(v,b[i],e));
      const p=L(s[2],s[3]),l=L(s[4],s[5]);const f=lerp(s[6],s[7],e);
      return {p,l,f};
    }
  }
}

// ---------- screens
const codeCols=['#ff8ab4','#7be0a0','#8ab4ff','#ffe27a','#c9a0ff'];
function drawScreen(i,t,busy=1){
  const sc=OF.screens[i];const x=sc.x;x.fillStyle='#14102a';x.fillRect(0,0,256,160);
  const R=rnd(i*13+Math.floor(t*4*busy)+1);
  for(let r=0;r<11;r++){const y=10+r*13;const ind=(Math.floor(R()*3))*14;let xx=10+ind;const n=1+Math.floor(R()*3);for(let k=0;k<n;k++){const w=14+R()*54;x.fillStyle=codeCols[Math.floor(R()*5)];x.fillRect(xx,y,w,6);xx+=w+6;}}
  sc.t.needsUpdate=true;
}

// ---------- frame
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const tmp=new THREE.Vector3();
function resetChar(c){
  Object.assign(c.face,JSON.parse(JSON.stringify(c.base)));c.face.look=[0,0];
  c.arms.forEach(a=>{a.piv.rotation.set(0,0,a.s*0.18);});
  c.legs.forEach(l=>l.rotation.set(0,0,0));
  c.hips.position.y=c.legLen;c.hips.rotation.set(0,0,0);c.body.rotation.set(0,0,0);c.body.scale.set(1,1,1);c.body.position.set(0,0,0);
  c.head.rotation.set(0,0,0);c.root.scale.set(1,1,1);
}
function place(c,x,z,yaw,y=0){c.root.position.set(x,y,z);c.root.rotation.y=yaw;}
function happy(c,a=1){c.face.smile=lerp(c.face.smile,0.95,a);c.face.open=lerp(c.face.open,0.55,a);c.face.browY=lerp(c.face.browY,0.8,a);c.face.blush=Math.max(c.face.blush,0.35*a);}
function talk(c,t,a=1){c.face.open=Math.max(c.face.open,a*(0.25+0.3*Math.abs(Math.sin(t*13+c.o.seed))));}

function frame(t){
  // lighting exposure
  const lk=kf(t,[[0,0.38],[1.9,0.42],[2.6,1.0]]);
  const L=OF.lights;L.hemi.intensity=1.0*lk;L.key.intensity=1.5*lk;L.warm1.intensity=40*lk;L.warm2.intensity=40*lk;L.fill.intensity=22*lk;
  OF.bulbs.forEach((b,i)=>{b.material.color.setScalar(1);});
  scene.background.setRGB(0.05*lk+0.02,0.03*lk+0.02,0.09*lk+0.04);
  // door
  const dopen=kf(t,[[1.9,0],[2.8,1]]);
  OF.door.rotation.y=sm(dopen)*1.75;
  OF.spill.material.opacity=kf(t,[[0,0.35],[1.9,0.55],[2.6,0.0]]);
  // screens
  for(let i=0;i<4;i++)drawScreen(i,t,i===1?2:1);
  // dust
  OF.dust.forEach(s=>{const u=s.userData;s.position.set(u.x+Math.sin(t*u.sp+u.ph)*0.3,u.y+Math.sin(t*u.sp*1.3+u.ph)*0.2,u.z);});
  // city twinkle skipped
  for(const k in chars){resetChar(chars[k]);}
  const camp=cam.position;
  const cc=camAt(t);cam.position.set(...cc.p);cam.fov=cc.f;cam.lookAt(...cc.l);cam.updateProjectionMatrix();
  // shake
  let shake=0;for(const h of[[19.6,0.9],[17.2,0.3],[12.5,0.15],[13.3,0.12]]){const d=t-h[0];if(d>=0&&d<0.5)shake+=h[1]*Math.exp(-d*9)*Math.sin(d*70);}
  cam.position.x+=shake*0.05;cam.position.y+=shake*0.035;cam.lookAt(...cc.l);
  const camV=cam.position.clone();
  // handheld drift
  cam.position.y+=Math.sin(t*1.3)*0.01;

  // ===== characters
  const wake=t>=4.9; // they notice camera
  // MARA
  {const c=mara;let [x,z,yaw]=HOME.mara;const aw=kf(t,[[4.7,0],[5.2,1]]);
   yaw=lerp(yaw,0.15,aw);
   place(c,x,z,yaw);
   c.face.look=[0,0];
   // working: look at monitor, point at it
   const work=1-aw;
   lookAt(c,V(-3.7,1.5,-4.3),work*0.9);
   c.arms[1].piv.rotation.x=-1.3*work-0.0;c.arms[1].piv.rotation.z=0.5*work+0.18*(1-work);
   c.arms[0].piv.rotation.x=-0.3*work;
   c.face.browY=0.2;
   if(t>=4.9&&t<6.4){lookAt(c,camV,1);c.face.smile=0.8;c.face.browR=0.9;c.arms[1].piv.rotation.set(-2.7*kf(t,[[4.9,0],[5.2,1]]),0,0.4);}
   // intro 6.4-7.6: point at camera + wink
   if(t>=6.4&&t<7.7){const u=t-6.4;lookAt(c,camV,1);c.face.smile=0.95;c.face.open=0.2+0.2*Math.sin(u*10);c.face.lidR=kf(t,[[6.8,0],[6.9,1],[7.15,1],[7.25,0]]);c.face.browL=0.8;
     c.arms[1].piv.rotation.set(-1.45,0,0.25);const pop=1+0.05*Math.sin(u*14)*Math.exp(-u*3);c.body.scale.set(pop,pop,pop);c.body.rotation.z=Math.sin(u*5)*0.04;}
   // 7.7-11.2 idle looking at camera
   if(t>=7.7&&t<11.2){lookAt(c,camV,1);c.face.smile=0.6;c.arms[1].piv.rotation.set(-0.5,0,0.5);c.arms[1].piv.rotation.x=-0.5+Math.sin(t*3)*0.1;}
   // toss ticket 11.2-11.9
   if(t>=11.2&&t<22){place(c,x,z,kf(t,[[11.0,0.15],[11.4,0.9]]));lookAt(c,V(-2.7,1.8,-3.3),0.8);
     c.arms[1].piv.rotation.set(-1.0+kf(t,[[11.2,0],[11.5,-1.0]]),0,0.3);c.face.smile=0.8;
     if(t>13.3)lookAt(c,V(-1.7,1.5,-3.7),0.8);
     if(t>=17.5&&t<22){lookAt(c,camV,1);happy(c,sm((t-17.5)*2));}
   }
   // cheer 19.8+
   if(t>=19.8){happy(c,1);const a=kf(t,[[19.8,0],[20.0,1]]);c.arms[0].piv.rotation.set(0,0,a*2.6);c.arms[1].piv.rotation.set(0,0,-a*2.6);c.root.position.y=Math.max(0,Math.sin((t-19.8)*9))*0.12*(t<22?1:0);}
   if(t>=22){const ux=kf(t,[[22,x],[23.4,-2.45]]),uz=kf(t,[[22,z],[23.4,-3.0]]);place(c,ux,uz,kf(t,[[22,0.8],[23.4,0.1]]));const wk=(t<23.4)?1:0;walkPose(c,t*9,wk);}
   if(t>=23.4){happy(c,1);lookAt(c,camV,1);const sw=Math.sin((t-23.4)*3.0);c.body.rotation.z=sw*0.06;c.arms[0].piv.rotation.z=1.0;c.arms[1].piv.rotation.z=-0.5;if(t>=27.6){c.arms[1].piv.rotation.set(0,0,-2.5+Math.sin(t*10)*0.3);}}
  }
  // BOLT
  {const c=bolt;let [x,z,yaw]=HOME.bolt;place(c,x,z,yaw);
   const aw=kf(t,[[4.8,0],[5.2,1]]);
   yaw=lerp(yaw,0.2,aw);place(c,x,z,yaw);
   lookAt(c,V(-1.3,1.5,-4.5),(1-aw)*0.9);
   // typing furiously
   const ty=(1-aw);
   c.arms[0].piv.rotation.set(-1.2*ty+(-0.1)*aw,0,0.1);c.arms[1].piv.rotation.set(-1.2*ty,0,0.1);
   c.arms[0].piv.rotation.x+=Math.sin(t*22)*0.25*ty;c.arms[1].piv.rotation.x+=Math.cos(t*19)*0.25*ty;
   c.face.smile=0.8;c.face.open=0.4*ty;c.body.position.y=Math.abs(Math.sin(t*11))*0.02*ty;
   if(t>=4.8&&t<7.6){lookAt(c,camV,1);happy(c,1);c.arms[0].piv.rotation.set(-3.0*kf(t,[[4.9,0],[5.1,1]])+Math.sin(t*14)*0.3*kf(t,[[5.1,0],[5.2,1]]),0,0.3);}
   if(t>=7.6&&t<11.2){const u=t-7.6;lookAt(c,camV,1);
     // goggles clunk down at 8.0, wrench flex, laugh
     c.goggles.position.y=kf(t,[[7.9,c.hr*0.5],[8.0,c.hr*0.1]]);c.goggles.position.z=kf(t,[[7.9,c.hr*0.85],[8.0,c.hr*1.0]]);c.goggles.rotation.x=kf(t,[[7.9,0],[8.0,0.2]]);
     if(t>8.0)happy(c,1);c.face.open=0.4+0.5*Math.abs(Math.sin(u*12))*(t>8.1?1:0);c.face.lid=kf(t,[[7.9,0],[8.0,0.2]]);
     c.arms[0].piv.rotation.set(-2.6+Math.sin(t*10)*0.15,0,0.6);c.body.scale.set(1+0.04*Math.sin(u*16)*Math.exp(-u*1.5),1,1);
     c.lampGlow.material.color.setScalar(1);}
   if(t>=11.2&&t<22){place(c,x,z,kf(t,[[11,0.2],[11.7,0.95]]));
     const catchT=kf(t,[[11.55,0],[11.7,1],[12.0,0]]);
     lookAt(c,t<11.7?V(-5.2,2,-3.3):V(-1.9,1.2,-3.7),0.9);
     c.arms[0].piv.rotation.set(-1.4*catchT-0.5*(t>12.1?1:0),0,0.2);c.arms[1].piv.rotation.set(-1.3*catchT,0,0.2);
     // reading the ticket, surprise then glee
     c.face.open=0.2;c.face.smile=0.9;
     // build: hammer swings 12.2-13.4
     if(t>=12.1&&t<13.5){const hs=Math.sin((t-12.1)*14);c.arms[1].piv.rotation.set(-1.2+hs*0.8,0,0.3);c.arms[0].piv.rotation.set(-1.0,0,0.3);happy(c,0.8);c.body.scale.y=1+0.02*hs;}
     if(t>=13.5&&t<14.4){const u=sm((t-13.5)/0.5);lookAt(c,V(-1.75,1.0,-3.75),1);c.face.browY=0.6;c.face.smile=0.5;c.face.open=0.1;c.face.tilt=0.6*u;c.face.lid=0.25*u;c.arms[1].piv.rotation.set(-1.0-0.7*u,0,0.1);c.body.rotation.x=0.18*u;c.body.position.z=0.08*u;
       c.arms[0].piv.rotation.set(-0.2,0,0.2);}
     if(t>=14.4&&t<15.2){const u=(t-14.4)/0.8;lookAt(c,V(-1.75,1.0,-3.75),1);c.arms[1].piv.rotation.set(-1.7,0,0.1);c.face.tilt=0.6;c.face.lid=0.25;c.face.smile=0.6;c.body.rotation.x=0.22;c.body.position.z=0.1;
       if(t>14.7){lookAt(c,V(-0.9,1.9,-3.3),1);c.face.tilt=-0.5;c.face.browY=0.9;c.face.open=0.45;c.face.lid=0;c.face.smile=-0.3;c.body.rotation.x=-0.1;c.arms[1].piv.rotation.set(-0.4,0,0.3);}}
     if(t>=15.2&&t<16.8){const u=t-15.2;lookAt(c,V(-0.9,1.9,-3.3),0.8);c.face.tilt=-0.7;c.face.browY=0.9;c.face.open=0.15;c.face.smile=-0.6;c.face.lid=0.0;c.face.blush=0.5;c.arms[0].piv.rotation.set(-0.6,0,0.2);c.arms[1].piv.rotation.set(-0.9,0,-0.6);c.body.rotation.z=Math.sin(u*3)*0.03;
       // puppy eyes: big pupils shrink look up
       c.face.look=[0,0.7];}
     if(t>=16.8&&t<17.5){const u=(t-16.8)/0.7;lookAt(c,camV,0.8);c.face.smile=lerp(-0.6,0.95,sm(u*2));c.face.tilt=lerp(-0.7,0,sm(u*2));c.face.open=lerp(0.1,0.6,sm(u*2));c.arms[1].piv.rotation.set(-1.7*sm(u),0,0.1);c.body.rotation.x=0.1*sm(u);}
     if(t>=17.5&&t<17.8){lookAt(c,V(-1.75,1.1,-3.75),1);c.arms[1].piv.rotation.set(-1.9,0,0.1);c.body.rotation.x=0.3;c.face.smile=0.95;c.face.open=0.4;}
     if(t>=17.8&&t<19.8){const u=t-17.8;c.body.rotation.x=0.0;lookAt(c,camV,1);happy(c,1);const j=Math.max(0,Math.sin(u*10))*0.18*(u<0.8?1:0);c.root.position.y=j;c.arms[0].piv.rotation.set(0,0,2.2);c.arms[1].piv.rotation.set(0,0,-2.2);}
     if(t>=19.8&&t<22){happy(c,1);lookAt(c,camV,1);const j=Math.max(0,Math.sin((t-19.8)*9))*0.2;c.root.position.y=j;c.arms[0].piv.rotation.set(0,0,2.6);c.arms[1].piv.rotation.set(0,0,-2.6);}
   }
   if(t>=22){const ux=kf(t,[[22,x],[23.2,-0.85]]),uz=kf(t,[[22,z],[23.2,-3.0]]);place(c,ux,uz,kf(t,[[22,0.95],[23.2,0.1]]));walkPose(c,t*11,t<23.2?1:0);
     if(t>=23.2){happy(c,1);lookAt(c,camV,1);const sw=Math.sin((t-23.2)*3.0+1);c.body.rotation.z=sw*0.06;c.arms[1].piv.rotation.z=-0.9;c.arms[0].piv.rotation.z=0.4;if(t>=27.6){c.arms[0].piv.rotation.set(0,0,2.5+Math.sin(t*10+1)*0.3);}}}
  }
  // NIX
  {const c=nix;let [x,z,yaw]=HOME.nix;place(c,x,z,yaw);
   const aw=kf(t,[[4.9,0],[5.4,1]]);yaw=lerp(yaw,-0.15,aw);place(c,x,z,yaw);
   lookAt(c,V(1.3,1.5,-4.5),(1-aw)*0.7);
   c.face.tilt=0.2;c.face.browY=-0.3;
   c.arms[0].piv.rotation.set(-0.8*(1-aw),0,0.15);c.arms[1].piv.rotation.set(-0.9*(1-aw),0,0.15);
   if(t>=4.9&&t<8.8){lookAt(c,camV,1);c.face.lid=0.5;c.face.browL=0.9;c.face.browR=-0.4;c.face.smile=0.0;c.arms[1].piv.rotation.set(-0.3,0,0.3);}
   if(t>=8.8&&t<11.2){const u=t-8.8;lookAt(c,camV,1);
     c.face.lid=kf(t,[[8.8,0.5],[9.3,0.35]]);c.face.browR=kf(t,[[9.2,-0.4],[9.5,1.0]]);c.face.browL=-0.4;c.face.smile=0.0;
     const up=kf(t,[[9.0,0],[9.4,1],[9.55,1],[9.65,0.2],[10.2,0.2],[10.6,0]]);
     c.arms[1].piv.rotation.set(-1.9*up-0.4*(1-up),0,0.3);
     if(t>9.6&&t<10.0){c.face.smile=0.15;}
     c.body.position.y=-0.04*kf(t,[[9.55,0],[9.65,1],[9.9,0]]);c.face.blush=0.3;if(t>10.3){c.face.smile=0.35;c.face.browL=0.5;}}
   if(t>=11.2&&t<12.6){lookAt(c,V(-1.0,1.9,-3.3),1);c.face.lid=0.5;c.face.browL=0.8;c.arms[1].piv.rotation.set(-0.6,0,0.2);}
   if(t>=12.6&&t<14.5){const u=(t-12.6)/1.9;const px=lerp(x,-0.55,sm(u));const wp=u<1?1:0;place(c,px,z+(-0.0)*u,kf(t,[[12.5,-0.15],[12.9,-1.35]]));walkPose(c,t*12,u<0.97?1:0);
     lookAt(c,V(-1.75,1.3,-3.7),0.9);c.face.lid=0.45;c.face.tilt=0.5;c.face.browY=-0.2;c.face.smile=-0.2;
     c.arms[0].piv.rotation.x=-Math.sin(t*12)*0.6;c.arms[1].piv.rotation.x=Math.sin(t*12)*0.6;}
   if(t>=14.5&&t<17.5){place(c,-0.55,z,kf(t,[[14.4,-1.35],[14.8,-0.55]]));const u=t-14.5;
     lookAt(c,V(-1.75,1.1,-3.75),0.9);if(t>16.3)lookAt(c,camV,0.9);
     // palm out stop
     const stop=kf(t,[[14.6,0],[14.85,1]]);
     c.arms[1].piv.rotation.set(-1.55*stop,0,-0.2*stop);c.arms[1].piv.rotation.y=0;
     c.face.lid=0.4;c.face.tilt=0.7;c.face.browY=-0.3;c.face.smile=-0.2;
     if(t>=15.4){c.arms[0].piv.rotation.set(-0.7,0,-0.9);c.arms[0].piv.rotation.z=-0.9;}
     c.body.rotation.x=-0.05;
     if(t>=16.9){c.arms[1].piv.rotation.set(lerp(-1.55,-0.3,sm((t-16.9)*3)),0,0.2);c.face.smile=0.3;c.face.tilt=0.0;c.face.browY=0.3;c.head.rotation.x+=0.1*Math.sin((t-16.9)*8)*Math.exp(-(t-16.9)*3);}
   }
   if(t>=17.5&&t<22){place(c,kf(t,[[17.5,-0.55],[18.4,0.5]]),z,kf(t,[[17.5,-0.5],[18.2,0.0]]));walkPose(c,t*10,t<18.4?1:0);
     const stampT=kf(t,[[18.4,0],[19.15,0],[19.3,1],[19.55,1],[19.9,0]]);
     if(t>=18.4){lookAt(c,V(0.5,1.2,-3.4),0.9);c.arms[1].piv.rotation.set(lerp(-0.4,-2.3,sm(kf(t,[[18.6,0],[19.1,1]])))+stampT*0.9,0,0.0);c.face.lid=0.25;c.face.tilt=0.6;c.face.browY=0.1;}
     if(t>=19.35){happy(c,sm((t-19.35)*3));c.face.tilt=0;c.face.lid=0;lookAt(c,camV,1);c.arms[0].piv.rotation.set(0,0,2.4*sm((t-19.5)*3));}
     if(t>=19.9){c.arms[1].piv.rotation.set(-0.5,0,-0.6);}
   }
   if(t>=22){const ux=kf(t,[[22,0.5],[23.1,0.85]]),uz=kf(t,[[22,z],[23.1,-3.0]]);place(c,ux,uz,kf(t,[[22,0.0],[23.1,-0.1]]));walkPose(c,t*10,t<23.1?1:0);
     if(t>=23.1){c.face.lid=0.12;c.face.smile=0.8;c.face.blush=0.35;lookAt(c,camV,1);const sw=Math.sin((t-23.1)*3.0+2);c.body.rotation.z=sw*0.05;c.arms[0].piv.rotation.z=0.5;c.arms[1].piv.rotation.set(-0.3,0,-1.0);if(t>=27.7){c.arms[1].piv.rotation.set(0,0,-2.3+Math.sin(t*9)*0.25);c.face.smile=0.9;}}}
  }
  // MOTH
  {const c=moth;let [x,z,yaw]=HOME.moth;place(c,x,z,yaw);
   const aw=kf(t,[[5.0,0],[5.5,1]]);yaw=lerp(yaw,-0.2,aw);place(c,x,z,yaw);
   lookAt(c,V(3.7,1.5,-4.4),(1-aw)*0.9);
   c.arms[0].piv.rotation.set(-1.0,0,-0.4);c.arms[1].piv.rotation.set(-1.0,0,0.4);
   c.arms[1].piv.rotation.x=-1.1+Math.sin(t*9)*0.12*(1-aw); // writing
   c.face.smile=0.5;
   if(t>=5.0&&t<10.0){lookAt(c,camV,1);const w=kf(t,[[5.0,0],[5.3,1]]);c.arms[0].piv.rotation.set(-1.0,0,-0.4);c.arms[1].piv.rotation.set(-1.0,0,0.4);c.face.smile=0.8;c.face.blush=0.5;c.face.look=[c.face.look[0],c.face.look[1]];}
   if(t>=10.0&&t<11.2){const u=t-10.0;lookAt(c,camV,1);
     // peek: notebook up covering lower face then lowers; shy wave
     const hide=kf(t,[[10.0,0.4],[10.3,1],[10.7,1],[10.95,0]]);
     c.notebook.position.y=c.topY*0.5+0.1+0.18*hide;c.notebook.position.z=c.r+0.32-0.0;
     c.face.smile=0.9;c.face.blush=0.7;c.face.browY=0.7;c.face.look=[c.face.look[0],0.2];
     c.arms[1].piv.rotation.set(-2.7*kf(t,[[10.7,0],[10.9,1]])+(-1.0)*(1-kf(t,[[10.7,0],[10.9,1]])),0,0.4);
     if(t>10.9){c.arms[1].piv.rotation.z=0.4+Math.sin(t*16)*0.35;c.face.open=0.4;}}
   if(t>=11.2&&t<22){place(c,x,z,-0.2);lookAt(c,V(-1.0,1.7,-3.3),0.8);c.face.smile=0.6;
     if(t>=11.2)c.arms[1].piv.rotation.x=-1.1+Math.sin(t*10)*0.15;
     if(t>=15.0&&t<17.5){c.face.open=0.2;c.face.browY=0.6;lookAt(c,V(-1.4,1.8,-3.5),1);}
     if(t>=19.3){happy(c,1);lookAt(c,camV,1);c.arms[0].piv.rotation.set(0,0,-2.4);c.root.position.y=Math.max(0,Math.sin((t-19.3)*10))*0.1;}
   }
   if(t>=22){const ux=kf(t,[[22,x],[23.5,2.45]]),uz=kf(t,[[22,z],[23.5,-3.0]]);place(c,ux,uz,kf(t,[[22,-0.8],[23.5,-0.1]]));walkPose(c,t*13,t<23.5?1:0);
     if(t>=23.5){happy(c,1);lookAt(c,camV,1);const sw=Math.sin((t-23.5)*3.0+3);c.body.rotation.z=sw*0.07;c.arms[0].piv.rotation.set(-0.8,0,-0.3);c.arms[1].piv.rotation.set(-1.0,0,0.5);if(t>=27.8){c.arms[1].piv.rotation.set(0,0,2.5+Math.sin(t*10+2)*0.3);}}}
  }
  // pencil writing marks on notebook
  {const x=moth.nbCtx;const n=Math.floor(clamp((t-0)*3,0,80));x.strokeStyle='#4a3a72';x.lineWidth=3;
   if(t>19.5&&!moth.state.check){moth.state.check=true;x.strokeStyle='#18a05a';x.lineWidth=8;x.beginPath();x.moveTo(60,250);x.lineTo(100,285);x.lineTo(190,200);x.stroke();moth.nbTex.needsUpdate=true;}
   if(t<19.5&&moth.state.check){moth.state.check=false;x.fillStyle='#fff8e8';x.fillRect(0,0,256,320);x.strokeStyle='#bcd0ee';x.lineWidth=2;for(let y=40;y<320;y+=30){x.beginPath();x.moveTo(14,y);x.lineTo(242,y);x.stroke();}moth.nbTex.needsUpdate=true;}
  }
  // body idles + face apply
  for(const k in chars){const c=chars[k];idle(c,t,1);}
  // ===== ticket
  ticket.visible=false;
  const P=(a,b,u,h)=>{const p=V(lerp(a[0],b[0],u),lerp(a[1],b[1],u)+Math.sin(u*Math.PI)*h,lerp(a[2],b[2],u));return p;};
  if(t>=11.2&&t<12.2){ // Mara -> Bolt
    ticket.visible=true;const u=clamp((t-11.45)/0.3);const a=[-4.6,1.55,-2.9],b=[-2.35,1.55,-3.1];
    ticket.position.copy(P(a,b,u,0.5));ticket.rotation.set(0,0,u*9);
    if(t<11.45){ticket.position.set(-4.6,1.4,-2.8);ticket.rotation.set(0,0,0);ticket.scale.setScalar(0.6+0.4*sm((t-11.2)*4));}else ticket.scale.setScalar(1);
    if(t>=11.75){ticket.position.set(-2.35,1.6,-3.0);ticket.rotation.set(0,0,kf(t,[[11.75,0],[12.0,0.1]]));}
  }
  if(t>=12.2&&t<17.9){ticket.visible=true;ticket.scale.setScalar(1);ticket.position.set(-2.25,1.5+0.03*Math.sin(t*4),-3.0);ticket.rotation.set(0,0,0.1);if(t>=15.0)ticket.visible=true;}
  if(t>=17.9&&t<19.4){ // Bolt -> Nix
    ticket.visible=true;const u=clamp((t-18.0)/0.45);ticket.position.copy(P([-2.25,1.5,-3.0],[0.2,1.8,-3.1],u,0.7));ticket.rotation.set(0,0,u*12);ticket.scale.setScalar(1);if(u>=1){ticket.rotation.set(0,0,0.0);}
  }
  if(t>=19.4&&t<22.3){ticket.visible=true;ticket.position.set(0.28,1.45,-3.0);const pop=t>19.4?(1+0.35*Math.exp(-(t-19.4)*6)*Math.cos((t-19.4)*20)):1;ticket.scale.setScalar(pop);ticket.rotation.set(0,-0.2,0);
    ticket.position.set(0.35,1.0,-2.7);ticket.rotation.set(-0.35,0.0,0.0);ticket.scale.setScalar(pop*1.5);}
  if(t>=19.35&&!stampedState){stampedState=true;paintTicket(true);tkTex.needsUpdate=true;}
  if(t<19.35&&stampedState){stampedState=false;paintTicket(false);tkTex.needsUpdate=true;}
  // ===== button
  const press=kf(t,[[17.5,0],[17.7,1],[18.0,1],[18.2,0]]);cap.position.y=0.21-0.07*press;capTop.position.y=0.285-0.07*press;
  btnGlow.material.opacity=(t>=13.5&&t<17.5)?0.35+0.25*Math.sin(t*9):(t>=17.5&&t<18.4?0.9*(1-(t-17.5)/0.9):0);
  btnGlow.scale.setScalar(2.6+0.4*Math.sin(t*9));
  // ===== confetti
  if(t>=19.35&&t<24){const dt=t-19.35;conf.visible=true;const o=new THREE.Object3D();
    for(let i=0;i<NCON;i++){const d=confData[i];const px=0.3+d.v[0]*dt*0.55,py=0.9+d.v[1]*dt*0.8-5.0*dt*dt,pz=-3.0+d.v[2]*dt*0.4;const gp=Math.max(0.02,py);
      o.position.set(px,gp,pz);const fall=py<0.05?0:1;o.rotation.set(d.r[0]+d.rs[0]*dt*fall,d.r[1]+d.rs[1]*dt*fall,d.r[2]+d.rs[2]*dt*fall);o.scale.setScalar(dt>2.5?Math.max(0,1-(dt-2.5)*2):1);o.updateMatrix();conf.setMatrixAt(i,o.matrix);}
    conf.instanceMatrix.needsUpdate=true;
  } else conf.visible=false;
  // ===== sparks (Bolt hammering 12.1-13.5, button 17.5, stamp 19.3)
  const hits=[[12.3,-2.1,1.3,-3.0],[12.55,-2.1,1.3,-3.0],[12.8,-2.1,1.3,-3.0],[13.05,-2.1,1.3,-3.0],[13.3,-2.1,1.3,-3.0],[17.55,-1.75,1.3,-3.7],[19.35,0.4,1.1,-2.8]];
  let si=0;sparks.forEach(s=>s.visible=false);
  for(const h of hits){for(let k=0;k<5&&si<NSP;k++,si++){const sd=sparkSeeds[si];const dt=t-h[0];if(dt<0||dt>0.55){sparks[si].visible=false;continue;}
    const sp=sparks[si];sp.visible=true;const ang=sd[0]*6.28;const v=1.2+sd[1]*2.2;sp.position.set(h[1]+Math.cos(ang)*v*dt,h[2]+Math.abs(Math.sin(ang))*v*dt*1.2-3.0*dt*dt,h[3]+sd[2]*0.3);sp.scale.setScalar(0.22*(1-dt/0.55));sp.material.opacity=1-dt/0.55;}}
  // shock ring at stamp
  {const dt=t-19.32;shock.visible=dt>=0&&dt<0.5;if(shock.visible){shock.position.set(0.35,1.0,-2.7);shock.rotation.x=-1.2;shock.scale.setScalar(0.3+dt*5);shock.material.opacity=0.8*(1-dt/0.5);}}
  // faces last
  for(const k in chars)applyFace(chars[k],t);
  // overlays
  setCap('h1',t,0.25,2.25,{from:1.5});
  setCap('h2',t,3.0,5.3,{from:1.6});
  setCap('h2b',t,3.5,5.3,{from:1.2});
  setCap('n_mara',t,6.45,7.6,{from:1.25,rot:-4});setCap('n_bolt',t,7.65,8.8,{from:1.25,rot:-4});setCap('n_nix',t,8.85,10.0,{from:1.25,rot:-4});setCap('n_moth',t,10.05,11.2,{from:1.25,rot:-4});
  // name card positions: left side for chars at right of frame is fine
  
  setCap('c1',t,11.3,13.3,{from:1.2});
  setCap('c3',t,17.0,19.1,{from:1.15});
  setCap('c2',t,19.7,22.2,{from:1.2});
  setCap('t1',t,23.6,27.3,{from:1.5});setCap('t2',t,24.3,27.3,{from:1.15});
  setCap('e1',t,27.9,31.0,{from:1.2,outDur:0.1});setCap('e2',t,28.3,31.0,{from:1.15,outDur:0.1});
  // card
  const cin=kf(t,[[15.0,0],[15.4,1]]);const cout=kf(t,[[17.2,0],[17.7,1]]);
  card.style.opacity=(t>=15.0&&t<17.8)?String(clamp((t-15.0)*5)*(1-cout)):'0';
  card.style.transformOrigin='top left';card.style.transform=`translateY(${(1-easeOutBack(clamp((t-15.0)/0.45)))*-260}px) scale(${0.8*lerp(0.9,1,easeOutBack(clamp((t-15.0)/0.45)))}) rotate(${(1-clamp((t-15.0)/0.45))*3}deg)`;
  // cursor path
  const cx=kf(t,[[15.9,1900],[16.9,1560]]),cy=kf(t,[[15.9,1000],[16.9,515]]);
  const click=kf(t,[[17.0,0],[17.06,1],[17.2,0]]);
  cursor.style.opacity=(t>=15.9&&t<17.9)?'1':'0';cursor.style.left=cx+'px';cursor.style.top=cy+'px';cursor.style.transform=`scale(${1-0.2*click})`;
  document.getElementById('approve').style.transform=`translateY(${click*6}px)`;
  document.getElementById('approve').style.background=t>=17.0?'#4fd68a':'#7be0a0';
  // flashes
  let fl=0;for(const h of[[19.32,0.9],[17.5,0.45],[2.45,0.8]]){const d=t-h[0];if(d>=0&&d<0.35)fl=Math.max(fl,h[1]*(1-d/0.35));}
  flash.style.opacity=fl;
  // end card dim + fades
  const dim=kf(t,[[27.0,0],[27.7,0.72]]);
  const fo=kf(t,[[0,1],[0.3,0]]);const fadeA=Math.max(kf(t,[[30.5,0],[31.4,1]]),0);
  fade.style.opacity=Math.max(t<0.25?1-t/0.25:0,fadeA);
  document.getElementById('vig').style.background=`radial-gradient(ellipse at center,rgba(0,0,0,${dim*0.5}) 0%,rgba(10,4,20,${0.45+dim*0.4}) 100%)`;
  renderer.render(scene,cam);
}
window.renderFrame=async(t)=>{await document.fonts.ready;frame(t);return true;};
window.sceneReady=true;
