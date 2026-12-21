"use client";
import { CmsMarkdown } from "@/components/cms/markdown";
import { useLocale } from "@/components/i18n/locale-provider";
import { Text as T } from "@/components/i18n/locale-provider";
import { Localized } from "@/components/i18n/localized";


import { LocalizedImage as Image } from "@/components/i18n/localized";
import { LocalizedLink as Link } from "@/components/i18n/localized";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Link2 } from "lucide-react";
import {
  formatAnnouncementDate,
  type AnnouncementArticle,
  type AnnouncementBlock,
  type AnnouncementListItem,
  type RichPart,
} from "@/lib/content/announcements";

function renderParts(parts: RichPart[]) {
  return parts.map((part, index) => {
    if (typeof part === "string") return <span key={index}><T>{part}</T></span>;
    if ("bold" in part) return <strong key={index}><T>{part.bold}</T></strong>;
    return (
      <Link key={index} href={part.href} className="article-rich-link">
        <T>{part.link}</T>
      </Link>
    );
  });
}

function renderListItem(item: AnnouncementListItem) {
  if (typeof item === "string") return item;
  return (
    <>
      <strong><T>{item.label}</T></strong>
      <T>{item.text}</T>
    </>
  );
}

function IconFacebook({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M14 8h2V5h-2c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.2l.8-3H13V9c0-.6.4-1 1-1z" />
    </svg>
  );
}

function IconLinkedin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M6.5 9.5H4V20h2.5V9.5zM5.25 4A1.5 1.5 0 1 0 5.26 7a1.5 1.5 0 0 0-.01-3zM20 20h-2.5v-5.6c0-1.5-.5-2.5-1.8-2.5-1 0-1.5.7-1.8 1.3-.1.2-.1.5-.1.8V20H11V9.5h2.4v1.4c.4-.7 1.3-1.7 3.2-1.7 2.3 0 3.4 1.5 3.4 4.4V20z" />
    </svg>
  );
}

function IconX({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M17.5 4h2.3l-5 5.7L21 20h-4.6l-3.6-4.7L8.5 20H6.2l5.4-6.1L4 4h4.7l3.2 4.3L17.5 4zm-.8 14.4h1.3L8.4 5.5H7.1l9.6 12.9z" />
    </svg>
  );
}

function ArticleBlocks({ blocks }: { blocks: AnnouncementBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        if (block.type === "h2") {
          return (
            <h2 key={index} className="article-rich-h2">
              <T>{block.text}</T>
            </h2>
          );
        }
        if (block.type === "h3") {
          return (
            <h3 key={index} className="article-rich-h3">
              <T>{block.text}</T>
            </h3>
          );
        }
        if (block.type === "spacer") {
          return <div key={index} className="article-rich-spacer" aria-hidden="true" />;
        }
        if (block.type === "quote") {
          return (
            <blockquote key={index} className="article-rich-quote">
              <T>{block.parts ? renderParts(block.parts) : block.text}</T>
            </blockquote>
          );
        }
        if (block.type === "figure") {
          return (
            <figure key={index} className="article-rich-figure">
              <div className="article-rich-figure-media">
                <Image
                  src={block.src}
                  alt={block.alt}
                  width={1280}
                  height={720}
                  sizes="(max-width: 991px) 100vw, 640px"
                  className="article-rich-figure-img"
                />
              </div>
              <figcaption className="article-rich-figcaption">
                <em><T>{block.caption}</T></em>
              </figcaption>
            </figure>
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={index} className="article-rich-ul">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}><T>{renderListItem(item)}</T></li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className="article-rich-p">
            <T>{block.parts ? renderParts(block.parts) : block.text}</T>
          </p>
        );
      })}
    </>
  );
}

export function AnnouncementArticleView({
  article,
  nextArticles,
}: {
  article: AnnouncementArticle;
  nextArticles: AnnouncementArticle[];
}) {
  const locale = useLocale();
  const markdown = locale === "en" ? article.english?.markdown || article.markdown : article.markdown;
  const contentRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const shareUrl = useSyncExternalStore(() => () => {}, () => window.location.href, () => "");

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    let ticking = false;

    const update = () => {
      ticking = false;
      const rect = content.getBoundingClientRect();
      const h = content.scrollHeight;
      if (h <= 0) return;
      const scrolled = Math.min(Math.max(-rect.top, 0), h);
      setProgress(Math.min(1, Math.max(0, scrolled / h)));
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onScroll) : null;
    ro?.observe(content);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ro?.disconnect();
    };
  }, [article.id]);

  const encodedUrl = encodeURIComponent(shareUrl || "");
  const encodedTitle = encodeURIComponent(article.title);

  return (
    <article className="article-page bg-white">
      {/* Hero heading — Cantor .wrapper_news_blog */}
      <div className="article-hero-head">
        <div className="article-tag-box">
          <span className="news-tag"><T>{article.category}</T></span>
          <span className="news-tag"><T>{formatAnnouncementDate(article.published_at)}</T></span>
        </div>
        <div className="article-heading-wrap">
          <h1 className="article-h1"><T>{article.title}</T></h1>
        </div>
      </div>

      {/* Full-bleed cover — Cantor .fullsize_cover */}
      <div className="article-full-cover">
        <Image
          src={article.image}
          alt={article.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>

      {/* Body — Cantor .article_body / .wrapper_article */}
      <div className="article-body">
        <div className="article-body-wrap">
          <div className="article-flex-body">
            {/* Sticky left rail */}
            <aside className="article-next-active">
              <div className="article-sticky">
                <div className="article-next-box">
                  <div className="article-whats-next"><T>{"Τι ακολουθεί"}</T></div>
                  <div className="article-next-list" role="list">
                    {nextArticles.map((next) => (
                      <div key={next.id} className="article-next-item" role="listitem">
                        <Link
                          href={`/announcements/${next.id}`}
                          aria-label="Επόμενο άρθρο"
                          className="article-next-link"
                        >
                          <div className="article-next-cover">
                            <Image
                              src={next.image}
                              alt={next.alt}
                              fill
                              sizes="122px"
                              className="object-cover"
                            />
                          </div>
                          <div className="article-next-content">
                            <div className="article-next-tags">
                              <span className="news-tag"><T>{next.category}</T></span>
                              <span className="news-tag">
                                <T>{formatAnnouncementDate(next.published_at)}</T>
                              </span>
                            </div>
                            <div className="article-next-title"><T>{next.title}</T></div>
                          </div>
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="article-current-share">
                  <Localized as="div"
                    className="article-current"
                    role="progressbar"
                    aria-label="Τρέχον άρθρο (πρόοδος)"
                    aria-valuenow={Math.round(progress * 100)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div className="article-current-tagline">
                      <span className="article-cube-dot" aria-hidden="true" />
                      <span><T>{"Τρέχον άρθρο"}</T></span>
                    </div>
                    <div className="article-current-title"><T>{article.title}</T></div>
                    <div className="article-bar-line">
                      <div
                        className="article-active-line"
                        style={{ width: `${progress * 100}%` }}
                      />
                      <div className="article-backline" />
                    </div>
                  </Localized>

                  {/* Share under current article — Cantor left rail blue bar */}
                  <div className="article-share">
                    <div className="article-share-row">
                      <div className="article-share-label"><T>{"Κοινοποίηση"}</T></div>
                      <div className="article-share-socials">
                        <Localized as="button"
                          type="button"
                          className="article-share-btn"
                          aria-label="Αντιγραφή συνδέσμου"
                          onClick={() => {
                            if (shareUrl) void navigator.clipboard?.writeText(shareUrl);
                          }}
                        >
                          <Link2 className="size-[1.1em]" strokeWidth={2} />
                        </Localized>
                        <Localized as="a"
                          className="article-share-btn"
                          href={
                            shareUrl
                              ? `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
                              : "#"
                          }
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Κοινοποίηση στο Facebook"
                        >
                          <IconFacebook className="size-[1.1em]" />
                        </Localized>
                        <Localized as="a"
                          className="article-share-btn"
                          href={
                            shareUrl
                              ? `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`
                              : "#"
                          }
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Κοινοποίηση στο LinkedIn"
                        >
                          <IconLinkedin className="size-[1.1em]" />
                        </Localized>
                        <Localized as="a"
                          className="article-share-btn"
                          href={
                            shareUrl
                              ? `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`
                              : "#"
                          }
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Κοινοποίηση στο X"
                        >
                          <IconX className="size-[1.1em]" />
                        </Localized>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            {/* Main richtext */}
            <div className="article-body-content">
              <div ref={contentRef} className="article-richtext">
                {markdown !== undefined ? <CmsMarkdown>{markdown}</CmsMarkdown> : <ArticleBlocks blocks={article.body} />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
