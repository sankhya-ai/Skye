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
  page('s2','pages/s2-trip.html',3.6,2.6),
  page('s3','pages/s3-drop.html',6.2,1.0),
  page('s4','pages/s4-crew.html',7.2,3.4),
  page('s5','pages/s5-relay.html',10.6,5.4),
  page('s6','pages/s6-ui.html',16.0,5.5),
  page('s7','pages/s7-load.html',21.5,1.8),
  page('s8','pages/s8-serif.html',23.3,2.7),
  // DROP 2 montage: crew scenes, pip gags, archival duotone intercuts
  page('m1','pages/s9a-flag.html',26.0,0.6),
  page('m2','pages/s9b-workshop.html',27.1,0.6),
  page('m3','pages/pip-rocket.html',27.7,0.5),
  page('m4','pages/s9c-lighthouse.html',28.7,0.6),
  page('m5','pages/s9e-roll.html',29.3,0.5),
  page('m6','pages/pip-terminal.html',30.3,0.55),
  page('m7','pages/pip-dj.html',30.85,0.5),
  {op:'insert',clip:{id:'a1',src:'assets/archival/apollo11-1969.mp4',at:26.6,time:[0,0.5],volume:0,style:DUO},track:{insert:0}},
  {op:'insert',clip:{id:'a2',src:'assets/archival/how-to-go-places-1954.mp4',at:28.2,time:[0,0.5],volume:0,style:DUO},track:0},
  {op:'insert',clip:{id:'a3',src:'assets/archival/spring-fever-1940.mp4',at:29.8,time:[0,0.5],volume:0,style:DUO},track:0},
  page('s10','pages/s10-lineup.html',31.5,2.5),
  page('s11','pages/s11-logo.html',34.0,2.4),
  page('s12','pages/s12-end.html',36.4,2.6),
  // sound on the bottom track
  {op:'insert',clip:{id:'mix',src:'assets/audio/sfx-mix.m4a',at:0,time:[0,39.0],volume:1},track:{insert:3}},
];
const after=applyOps(value,ops);
fs.writeFileSync(root+'/film.html',filmHtml(after,before));
console.log('tracks:',after.tracks.map(t=>t.clips.map(c=>c.id).join(',')).join(' | '));
