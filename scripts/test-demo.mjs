import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const schema=process.env.NEXT_PUBLIC_SUPABASE_DB_SCHEMA;
const bucket=process.env.NNK_RESULTS_BUCKET;
if(process.env.NNK_DEMO_MODE!=='true'||!url||!key) throw new Error('Requires configured fictional demo.');
const {accounts}=JSON.parse(readFileSync(new URL(`../.demo/${new URL(url).hostname}/accounts.json`,import.meta.url),'utf8'));
const client=(secret=key)=>createClient(url,secret,{db:{schema},auth:{persistSession:false,autoRefreshToken:false}});
const ok=(r)=>{assert.equal(r.error,null,r.error?.message);return r.data;};
const users={};
for(const a of accounts){ const c=client();ok(await c.auth.signInWithPassword({email:a.email,password:a.password}));users[a.key]={c,id:a.id}; }
const anon=client();
const {patient:p,patient2:p2,doctor:d,doctor2:d2,secretariat:admin}=users;
const service=client(process.env.SUPABASE_SERVICE_ROLE_KEY);
const created=[]; let articleId; let uploadedPath; let resultId;
try {
  assert.equal(ok(await anon.from('announcements').select('id').is('published_at',null)).length,0,'Anonymous draft leak');
  assert.equal(ok(await d.c.from('announcements').select('id').is('published_at',null)).length,0,'Doctor draft leak');
  assert.ok(ok(await admin.c.from('announcements').select('id').is('published_at',null)).length>0,'Admin draft missing');
  assert.equal(ok(await p.c.from('profiles').select('id').eq('id',p2.id)).length,0,'Cross-patient profile leak');
  const escalation=await p.c.from('users').update({role:'admin'}).eq('id',p.id).select('role');
  assert.ok(escalation.error||!escalation.data?.length,'Role escalation succeeded');
  assert.equal(ok(await p.c.from('users').select('role').eq('id',p.id).single()).role,'patient');
  const dep=ok(await d.c.from('doctors').select('department_id').eq('user_id',d.id).single()).department_id;
  const slots=ok(await p.c.rpc('available_appointment_slots',{p_doctor:d.id}));
  assert.ok(slots.length>1,'No schedule slots');
  const race=await Promise.all([p.c.rpc('request_appointment',{p_doctor:d.id,p_department:dep,p_at:slots[0].slot_at}),p2.c.rpc('request_appointment',{p_doctor:d.id,p_department:dep,p_at:slots[0].slot_at})]);
  assert.equal(race.filter(r=>!r.error).length,1,'Concurrent double booking');
  const won=race.findIndex(r=>!r.error), owner=won===0?p:p2, stranger=won===0?p2:p;
  const id=race[won].data;created.push(id);
  assert.equal(ok(await stranger.c.from('appointments').select('id').eq('id',id)).length,0,'Cross-patient appointment leak');
  assert.equal(ok(await d2.c.from('appointments').select('id').eq('id',id)).length,0,'Cross-doctor appointment leak');
  assert.ok((await stranger.c.rpc('change_appointment_status',{p_id:id,p_status:'cancelled'})).error,'Stranger cancelled appointment');
  assert.ok((await d2.c.rpc('change_appointment_status',{p_id:id,p_status:'confirmed'})).error,'Unassigned doctor confirmed appointment');
  assert.ok((await owner.c.rpc('change_appointment_status',{p_id:id,p_status:'confirmed'})).error,'Patient confirmed own request');
  ok(await admin.c.rpc('change_appointment_status',{p_id:id,p_status:'confirmed'}));
  assert.equal(ok(await d.c.from('appointments').select('status').eq('id',id).single()).status,'confirmed');
  assert.ok((await d.c.rpc('change_appointment_status',{p_id:id,p_status:'completed'})).error,'Future visit completed');
  ok(await owner.c.rpc('change_appointment_status',{p_id:id,p_status:'cancelled'}));
  assert.ok(ok(await owner.c.rpc('available_appointment_slots',{p_doctor:d.id})).some(s=>s.slot_at===slots[0].slot_at),'Cancelled slot not released');
  const pending=ok(await admin.c.from('test_results').select('id,storage_path').eq('patient_id',p.id).is('released_at',null)).find(r=>r.storage_path.endsWith('demo-private.pdf'));
  const released=ok(await p.c.from('test_results').select('id,storage_path').eq('patient_id',p.id)).find(r=>r.storage_path.endsWith('demo-released.pdf'));
  assert.ok(pending&&released,'Missing demo PDFs');
  assert.equal(ok(await p.c.from('test_results').select('id').eq('id',pending.id)).length,0,'Unreleased result metadata leak');
  assert.ok((await p.c.storage.from(bucket).createSignedUrl(pending.storage_path,30)).error,'Unreleased PDF leak');
  assert.ok((await p2.c.storage.from(bucket).createSignedUrl(released.storage_path,30)).error,'Cross-patient PDF leak');
  assert.ok((await d2.c.storage.from(bucket).createSignedUrl(released.storage_path,30)).error,'Cross-doctor PDF leak');
  const signed=ok(await p.c.storage.from(bucket).createSignedUrl(released.storage_path,30));
  const pdf=await fetch(signed.signedUrl);assert.equal(pdf.status,200);assert.ok((await pdf.text()).startsWith('%PDF-'));
  uploadedPath=`${p.id}/${randomUUID()}.pdf`;
  const bytes=readFileSync(new URL(`../.demo/${new URL(url).hostname}/sample.pdf`,import.meta.url));
  ok(await d.c.storage.from(bucket).upload(uploadedPath,bytes,{contentType:'application/pdf'}));
  resultId=ok(await d.c.from('test_results').insert({patient_id:p.id,title:'Δοκιμή αποδέσμευσης',storage_path:uploadedPath}).select('id').single()).id;
  assert.ok((await p.c.storage.from(bucket).createSignedUrl(uploadedPath,30)).error);
  ok(await d.c.from('test_results').update({released_at:new Date().toISOString()}).eq('id',resultId));
  ok(await p.c.storage.from(bucket).createSignedUrl(uploadedPath,30));
  const article=ok(await admin.c.from('announcements').insert({title:'Δοκιμαστικό τεστ δημοσίευσης',content:'Fictional test announcement content.',author_id:admin.id}).select('id').single());articleId=article.id;
  assert.equal(ok(await anon.from('announcements').select('id').eq('id',articleId)).length,0);
  ok(await admin.c.from('announcements').update({published_at:new Date().toISOString()}).eq('id',articleId));
  assert.equal(ok(await anon.from('announcements').select('id').eq('id',articleId)).length,1);
  assert.ok((await d.c.from('announcements').insert({title:'Not allowed',content:'Not allowed'})).error,'Doctor published news');
  // Shared-project guards must override broad pre-existing authenticated policies.
  if(schema==='nnk_demo') {
    const forbidden=await p.c.schema('public').from('users').select('id');
    assert.ok(forbidden.error||forbidden.data.length===0,'Demo identity entered other app schema');
  }
  console.log('PASS: role isolation, profiles, concurrent booking, secretariat approval, doctor scope, cancellation, private/released PDFs, upload/release and news draft/publication.');
} finally {
  if(articleId) ok(await service.from('announcements').delete().eq('id',articleId));
  if(resultId) ok(await service.from('test_results').delete().eq('id',resultId));
  if(uploadedPath) ok(await service.storage.from(bucket).remove([uploadedPath]));
  if(created.length) ok(await service.from('appointments').delete().in('id',created));
}
