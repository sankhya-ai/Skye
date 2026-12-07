import * as THREE from 'three';
import {M,toon,basic,rnd,clamp} from './rig.js';

function canvasTex(w,h,draw,srgb=true){
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);
  const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return {t,c,x};
}
const B=(w,h,d,col,o)=>M(new THREE.BoxGeometry(w,h,d),col,o);

export function buildOffice(scene){
  const W={};
  const R=rnd(7);
  // floor
  const floorTex=canvasTex(1024,1024,(x,w,h)=>{
    x.fillStyle='#8a5a3c';x.fillRect(0,0,w,h);
    const pl=10;for(let i=0;i<pl;i++){const y=i*h/pl;
      for(let j=0;j<4;j++){const off=(i%2)*128+j*256,ww=256;x.fillStyle=`hsl(${22+R()*8},${40+R()*10}%,${32+R()*10}%)`;x.fillRect(off%1024,y,ww-3,h/pl-3);}}
  });
  floorTex.t.wrapS=floorTex.t.wrapT=THREE.RepeatWrapping;floorTex.t.repeat.set(3,3);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(22,24),toon(0xffffff,{map:floorTex.t}));
  floor.rotation.x=-Math.PI/2;floor.position.set(0,0,-4);floor.receiveShadow=true;scene.add(floor);
  // walls
  const wallMat=toon(0x5b3f78);
  const back=new THREE.Mesh(new THREE.PlaneGeometry(22,8),wallMat);back.position.set(0,4,-10.5);back.receiveShadow=true;scene.add(back);
  const left=new THREE.Mesh(new THREE.PlaneGeometry(24,8),toon(0x6a4a86));left.rotation.y=Math.PI/2;left.position.set(-9,4,-4);left.receiveShadow=true;scene.add(left);
  const right=new THREE.Mesh(new THREE.PlaneGeometry(24,8),toon(0x6a4a86));right.rotation.y=-Math.PI/2;right.position.set(9,4,-4);right.receiveShadow=true;scene.add(right);
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(22,24),toon(0x241a34));ceil.rotation.x=Math.PI/2;ceil.position.set(0,5.2,-4);scene.add(ceil);
  // window with night city
  const cityTex=canvasTex(1536,512,(x,w,h)=>{
    const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1b1544');g.addColorStop(0.55,'#6d3a86');g.addColorStop(1,'#f08a5d');x.fillStyle=g;x.fillRect(0,0,w,h);
    for(let i=0;i<90;i++){x.fillStyle=`rgba(255,255,255,${0.3+R()*0.6})`;x.fillRect(R()*w,R()*h*0.5,2,2);}
    x.fillStyle='#fff4d6';x.beginPath();x.arc(1180,110,46,0,7);x.fill();x.fillStyle='rgba(255,244,214,.18)';x.beginPath();x.arc(1180,110,90,0,7);x.fill();
    for(let layer=0;layer<3;layer++){
      const col=['#3a2a5e','#2b1f4a','#1b1330'][layer];x.fillStyle=col;
      let px=-20;while(px<w){const bw=50+R()*90,bh=80+layer*70+R()*140;x.fillRect(px,h-bh,bw,bh);
        if(layer>0){for(let wy=h-bh+14;wy<h-14;wy+=22)for(let wx=px+8;wx<px+bw-10;wx+=18){if(R()<0.38){x.fillStyle=R()<0.8?'#ffd98a':'#9fe6ff';x.fillRect(wx,wy,8,11);}}x.fillStyle=col;}
        px+=bw+R()*10;}
    }
  });
  const win=new THREE.Mesh(new THREE.PlaneGeometry(11,3.9),new THREE.MeshBasicMaterial({map:cityTex.t}));win.position.set(0,2.85,-10.45);scene.add(win);
  W.cityTex=cityTex;
  const frameM=toon(0x1b1228);
  const fr=(w,h,x,y)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,0.2),frameM);m.position.set(x,y,-10.35);scene.add(m)};
  fr(11.4,0.2,0,4.85);fr(11.4,0.2,0,0.85);fr(0.2,4.1,-5.6,2.85);fr(0.2,4.1,5.6,2.85);fr(0.12,4.1,-1.9,2.85);fr(0.12,4.1,1.9,2.85);
  // rug
  const rug=new THREE.Mesh(new THREE.CircleGeometry(4.2,48),toon(0xd9694a));rug.rotation.x=-Math.PI/2;rug.position.set(0,0.01,-4.4);rug.receiveShadow=true;scene.add(rug);
  const rug2=new THREE.Mesh(new THREE.RingGeometry(3.3,3.5,48),toon(0xffe27a));rug2.rotation.x=-Math.PI/2;rug2.position.set(0,0.02,-4.4);scene.add(rug2);
  // desks (long counter-style standing desks facing camera)
  const deskMat=0xe9c9a0;
  W.desks=[];W.screens=[];
  function desk(x,z,w=2.3){
    const g=new THREE.Group();g.position.set(x,0,z);
    const top=B(w,0.12,1.05,deskMat);top.position.y=0.92;g.add(top);
    const front=B(w-0.1,0.9,0.1,0x7b4f9e);front.position.set(0,0.46,0.42);g.add(front);
    for(const s of[-1,1]){const l=B(0.12,0.9,0.9,0x4a3260);l.position.set(s*(w/2-0.2),0.45,0);g.add(l);}
    // monitor (back to camera)
    const mon=B(1.15,0.7,0.07,0x2a2038);mon.position.set(0,1.42,-0.2);g.add(mon);
    const stand=B(0.1,0.35,0.1,0x2a2038);stand.position.set(0,1.1,-0.2);g.add(stand);
    const sc=canvasTex(256,160,(x,w,h)=>{x.fillStyle='#14102a';x.fillRect(0,0,w,h);});
    const scr=new THREE.Mesh(new THREE.PlaneGeometry(1.05,0.62),new THREE.MeshBasicMaterial({map:sc.t}));scr.position.set(0,1.42,-0.2+0.045);g.add(scr);
    W.screens.push(sc);
    const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:null,color:0x7a8cff,transparent:true,opacity:0.0}));
    scene.add(g);W.desks.push(g);return g;
  }
  desk(-3.7,-4.4);desk(-1.3,-4.6);desk(1.3,-4.6);desk(3.7,-4.4);
  // string lights
  const bulbs=[];
  const bm=new THREE.MeshBasicMaterial({color:0xffe2a0});
  for(let row=0;row<4;row++){
    const zz=-1.5-row*2.4;
    for(let i=0;i<18;i++){const x=-8+i*16/17;const sag=Math.sin(i/17*Math.PI)*0.55;const b=new THREE.Mesh(new THREE.SphereGeometry(0.07,8,6),bm);b.position.set(x,4.75-sag*0.0-0.0-sag*0.4,zz);scene.add(b);bulbs.push(b);}
  }
  W.bulbs=bulbs;
  // bokeh glow sprites for bulbs
  const glowTex=canvasTex(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,226,160,.9)');g.addColorStop(0.3,'rgba(255,210,130,.25)');g.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=g;x.fillRect(0,0,128,128);});
  W.glowTex=glowTex.t;
  const sm=new THREE.SpriteMaterial({map:glowTex.t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0.8});
  bulbs.forEach(b=>{const s=new THREE.Sprite(sm);s.scale.set(0.9,0.9,1);b.add(s);});
  // floor lamp (tall warm)
  function floorLamp(x,z){
    const g=new THREE.Group();g.position.set(x,0,z);
    const base=M(new THREE.CylinderGeometry(0.3,0.34,0.08,20),0x2a2038);base.position.y=0.04;g.add(base);
    const pole=M(new THREE.CylinderGeometry(0.03,0.03,2.2,8),0x2a2038);pole.position.y=1.1;g.add(pole);
    const sh=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.46,1.5,24,1,true),new THREE.MeshBasicMaterial({color:0xffc27a,side:THREE.DoubleSide}));sh.position.y=1.9;g.add(sh);
    const core=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.4,1.45,24),new THREE.MeshBasicMaterial({color:0xffd9a0}));core.position.y=1.9;g.add(core);
    const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex.t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0.7}));gl.scale.set(3.2,3.6,1);gl.position.y=1.9;g.add(gl);
    scene.add(g);
  }
  floorLamp(-7,-4.5);floorLamp(7.2,-5);
  // plants
  function plant(x,z,s=1,col=0x4aa86a){
    const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);
    const pot=M(new THREE.CylinderGeometry(0.28,0.2,0.4,16),0xd9694a);pot.position.y=0.2;g.add(pot);
    for(let i=0;i<9;i++){const a=i/9*Math.PI*2;const l=M(new THREE.SphereGeometry(0.2,12,8),col+((i%3)*0x050a05));l.scale.set(0.55,1.7,0.2);l.position.set(Math.cos(a)*0.14,0.8+(i%3)*0.12,Math.sin(a)*0.14);l.rotation.z=Math.cos(a)*0.5;l.rotation.x=-Math.sin(a)*0.5;g.add(l);}
    scene.add(g);return g;
  }
  W.plants=[plant(-7.8,-2.3,1.3),plant(7.8,-1.8,1.6),plant(-6.2,-7.5,1.1,0x3d9a8a),plant(6.4,-7.8,1.4)];
  // shelves on side walls
  function shelf(side,z,y){
    const g=new THREE.Group();g.position.set(side*8.7,y,z);
    const pl=B(0.5,0.08,2.6,0x3a2a4a);g.add(pl);
    const cols=[0xff9f5a,0x7be0a0,0xffe27a,0x8ab4ff,0xff8aa6];
    let zz=-1.1;for(let i=0;i<7;i++){const h=0.3+R()*0.3;const b=B(0.28,h,0.22,cols[i%5],{th:0.015});b.position.set(0,0.04+h/2,zz);g.add(b);zz+=0.3;}
    scene.add(g);
  }
  shelf(-1,-3,2.2);shelf(-1,-6,3.0);shelf(1,-3.5,2.4);shelf(1,-6.5,3.1);
  // whiteboard on back wall
  const wb=B(3.4,2.1,0.1,0xf7f2e8);wb.position.set(-6.5,2.4,-10.3);W.wb=wb;scene.add(wb);
  W.wbTex=canvasTex(512,320,(x,w,h)=>{x.fillStyle='#fbf8f1';x.fillRect(0,0,w,h);});
  const wbs=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.95),new THREE.MeshBasicMaterial({map:W.wbTex.t}));wbs.position.set(-6.5,2.4,-10.23);scene.add(wbs);
  // dust motes
  const dust=[];const dm=new THREE.SpriteMaterial({map:glowTex.t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0.35});
  for(let i=0;i<40;i++){const s=new THREE.Sprite(dm);s.scale.setScalar(0.09+R()*0.08);s.userData={x:-7+R()*14,y:0.6+R()*3.6,z:-9+R()*10,ph:R()*6.28,sp:0.2+R()*0.4};scene.add(s);dust.push(s);}
  W.dust=dust;
  // door + hallway
  const door=new THREE.Group();door.position.set(-0.9,0,3.2);scene.add(door);W.door=door;
  const panel=B(1.8,3.6,0.14,0x6b4a8a);panel.position.set(0.9,1.8,0);door.add(panel);
  const knob=M(new THREE.SphereGeometry(0.09,12,8),0xffd36a);knob.position.set(1.55,1.7,0.14);door.add(knob);
  const plate=B(0.7,0.28,0.03,0xffe27a,{th:0.01});plate.position.set(0.9,2.9,0.09);door.add(plate);
  // door frame + hall walls
  const df=(w,h,x,y)=>{const m=B(w,h,0.5,0x2b1d3c);m.position.set(x,y,3.2);scene.add(m)};
  df(0.25,3.9,-1.0,1.95);df(0.25,3.9,1.0,1.95);df(2.25,0.3,0,3.8);
  const hallWall=B(14,6,0.4,0x2b2040);hallWall.position.set(0,2.5,3.5);
  W.hallWallL=B(6,6,0.4,0x2b2040);W.hallWallL.position.set(-4.1,2.5,3.2);scene.add(W.hallWallL);
  W.hallWallR=B(6,6,0.4,0x2b2040);W.hallWallR.position.set(4.1,2.5,3.2);scene.add(W.hallWallR);
  const hallBack=new THREE.Mesh(new THREE.PlaneGeometry(14,7),toon(0x120c1c));hallBack.position.set(0,3,6.2);hallBack.rotation.y=Math.PI;scene.add(hallBack);
  // light spill sprite (door light)
  W.spill=new THREE.Mesh(new THREE.PlaneGeometry(1.8,3.6),new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0.0,depthWrite:false,blending:THREE.AdditiveBlending}));W.spill.position.set(0,1.8,3.1);scene.add(W.spill);
  // lights
  const hemi=new THREE.HemisphereLight(0xb9a8ff,0x7a4a3a,1.0);scene.add(hemi);
  const key=new THREE.DirectionalLight(0xfff0d8,1.6);key.position.set(3,8,6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);
  Object.assign(key.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:1,far:30});key.shadow.bias=-0.0006;key.shadow.normalBias=0.03;scene.add(key);
  const warm1=new THREE.PointLight(0xffa860,40,14,1.6);warm1.position.set(-6.5,2.4,-4);scene.add(warm1);
  const warm2=new THREE.PointLight(0xffa860,40,14,1.6);warm2.position.set(6.8,2.4,-5);scene.add(warm2);
  const fill=new THREE.PointLight(0x9fb0ff,22,16,1.5);fill.position.set(0,3.8,-9);scene.add(fill);
  W.lights={hemi,key,warm1,warm2,fill};
  return W;
}
