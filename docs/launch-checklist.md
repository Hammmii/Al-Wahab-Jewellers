# Launch checklist

Status as of 2026-12-26. Code checks pass (typecheck, lint, build; 100 layout checks at 320–1366 px in English and Urdu with no overflow or JS errors).

## Owner must provide
- [x] Supabase project URL and keys set (new project ahkmixxixdhpcfjuljre)
- [x] Founder name (Sikandar Hayat) and purity claims confirmed by owner
- [x] Removed unconfirmed "30+ years", refund-percentage and certificate copy (owner to confirm before re-adding)
- [ ] Bank transfer account details: admin will enter later
- [ ] Cut-outs, sizes and consented test photos before any real try-on overlay

## Host settings (Vercel)
- [x] NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (local .env.local; still needed on Vercel)
- [ ] NEXT_PUBLIC_SITE_URL (real https domain)
- [ ] Email is off by design (no Resend). Enquiries are saved in the database. Add email later if wanted.

## Database
- [x] Migrations 0001–0007 applied to the live project (0002 seed deleted, sample data never applied)
- [ ] Create one admin user and set profiles.is_admin
- [ ] Smoke test: cash on delivery order, bank proof upload, admin order status change, email delivery

## Verified without the database
- [x] Typecheck, lint, production build
- [x] Layout and JS errors across main pages (English and Urdu, 320–1366 px)
- [x] Unknown product returns 404; other pages return 200
- [x] Try-on, contact and custom-design requests save to the database even without email
- [x] Shop phone and hours in structured data

## Deferred (not launch blockers)
- Real camera try-on (needs cut-outs and phone testing; accuracy not yet measured)
- Catalogue caching (performance)
- Receipt with items and totals; cart stock limits; variant snapshot on orders (need data changes)
- Admin "handled" status for messages and requests (needs a database column)
- [ ] Rate limiting on public form routes (contact, custom design, try-on) before any email is enabled
- [ ] Confirm Supabase Auth allows public signup or keep it off (admin invite only)
- [ ] Rotate the service-role key that was pasted into chat
