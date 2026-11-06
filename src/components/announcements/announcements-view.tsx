"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ANNOUNCEMENT_CATEGORIES,
  formatAnnouncementDate,
  type AnnouncementArticle,
} from "@/lib/content/announcements";

export type { AnnouncementArticle };

export function AnnouncementsView({ articles }: { articles: AnnouncementArticle[] }) {
  const [active, setActive] = useState<string[]>([]);

  const featured = articles.find((a) => a.featured) ?? articles[0];
  const counts = useMemo(() => {
    const map = Object.fromEntries(
      ANNOUNCEMENT_CATEGORIES.map((c) => [c, 0]),
    ) as Record<string, number>;
    for (const a of articles) {
      if (map[a.category] !== undefined) map[a.category] += 1;
    }
    return map;
  }, [articles]);

  const filtered = useMemo(() => {
    if (active.length === 0) return articles;
    return articles.filter((a) => active.includes(a.category));
  }, [articles, active]);

  function toggleCategory(cat: string) {
    setActive((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  }

  return (
    <div className="announcements-page bg-white text-[var(--blue)]">
      <section className="announcements-hero">
        <div className="announcements-hero-wrap">
          <div className="announcements-heading">
            <h1 className="announcements-h1">Ανακοινώσεις</h1>
          </div>

          {featured ? (
            <div className="announcements-highlight">
              <div className="announcements-flex-article">
                <div className="announcements-left-content">
                  <div className="announcements-wrapper-left">
                    <div className="announcements-tags-highlight announcements-tags-on-blue">
                      <span className="news-tag news-tag-on-blue">{featured.category}</span>
                      <span className="news-tag news-tag-on-blue">
                        {formatAnnouncementDate(featured.published_at)}
                      </span>
                    </div>
                    <div className="announcements-highlight-box">
                      <h2 className="announcements-highlight-title">{featured.title}</h2>
                      <div className="announcements-button-wrap">
                        <Link
                          href={`/announcements/${featured.id}`}
                          aria-label="Διαβάστε το άρθρο"
                          className="announcements-read-btn"
                        >
                          <span>Διαβάστε</span>
                          <span className="announcements-read-arrow" aria-hidden="true">
                            <ArrowUpRight className="size-[1.1em]" strokeWidth={2.25} />
                          </span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
                <Link
                  href={`/announcements/${featured.id}`}
                  className="announcements-cover"
                  aria-label={featured.title}
                >
                  <Image
                    src={featured.image}
                    alt={featured.alt}
                    fill
                    priority
                    sizes="(max-width: 991px) 100vw, 50vw"
                    className="object-cover"
                  />
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="announcements-latest" id="latest">
        <div className="announcements-latest-wrap">
          <div className="announcements-heading-all">
            <h2 className="announcements-h2">Τελευταίες ενημερώσεις</h2>
          </div>

          <div className="announcements-flex">
            <aside className="announcements-filters-wrap">
              <div className="announcements-stick">
                <div className="announcements-filters-title-row">
                  <div className="announcements-filters-title">Κατηγορίες άρθρων</div>
                  <button
                    type="button"
                    className="announcements-reset announcements-reset-mobile"
                    onClick={() => setActive([])}
                  >
                    Επαναφορά φίλτρων
                  </button>
                </div>

                <div className="announcements-filters-flex" role="list">
                  {ANNOUNCEMENT_CATEGORIES.map((cat) => {
                    const count = counts[cat] ?? 0;
                    const isOn = active.includes(cat);
                    const disabled = count === 0;
                    return (
                      <div key={cat} className="announcements-filter-item" role="listitem">
                        <button
                          type="button"
                          className={cn("announcements-chip", isOn && "is-active")}
                          aria-pressed={isOn}
                          disabled={disabled}
                          onClick={() => toggleCategory(cat)}
                        >
                          <span>{cat}</span>
                          <sup className="announcements-chip-count">{count}</sup>
                        </button>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className="announcements-reset announcements-reset-desktop"
                  onClick={() => setActive([])}
                >
                  Επαναφορά φίλτρων
                </button>
              </div>
            </aside>

            <div className="announcements-cms">
              <div className="announcements-grid">
                {filtered.map((item) => (
                  <article key={item.id} className="announcements-item overflow-hidden">
                    <Link
                      href={`/announcements/${item.id}`}
                      aria-label={item.title}
                      className="announcements-link block h-full w-full no-underline transition-[background-color] duration-[450ms]"
                    >
                      <div className="announcements-image relative w-full overflow-hidden">
                        <Image
                          src={item.image}
                          alt={item.alt}
                          fill
                          sizes="(max-width: 991px) 100vw, 33vw"
                          className="object-cover"
                        />
                      </div>
                      <div className="announcements-content mt-[0.875em]">
                        <div className="announcements-tags-highlight mb-[0.75em] flex items-center justify-start gap-x-[0.25em]">
                          <span className="news-tag">{item.category}</span>
                          <span className="news-tag">
                            {formatAnnouncementDate(item.published_at)}
                          </span>
                        </div>
                        <h3 className="announcements-article-title font-medium text-[var(--blue)]">
                          {item.title}
                        </h3>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>

              {filtered.length === 0 ? (
                <p className="mt-8 text-[1em] text-[var(--blue)]/70">
                  Δεν βρέθηκαν ανακοινώσεις για τα επιλεγμένα φίλτρα.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
