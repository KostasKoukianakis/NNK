import test from 'node:test';
import assert from 'node:assert/strict';
import {arrange,keyFor} from '../src/admin/flow-model.mjs';
import orders from '../src/admin/flow.json' with {type:'json'};

test('Interleave existing fields without moving their form indices',()=>{
 const page={texts:[{source:'b'},{source:'a',greek:'changed'}],media:[{source:'image'}]};
 const order=[keyFor('texts','a'),keyFor('media','image'),keyFor('texts','b')];
 assert.deepEqual(arrange(page,order).map(x=>[x.group,x.index]),[['texts',1],['media',0],['texts',0]]);
});

test('Every captured page has a unique position for each source',()=>{
 for(const keys of Object.values(orders)) assert.equal(new Set(keys).size,keys.length);
});
