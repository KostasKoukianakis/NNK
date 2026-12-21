const forms = require('../data/forms.json');
module.exports = async function ensureEmailRules(strapi) {
 const rules = strapi.documents('api::notification-rule.notification-rule');
 const existing = new Set((await rules.findMany({fields:['formId']})).map(rule=>rule.formId));
 for (const [formId,name] of Object.entries(forms)) {
  if (!existing.has(formId)) await rules.create({data:{formId,name,enabled:true}});
 }
};
