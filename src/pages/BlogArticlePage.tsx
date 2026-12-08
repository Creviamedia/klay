import React, { lazy, Suspense, type ComponentType, useState, useEffect } from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import { LongFormArticleContent } from '@/components/blog/LongFormArticleContent';
import { MarkdownArticleContent } from '@/components/blog/MarkdownArticleContent';
import { ArticleShareDock } from '@/components/blog/ArticleShareDock';
import { ArticleTableOfContents } from '@/components/blog/ArticleTableOfContents';
import { ArticleContextualCta } from '@/components/blog/ArticleContextualCta';
import { CornerCrosshairs } from '@/components/ui/CornerCrosshairs';
import { Image } from '@/components/ui/image';
import { Link } from '@/components/ui/link';
import {
  BLOG_REDIRECTS,
  getBlogPost,
  loadBlogArticle,
  type BlogArticle,
  type BlogPostSummary,
} from '@/content/blog';
import { CONTACT_CHANNELS } from '@/lib/contact';
import { getBlogArticleRoute } from '@/lib/routes';
import {
  countArticleWords,
  estimateReadingTime,
  formatArticleDate,
  getOfficialSourcesForCategory,
} from '@/lib/blog-engine';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ArrowLeft, Calendar, Clock, ShieldCheck, UserCheck } from 'lucide-react';

type ArticleViewProps = { post: BlogPostSummary };

// One lazy component per article so only the article being read is downloaded.
// During prerendering the server waits for it, so the full text is in the HTML.
const articleViews = new Map<string, ComponentType<ArticleViewProps>>();

function getArticleView(slug: string): ComponentType<ArticleViewProps> | undefined {
  const cached = articleViews.get(slug);
  if (cached) return cached;
  const pending = loadBlogArticle(slug);
  if (!pending) return undefined;
  const View = lazy(() =>
    pending.then((article) => ({
      default: ({ post }: ArticleViewProps) => <ArticleLayout post={post} article={article} />,
    }))
  );
  articleViews.set(slug, View);
  return View;
}

function trimSlash(path: string) {
  return path.replace(/\/+$/, '') || '/';
}

function getLocalDynamicArticle(
  slug: string
): { post: BlogPostSummary; article: BlogArticle } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('klay_published_blogs');
    if (!raw) return null;
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return null;
    const found = list.find((b: any) => b && b.slug === slug);
    if (!found) return null;

    const post: BlogPostSummary = {
      slug: found.slug,
      title: found.title,
      excerpt: found.excerpt || '',
      date: found.date || new Date().toISOString().split('T')[0],
      category: found.pillar || 'Company Setup & Strategy',
      image: found.coverImage || found.cover_image || '/images/blog/dubai-executive-at-sunset.webp',
      imageAlt: found.title,
      metaTitle: found.title,
      metaDescription: found.excerpt || '',
      focusKeyword: found.pillar || '',
    };

    const article: BlogArticle = {
      details: {
        tags: [post.category],
      },
      body: {
        kind: 'markdown',
        markdown: found.content || found.excerpt || '',
      },
    };

    return { post, article };
  } catch {
    return null;
  }
}

export default function BlogArticlePage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { pathname } = useLocation();

  const redirectTarget = BLOG_REDIRECTS[slug];
  if (redirectTarget) return <Navigate to={getBlogArticleRoute(redirectTarget)} replace />;

  const staticPost = getBlogPost(slug);
  const staticArticleView = staticPost ? getArticleView(staticPost.slug) : undefined;

  const [dynamicData, setDynamicData] = useState(() => getLocalDynamicArticle(slug));
  const [isCheckingRemote, setIsCheckingRemote] = useState(!staticPost && !dynamicData);

  useEffect(() => {
    // If not found statically or locally, try fetching from public blogs API
    if (!staticPost && !dynamicData) {
      let isMounted = true;
      async function fetchRemote() {
        try {
          const headers: Record<string, string> = { Accept: 'application/json' };

          let res = await fetch('/api/blogs', { headers });
          if (res.status === 404) {
            res = await fetch('/api/blogs.php', { headers });
          }
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.blogs)) {
              const match = data.blogs.find(
                (b: any) => b && b.slug === slug && (b.status === 'published' || !b.status)
              );
              if (match && isMounted) {
                const post: BlogPostSummary = {
                  slug: match.slug,
                  title: match.title,
                  excerpt: match.excerpt || '',
                  date: match.date || new Date().toISOString().split('T')[0],
                  category: match.pillar || 'Company Setup & Strategy',
                  image:
                    match.coverImage ||
                    match.cover_image ||
                    '/images/blog/dubai-executive-at-sunset.webp',
                  imageAlt: match.title,
                  metaTitle: match.title,
                  metaDescription: match.excerpt || '',
                  focusKeyword: match.pillar || '',
                };
                const article: BlogArticle = {
                  details: {
                    tags: [post.category],
                  },
                  body: {
                    kind: 'markdown',
                    markdown: match.content || match.excerpt || '',
                  },
                };
                setDynamicData({ post, article });
              }
            }
          }
        } catch {
          // ignore
        } finally {
          if (isMounted) setIsCheckingRemote(false);
        }
      }
      fetchRemote();
      return () => {
        isMounted = false;
      };
    }
  }, [slug, staticPost, dynamicData]);

  if (staticPost && staticArticleView) {
    const canonicalPath = getBlogArticleRoute(staticPost.slug);
    if (trimSlash(pathname) !== trimSlash(canonicalPath))
      return <Navigate to={canonicalPath} replace />;

    const ArticleView = staticArticleView;
    return (
      <Suspense fallback={<ArticleLayout post={staticPost} />}>
        <ArticleView post={staticPost} />
      </Suspense>
    );
  }

  if (dynamicData) {
    const canonicalPath = getBlogArticleRoute(dynamicData.post.slug);
    if (trimSlash(pathname) !== trimSlash(canonicalPath))
      return <Navigate to={canonicalPath} replace />;

    return <ArticleLayout post={dynamicData.post} article={dynamicData.article} />;
  }

  if (isCheckingRemote) {
    return (
      <div className="min-h-screen bg-[#FAFBFD] flex items-center justify-center text-[#0C2D48]/60 font-mono text-xs">
        Loading publication briefing...
      </div>
    );
  }

  return <NotFoundPage />;
}

function ArticleLayout({ post, article }: { post: BlogPostSummary; article?: BlogArticle }) {
  const details = article?.details;
  const body = article?.body;
  const bodyWords = countArticleWords(body);
  const readingTime = estimateReadingTime(bodyWords || post.wordCount || post.excerpt);
  const formattedDate = formatArticleDate(post.date);
  const hasExplicitSources = body?.kind === 'longform' && Boolean(body.externalLinks?.length);
  const officialSources = hasExplicitSources
    ? []
    : getOfficialSourcesForCategory(post.category, post.title, post.slug);

  return (
    <div className="relative z-[1] bg-[#FAFBFD] text-[#0C2D48] font-sans">
      <article className="pb-20 pt-28 sm:pt-36">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          {/* Top Breadcrumb & Return Link */}
          <Link
            href="/blog"
            className="mb-6 inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#0C2D48]/60 transition-colors hover:text-[#16A34A]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Publications Hub
          </Link>

          {/* Article Header Metadata */}
          <div className="max-w-4xl space-y-4 mb-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="border border-[#16A34A]/30 bg-[#16A34A]/10 px-3 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-wider text-[#16A34A]">
                {post.category}
              </span>
              <span className="text-xs font-mono text-[#0C2D48]/50 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {readingTime}
              </span>
              <span className="text-[#0C2D48]/30">&bull;</span>
              <span className="text-xs font-mono text-[#0C2D48]/50 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> {formattedDate}
              </span>
            </div>

            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#0C2D48] leading-tight">
              {post.title}
            </h1>

            {/* Author Credential Chip */}
            <div className="flex items-center gap-3 pt-2">
              <div className="w-8 h-8 rounded-full bg-[#0C2D48] text-white flex items-center justify-center font-mono text-xs font-bold">
                KC
              </div>
              <div className="text-xs">
                <span className="font-semibold text-[#0C2D48] block">
                  Klay Corporate Structuring &amp; Advisory Desk
                </span>
                <span className="text-[#0C2D48]/60 font-mono text-[10px]">
                  Business Bay, Dubai &bull; Statutory &amp; Regulatory Research
                </span>
              </div>
            </div>

            {/* Tags */}
            {details?.tags && (
              <div className="flex flex-wrap gap-1.5 pt-1" aria-label="Article tags">
                {details.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-[#0C2D48]/10 bg-white px-2.5 py-0.5 rounded font-mono text-[10px] uppercase tracking-wider text-[#0C2D48]/70"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Share Dock */}
          <ArticleShareDock title={post.title} />

          {/* Cover Image */}
          {post.image && (
            <figure className="relative my-8 border border-[#0C2D48]/12 bg-white rounded-3xl p-3 shadow-sm overflow-hidden max-w-5xl">
              <CornerCrosshairs color="text-[#22C55E]/40" size={12} />
              <div className="overflow-hidden rounded-2xl bg-[#05131F]/5 max-h-[480px]">
                <Image
                  src={post.image}
                  alt={post.imageAlt ?? post.title}
                  title={details?.imageTitle}
                  aria-describedby={
                    details?.imageDescription ? 'article-image-description' : undefined
                  }
                  width={1600}
                  height={900}
                  priority
                  className="h-auto w-full object-cover"
                  sizes="(max-width: 1024px) 100vw, 1152px"
                />
              </div>
              {details?.imageCaption && (
                <figcaption className="mt-2 text-center font-mono text-xs text-[#0C2D48]/60">
                  {details.imageCaption}
                </figcaption>
              )}
            </figure>
          )}

          {/* 2-Column Split: Article Body Left (8 cols), Sticky Table of Contents Right (4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start my-8">
            {/* Main Article Body (8 cols) */}
            <div className="lg:col-span-8">
              <div className="relative border border-[#0C2D48]/12 bg-white rounded-3xl p-6 sm:p-10 lg:p-12 shadow-sm">
                <CornerCrosshairs color="text-[#22C55E]/40" size={14} />
                {!body ? (
                  <div className="space-y-4" aria-busy="true">
                    <p className="text-lg leading-relaxed text-[#0C2D48]">{post.excerpt}</p>
                    <div className="h-4 w-3/4 animate-pulse bg-[#0C2D48]/10 rounded" />
                    <div className="h-4 w-2/3 animate-pulse bg-[#0C2D48]/10 rounded" />
                  </div>
                ) : body.kind === 'markdown' ? (
                  <MarkdownArticleContent markdown={body.markdown} />
                ) : (
                  <LongFormArticleContent article={body} />
                )}

                {officialSources.length > 0 && (
                  <section
                    aria-label="Official UAE regulatory references"
                    className="mt-8 border-t border-[#0C2D48]/10 pt-6"
                  >
                    <h2 className="font-heading text-lg font-semibold text-[#0C2D48]">
                      Official UAE Regulatory References
                    </h2>
                    <p className="mt-1 text-xs text-[#0C2D48]/65">
                      Confirm current statutory schedules, fees, and eligibility thresholds directly
                      with the relevant UAE government authority:
                    </p>
                    <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm text-[#0C2D48]/85">
                      {officialSources.map((src) => (
                        <li key={src.href}>
                          <a
                            href={src.href}
                            target="_blank"
                            rel="noreferrer"
                            className="underline decoration-[#16A34A]/60 underline-offset-4 hover:text-[#16A34A]"
                          >
                            {src.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>

              {/* Contextual Advisory Lead Conversion Module */}
              <ArticleContextualCta category={post.category} />
            </div>

            {/* Sticky Index Sidebar (4 cols) */}
            <aside className="lg:col-span-4 hidden lg:block sticky top-28 space-y-6">
              <ArticleTableOfContents />

              {/* Direct Partner Hotline Pill */}
              <div className="p-5 rounded-2xl bg-white border border-[#0C2D48]/10 shadow-sm text-xs space-y-2">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase font-semibold text-[#16A34A]">
                  <ShieldCheck className="w-3.5 h-3.5" /> Direct Desk Access
                </div>
                <p className="text-[#0C2D48]/70 leading-relaxed">
                  Have specific jurisdictional questions regarding this briefing? Speak directly
                  with our senior corporate counsel.
                </p>
                <a
                  href={CONTACT_CHANNELS.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full py-2.5 rounded-xl bg-[#0C2D48] text-white text-center font-medium hover:bg-[#0C2D48]/90 transition-all shadow-sm"
                >
                  Consult Senior Director
                </a>
              </div>
            </aside>
          </div>
        </div>
      </article>
    </div>
  );
}
