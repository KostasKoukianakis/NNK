const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const root = path.resolve(__dirname,'..');
const destination = path.join(root,'.env');
if (fs.existsSync(destination)) throw new Error('cms/.env already exists; existing secrets were preserved');
let content = fs.readFileSync(path.join(root,'.env.example'),'utf8');
for(const key of ['APP_KEYS','ADMIN_JWT_SECRET','API_TOKEN_SALT','TRANSFER_TOKEN_SALT','ENCRYPTION_KEY','JWT_SECRET','NNK_INTEGRATION_SECRET','DATABASE_PASSWORD']) {
 const value=Array.from({length:key==='APP_KEYS'?4:1},()=>randomBytes(32).toString('hex')).join(',');
 content=content.replace(new RegExp(`^${key}=.*$`,'m'),`${key}=${value}`);
}
fs.writeFileSync(destination,content,{mode:0o600,flag:'wx'});
console.log('Created isolated local CMS configuration. No existing environment was changed.');
