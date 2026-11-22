# NSEYIN: migration to Cloudflare Pages

Project: `nseyin` -> existing Cloudflare Pages project `nseyin.pages.dev`.
Architecture: static HTML/CSS/JS, no build step. Backend is Supabase (auth, database, Edge Functions). No Netlify or Vercel functions existed.

## Cloudflare Pages settings (existing project)
- Framework preset: None
- Build command: *(leave empty)*
- Build output directory: `/`  (repository root)
- Environment variables: none needed for the website itself

## Supabase secrets to update (manual)
Supabase dashboard -> Edge Functions -> Secrets:
- `ALLOWED_ORIGINS` = `https://nseyin.pages.dev`  (comma-separate if you keep the Netlify URL during the switch). Without this the booking and contact forms are blocked by CORS.
- `ADMIN_URL` = `https://nseyin.pages.dev/admin/`  (link used in booking notification emails)
Other secrets (`RESEND_API_KEY`, `EMAIL_FROM`, `NOTIFY_EMAIL_TO`, `RATE_LIMIT_SALT`) are unchanged.

## Supabase Auth URL settings (recommended)
Authentication -> URL Configuration: set Site URL to `https://nseyin.pages.dev` and add `https://nseyin.pages.dev/**` to Redirect URLs. Admin login itself uses email + password and does not depend on this, but invite and password-reset emails do.

## What changed
- Canonical, Open Graph, JSON-LD, `sitemap.xml`, `robots.txt`: `nseyin.netlify.app` -> `nseyin.pages.dev`.
- `/policies.html` -> `/policies` in canonical, og:url, JSON-LD and sitemap (Cloudflare Pages redirects `.html` URLs to the clean URL). Page links still work.
- `policies.html`: "hosted by Netlify" -> "hosted by Cloudflare".
- `_headers`: comment updated only. Rules unchanged.
- `vercel.json` removed (identical headers already live in `_headers`).
- `supabase/functions/.env.example`, README, docs: URLs and hosting wording.
## Not changed
Design, pages, JS, admin, Supabase functions, migrations, tests, images, fonts.
