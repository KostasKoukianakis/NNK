const baseline = require('../data/baseline.json');
const pathFor = d => '/departments/' + d.slug;
const normalize = value => value?.replace(/\s+/g,' ').trim();

// Populate only the new columns. Keep draft and published component IDs and timestamps intact.
async function initialize(strapi) {
 const db = strapi.db.connection;
 const departments = await db('nnk_departments').whereNotNull('published_at').select('slug','phone','floor','description','visiting_notes','sector');
 await db.transaction(async trx => {
  for (const d of departments) {
   await trx('nnk_pages').where({path:pathFor(d)}).whereNull('clinic_sector').update({
    clinic_phone:d.phone, clinic_floor:d.floor, clinic_description:d.description,
    clinic_notes:d.visiting_notes, clinic_sector:d.sector,
   });
  }
 });
}

function resolve(d,page) {
 if (!page?.clinicSector) return d;
 const original = baseline.departments.find(item=>item.slug===d.slug);
 const source = baseline.photography[d.slug]?.src;
 const image = source && page.media?.find(m=>m.source===source);
 const photo = page.clinicPhoto || image?.file;
 return {...d, name:page.title===original?.name ? d.name : page.title,
  phone:page.clinicPhone || null, floor:page.clinicFloor || null,
  description:page.clinicDescription || '', visitingNotes:page.clinicNotes || null,
  sector:page.clinicSector, photo:photo || d.photo,
  photoChanged:photo ? photo.id!==image?.initialFileId : undefined,
  photoAlt:image?.alt, page, original};
}

async function published(strapi, directoryOnly=false) {
 const [departments,pages] = await Promise.all([
  strapi.documents('api::department.department').findMany({status:'published',populate:directoryOnly ? [] : ['photo'],sort:['sortOrder:asc'],limit:500}),
  strapi.documents('api::page.page').findMany({status:'published',filters:{path:{$startsWith:'/departments/'}},
   fields:['path','title','clinicPhone','clinicFloor','clinicDescription','clinicNotes','clinicSector'],
   populate:directoryOnly ? {} : {texts:{fields:['source','english']},media:{populate:['file']},clinicPhoto:true},limit:500}),
 ]);
 const byPath = new Map(pages.map(page=>[page.path,page]));
 return departments.map(d=>resolve(d,byPath.get(pathFor(d))));
}

function translations(d,texts,path) {
 if (!d.original) return;
 const local = path===d.page.path;
 for (const [key,value] of Object.entries({name:d.name,description:d.description,location_floor:d.floor,visiting_notes:d.visitingNotes,phone:d.phone})) {
  const source = normalize(d.original[key]);
  if (!source || !value) continue;
  const entry = d.page.texts?.find(t=>t.source===source);
  const el = normalize(value);
  const en = key==='phone' ? el : entry?.english || el;
  if (local || key==='name' || key==='description') texts[source]={el:value,en};
  if (entry && key!=='phone') texts[el]={el:value,en};
 }
}
module.exports={initialize,published,resolve,translations};
