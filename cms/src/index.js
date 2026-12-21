const { errors } = require('@strapi/utils');
module.exports = {
 register({ strapi }) {
  strapi.documents.use(async (context, next) => {
   if (['api::page.page','api::content-group.content-group'].includes(context.uid) && ['create','update'].includes(context.action)) {
    for (const text of context.params.data?.texts || []) {
     if (!text.id && text.greek) {
      text.source ||= text.greek;
      text.label ||= text.source.slice(0, 120);
     }
    }
   }
   if (context.uid === 'api::page.page' && ['create','update'].includes(context.action)) {
    await require('./services/page-hierarchy')(strapi, context);
   }
   if (context.uid === 'api::submission.submission') {
    if (context.action === 'delete' || context.action === 'deleteMany') throw new errors.ValidationError('Submission receipts cannot be deleted through the CMS');
    if (context.action === 'update') {
     const protectedFields = ['receiptId','formId','answers','payloadHash'];
     if (protectedFields.some(key => Object.hasOwn(context.params.data || {}, key))) {
      // Content manager submits unchanged fields as well; accept identical values only.
      const existing = await strapi.documents(context.uid).findOne({ documentId: context.params.documentId, populate: ['answers'] });
      for (const key of protectedFields) {
       if (!Object.hasOwn(context.params.data || {}, key)) continue;
       const clean = value => key === 'answers' ? (value || []).map(a => ({ question: a.question, answer: a.answer })) : value;
       if (JSON.stringify(clean(context.params.data[key])) !== JSON.stringify(clean(existing?.[key]))) throw new errors.ValidationError('Original submission answers are immutable');
      }
     }
    }
   }
   return next();
  });
 },
 async bootstrap({ strapi }) {
  const db = strapi.db.connection;
  await require("./services/clinic-pages").initialize(strapi);
  await require("./security/roles")(strapi);
  await require('./services/email-rules')(strapi);
  await require('./services/text-editor')(strapi);
  if (!(await db.schema.hasTable('nnk_form_guards'))) await db.schema.createTable('nnk_form_guards', t => { t.string('key', 200).primary(); t.integer('count').notNullable(); t.timestamp('expires_at', { useTz: true }).notNullable().index(); });
  strapi.cron.add({ notifications: { task: () => require('./services/notifications')(strapi), options: { rule: '*/1 * * * *' } } });
 }
};
