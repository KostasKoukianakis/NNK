import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, useFetchClient, Page } from '@strapi/strapi/admin';
import { Box, Button, Flex, Typography } from '@strapi/design-system';
import { styled } from 'styled-components';
import navigation from './navigation.json';
import { buildPageTree, filterPageTree } from './page-tree-model.mjs';

const uid='api::page.page';
const list='/content-manager/collection-types/'+uid;
const Surface=styled.main`
 padding: 32px clamp(16px,3vw,48px) 64px; color:${({theme})=>theme.colors.neutral800};
 h1 {font-size:3.6rem;line-height:1.2;margin:0 0 12px;}
 h2 {font-size:2.4rem;margin:32px 0 16px;}
 p {font-size:1.8rem;line-height:1.5;}
 .actions {display:flex;flex-wrap:wrap;gap:12px;margin:24px 0;align-items:end;}
 label {display:grid;gap:8px;font-size:2rem;flex:1;min-width:220px;}
 input {width:100%;min-height:48px;border:1px solid ${({theme})=>theme.colors.neutral300};border-radius:8px;padding:8px 14px;background:${({theme})=>theme.colors.neutral0};color:inherit;font-size:2.2rem;}
 ul {list-style:none;padding:0;margin:0;}
 .branch {margin:0 0 8px;}
 .row {display:flex;align-items:center;gap:12px;min-height:60px;padding:10px 14px;background:${({theme})=>theme.colors.neutral0};border:1px solid ${({theme})=>theme.colors.neutral200};border-radius:10px;}
 .toggle {flex:0 0 40px;width:40px;height:40px;border:1px solid ${({theme})=>theme.colors.neutral300};border-radius:8px;background:transparent;color:inherit;font-size:2.4rem;cursor:pointer;}
 .leaf {flex:0 0 40px;text-align:center;color:${({theme})=>theme.colors.primary600};font-size:2.4rem;}
 .name {font-size:2.2rem;line-height:1.4;overflow-wrap:anywhere;flex:1;min-width:0;}
 a.name {color:${({theme})=>theme.colors.primary600};text-decoration:none;}
 a.name:hover {text-decoration:underline;}
 .badge {font-size:1.6rem;color:${({theme})=>theme.colors.neutral600};white-space:nowrap;}
 .children {margin:8px 0 12px 20px;padding-left:20px;border-left:2px solid ${({theme})=>theme.colors.neutral300};}
 .toggle:focus-visible,a:focus-visible,input:focus-visible {outline:3px solid ${({theme})=>theme.colors.primary600};outline-offset:3px;}
 @media(max-width:700px){.row{gap:8px;padding:8px;flex-wrap:wrap}.name{font-size:2rem}.badge{margin-left:48px}.children{margin-left:12px;padding-left:12px}}
`;
function Branch({node,open,toggle,search}) {
 const expanded=!!search||open.has(node.id),hasChildren=node.children.length>0;
 const childrenId=`branch-${node.id.replace(/[^\w-]/g,'-')}`;
 const external=!node.href.startsWith('/')||node.href.startsWith('//');
 return <li className="branch"><div className="row">
  {hasChildren?<button className="toggle" type="button" disabled={!!search} aria-label={`${expanded?'Σύμπτυξη':'Ανάπτυξη'}: ${node.label}`} aria-expanded={expanded} aria-controls={childrenId} onClick={()=>toggle(node.id)}>{expanded?'−':'+'}</button>:<span className="leaf" aria-hidden="true">·</span>}
  {node.record?<Link className="name" to={`${list}/${node.record.documentId}`}>{node.label}</Link>:<span className="name">{node.label}</span>}
  <span className="badge">{hasChildren?`${node.children.length} ${node.children.length===1?'υποενότητα':'υποενότητες'}`:external?'Εξωτερικός πάροχος':node.record?({published:'Δημοσιευμένη',modified:'Με αλλαγές',draft:'Πρόχειρο'}[node.record.status]||'Πρόχειρο'):'Σύνδεσμος μενού'}</span>
 </div>{hasChildren&&expanded&&<ul className="children" id={childrenId}>{node.children.map(child=><Branch key={child.id} node={child} open={open} toggle={toggle} search={search}/>)}</ul>}</li>;
}
export default function PageTree() {
 const client=useFetchClient();
 const {permissions,user}=useAuth('NNKPageTree',state=>state);
 const can=action=>user?.roles?.some(role=>role.code==='strapi-super-admin')||permissions?.some(permission=>permission.action===`plugin::content-manager.explorer.${action}`&&permission.subject===uid);
 const allowed=can('read');
 const [pages,setPages]=useState([]),[menu,setMenu]=useState(navigation),[loading,setLoading]=useState(true),[error,setError]=useState(''),[search,setSearch]=useState('');
 const [open,setOpen]=useState(()=>{try{const saved=JSON.parse(sessionStorage.getItem('nnk-page-tree-open'));if(Array.isArray(saved))return new Set(saved);}catch{}return new Set(navigation.filter(node=>node.children.length).map(node=>node.id));});
 useEffect(()=>{try{sessionStorage.setItem('nnk-page-tree-open',JSON.stringify([...open]));}catch{}},[open]);
 useEffect(()=>{
  let active=true;
  async function load(){
   if(!allowed){setLoading(false);return;}
   try {
    const records=[];let page=1,totalPages=1;
    do {const {data}=await client.get(list,{params:{page,pageSize:100,sort:'navigationOrder:ASC'}});records.push(...data.results);totalPages=data.pagination.pageCount;page++;}while(page<=totalPages);
    const {data:content}=await client.get('/api/website/content',{params:{path:'/'}});
    const current=content.settings?.navigation?.length?content.settings.navigation.map((link,index)=>({id:`custom-${index}`,label:link.label,href:link.href,children:[]})):navigation;
    if(active){setPages(records);setMenu(current);setLoading(false);}
   }catch(error){if(active){setError(error.response?.status===403?'Δεν έχετε πρόσβαση στις σελίδες.':'Δεν φορτώθηκαν οι σελίδες. Δοκιμάστε ανανέωση.');setLoading(false);}}
  }
  load();return()=>{active=false;};
 },[client,allowed]);
 const tree=useMemo(()=>buildPageTree(menu,pages),[menu,pages]);
 const visible=useMemo(()=>({main:filterPageTree(tree.main,search),extra:filterPageTree(tree.extra,search)}),[tree,search]);
 const toggle=id=>setOpen(previous=>{const next=new Set(previous);next.has(id)?next.delete(id):next.add(id);return next;});
 const expandAll=()=>{const ids=[];const visit=nodes=>nodes.forEach(node=>{if(node.children.length)ids.push(node.id);visit(node.children);});visit(tree.main);visit(tree.extra);setOpen(new Set(ids));};
 if(!allowed)return <Page.NoPermissions/>;
 return <><Page.Title>Σελίδες</Page.Title><Surface id="main-content" tabIndex={-1}><Flex justifyContent="space-between" gap={4} wrap="wrap"><Box><h1>Σελίδες</h1><p>Η διακλάδωση του navbar. Ανοίξτε μια ενότητα και επιλέξτε τη σελίδα για επεξεργασία.</p></Box>{can('create')&&<Button tag={Link} to={`${list}/create`}>Νέα σελίδα</Button>}</Flex>
  <div className="actions"><label>Αναζήτηση σελίδας<input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Τίτλος ή διεύθυνση σελίδας"/></label><Button variant="secondary" disabled={!!search.trim()} onClick={expandAll}>Ανάπτυξη όλων</Button><Button variant="tertiary" disabled={!!search.trim()} onClick={()=>setOpen(new Set())}>Σύμπτυξη όλων</Button></div>
  {loading?<Typography>Φόρτωση σελίδων…</Typography>:error?<p role="alert">{error}</p>:<><ul aria-label="Σελίδες όπως στο navbar">{visible.main.map(node=><Branch key={node.id} node={node} open={open} toggle={toggle} search={search}/>)}</ul>{visible.extra.length>0&&<><h2>Σελίδες εκτός κύριου navbar</h2><ul aria-label="Πρόσθετες σελίδες">{visible.extra.map(node=><Branch key={node.id} node={node} open={open} toggle={toggle} search={search}/>)}</ul></>}{!visible.main.length&&!visible.extra.length&&<p>Δεν βρέθηκαν σελίδες.</p>}</>}
 </Surface></>;
}
