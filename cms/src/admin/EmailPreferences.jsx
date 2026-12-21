import React, { useEffect, useState } from 'react';
import { InputRenderer } from '@strapi/strapi/admin';
import { useFetchClient } from '@strapi/strapi/admin';
import { Link } from 'react-router-dom';
import { styled } from 'styled-components';
import forms from '../data/forms.json';

const Panel = styled.section`
 color:${p=>p.theme.colors.neutral800};
 font-size:2rem;
 line-height:1.45;
 h2 { font-size:2.5rem; font-weight:600; margin-bottom:.8rem; }
 .choices {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,32rem),1fr));gap:1rem;margin:1.6rem 0 3rem;}
 a {display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:1.4rem;border-radius:8px;
    color:${p=>p.theme.colors.primary600};background:${p=>p.theme.colors.primary100};font-weight:600;text-decoration:none;}
 a:hover, a:focus-visible {outline:2px solid currentColor;}
`;
const rules='/content-manager/collection-types/api::notification-rule.notification-rule';
const settings='/content-manager/single-types/api::email-setting.email-setting';

function FormLinks() {
 const {get}=useFetchClient();
 const [rows,setRows]=useState(null);
 useEffect(()=>{
  let alive=true;
  get(rules,{params:{pageSize:20}}).then(({data})=>{
   if(alive) setRows(data.results);
  }).catch(()=>{if(alive) setRows([]);});
  return ()=>{alive=false;};
 },[get]);
 return <>
  <h2>Ρυθμίσεις ανά φόρμα</h2>
  <p>Επίλεξε φόρμα για διαφορετικούς παραλήπτες ή μήνυμα. Τα κενά πεδία χρησιμοποιούν τις κοινές ρυθμίσεις.</p>
  <div className="choices">{rows===null ? 'Φόρτωση…' : Object.entries(forms).map(([id,label])=>{
   const row=rows.find(item=>item.formId===id);
   return row ? <Link key={id} to={rules+'/'+row.documentId}>{label}{row.enabled===false?' (ανενεργή)':''}<span aria-hidden="true">→</span></Link> : <span key={id}>{label} — μη διαθέσιμη</span>;
  })}</div>
  <h2>Κοινές ρυθμίσεις</h2>
  <p>Η αποστολή απαιτεί ενεργό διακομιστή email. Οι απαντήσεις παραμένουν στο Strapi.</p>
 </>;
}

export default function EmailPreferences({individual,...props}) {
 return <Panel>
  {individual ? <div className="choices"><Link to={settings}>← Διαχείριση email</Link></div> : <FormLinks/>}
  <InputRenderer {...props} type="boolean"/>
 </Panel>;
}
