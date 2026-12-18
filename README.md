# NSEYIN website

Static site + Supabase backend. See **docs/SETUP.md** for the simple step-by-step setup (and docs/TECHNICAL.md for developer notes), and **docs/REPORT.md** for what was built, what was tested and what is still open.

```
index.html            home: intro, services, booking
more.html             tabbed page: How we work / FAQ / Contact (#approach, #faq, #contact)
policies.html         privacy notice, booking terms, cancellations, consent (drafts for legal review)
404.html
_headers               security headers + caching (Cloudflare Pages)
css/app.css           design system with dark (default) + light theme tokens
css/admin-base.css    frozen copy of the original stylesheet, used only by /admin/
css/mobile.css        mobile app-style shell, loaded only below 700px (tablet/desktop never see it)
js/password-toggle.js show/hide eye button for every password field (used by /admin/)
js/app.js             chip filters, service sheet, scroll-spy, floating Book button
js/more.js            tab switching on more.html
js/theme.js           dark/light switch (saved in this browser only)
js/booking.js         4-step guest booking form (session, contact, schedule, review)
js/contact.js         contact form
js/config.js          public settings (endpoints, anon key) — no secrets
admin/                staff admin (login required)
supabase/migrations/  database schema + row-level security
supabase/functions/   submit-booking, submit-contact (server-side validation, spam protection, email)
img/                  optimised images (hero: relax-320/500.webp; original in img/originals/relax.jpeg) (img/originals = your untouched files)
fonts/                self-hosted Syne + DM Sans
```
