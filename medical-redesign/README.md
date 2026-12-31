# Medical and pharmacy demo redesign (2026-12-31)

A brief for the next person or AI tool that touches a medical sample site. It says what the owner asked for, what was done in each repo, the rules that came out of it, and how to check a site before saying it is finished. The sites live in separate repos under `Aman-0402`; this folder only records the plan. Nothing here is served by the dashboard.

## Sites in scope

| Repo | Business | Stack | Look |
|---|---|---|---|
| `Gati` | Physiotherapy clinic (English and Hindi) | Vite, React, Tailwind 4 | Cool paper, navy ink, one blue, band colours (yellow, red, green) only as effort chips |
| `JeevanJyoti` | Hospital (English and Hindi) | Vite, React, Tailwind 4 | Pale blue-grey paper, navy board, signal yellow, flame orange for the logo, zone colours only as information |
| `Muskaan` | Dental clinic (English and Hindi) | Vite, React, Tailwind 4 | Mint-white, deep teal ink, sun yellow, coral red accent, Outfit and Nunito Sans |
| `Rahat` | Bone, joint and back clinic (English and Hindi) | Vite, React, Tailwind 4 | Lilac-white, indigo ink and accent, amber, jade, Bricolage Grotesque |
| `CareUHere` | Multi-specialty clinic (English and Hindi) | Vite, React, Tailwind 4 | Soft green-white, forest ink and accent, sun yellow, coral |
| `ArogyaMedico` | Chemist: plan chooser | Vite, React, plain CSS | One bright card colour per plan |
| `ArogyaMedico-Starter` | Chemist, 5 pages | plain CSS | Warm paper, amber and ink, hard shadows |
| `ArogyaMedico-Basic` | Chemist, 12 pages | plain CSS | Mint and green with a red-orange action colour |
| `ArogyaMedico-Business` | Chemist, 19 pages and a dashboard | plain CSS | Cool grey page, graphite header, blue, amber, green, coral |
| `ArogyaMedico-Premium` | Chemist, 23 pages and a group dashboard | plain CSS | Plum, gold and pink |

Exact colours are tokens at the top of each repo's stylesheet (`@theme` in `src/index.css` for the Tailwind sites, `:root` in the look's own CSS file for Arogya). Read them there; do not copy values from this table.

## What the owner asked for

1. Stop the medical sites looking AI generated, buttons and everything else.
2. Give every site its own multi-colour theme. No two sites may share a palette.
3. A loading logo on every site.
4. Content at most 1450px wide on a big screen, but dashboards and fake-data views use the full screen width with good space.
5. The home screen must fit a laptop screen at 1536 x 685 (1.25 scale) without a long scroll before the first real content.
6. Real photos wherever they make a page more attractive (added 2026-12-31). They are for demos, not for a client's final site, so free stock is fine; crop and resize so they look good.
7. Good Lighthouse scores.

## Things that read as AI made (do not use)

- Purple or blue glow, gradient text, glassmorphism, soft grey shadows under every card.
- A row of identical rounded cards; a small icon tile above every heading; a tracked-out all-caps label above every heading.
- Pills with a dot ("Open now", "Live", status chips, pulsing dots). The owner rejected the "Open now" pill by name. Say it in plain text instead ("Closed now, opens at 8:30 am").
- Gradient hero washes, floating blobs, decorative sparkles.
- Em dashes in any copy. Words such as seamless, empower, world-class.
- Numbered markers (01, 02, 03) where the content is not a sequence.
- Nested cards.

What to do instead: flat colour planes, one hard-edged shadow or a border, real photos, tables and lists where the content is a table or list, one memorable moment per page.

## Per-site rules

- **Loading logo.** Home only, once per browser session (`sessionStorage`), skipped with reduced motion, closes by itself in under 2.5 seconds and has a Skip button. Gati and Jeevan Jyoti keep their own openings (a goniometer sweep; lines meeting at a flame). The Arogya sites share a `Splash` component (`src/shared/ui.tsx`): a two-half capsule with a plus, the shop name and a Skip button.
  Do not fade the loader text or overlay with `opacity`: Lighthouse samples contrast mid-fade and scores accessibility 97 at random. Reveal text with a `clip-path` and close the overlay with a `clip-path` wipe.
- **Width.** `.wrap` or its equivalent is at most 1450px. Arogya dashboards (`#/admin`, `#/dashboard`) and the data tables inside them use the full width. A test at 1600, 1920 and 2560 should show the dashboard growing while the rest stays capped.
- **Phones.** A menu button, never wrapping links, 44px touch targets, no sideways scroll from 320px to 2560px. The five clinic sites (Muskaan, Rahat, CareUHere, Gati, Jeevan Jyoti) also have, as of 2026-12-31: a header that hides on scroll down and returns on scroll up (`useHeaderHide`), a phone menu sheet with call, WhatsApp and directions tiles, a footer with a "Registered clinic" panel (clinic and doctor registration numbers big and tabular), cards that are links as a whole (`.stretch`; no `translate` or `scale` on that link or corner taps miss), and light 3D that starts when scrolled near (`lite3D()`, pixel ratio 1.5, host sized to the screen). The four Arogya looks (Starter, Basic, Premium, Business) and Buniyaad have the same pass; the Arogya ones share `src/shared/phone.tsx` and `phone.css`, a copy in each repo, so change them together. Phone 3D there starts only after the first touch or scroll. ArogyaMedico-Business has no 3D at all on Home: its Home is a chemist's counter (foil stock strip, Rx stamp, refill calculator, licence plate).
- **Hindi.** Every visible string on the bilingual sites has a Hindi line in `src/hi.js`. The Hindi was written by the assistant and needs a Hindi speaker's read. `test/hi.test.mjs` fails if a literal string has no Hindi, and it also scans data files for capitalised strings, so keep inline `style` strings with capitalised words out of scanned files (use Tailwind classes).
- **Contrast.** 4.5:1 for text. Check light text on a coloured card and amber on white.
- **Sample data.** Licence numbers, doctors, prices and counts are made up and say so. Never write the owner's email address in a repo; use the phone and WhatsApp number from the site's data.

## Photos

- **Source.** Pexels (free to use, no credit required). The image address pattern is `https://images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg?auto=compress&cs=tinysrgb&w=2200`. Pexels search pages block scripts, so find ids with a web search.
- **Processing.** Cover-crop to the slot size around a focal point, save as webp at quality about 80 (20 to 70 KB each), keep the files in `public/photos/`, and build the address with the site's base (`import.meta.env.BASE_URL`) because the sites live under `/<Repo>/`.
- **Credits.** Every repo has a `PHOTOS.md` with a row per file and its Pexels link. The footer says the photos are stock images that stand in for the real business.
- **What to avoid.** A readable brand name or logo (check name badges, shop signs, product boxes and scrubs at 2x on a phone; two Arogya photos were swapped or recropped because a store badge showed), ambulances and uniforms with a visible service name, patients' faces tied to a diagnosis, and any claim that the people shown are the real staff. Match people to sample names (a woman for "Dr. Meera", a man for "Dr. Arjun"). Free stock is thin on some faces; say so in the repo's notes instead of forcing a wrong match.
- **Alt text.** Describe the picture, and on the bilingual sites run it through `t()` so it has Hindi.
- **Where photos went.** Muskaan, Rahat, CareUHere, Jeevan Jyoti and Gati: a Home section, team portraits and an About banner. Arogya Starter, Basic and Business: a three-photo band under the Home hero plus a pharmacist portrait for the licence spots. Premium: one photo per branch card. Chooser: one photo per plan card.

## How to check a site before calling it done

1. `npx tsc --noEmit`, `npm test`, `npm run build` all clean.
2. Screenshots at 1536 x 685 at 1.25 scale, 1366 x 650, and a 390 px phone at 3x. The hero and its main button should be in view on the laptop sizes.
3. An overflow audit at 320, 390, 768, 1024, 1366, 1600, 1920 and 2560 on Home and two inner pages, in English and Hindi. No horizontal scroll and no `.wrap` wider than 1450.
4. Walk the pages at phone size by scrolling screen by screen (full-page captures leave scroll reveals blank).
5. Lighthouse (mobile) on the deployed address, three runs, because one run can be 10 points off from Total Blocking Time: performance, accessibility and best practices near 100. SEO is lower on purpose because every demo is `noindex`.
6. Look at every photo at 2x for readable brands.
7. The footer ends with the domain line ("On a real site you buy your own domain, in your own name and with your own ID, for the years you choose. The domain, its renewals and any legal matter about it are yours, not ours."), with its Hindi entry in `src/hi.js` on the bilingual sites.
8. Commit and push each repo after each change, with no co-author line, then check the Pages run went green.

## What the freelancer repo must stay in step with

- `src/content/projects.ts` blurbs and the Work screenshots (`public/images/work/<slug>-desktop.webp`, `posters/<slug>.webp`) show the old look until they are retaken from the live sites.
- `AGENTS.md` rules about "no photos" and "public-domain photos only" no longer apply to the sites listed above; they now say free-licence stock photos credited in `PHOTOS.md`.
- The plan sheets, share images and WhatsApp texts in this repo do not change with a look change. They change only when a plan, price or page count changes.
