const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { parseDocument } = require('htmlparser2');
const seed = JSON.parse(fs.readFileSync(path.join(__dirname, '../../.demo/cms-seed.json'), 'utf8'));
const base = process.env.NNK_CAPTURE_URL || 'http://localhost:3122';
const cms = process.env.NNK_CAPTURE_CMS_URL || 'http://localhost:1338';
function mainText(node) {
 if (node.type === 'text') return node.data;
 if (['script', 'style', 'template'].includes(node.name)) return '';
 return (node.children || []).map(mainText).join('');
}
function findMain(node) {
 if (node.name === 'main') return node;
 for (const child of node.children || []) { const found = findMain(child); if (found) return found; }
}
async function main() {
 const failures = [];
 for (const page of seed.pages) {
  try {
   const api = await fetch(new URL(`/api/website/content?path=${encodeURIComponent(page.path)}`, cms), { signal: AbortSignal.timeout(30000) });
   assert.equal(api.status, 200);
   const content = await api.json();
   for (const text of page.texts) assert.equal(content.texts[text.source]?.el, text.greek, `${page.path}: ${text.source}`);
   for (const file of page.media) assert.equal(content.media[file.source]?.url, file.fileUrl, `${page.path}: ${file.source}`);
   const response = await fetch(new URL(page.path, base), { signal: AbortSignal.timeout(60000) });
   assert.equal(response.status, 200);
   const main = findMain(parseDocument(await response.text()));
   assert.ok(main);
   assert.equal(mainText(main).replace(/\s+/g,' ').trim(), page.renderedText, `${page.path}: frontend content changed`);
  } catch (error) { failures.push({ path: page.path, error: error.message }); }
 }
 console.log(JSON.stringify({ pages: seed.pages.length, passed: seed.pages.length-failures.length, failures }, null, 2));
 if (failures.length) process.exitCode = 1;
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
