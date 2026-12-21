import { visibleMenuLinks } from './editor-navigation.mjs';

const entries = {
 page:['Σελίδες','Κείμενα, εικόνες και βίντεο ανά σελίδα'],
 article:['Νέα και δημοσιεύσεις','Σύνταξη και δημοσίευση άρθρων'],
 department:['Τμήματα και κλινικές','Περιγραφές, φωτογραφίες και τηλέφωνα'],
 person:['Προσωπικό','Ονόματα και ιδιότητες στελεχών'],
 'content-group':['Κοινά κείμενα','Φράσεις που χρησιμοποιούνται σε πολλές σελίδες'],
 submission:['Απαντήσεις φορμών','Προβολή και διαχείριση υποβολών'],
 'notification-rule':['Email ανά φόρμα','Παραλήπτες και μήνυμα για κάθε φόρμα'],
 'email-setting':['Διαχείριση email','Προεπιλεγμένοι παραλήπτες και πρότυπο μηνύματος'],
 'site-setting':['Ρυθμίσεις ιστοσελίδας','Μενού και στοιχεία επικοινωνίας'],
};

export const menuMessages = {
 'Form inbox':'Απαντήσεις φορμών','Email notifications':'Διαχείριση email','Email rules by form':'Ρυθμίσεις ανά φόρμα',
 'content-manager.components.TableDelete.label':'{number, plural, one {# επιλεγμένη εγγραφή} other {# επιλεγμένες εγγραφές}}',
 'app.utils.unpublish':'Απόσυρση','global.delete':'Διαγραφή',
 'app.components.ToggleCheckbox.off-label':'Όχι',
 'app.components.ToggleCheckbox.on-label':'Ναι',
 'clearLabel':'Καθαρισμός',
 'components.Wysiwyg.ToggleMode.preview-mode':'Προεπισκόπηση',
 'components.Wysiwyg.ToggleMode.markdown-mode':'Επεξεργασία',
 'News and publications':'Νέα και δημοσιεύσεις','Departments and clinics':'Τμήματα και κλινικές',
 'Site settings':'Ρυθμίσεις ιστοσελίδας',
 'content-manager.HeaderLayout.button.label-add-entry':'Νέα εγγραφή',
 'content-manager.pages.ListView.header-subtitle':'{number, plural, one {# εγγραφή} other {# εγγραφές}}',
 'content-manager.containers.list.table-headers.status':'Κατάσταση',
 'content-manager.containers.list.filters.status':'Κατάσταση',
 'content-manager.containers.List.published':'Δημοσιευμένο',
 'content-manager.containers.List.draft':'Πρόχειρο',
 'content-manager.containers.List.modified':'Με αλλαγές',
 'app.utils.filters':'Φίλτρα','global.back':'Πίσω','global.save':'Αποθήκευση','app.utils.publish':'Δημοσίευση',
 'components.ViewSettings.tooltip':'Επιλογή στηλών',
 'global.home':'Αρχική διαχείρισης','global.settings':'Ρυθμίσεις Strapi',
 'global.marketplace':'Πρόσθετα Strapi','upload.plugin.name':'Βιβλιοθήκη πολυμέσων',
 'content-type-builder.plugin.name':'Δομή δεδομένων',
 'content-manager.plugin.name':'Διαχείριση περιεχομένου',
 'content-manager.header.name':'Περιεχόμενο',
 'content-manager.components.LeftMenu.collection-types':'Ενότητες',
 'content-manager.components.LeftMenu.single-types':'Ρυθμίσεις',
 'search.placeholder':'Αναζήτηση',
};

function controls(nav) {
 const side=nav.parentElement;
 const toggle=document.createElement('button');
 toggle.type='button';
 toggle.className='nnk-toggle';
 const grip=document.createElement('div');
 grip.className='nnk-grip';
 grip.tabIndex=0;
 grip.setAttribute('role','separator');
 grip.setAttribute('aria-orientation','vertical');
 grip.title='Σύρε για αλλαγή πλάτους ή χρησιμοποίησε τα βέλη';
 grip.setAttribute('aria-label',grip.title);
 const min=240;
 let width=Number(localStorage.getItem('nnk-menu-width')) || 336;
 let closed=localStorage.getItem('nnk-menu-closed')==='true';
 function render(){
  const max=Math.max(min,Math.min(560,Math.floor(innerWidth*.36)));
  const size=Math.max(min,Math.min(width,max));
  side.style.setProperty('--menu-width',closed?'48px':size+'px');
  nav.hidden=closed;
  grip.hidden=closed;
  toggle.textContent=closed?'›':'‹';
  toggle.title=closed?'Άνοιγμα μενού':'Σύμπτυξη μενού';
  toggle.setAttribute('aria-label',toggle.title);
  toggle.setAttribute('aria-expanded',String(!closed));
  for(const [key,value] of Object.entries({min,max,now:size})) grip.setAttribute('aria-value'+key,String(value));
 }
 toggle.onclick=()=>{
  closed=!closed;
  localStorage.setItem('nnk-menu-closed',String(closed));
  render();
 };
 function resize(value){
  width=Math.max(min,Math.min(value,Number(grip.getAttribute('aria-valuemax'))));
  render();
 }
 const save=()=>localStorage.setItem('nnk-menu-width',String(width));
 grip.onpointerdown=e=>{if(e.button===0) grip.setPointerCapture(e.pointerId)};
 grip.onpointermove=e=>{
  if(grip.hasPointerCapture(e.pointerId)) resize(Math.round(e.clientX-side.getBoundingClientRect().left)+5);
 };
 grip.onlostpointercapture=save;
 grip.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  resize(side.offsetWidth+(e.key==='ArrowRight'?24:-24));
  save();
 };
 side.classList.add('nnk-side');
 side.append(toggle,grip);
 window.addEventListener('resize',render);
 render();
 return ()=>{
  window.removeEventListener('resize',render);
  nav.hidden=false;
  side.classList.remove('nnk-side');
  toggle.remove();
  grip.remove();
 };
}

export function registerSidebar(app){
 for(const [kind,key] of [['collection','ctLinks'],['single','stLinks']]){
  app.registerHook('Admin/CM/pages/App/mutate-'+kind+'-types-links',data=>({
   ...data,[key]:visibleMenuLinks(data[key],document.body.classList.contains('nnk-editor'))
    .map(link=>({...link,title:entries[link.uid.split('.').pop()]?.[0] || link.title})),
  }));
 }
 // Strapi exposes menu links but no slot for a resize handle on its desktop shell.
 let current,dispose;
 function sync(){
  document.querySelectorAll('main button[aria-haspopup="dialog"]').forEach(button=>{
   if(button.textContent==='Φίλτρα') button.classList.add('nnk-filters');
  });
  if(document.body.classList.contains('nnk-editor') && /api::(article\.article|department\.department)\/?$/.test(location.pathname)){
   document.querySelectorAll('main button[aria-haspopup="dialog"]').forEach(button=>{
    if(button.textContent==='Επιλογή στηλών') button.classList.add('nnk-columns');
   });
  }
  const nav=document.querySelector('[aria-label="Περιεχόμενο"]:has(> div h2)');
  const desktop=nav?.parentElement.nextElementSibling?.hasAttribute('data-strapi-main-content') ? nav : null;
  if(desktop!==current){
   dispose?.();
   current=desktop;
   dispose=current && controls(current);
  }
  nav?.querySelectorAll('a[href]:not([data-help])').forEach(link=>{
   const entry=entries[link.pathname.split('.').pop()];
   if(entry) link.dataset.help=entry[1];
  });
 }
 const observer=new MutationObserver(sync);
 observer.observe(document.getElementById('strapi'),{childList:true,subtree:true});
 sync();
}
