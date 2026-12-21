import forms from '../data/forms.json' with {type:'json'};
const inbox='Form inbox', defaults='Email notifications', rule='Email rules by form';
const statuses={new:'Νέα',in_progress:'Σε εξέλιξη',closed:'Ολοκληρωμένη'};
const delivery={disabled:'Ανενεργή',pending:'Σε αναμονή',sending:'Αποστολή',sent:'Στάλθηκε',failed:'Αποτυχία'};
const mailFields=['enabled','recipients','replyTo','subject','message'];
const hints={
 recipients:'Έως 20 διευθύνσεις email, χωρισμένες με κόμμα ή νέα γραμμή.',
 message:'Το {{adminUrl}} γίνεται σύνδεσμος προς την υποβολή στο Strapi.',
};
const article = 'News and publications';
const department = 'Departments and clinics';
const dateFormat = new Intl.DateTimeFormat('el-GR',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Athens'});
const columns = {
 [inbox]:{formId:'string',createdAt:'datetime',handlingStatus:'enumeration',notificationStatus:'enumeration'},
 [article]: { title:'string', date:'datetime' },
 [department]: { name:'string', phone:'string', floor:'string' },
};
const labels = {
 enabled:'Ενεργοποίηση ειδοποιήσεων',recipients:'Παραλήπτες',replyTo:'Διεύθυνση απάντησης',subject:'Θέμα email',message:'Πρότυπο μηνύματος',
 formId:'Φόρμα',createdAt:'Ημερομηνία υποβολής',handlingStatus:'Κατάσταση',notificationStatus:'Ειδοποίηση email',
 answers:'Απαντήσεις',notes:'Εσωτερικές σημειώσεις',question:'Ερώτηση',answer:'Απάντηση',
 title:'Τίτλος', titleEn:'Τίτλος στα αγγλικά', summary:'Περίληψη', summaryEn:'Περίληψη στα αγγλικά',
 body:'Κείμενο', bodyEn:'Κείμενο στα αγγλικά', category:'Κατηγορία', date:'Ημερομηνία δημοσίευσης',
 featured:'Κεντρική ανακοίνωση', cover:'Εικόνα εξωφύλλου', coverAlt:'Περιγραφή εικόνας',
 name:'Ονομασία', phone:'Τηλέφωνο', floor:'Όροφος', description:'Περιγραφή', sector:'Τομέας',
 visitingNotes:'Πληροφορίες επίσκεψης', photo:'Φωτογραφία', slug:'Όνομα στη διεύθυνση της σελίδας',
 path:'Διεύθυνση σελίδας', seoTitle:'Τίτλος στα αποτελέσματα αναζήτησης',
 seoDescription:'Περιγραφή στα αποτελέσματα αναζήτησης', email:'Email', address:'Διεύθυνση',
 navigation:'Κύριο μενού', footer:'Σύνδεσμοι στο κάτω μέρος', bookingUrl:'Σύνδεσμος για ραντεβού',
 registrationUrl:'Σύνδεσμος εγγραφής', appointmentsPhone:'Τηλέφωνο ραντεβού',
 emergencyPhone:'Τηλέφωνο επειγόντων', secretariatHours:'Ωράριο γραμματείας', postalCode:'Ταχυδρομικός κώδικας',
 links:'Σύνδεσμοι', sections:'Πρόσθετες ενότητες', label:'Κείμενο συνδέσμου', href:'Διεύθυνση συνδέσμου',
};
const technical = new Set(['id','documentId','legacyId','originalImage','sourceTitle','sortOrder','navigationOrder']);

export function simpleList(data) {
 const fields=columns[data.layout.settings?.displayName];
 if (!fields) return data;
 const displayedHeaders=Object.entries(fields).map(([name,type])=>({
  name,attribute:{type},sortable:true,searchable:true,
  ...data.displayedHeaders.find(header=>header.name===name),label:labels[name],
  ...(data.layout.settings.displayName===inbox ? {cellFormatter:row=>name==='createdAt'?dateFormat.format(new Date(row.createdAt)):({formId:forms,handlingStatus:statuses,notificationStatus:delivery}[name]?.[row[name]] || row[name])} : {}),
  ...(name==='date' ? {cellFormatter:row=>row.date ? dateFormat.format(new Date(row.date)) : '—'} : {}),
 }));
 return {...data,displayedHeaders};
}

export function simpleEdit(data) {
 const {layout}=data;
 const model=layout.settings?.displayName;
 if ([defaults,rule].includes(model)) {
  const individual=model===rule;
  const fields=layout.layout.flat(2);
  const rows=mailFields.flatMap(name=>{
   const field=fields.find(item=>item.name===name);
   if(!field) return [];
   const label=name==='enabled' ? (individual?'Ειδοποιήσεις για αυτή τη φόρμα':'Ειδοποιήσεις για όλες τις φόρμες') : labels[name];
   return [[{...field,size:12,label,hint:hints[name],...(name==='enabled'?{type:'nnk-email',individual}:{})}]];
  });
  return {...data,layout:{...layout,layout:[rows],settings:{...layout.settings,mainField:individual?'name':layout.settings.mainField}}};
 }
 if (![article,department,'Pages','Site settings',inbox].includes(model)) return data;
 const mainField=columns[model] ? Object.keys(columns[model])[0] : layout.settings.mainField;
 const rows=panel=>panel.map(row=>row.filter(field=>!technical.has(field.name))
  .map(field=>({...field,label:labels[field.name] || field.label}))).filter(row=>row.length);
 const panels=layout.layout.map(rows).filter(panel=>panel.length);
 if(model===inbox) {
  const fields=panels.flat(2);
  const visible=['formId','answers','handlingStatus','notes','notificationStatus'].map(name=>fields.find(f=>f.name===name)).filter(Boolean);
  panels.splice(0,panels.length,visible.map(field=>[{...field,size:12}]));
 }
 if(model===article) {
  const fields=new Map(panels.flat(2).map(field=>[field.name,field]));
  fields.delete('summary');
  fields.delete('summaryEn');
  const featured=fields.get('featured');
  if(featured) fields.set('featured',{...featured,hint:'Αν επιλεγούν πολλές, εμφανίζεται πρώτη η νεότερη από αυτές.'});
  const groups=[['title','titleEn'],['body'],['bodyEn'],
   ['category','featured'],['date'],['cover'],['coverAlt']];
  const ordered=groups.map(names=>names.map(name=>fields.get(name)).filter(Boolean)
   .map(field=>{
    fields.delete(field.name);
    return {...field,size:12/names.length,...(field.name==='cover'?{type:'nnk-cover'}:{})};
   })).filter(row=>row.length);
  panels.splice(0,panels.length,[...ordered,...Array.from(fields.values(),field=>[field])]);
 }
 const components={...layout.components};
 const answer=components['content.answer'];
 if(answer) components['content.answer']={...answer,layout:rows(answer.layout)};
 const link=components['content.link'];
 if(link) components['content.link']={...link,layout:rows(link.layout)};
 return {...data,layout:{...layout,components,layout:panels,settings:{...layout.settings,mainField}}};
}

export function registerEditorFields(app) {
 const editorOnly=fn=>data=>document.body.classList.contains('nnk-editor') || [defaults,rule,inbox].includes(data.layout?.settings?.displayName) || location.pathname.includes('api::submission.submission') ? fn(data) : data;
 const root='Admin/CM/pages/';
 app.registerHook(root+'ListView/inject-column-in-table',editorOnly(simpleList));
 app.registerHook(root+'ListView/inject-in-filters',editorOnly(data=>({
  ...data,displayedFilters:data.displayedFilters.filter(f=>location.pathname.includes('api::submission.submission')?['formId','createdAt','handlingStatus','notificationStatus'].includes(f.name):!technical.has(f.name))
   .map(f=>({...f,label:labels[f.name] || f.label})),
 })));
 app.registerHook(root+'EditView/mutate-edit-view-layout',editorOnly(simpleEdit));
}
