import assert from 'node:assert/strict';
import test from 'node:test';
import {editorNavigation, pageTree, visibleMenuLinks} from '../src/admin/editor-navigation.mjs';

const editor = {code:'nnk-content-editor'};
const admin = {code:'strapi-super-admin'};
test('Only compact navigation omits departments, people and shared texts',()=>{
 const names=['content-group','article','person','page','department','site-setting'];
 const links=names.map(name=>({uid:'api::'+name+'.'+name}));
 assert.deepEqual(visibleMenuLinks(links,editorNavigation([editor]).compact),[links[1],links[3],links[5]]);
 assert.deepEqual(visibleMenuLinks(links,editorNavigation([admin]).compact),links);
});
test('Content editors land on Pages and keep deep links',()=>{
 for(const path of ['/','/content-manager','/content-manager/','/nnk']) {
  assert.deepEqual(editorNavigation([editor],path),{compact:true,redirect:pageTree});
 }
 for(const path of [pageTree,pageTree+'/example','/plugins/upload','/me']) {
  assert.deepEqual(editorNavigation([editor],path),{compact:true,redirect:null});
 }
});
test('Super Admin takes precedence, other roles retain native navigation',()=>{
 for(const roles of [[admin],[editor,admin],[{code:'nnk-form-reviewer'}],[]]) {
  assert.deepEqual(editorNavigation(roles),{compact:false,redirect:null});
 }
});
