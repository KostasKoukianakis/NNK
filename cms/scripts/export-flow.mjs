import capture from './capture-pages.cjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {keyFor} from '../src/admin/flow-model.mjs';
const seed = JSON.parse(readFileSync(new URL('../../.demo/cms-seed.json',import.meta.url)));
const result = {};
const normalize = s => s.replace(/\s+/g,' ').trim();
const pages = await capture(seed,{
 base: process.env.FRONTEND_URL || 'http://localhost:3122',
 cms: process.env.CMS_URL || 'http://localhost:1338',
 forms:()=>[],translate:s=>s,
});
for (const page of pages) {
 const original = seed.pages.find(p=>p.path===page.path);
 const keys = new Set();
 const visible = new Set(page.events.map(e=>e.text).filter(Boolean));
 const copy = new Map(page.texts.map(t=>[t.source,normalize(t.greek)]));
 const texts = original.texts.map(t=>[t.source,copy.get(t.source) || normalize(t.greek)]);
 for (const event of page.events) {
  if (event.media) keys.add(keyFor('media',event.media));
  else for (const [source,value] of texts) {
   if (event.text===value || (event.attribute===value && !visible.has(value)) ||
       (event.text && !visible.has(value) && value.length>12 && value.startsWith(event.text) && event.text.length>8)) {
    keys.add(keyFor('texts',source));
   }
  }
 }
 for (const item of original.media) if (!keys.has(keyFor('media',item.source))) throw Error(page.path+' missing '+item.source);
 // Multi-step forms also contain questions that are absent from initial HTML.
 for (const [source] of texts) keys.add(keyFor('texts',source));
 if (keys.size!==original.texts.length+original.media.length) throw Error('Order mismatch '+page.path);
 result[page.path]=[...keys];
}
writeFileSync(new URL('../src/admin/flow.json',import.meta.url),JSON.stringify(result,null,1)+'\n');
