import * as THREE from 'three';
import {M,toon,basic,makeChar} from './rig.js';
const S=(r,w=24,h=16)=>new THREE.SphereGeometry(r,w,h);
const CYL=(a,b,h,s=16)=>new THREE.CylinderGeometry(a,b,h,s);
const dome=(r)=>new THREE.SphereGeometry(r,28,14,0,Math.PI*2,0,Math.PI/2);
const hairCap=(c,color,dy=0.12,dz=-0.16,sc=1.06)=>{
  const h=M(S(c.hr,32,22),color,{th:0.02});h.position.set(0,c.hr*dy,c.hr*dz);h.scale.set(sc,1.02,1.0);c.head.add(h);return h;
};

export function makeMara(){
  return makeChar({seed:1,leg:0.58,torso:0.62,r:0.27,hr:0.43,skin:0xe3a67c,shirt:0xe2603c,pants:0x2b2a4a,eye:0.26,eyeX:0.4,
    build(c){
      hairCap(c,0x2a1840,0.2,-0.2,1.07);
      const bun=M(S(c.hr*0.38),0x2a1840);bun.position.set(0,c.hr*1.05,-c.hr*0.35);c.head.add(bun);
      const bun2=M(new THREE.TorusGeometry(c.hr*0.2,c.hr*0.05,8,16),0xffe27a);bun2.position.set(0,c.hr*0.92,-c.hr*0.5);bun2.rotation.x=0.3;c.head.add(bun2);
      // fringe
      const fr=M(S(c.hr*0.5,20,12),0x2a1840,{th:0.015});fr.scale.set(1.35,0.45,0.5);fr.position.set(c.hr*0.2,c.hr*0.6,c.hr*0.78);fr.rotation.z=-0.3;c.head.add(fr);
      // scarf-like collar
      const col=M(new THREE.TorusGeometry(c.r*0.9,0.07,10,24),0xffe27a);col.rotation.x=Math.PI/2;col.position.y=c.topY-0.12;c.body.add(col);
      // pointer in hand (right = index1)
      const ptr=M(CYL(0.018,0.018,1.1,8),0x1b1226,{th:0.01});ptr.position.set(0,-0.05,0.25);ptr.rotation.x=Math.PI/2;
      const tip=M(S(0.045),0xff4a6a,{th:0.01});tip.position.set(0,0.55,0);ptr.add(tip);
      c.arms[1].hand.add(ptr);c.pointer=ptr;
      // earrings
      for(const s of[-1,1]){const e=M(S(0.04),0xffe27a,{th:0.01});e.position.set(s*c.hr*1.02,-c.hr*0.25,0);c.head.add(e);}
    }});
}
export function makeBolt(){
  return makeChar({seed:2,leg:0.4,torso:0.28,r:0.4,hr:0.47,skin:0x8d5b3d,shirt:0x2fb7a8,pants:0x24545a,eye:0.31,eyeX:0.4,eyeY:0.02,belly:0.04,
    build(c){
      // hard hat
      const hat=new THREE.Group();hat.position.set(0,c.hr*0.62,0);c.head.add(hat);
      const d=M(dome(c.hr*1.06),0xffd23a,{th:0.02});d.scale.set(1.03,0.95,1.03);hat.add(d);
      const brim=M(CYL(c.hr*1.08,c.hr*1.12,0.06,28),0xffc21a,{th:0.015});brim.scale.set(1,1,1.28);brim.position.set(0,0.02,c.hr*0.25);hat.add(brim);
      const ridge=M(new THREE.BoxGeometry(0.1,0.1,c.hr*1.8),0xffc21a,{th:0.012});ridge.position.set(0,c.hr*0.98,0);hat.add(ridge);
      const lamp=M(CYL(0.1,0.12,0.12,16),0x2a2038,{th:0.01});lamp.rotation.x=Math.PI/2;lamp.position.set(0,c.hr*0.42,c.hr*1.04);hat.add(lamp);
      c.lampGlow=new THREE.Mesh(new THREE.CircleGeometry(0.08,16),basic(0xfff6c8));c.lampGlow.position.set(0,c.hr*0.42,c.hr*1.045+0.08);hat.add(c.lampGlow);
      const gg=new THREE.Group();gg.position.set(0,c.hr*0.5,c.hr*0.85);hat.add(gg);c.goggles=gg;
      for(const s of[-1,1]){const lens=M(CYL(0.14,0.14,0.08,18),0xff7a3a,{th:0.012});lens.rotation.x=Math.PI/2;lens.position.set(s*0.17,0,0);gg.add(lens);const gl=new THREE.Mesh(CYL(0.1,0.1,0.02,18),basic(0x9fe6ff));gl.rotation.x=Math.PI/2;gl.position.set(s*0.17,0,0.05);gg.add(gl);}
      const strap=M(new THREE.BoxGeometry(0.2,0.05,0.05),0x2a2038,{th:0.008});gg.add(strap);
      // straps (overalls)
      for(const s of[-1,1]){const st=M(new THREE.BoxGeometry(0.1,0.7,0.06),0xffe27a,{th:0.01});st.position.set(s*0.2,c.topY-0.3,c.r*0.88);st.rotation.x=-0.15;c.body.add(st);}
      const belt=M(new THREE.TorusGeometry(c.r*1.03,0.06,8,28),0x5a3a2a);belt.rotation.x=Math.PI/2;belt.position.y=0.28;belt.scale.set(1.04,1,1.0);c.body.add(belt);
      // wrench
      const wr=new THREE.Group();wr.position.set(0,-0.08,0.12);
      const sh=M(CYL(0.03,0.03,0.7,8),0xc9ced8,{th:0.01});wr.add(sh);
      const hd=M(new THREE.TorusGeometry(0.1,0.04,8,14,Math.PI*1.5),0xc9ced8,{th:0.01});hd.position.y=0.38;wr.add(hd);
      wr.rotation.z=0;c.arms[0].hand.add(wr);c.wrench=wr;
      // freckle blush default
    }});
}
export function makeNix(){
  return makeChar({seed:3,leg:0.5,torso:0.5,r:0.34,hr:0.43,skin:0xf0c3a2,shirt:0x6f8196,pants:0x33384a,eye:0.24,eyeX:0.4,eyeY:0.03,belly:0.1,browLen:0.34,brow:0xcfd3dc,
    build(c){
      // silver side hair
      for(const s of[-1,1]){const h=M(S(c.hr*0.38),0xd7dbe4,{th:0.015});h.position.set(s*c.hr*0.85,c.hr*0.1,-c.hr*0.1);c.head.add(h);}
      const top=M(S(c.hr*0.9,24,14),0xd7dbe4,{th:0.015});top.scale.set(1.0,0.55,0.95);top.position.set(0,c.hr*0.62,-c.hr*0.28);c.head.add(top);
      // glasses
      const gm=basic(0x1c1226);
      for(const e of c.eyes){const ring=new THREE.Mesh(new THREE.TorusGeometry(c.hr*0.3,c.hr*0.035,10,28),gm);ring.position.set(0,0,c.hr*0.12);e.g.add(ring);
        const lens=new THREE.Mesh(new THREE.CircleGeometry(c.hr*0.3,24),new THREE.MeshBasicMaterial({color:0xaee6ff,transparent:true,opacity:0.14,depthWrite:false}));lens.position.set(0,0,c.hr*0.12);e.g.add(lens);}
      const br=new THREE.Mesh(new THREE.CapsuleGeometry(c.hr*0.02,c.hr*0.2,4,8),gm);br.rotation.z=Math.PI/2;br.position.set(0,c.hr*0.07,c.hr*0.96);c.head.add(br);
      // moustache
      for(const s of[-1,1]){const m=M(S(c.hr*0.16),0xcfd3dc,{th:0.012});m.scale.set(1.6,0.7,0.7);m.position.set(s*c.hr*0.2,-c.hr*0.19,c.hr*0.93);m.rotation.z=s*-0.3;c.head.add(m);}
      // bowtie
      const bt=new THREE.Group();bt.position.set(0,c.topY-0.06,c.r*0.98);c.body.add(bt);
      for(const s of[-1,1]){const w=M(new THREE.ConeGeometry(0.11,0.2,3),0xff4a6a,{th:0.01});w.rotation.z=s*Math.PI/2;w.position.x=s*0.1;bt.add(w);}
      bt.add(M(S(0.05),0xff4a6a,{th:0.01}));
      // buttons
      for(let i=0;i<3;i++){const b=new THREE.Mesh(S(0.035),basic(0xfdf6e8));b.position.set(0,c.topY-0.3-i*0.2,c.r*(1.1+c.o.belly*0.5)-0.02-i*0.02);c.body.add(b);}
      // stamp in right hand
      const st=new THREE.Group();st.position.set(0,-0.06,0.1);
      const handle=M(CYL(0.07,0.09,0.3,14),0x7a3a2a,{th:0.012});handle.position.y=0.15;st.add(handle);
      const knob=M(S(0.1),0x7a3a2a,{th:0.012});knob.position.y=0.34;st.add(knob);
      const base=M(new THREE.BoxGeometry(0.5,0.09,0.36),0xd8372f,{th:0.014});base.position.y=-0.02;st.add(base);
      st.rotation.x=Math.PI;st.position.set(0,0.0,0.18);
      c.arms[1].hand.add(st);c.stamp=st;
      c.face.lid=0.42;
    }});
}
export function makeMoth(){
  return makeChar({seed:4,leg:0.34,torso:0.22,r:0.25,hr:0.5,skin:0xc99269,shirt:0xf5c94a,pants:0x4a3a72,eye:0.34,eyeX:0.4,eyeY:0.0,iris:0x2a1b4a,iris2:0x6a4ad8,
    build(c){
      // beanie
      const bn=M(dome(c.hr*1.08),0xff8fb0,{th:0.02});bn.scale.set(1.04,0.9,1.04);bn.position.set(0,c.hr*0.5,-c.hr*0.04);bn.rotation.x=-0.22;c.head.add(bn);
      const cuff=M(new THREE.TorusGeometry(c.hr*1.02,c.hr*0.1,10,32),0xff6a96,{th:0.015});cuff.rotation.x=Math.PI/2-0.22;cuff.position.set(0,c.hr*0.5,-c.hr*0.04);c.head.add(cuff);
      const pom=M(S(c.hr*0.2),0xffffff,{th:0.015});pom.position.set(0,c.hr*1.42,-c.hr*0.28);c.head.add(pom);
      // hair tufts
      for(const s of[-1,1]){const h=M(S(c.hr*0.2),0x2a1840,{th:0.012});h.position.set(s*c.hr*0.9,c.hr*0.0,c.hr*0.1);h.scale.set(0.8,1.2,0.8);c.head.add(h);}
      // scarf
      const sc=M(new THREE.TorusGeometry(c.r*1.05,0.1,10,24),0x58c4c9,{th:0.014});sc.rotation.x=Math.PI/2;sc.position.y=c.topY-0.08;c.body.add(sc);
      const tail=M(new THREE.BoxGeometry(0.16,0.4,0.05),0x58c4c9,{th:0.01});tail.position.set(0.15,c.topY-0.3,c.r*0.98);tail.rotation.z=-0.1;c.body.add(tail);
      // notebook (both hands)
      const nb=new THREE.Group();nb.position.set(0,c.topY*0.5+0.1,c.r+0.32);c.body.add(nb);c.notebook=nb;
      const cover=M(new THREE.BoxGeometry(0.62,0.82,0.07),0x7b4fd8,{th:0.014});nb.add(cover);
      const pages=M(new THREE.BoxGeometry(0.56,0.76,0.05),0xfff8e8,{th:0.01});pages.position.z=0.05;nb.add(pages);
      const ln=document.createElement('canvas');ln.width=256;ln.height=320;const x=ln.getContext('2d');x.fillStyle='#fff8e8';x.fillRect(0,0,256,320);x.strokeStyle='#bcd0ee';x.lineWidth=2;for(let y=40;y<320;y+=30){x.beginPath();x.moveTo(14,y);x.lineTo(242,y);x.stroke();}
      c.nbCanvas=ln;c.nbCtx=x;const nt=new THREE.CanvasTexture(ln);nt.colorSpace=THREE.SRGBColorSpace;c.nbTex=nt;
      const pg=new THREE.Mesh(new THREE.PlaneGeometry(0.54,0.74),new THREE.MeshBasicMaterial({map:nt}));pg.position.z=0.08;nb.add(pg);
      // pencil
      const pc=new THREE.Group();pc.position.set(0.2,0.1,0.1);const pb=M(CYL(0.02,0.02,0.4,8),0xffd23a,{th:0.008});pc.add(pb);const pt=M(new THREE.ConeGeometry(0.02,0.08,8),0x2a1840,{th:0.006});pt.position.y=-0.24;pc.add(pt);pc.rotation.z=0.7;pc.rotation.x=0.2;nb.add(pc);c.pencil=pc;
      c.face.blush=0.5;
    }});
}
