module.exports = async function deliverNotifications(strapi) {
  const db = strapi.db.connection;
   await db('nnk_form_guards').where('expires_at', '<', new Date()).delete();
   if (process.env.EMAIL_DELIVERY_ENABLED !== 'true') return;
   const settings = await strapi.documents('api::email-setting.email-setting').findFirst();
   if (!settings?.enabled) return;
   await db('nnk_submissions').where('notification_status', 'sending').where('notification_claimed_at', '<', new Date(Date.now() - 600000)).update({ notification_status: 'failed' });
   for (let i = 0; i < 10; i++) {
    const row = await db.transaction(async trx => {
     const candidate = await trx('nnk_submissions').whereIn('notification_status', ['pending','failed']).where('notification_attempts', '<', 5).where(q => q.whereNull('notification_next_attempt_at').orWhere('notification_next_attempt_at','<=',new Date())).forUpdate().skipLocked().first();
     if (!candidate) return null;
     await trx('nnk_submissions').where('id', candidate.id).update({ notification_status: 'sending', notification_attempts: candidate.notification_attempts + 1, notification_claimed_at: new Date() });
     return candidate;
    });
    if (!row) break;
    try {
     const rule = await strapi.documents('api::notification-rule.notification-rule').findFirst({ filters: { formId: row.form_id } });
     if (rule?.enabled === false) { await db('nnk_submissions').where('id',row.id).update({notification_status:'disabled'}); continue; }
     const effective = { recipients: rule?.recipients?.trim() || settings.recipients, subject: rule?.subject || settings.subject, message: rule?.message || settings.message, replyTo: rule?.replyTo || settings.replyTo };
     const recipients = (effective.recipients || '').split(/[;,\s]+/).filter(Boolean);
     if (!recipients.length || recipients.length > 20 || recipients.some(value => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) throw new Error('Invalid notification recipients');
     const adminUrl = `${process.env.CMS_PUBLIC_URL}/admin/content-manager/collection-types/api::submission.submission/${row.document_id}`;
     await strapi.plugin('email').service('email').send({ to: recipients, subject: effective.subject, text: (effective.message || '').replaceAll('{{adminUrl}}', adminUrl), replyTo: effective.replyTo || undefined });
     await db('nnk_submissions').where('id', row.id).update({ notification_status: 'sent', notified_at: new Date() });
    } catch (error) {
     strapi.log.error(`Submission notification failed for receipt ${row.receipt_id}`);
     await db('nnk_submissions').where('id', row.id).update({ notification_status: 'failed', notification_next_attempt_at: new Date(Date.now() + 60000 * 2 ** row.notification_attempts) });
    }
   }

};
