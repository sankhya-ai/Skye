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
  page('b1','pages/b1-write.html',0,4.5),
  page('b2','pages/b2-boxes.html',4.5,4.5),
  page('b3','pages/b3-night.html',9.0,4.0),
];
const after=applyOps(value,ops);
fs.writeFileSync(root+'/film.html',filmHtml(after,before));
console.log('tracks:',after.tracks.map(t=>t.clips.map(c=>c.id).join(',')).join(' | '));
