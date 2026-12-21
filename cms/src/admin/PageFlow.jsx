import React, { useMemo, useState } from 'react';
import { InputRenderer, useForm, useStrapiApp } from '@strapi/strapi/admin';
import { useDocumentRBAC } from '@strapi/content-manager/strapi-admin';
import { styled } from 'styled-components';
import { arrange } from './flow-model.mjs';
import baseline from '../data/baseline.json';
import orders from './flow.json';

const Stream = styled.section`
 min-width:0;
 color:${p=>p.theme.colors.neutral800};
 font-size:2.2rem;
 h2 { font-size:2.6rem; font-weight:600; margin-bottom:1.6rem; }
 details,article { border-bottom:1px solid ${p=>p.theme.colors.neutral200}; }
 summary { cursor:pointer; padding:1.6rem 1rem; line-height:1.4; overflow-wrap:anywhere; }
 summary:hover, details[open] summary { background:${p=>p.theme.colors.primary100}; color:${p=>p.theme.colors.primary600}; }
 .pair { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,32rem),1fr)); gap:2rem; padding:2rem 1rem; align-items:start; }
 .pair > * { min-width:0; }
`;

function Phrase({prefix,access}) {
 const [open,setOpen]=useState(false);
 const greek=useForm('Phrase',s=>s.values.texts[prefix.split('.')[1]]?.greek);
 const el=access(prefix+'.greek'), en=access(prefix+'.english');
 if (!el.read && !en.read) return null;
 return <details onToggle={e=>setOpen(e.currentTarget.open)}>
  <summary>{el.read && greek || 'Κείμενο'}</summary>
  {open && <div className="pair">
   {el.read && <InputRenderer name={prefix+'.greek'} type="text" label="Ελληνικό κείμενο" required disabled={el.disabled}/>}
   {en.read && <InputRenderer name={prefix+'.english'} type="text" label="Αγγλικό κείμενο" disabled={en.disabled} hint="Αν μείνει κενό, εμφανίζεται το ελληνικό κείμενο."/>}
  </div>}
 </details>;
}

const clinicFields = [
 ['clinicPhone','Τηλέφωνο','phone'],['clinicFloor','Όροφος','location_floor'],
 ['clinicDescription','Περιγραφή τμήματος','description'],['clinicNotes','Πληροφορίες επίσκεψης','visiting_notes'],
];
const sectors={surgical:'Χειρουργικός τομέας',pathology:'Παθολογικός τομέας',laboratory:'Εργαστηριακός τομέας',dental:'Οδοντιατρικός τομέας',emergency:'Επείγοντα',outpatient:'Εξωτερικά ιατρεία'};
function PageFlow({disabled,mediaAttribute}) {
 const page=useForm('PageFlow',s=>s.initialValues);
 const Media=useStrapiApp('PageFlow',s=>s.fields.media);
 const permissions=useDocumentRBAC('PageFlow',s=>s);
 const items=useMemo(()=>arrange(page,orders[page.path] || []),[page]);
 const access=name=>{
  const {canUserAction,canReadFields,canUpdateFields}=permissions;
  return {read:canUserAction(name,canReadFields),disabled:disabled || !canUserAction(name,canUpdateFields)};
 };
 const clinic=baseline.departments.find(d=>page.path==='/departments/'+d.slug);
 const photo=clinic && baseline.photography[clinic.slug]?.src;
 const managed=new Set();
 const translation=(key,label)=>{
  const source=clinic[key]?.replace(/\s+/g,' ').trim();
  if (!source) return null;
  const index=page.texts?.findIndex(t=>t.source===source);
  if (!(index>=0)) return null;
  managed.add(index);
  const name='texts.'+index+'.english';
  return key!=='phone' && access(name).read && <InputRenderer name={name} type="text" label={label+' στα αγγλικά'} disabled={access(name).disabled}/>;
 };
 const change=useForm('Clinic',s=>s.onChange);
 const sector=useForm('Clinic',s=>s.values.clinicSector);
 return <Stream>
  {clinic && <>
   <h2>Στοιχεία τμήματος</h2>
   <div className="pair">
    {access('clinicSector').read && <label>Τομέας καταλόγου
     <select style={{display:'block',width:'100%',padding:'1rem',font:'inherit',color:'inherit',background:'inherit'}} disabled={access('clinicSector').disabled} value={sector || clinic.sector} onChange={e=>change('clinicSector',e.target.value)}>
      {Object.entries(sectors).map(([id,label])=><option key={id} value={id}>{label}</option>)}
     </select>
    </label>}
    {translation('name','Ονομασία')}
   </div>
   {clinicFields.map(([name,label,key])=><div key={name} className="pair">
    {access(name).read && <InputRenderer name={name} type={['clinicPhone','clinicFloor'].includes(name)?'string':'text'} label={label} disabled={access(name).disabled}/>}
    {translation(key,label)}
   </div>)}
   {!page.media?.some(m=>m.source===photo) && access('clinicPhoto').read && <Media name="clinicPhoto" attribute={{...mediaAttribute,allowedTypes:['images']}} layoutSize={12} label="Φωτογραφία τμήματος" disabled={access('clinicPhoto').disabled}/>}
  </>}
  <h2>Περιεχόμενο σελίδας</h2>
  {items.map(({group,index})=>{
   const prefix=group+'.'+index;
   if(group==='texts') return managed.has(index)?null:<Phrase key={prefix} prefix={prefix} access={access}/>;
   const file=access(prefix+'.file'), alt=access(prefix+'.alt');
   if (!file.read) return null;
   const source=page.media[index].source || '';
   const label=source===photo ? 'Φωτογραφία τμήματος' : /\.(mp4|webm|mov)$/i.test(source) ? (source.includes('mobile')?'Βίντεο για κινητά':'Βίντεο') : source.includes('poster')?'Εξώφυλλο βίντεο':'Εικόνα';
   return <article className="pair" key={prefix}>
    <Media name={prefix+'.file'} attribute={mediaAttribute} layoutSize={6} label={label} disabled={file.disabled}/>
    {alt.read && <InputRenderer name={prefix+'.alt'} type="string" label="Εναλλακτικό κείμενο" disabled={alt.disabled}/>}
   </article>;
  })}
 </Stream>;
}

export function registerPageFlow(app) {
 app.addFields({type:'nnk-flow',Component:PageFlow});
 app.registerHook('Admin/CM/pages/EditView/mutate-edit-view-layout',payload=>{
  const {layout}=payload;
  const fields=layout.layout.flat(2);
  const media=layout.components['content.media']?.layout.flat().find(f=>f.name==='file');
  if (!media || !fields.some(f=>f.name==='texts') || !fields.some(f=>f.name==='media') ||
      !/\/api::page\.page\/(?!create(?:$|\/))[^/]+\/?$/.test(location.pathname)) return payload;
  const panels=layout.layout.map(panel=>panel.map(row=>row.filter(f=>f.name!=='media' && !f.name.startsWith('clinic')).map(f=>
   f.name==='texts' ? {...f,name:'texts.greek',type:'nnk-flow',size:12,mediaAttribute:media.attribute} : f
  )).filter(row=>row.length)).filter(panel=>panel.length);
  return {...payload,layout:{...layout,layout:panels}};
 });
}
