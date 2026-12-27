# Launch checklist

Status as of 2026-12-26. Code checks pass (typecheck, lint, build; 100 layout checks at 320–1366 px in English and Urdu with no overflow or JS errors).

## Owner must provide
- [x] Supabase project URL and keys set (new project ahkmixxixdhpcfjuljre)
- [x] Founder name (Sikandar Hayat) and purity claims confirmed by owner
- [ ] Confirm "30+ years" and 25–30% advance refund policy
- [ ] Bank transfer account details: admin will enter later
- [ ] Cut-outs, sizes and consented test photos before any real try-on overlay

## Host settings (Vercel)
- [x] NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (local .env.local; still needed on Vercel)
- [ ] NEXT_PUBLIC_SITE_URL (real https domain)
- [ ] RESEND_API_KEY, MAIL_FROM, NOTIFY_EMAIL (without these, enquiries return 503)

## Database
- [ ] Apply migrations 0001–0005 in order; verify 0004 and 0005 on staging first
- [ ] Create one admin user and set profiles.is_admin
- [ ] Smoke test: cash on delivery order, bank proof upload, admin order status change, email delivery

## Verified without the database
- [x] Typecheck, lint, production build
- [x] Layout and JS errors across main pages (English and Urdu, 320–1366 px)
- [x] Unknown product returns 404; other pages return 200
- [x] Quote requests return 503 when email is not configured (no invented recipient)
- [x] Shop phone and hours in structured data

## Deferred (not launch blockers)
- Real camera try-on (needs cut-outs and phone testing; accuracy not yet measured)
- Catalogue caching (performance)
- Receipt with items and totals; cart stock limits; variant snapshot on orders (need data changes)
- Admin "handled" status for messages and requests (needs a database column)
