# Project Session Handoff (2026-12-01)

## Active Repo & Environments

- **Local path**: `/Users/hayaat/.gemini/antigravity/scratch/klay` (set this folder as active workspace)
- **Production**: `https://klayconsultants.com` (`main` branch → Hostinger `/public_html`)
- **UAT**: `https://uat.klayconsultants.com` (`uat` branch → Hostinger `/public_html/uat`, `noindex`)
- **Staging**: `https://staging.klayconsultants.com` (`staging` branch → Hostinger `/public_html/staging`, `noindex`)
- **Database**: Turso Cloud (`libSQL`) + local PHP/Express APIs

## Completed on `uat` / `staging`

1. **Analytics wired (`index.html`)**: Umami (`4a06ceea-d67f-4156-8a3f-acea35323ae7` via `<script defer>`), Microsoft Clarity (`zm9w7urwge`), and Google Tag Manager (`GTM-MHNJGSWX`).
2. **Unified UAE contact (`+971 56 229 2260`)**: Replaced remaining dummy numbers in `FloatingDock.tsx` and `scripts/seo.cjs` (`llms.txt`).
3. **UAE government links fixed**: Updated 2 outdated `u.ae` URLs in blog articles.
4. **Moved UAT & Staging off Netlify → Hostinger**: Parameterized `HOSTINGER_REMOTE_DIR` in `scripts/deploy-ftp.mjs`, enforced `noindex, nofollow` + `Disallow: /` in `scripts/seo.cjs` / `scripts/prerender.mjs`, updated `.env.staging`, `deploy-staging.yml`, added `deploy-uat.yml`, and removed Netlify fallback from `intake-conduit.ts`.
5. **Agent-Readiness (8 fixes)**:
   - `Content-Signal: search=yes, ai-input=yes, ai-train=no` in `robots.txt`
   - Verified 1 `<h1>` per public route + demoted preview `<h1>` in `AdminBlogsPage.tsx`
   - Added `Organization` alongside `LocalBusiness` & `LegalService` with full `PostalAddress` in `seo.ts`
   - Confirmed `/about/`, `/contact-us/`, `/privacy/`, `/terms/` links on homepage
   - UTF-8 `llms.txt` header + validated `# ` / `> ` format
   - `Accept: text/markdown` content negotiation via `.htaccess` → `public/api/markdown.php` (and `server.js`)
   - WebMCP tool registration (`src/lib/webmcp.ts` via `navigator.modelContext.registerTool`) + `toolname`/`tooldescription` on lead/calculator/footer forms
   - MCP Server Card (`/.well-known/mcp/server-card.json`, SEP-1649) + read-only MCP endpoint (`/api/mcp` → `public/api/mcp.php` / `server.js`)

## Pending Tasks

1. **GoDaddy DNS + Hostinger SSL**: Add `A` records `uat` → `217.196.55.88` and `staging` → `217.196.55.88` in GoDaddy DNS, then enable SSL in Hostinger hPanel.
2. **Instant Lead Alerts**: Replace broken `ntfy` config in `public/api/leads.php` with chosen channel (Telegram Bot, Email, or fixed `ntfy` topic) and test live.
3. **Secrets & PHP Security Hardening**: Rotate & move hardcoded Turso token / `KLAY_ADMIN_SECRET` out of `leads.php`, `admin.php`, `netlify.toml`; fix `resolveClientIp()` (`REMOTE_ADDR` only), JWT logout revocation, `PATCH` status enum check in `admin.php`, and add rate limit + strict CORS in `leads.php`.
4. **Public Blog 401 & SEO Fixes**: Replace unauthenticated `/api/admin/blogs` fetch in `BlogPage.tsx` / `BlogArticlePage.tsx` with a public published-only endpoint; redirect `/bussines-setup-page/` → `/business-setup/` and high-CTR WordPress `/tag/*` URLs; improve low-CTR pages (`/golden-visa/`).
5. **Fix 5 Failing Tests**: Update `scripts/test-turso-telegram.mjs` to use a committed test fixture instead of gitignored `data/leads.jsonl` (159-row expectation).
6. **Raise & Merge PR (`staging` → `main`)**: Deploy all approved changes to live `https://klayconsultants.com`.
