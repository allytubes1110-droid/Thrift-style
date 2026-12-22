import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { BlogPost, FilterCategory } from '../types';
import { BLOG_POSTS, getBlogBySlug } from '../data/blogs';
import { buildBlogPath, buildShopPath } from '../lib/routes';
import { ProductImage } from './ProductImage';

interface BlogViewProps {
  activeSlug: string | null;
  onOpenPost: (slug: string | null) => void;
  onBrowseCategory: (category: FilterCategory) => void;
}

export function BlogView({ activeSlug, onOpenPost, onBrowseCategory }: BlogViewProps) {
  const handlePostLink =
    (slug: string | null) => (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      onOpenPost(slug);
    };

  const handleCategoryLink =
    (category: FilterCategory) => (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      onBrowseCategory(category);
    };

  const activePost: BlogPost | undefined = activeSlug ? getBlogBySlug(activeSlug) : undefined;

  if (activePost) {
    const relatedPosts = BLOG_POSTS.filter((p) => p.slug !== activePost.slug).slice(0, 2);

    return (
      <article className="mx-auto flex w-full max-w-3xl flex-col gap-6 pb-16">
        {/* Back link */}
        <div>
          <a
            href="/blog"
            onClick={handlePostLink(null)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3.5 py-1.5 font-body text-[12px] font-semibold text-light-on-surface transition-colors duration-120 hover:bg-light-surface-container whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            <span>Back to thrifting journal</span>
          </a>
        </div>

        {/* Article Header */}
        <header className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[12px] font-medium text-light-secondary">
            <span className="rounded-full bg-light-secondary-container px-2.5 py-0.5 text-light-on-secondary-container">
              {activePost.topic}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activePost.publishedDate}</span>
            <span aria-hidden="true">·</span>
            <span>{activePost.readTime}</span>
          </div>

          <h1 className="font-headline text-[30px] font-bold leading-[36px] tracking-[-0.4px] text-light-on-surface text-balance sm:text-[38px] sm:leading-[44px] sm:tracking-[-0.6px]">
            {activePost.title}
          </h1>

          <p className="font-body text-[16px] leading-[26px] text-light-on-surface-variant text-pretty">
            {activePost.intro}
          </p>
        </header>

        {/* Hero Editorial Image */}
        <figure className="overflow-hidden rounded-2xl border border-light-outline-variant bg-light-surface-container-low">
          <ProductImage
            src={activePost.image}
            alt={activePost.altText}
            eager
            className="aspect-[4/3] w-full object-cover sm:max-h-[460px]"
          />
          <figcaption className="border-t border-light-outline-variant/60 px-4 py-2.5 font-body text-[12px] leading-[18px] text-light-on-surface-variant">
            {activePost.altText}
          </figcaption>
        </figure>

        {/* Article Body Sections (2+ Q&A H2 sections per article for AEO) */}
        <div className="flex flex-col gap-6 pt-1">
          {activePost.sections.map((section) => (
            <section
              key={section.heading}
              className={
                section.isQa
                  ? 'flex flex-col gap-2.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-5 sm:p-6'
                  : 'flex flex-col gap-2.5'
              }
            >
              <h2 className="font-headline text-[21px] font-semibold leading-[27px] tracking-[-0.2px] text-light-on-surface text-balance sm:text-[23px] sm:leading-[29px]">
                {section.heading}
              </h2>
              <p className="font-body text-[15px] leading-[25px] text-light-on-surface-variant text-pretty">
                {section.body}
              </p>
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-1 flex list-disc flex-col gap-1.5 pl-5 font-body text-[14px] leading-[22px] text-light-on-surface">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="text-pretty">
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Shop CTA Strip */}
        <aside className="flex flex-col items-start justify-between gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-0.5">
            <p className="font-headline text-[17px] font-semibold text-light-on-surface">
              Ready to put this into practice?
            </p>
            <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant">
              Explore our curated preloved clothes and best thrifting finds updated piece by piece.
            </p>
          </div>
          <a
            href={buildShopPath(activePost.relatedCategory)}
            onClick={handleCategoryLink(activePost.relatedCategory)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-light-primary px-5 py-2.5 font-body text-[13px] font-semibold text-light-on-primary transition-colors duration-120 hover:bg-light-primary-container whitespace-nowrap"
          >
            <span>{activePost.relatedCategoryLabel}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </a>
        </aside>

        {/* Keep Reading Related Articles */}
        <section
          aria-label="More thrifting guides"
          className="mt-2 flex flex-col gap-4 border-t border-light-outline-variant/70 pt-6"
        >
          <h2 className="font-headline text-[20px] font-semibold leading-[26px] text-light-on-surface">
            Keep reading our thrifting journal
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {relatedPosts.map((related) => (
              <article
                key={related.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest transition-colors duration-150 hover:border-light-primary"
              >
                <a
                  href={buildBlogPath(related.slug)}
                  onClick={handlePostLink(related.slug)}
                  className="block overflow-hidden bg-light-surface-container-low"
                >
                  <ProductImage
                    src={related.image}
                    alt={related.altText}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </a>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <p className="font-mono text-[12px] font-medium text-light-secondary">
                    {related.topic} · {related.readTime}
                  </p>
                  <h3 className="font-headline text-[17px] font-semibold leading-[23px] text-light-on-surface text-balance">
                    <a
                      href={buildBlogPath(related.slug)}
                      onClick={handlePostLink(related.slug)}
                      className="transition-colors duration-120 group-hover:text-light-primary group-hover:underline"
                    >
                      {related.title}
                    </a>
                  </h3>
                </div>
              </article>
            ))}
          </div>
        </section>
      </article>
    );
  }

  const [featuredPost, ...otherPosts] = BLOG_POSTS;

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Blog Hub Header */}
      <section className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="font-headline text-[28px] font-bold leading-[34px] tracking-[-0.3px] text-light-on-surface text-balance sm:text-[36px] sm:leading-[42px] sm:tracking-[-0.5px]">
            Thrifting journal
          </h1>
          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[12px] font-medium tabular-nums text-light-secondary">
            <BookOpen className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            <span>{BLOG_POSTS.length} guides</span>
          </span>
        </div>
        <p className="max-w-2xl font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty sm:text-[15px]">
          Practical guides on thrifting tips, honest pros and cons, starter needs, sustainability,
          and how to shop preloved clothes so you consistently score the best thrifting finds.
        </p>
      </section>

      {/* Featured Lead Article */}
      {featuredPost && (
        <article className="group grid grid-cols-1 overflow-hidden rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest transition-colors duration-150 hover:border-light-primary md:grid-cols-[1.15fr_1fr]">
          <a
            href={buildBlogPath(featuredPost.slug)}
            onClick={handlePostLink(featuredPost.slug)}
            className="block overflow-hidden bg-light-surface-container-low"
          >
            <ProductImage
              src={featuredPost.image}
              alt={featuredPost.altText}
              eager
              className="aspect-[4/3] h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </a>

          <div className="flex flex-col justify-between gap-4 p-5 sm:p-7">
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[12px] font-medium text-light-secondary">
                <span className="rounded-full bg-light-secondary-container px-2.5 py-0.5 text-light-on-secondary-container">
                  {featuredPost.topic}
                </span>
                <span aria-hidden="true">·</span>
                <span>{featuredPost.readTime}</span>
              </div>

              <h2 className="font-headline text-[24px] font-semibold leading-[30px] tracking-[-0.2px] text-light-on-surface text-balance sm:text-[28px] sm:leading-[34px]">
                <a
                  href={buildBlogPath(featuredPost.slug)}
                  onClick={handlePostLink(featuredPost.slug)}
                  className="transition-colors duration-120 group-hover:text-light-primary group-hover:underline"
                >
                  {featuredPost.title}
                </a>
              </h2>

              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty sm:text-[15px]">
                {featuredPost.excerpt}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="font-mono text-[12px] text-light-on-surface-variant">
                {featuredPost.publishedDate}
              </span>
              <a
                href={buildBlogPath(featuredPost.slug)}
                onClick={handlePostLink(featuredPost.slug)}
                className="inline-flex items-center gap-1.5 font-body text-[13px] font-semibold text-light-primary-container hover:underline whitespace-nowrap"
              >
                <span>Read thrifting tips guide</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </a>
            </div>
          </div>
        </article>
      )}

      {/* Remaining 4 Articles (balanced 2x2 grid) */}
      <section aria-label="All thrifting articles" className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
        {otherPosts.map((post) => (
          <article
            key={post.id}
            className="group flex flex-col overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest transition-colors duration-150 hover:border-light-primary"
          >
            <a
              href={buildBlogPath(post.slug)}
              onClick={handlePostLink(post.slug)}
              className="block overflow-hidden bg-light-surface-container-low"
            >
              <ProductImage
                src={post.image}
                alt={post.altText}
                className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </a>

            <div className="flex flex-1 flex-col gap-2.5 p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[12px] font-medium text-light-secondary">
                <span className="rounded-full bg-light-secondary-container px-2.5 py-0.5 text-light-on-secondary-container">
                  {post.topic}
                </span>
                <span aria-hidden="true">·</span>
                <span>{post.readTime}</span>
              </div>

              <h2 className="font-headline text-[20px] font-semibold leading-[26px] text-light-on-surface text-balance">
                <a
                  href={buildBlogPath(post.slug)}
                  onClick={handlePostLink(post.slug)}
                  className="transition-colors duration-120 group-hover:text-light-primary group-hover:underline"
                >
                  {post.title}
                </a>
              </h2>

              <p className="font-body text-[14px] leading-[21px] text-light-on-surface-variant text-pretty">
                {post.excerpt}
              </p>

              <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                <span className="font-mono text-[12px] text-light-on-surface-variant">
                  {post.publishedDate}
                </span>
                <a
                  href={buildBlogPath(post.slug)}
                  onClick={handlePostLink(post.slug)}
                  className="inline-flex items-center gap-1 font-body text-[13px] font-semibold text-light-primary-container hover:underline whitespace-nowrap"
                >
                  <span>Read {post.topic.toLowerCase()}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* AEO Question & Answer Section on Blog Index */}
      <section
        aria-label="Thrifting journal questions and answers"
        className="mt-2 grid grid-cols-1 gap-4 border-t border-light-outline-variant/70 pt-6 md:grid-cols-2"
      >
        <article className="flex flex-col gap-1.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-5">
          <h2 className="font-headline text-[18px] font-semibold leading-[24px] text-light-on-surface text-balance">
            What can I learn from our thrifting journal?
          </h2>
          <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
            Each guide covers one core skill—spotting quality fabrics, weighing the pros and cons of
            thrifting, packing smart essentials, reducing textile waste, and shopping preloved
            clothes with a clear step-by-step plan.
          </p>
        </article>
        <article className="flex flex-col gap-1.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-5">
          <h2 className="font-headline text-[18px] font-semibold leading-[24px] text-light-on-surface text-balance">
            Which guide helps me find the best thrifting finds first?
          </h2>
          <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
            Start with our thrifting tips article to train your eye for sturdy fabrics and daylight
            checks, then read How to thrift right to turn those habits into a simple routine for
            every preloved clothes rack.
          </p>
        </article>
      </section>
    </div>
  );
}
