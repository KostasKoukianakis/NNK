const clinics = require('../../../services/clinic-pages');
const { timingSafeEqual, createHash } = require('node:crypto');
const baseline = require('../../../data/baseline.json');
const UID = 'api::page.page';
function authorized(ctx) {
 const secret = process.env.NNK_INTEGRATION_SECRET;
 const actual = ctx.get('authorization');
 if (!secret || secret.length < 32) return false;
 const a = Buffer.from(actual), b = Buffer.from(`Bearer ${secret}`);
 return a.length === b.length && timingSafeEqual(a, b);
}
const media = file => file ? { url: file.url, alternativeText: file.alternativeText, width: file.width, height: file.height, formats: file.formats, mime: file.mime } : null;
module.exports = {
 async content(ctx) {
  const path = typeof ctx.query.path === 'string' ? ctx.query.path : '/';
  if (path.length > 300 || !path.startsWith('/') || path.startsWith('//')) return ctx.badRequest();
  const pages = await strapi.documents(UID).findMany({ status: 'published', filters: { path: { $in: ['*', path] } }, populate: { texts: true, links: true, media: { populate: ['file'] }, sections: { populate: ['image'] } } });
  const texts = {}, files = {}, links = {};
  const groups = await strapi.documents('api::content-group.content-group').findMany({ status: 'published', populate: ['texts'], limit: 500 });
  for (const group of groups) for (const t of group.texts || []) texts[t.source] = { el: t.greek, en: t.english || t.greek };
  for (const page of pages.sort((a,b) => a.path === '*' ? -1 : b.path === '*' ? 1 : 0)) {
   for (const t of page.texts || []) texts[t.source] = { el: t.greek, en: t.english || t.greek };
   for (const m of page.media || []) if (m.file) files[m.source] = { ...media(m.file), alt: m.alt, changed: m.initialFileId ? m.file.id !== m.initialFileId : true };
   for (const l of page.links || []) links[l.label] = l.href;
  }
  const translatedArticles = await strapi.documents('api::article.article').findMany({ status: 'published', filters: { date: { $lte: new Date().toISOString() } }, fields: ['title','titleEn','summary','summaryEn'], limit: 500 });
  for (const a of translatedArticles) { if (a.titleEn) texts[a.title] = { el: a.title, en: a.titleEn }; if (a.summaryEn) texts[a.summary] = { el: a.summary, en: a.summaryEn }; }
  const page = pages.find(p => p.path === path);
  const settings = await strapi.documents('api::site-setting.site-setting').findFirst({ status: 'published', populate: ['navigation','footer'] });
  const setText = (source, value) => { if (source && value && source !== value) texts[source.replace(/\s+/g,' ').trim()] = { el: value, en: value }; };
  const setPhone = (source, value) => { if (source && value) { setText(source,value); links[`tel:+30${source.replace(/\s+/g,'')}`] = `tel:+30${value.replace(/\s+/g,'')}`; } };
  if (settings) {
   for (const key of ['name','email','address','secretariatHours','postalCode']) setText(baseline.site[key],settings[key]);
   setPhone(baseline.site.phone,settings.phone); setPhone(baseline.site.appointmentsPhone,settings.appointmentsPhone); setPhone(baseline.site.emergencyPhone,settings.emergencyPhone);
   if (settings.email) links[`mailto:${baseline.site.email}`] = `mailto:${settings.email}`;
   if (settings.bookingUrl) links[baseline.site.bookingUrl] = settings.bookingUrl;
   if (settings.registrationUrl) links[baseline.site.registrationUrl] = settings.registrationUrl;
  }
  if (page?.sourceTitle && page.title !== page.sourceTitle) texts[page.sourceTitle] = { el: page.title, en: page.title };
  const departments = await clinics.published(strapi);
  for (const department of departments) {
   const original = baseline.departments.find(d=>d.slug===department.slug);
   if (!original) continue;
   setText(original.name,department.name);
   setText(original.description,department.description);
  }
  // A page's own fields take precedence over shared text and directory defaults.
  for (const t of page?.texts || []) texts[t.source] = { el: t.greek, en: t.english || t.greek };
  for (const m of page?.media || []) if (m.file) {
   files[m.source] = { ...media(m.file), alt: m.alt, changed: m.initialFileId ? m.file.id !== m.initialFileId : true };
   for (const department of departments) if (baseline.photography?.[department.slug]?.src === m.source) files[`department:${department.slug}`] = files[m.source];
  }
  if (page?.sourceTitle && page.title !== page.sourceTitle) texts[page.sourceTitle] = { el: page.title, en: page.title };
  for (const d of departments) {
   clinics.translations(d,texts,path);
   if (!d.photo) continue;
   const source = baseline.photography[d.slug]?.src;
   const key = 'department:'+d.slug;
   if (!d.page && files[key]) continue;
   files[key] = {...media(d.photo),alt:d.photoAlt || d.photo.alternativeText || '',
    changed:d.photoChanged ?? (!source || files[source]?.url!==d.photo.url)};
   if (source && path==='/departments/'+d.slug) files[source]=files[key];
  }
  ctx.body = { texts, media: files, links, page: page ? { title: page.title, seoTitle: page.seoTitle, seoDescription: page.seoDescription, sections: (page.sections || []).map(s => ({ title: s.title, body: s.body, image: media(s.image), imageAlt: s.imageAlt })) } : null, settings: settings ? { name: settings.name, email: settings.email, phone: settings.phone, appointmentsPhone: settings.appointmentsPhone, emergencyPhone: settings.emergencyPhone, secretariatHours: settings.secretariatHours, postalCode: settings.postalCode, address: settings.address, bookingUrl: settings.bookingUrl, registrationUrl: settings.registrationUrl, navigation: settings.navigation?.map(l => ({ label: l.label, href: l.href })), footer: settings.footer?.map(l => ({ label: l.label, href: l.href })) } : null };
 },
 async directory(ctx) {
  const [departments,people] = await Promise.all([
   clinics.published(strapi,true),
   strapi.documents('api::person.person').findMany({ status: 'published', populate: ['department'], limit: 500 }),
  ]);
  ctx.body = { departments: departments.map(d => ({ id: d.legacyId || d.documentId, name: d.name, slug: d.slug, originalDescription: d.original?.description, description: d.description || '', location_floor: d.floor, phone: d.phone, sector: d.sector, visiting_notes: d.visitingNotes, sort_order: d.sortOrder, is_bookable: false, created_at: d.createdAt })), doctors: people.map(p => ({ id: p.legacyId || p.documentId, full_name: p.fullName, specialty: p.specialty || '', rank_title: p.rankTitle, bio: p.bio || '', department_id: p.department?.publishedAt ? p.department.legacyId || p.department.documentId : '', user_id: null, is_published: true, created_at: p.createdAt })) };
 },
 async articles(ctx) {
  const rows = await strapi.documents('api::article.article').findMany({ status: 'published', filters: { date: { $lte: new Date().toISOString() } }, sort: ['date:desc'], populate: ['cover'], limit: 500 });
  ctx.body = rows.map(r => ({ id: r.legacyId || r.documentId, title: r.title, titleEn: r.titleEn, content: r.summary || '', contentEn: r.summaryEn, body: r.body || '', bodyEn: r.bodyEn, category: r.category || '', published_at: r.date, featured: r.featured, image: media(r.cover), originalImage: r.originalImage, alt: r.coverAlt || r.title }));
 },
 async private(ctx) {
  ctx.set('Cache-Control', 'private, no-store');
  if (!authorized(ctx)) return ctx.unauthorized();
  const data = ctx.request.body;
  if (!data || typeof data !== 'object') return ctx.badRequest();
  const db = strapi.db.connection;
  if (ctx.params.operation === 'attempt') {
   const { bucket, fingerprint, limit, seconds } = data;
   if (typeof bucket !== 'string' || bucket.length > 80 || !/^[a-f0-9]{64}$/.test(fingerprint) || !Number.isInteger(limit) || limit < 1 || limit > 1000 || !Number.isInteger(seconds) || seconds < 1 || seconds > 86400) return ctx.badRequest();
   const key = `${bucket}:${fingerprint}:${Math.floor(Date.now() / (seconds * 1000))}`;
   const result = await db.raw('INSERT INTO nnk_form_guards (key, count, expires_at) VALUES (?, 1, ?) ON CONFLICT (key) DO UPDATE SET count = nnk_form_guards.count + 1 RETURNING count', [key, new Date(Date.now() + seconds * 2000)]);
   ctx.body = { allowed: result.rows[0].count <= limit }; return;
  }
  if (ctx.params.operation === 'captcha') {
   if (!/^[a-f0-9]{64}$/.test(data.hash) || !Number.isFinite(Date.parse(data.expires)) || Date.parse(data.expires) <= Date.now() || Date.parse(data.expires) > Date.now() + 86400000) return ctx.badRequest();
   const rows = await db('nnk_form_guards').insert({ key: `captcha:${data.hash}`, count: 1, expires_at: new Date(data.expires) }).onConflict('key').ignore().returning('key');
   ctx.body = { allowed: rows.length === 1 }; return;
  }
  if (ctx.params.operation === 'submission') {
   const { id, formId, answers } = data;
   if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) || typeof formId !== 'string' || formId.length > 80 || !Array.isArray(answers) || answers.length > 100 || !answers.every(a => typeof a.label === 'string' && a.label.length <= 2000 && typeof a.value === 'string' && a.value.length <= 4000 && typeof a.name === 'string' && a.name.length <= 100)) return ctx.badRequest();
   const hash = createHash('sha256').update(JSON.stringify({ formId, answers })).digest('hex');
   // Serialize duplicate receipts, including requests racing on the first insert.
   const result = await db.transaction(async trx => {
    await trx.raw('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', [id]);
    const existing = await strapi.db.query('api::submission.submission').findOne({ where: { receiptId: id } });
    if (existing) return existing.payloadHash === hash ? 'ok' : 'conflict';
    const settings = await strapi.documents('api::email-setting.email-setting').findFirst();
    const rule = await strapi.documents('api::notification-rule.notification-rule').findFirst({ filters: { formId } });
    await strapi.documents('api::submission.submission').create({ data: { receiptId: id, formId, answers: answers.map(a => ({ question: a.label, answer: a.value })), payloadHash: hash, handlingStatus: 'new', notificationStatus: process.env.EMAIL_DELIVERY_ENABLED === 'true' && settings?.enabled && rule?.enabled !== false ? 'pending' : 'disabled' } });
    return 'ok';
   });
   if (result === 'conflict') { ctx.status = 409; ctx.body = { error: 'submission_conflict' }; return; }
   ctx.body = { id }; return;
  }
  return ctx.notFound();
 }
};
