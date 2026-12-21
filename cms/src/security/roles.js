function fields(strapi, schema, prefix = '') {
  return Object.entries(schema.attributes).flatMap(([name, attribute]) => {
    const key = prefix + name;
    return attribute.type === 'component' ? [key, ...fields(strapi, strapi.components[attribute.component], key + '.')] : [key];
  });
}
module.exports = async function ensureRoles(strapi) {
  const definitions = [
    { code:'nnk-email-manager', name:'NNK Email manager', description:'Manage form notifications without access to submissions.', permissions: () =>
      ['email-setting','notification-rule'].flatMap(name=>['read','update'].map(action=>({
        action:'plugin::content-manager.explorer.'+action, subject:'api::'+name+'.'+name, conditions:[],
        properties:{fields:['enabled','recipients','subject','message','replyTo',...(action==='read' && name==='notification-rule'?['name','formId']:[])]},
      }))),
    },
    { code: 'nnk-content-editor', name: 'NNK Content editor', description: 'Public website content and media; no form inbox or email settings.', permissions: () => {
      const models = ['page','content-group','article','site-setting','department','person'];
      const permissions = models.flatMap(name => {
        const uid = `api::${name}.${name}`;
        return ['read','create','update','delete','publish'].map(action => ({ action: `plugin::content-manager.explorer.${action}`, subject: uid, properties: ['read','create','update'].includes(action) ? { fields: fields(strapi, strapi.contentTypes[uid]) } : {}, conditions: [] }));
      });
      permissions.push(...['read','assets.create','assets.update','assets.download','assets.copy-link'].map(action => ({ action: `plugin::upload.${action}`, conditions: [], properties: {} })));
      return permissions;
    } },
    { code: 'nnk-form-reviewer', name: 'NNK Form reviewer', description: 'Read original answers and update handling status and internal notes.', permissions: () => [
      { action: 'plugin::content-manager.explorer.read', subject: 'api::submission.submission', properties: { fields: ['createdAt','receiptId','formId','answers','answers.question','answers.answer','handlingStatus','notes','notificationStatus','notificationAttempts','notifiedAt'] }, conditions: [] },
      { action: 'plugin::content-manager.explorer.update', subject: 'api::submission.submission', properties: { fields: ['handlingStatus','notes'] }, conditions: [] },
    ] },
  ];
  for (const definition of definitions) {
    const existing = await strapi.db.query('admin::role').findOne({ where: { code: definition.code } });
    if (existing) {
      if (definition.code === 'nnk-content-editor') {
        const permissions = await strapi.db.query('admin::permission').findMany({where:{role:existing.id,subject:'api::page.page'}});
        for (const permission of permissions) if (['read','create','update'].some(action=>permission.action===`plugin::content-manager.explorer.${action}`)) {
          const additions = permission.action.endsWith('.read') ? ['parent','children','navigationOrder'] : ['parent','navigationOrder'];
          additions.push('clinicPhone','clinicFloor','clinicDescription','clinicNotes','clinicSector','clinicPhoto');
          const current = permission.properties?.fields || [];
          if (additions.some(field=>!current.includes(field))) await strapi.db.query('admin::permission').update({where:{id:permission.id},data:{properties:{...permission.properties,fields:[...new Set([...current,...additions])]}}});
        }
      }
      if (definition.code === 'nnk-form-reviewer') {
        const permissions = await strapi.db.query('admin::permission').findMany({where:{role:existing.id}});
        for (const permission of permissions) if (permission.action.endsWith('.read') && permission.subject==='api::submission.submission' && !permission.properties?.fields?.includes('createdAt')) {
          await strapi.db.query('admin::permission').update({where:{id:permission.id},data:{properties:{...permission.properties,fields:[...permission.properties.fields,'createdAt']}}});
        }
        for (const permission of permissions) if (permission.properties?.fields?.includes('status')) await strapi.db.query('admin::permission').update({where:{id:permission.id},data:{properties:{...permission.properties,fields:permission.properties.fields.map(field => field === 'status' ? 'handlingStatus' : field)}}});
      }
      continue;
    }
    const role = await strapi.service('admin::role').create({ code: definition.code, name: definition.name, description: definition.description });
    await strapi.service('admin::permission').createMany(definition.permissions().map(p => ({ ...p, role: role.id })));
  }
};
