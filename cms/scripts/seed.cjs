const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createStrapi } = require('@strapi/strapi');
const cmsRoot = path.resolve(__dirname, '..');
const source = path.resolve(process.argv[2] || path.join(cmsRoot, '../.demo/cms-seed.json'));
async function main() {
 if (process.env.NODE_ENV === 'production' && !process.env.NNK_SEED_SOURCE) throw new Error('Production import requires an explicit reviewed NNK_SEED_SOURCE');
 const data = JSON.parse(fs.readFileSync(process.env.NNK_SEED_SOURCE || source,'utf8'));
 const app = await createStrapi({ appDir: cmsRoot, distDir: cmsRoot }).load();
 try {
  const ensure = async (uid, filters, value) => {
   const existing = await app.documents(uid).findFirst({ filters });
   if (existing) { if (uid === 'api::page.page' && value.sourceTitle && (!existing.sourceTitle || existing.title === existing.sourceTitle && existing.sourceTitle !== value.sourceTitle)) await app.db.query(uid).updateMany({where:{documentId:existing.documentId},data:{sourceTitle:value.sourceTitle,...(existing.title === existing.sourceTitle ? {title:value.title} : {})}}); return existing; }
   return app.documents(uid).create({ data: value, status: 'published' });
  };
  if (!(await app.db.query('admin::user').count())) {
   const credentials = { email: 'admin@nnk.local', password: crypto.randomBytes(24).toString('base64url'), firstname: 'NNK', lastname: 'Administrator' };
   await app.service('admin::user').createFirstAdmin(credentials);
   const file=path.join(cmsRoot,'../.demo/strapi-admin.json');fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify({url:'http://localhost:1338/admin',...credentials},null,2),{mode:0o600});
  }
  await ensure('api::site-setting.site-setting', {}, data.site);
  if (!(await app.documents('api::email-setting.email-setting').findFirst())) await app.documents('api::email-setting.email-setting').create({data:{enabled:false,recipients:'',subject:'ΝΝΚ | Νέα υποβολή φόρμας',message:'Υπάρχει νέα υποβολή στο σύστημα διαχείρισης. Συνδεθείτε με τον υπηρεσιακό λογαριασμό σας για να τη διαβάσετε.\n{{adminUrl}}'}});
  for(const group of data.groups) await ensure('api::content-group.content-group',{key:group.key},group);
  for(const page of data.pages) await ensure('api::page.page',{path:page.path},{...page,sourceTitle:page.title});
  const files=[];
  for(const m of data.media){
   const marker=`NNK source: ${m.source}`;
   let file=await app.db.query('plugin::upload.file').findOne({where:{caption:marker}});
   if(!file){
    const filepath=path.resolve(cmsRoot,'../public','.'+m.source);
    if(!filepath.startsWith(path.resolve(cmsRoot,'../public')+path.sep))throw new Error('Invalid asset source');
    const mime={'.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.mp4':'video/mp4','.pdf':'application/pdf'}[path.extname(filepath).toLowerCase()];
    [file]=await app.plugin('upload').service('upload').upload({data:{fileInfo:{name:m.label,alternativeText:m.alt,caption:marker}},files:{filepath,originalFilename:path.basename(filepath),mimetype:mime,size:fs.statSync(filepath).size}});
   }
   files.push({label:m.label,source:m.source,file:file.id,initialFileId:file.id,alt:''});
  }
  for (const m of files) { await app.db.query('content.media').updateMany({where:{source:m.source,initialFileId:{$null:true}},data:{initialFileId:m.file}}); await app.db.query('content.media').updateMany({where:{source:m.source,alt:m.label.replace(/[-_]/g,' ')},data:{alt:''}}); }
  await ensure('api::page.page',{path:'*'},{title:'Κοινά media και σύνδεσμοι',path:'*',media:files,texts:[],sections:[],links:[]});
  const mediaId=source=>files.find(f=>f.source===source)?.file;
  for(const a of data.articles)await ensure('api::article.article',{legacyId:a.id},{legacyId:a.id,title:a.title,summary:a.content,body:a.markdown,category:a.category,date:a.published_at,featured:!!a.featured,cover:mediaId(a.image),coverAlt:a.alt||a.title,originalImage:a.image});
  const departments=new Map();
  for(const d of data.departments){const row=await ensure('api::department.department',{$or:[{legacyId:d.id},{slug:d.slug}]},{legacyId:d.id,name:d.name,slug:d.slug,description:d.description,floor:d.location_floor,phone:d.phone,sector:d.sector,visitingNotes:d.visiting_notes,sortOrder:d.sort_order,photo:mediaId(data.photography?.[d.slug]?.src)});departments.set(d.id,row.documentId);}
  for(const p of data.people)await ensure('api::person.person',{legacyId:p.id},{legacyId:p.id,fullName:p.full_name,rankTitle:p.rank_title,specialty:p.specialty,bio:p.bio,department:departments.get(p.department_id)});
  for (const row of data.submissions || []) {
   if(await app.documents('api::submission.submission').findFirst({filters:{receiptId:row.id}}))continue;
   await app.documents('api::submission.submission').create({data:{receiptId:row.id,formId:row.form_id,answers:row.answers.map(a=>({question:a.label,answer:a.value})),payloadHash:row.payload_hash,handlingStatus:row.status,createdAt:row.created_at,notificationStatus:'disabled'}});
  }
  console.log(JSON.stringify({imported:true,pages:data.pages.length,groups:data.groups.length,media:files.length,articles:data.articles.length}));
 } finally { await app.destroy(); }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
