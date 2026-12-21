const { parseDocument } = require('htmlparser2');

const normalize = value => String(value || '').replace(/\s+/g, ' ').trim();
const meaningful = value => /[\p{L}\p{N}]/u.test(value);
function walk(node, visit) {
 if (['script', 'style', 'template'].includes(node.name)) return;
 visit(node);
 for (const child of node.children || []) walk(child, visit);
}
function textContent(node) {
 if (node.type === 'text') return node.data;
 if (['script', 'style', 'template'].includes(node.name)) return '';
 return (node.children || []).map(textContent).join('');
}
function assetPath(value, base) {
 const url = new URL(value, base);
 if (url.pathname === '/_next/image') return assetPath(url.searchParams.get('url'), base);
 return decodeURI(url.pathname).replace(/^\/api\/cms\/media/, '');
}

// Rendered route content avoids assigning every imported service/form to every page.
module.exports = async function capturePages(seed, { base, cms, translate, forms }) {
 const captured = [];
 for (const page of seed.pages) {
  const response = await fetch(new URL(page.path, base), { signal: AbortSignal.timeout(60000) });
  if (!response.ok) throw new Error(`Page capture ${page.path}: HTTP ${response.status}`);
  const effective = await fetch(new URL(`/api/website/content?path=${encodeURIComponent(page.path)}`, cms), { signal: AbortSignal.timeout(30000) });
  if (!effective.ok) throw new Error(`CMS capture ${page.path}: HTTP ${effective.status}`);
  const content = await effective.json();
  const document = parseDocument(await response.text(), { decodeEntities: true });
  let main;
  walk(document, node => { if (node.name === 'main' && !main) main = node; });
  if (!main) throw new Error(`No main content for ${page.path}`);
  const leaves = [], attributes = [], media = new Map(), events = [];
  const corpus = normalize(textContent(main));
  const mediaSources = new Map(Object.entries(content.media).filter(([key]) => key.startsWith('/')).map(([source, file]) => [assetPath(file.url, cms), source]));
  const addMedia = (value, alt) => {
   if (!value || /^(data:|blob:)/.test(value)) return;
   const asset = assetPath(value, base);
   const source = mediaSources.get(asset) || seed.media.find(item => item.source === asset)?.source;
   if (!source) throw new Error(`Unmapped page asset ${page.path}: ${asset}`);
   const previous = media.get(source);
   if (!previous) events.push({ media: source });
   media.set(source, { source, label: alt || previous?.label || source.split('/').pop(), alt: alt || previous?.alt || '', fileUrl: content.media[source]?.url });
  };
  walk(main, node => {
   if (node.type === 'text' && meaningful(normalize(node.data))) {
    leaves.push(normalize(node.data));
    events.push({ text: normalize(node.data) });
   }
   for (const name of ['alt', 'title', 'placeholder', 'aria-label', 'aria-description']) {
    const value = normalize(node.attribs?.[name]);
    if (meaningful(value)) {
     attributes.push(value);
     events.push({ attribute: value });
    }
   }
   if (['img', 'video', 'source'].includes(node.name)) {
    addMedia(node.attribs.src, node.attribs.alt);
    addMedia(node.attribs.poster, 'Αφίσα βίντεο');
   }
   for (const match of (node.attribs?.style || '').matchAll(/url\(["']?([^"')]+)["']?\)/g)) addMedia(match[1], 'Εικόνα φόντου');
  });
  // Later questionnaire steps are not present in the initial server-rendered HTML.
  const extra = forms(page.path);
  const values = new Set([...leaves, ...attributes, ...extra]);
  const texts = new Map();
  const candidates = new Map(seed.groups.flatMap(group => group.texts).concat(page.texts).map(item => [item.source, item]));
  for (const [source, value] of Object.entries(content.texts)) candidates.set(source, { source, greek: value.el, english: value.en });
  for (const [source, item] of candidates) {
   const greek = content.texts[source]?.el || item.greek || source;
   if (values.has(normalize(greek)) || (greek.length > 12 && corpus.includes(normalize(greek)))) {
    texts.set(source, { label: item.label || source.slice(0, 100), source, greek, english: content.texts[source]?.en || item.english || translate(source, 'en') });
   }
  }
  for (const value of values) {
   if (![...texts.values()].some(item => normalize(item.greek) === value)) texts.set(value, { label: value.slice(0, 100), source: value, greek: value, english: translate(value, 'en') });
  }
  const position = item => { const index = corpus.indexOf(normalize(item.greek)); return index < 0 ? Number.MAX_SAFE_INTEGER : index; };
  captured.push({ ...page, events, texts: [...texts.values()].sort((a,b) => position(a)-position(b)), media: [...media.values()], capturedPath: new URL(response.url).pathname, renderedText: corpus });
  console.log(JSON.stringify({ path: page.path, texts: texts.size, media: media.size }));
 }
 return captured;
};
