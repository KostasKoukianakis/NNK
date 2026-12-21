export const pageTree = '/content-manager/collection-types/api::page.page';

const hiddenForEditors = new Set(['api::department.department', 'api::person.person', 'api::content-group.content-group']);

export function visibleMenuLinks(links, compact) {
 return links.filter(link => link.uid!=='api::notification-rule.notification-rule' && (!compact || !hiddenForEditors.has(link.uid)));
}

export function editorNavigation(roles = [], pathname = '/') {
 const codes = new Set(roles.map(role => role.code));
 const compact = codes.has('nnk-content-editor') && !codes.has('strapi-super-admin');
 const entry = /^\/(?:content-manager\/?|nnk\/?)?$/.test(pathname);
 return { compact, redirect: compact && entry ? pageTree : null };
}
