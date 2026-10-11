# موقع مكتب المحاماة — Egyptian Law Firm Platform

A production-ready, Arabic-first (RTL) website and admin platform for an Egyptian law firm, built with Next.js 14 (App Router), TypeScript, Tailwind CSS, and Prisma/PostgreSQL.

---

## 1. What's included

**Public site:** Home, About, Services (list + dynamic detail pages), Team (list + detail), Blog/Articles (list + detail, search, categories), FAQ, Contact, Consultation booking, Privacy Policy, Terms, AI Legal Assistant.

**Admin platform** (`/admin`): secure login, dashboard with KPI cards + charts, leads/consultation management (status workflow, search, delete), articles CMS (create/edit/publish/draft), analytics view, site settings.

**Backend:** Prisma schema (PostgreSQL) covering all entities, REST API routes under `/api/*`, cookie-based signed-session admin auth, rate limiting, input validation (Zod), a server-side AI assistant endpoint (Anthropic API) with a knowledge-grounded system prompt and strict disclaimers.

**SEO/infra:** dynamic `sitemap.xml` and `robots.txt`, per-page metadata + Open Graph, JSON-LD (Article, FAQPage), security headers, 404/500/global-error pages.

---

## 2. Project structure

```
/app                  Next.js App Router pages + API routes
  /api                 REST endpoints (contact, consultation, chat, admin/*, ...)
  /admin               Admin UI (protected by middleware.ts)
  /(public pages)       about, services, team, blog, faq, contact, consultation, ...
/components
  /layout              Navbar, Footer, PageHero
  /home                 Homepage sections
  /forms                Contact/Consultation forms, AI chat widget
  /admin                Admin shell, KPI cards, article editor
  /ui                   Reusable form fields, accordion
/lib                   db client, auth, validation, constants, rate-limit
/prisma                schema.prisma, seed.ts
```

---

## 3. Local development setup

### Prerequisites
- Node.js 18.18+ (20 LTS recommended)
- A PostgreSQL database (local install, Docker, or a hosted service like Neon/Supabase/Railway)

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Copy the environment template and fill in real values
cp .env.example .env
# at minimum set: DATABASE_URL, AUTH_SECRET

# 3. Generate the Prisma client
npm run db:generate

# 4. Push the schema to your database (creates tables)
npm run db:push

# 5. Seed demo/placeholder content (services, FAQ, a demo admin user, etc.)
npm run db:seed

# 6. Start the dev server
npm run dev
```

The site will be available at `http://localhost:3000`, the admin panel at `http://localhost:3000/admin/login`.

**Example seeded admin email:** `admin@example.com` — the account and credentials depend on your local database state; change or remove the demo account before production (see §7, Security).

> Prefer SQLite for a quick local spin-up without installing Postgres? Change `provider = "postgresql"` to `provider = "sqlite"` in `prisma/schema.prisma` and set `DATABASE_URL="file:./dev.db"`. Note: SQLite doesn't support the `String[]` array fields or case-insensitive search used in a few places — fine for a quick look, but use Postgres for anything real.

---

## 4. Environment variables (`.env`)

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `AUTH_SECRET` | Yes | Long random string signing admin session cookies (`openssl rand -base64 32`) |
| `AI_API_KEY` | For AI assistant | Server-side Anthropic API key. Without it, the AI assistant and AI insights degrade gracefully with a clear message — nothing crashes. |
| `AI_MODEL` | No | Defaults to `claude-sonnet-4-6` |
| `NEXT_PUBLIC_SITE_URL` | Yes (prod) | Canonical site URL, used in metadata/sitemap |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Yes | WhatsApp number in international format, digits only |
| `CONTACT_EMAIL` / `CONTACT_PHONE` / `OFFICE_ADDRESS` | Yes | Shown across the site |
| `NEXT_PUBLIC_GA_ID` | Optional | Google Analytics 4 measurement ID |
| `GOOGLE_SEARCH_CONSOLE_VERIFICATION` | Optional | Search Console HTML-tag verification code |

Never commit `.env`. `.gitignore` already excludes it.

---

## 5. Admin login setup

1. Seed data creates one demo admin for local setup (example email: `admin@example.com`). Change its password through the admin password-change form before production.
2. **Before going live**, create a real admin and remove/rotate the demo one:
   ```bash
   node -e "require('bcryptjs').hash('YourStrongNewPassword!', 12).then(console.log)"
   ```
   Then update the `Admin` row (via `npm run db:studio` or a SQL client) with the real email and the generated hash, and delete the demo admin.
3. Sessions are signed JWTs in an `httpOnly`, `secure` (in production), `sameSite=lax` cookie, valid 8 hours. `middleware.ts` protects every `/admin/*` page and every `/api/admin/*` route except the login endpoint itself.

---

## 6. AI Assistant setup

1. Set `AI_API_KEY` (and optionally `AI_MODEL`) in `.env`.
2. The assistant (`/ai-assistant`, backed by `/api/chat`) is grounded in your **own** approved Services and FAQ content (pulled live from the database into its system prompt) — it does not invent legal facts, is instructed never to claim to be a lawyer or guarantee outcomes, and always carries a visible disclaimer in the UI.
3. Built-in protections: server-side-only API key (never sent to the browser), per-IP rate limiting (15 messages / 5 minutes), a 20-message cap per conversation, graceful error handling, and a "reset conversation" control.
4. If `AI_API_KEY` is not set, the endpoint returns a clear, friendly message instead of erroring — the rest of the site is unaffected.

---

## 7. Security checklist

- [x] Passwords hashed with bcrypt (cost factor 12), never stored in plain text
- [x] Signed, `httpOnly`, `sameSite` session cookies (`secure` flag auto-enabled in production)
- [x] `middleware.ts` enforces auth on all `/admin` and `/api/admin` routes server-side
- [x] Constant-time-ish login check (always runs bcrypt.compare, even for unknown emails, to reduce timing/enumeration signal)
- [x] Rate limiting on login, contact, consultation, chat, and analytics-event endpoints
- [x] Zod validation on every API input
- [x] Honeypot field on public forms (basic bot filtering)
- [x] Security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`) set in `next.config.js`
- [x] No secrets, API keys, or DB credentials referenced in any client-side code — the AI key and DB connection are only ever touched in server-side route handlers
- [x] Generic error messages returned to the client; real errors go to `console.error` only (wire this into a real logging/monitoring service in production)
- [ ] **You must do before production:** rotate `AUTH_SECRET`, replace the demo admin, set up HTTPS at your hosting layer, consider moving the in-memory rate limiter (`lib/rate-limit.ts`) to a shared store (e.g. Upstash Redis) if you deploy multiple instances/regions, and review the CSP in `next.config.js` if you add other external services.

---

## 8. Performance & SEO checklist

- [x] `next/image` used everywhere with responsive `sizes`
- [x] `next/font` with `display: swap` for both Arabic fonts
- [x] ISR (`revalidate`) on data-driven public pages instead of hitting the DB on every request
- [x] Per-page `<title>`/description via the Metadata API, Open Graph tags, canonical URLs on dynamic pages
- [x] `app/sitemap.ts` (dynamic, includes services/team/articles) and `app/robots.ts`
- [x] JSON-LD structured data: `Article` schema on blog posts, `FAQPage` schema on the FAQ page
- [x] `prefers-reduced-motion` respected in `globals.css`
- [ ] Add `Organization`/`LocalBusiness` JSON-LD once real business details (registered name, address, hours) are confirmed
- [ ] Run Lighthouse/PageSpeed once deployed and tune image sizes/fonts further if needed

---

## 9. Deployment

Any Node.js host that supports Next.js works (Vercel is the path of least friction for Next.js itself; you'll need a separately-hosted Postgres instance either way — Vercel Postgres, Neon, Supabase, Railway, RDS, etc.).

```bash
# Production build
npm run build
npm run start
```

Typical flow on a platform like Vercel/Railway:
1. Push this repo to GitHub.
2. Create the Postgres database and copy its connection string into `DATABASE_URL`.
3. Set all required environment variables (§4) in your hosting platform's dashboard — never in code.
4. Run `npx prisma migrate deploy` (or `db push` for a first deploy) against production as part of your deploy step.
5. Run the seed script once against production if you want the starter services/FAQ content (then edit/replace via the admin panel).
6. Point your domain's DNS at the host, and set `NEXT_PUBLIC_SITE_URL` to the final domain.

---

## 10. Google Analytics & Search Console

- **GA4:** create a property, get the Measurement ID (`G-XXXXXXXXXX`), set `NEXT_PUBLIC_GA_ID`, and add the standard GA4 `<Script>` snippet to `app/layout.tsx` (kept out of this codebase by default so no placeholder tracking ID ever ships to production by accident).
- **Search Console:** verify via the HTML tag method using `GOOGLE_SEARCH_CONSOLE_VERIFICATION` (add a `verification: { google: process.env.GOOGLE_SEARCH_CONSOLE_VERIFICATION }` entry to the `metadata` object in `app/layout.tsx`), then submit `/sitemap.xml`.
- The admin **Analytics** page (`/admin/analytics`) shows real, self-tracked conversion events (WhatsApp/phone clicks, form submissions, AI messages) out of the box — independent of GA4 — with zero fabricated numbers. It's clearly labeled where GA4 would add fuller traffic-source/device breakdowns.

---

## 11. What still needs real client information

Everything below is a clearly marked, easy-to-find placeholder — search the codebase for `[` to find every bracketed placeholder:

- Lawyer/firm name, real biography, and credentials (`app/about/page.tsx`, `lib/constants.ts`, seed data)
- Real phone number, WhatsApp number, email, office address (`.env` values)
- Real lawyer/team photos and profiles (`prisma/seed.ts`, `/admin` → content is editable there once seeded)
- Real service descriptions if they differ from the seeded starting point
- Real testimonials (the seeded ones are explicitly flagged "محتوى تجريبي" / demo content in the UI and must be replaced or removed before launch)
- Google Maps embed location (`app/contact/page.tsx` — currently a generic Cairo query)
- Privacy Policy / Terms content reviewed and approved by an actual legal professional (both pages carry a visible "not reviewed legal advice" notice until then)
- Social media links (add to `/admin/settings` or `components/layout/Footer.tsx`)
- `GOOGLE_ANALYTICS_ID` / Search Console verification once accounts exist
- A production `AUTH_SECRET` and a real admin account (see §5)

---

## 12. Known environment note (development sandbox only)

This project was built and reviewed in a sandboxed tool environment whose network access is restricted to package registries (npm) — it does **not** have access to `binaries.prisma.sh` or `fonts.googleapis.com`. As a result:
- `npx prisma generate` could not be run there, so the full `next build` type-check step couldn't be exercised end-to-end in that sandbox.
- To compensate, the entire codebase was type-checked with `tsc --noEmit` against a hand-written stub that mirrors `prisma/schema.prisma` exactly (temporary, not included in this delivery), which found and fixed 5 real type issues.
- A `next build` was also run successfully through webpack compilation (with Google Fonts temporarily stubbed) to confirm there are no import, JSX, or route-structure errors anywhere in the app.

None of this affects you: on your machine (or CI/hosting provider) with normal internet access, `npm install && npm run db:generate && npm run build` will run the full, real pipeline end-to-end.

---

## 13. Content & data rules this project follows

Per the project brief, nothing in this codebase fabricates lawyer credentials, awards, years of experience, case results, client names, or statistics. Anywhere real client content is missing, you'll find an explicit, easy-to-replace placeholder instead — never an invented fact.
