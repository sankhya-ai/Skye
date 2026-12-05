import fs from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
const here=path.dirname(fileURLToPath(import.meta.url));
const vendor=p=>pathToFileURL(path.join(here,'../../../skye/studio/vendor/openfilm',p)).href;
const {filmHtml} = await import(vendor('src/film-doc.mjs'));
const {applyOps} = await import(vendor('studio/server/ops.mjs'));
const root=here;
let value={stage:{w:1920,h:1080},tracks:[{clips:[]}]};
const before=filmHtml(value);
const page=(id,src,at,dur)=>({op:'insert',clip:{id,src,at,time:[0,dur]},track:0});
const DUO='filter:grayscale(1) sepia(1) hue-rotate(185deg) saturate(2.6) contrast(1.06) brightness(1.04);';
const ops=[
  page('s1','pages/s1-type.html',0,3.6),
  page('s2','pages/s2-build.html',3.6,2.4),
  page('s3','pages/s3-drop.html',6.0,1.1),
  page('s4','pages/s4-seed.html',7.1,2.6),
  page('s5','pages/s5-orb.html',9.7,5.9),
  page('s6','pages/s6-ui.html',15.6,5.0),
  page('s7','pages/s7-load.html',20.6,1.8),
  page('s8','pages/s8-serif.html',22.4,3.2),
  page('pA','pages/pip-terminal.html',25.6,0.6),
  page('pB','pages/pip-rocket.html',26.75,0.6),
  page('pC','pages/pip-moon.html',27.9,0.6),
  page('pD','pages/pip-dj.html',29.05,0.45),
  page('pT','pages/pip-tumble.html',29.5,0.5),
  page('s10','pages/s10-lineup.html',30.0,2.6),
  page('s11','pages/s11-logo.html',32.6,2.4),
  page('s12','pages/s12-end.html',35.0,3.0),
  // archival intercuts (duotone-graded), one track above the pages
  {op:'insert',clip:{id:'a1',src:'assets/archival/apollo11-1969.mp4',at:26.2,time:[0,0.55],volume:0,style:DUO},track:{insert:0}},
  {op:'insert',clip:{id:'a2',src:'assets/archival/how-to-go-places-1954.mp4',at:27.35,time:[0,0.55],volume:0,style:DUO},track:0},
  {op:'insert',clip:{id:'a3',src:'assets/archival/spring-fever-1940.mp4',at:28.5,time:[0,0.55],volume:0,style:DUO},track:0},
  // sound on the bottom track
  {op:'insert',clip:{id:'mix',src:'assets/audio/sfx-mix.m4a',at:0,time:[0,38.0],volume:1},track:{insert:3}},
];
const after=applyOps(value,ops);
fs.writeFileSync(root+'/film.html',filmHtml(after,before));
console.log('tracks:',after.tracks.map(t=>t.clips.map(c=>c.id).join(',')).join(' | '));
