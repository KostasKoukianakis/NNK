export function pagePath(href) {
 if (typeof href!=='string' || !href.startsWith('/') || href.startsWith('//')) return null;
 return href.split(/[?#]/)[0];
}
export function buildPageTree(navigation,pages) {
 const records = new Map(pages.map(page=>[page.path,page]));
 const used = new Set();
 const branch = node=>{
  const record=records.get(pagePath(node.href));
  if(record)used.add(record.documentId);
  return {...node,record,children:(node.children||[]).map(branch)};
 };
 const main=navigation.map(branch);
 const remaining=pages.filter(page=>page.path!=='*'&&!used.has(page.documentId));
 const leftovers=new Set(remaining.map(page=>page.documentId));
 const extraBranch=(page,ancestors=new Set())=>{
  const seen=new Set([...ancestors,page.documentId]);
  return {id:`extra-${page.documentId}`,label:page.title,href:page.path,record:page,children:remaining.filter(child=>child.parent?.documentId===page.documentId&&!seen.has(child.documentId)).sort(compare).map(child=>extraBranch(child,seen))};
 };
 const extra=remaining.filter(page=>!leftovers.has(page.parent?.documentId)).sort(compare).map(page=>extraBranch(page));
 return {main,extra};
}
function compare(a,b) {return (a.navigationOrder??10000)-(b.navigationOrder??10000)||a.title.localeCompare(b.title,'el');}
export function filterPageTree(nodes,query) {
 const normalized=query.trim().toLocaleLowerCase('el');
 if(!normalized)return nodes;
 return nodes.flatMap(node=>{
  if(`${node.label} ${node.href}`.toLocaleLowerCase('el').includes(normalized))return [node];
  const children=filterPageTree(node.children,query);
  return children.length?[{...node,children}]:[];
 });
}
