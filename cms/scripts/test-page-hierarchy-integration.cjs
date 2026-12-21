const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const root = path.resolve(__dirname, '..');
process.chdir(root);
process.loadEnvFile(path.join(root,'.env'));
if (process.env.DATABASE_HOST!=='127.0.0.1' || process.env.EMAIL_DELIVERY_ENABLED==='true') throw new Error('Requires isolated local CMS with email disabled');
const { createStrapi } = require('@strapi/strapi');
const uid = 'api::page.page';
async function main() {
 const app = await createStrapi({appDir:root,distDir:root}).load();
 const temporary = [];
 try {
  const plan = JSON.parse(fs.readFileSync(path.join(root,'../.demo/cms-page-hierarchy.json'),'utf8'));
  for (const status of ['draft','published']) {
   const pages = await app.documents(uid).findMany({status,populate:['parent','children'],limit:500});
   for (const item of plan) {
    const row = pages.find(value=>value.path===item.path);
    assert.equal(row?.parent?.path||null,item.parentPath,`${status} parent ${item.path}`);
    assert.deepEqual(row.children.map(value=>value.path).sort(),plan.filter(value=>value.parentPath===item.path).map(value=>value.path).sort(),`${status} children ${item.path}`);
   }
  }
  const role = await app.db.query('admin::role').findOne({where:{code:'nnk-content-editor'}});
  const permissions = await app.db.query('admin::permission').findMany({where:{role:role.id,subject:uid}});
  for (const action of ['read','create','update']) {
   const permission = permissions.find(value=>value.action===`plugin::content-manager.explorer.${action}`);
   assert.ok(permission.properties.fields.includes('parent'));
   assert.ok(permission.properties.fields.includes('navigationOrder'));
  }
  for (const title of ['Parent','Child']) {
   const row = await app.documents(uid).create({data:{title:`Synthetic hierarchy ${title}`,path:`/__qa-hierarchy-${randomUUID()}`}});
   temporary.push(row.documentId);
  }
  await app.documents(uid).update({documentId:temporary[1],data:{parent:temporary[0]}});
  await assert.rejects(app.documents(uid).update({documentId:temporary[0],data:{parent:temporary[1]}}),/δεν μπορεί/);
  await assert.rejects(app.documents(uid).update({documentId:temporary[0],data:{parent:temporary[0]}}),/δεν μπορεί/);
  const rootPage = await app.documents(uid).findOne({documentId:temporary[0],populate:['parent','children']});
  assert.equal(rootPage.parent,null);
  assert.equal(rootPage.children.length,1);
  await app.documents(uid).update({documentId:temporary[1],data:{parent:null}});
  assert.equal((await app.documents(uid).findOne({documentId:temporary[0],populate:['children']})).children.length,0);
  console.log(JSON.stringify({pages:plan.length,draftAndPublished:true,editorFields:true,cyclesRejected:true,reparenting:true}));
 } finally {
  for (const documentId of temporary.reverse()) await app.documents(uid).delete({documentId});
  await app.destroy();
 }
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
