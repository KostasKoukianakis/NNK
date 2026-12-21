import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildPageTree,filterPageTree,pagePath} from '../src/admin/page-tree-model.mjs';

test('navbar branches retain repeated page placements and resolve native editor records',()=>{
 const navigation=[{id:'organization',label:'Οργάνωση',href:'/organization',children:[{id:'pye',label:'ΠΥΕ',href:'/p/pye',children:[]}]},{id:'shortcut',label:'Περιοδικός έλεγχος',href:'/p/pye#team',children:[]}];
 const pages=[{documentId:'org',path:'/organization',title:'Οργανόγραμμα'},{documentId:'pye',path:'/p/pye',title:'ΠΥΕ'},{documentId:'global',path:'*',title:'Κοινά media'},{documentId:'extra',path:'/privacy',title:'Απόρρητο'}];
 const tree=buildPageTree(navigation,pages);
 assert.equal(tree.main[0].children[0].record.documentId,'pye');
 assert.equal(tree.main[1].record.documentId,'pye');
 assert.deepEqual(tree.extra.map(node=>node.record.documentId),['extra']);
 assert.equal(pagePath('https://example.invalid/booking'),null);
});

test('search preserves ancestors of a matching descendant',()=>{
 const tree=[{id:'org',label:'Οργάνωση',href:'/organization',children:[{id:'surgical',label:'Χειρουργικός τομέας',href:'/sector',children:[{id:'clinic',label:'Κλινική',href:'/clinic',children:[]}]}]}];
 const result=filterPageTree(tree,'/clinic');
 assert.equal(result[0].id,'org');
 assert.equal(result[0].children[0].children[0].id,'clinic');
 assert.deepEqual(filterPageTree(tree,'ανύπαρκτο'),[]);
});

test('generated tree matches the navbar root order and nested nursing service',()=>{
 const navigation=JSON.parse(fs.readFileSync(new URL('../src/admin/navigation.json',import.meta.url)));
 assert.deepEqual(navigation.map(node=>node.label),['Αρχική','Νοσοκομείο','Οργάνωση','Για τον ασθενή-ΛΥΥ','Ανακοινώσεις','Επικοινωνία']);
 const organization=navigation.find(node=>node.label==='Οργάνωση');
 assert.ok(organization.children.find(node=>node.label==='ΔΙΥ').children.find(node=>node.label==='Χειρουργικός τομέας').children.length>=6);
 assert.ok(organization.children.find(node=>node.label==='Διεύθυνση Νοσηλευτικής Υπηρεσίας').children.length>=4);
});
