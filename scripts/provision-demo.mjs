// Run with node --env-file=.env.local scripts/provision-demo.mjs.
// The service key stays local; deployment never needs it.
import { createClient } from '@supabase/supabase-js';
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
const schema = process.env.NEXT_PUBLIC_SUPABASE_DB_SCHEMA || 'nnk_demo';
const bucket = process.env.NNK_RESULTS_BUCKET || 'nnk-demo-results';
if (!url || !secret || !['nnk_demo', 'public'].includes(schema)) throw new Error('Set the URL, server-only service key and demo schema in .env.local.');
if (process.env.NNK_DEMO_MODE !== 'true') throw new Error('Provisioning requires NNK_DEMO_MODE=true.');
const supabase = createClient(url, secret, { db: { schema }, auth: { persistSession: false, autoRefreshToken: false } });
const output = new URL(`../.demo/${new URL(url).hostname}/`, import.meta.url);
const identityPath = new URL('accounts.json', output);
mkdirSync(output, { recursive: true, mode: 0o700 });
let accounts;
if (existsSync(identityPath)) {
  const saved = JSON.parse(readFileSync(identityPath, 'utf8'));
  if (saved.url !== url) throw new Error('Credentials belong to a different database. Use a separate private credentials directory.');
  accounts = saved.accounts;
} else {
  accounts = [
    ['patient', 'patient', 'Αλέξανδρος Δοκιμαστικός'],
    ['patient2', 'patient', 'Μαρία Δοκιμαστική'],
    ['doctor', 'doctor', 'Ιωάννης Δοκιμαστικός'],
    ['doctor2', 'doctor', 'Ελένη Δοκιμαστική'],
    ['secretariat', 'admin', 'Γραμματεία Demo'],
  ].map(([key, role, name]) => ({ key, role, name, id: randomUUID(), email: `nnk.${key}@example.invalid`, password: randomBytes(18).toString('base64url') }));
  writeFileSync(identityPath, JSON.stringify({ url, accounts }, null, 2), { mode: 0o600 });
}
const ensure = (result, context) => { if (result.error) throw new Error(`${context}: ${result.error.message}`); return result.data; };
for (const account of accounts) {
  const existing = await supabase.auth.admin.getUserById(account.id);
  if (!existing.data?.user) {
    // Admin-generated app metadata cannot be edited by an ordinary user.
    const data = ensure(await supabase.auth.admin.createUser({ id: account.id, email: account.email, password: account.password, email_confirm: true, app_metadata: { nnk_app: 'nnk_demo', role: account.role }, user_metadata: { full_name: account.name } }), 'Create fictional account');
    if (data.user.id !== account.id) throw new Error('Unexpected auth identity.');
  } else if (existing.data.user.app_metadata.nnk_app !== 'nnk_demo') throw new Error('Refusing to change a non-NNK identity.');
  ensure(await supabase.from('users').upsert({ id: account.id, role: account.role }), 'Create NNK identity');
  ensure(await supabase.from('profiles').upsert({ id: account.id, full_name: account.name, amka: null, phone: null, dob: null, rank_or_status: 'Εικονικός λογαριασμός επίδειξης' }), 'Create fictional profile');
}
writeFileSync(new URL('credentials.md', output), '# NNK — Ιδιωτικοί λογαριασμοί επίδειξης\n\nΜόνο εικονικά δεδομένα. Μην αναρτήσετε αυτό το αρχείο στον ιστότοπο.\n\n| Ρόλος | Email | Κωδικός |\n|---|---|---|\n' + accounts.map(a => `| ${a.role} (${a.name}) | ${a.email} | ${a.password} |`).join('\n') + '\n', { mode: 0o600 });
const find = key => accounts.find(a => a.key === key);
const departments = ensure(await supabase.from('departments').select('id,slug'), 'Read catalog');
const department = departments.find(d => d.slug === 'orthopediki');
const otherDepartment = departments.find(d => d.slug === 'kardiologiki') || departments.find(d => d.id !== department?.id && d.slug !== 'epeigonta');
if (!department || !otherDepartment) throw new Error('Apply catalog.sql before provisioning.');
for (const [key, dep, specialty] of [['doctor', department, 'Ορθοπεδικός — Demo'], ['doctor2', otherDepartment, 'Ιατρός — Demo']]) {
  const account = find(key);
  const doctor = ensure(await supabase.from('doctors').upsert({ id: account.id, user_id: account.id, full_name: account.name, specialty, bio: 'Εικονικό βιογραφικό για επίδειξη της διαχείρισης ιατρικού προσωπικού.', department_id: dep.id, is_published: true }), 'Create demo doctor');
  void doctor;
  for (let weekday=1; weekday<=5; weekday++) {
    const old = ensure(await supabase.from('doctor_schedules').select('id').eq('doctor_id', account.id).eq('weekday', weekday), 'Read demo schedule');
    if (!old.length) ensure(await supabase.from('doctor_schedules').insert({ doctor_id: account.id, weekday, start_time:'09:00', end_time:'13:00', slot_minutes:20 }), 'Create schedule');
  }
}
const past = new Date(Date.now()-7*86400000).toISOString();
const seeds = [
  ['patient','doctor',department.id,'completed',past],
  ['patient2','doctor2',otherDepartment.id,'completed',past],
];
for (const [patientKey, doctorKey, dep, status, at] of seeds) {
  const exists = ensure(await supabase.from('appointments').select('id').eq('patient_id',find(patientKey).id).eq('doctor_id',find(doctorKey).id).eq('status',status).limit(1), 'Read demo appointment');
  if (!exists.length) ensure(await supabase.from('appointments').insert({patient_id:find(patientKey).id,doctor_id:find(doctorKey).id,department_id:dep,appointment_date:at,status,notes:'Εικονική επίσκεψη για την παρουσίαση.'}), 'Seed visit');
}
for (const [patientKey, doctorKey, dep, status] of [['patient','doctor',department.id,'pending'],['patient2','doctor2',otherDepartment.id,'confirmed']]) {
  const old=ensure(await supabase.from('appointments').select('id').eq('patient_id',find(patientKey).id).eq('doctor_id',find(doctorKey).id).in('status',['pending','confirmed']).gt('appointment_date',new Date().toISOString()).limit(1),'Read future demo visit');
  if(!old.length) {
    const slots=ensure(await supabase.rpc('available_appointment_slots',{p_doctor:find(doctorKey).id}),'Read demo availability');
    if(slots.length) ensure(await supabase.from('appointments').insert({patient_id:find(patientKey).id,doctor_id:find(doctorKey).id,department_id:dep,appointment_date:slots[0].slot_at,status,notes:'Εικονικό ραντεβού παρουσίασης.'}),'Seed future appointment');
  }
}
for (const [key, published, title] of [
  ['welcome', true, 'Δοκιμαστική παρουσίαση ψηφιακών υπηρεσιών ΝΝΚ'],
  ['booking', true, 'Ηλεκτρονικό αίτημα ραντεβού — επίδειξη λειτουργίας'],
  ['draft', false, 'Προσχέδιο ανακοίνωσης — ορατό μόνο στη γραμματεία'],
]) {
  const old = ensure(await supabase.from('announcements').select('id').eq('title',title).limit(1), 'Read demo article');
  if (!old.length) ensure(await supabase.from('announcements').insert({ title, content:'Το παρόν κείμενο αποτελεί δοκιμαστικό περιεχόμενο για την παρουσίαση του ιστοτόπου. Δεν αποτελεί επίσημη ανακοίνωση του Ναυτικού Νοσοκομείου Κρήτης.\n\nΗ γραμματεία μπορεί να επεξεργάζεται το κείμενο και να επιλέγει πότε δημοσιεύεται στον ιστότοπο.', category:'Επιστημονικές Ανακοινώσεις', image_path:key==='booking'?'/media/hospital/ypervariki.webp':'/media/hospital/epeigonta.webp', author_id:find('secretariat').id, published_at:published?new Date().toISOString():null }), 'Seed article');
}
// A valid one-page PDF carrying only an explicit demonstration notice.
const stream='BT /F1 20 Tf 60 760 Td (NNK - DEMONSTRATION ONLY) Tj 0 -40 Td /F1 12 Tf (Fictional document. No medical data. Not a medical result.) Tj ET';
const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',`<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`];
let pdf='%PDF-1.4\n';const offsets=[0];objects.forEach((o,i)=>{offsets.push(Buffer.byteLength(pdf));pdf+=`${i+1} 0 obj\n${o}\nendobj\n`;});const xref=Buffer.byteLength(pdf);pdf+=`xref\n0 6\n0000000000 65535 f \n`+offsets.slice(1).map(n=>`${String(n).padStart(10,'0')} 00000 n \n`).join('')+`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
writeFileSync(new URL('sample.pdf',output),pdf,{mode:0o600});
for (const [suffix, release] of [['released',true],['private',false]]) {
  const path=`${find('patient').id}/demo-${suffix}.pdf`;
  const upload=await supabase.storage.from(bucket).upload(path,Buffer.from(pdf),{contentType:'application/pdf',upsert:false});
  if(upload.error && !/already exists|duplicate/i.test(upload.error.message)) throw new Error(upload.error.message);
  const old=ensure(await supabase.from('test_results').select('id').eq('storage_path',path),'Read demo PDF');
  if(!old.length) ensure(await supabase.from('test_results').insert({patient_id:find('patient').id,title:release?'Δοκιμαστικό διαθέσιμο PDF':'Δοκιμαστικό PDF σε αναμονή',storage_path:path,released_at:release?new Date().toISOString():null}),'Seed PDF');
}
console.log('Provisioned five fictional accounts, two doctors, schedules, visits, articles and private demo PDFs. Credentials are saved privately under .demo/<database-host>/credentials.md');
