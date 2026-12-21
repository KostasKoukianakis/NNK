const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const resolve = Module._resolveFilename;
Module._resolveFilename = function(request,parent,...args) {return resolve.call(this,request.startsWith('@/')?path.join(root,'src',request.slice(2)):request,parent,...args);};
require.extensions['.ts'] = (module,filename)=>module._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,filename);
const { MENU } = require('../src/lib/content/site-map.ts');
const filename = path.join(root,'src/components/layout/site-header.tsx');
const ast = ts.createSourceFile(filename,fs.readFileSync(filename,'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
let primary;
function visit(node) {
 if (ts.isVariableDeclaration(node) && node.name.getText(ast)==='PRIMARY_NAV') primary=node.initializer.elements.map(item=>Object.fromEntries(item.properties.filter(property=>ts.isPropertyAssignment(property)&&ts.isStringLiteral(property.initializer)).map(property=>[property.name.getText(ast),property.initializer.text])));
 ts.forEachChild(node,visit);
}
visit(ast);
if (!primary?.length) throw new Error('Frontend PRIMARY_NAV not found');
const clean = node=>({id:node.path.join('/'),label:node.title,href:node.url,children:node.children.map(clean)});
const navigation = primary.map((item,index)=>item.kind==='menu'?{...clean(MENU.find(node=>node.slug===item.slug)),label:item.label}:{id:`primary-${index}`,label:item.label,href:item.href,children:[]});
fs.writeFileSync(path.join(root,'cms/src/admin/navigation.json'),JSON.stringify(navigation,null,2)+'\n');
console.log(`Exported ${navigation.length} navbar branches for Strapi`);
