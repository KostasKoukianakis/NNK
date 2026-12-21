/* Read-only content export. The resulting private seed never contains env values. */
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...args) { return originalResolve.call(this, request.startsWith('@/') ? path.join(root, 'src', request.slice(2)) : request, parent, ...args); };
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText, filename);
const { flattenMenu, MENU } = require('../src/lib/content/site-map.ts');
const { CLINIC_PAGES } = require('../src/lib/content/hospital-services.ts');
const { applyClinicDirectory } = require('../src/lib/content/clinic-directory.ts');
const { getFallbackDepartments, getFallbackDoctors } = require('../src/lib/content/departments.ts');
const { ANNOUNCEMENT_SEED } = require('../src/lib/content/announcements.ts');
const { DEPARTMENT_PHOTOGRAPHY } = require('../src/lib/content/department-photography.ts');
const { HOSPITAL, PATIENT_SERVICES } = require('../src/lib/constants.ts');
const english = require('../src/lib/i18n/en.json');
const norm = v => v.replace(/\s+/g,' ').trim();
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dir,e.name)) : [path.join(dir,e.name)]);
const sourceFiles = walk(path.join(root,'src')).filter(f => /\.(tsx?|mjs)$/.test(f) && !f.includes('/(admin)/') && !f.includes('/(patient)/') && !f.includes('/(account)/') && !f.includes('/(auth)/') && !f.includes('/dashboard/'));
const occurrences = new Map();
const direct = new Map();
const dependencies = new Map();
for (const filename of sourceFiles) {
 const source = fs.readFileSync(filename,'utf8');
 const ast = ts.createSourceFile(filename,source,ts.ScriptTarget.Latest,true,filename.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
 const texts = new Set(), deps = [];
 function visit(node) {
  if ((ts.isStringLiteralLike(node) || ts.isJsxText(node)) && (/[\u0370-\u03ff\u1f00-\u1fff]/.test(node.text) || /^\+?\d[\d ()·.+/-]{1,39}$/.test(node.text) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(node.text))) {
   const value = norm(node.text); if (value) { texts.add(value); const files=occurrences.get(value)||[];files.push(filename);occurrences.set(value,files); }
  }
  if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
   const spec = node.moduleSpecifier?.text;
   if (spec && (spec.startsWith('@/') || spec.startsWith('.'))) {
    const base=spec.startsWith('@/')?path.join(root,'src',spec.slice(2)):path.resolve(path.dirname(filename),spec);
    const resolved=[base+'.ts',base+'.tsx',path.join(base,'index.ts'),path.join(base,'index.tsx')].find(f=>fs.existsSync(f));
    if (resolved) deps.push(resolved);
   }
  }
  ts.forEachChild(node,visit);
 }
 visit(ast); direct.set(filename,texts);dependencies.set(filename,deps);
}
function reachable(file, seen=new Set()) { if(seen.has(file))return seen;seen.add(file);for(const d of dependencies.get(file)||[])reachable(d,seen);return seen; }
const menu = flattenMenu();
const routes = new Map(menu.filter(n=>n.url.startsWith('/') && !n.url.startsWith('/portal') && !n.url.includes('?')).map(n=>[n.url.split('#')[0],{title:n.title,path:n.url.split('#')[0]}]));
for(const file of sourceFiles.filter(f=>f.includes('/(public)/') && f.endsWith('/page.tsx') && !f.includes('['))) {
 const route='/' + path.relative(path.join(root,'src/app/(public)'),path.dirname(file));
 const p=route.replace(/\/$/,'')||'/';const metadataTitle = fs.readFileSync(file,'utf8').match(/(?:const metadata[^=]*=\s*\{|localizeMetadata\(\{)\s*title:\s*["']([^"']+)/)?.[1]; routes.set(p,{title:metadataTitle||routes.get(p)?.title||({'/':'Αρχική','/hospital':'Το νοσοκομείο','/organization':'Οργάνωση','/phones':'Τηλεφωνικός κατάλογος','/privacy':'Απόρρητο'}[p])||path.basename(p),path:p,file});
}
for(const department of getFallbackDepartments())routes.set('/departments/'+department.slug,{title:department.name,path:'/departments/'+department.slug});
const commonRoots=['src/app/(public)/layout.tsx','src/app/layout.tsx'];
const commonFiles=new Set(commonRoots.flatMap(f=>[...reachable(path.join(root,f))]));
const commonTexts=new Set([...commonFiles].flatMap(f=>[...direct.get(f)||[]]));
const groupTexts=new Map(),pages=[];
const assigned=new Set();
for(const route of routes.values()) {
 const file=route.file || (route.path.startsWith('/p/') ? path.join(root,'src/app/(public)/p/[...slug]/page.tsx') : route.path.startsWith('/departments/') ? path.join(root,'src/app/(public)/departments/[slug]/page.tsx') : null);
 const files=file?reachable(file):new Set();
 const texts=[...new Set([...files].flatMap(f=>[...direct.get(f)||[]]))].filter(t=>!commonTexts.has(t));
 // Shared source modules have one canonical editor rather than duplicated translations.
 const local=[];
 for(const source of texts) {
  const owner=occurrences.get(source)?.[0]||file;
  if(owner===file && !route.path.startsWith('/p/') && !route.path.startsWith('/departments/')) {local.push(source);assigned.add(source);}
  else {const key=path.relative(path.join(root,'src'),owner||file);const set=groupTexts.get(key)||new Set();set.add(source);groupTexts.set(key,set);assigned.add(source);}
 }
 pages.push({ title:route.title,path:route.path,texts:local.map(source=>({label:source.slice(0,100),source,greek:source,english:english[source]||''})),sections:[],links:[] });
}
for(const source of [...commonTexts,...Object.keys(english)])if(!assigned.has(source)) {
 const owner=occurrences.get(source)?.[0];const key=owner?path.relative(path.join(root,'src'),owner):'shared/other-labels';
 const set=groupTexts.get(key)||new Set();set.add(source);groupTexts.set(key,set);
}
const groups=[...groupTexts].map(([key,texts])=>({key,title:key.replace(/^(components|lib)\//,'').replace(/\.(tsx?|mjs)$/,''),texts:[...texts].map(source=>({label:source.slice(0,100),source,greek:source,english:english[source]||''}))}));
groups.push({key:'shared/contact-details',title:'Contact details and numeric labels',texts:[...occurrences.keys()].filter(value=>!/[\u0370-\u03ff\u1f00-\u1fff]/.test(value)).map(source=>({label:source,source,greek:source,english:source}))});
groups.push({key:'shared/hospital-statistics',title:'Hospital statistics',texts:[...new Set([HOSPITAL.beds,HOSPITAL.bedsSurge,HOSPITAL.operatingRooms,HOSPITAL.annualOutpatientVisits,HOSPITAL.annualAdmissions])].map(value=>({label:String(value),source:String(value),greek:new Intl.NumberFormat('el-GR').format(value),english:new Intl.NumberFormat('en-GB').format(value)}))});
const media=walk(path.join(root,'public')).filter(f=>/\.(webp|png|jpe?g|mp4|pdf)$/i.test(f) && !f.includes('/dashboard/')).map(f=>({source:'/'+path.relative(path.join(root,'public'),f),label:path.basename(f),alt:path.basename(f).replace(/[-_]/g,' ')}));
function markdown(blocks) { return blocks.map(b => {
 const parts=p=>(p||[]).map(v=>typeof v==='string'?v:'bold'in v?`**${v.bold}**`:`[${v.link}](${v.href})`).join('');
 if(b.type==='figure')return `![${b.alt}](${b.src})\n\n${b.caption}`;
 if(b.type==='ul')return b.items.map(v=>'- '+(typeof v==='string'?v:`**${v.label}** ${v.text}`)).join('\n');
 if(b.type==='spacer')return '';
 return (b.type==='h2'?'## ':b.type==='h3'?'### ':b.type==='quote'?'> ':'')+(b.parts?parts(b.parts):b.text||'');
 }).join('\n\n'); }
async function main(){
 let submissions=[];
 let departments=getFallbackDepartments(),people=getFallbackDoctors();
 let articles=ANNOUNCEMENT_SEED.map(a=>({...a,markdown:markdown(a.body)}));
 if(process.argv.includes('--read-legacy')) {
  const env=Object.fromEntries(fs.readFileSync(path.join(root,'.env.local'),'utf8').split('\n').filter(l=>/^[A-Z_]+=/.test(l)).map(l=>{const i=l.indexOf('=');return[l.slice(0,i),l.slice(i+1).replace(/^['"]|['"]$/g,'')];}));
  const {createClient}=require('@supabase/supabase-js');
  const client=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{db:{schema:env.NEXT_PUBLIC_SUPABASE_DB_SCHEMA||'public'},auth:{persistSession:false}});
  const {data,error}=await client.from('announcements').select('id,title,content,published_at,category,image_path').not('published_at','is',null);
  if(error)throw new Error('Legacy public article export failed');
  const departmentRows=await client.from('departments').select('id,name,slug,description,location_floor,phone,sector,visiting_notes,is_bookable,sort_order,created_at').order('sort_order');
  const personRows=await client.from('doctors').select('id,department_id,specialty,bio,full_name,rank_title,is_published,created_at').eq('is_published',true);
  if(departmentRows.error || personRows.error)throw new Error('Legacy public directory export failed');
  departments=departmentRows.data.filter(d=>!['ourologiki','dermatologiki','gastrenterologiko'].includes(d.slug)).map(d=>{const normalized={...d,slug:d.slug==='pnevmonologiko'?'pneumonologiko':d.slug};return {...applyClinicDirectory(normalized),description:CLINIC_PAGES[normalized.slug]?.lead[0]??d.description};});
  const slugs=new Set(departments.map(d=>d.slug));
  departments.push(...getFallbackDepartments().filter(d=>!slugs.has(d.slug)));
  people=personRows.data;

  if(process.argv.includes('--include-submissions')) {
   if(!env.SUPABASE_SERVICE_ROLE_KEY)throw new Error('Legacy service credential required for inbox export');
   const service=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,{db:{schema:env.NEXT_PUBLIC_SUPABASE_DB_SCHEMA||'public'},auth:{persistSession:false}});
   for(let from=0;;from+=500){const batch=await service.from('form_submissions').select('id,form_id,answers,payload_hash,status,created_at').order('id').range(from,from+499);if(batch.error)throw new Error('Legacy inbox export failed');submissions.push(...batch.data);if(batch.data.length<500)break;}
  }
  articles=data.map(a=>({...a,image:a.image_path,markdown:a.content,alt:a.title}));
 }
 const output={version:1,exportedAt:new Date().toISOString(),pages,groups,media,articles,submissions,photography:DEPARTMENT_PHOTOGRAPHY,departments,people,site:{name:HOSPITAL.name,email:HOSPITAL.email,phone:HOSPITAL.phones.secretariat,address:HOSPITAL.addressLine,bookingUrl:PATIENT_SERVICES.home,registrationUrl:PATIENT_SERVICES.register,appointmentsPhone:HOSPITAL.phones.appointments[0],emergencyPhone:HOSPITAL.phones.emergency[0],secretariatHours:HOSPITAL.secretariatHours,postalCode:HOSPITAL.postalCode,navigation:[],footer:[]}};
 if(process.argv.includes('--capture-pages')) {
  const capture=require('../cms/scripts/capture-pages.cjs');
  const {translate}=require('../src/lib/i18n/translate.ts');
  const {getFeedbackFormByPath}=require('../src/lib/content/feedback-forms.ts');
  const collect=value=>typeof value==='string'?(/[\u0370-\u03ff\u1f00-\u1fff]/.test(value)?[norm(value)]:[]):Array.isArray(value)?value.flatMap(collect):value&&typeof value==='object'?Object.values(value).flatMap(collect):[];
  output.pages=await capture(output,{base:process.env.NNK_CAPTURE_URL||'http://localhost:3122',cms:process.env.NNK_CAPTURE_CMS_URL||'http://localhost:1338',translate,forms:pathname=>collect(getFeedbackFormByPath(pathname.split('/').filter(Boolean).slice(1)))});
  output.pageCaptureVersion=1;
 }
 output.pageHierarchy=require('../cms/scripts/page-hierarchy.cjs')(MENU,require('../src/components/organization/service-design.ts').SECTOR_DESIGNS,output.pages.map(page=>page.path));
 if(process.argv.includes('--hierarchy-only')) {
  fs.writeFileSync(path.join(root,'.demo/cms-page-hierarchy.json'),JSON.stringify(output.pageHierarchy,null,2),{mode:0o600});
  console.log(JSON.stringify({hierarchy:output.pageHierarchy.length}));return;
 }
 fs.mkdirSync(path.join(root,'.demo'),{recursive:true});fs.writeFileSync(path.join(root,'.demo/cms-seed.json'),JSON.stringify(output,null,2),{mode:0o600});
 console.log(JSON.stringify({pages:output.pages.length,groups:groups.length,texts:groups.reduce((n,g)=>n+g.texts.length,0)+output.pages.reduce((n,p)=>n+p.texts.length,0),media:media.length,articles:articles.length,departments:output.departments.length,submissions:submissions.length}));
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
