# 0004 Structured Advisory Service Guides & Verified YMYL Sourcing

- **Status:** Accepted
- **Date:** 2026-12-08

## Context

Each `/services/:slug/` route previously rendered a short marketing summary (~146–296 words) with limited regulatory detail, no structured cost or timeline breakdown, and no dedicated `/services/wills-and-estate/` route for the homepage's Succession division card. Meanwhile, unverified promises (e.g., `"guaranteed"`, `"Zero Capital Freeze"`, `"Accredited Partners"`) exposed the UAE business-formation and banking content to Your Money Your Life (YMYL) trust risk.

## Decision

1. Store full advisory guides for all 12 services—including `/services/wills-and-estate/` (`131` prerendered routes total)—in a typed static module (`src/lib/service-guides.ts`, keyed by slug in `SERVICE_GUIDES`), rendered by `src/pages/ServiceDetailPage.tsx` and emitted as `FAQPage` JSON-LD via `src/lib/seo.ts`.
2. Remove unqualified `"guaranteed"` / accreditation phrasing across marketing components and calculator copy; surface verified office details, advisory disclosure, and official UAE government portals (`u.ae`, `moec.gov.ae`, `tax.gov.ae`, `icp.gov.ae`) on `src/pages/AboutPage.tsx` and via `getOfficialSourcesForCategory()` in `src/lib/blog-engine.ts` for articles without custom `externalLinks`.

## Alternatives Considered

- **Headless CMS or runtime API fetch for service guides:** Rejected to preserve deterministic static prerendering, zero extra runtime network round-trips, and TypeScript build-time validation against `SERVICES` and `BLOG_POSTS` slugs.
- **Placeholder team biographies, synthetic trade licence numbers, or unverified review widgets:** Rejected to avoid fabricating E-E-A-T credentials; real trade licence display and Google Business Profile reviews remain explicitly manual business inputs.

## Consequences

- Every service detail page ships pre-rendered structured fees, timelines, UAE portal citations, internal guide links, and `FAQPage` schema inside `dist/`.
- Adding a new slug to `SERVICES` requires a matching entry in `SERVICE_GUIDES` (`src/lib/service-guides.ts`) and `serviceSeo` (`src/lib/seo.ts`).
