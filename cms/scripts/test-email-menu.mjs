import test from 'node:test';
import assert from 'node:assert/strict';
import ensureRules from '../src/services/email-rules.js';
import schema from '../src/api/notification-rule/content-types/notification-rule/schema.json' with {type:'json'};
import { visibleMenuLinks } from '../src/admin/editor-navigation.mjs';
import { simpleEdit, simpleList } from '../src/admin/editor-fields.mjs';

test('one email menu item, no automatic access to submissions',()=>{
 const links=['notification-rule','email-setting'].map(name=>({uid:'api::'+name+'.'+name}));
 assert.deepEqual(visibleMenuLinks(links,true),[links[1]]);
 const inbox={uid:'api::submission.submission'};
 assert.deepEqual(visibleMenuLinks([...links,inbox],true),[links[1],inbox]);
});

test('initialize missing forms once without changing existing preferences',async()=>{
 const rows=[{formId:'contact',enabled:false}];
 const cms={documents:()=>({findMany:async()=>rows,create:async({data})=>rows.push(data)})};
 await ensureRules(cms);
 await ensureRules(cms);
 assert.deepEqual(rows.map(row=>row.formId).sort(),[...schema.attributes.formId.enum].sort());
 assert.equal(rows[0].enabled,false);
});

test('email editing omits identifiers and the inbox list omits answers',()=>{
 const fields=Object.keys(schema.attributes).map(name=>({name}));
 const result=simpleEdit({layout:{settings:{displayName:schema.info.displayName},layout:[[fields]]}});
 assert.deepEqual(result.layout.layout.flat(2).map(f=>f.name),['enabled','recipients','replyTo','subject','message']);
 const inbox=simpleList({layout:{settings:{displayName:'Form inbox'}},displayedHeaders:[]});
 assert.deepEqual(inbox.displayedHeaders.map(f=>f.name),['formId','createdAt','handlingStatus','notificationStatus']);
});
