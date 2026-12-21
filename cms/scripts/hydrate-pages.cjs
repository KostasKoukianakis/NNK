const fs = require('node:fs');
const path = require('node:path');
const { createStrapi } = require('@strapi/strapi');
const root = path.resolve(__dirname, '..');
process.chdir(root);
process.loadEnvFile(path.join(root, '.env'));
const seed = JSON.parse(fs.readFileSync(path.join(root, '../.demo/cms-seed.json'), 'utf8'));
if (seed.pageCaptureVersion !== 1) throw new Error('Run export-cms-content.cjs --capture-pages first');
const uid = 'api::page.page';
const populate = { texts: true, media: { populate: ['file'] }, links: true, sections: { populate: ['image'] } };
const cleanText = item => ({ label: item.label, source: item.source, greek: item.greek, english: item.english || '' });
const cleanMedia = item => ({ label: item.label, source: item.source, alt: item.alt || '', file: item.file?.id || item.file || null, initialFileId: item.initialFileId });
const comparable = row => JSON.stringify({ title: row.title, seoTitle: row.seoTitle, seoDescription: row.seoDescription, texts: row.texts?.map(cleanText), media: row.media?.map(cleanMedia), links: row.links?.map(({label,href})=>({label,href})), sections: row.sections?.map(({title,body,image,imageAlt})=>({title,body,image:image?.id||null,imageAlt})) });

async function main() {
 const app = await createStrapi({ appDir: root, distDir: root }).load();
 try {
  const rows = await app.documents(uid).findMany({ populate, limit: 500 });
  const published = await app.documents(uid).findMany({ status: 'published', populate, limit: 500 });
  const common = published.find(row => row.path === '*');
  const uploads = await app.db.query('plugin::upload.file').findMany();
  const plans = [];
  for (const page of seed.pages) {
   const draft = rows.find(row => row.path === page.path);
   if (!draft) throw new Error(`Missing page ${page.path}`);
   const live = published.find(row => row.documentId === draft.documentId);
   const texts = new Map((draft.texts || []).map(item => [item.source, cleanText(item)]));
   for (const item of page.texts) if (!texts.has(item.source)) texts.set(item.source, cleanText(item));
   const media = new Map((draft.media || []).map(item => [item.source, cleanMedia(item)]));
   for (const item of page.media) if (!media.has(item.source)) {
    const shared = common?.media.find(value => value.source === item.source);
    if (!shared?.file) throw new Error(`No imported media ${item.source}`);
    const file = item.fileUrl ? uploads.find(value => value.url === item.fileUrl) : shared.file;
    if (!file) throw new Error(`Missing current media ${item.fileUrl}`);
    media.set(item.source, { ...cleanMedia(shared), file: file.id, label: item.label, alt: item.alt || shared.alt || '' });
   }
   const changed = texts.size !== (draft.texts || []).length || media.size !== (draft.media || []).length;
   const hasUnpublishedChanges = !!live && comparable(draft) !== comparable(live);
   plans.push({ draft, live, page, changed, hasUnpublishedChanges, data: { texts: [...texts.values()], media: [...media.values()] } });
  }
  if (process.argv.includes('--apply')) {
   const backup = path.join(root, `../.demo/page-content-backup-${Date.now()}.json`);
   fs.writeFileSync(backup, JSON.stringify({ drafts: rows, published }, null, 2), { mode: 0o600 });
   console.log(`Backup: ${path.basename(backup)}`);
   for (const plan of plans.filter(item => item.changed)) {
    await app.documents(uid).update({ documentId: plan.draft.documentId, data: plan.data });
    // Never publish an editor's unrelated draft changes as part of this import.
    if (plan.live && !plan.hasUnpublishedChanges) await app.documents(uid).publish({ documentId: plan.draft.documentId });
   }
  }
  console.log(JSON.stringify({ applied: process.argv.includes('--apply'), pages: plans.length, changed: plans.filter(item=>item.changed).length, draftOnly: plans.filter(item=>item.changed&&(!item.live||item.hasUnpublishedChanges)).map(item=>item.page.path), texts: plans.reduce((sum,item)=>sum+item.data.texts.length,0), media: plans.reduce((sum,item)=>sum+item.data.media.length,0) }));
 } finally { await app.destroy(); }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
