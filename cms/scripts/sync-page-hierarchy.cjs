const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
process.chdir(root);
process.loadEnvFile(path.join(root, '.env'));
const { createStrapi } = require('@strapi/strapi');
const plan = JSON.parse(fs.readFileSync(path.join(root, '../.demo/cms-page-hierarchy.json'), 'utf8'));
const uid = 'api::page.page';
const populate = { texts:true, media:{populate:['file']}, links:true, sections:{populate:['image']}, parent:true, children:true };
function comparable(row) {
 const clean = value => Array.isArray(value) ? value.map(clean) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).filter(([key])=>!['id','documentId','createdAt','updatedAt','publishedAt','status','createdBy','updatedBy','locale','localizations','parent','children'].includes(key)).map(([key,item])=>[key,clean(item)])) : value;
 return JSON.stringify(clean(row));
}
async function configure(app) {
 const service = app.plugin('content-manager').service('content-types');
 const schema = app.contentTypes[uid];
 const config = await service.findConfiguration(schema);
 const {uid: ignored, ...next} = config;
 for (const [field,label,description] of [
  ['parent','Γονική σελίδα','Η σελίδα στην οποία υπάγεται αυτή η υποσελίδα. Κενό για κύρια ενότητα.'],
  ['children','Υποσελίδες','Οι υποσελίδες ενημερώνονται από το πεδίο Γονική σελίδα κάθε υποσελίδας.'],
  ['navigationOrder','Σειρά εμφάνισης','Σειρά σύμφωνα με την υπάρχουσα πλοήγηση του frontend.'],
 ]) {
  next.metadatas[field].edit = {...next.metadatas[field].edit,label,description,visible:true,editable:field!=='children',...(field==='parent'||field==='children'?{mainField:'title'}:{})};
  next.metadatas[field].list = {...next.metadatas[field].list,label,mainField:'title'};
 }
 const remaining = next.layouts.edit.map(row=>row.filter(field=>!['parent','children','navigationOrder'].includes(field.name))).filter(row=>row.length);
 next.layouts.edit = [[{name:'parent',size:6},{name:'navigationOrder',size:6}],[{name:'children',size:12}],...remaining];
 next.layouts.list = ['title','path','parent','navigationOrder'];
 next.settings = {...next.settings,mainField:'title',defaultSortBy:'navigationOrder',defaultSortOrder:'ASC'};
 await service.updateConfiguration(schema,next);
}
async function main() {
 const app = await createStrapi({appDir:root,distDir:root}).load();
 try {
  const drafts = await app.documents(uid).findMany({populate,limit:500});
  const published = await app.documents(uid).findMany({status:'published',populate,limit:500});
  const byPath = new Map(drafts.map(row=>[row.path,row]));
  const changes = plan.map(item=>{
   const row = byPath.get(item.path), parent = item.parentPath ? byPath.get(item.parentPath) : null;
   if (!row || item.parentPath && !parent) throw new Error(`Missing hierarchy page ${item.path}`);
   return {item,row,parent,live:published.find(value=>value.documentId===row.documentId)};
  }).filter(({item,row,parent})=>row.parent?.documentId!==(parent?.documentId)||row.navigationOrder!==item.navigationOrder);
  if (process.argv.includes('--apply')) {
   fs.writeFileSync(path.join(root,`../.demo/page-hierarchy-backup-${Date.now()}.json`),JSON.stringify({drafts,published},null,2),{mode:0o600});
   for (const {item,row,parent,live} of changes) {
    await app.documents(uid).update({documentId:row.documentId,data:{parent:parent?.documentId||null,navigationOrder:item.navigationOrder}});
    if (live && comparable(row)===comparable(live)) await app.documents(uid).publish({documentId:row.documentId});
   }
   await configure(app);
  }
  const verify = await app.documents(uid).findMany({populate:['parent','children'],limit:500});
  if (process.argv.includes('--apply')) for (const item of plan) {
   const row = verify.find(value=>value.path===item.path);
   if ((row.parent?.path||null)!==item.parentPath) throw new Error(`Incorrect parent ${item.path}`);
   const expected = plan.filter(value=>value.parentPath===item.path).map(value=>value.path).sort();
   const actual = row.children.map(value=>value.path).sort();
   if (JSON.stringify(actual)!==JSON.stringify(expected)) throw new Error(`Incorrect children ${item.path}`);
  }
  console.log(JSON.stringify({applied:process.argv.includes('--apply'),pages:plan.length,changed:changes.length,parents:plan.filter(item=>item.parentPath).length,roots:plan.filter(item=>!item.parentPath).map(item=>item.path)}));
 } finally {await app.destroy();}
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
