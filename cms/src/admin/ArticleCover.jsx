import React from 'react';
import { useField, useStrapiApp } from '@strapi/strapi/admin';

export default function ArticleCover(props) {
 const Media=useStrapiApp('ArticleCover',state=>state.fields.media);
 const {value}=useField(props.name);
 const file=Array.isArray(value)?value[0]:value;
 const src=file?.formats?.large?.url || file?.formats?.medium?.url || file?.url;
 return <div className="nnk-cover">
  <Media {...props} type="media"/>
  {src && <img src={src} alt={file.alternativeText || 'Προεπισκόπηση εξωφύλλου'}/>}
 </div>;
}
