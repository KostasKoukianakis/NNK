'use client';
import ReactMarkdown from 'react-markdown';
import { LocalizedImage, LocalizedLink } from '@/components/i18n/localized';
import { Text } from '@/components/i18n/locale-provider';
export function CmsMarkdown({ children }: { children: string }) {
  return <ReactMarkdown skipHtml components={{
    p: ({ children }) => <p className="article-rich-p"><Text>{children}</Text></p>,
    h2: ({ children }) => <h2 className="article-rich-h2"><Text>{children}</Text></h2>,
    h3: ({ children }) => <h3 className="article-rich-h3"><Text>{children}</Text></h3>,
    a: ({ href, children }) => <LocalizedLink href={href || '#'} className="article-rich-link">{children}</LocalizedLink>,
    img: ({ src, alt }) => typeof src === 'string' && (src.startsWith('/') && !src.startsWith('//')) ? <LocalizedImage src={src} alt={alt || ''} width={1280} height={720} className="h-auto w-full" /> : null,
  }}>{children}</ReactMarkdown>;
}
