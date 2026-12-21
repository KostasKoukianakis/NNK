// Compact stable identifiers keep the admin bundle independent of translated copy.
export function keyFor(group, source) {
 let hash = 2166136261;
 for (const char of group + ':' + source) hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
 return (hash >>> 0).toString(36);
}

export function arrange(page, order) {
 const ranks = new Map(order.map((key,index) => [key,index]));
 return ['texts','media'].flatMap(group => (page[group] || []).map((item,index) => ({
  group, index, rank: ranks.get(keyFor(group,item.source)) ?? Infinity,
 }))).sort((a,b) => a.rank-b.rank);
}
