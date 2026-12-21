module.exports = function pageHierarchy(menu, sectors, paths) {
 const available = new Set(paths);
 const placements = new Map();
 let sequence = 1;
 const route = url => url?.startsWith('/') && !url.startsWith('//') && !url.includes('#') && !url.includes('?') ? url : null;
 function visit(nodes, ancestors = []) {
  for (const node of nodes) {
   const current = route(node.url);
   const parents = ancestors.filter(value => value !== current);
   const parent = parents.at(-1) || null;
   const order = sequence++;
   if (available.has(current) && (!placements.has(current) || placements.get(current).depth < parents.length)) placements.set(current, { path: current, parentPath: parent, navigationOrder: order, depth: parents.length });
   visit(node.children || [], current && available.has(current) ? [...parents, current] : ancestors);
  }
 }
 visit(menu);
 // Sector pages also list clinics that are absent from the compact main menu.
 for (const [sector, design] of Object.entries(sectors)) {
  const parentPath = `/p/${sector}`;
  if (!available.has(parentPath)) continue;
  for (const slug of design.slugs) {
   const pathname = `/departments/${slug}`;
   if (available.has(pathname) && !placements.has(pathname)) placements.set(pathname, { path: pathname, parentPath, navigationOrder: sequence++, depth: 3 });
  }
 }
 // Contact is a primary destination; its hospital menu entry is a shortcut.
 if (available.has('/contact')) placements.set('/contact', { path: '/contact', parentPath: null, navigationOrder: sequence++, depth: 0 });
 const secondary = { '/about':'/hospital', '/history':'/hospital', '/mission':'/hospital', '/contribution':'/hospital', '/doctors':'/departments', '/departments/epeigonta':'/departments' };
 for (const pathname of paths) if (!placements.has(pathname)) {
  const parentPath = secondary[pathname] || null;
  if (parentPath && !available.has(parentPath)) throw new Error(`Missing parent ${parentPath}`);
  placements.set(pathname, { path: pathname, parentPath, navigationOrder: pathname==='/' ? 0 : sequence++, depth: parentPath ? 1 : 0 });
 }
 const result = [...placements.values()];
 const byPath = new Map(result.map(item => [item.path, item]));
 for (const row of result) {
  const seen = new Set([row.path]);
  let parent = row.parentPath;
  while (parent) {
   if (!byPath.has(parent)) throw new Error(`Missing parent ${parent}`);
   if (seen.has(parent)) throw new Error(`Hierarchy cycle ${row.path}`);
   seen.add(parent);
   parent = byPath.get(parent).parentPath;
  }
 }
 return result;
};
