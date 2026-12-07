import http from 'http';import fs from 'fs';import path from 'path';import puppeteer from 'puppeteer-core';
// usage: node capture.mjs outdir fps from to   | node capture.mjs outdir t1,t2,t3 (times)
const [,,out,a,b,c]=process.argv;fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.woff2':'font/woff2','.json':'application/json'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(process.cwd(),p);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();}else{r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(d);}});}).listen(0);
const port=srv.address().port;
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--hide-scrollbars','--force-device-scale-factor=1']});
const pg=await br.newPage();await pg.setViewport({width:1920,height:1080,deviceScaleFactor:1});
pg.on('console',m=>{const t=m.text();if(!/GPU stall|swiftshader/i.test(t))console.log('[page]',t.slice(0,300));});pg.on('pageerror',e=>console.log('[err]',e.message.slice(0,500)));
await pg.goto(`http://localhost:${port}/index.html`);
await pg.waitForFunction('window.sceneReady===true',{timeout:60000});
let times=[],names=[];
if(b===undefined){times=a.split(',').map(Number);names=times.map(t=>'t'+t.toFixed(2));}
else{const fps=+a,f0=+b,f1=+c;for(let f=f0;f<f1;f++){times.push(f/fps);names.push('f'+String(f).padStart(5,'0'));}}
const t0=Date.now();
for(let i=0;i<times.length;i++){
  const fn=path.join(out,names[i]+'.jpg');if(b!==undefined&&fs.existsSync(fn))continue;
  await pg.evaluate(t=>window.renderFrame(t),times[i]);
  await pg.screenshot({path:fn,type:'jpeg',quality:94});
  if(Date.now()-t0>(+process.env.BUDGET||100)*1000){console.log('budget stop at',i);break;}
}
console.log('done',((Date.now()-t0)/1000).toFixed(1),'s');
await br.close();srv.close();
