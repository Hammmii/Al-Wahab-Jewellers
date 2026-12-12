# Storefront and admin review

## Customer journey

- The homepage opens with a local photograph and direct links to shop or request a custom piece. Category shortcuts lead to filtered collections. A slow featured query can finish after the main content.
- Product cards show available starting prices, purities and a separate save control. Products with options open the detail view. Compare weight, size, stock and price there before adding to the cart.
- Cart and wishlist persist in the browser. Clearing a list requires confirmation. Checkout checks prices and stock when opened and again on submission. A changed price requires review. Cash on delivery and bank transfer remain the payment choices.
- Preview Studio places a movable illustration on a local photo. It cannot predict fit. Contact, custom design and preview forms require successful storage or a confirmed email submission before showing success.

## Shop operations

1. Open Gold Rates and enter verified whole PKR per tola only for purities being published. Blank fields preserve existing rates. Review each old and new value before publishing.
2. The shop's existing conversion uses 11,664 milligrams per tola. The server derives gram and 10 g prices independently, rounding to whole rupees. Each published rate carries its own Pakistan time. Visible tabs check again every five minutes and on return.
3. Edit finished jewellery prices separately in Products. Review the variant, purity, weight, size and stock. Price edits retain the variant ID. A rate change alone does not change retail prices.
4. Use the dashboard to open pending orders, product management, custom requests or messages. Order details label current variant data separately because historical item records lack a snapshot of size, weight and purity.

## Design and testing

The visual system pairs Bodoni Moda and Jost with Gulzar and Noto Naskh Arabic. Warm gold marks primary actions on dark surfaces. Hover effects supplement visible controls. The storefront uses native scrolling and respects reduced motion.

| Check | Evidence |
| --- | --- |
| Responsive layout | Chrome at 320, 390, 768, 1024 and 1366 CSS pixels in English and Urdu. No document overflow on home, collections, cart, checkout, wishlist, custom design, preview, about, contact or admin sign-in during the review. |
| Purchase journey | Isolated production build with the repository seed catalogue. Checked category filtering, sorting, saving, detail navigation, zoom controls, purity selection, cart price and changed-price acceptance. No order placed. |
| Admin rates | Isolated component with no backend. Checked rejection of zero, four-row confirmation fitting at 320 × 470 and 1366 × 800, Escape and focus return in both languages. No rates published. |
| Code quality | TypeScript, ESLint, production build and whitespace checks passed. Next.js reports the middleware convention deprecation. |

## Before launch

- The configured development Supabase hostname did not resolve during testing. Verify the live catalogue, storage, role policies, admin mutations, mail delivery, price checks and both checkout methods in a connected staging environment. No live data was changed.
- The order function recalculates the total under a database lock. A concurrent price edit between the API check and that lock could still change the total. Migration 0004 compares the expected unit price inside the database transaction. Apply and verify it in staging before relying on this guarantee in production.
- Product saves span multiple writes. Check partial failure handling on staging before bulk edits. Some admin detail and validation text remains in English.
- The browser review used desktop Chrome at responsive widths. Verify touch gestures on physical phones, including iOS Safari, before launch.

## Research used

- [W3C guidance on reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow) informed the 320 CSS pixel check.
- [Baymard mobile product list research](https://baymard.com/mcommerce-usability/benchmark/mobile-page-types/product-list) informed the information displayed before opening a piece.
- [web.dev on Largest Contentful Paint](https://web.dev/articles/optimize-lcp) informed hero image loading and removal of the blocking intro.
- [Carbon data table guidance](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) informed admin list controls.

## Release verification

The production domain is managed by the linked Vercel project. The four typefaces ship through pinned Fontsource packages. Type checking, linting and the 31-page production build passed with these local assets.

- The production Supabase hostname failed DNS resolution, and neither available account listed its reference. The existing site also showed an empty collection. Collection reads now distinguish outages from empty results. Saved IDs remain in the browser through failed reads.
- Production email settings were absent during release. Preview Studio offers an explicit WhatsApp enquiry or phone call when mail is disabled. The message contains the category only. Photos stay on the device. Failed contact and bespoke requests provide direct alternatives.
- The order API checks for a stored bank transfer proof and rejects duplicate variants. Six isolated tests covered missing proof, duplicate lines, insufficient stock, changed prices, incomplete confirmation reads and email delivery failure. The latter two preserved the committed order response.
- Price and stock edits retain variant IDs. Purity, weight or size changes create new variant identities. An unavailable old variant requires a new selection. Failed admin photo or variant reads block editing.
- Authenticated changes, storage uploads and real orders were excluded from live smoke tests. Restore the shop backend and configure the shop email sender and recipient before treating online ordering and notifications as operational.

## Production smoke test, 12 December 2026

Vercel deployment `dpl_6d5euoL6QrhZnMMd5EmRjWLarhG4` was promoted and the production alias confirmed Ready. Home, collections, admin login and Preview Studio returned HTTP 200 on staging. Chrome checked 10 live routes at 320, 390 and 1366 CSS pixels and found no page exceptions or horizontal overflow. The homepage switched to Urdu and the mobile menu opened and closed with Escape. Signed-out access to /admin returned a 307 redirect to login. The rates endpoint returned no rates. The live catalogue offered direct shop contact during the outage.

## Design direction for future changes

**Visual thesis.** The storefront should feel like stepping into a Multan goldsmith’s showroom, with real jewellery under warm light, deep charcoal around it, and enough space to study the work.

- **Page hierarchy.** Start with the jewellery and a clear route to the collection or a custom commission. Follow with category browsing and the featured catalogue, then make showroom contact easy to find. Keep purity, weight, availability and price close to the decisions they inform.
- **Typography and colour.** Use the existing display and body typefaces for English and Urdu. Use gold for primary actions, selection and focus. Use spacing and simple dividers to group content. Product cards earn their surface by grouping the photo, facts and actions for one piece.
- **Motion.** Let the hero settle once. Give menus, dialogs, and selections brief feedback. Keep copy and controls available immediately with reduced motion. Profile new scroll or animation work on mobile before adding it to a shopping path.
- **Review workflow.** Use Frontend Skill for the brief, Impeccable and Baseline UI for critique, shadcn and React Best Practices for implementation, and Web Design Guidelines plus Playwright for verification. Reserve Oil UI for comparing distinct directions. Review English and Urdu, keyboard focus, reduced motion and the checkout error states before promotion.


## Checkout follow-up

- The order receipt shows the last confirmed order in the current tab. A fresh visit without a receipt offers recovery links. Tab storage and the in-memory fallback contain the order reference and payment method.
- A stock conflict remains visible in checkout and offers a link back to the cart. Bank proof uploads share the 4 MB limit across browser and server and reuse an uploaded proof during retries in the same form.
- Migration 0004 checks the expected price under the stock lock. It limits database order creation to the server role and retains compatibility with the previously published checkout. Isolated PostgreSQL checks covered rollback, stock, duplicate items and grants.
- Chrome, with mocked API replies, verified receipt recovery, cash on delivery with browser storage denied, bank transfer including the upload limit and a final stock conflict. The bilingual axe scan covered nine public pages.
