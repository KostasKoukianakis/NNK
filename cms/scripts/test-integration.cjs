const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { randomUUID, randomBytes } = require('node:crypto');
const sharp = require('sharp');
const { createStrapi } = require('@strapi/strapi');
const cmsRoot=path.resolve(__dirname,'..');
process.chdir(cmsRoot);
process.loadEnvFile('.env');
if(process.env.EMAIL_DELIVERY_ENABLED==='true' || process.env.DATABASE_HOST!=='127.0.0.1' && process.env.DATABASE_HOST)throw new Error('Tests require the isolated local CMS with email disabled');
const base='http://127.0.0.1:1338';
const model=name=>`/content-manager/collection-types/api::${name}.${name}`;
async function main(){
 const app=await createStrapi({appDir:cmsRoot,distDir:path.join(cmsRoot,'dist')}).load();
 app.config.set('admin.autoOpen',false);
 const pages=[],users=[],uploads=[],receipts=[],articles=[];
 const accounts=JSON.parse(readFileSync(path.join(cmsRoot,'../.demo/strapi-admin.json')));
 const http=async(p,method='GET',body,token)=>{
  const response=await fetch(base+p,{method,headers:{...(token?{Authorization:`Bearer ${token}`} : {}),...(body===undefined||body instanceof FormData?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:body instanceof FormData?body:JSON.stringify(body)});
  const text=await response.text();let data;try{data=JSON.parse(text);}catch{data=text;}
  return {status:response.status,data,headers:response.headers};
 };
 try {
  await app.listen();
  app.cron.stop();
  const login=await http('/admin/login','POST',{email:accounts.email,password:accounts.password});assert.equal(login.status,200);const token=login.data.data.token;
  const tokens={};
  for(const roleCode of ['nnk-content-editor','nnk-form-reviewer','nnk-email-manager']){
   const role=await app.db.query('admin::role').findOne({where:{code:roleCode}});assert.ok(role);
   const credentials={email:`qa-${randomUUID()}@example.invalid`,password:randomBytes(24).toString('base64url'),firstname:'Synthetic',lastname:'QA',isActive:true,roles:[role.id]};
   const user=await app.service('admin::user').create(credentials);users.push(user.id);
   const result=await http('/admin/login','POST',{email:credentials.email,password:credentials.password});assert.equal(result.status,200);tokens[roleCode]=result.data.data.token;
  }
  assert.equal((await http('/api/website/private/submission','POST',{})).status,401);
  for(const endpoint of ['/api/submissions','/api/email-settings','/api/notification-rules','/api/pages','/api/auth/local/register'])assert.ok([404,405].includes((await http(endpoint)).status));
  assert.equal((await http(model('submission'),'GET',undefined,tokens['nnk-content-editor'])).status,403);
  assert.equal((await http(model('article'),'GET',undefined,tokens['nnk-form-reviewer'])).status,403);
  assert.equal((await http(model('notification-rule'),'GET',undefined,tokens['nnk-content-editor'])).status,403);
  assert.equal((await http(model('submission'),'GET',undefined,tokens['nnk-email-manager'])).status,403);
  assert.equal((await http(model('notification-rule'),'GET',undefined,tokens['nnk-email-manager'])).status,200);
  console.log('PASS private API and native admin role separation');
  const route=`/p/cms-qa-${randomUUID()}`;
  const created=await http(model('page'),'POST',{title:'Synthetic CMS page',path:route,texts:[{label:'QA',source:'QA source',greek:'Published Greek QA',english:'Published English QA'}],sections:[{title:'Synthetic QA section',body:'Original QA body'}]},tokens['nnk-content-editor']);
  assert.ok([200,201].includes(created.status),JSON.stringify(created.data));const page=created.data.data||created.data;assert.ok(page.documentId);pages.push(page.documentId);
  assert.equal((await http('/api/website/content?path='+encodeURIComponent(route))).data.page,null);
  const published=await http(model('page')+'/'+page.documentId+'/actions/publish','POST',{},tokens['nnk-content-editor']);assert.equal(published.status,200,JSON.stringify(published.data));
  let content=(await http('/api/website/content?path='+encodeURIComponent(route))).data;assert.equal(content.texts['QA source'].el,'Published Greek QA');
  const frontend=await fetch('http://localhost:3122'+route);assert.equal(frontend.status,200);assert.ok((await frontend.text()).includes('Synthetic QA section'));
  assert.equal((await http(model('page')+'/'+page.documentId,'PUT',{title:'Synthetic CMS page edited',sections:[{title:'Synthetic QA section',body:'Changed QA body'}]},tokens['nnk-content-editor'])).status,200);
  assert.equal((await http('/api/website/content?path='+encodeURIComponent(route))).data.page.title,'Synthetic CMS page');
  assert.equal((await http(model('page')+'/'+page.documentId+'/actions/publish','POST',{},tokens['nnk-content-editor'])).status,200);
  content=(await http('/api/website/content?path='+encodeURIComponent(route))).data;assert.equal(content.page.title,'Synthetic CMS page edited');assert.equal(content.page.sections[0].body,'Changed QA body');
  const unsupported=new FormData();unsupported.append('files',new Blob(['Synthetic unsupported file'],{type:'text/plain'}),'unsupported.txt');assert.equal((await http('/upload','POST',unsupported,tokens['nnk-content-editor'])).status,400);
  const png=await sharp({create:{width:1700,height:1000,channels:3,background:'#146d9c'}}).png().toBuffer();const form=new FormData();form.append('files',new Blob([png],{type:'image/png'}),'synthetic-qa.png');
  const uploaded=await http('/upload','POST',form,tokens['nnk-content-editor']);assert.equal(uploaded.status,201,JSON.stringify(uploaded.data));const image=uploaded.data[0];uploads.push(image.id);assert.equal(image.mime,'image/webp');assert.ok(image.url.endsWith('.webp'));assert.ok(image.formats.small && image.formats.medium && image.formats.large);
  const existing=await app.documents('api::page.page').findOne({documentId:page.documentId,populate:['texts','sections']});
  assert.equal((await http(model('page')+'/'+page.documentId,'PUT',{media:[{label:'QA image',source:'/qa-original.jpg',file:image.id,alt:'Synthetic QA image'}]},tokens['nnk-content-editor'])).status,200);
  assert.equal((await http(model('page')+'/'+page.documentId+'/actions/publish','POST',{},tokens['nnk-content-editor'])).status,200);
  content=(await http('/api/website/content?path='+encodeURIComponent(route))).data;assert.equal(content.media['/qa-original.jpg'].mime,'image/webp');
  const imageResponse=await fetch('http://localhost:3122/api/cms/media'+image.url);assert.equal(imageResponse.status,200);assert.ok(imageResponse.headers.get('content-type').includes('image/webp'));
  assert.equal((await http(model('page')+'/'+page.documentId+'/actions/unpublish','POST',{},tokens['nnk-content-editor'])).status,200);
  assert.equal((await http('/api/website/content?path='+encodeURIComponent(route))).data.page,null);
  assert.equal((await fetch('http://localhost:3122'+route)).status,404);
  console.log('PASS native edit/publish/unpublish, frontend rendering, PNG-to-WebP upload and responsive media');
  const articleId='qa-'+randomUUID();
  const articleResult=await http(model('article'),'POST',{legacyId:articleId,title:'Synthetic article QA',titleEn:'Synthetic English article',summary:'Synthetic summary',category:'Synthetic QA category',date:new Date().toISOString(),body:`## Synthetic heading\n\nSynthetic article body\n\n![Inline QA image](http://localhost:1338${image.url})`},tokens['nnk-content-editor']);assert.equal(articleResult.status,201,JSON.stringify(articleResult.data));
  const article=articleResult.data.data||articleResult.data;articles.push(article.documentId);
  assert.ok(!(await http('/api/website/articles')).data.some(a=>a.id===articleId));
  assert.equal((await http(model('article')+'/'+article.documentId+'/actions/publish','POST',{},tokens['nnk-content-editor'])).status,200);
  assert.ok((await http('/api/website/articles')).data.some(a=>a.id===articleId));
  const articlePage=await fetch('http://localhost:3122/announcements/'+articleId);assert.equal(articlePage.status,200);const articleHtml=await articlePage.text();assert.match(articleHtml,/<p[^>]*>Synthetic article body<\/p>/);assert.ok(articleHtml.includes(encodeURIComponent('/api/cms/media'+image.url)));
  assert.equal((await http(model('article')+'/'+article.documentId,'PUT',{date:new Date(Date.now()+86400000).toISOString()},tokens['nnk-content-editor'])).status,200);
  assert.equal((await http(model('article')+'/'+article.documentId+'/actions/publish','POST',{},tokens['nnk-content-editor'])).status,200);
  assert.ok(!(await http('/api/website/articles')).data.some(a=>a.id===articleId));
  console.log('PASS native article draft/publish, Markdown frontend and future-date exclusion');
  const receipt=randomUUID();receipts.push(receipt);const payload={id:receipt,formId:'contact',answers:[{name:'message',label:'Synthetic question',value:'Synthetic confidential answer'}]};const integration=process.env.NNK_INTEGRATION_SECRET;
  const requests=await Promise.all(Array.from({length:5},()=>http('/api/website/private/submission','POST',payload,integration)));assert.ok(requests.every(r=>r.status===200),JSON.stringify(requests.map(r=>r.status)));
  assert.equal(await app.db.query('api::submission.submission').count({where:{receiptId:receipt}}),1);
  assert.equal((await http('/api/website/private/submission','POST',{...payload,answers:[{name:'message',label:'Synthetic question',value:'changed'}]},integration)).status,409);
  const saved=await app.documents('api::submission.submission').findFirst({filters:{receiptId:receipt},populate:['answers']});
  const reviewed=await http(model('submission')+'/'+saved.documentId,'PUT',{handlingStatus:'in_progress',notes:'Synthetic reviewer note'},tokens['nnk-form-reviewer']);assert.equal(reviewed.status,200,JSON.stringify(reviewed.data));
  const overwrite=await http(model('submission')+'/'+saved.documentId,'PUT',{answers:[{question:'Synthetic question',answer:'tampered'}]},token);assert.ok(overwrite.status>=400);
  const unchanged=await app.documents('api::submission.submission').findOne({documentId:saved.documentId,populate:['answers']});assert.equal(unchanged.answers[0].answer,'Synthetic confidential answer');assert.equal(unchanged.handlingStatus,'in_progress');
  const publicContent=JSON.stringify((await http('/api/website/content?path=%2F')).data);assert.ok(!publicContent.includes('Synthetic confidential answer'));assert.ok(!publicContent.includes('"recipients":'));
  const guard={bucket:'qa-'+randomUUID(),fingerprint:randomBytes(32).toString('hex'),limit:2,seconds:60};
  for(const expected of [true,true,false])assert.equal((await http('/api/website/private/attempt','POST',guard,integration)).data.allowed,expected);
  const proof={hash:randomBytes(32).toString('hex'),expires:new Date(Date.now()+60000).toISOString()};
  assert.equal((await http('/api/website/private/captcha','POST',proof,integration)).data.allowed,true);assert.equal((await http('/api/website/private/captcha','POST',proof,integration)).data.allowed,false);
  console.log('PASS concurrent receipt idempotency, immutable answers, review status, private data, durable rate/replay protection');
  const settingUid = 'api::email-setting.email-setting';
  const setting = await app.documents(settingUid).findFirst();
  const backup = Object.fromEntries(['enabled','recipients','subject','message','replyTo'].map(key => [key,setting[key]]));
  const emailService = app.plugin('email').service('email');
  const originalSend = emailService.send;
  const sent = [];
  const ruleStore=app.documents('api::notification-rule.notification-rule');
  const contactRule=await ruleStore.findFirst({filters:{formId:'contact'}});
  const oldRule=Object.fromEntries(['enabled','recipients','subject','message','replyTo'].map(key=>[key,contactRule[key]]));
  let failures = 1;
  try {
    const configured = await http('/content-manager/single-types/'+settingUid,'PUT',{enabled:true,recipients:'synthetic@example.invalid',subject:'Synthetic notification',message:'Open {{adminUrl}}',replyTo:'synthetic@example.invalid'},token);assert.equal(configured.status,200,JSON.stringify(configured.data));
    emailService.send = async message => { if(failures-->0)throw new Error('Synthetic mail failure');sent.push(message);return {messageId:'synthetic'}; };
    const updated=await http(model('notification-rule')+'/'+contactRule.documentId,'PUT',{enabled:true,recipients:'form-specific@example.invalid',subject:'Form-specific subject',message:'Form-specific notice {{adminUrl}}'},tokens['nnk-email-manager']);
    assert.equal(updated.status,200);
    process.env.EMAIL_DELIVERY_ENABLED='true';
    const mailReceipt=randomUUID();receipts.push(mailReceipt);
    assert.equal((await http('/api/website/private/submission','POST',{...payload,id:mailReceipt},integration)).status,200);
    const deliver = require('../src/services/notifications');
    await deliver(app);
    let row=await app.documents('api::submission.submission').findFirst({filters:{receiptId:mailReceipt}});assert.equal(row.notificationStatus,'failed');assert.equal(row.notificationAttempts,1);
    await deliver(app);row=await app.documents('api::submission.submission').findFirst({filters:{receiptId:mailReceipt}});assert.equal(row.notificationAttempts,1);
    await app.db.query('api::submission.submission').update({where:{receiptId:mailReceipt},data:{notificationNextAttemptAt:new Date(1)}});
    await Promise.all([deliver(app),deliver(app)]);
    row=await app.documents('api::submission.submission').findFirst({filters:{receiptId:mailReceipt}});assert.equal(row.notificationStatus,'sent');assert.equal(row.notificationAttempts,2);assert.equal(sent.length,1);
    assert.equal(sent[0].to[0],'form-specific@example.invalid');assert.equal(sent[0].subject,'Form-specific subject');assert.ok(sent[0].text.includes('/admin/content-manager/'));assert.ok(!JSON.stringify(sent[0]).includes('Synthetic confidential answer'));
    await deliver(app);assert.equal(sent.length,1);
    console.log('PASS global and form-specific recipients/templates, minimal notification, persisted failure/backoff, retry and concurrent claiming');
  } finally { process.env.EMAIL_DELIVERY_ENABLED='false'; emailService.send=originalSend; await ruleStore.update({documentId:contactRule.documentId,data:oldRule}); await app.documents(settingUid).update({documentId:setting.documentId,data:backup}); }
  const { testForms }=await import('../../scripts/test-cms-forms.mjs');await testForms(app);
 } finally {
  for(const id of articles)await app.documents('api::article.article').delete({documentId:id});
  for(const id of pages)await app.documents('api::page.page').delete({documentId:id});
  for(const id of receipts)await app.db.query('api::submission.submission').delete({where:{receiptId:id}});
  for(const id of uploads){const file=await app.db.query('plugin::upload.file').findOne({where:{id}});if(file)await app.plugin('upload').service('upload').remove(file);}
  for(const id of users)await app.service('admin::user').deleteById(id);
  await app.destroy();
 }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
