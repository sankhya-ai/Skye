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
const ops=[
  page('s1','pages/s1-type.html',0,5.0),
  page('s2','pages/s2-type.html',5.0,2.2),
  page('s3','pages/s3-orb.html',7.2,6.4),
  page('s4','pages/s4-ui.html',13.6,6.0),
  page('s5','pages/s5-loading.html',19.6,1.8),
  page('mbg','pages/montage-bg.html',21.4,3.3),
  page('logo','pages/s6-logo.html',24.7,4.7),
  // videos one track above the pages
  {op:'insert',clip:{id:'a1',src:'assets/archival/apollo11-1969.mp4',at:21.4,time:[0,1.1],volume:0},track:{insert:0}},
  {op:'insert',clip:{id:'a2',src:'assets/archival/how-to-go-places-1954.mp4',at:22.5,time:[0,1.1],volume:0},track:0},
  {op:'insert',clip:{id:'a3',src:'assets/archival/spring-fever-1940.mp4',at:23.6,time:[0,1.1],volume:0},track:0},
  // captions on the top track
  {op:'insert',clip:{id:'cap',src:'pages/montage-cap.html',at:21.4,time:[0,3.3]},track:{insert:0}},
  // audio on the bottom track
  {op:'insert',clip:{id:'bed',src:'assets/audio/music-bed.m4a',at:0,time:[0,29.4],volume:1,overrides:[{fade:[0.2,1.8]}]},track:{insert:3}},
];
const after=applyOps(value,ops);
fs.writeFileSync(root+'/film.html',filmHtml(after,before));
console.log('tracks:',after.tracks.map(t=>t.clips.map(c=>c.id).join(',')).join(' | '));
