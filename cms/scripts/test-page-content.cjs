const assert = require('node:assert/strict');
const test = require('node:test');
const capturePages = require('./capture-pages.cjs');
const controller = require('../src/api/website/controllers/website');
const baseline = require('../src/data/baseline.json');

test('capture uses main content, current media and later form steps', async () => {
 const originalFetch = global.fetch;
 global.fetch = async url => new URL(url).port === '1338'
  ? new Response(JSON.stringify({ texts: { 'Original heading': { el: 'Τρέχων τίτλος', en: 'Current heading' } }, media: { '/images/photo.webp': { url: '/uploads/photo.webp' } } }))
  : Object.defineProperty(new Response('<header>Κοινό μενού</header><main><h1>Τρέχων τίτλος</h1><p>Περιγραφή σελίδας.</p><img alt="Φωτογραφία" src="/_next/image?url=%2Fapi%2Fcms%2Fmedia%2Fuploads%2Fphoto.webp&w=960&q=75"></main><footer>Κοινό footer</footer>'), 'url', { value: 'http://localhost:3122/example' });
 try {
  const [page] = await capturePages({ pages: [{ path: '/example', texts: [] }], groups: [{ texts: [{ source: 'Άλλη σελίδα', greek: 'Άλλη σελίδα' }] }], media: [] }, { base: 'http://localhost:3122', cms: 'http://localhost:1338', translate: value => value, forms: () => ['Ερώτηση επόμενου βήματος'] });
  assert.equal(page.texts.find(item=>item.source==='Original heading').greek, 'Τρέχων τίτλος');
  assert.ok(page.texts.some(item=>item.greek==='Περιγραφή σελίδας.'));
  assert.ok(page.texts.some(item=>item.greek==='Ερώτηση επόμενου βήματος'));
  assert.ok(!page.texts.some(item=>/Κοινό|Άλλη σελίδα/.test(item.greek)));
  assert.equal(page.media[0].source, '/images/photo.webp');
  assert.equal(page.media[0].fileUrl, '/uploads/photo.webp');
 } finally { global.fetch = originalFetch; }
});

test('page text and images override shared content and department defaults', async () => {
 const originalStrapi = global.strapi;
 const slug = Object.keys(baseline.photography)[0];
 const original = baseline.departments.find(item=>item.slug===slug);
 const source = baseline.photography[slug].src;
 const file = { id: 700, url: '/uploads/page-specific.webp' };
 const page = { path: '/example', title: 'Σελίδα', texts: [{ source: original.name, greek: 'Κείμενο σελίδας' }], media: [{ source, file, initialFileId: 1 }] };
 global.strapi = { documents: uid => ({
  findMany: async () => uid==='api::page.page' ? [page] : uid==='api::department.department' ? [{ slug, legacyId: original.id, name: 'Όνομα καταλόγου', photo: {id: 800, url:'/uploads/directory.webp'} }] : [],
  findFirst: async () => null,
 }) };
 try {
  const ctx = { query: { path: '/example' } };
  await controller.content(ctx);
  assert.equal(ctx.body.texts[original.name].el, 'Κείμενο σελίδας');
  assert.equal(ctx.body.media[source].url, file.url);
  assert.equal(ctx.body.media[`department:${slug}`].url, file.url);
  assert.equal(ctx.body.media[source].changed, true);
 } finally { global.strapi = originalStrapi; }
});

test('published clinic edits feed the directory and isolate photographs with identical sources', async () => {
 const previous = global.strapi;
 const departments = ['cheirourgiki','cheirourgeio'].map(slug=>({slug,name:slug,phone:'111'}));
 const source = baseline.photography.cheirourgiki.src;
 assert.equal(source,baseline.photography.cheirourgeio.src);
 const pages = departments.map(({slug},i)=>({
  path:'/departments/'+slug,title:slug,clinicSector:'surgical',clinicPhone:'222'+i,
  clinicDescription:'Description '+i,clinicFloor:'Floor '+i,clinicNotes:'Notes '+i,
  media:[{source,initialFileId:1,file:{id:i+2,url:'/uploads/'+slug+'.webp'}}],
 }));
 global.strapi = {documents: uid=>({
  findMany:async options=>{
   assert.equal(options.status,'published');
   if (uid==='api::department.department') return departments;
   if (uid==='api::page.page') return options.filters.path.$startsWith ? pages : [];
   return [];
  },findFirst:async()=>null,
 })};
 try {
  const ctx={query:{path:'/departments'}};
  await controller.directory(ctx);
  const first=ctx.body.departments[0];
  assert.equal(first.phone,'2220');
  assert.equal(first.location_floor,'Floor 0');
  assert.equal(first.description,'Description 0');
  assert.equal(first.visiting_notes,'Notes 0');
  await controller.content(ctx);
  for (const {slug} of departments) {
   assert.equal(ctx.body.media['department:'+slug].url,'/uploads/'+slug+'.webp');
   assert.equal(ctx.body.media['department:'+slug].changed,true);
  }
  assert.equal(ctx.body.media[source],undefined);
 } finally {global.strapi=previous;}
});

test('clinics without an original photo can add one and unpaired records keep defaults',()=>{
 const {resolve}=require('../src/services/clinic-pages');
 const d={slug:'iatreio-ponou',phone:'111'};
 assert.equal(resolve(d),d);
 const photo={id:123,url:'/uploads/test.webp'};
 const result=resolve(d,{clinicSector:'outpatient',clinicPhoto:photo});
 assert.equal(result.photo,photo);
 assert.equal(result.photoChanged,true);
});
