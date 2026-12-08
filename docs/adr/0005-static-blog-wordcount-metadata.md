# 0005 Precomputed Blog Word Counts in Static Index

- **Status:** Accepted
- **Date:** 2026-12-08

## Context

Blog listing cards on `/blog/` and the homepage spotlight only receive `BlogPostSummary` entries from `src/content/blog/posts.ts`; full article bodies live in code-split modules under `src/content/blog/articles/*.ts` to keep initial bundle sizes small. Calling `estimateReadingTime(article.excerpt)` on short summaries caused every preview card to report `3 min read` (the minimum floor) regardless of true article length.

## Decision

Add an optional `wordCount?: number` field on `BlogPostSummary` (`src/content/blog/types.ts`), populate precomputed full-body word counts across all 101 baseline summaries in `src/content/blog/posts.ts`, and add `countArticleWords(body)` in `src/lib/blog-engine.ts`. Listing cards pass `article.wordCount || article.excerpt` to `estimateReadingTime()`, while `BlogArticlePage.tsx` computes live body length via `countArticleWords(body) || post.wordCount || post.excerpt`.

## Alternatives Considered

- **Eagerly importing all 101 article modules on listing routes:** Rejected because it defeats per-article Vite code splitting and bloats listing JS bundles (`posts.ts` stays a lightweight index).
- **Omitting `readingTime` from cards completely:** Rejected because accurate reading time sets reader expectations cleanly when backed by real article length.

## Consequences

- Preview cards display accurate reading times (e.g., `8 min read` for `100-percent-foreign-ownership-uae`) without loading full article chunks eagerly.
- When new articles are added to `src/content/blog/posts.ts`, authors may include `wordCount`; omitting it gracefully falls back to `excerpt`.
