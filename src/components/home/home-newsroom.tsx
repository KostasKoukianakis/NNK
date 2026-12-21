
import { Text as T } from "@/components/i18n/locale-provider";
import { LocalizedImage as Image } from "@/components/i18n/localized";
import { LocalizedLink as Link } from "@/components/i18n/localized";

import { listPublicArticles } from "@/lib/queries/announcements";

export async function HomeNewsroom() {
  const articles = (await listPublicArticles()).slice(0, 3).map(article => ({
    ...article,
    href: `/announcements/${article.id}`,
    date: new Intl.DateTimeFormat("el-GR", { dateStyle: "short", timeZone: "Europe/Athens" }).format(new Date(article.published_at)),
  }));
  return (
    <section id="newsroom" data-header-theme="light" className="newsroom bg-white text-[var(--blue)]">
      <div className="newsroom-wrap px-[1.75rem] pb-[13.25em] pt-[7em]">
        <div className="newsroom-heading" data-home-reveal="heading">
          <h2 className="newsroom-h2 font-medium text-[var(--blue)]"><T>{"Ανακοινώσεις"}</T></h2>
        </div>

        <div className="cms-newsroom mt-[2em]">
          <div className="articles-grid">
            {articles.map((article, index) => (
              <article key={article.title} className="article-item overflow-hidden rounded-[0.25em]" data-home-reveal="card" data-reveal-delay={index * 100}>
                <Link
                  href={article.href}
                  aria-label={article.title}
                  className="article-link block h-full w-full no-underline transition-[background-color] duration-[450ms]"
                >
                  <div className="image-article relative w-full overflow-hidden rounded-[0.25em]">
                    <Image
                      src={article.image}
                      alt={article.alt}
                      fill
                      sizes="(max-width: 991px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="content-article mt-[0.875em]">
                    <div className="tags-highlight mb-[0.75em] flex items-center justify-start gap-x-[0.25em]">
                      <span className="news-tag"><T>{article.category}</T></span>
                      <span className="news-tag"><T>{article.date}</T></span>
                    </div>
                    <div className="title-articles">
                      <h3 className="article-title font-medium text-[var(--blue)]"><T>{article.title}</T></h3>
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
