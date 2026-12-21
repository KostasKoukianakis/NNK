const test = require('node:test');
const assert = require('node:assert/strict');
const hierarchy = require('./page-hierarchy.cjs');
const validate = require('../src/services/page-hierarchy');

test('menu aliases do not create self parents, external pages, or duplicate page records', () => {
 const child = {url:'/clinic',children:[]};
 const menu = [{url:'/organization',children:[{url:'/departments',children:[{url:'/departments',children:[]},child,{url:'https://example.invalid',children:[]}]}]},{url:'/clinic',children:[]}];
 const rows = hierarchy(menu,{},['/','/organization','/departments','/clinic']);
 assert.equal(rows.length,4);
 assert.equal(rows.find(row=>row.path==='/clinic').parentPath,'/departments');
 assert.equal(rows.find(row=>row.path==='/departments').parentPath,'/organization');
 assert.equal(rows.find(row=>row.path==='/').navigationOrder,0);
});

test('sector-only clinics receive the parent shown on their frontend sector page', () => {
 const rows = hierarchy([{url:'/p/sector',children:[]}],{sector:{slugs:['clinic']}},['/p/sector','/departments/clinic']);
 assert.equal(rows.find(row=>row.path==='/departments/clinic').parentPath,'/p/sector');
});

test('parent changes reject self and descendant cycles while allowing valid moves', async () => {
 const pages = {root:{parent:null},child:{parent:{documentId:'root'}},leaf:{parent:{documentId:'child'}}};
 const app = {documents:()=>({findOne:async({documentId})=>pages[documentId]})};
 await assert.rejects(validate(app,{params:{documentId:'root',data:{parent:'root'}}}),/δεν μπορεί/);
 await assert.rejects(validate(app,{params:{documentId:'root',data:{parent:{connect:[{documentId:'leaf'}]}}}}),/δεν μπορεί/);
 await validate(app,{params:{documentId:'leaf',data:{parent:'root'}}});
 await validate(app,{params:{documentId:'leaf',data:{parent:null}}});
 await assert.rejects(validate(app,{params:{data:{children:{connect:['leaf']}}}}),/από την υποσελίδα/);
});
