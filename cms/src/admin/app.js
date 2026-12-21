import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@strapi/strapi/admin';
import { editorNavigation } from './editor-navigation.mjs';
import './brand.css';
import { registerPageFlow } from './PageFlow.jsx';
import { registerEditorFields } from './editor-fields.mjs';
import EmailPreferences from './EmailPreferences.jsx';
import ArticleCover from './ArticleCover.jsx';
import { menuMessages, registerSidebar } from './sidebar';

function RoleNavigation() {
 const user = useAuth('RoleNavigation', state => state.user);
 const { pathname } = useLocation();
 const { compact, redirect } = editorNavigation(user?.roles, pathname);
 React.useLayoutEffect(() => {
  document.body.classList.toggle('nnk-editor', compact);
  return () => document.body.classList.remove('nnk-editor');
 }, [compact]);
 return redirect ? React.createElement(Navigate, { to:redirect, replace:true }) : React.createElement(Outlet);
}

const primary = {
 primary100: '#e5efff', primary200: '#c4def7', primary500: '#2870dc',
 primary600: '#0752ce', primary700: '#073a78',
 buttonPrimary500: '#2870dc', buttonPrimary600: '#0752ce',
};
const typography = {
 fonts: { text: 'NNKSource, sans-serif' },
 fontSizes: ['1.8rem','2rem','2.2rem','2.4rem','2.6rem','3rem','3.6rem','4.2rem'],
 borderRadius: '10px',
};
let adminRouter;
export default {
 config: {
  locales:['el'],
  auth:{logo:'/workspace/nnk.webp'},
  menu:{logo:'/workspace/nnk.webp'},
  theme:{
   light:{...typography,colors:{...primary,neutral0:'#f8fcff',neutral100:'#eaf3fb',neutral150:'#e1edf8',neutral200:'#d0e0ef',neutral800:'#16334f',neutral900:'#0b2540'}},
   dark:{...typography,colors:{
    primary100:'#142e4b',primary200:'#204c78',primary500:'#72afff',primary600:'#8cbdff',primary700:'#bedaff',buttonPrimary500:'#2870dc',buttonPrimary600:'#0752ce',
    neutral0:'#10263c',neutral100:'#0b1c2e',neutral150:'#142e46',neutral200:'#25435d',neutral300:'#3a5872',neutral400:'#7793ac',neutral500:'#9cb0c4',neutral600:'#bed0e0',neutral700:'#d3e2ef',neutral800:'#edf5fc',neutral900:'#f8fcff',neutral1000:'#ffffff',
   }},
  },
  tutorials:false,
  notifications:{releases:false},
  translations:{el:menuMessages,en:{...menuMessages,'app.components.LeftMenu.navbrand.title':'ΝΝΚ','app.components.LeftMenu.navbrand.workplace':'Κέντρο διαχείρισης','Auth.form.welcome.title':'Κέντρο διαχείρισης ΝΝΚ','Auth.form.welcome.subtitle':'Συνδεθείτε με τον υπηρεσιακό λογαριασμό σας.'}},
 },
 register(app) {
  app.registerHook('Admin/CM/pages/ListView/unstable_mutate-selection-label',data=>({
   ...data,
   label:React.createElement('span',{className:'nnk-selection','aria-live':'polite'},data.label),
  }));
  registerPageFlow(app);
  app.addFields({type:'nnk-email',Component:EmailPreferences});
  registerEditorFields(app);
  app.addFields({type:'nnk-cover',Component:ArticleCover});
  registerSidebar(app);
  app.router.addRoute(routes=>routes.map(route=>route.path==='content-manager/*'?{
   ...route,
   children:[{path:'collection-types/api::page.page',lazy:async()=>({Component:(await import('./PageTree.jsx')).default})},...route.children],
  }:route));
  // Keep old bookmarks working without a second admin interface.
  app.router.addRoute({path:'nnk/*',element:React.createElement(Navigate,{to:'/content-manager',replace:true})});
  adminRouter=app.router;
 },
 bootstrap() {
  // Plugins must finish registering their settings on the top-level routes first.
  adminRouter.addRoute(routes=>[{element:React.createElement(RoleNavigation),children:routes}]);
 },
};
