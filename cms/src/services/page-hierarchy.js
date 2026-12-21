const { errors } = require('@strapi/utils');
const uid = 'api::page.page';

module.exports = async function validateHierarchy(strapi, context) {
 const data = context.params.data || {};
 const children = data.children;
 if (children && (Array.isArray(children) ? children.length : ['set','connect','disconnect'].some(key => children[key]?.length))) throw new errors.ValidationError('Η γονική σελίδα ορίζεται από την υποσελίδα.');
 if (!data.parent) return;
 const relation = data.parent;
 const target = typeof relation === 'object' ? (relation.set || relation.connect || []).at(-1) : relation;
 if (!target) return;
 let documentId = typeof target === 'string' ? target : target.documentId;
 if (!documentId) documentId = (await strapi.db.query(uid).findOne({ where: { id: typeof target === 'number' ? target : target.id } }))?.documentId;
 if (!documentId) throw new errors.ValidationError('Η γονική σελίδα δεν βρέθηκε.');
 const visited = new Set(context.params.documentId ? [context.params.documentId] : []);
 while (documentId) {
  if (visited.has(documentId)) throw new errors.ValidationError('Μια σελίδα δεν μπορεί να έχει γονέα τον εαυτό της ή υποσελίδα της.');
  visited.add(documentId);
  const page = await strapi.documents(uid).findOne({ documentId, populate: ['parent'] });
  if (!page) throw new errors.ValidationError('Η γονική σελίδα δεν βρέθηκε.');
  documentId = page.parent?.documentId;
 }
};
