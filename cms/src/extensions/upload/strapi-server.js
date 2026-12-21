const sharp = require('sharp');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
module.exports = plugin => {
 const factory = plugin.services.upload;
 plugin.services.upload = (...args) => {
  const service = factory(...args);
  for (const method of ['upload', 'replace']) {
   const original = service[method];
   service[method] = async function (...params) {
    const input = method === 'upload' ? params[0] : params[1];
    const temporary = [];
    try {
     for (const file of [input?.files || input?.file].flat().filter(Boolean)) {
      if (!/\.(?:png|jpe?g|gif|tiff?|avif|webp)$/i.test(file.originalFilename || '')) continue;
      const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'nnk-webp-'));
      temporary.push(directory);
      const target = path.join(directory, 'image.webp');
      await sharp(file.filepath, { limitInputPixels: 40000000 }).rotate().resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 84, effort: 5 }).toFile(target);
      file.filepath = target;
      file.originalFilename = file.originalFilename.replace(/\.[^.]+$/, '.webp');
      file.mimetype = 'image/webp';
      file.detectedMimeType = 'image/webp';
      file.size = (await fs.stat(target)).size;
     }
     return await original.apply(service, params);
    } finally { await Promise.all(temporary.map(p => fs.rm(p, { recursive: true, force: true }))); }
   };
  }
  return service;
 };
 return plugin;
};
