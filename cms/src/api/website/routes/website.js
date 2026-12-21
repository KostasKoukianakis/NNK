module.exports = { routes: [
 { method: 'GET', path: '/website/content', handler: 'website.content', config: { auth: false } },
 { method: 'GET', path: '/website/directory', handler: 'website.directory', config: { auth: false } },
 { method: 'GET', path: '/website/articles', handler: 'website.articles', config: { auth: false } },
 { method: 'POST', path: '/website/private/:operation', handler: 'website.private', config: { auth: false } },
] };
