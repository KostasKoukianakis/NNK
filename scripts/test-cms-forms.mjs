import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { solveChallenge } from 'altcha-lib';
import { deriveKey } from 'altcha-lib/algorithms/pbkdf2';
const require = createRequire(import.meta.url);
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,filename);
const { FEEDBACK_FORMS } = require('../src/lib/content/feedback-forms.ts');
export async function testForms(app) {
 const origin='http://localhost:3122';
 const ids=[];
 const ip=()=>`198.18.${Math.floor(Math.random()*240)}.${Math.floor(Math.random()*240)}`;
 async function proof(purpose) {
  const r=await fetch(`${origin}/api/challenge?purpose=${purpose}`,{headers:{'x-forwarded-for':ip()}});assert.equal(r.status,200);
  const challenge=await r.json();const solution=await solveChallenge({challenge,deriveKey});assert.ok(solution);
  return Buffer.from(JSON.stringify({challenge,solution})).toString('base64');
 }
 const post=(path,body)=>fetch(origin+path,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin,'x-forwarded-for':ip()},body:JSON.stringify(body)});
 try {
  for(const form of Object.values(FEEDBACK_FORMS)) {
   const answers={};
   for(const step of form.steps)for(const field of step.fields) {
    if(field.type==='section' || field.when && !field.when.equals.includes(answers[field.when.field]||''))continue;
    answers[field.name]=field.type==='checkbox'?'on':field.type==='email'?'synthetic@example.invalid':field.type==='tel'?'0000000000':['number','scale'].includes(field.type)?String(field.min??1):field.options?field.options[0]:field.type==='rating'?'Πολύ καλές':'Synthetic submission';
   }
   const id=randomUUID();ids.push(id);
   const payload={submissionId:id,formId:form.id,answers,altcha:await proof('feedback')};
   const response=await post('/api/feedback',payload);assert.equal(response.status,200,await response.text());
   const stored=await app.documents('api::submission.submission').findFirst({filters:{receiptId:id},populate:['answers']});
   assert.equal(stored.formId,form.id);assert.ok(stored.answers.length);assert.equal(stored.notificationStatus,'disabled');
   assert.equal((await post('/api/feedback',payload)).status,400,'Proof must be single-use');
  }
  const id=randomUUID();ids.push(id);
  const response=await post('/api/contact',{submissionId:id,firstName:'Synthetic',lastName:'Test',email:'synthetic@example.invalid',phone:'0000000000',organization:'Synthetic QA',message:'CMS form delivery test',purposes:['info'],website:'',altcha:await proof('contact')});
  assert.equal(response.status,200,await response.text());
  assert.equal((await app.documents('api::submission.submission').findFirst({filters:{receiptId:id}})).formId,'contact');
  assert.equal((await post('/api/contact',{submissionId:randomUUID(),email:'invalid'})).status,400);
  for(const path of ['/admin/submissions','/login','/account/security']) {const r=await fetch(origin+path,{redirect:'manual'});assert.equal(r.status,307);assert.equal(r.headers.get('location'),'http://localhost:1338/admin');}
  for(const path of ['/api/appointments','/api/results'])assert.equal((await fetch(origin+path)).status,410);
  console.log('PASS all six frontend forms, CAPTCHA replay rejection, disabled email, legacy routes');
 } finally {for(const id of ids)await app.db.query('api::submission.submission').delete({where:{receiptId:id}});}
}
