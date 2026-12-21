module.exports = async function configureTextEditor(strapi) {
 const manager = strapi.plugin('content-manager');
 const components = manager.service('components');
 const model = strapi.components['content.text'];
 const { settings, metadatas, layouts } = await components.findConfiguration(model);
 settings.mainField = 'greek';
 metadatas.greek.edit.label = 'Ελληνικό κείμενο';
 metadatas.english.edit.label = 'Αγγλικό κείμενο';
 metadatas.english.edit.description = 'Αν μείνει κενό, εμφανίζεται το ελληνικό κείμενο.';
 layouts.edit = [[{ name: 'greek', size: 6 }, { name: 'english', size: 6 }]];
 await components.updateConfiguration(model, { settings, metadatas, layouts });

 const types = manager.service('content-types');
 for (const uid of ['api::page.page', 'api::content-group.content-group']) {
  const type = strapi.contentTypes[uid];
  const config = await types.findConfiguration(type);
  Object.assign(config.metadatas.texts.edit, {
   mainField: 'greek',
   label: uid === 'api::page.page' ? 'Κείμενα σελίδας' : 'Κοινά κείμενα',
  });
  await types.updateConfiguration(type, config);
 }
};
