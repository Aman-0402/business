# Agent rules and project notes

Any agent working in this repository reads this file first and keeps it up to date.

## Goal

Collect local business data and turn it into website sales leads. The owner is a developer
who builds websites for businesses.

- First area: Bokaro Steel City, Jharkhand (city sectors, City Centre, Chas).
- Priority leads: businesses with no website or a weak one.

## Decisions (2026-12-13)

| Topic | Decision |
|---|---|
| Categories | Coaching and schools; clinics and hospitals; hotels and events; shops and showrooms. Added 2026-12-21: printing, event services, photo and video, travel, salon and spa, gym, vehicles, pharmacy, property, home supplies, professional services, industry (keys in `scraper/lib.mjs`) |
| Source | Scraping Google Maps or Justdial |
| Output | Small web dashboard |
| Outreach | In-person visit, phone, WhatsApp, email |

Scraping is against the terms of Google Maps and Justdial, so expect blocks and breakage.

## Status

Built and live. React dashboard hosted on GitHub Pages (also runs locally), no database or
backend, lead data kept in the browser.

## Design

- `scraper/scrape.mjs`: Playwright with installed Chrome, signed out, writes `data/leads.json`.
  Businesses already in that file are not opened again, so a stopped run resumes quickly and
  saved details do not refresh. To refresh, move the file aside and scrape again.
- `src/`: React dashboard. Loads that file into IndexedDB, rechecking it every
  30 seconds on the local dashboard. Open tabs stay in step. Status and notes live only in
  the browser, so use the Backup button regularly. Keep the same address (port) each time.
- Live at https://aman-0402.github.io/business/ (GitHub Pages, deployed by
  `.github/workflows/pages.yml` on each push to `main`). The live site holds no data: use
  Import to load `data/leads.json` or a backup. Never put lead data in the build or the repository.
- Phone: the live site installs to the home screen and opens without a signal
  (`public/sw.js`, `public/manifest.webmanifest`). Bump the cache name there if caching changes.
- The live site and the local dashboard keep separate browser data. Move it with Backup and Import.
- Dashboard: max width 1600px, sidebar (pipeline, categories, data actions; a drawer on phones),
  overview with website gap and top areas, paged table, filters and sort, light mode by default with a saved toggle, website visit button, lead detail panel (call,
  directions, WhatsApp message, status, review count typed by hand, follow-up date, notes, delete), CSV export. Deleted
  leads stay deleted on later imports.
- Code: logic in `src/data.js` (tested), page in `src/App.tsx`, detail panel in `src/LeadPanel.tsx`,
  `src/Sidebar.tsx`, `src/Overview.tsx`, `src/LeadTable.tsx`. Icons: lucide-react.
  Also `src/Presets.tsx` (saved views), `src/BulkBar.tsx` (tick leads, set status or follow-up),
  `src/CallMode.tsx` (one lead at a time), `src/FilterBar.tsx` (bottom sheet on phones),
  `src/DataView.tsx` (Data screen: one card per district, add or download district files).
- Not collected: email (not on Maps listings) and review count (hidden when signed out).


## Connected repo: freelancer

`Aman-0402/freelancer` (live at https://aman-0402.github.io/freelancer/) holds the 24 demo websites' pages, the plan PDFs and the WhatsApp share images. This dashboard links to and fetches from it (`src/plans.js`: `PLAN_BASE`, `IMAGE_BASE`, the demo addresses). Keep both sides in step:

- Prices, days and plan features live in the freelancer repo's `src/content/packages.ts`. When they change, rerun its `scripts/make-package-pdfs.mjs` and `scripts/make-share-images.mjs`, then update the texts in `src/messages.js` and `src/plans.js` here and rebuild `docs/whatsapp-messages.pdf`.
- The file names the dashboard depends on: `pdf/packages/<starter|basic|business|premium>-plan.pdf` (English page then Hindi page), `-plan-en.pdf` and `-plan-hi.pdf`, `img/share/<plan-tier|all-plans|how-it-works>-<en|hi>.png`. Do not rename them without changing `src/plans.js`.
- The freelancer repo's `AGENTS.md` describes the same link from its side.

## Commands

- `npm run scrape -- <category>... [--district dhanbad] [--near "Sector 4"] [--limit N] [--headed]`
- `npm run dev` (always http://localhost:5180)
- `npm run reviews -- <results.jsonl>`: add review counts from a gosom/google-maps-scraper
  `-json` run (kept outside the repository, telemetry off with `DISABLE_TELEMETRY=1`).
- `npm run scrape` skips searches that finished on an earlier run (kept in `data/searches.json`, ignored). Add `--redo` to search them all again.
- `npm run split`: write one file per district to `data/districts/` (leads.json is not changed)
- `npm run eta`: live countdown for the running scrape
- `npm test`, `npm run check`

## Rules

### Scraping

- Slow and rate limited, one browser at a time.
- No logged-in personal accounts, no CAPTCHA bypass, no proxy rotation.
- If a site blocks the scraper, stop and tell the owner.
- Collect business listing details only, nothing about private individuals.

### Data and privacy

- This repository has a GitHub remote. Never commit lead data, exports, database dumps,
  `.env` files or browser session files. Keep them in `data/`, which is ignored.
- Mark opt-outs `do not contact` and never message them again.
- WhatsApp and email: send by hand, no bulk sending.
- The public site ships the dashboard only, never lead data.

### Code and git

- After every update or change, commit and push to `origin/main` without waiting to be asked.
- Commit directly on `main`.
- Do not add a `Co-Authored-By` line or any other co-author or tool attribution to commits.
- Stage only files changed for the task. Never commit secrets or lead data.
- Do not commit `.vscode/settings.json`.
- With every change, add an entry to the log below, in the same commit.
- Before building or shipping, check the website checklist
  (`claude-toolkit/website-checklist.md` in the owner's Skills repository).

## Skills

| Skill | Where | Use |
|---|---|---|
| playwright-cli | project (`.claude/skills/`) | Inspect pages and selectors for the scraper |
| superpowers | global | Brainstorm, plan, debug, test |
| frontend-design, design-taste | global | Dashboard UI |

The `express-api`, `react-frontend` and `innolance-lms-fullstack` skills are written around
another project's file layout. Do not follow their paths here.

## Log

### 2026-12-13

- Recorded goal, area and decisions. Added the proposed design.
- Installed the `playwright-cli` skill in the project.
- Built scraper and dashboard. Test scrape of five coaching listings worked.
- Owner asked for commit and push after every change, with no co-author. First commit.
- Owner asked for the dashboard to be live on GitHub. Added GitHub Pages deploy and Import.
- Rebuilt the dashboard for daily lead work, on laptop and phone.
- Fixed the local port at 5180 so browser data is kept. Verified the live site.
- Owner asked for a better layout with a sidebar and 1450px max width. Done.
- Owner asked for light mode by default with a toggle. Done.
- Added a button to visit a lead's website or social page.
- Widened to 1600px and polished the layout.
- Corrected the Status section: the dashboard is hosted on GitHub Pages.
- Coaching scrape stopped at 244 leads when the session ended. Scraper now skips saved businesses.
- Added `--near` to scrape around one locality. Owner asked to continue around Sector 4.
- Internet dropped during the Sector 4 run and it still reported success. A lost connection now stops the scraper.
- Local dashboard now updates itself as leads are scraped and keeps open tabs in step.
- Added a Google Maps button on each lead to check its reviews.
- Added a hand-typed Google review count and a sort by it.
- Full city scrape finished: 1712 leads, 1326 without their own website.
- Tested gosom/google-maps-scraper v1.30.1 (one search, signed out, telemetry off, kept outside
  the repository). Review count came back for 9 of 20 listings, empty for the rest. All 20
  matched saved leads by place id. Nothing merged yet: waiting for the owner.
- Owner approved a full gosom run. Added `npm run reviews` to merge review counts.
- First full gosom run: browser crashed and 29 of 48 searches failed. 246 leads got a review
  count. No block seen. Rerunning the failed searches in small paused batches.
- Rerun of the failed gosom searches: all succeeded, no block. 646 of 1712 leads now have a
  review count. Run gosom in small batches (4 searches, 90-second pauses) to avoid the crash.
- Made the live site easier on phones: list first, labelled buttons, home screen install, offline.
- Touch test of the live site: fixed menu staying open after data actions and small tap targets.
  Not tested on a physical phone.
- Demo sites: one repository each, with its own brand name. English. Owner reviews the clinic
  demo before coaching and restaurant are built. Clinic demo is in `Aman-0402/CareUHere`,
  live at https://aman-0402.github.io/CareUHere/.
- Coaching demo is in `Aman-0402/PadhaiPoint`, live at https://aman-0402.github.io/PadhaiPoint/.
  Restaurant demo is next.
- Restaurant demo is in `Aman-0402/SwaadGhar`, live at https://aman-0402.github.io/SwaadGhar/.
  All three demos still need the developer name and WhatsApp number.
- Hotel and marriage hall demo is in `Aman-0402/AanganUtsav`, live at
  https://aman-0402.github.io/AanganUtsav/. Shop demo is the one category left.

### 2026-12-21

- Owner picked 12 more lead categories and Dhanbad as the next district. Added the categories;
  the scraper now takes several in one run. Bokaro scrape of the new ones started.
- Added districts (`--district`, Dhanbad) and a district filter. Moved browser data from
  `localStorage` to IndexedDB, which the larger lead list needs.
- Added a filter panel: state, district, area, category, website, phone, rating, status, with
  removable chips. Leads now carry a state.
- UI: summary and charts follow every filter and the cards filter when clicked. New Today
  screen (follow-ups due, next 20 leads to call). Categories grouped and collapsible in the sidebar.
- Owner asked for Rajasthan: Bhiwadi and Alwar added as two districts (`--district bhiwadi|alwar`).
  Assumed separate districts and the same categories as Bokaro. Area names for them are a short
  guess list, so most leads show area "Other" until the list is improved.
- Filters unlock in order: District needs a State, Area needs a District. Rajasthan (Bhiwadi,
  Alwar) shows in the lists as "no leads yet" until scraped. Not browser-tested yet.
- Owner asked for Uttar Pradesh: Kanpur and Lucknow added as districts (`--district kanpur|lucknow`),
  matched by pincode (208, 226). Same 16 categories. Area lists are guesses. Queued after the
  Alwar, Bhiwadi and Dhanbad run.
- Added `npm run eta`: live countdown for the running scrape. The scraper writes search counts to
  `data/progress.json` (ignored, no lead data). Estimate is rough: it uses the speed so far and
  moves as dense categories come up.
- Countdown now ignores gaps over 30 minutes (stall or sleeping laptop). Applies to runs started
  after this change.
- Added an "Update data" button at the top of the dashboard (and renamed Import in the sidebar).
  It loads a newer `leads.json` or a backup, keeps notes and status, and reports how many leads
  were new or updated. The file stays in that browser. Checked in Chrome at 1400px and 390px.

### 2026-12-22

- Bhiwadi finished (3,501 leads). Internet dropped once and stopped the scraper; 4 industry searches
  failed and were rerun alone.
- Kanpur run: 138 of 139 searches and most listings timed out for over an hour, 0 leads saved.
  Search and listing pages worked again right after, so it looked like a temporary throttle or bad
  network, not a block. The scraper now stops after 8 failures in a row.
- Owner asked for four UI ideas. Added saved views (4 built in, your own kept in the browser),
  tick-and-change for many leads (asks to confirm above 10), call mode (queue of up to 200 leads
  with a phone, big call and WhatsApp buttons, outcome buttons, swipe or arrow keys), a website gap
  by category chart, and filters as a bottom sheet on phones. Checked in Chrome at 1400px and 390px
  with the real 18,000 leads. Not tested on a physical phone.

### 2026-12-28

- Owner asked for one JSON file per district and an update button that adds a district file to
  the data already in the website. `npm run split` writes `data/districts/<district>.json` (old
  Bokaro leads get their state and district filled in). Update data now takes several files at
  once and reports new and updated leads per district. New Data screen: one card per district
  (leads, share without a website, last collected, download as a district file) and a drop zone.
  Leads only in a downloaded district file: use Back up to keep status and notes. Checked in
  Chrome at 1400px and 390px. Not tested on a physical phone.
- Owner asked for Gujarat: Vadodara and Surat added as districts (`--district vadodara|surat`), same
  16 categories, matched by pincode (Vadodara 390, Surat 395 and 3942) or city name. Area lists are
  guesses. Other Gujarat cities (Ahmedabad, Rajkot) later. Scrape is queued after the Kanpur,
  Dhanbad and Lucknow run that is in progress.
- Owner asked for Prayagraj (Uttar Pradesh): added as a district (`--district prayagraj`), same 16
  categories, matched by pincode 211 or the name Prayagraj or Allahabad. Area list is a guess.
  Queued after Lucknow and the two Gujarat cities.
- Owner asked for Ranchi (Jharkhand): added as a district (`--district ranchi`), same 16 categories,
  matched by pincode 834 or the name Ranchi. Area list is a guess. Queued last, after Prayagraj.
- Owner asked for two new statuses: Did not pick up (
o answer) and Call later (call later). Both show in the pipeline, filters, bulk change and call mode. In call mode they set the follow-up to tomorrow unless a later date is already set. Call mode now also queues leads with these two statuses.
- Owner picked four more options. Added a star on any lead (Starred view, filter, bulk Star, Starred list on Today), sales steps (Meeting set, Demo sent, Proposal sent), after the sale (Building, Delivered, Paid), Wrong number and Closed down. Did not pick up now counts tries (shown as Tried 3x, warning from 3). Wrong number, Closed down and Do not contact hide call and WhatsApp. Sidebar statuses are grouped; After the sale and Closed out start closed. Checked in Chrome at 1400px and 390px.
- Owner asked for a new page title: Business Leads, in the tab, the phone home screen name and the menu (service worker cache bumped to business-leads-v2 so installed copies refresh). Owner also asked for Excel export and export of the filtered list: the menu now has CSV and Excel for the filtered leads and for all leads. The .xlsx is built in the browser with fflate (loaded only when used), text cells only so no formulas run. Checked in Chrome and opened with openpyxl.
- Owner asked about running one scraper per district at once. Not done: one IP means more block risk, it breaks the one-browser rule, and all runs write one leads file. Instead the scraper now remembers finished searches in `data/searches.json` and skips them on a restart (a search is finished only if every listing opened). `--redo` searches again. Seeded from earlier run logs. Before this, every restart replayed hours of saved searches. Co-operative Colony (Bokaro) was scraped for all 16 categories: 681 new leads.
- Owner asked about restaurants in Kanpur. Restaurants are part of the Hotels and events category (search term: restaurant, once per area), so only the top results of each area are saved (about 480 food businesses in Kanpur). Added a Type filter (Google's business type, most common first, with one choice for every restaurant, cafe and food business) and a Restaurants, no site view. Checked in Chrome at 1400px and 390px.
- Owner asked for PDF export too. The Export group now has CSV, Excel and PDF, for the filtered leads and for all leads. PDF opens the browser print window with a landscape A4 table (choose Save as PDF as the printer), so it needs no library and draws any language. Asks before printing over 1,000 leads. Checked the table layout in Chrome at 1400px and 390px.
- Owner asked for export buttons next to the filters. Added a row under the filter panel: how many leads match, and CSV, Excel and PDF buttons that export exactly the filtered list. The menu export stays. Checked in Chrome at 1400px and 390px.
- Owner asked for the ARX Infotech logo and website (https://arxinfotech.in/) on every export. PDF: logo and website in the header, a faint tilted logo watermark on every page, and a footer line. Excel: logo picture and a clickable website link above the header row (header now row 4). CSV: first line names the company and website, then a blank line, then the header. Logo lives in `src/logo.js` (SVG as text), brand details in `src/brand.js`. Checked in Chrome: opened the .xlsx with openpyxl, looked at the PDF page.
- Owner asked for JSON export and for file names that follow the filters. JSON button added next to CSV, Excel and PDF (under the filters and in the menu): company name and website, a count, then one object per lead with the CSV fields. Every export file is now named from the active filters, for example `leads-uttar-pradesh-kanpur-naubasta-clinics-and-hospitals-2026-12-29.xlsx` (name part capped at 80 characters, `all` for all leads). Checked in Chrome.
- Owner picked logo C (green sphere, pin, gold orbiting ring) after a Three.js preview and asked for a better UI. New 3D logo in `src/logo3d.js` (Three.js, loaded only when the opening runs). Phone-only opening screen `src/Splash.tsx`: small touch screens only (max width 767px and coarse pointer), once per visit (sessionStorage), tap to skip, the 3D logo spins in, then name, tagline and a loading bar, then it fades into the dashboard (about 2.8 seconds after the logo is on screen, never more than 7 seconds). No WebGL: flat icon shown instead. Reduced motion: still logo for 1.2 seconds. New app icons (180, 192, 512) rendered from the same 3D logo, logo in the sidebar header, service worker cache is now `business-leads-v3`. Three.js adds a separate 146 KB (gzipped) file that only phones load; the dashboard bundle is unchanged. The ARX Infotech logo on exports is unchanged. Checked in Chrome with an emulated iPhone (opening, skip, repeat visit, reduced motion, laptop shows none). Not tested on a physical phone.
- Owner hired interns and asked for a way to hand each one a list and get their work back, all in the browser (no backend). Admin: filter, press **Assign to intern** under the filters, type the intern's name, get one `assignment-<name>-<date>.json` (only those leads and their notes; do-not-contact, wrong number and closed leads are left out). Intern: loads that file on the site and the dashboard becomes a locked list: only their leads, Call mode, status, remarks, follow-up date, tries, **Fix details** (name, phone, website, address), **Add business**, and **Send to admin**. No export, Update data, Data screen, other districts or delete. Send to admin makes `report-<name>-<date>.json` (download, or the phone's share sheet). Admin: **Intern reports** in the menu shows per intern what they did (leads changed, tries, remarks, new businesses, outcomes, last call) and one row per lead with status before and after, remark, follow-up date, tries and corrected details; everything is ticked except leads you changed meanwhile (flagged) and leads no longer in your data; **Add to my data** adds only the ticked rows. A later report from the same intern is not flagged as a conflict if you added the first one. Intern work is cumulative, so sending again is safe. New businesses an intern adds are reviewed and added the same way. Values in a report are cleaned before they are added. The intern's browser keeps its list under a separate key (`intern` in IndexedDB); a browser that already holds lead data refuses an assignment file. Logic in `src/intern.js` (tested), screens `AssignDialog`, `SendDialog`, `NewLeadDialog`, `InternBar`, `ReportsView`. Also: after CSV, Excel or JSON export there is a **Share this file** button when the browser has a share sheet (`src/share.js`). Checked in Chrome end to end (assign, intern works and sends, admin reviews and adds). Not tested on a physical phone, and the share sheet needs a real phone.
- Owner asked for better loading and refreshing. Instant spinner in `index.html` before the app code arrives (follows the saved dark mode); skeleton of the dashboard while leads are read from the browser, with a Reload button if storage fails; a progress bar and label (Reading 3 files, Preparing Excel) during imports and exports; a banner on the live site when a new version is ready (Refresh or Later). Typing in search was blocking the page for 0.3 to 0.5 seconds per letter with 31,000 leads; the search box now keeps its own text and the list follows as a low-priority update (handler about 3 ms, 6 letters in 0.5 s instead of 3.1 s), and the results fade slightly while they catch up. Service worker cache is now `business-leads-v4`. Checked in Chrome with the real 31,000-lead file (import 1.4 s). The new-version banner needs a real deploy to see.
- Owner asked for an install pop-up on the phone. New `src/InstallPrompt.tsx`: phones only (small touch screen), about 4.5 seconds after opening, not when the app is already installed. Android Chrome gets an **Install app** button that opens the browser's own install dialog; iPhone Safari has no such button, so it shows the two steps (Share, Add to Home Screen). Close or Not now hides it for 14 days. Laptops never see it. Checked in Chrome with an emulated Android and iPhone (button, dismiss, repeat visit, laptop). Not tested on a physical phone, and Chrome only offers install on the live https site, not on local http.
- Owner asked for a blue, white and black theme everywhere, logo and loading screen included. Light mode: white surfaces, cool white background, near-black text, black sidebar with a faint blue glow, one electric blue accent (buttons now have a soft blue glow). Dark mode: near-black with a lighter blue. All colours are tokens at the top of `src/index.css`. 3D logo is now a blue sphere with a white pin, a silver ring and a cyan bead; app icons (180, 192, 512) re-rendered on a navy-to-black background (smaller in the frame so the ring is not clipped); opening screen is deep blue with a blue glow and blue loading bar; first-paint spinner, browser bar colour (`theme-color`) and manifest colours changed; service worker cache is now `business-leads-v5`. The ARX Infotech logo on exports is unchanged (company brand). Checked in Chrome: laptop light and dark, phone opening screen, icons.
- Owner asked for a status for businesses that do not need a website. Added **No need for a website** (key `no need`) under Closed out in the pipeline, in the lead status list, bulk change and call mode outcomes. It counts as finished (leaves follow-ups and the call queue), call and WhatsApp stay available, and intern files are not filtered by it. Old backups and files load as before. Checked with type check, tests and build; not clicked through in a browser.
- Owner asked to replace the Status drop-down in the lead panel with a pop-up. New `src/StatusPicker.tsx`: the Status field is a button showing the current status with its icon; tapping it opens a pop-up with every status in the four groups (Calling, Selling, After the sale, Closed out), two columns on a laptop and one on a phone, current one ticked, one tap picks and closes it. Only the lead panel changed; the status drop-downs in the table rows and the bulk bar are unchanged for now. Checked in Chrome at 1400px and 390px (pick a status, pop-up closes, panel stays open).
- Status pop-up now also replaces the drop-downs on every table row and the Set status box in the bulk bar (same `StatusPicker`, three looks: field, table cell, plain button). The pop-up is built only while open, so a page of rows stays light. Checked in Chrome at 1400px and 390px: row change, then two ticked leads set to Interested together.
- Owner asked that the page behind a pop-up does not scroll. One CSS rule in `src/index.css`: while any modal dialog is open (status pop-up, lead panel, filters, call mode, menu, other dialogs) the page is locked, and a scroll that reaches the end of the pop-up stops there. Checked in Chrome with the mouse wheel (page stayed put while open, scrolled again after close). Not tested on a physical iPhone, where Safari can behave differently.
- Owner asked to fix the Other area names. Google addresses end with the locality, then the city, state and pincode, so `src/areas.js` reads the part just before the city and matches it to a list of localities for each district (Bokaro, Dhanbad, Bhiwadi, Alwar, Kanpur, Lucknow; every name that appeared 15 or more times in the saved addresses). It runs only when the older rules found Other, so Sector 4, Chas and the earlier names stay. The dashboard applies it to saved data when it draws (no re-import needed) and in exports, and the scraper applies it to new leads. Ranchi, Prayagraj, Vadodara and Surat have no list yet: build one from their addresses after those scrapes finish. With the real file, Other fell from 16,642 to 5,898 leads (Kanpur 4,620 to 933, Dhanbad 4,200 to 1,512, Alwar 3,378 to 1,281). 4 new tests (47 pass). `data/leads.json` itself is not rewritten, because the scraper is running and writes that file. Checked in Chrome with the real file.
- Owner asked for the rest of the next-steps list. Done: (1) **Category WhatsApp texts** (`src/messages.js`): each of the 16 categories has its own text, used until the owner types a text in the lead panel (then that text is used for every lead; "Back to category texts" undoes it). (2) **Today's target** on the Today screen: leads moved on from New today against a goal (default 30, saved in the browser). (3) **Duplicates** screen under Data (`src/duplicates.js`, `DuplicatesView.tsx`): matched by phone number; Likely duplicates (same name, number and area), Shared numbers (different names), Chains (same name in other areas or districts, not duplicates); delete one or keep the first and delete the rest (deleted leads stay deleted). Real file: 110 likely duplicate groups, 732 shared numbers, 22 chains. (4) **Backup reminder** (`BackupReminder.tsx`): banner after 30 changes to statuses and notes since the last backup, or any changes a week after it; Back up now or Remind me tomorrow; not shown to interns. (5) **Faster scraping**: listings found outside the district are remembered in `data/outside.json` and not opened again by later searches (before, each later search re-opened them); pace and one-browser rule unchanged. The fast categories first order is already in use. (6) `docs/phone-test.md`: a checklist for testing on a real phone. 8 new tests (52 pass). Checked in Chrome: texts differ by category, target counts, duplicates screen, backup banner appears and clears.
- Owner added the plan PDFs (`packages/` folder, a copy of the freelancer repo's `public/pdf/packages/`) and asked for a logo, a watermark and a way to share them. The PDFs are made by `scripts/make-package-pdfs.*` in the freelancer repo, so the change was made there (commits `6432277` and later): ARX Infotech logo and website in a header bar, a faint tilted logo watermark on every page, a QR code that opens the live demo, a 'Quoted <date>. Valid for 30 days.' line, 'Prepared by ARX Infotech for Aman Raj' in the footer (Aman Raj's name and number stay in the footer and contact box), the wording bugs fixed ('4 days for Starter, 6 for Basic...' and 'support: 2 months, and 6 months on Premium'), and the near-empty pages removed (13 to 12 pages). All 24 PDFs regenerated and live at https://aman-0402.github.io/freelancer/pdf/packages/<name>-website-plans.pdf (public, with CORS, so this dashboard can fetch them). In this dashboard: `src/plans.js` (24 plans, picks one from the lead's Google business type, then its name, then its category; shops, home supplies, professionals and industry have no fallback and are chosen by hand; 5 tests) and `src/PlanPdf.tsx` in the lead panel: a plan drop-down with the suggested one, **Send file** (phone share sheet with the PDF attached), **Send link on WhatsApp** (short text with the PDF and live demo links), **Download** and **Open**. Checked in Chrome with a mocked share sheet (file shared, 600 KB), the WhatsApp link text and a download. The old files in `packages/` have no logo; they are not committed and can be deleted. Not tested on a real phone.
- Owner asked for dashboard categories that follow the demo sites, ideas for more demos, and one default PDF to send anyone. (1) New **Demo site** filter (next to Type): the 24 demo sites with how many leads each fits in the chosen place and category, plus **No demo yet** (6,966 of 37,115 leads, mostly hardware, electronics, lawyers, accountants, manufacturers). It is worked out from `planFor` when the table is built (`demo` on each row, never saved). The 16 scraper categories are unchanged. (2) General PDF `general-website-plans.pdf` (freelancer repo, commit `8681979`): why a website, the four plans compared, add-ons, what to give, costs, FAQ, a list of all 24 sample sites with links, logo, watermark, QR to the sample list, quoted date. Live at https://aman-0402.github.io/freelancer/pdf/packages/general-website-plans.pdf. In the lead panel it is the **General (any business)** plan, picked when no demo fits. (3) WhatsApp texts are now formatted for copy and send: *bold*, _italic_, bullet lines, emoji, price line and signature. The 16 category texts were rewritten and the plan message (PDF link, live sample link, price, negotiable) has the same look. New **Copy message** button in the lead panel (filled with name and district) and in the plan section, which also has a **See the message** preview. 58 tests pass. Checked in Chrome: filter options and counts, copied text for both buttons. Ideas for new demos, by leads and share without a website: hardware, paint, tiles and building materials (2,166, 80%); electronics, mobile and computer shops (1,269, 77%); lawyers, CAs and tax consultants (1,033, 77%); manufacturers and wholesalers (2,167, 64%); furniture and mattress (760, 74%); security services (211, 60%). Pharmacy (1,137, 93% no site) only has the optician demo.
- Owner asked to save the demo ideas in save.md. Added it: ranked list of five demos to build next (hardware and building material, electronics and mobile, lawyer and CA, medical store, furniture), lower-priority ones, and how to build one. Nothing built.
- Owner asked for all the WhatsApp texts in one PDF. docs/whatsapp-messages.pdf (7 pages): the order to use them, the 16 category pitches plus the general one, the plans message (with a sample site and for the general plan), and the follow-up for when they want to go ahead. Made by 
ode scripts/make-messages-pdf.mjs from src/messages.js and src/plans.js, so run it again after changing a text. The follow-up text lives only in that script and is not a dashboard button yet. No lead data in the file.
- Owner asked for short plan PDFs and Hindi plus English messages. (1) Freelancer repo (commit  a803e4): four one-page sheets, starter-plan.pdf, asic-plan.pdf, usiness-plan.pdf, premium-plan.pdf at https://aman-0402.github.io/freelancer/pdf/packages/<name>-plan.pdf. Each has a catchy headline, a big price tag, pages, days, changes and support, every feature in English with Hindi under it, how it helps, about ARX Infotech, contact, a QR to the sample sites, payment terms (50% to start, 50% on delivery) and the quote date. Hindi written by me: ask a Hindi speaker to read it once. (2) Dashboard: the plan section now picks one of the four sheets to send (Send file, link, Download, Open) and a separate sample site for the business type. The old long PDFs stay online but are no longer sent. The plans message is Hindi first, English below, with all four prices, payment, a why-a-website line and a reply 1, 2, 3 or 4 shortcut. All 16 category pitches are Hindi then English. New Copy follow-up button (also Hindi and English). (3) docs/whatsapp-messages.pdf rebuilt (16 pages). 59 tests pass. Not browser-tested after the change. UP pharmacy rule: reports say UP FSDA ordered retail pharmacies to run a website from 1 November 2026 (licence number, pharmacist details, address, weekly stock, QR at the counter). Only commercial and sponsored pages say this, the order itself was not found, so nothing about it is in any message or PDF yet.
- Owner found the filters hard (no way to pick jewellery shops) and asked to give an intern several areas. (1) New **Find a business kind** box at the top of the filters: type a word (jewellery, hardware, dentist) and pick from the list, which holds the 24 demo groups (for example Jewellery, 804 leads in Bokaro) and every Google business type with its count, whatever category it is filed under. Picking one sets the Demo site or Type filter and clears the category. (2) Choosing a category now shows a note under the filters of what it includes (its 8 biggest types with counts). (3) **Area** is now a tick list (Select all, Clear), so several areas can be kept at once, in the filters, the Where to visit bars (tap to add or remove), the chips, export file names and Assign to intern. The area filter is stored as names joined with a bar. 59 tests pass. Checked in Chrome with the Bokaro file: jewellery search, category note, two areas ticked.
- Owner asked to connect both repos, a clearer WhatsApp message (English first, Hindi below) and images. (1) Both repos now document each other: a Connected repo section in this file and in the freelancer repo's AGENTS.md (commit 6e09071). (2) All texts are English first, then Hindi (plans message, 16 category pitches, follow-up). The plans message also has a Hindi why-a-website line. (3) Six share images in English and Hindi, made in the freelancer repo (public/img/share/, 1080 x 1350): a card per plan with a big price (each in its own colour), all plans at a glance, and how it works in four steps. The plan section has **Image to send** with **Send image** (share sheet) and **Open image**. Checked in Chrome with a mocked share sheet: the image (416 KB PNG) and the plan PDF both shared. 59 tests pass. Not tested on a real phone.
- Owner asked for medical demos that follow Uttar Pradesh rules, and said both repos serve the same business. Freelancer repo: new demo **Arogya Medico** (repo `ArogyaMedico`, https://aman-0402.github.io/ArogyaMedico/), a chemist in four looks, one per plan (Starter, Basic, Business with a working admin, Premium with three branches and a price table), plus the plan PDF `medical-store-website-plans.pdf`. Here: new plan `medical-store` in `src/plans.js` (demo `ArogyaMedico`, words pharmac, chemist, medical store, medico and similar), placed before `clinic` so a chemist no longer gets the clinic or optician sample; `BY_CATEGORY.pharmacy` now falls back to it instead of `opticians`; the general message says 25 kinds of business; the PDF copy is in `packages/` (that folder is not committed, as before); `docs/whatsapp-messages.pdf` made again; plans test covers the new plan (26 plans), 59 tests pass, tsc and build clean. The category text for pharmacy still says medical stores and opticals. The UP rule behind the demo (FSDA order on pharmacy websites) comes from news reports only, so the owner should read the real order before selling it as compliance.
- Owner's intern finished the first list and needed more leads, and asked the browser to remember who got what. (1) **Assign to intern** now offers the names used before (type or pick). For a name used before it says how many leads that intern already has, and leaves out leads already given to them (and, separately ticked, to other interns), so the new file holds only new leads. (2) When the intern opens the second file on their phone, it is added to their list: their earlier leads, status and notes stay, new ones are added, and reports keep working as one list (same list id). A file with a different intern name still replaces the list, after the usual warning. (3) New **Interns and tasks** screen under Data in the menu: per intern, leads given, how many are worked on and interested or further (from reports you added), and every file with its date, filter (area, category) and size. **Give more leads** takes you to the leads, **Forget** removes an intern from the list. The memory (src/assigned.js, lead ids and file titles only, no lead data) lives in this browser's localStorage and is not part of Backup. 62 tests pass. Checked in Chrome: first file, intern works, second file for the same name (8 new, none repeated, 22 kept), Interns screen.
- Owner found the long drop-down lists hard to pick from (areas especially) and asked for a pop-up like the status one, everywhere. New src/ChoicePicker.tsx: a field is a button that opens a pop-up with a search box (when there are more than 8 choices), one big tap target per choice, and for Area a tick list with Select all (of the ones shown), Clear and Done, so several areas can be kept. It replaces every drop-down in the filters (state, district, area, category, type, demo site, website, phone, rating, status, sort by), the business-kind finder (now a search pop-up, not a type-ahead), the Today screen pickers and the three pickers in the lead panel plan section (plan sheet, sample website, image). Long lists show the first 200 and ask to type to narrow. Works inside the phone filter sheet and the lead panel. Left as plain drop-downs: category in Add business. Checked in Chrome at 1400px and 390px: kind search, state, district, areas with search and Select all, plan sheet and sample pickers, Today pickers. 62 tests pass.
- Owner asked for the summary on a page of its own, and for nicer pop-ups. (1) New **Dashboard** screen (first item in the menu, not shown to interns): the cards, website split, top areas and gap by category now live there, with State, District and Category pickers at the top and a line saying what is shown. Tapping a card or bar opens those leads. The leads page is now only presets, filters, the table and the bulk bar (no summary above it, no Summary button on phones). (2) Pick-from-a-list pop-ups (dialog.picker, .option in src/index.css) are bigger and clearer: every choice is a box of its own with room around it, the count is a small badge on the right, ticked choices have a blue box and a tick box, and the pop-up grows with the screen: 1 column on phones, 2 from 640px, 3 from 1024px, 4 from 1536px and 5 from 1920px, up to 88rem wide, so a wide monitor shows many areas without scrolling. Same look for the status pop-up. Checked in Chrome at 390px, 1400px and 2200px. 62 tests pass.
- Interns could not find how to load a new list (it was a tiny link). The intern screen now has a box of its own under their list, **Need more leads?**, with three steps (press Send to admin, ask the admin for a new file, tap the button and pick it) and a big button **Click here to get a new assignment**. When every lead is updated the box turns blue and says You finished your list. The menu also has **Get a new assignment** under More leads. The new file is added to their list and their work stays. Checked in Chrome on an emulated iPhone. The finished-list look was not checked by eye.
- Owner changed what the plans sell and asked that this dashboard's messages follow every upgrade. Plans are now Starter 5 pages (about 4 days), Basic 10 to 12 pages (about 8 days), Business 15 or more pages with a working dashboard of charts and a phone view (about 16 days), Premium as many pages as needed with custom features and 3D (about 30 days). Prices are unchanged (₹5,000, ₹12,000, ₹22,000, ₹35,000+). Freelancer repo commit 4240206 remade the 30 PDFs (the four one-page sheets, the general PDF and the per-business PDFs), the six share images and the Arogya Medico start page; Arogya Medico itself was rebuilt as 5, 12, 19 and 23 pages with a dashboard on Business and a group dashboard on Premium. Here: `planMessage` in `src/plans.js` now says these counts and days in English and Hindi (the old "Up to 3, 6, 10 pages" and "25 days" are gone), a test checks both languages (63 tests pass), `docs/whatsapp-messages.pdf` was made again, and the local `packages/` copy was refreshed from the freelancer repo (not committed). The Hindi lines were written by me: ask a Hindi speaker to read them once. Open: Arogya Medico may move to one repo per plan (names waiting for the owner); until then the Medical store sample link stays https://aman-0402.github.io/ArogyaMedico/ (the plan chooser, with the four looks one tap away).
- Owner asked that **Send to admin** goes straight to their WhatsApp, 9852104967, with the report file and a short paragraph. The intern's Send dialog now says Send to admin on WhatsApp, shows the paragraph (who, list, leads updated, calls not picked up, remarks, new businesses, file name) and the admin number, and has one main button. On a phone it opens the phone's share list with the report file and the paragraph (the intern picks WhatsApp, then the admin's chat). On a laptop it saves the file and opens https://wa.me/919852104967 with the paragraph filled in, and the intern attaches the saved file. Limit: a WhatsApp link cannot attach a file or pick the chat by itself, and a web page cannot choose a contact in the share list, so one extra tap is needed on a phone. Also **Open admin chat only** and **Download file** remain. The number is ADMIN_WHATSAPP in src/SendDialog.tsx. Checked in Chrome: the laptop path opened the right wa.me address with the text, and the phone path (mocked share list) received the file and the paragraph. Not tested on a real phone.
- Owner asked for each Arogya Medico plan in its own repository. Freelancer repo and the plan repos: `ArogyaMedico-Starter`, `ArogyaMedico-Basic`, `ArogyaMedico-Business` and `ArogyaMedico-Premium`, each hosted at `https://aman-0402.github.io/<Repo>/`. The old `ArogyaMedico` repo is now only the plan chooser and forwards its old `/starter/`, `/basic/`, `/business/` and `/premium/` addresses, so nothing here needed to change: the Medical store plan in `src/plans.js` still has `demo: "ArogyaMedico"`, which links the chooser (all four looks one tap away) and suits a pitch. If a message should show one plan only, link `https://aman-0402.github.io/ArogyaMedico-<Plan>/` instead. No text changes, no tests changed (63 pass).

- Owner asked for Gati, the physiotherapy demo, to be connected. New plan `physiotherapy-clinic` (demo Gati, https://aman-0402.github.io/Gati/) in `src/plans.js`, placed before Bone and joint clinic so "physio" and "rehab" now pick Gati and Rahat keeps ortho, bone, joint and spine; the plan PDF is `physiotherapy-clinic-website-plans.pdf` (copied to `packages/`, hosted by the freelancer repo). 27 plans now; test and docs/whatsapp-messages.pdf updated. No new WhatsApp category text: physiotherapists sit in the clinics category.

- Owner asked for Jeevan Jyoti, the hospital demo, to be connected. New plan `hospital` (demo JeevanJyoti, https://aman-0402.github.io/JeevanJyoti/) in `src/plans.js`, placed before the general Clinic plan so "hospital", "nursing home", "multispeciality", "critical care" and "trauma" now pick it, while dental, physio, ortho and eye leads still go to their own plans first ("Dental hospital" stays on Muskaan). The plan PDF is `hospital-website-plans.pdf` (copied to `packages/`, hosted by the freelancer repo, freelancer commit 6f11099). 28 plans now; test and docs/whatsapp-messages.pdf updated. No new WhatsApp category text: hospitals sit in the clinics category.
- Owner gives interns a chosen set of areas and wanted to send them the full area list first, on WhatsApp. The Area pop-up (filters) now has a **Copy all N to send** button. It copies every area of the chosen district as a numbered list with lead counts, headed by *Areas in <district>* and ending with a line asking the intern to reply with the numbers or names they can cover. The intern answers, then the owner ticks those areas and presses Assign to intern. Works on laptop and phone, uses the same copy helper as the message buttons. Checked in Chrome with the Kanpur file: 63 areas copied, pasted text read back.

- Owner asked for Buniyaad, the hardware and building material shop demo, to be connected. New plan `hardware-store` (demo Buniyaad, https://aman-0402.github.io/Buniyaad/) in `src/plans.js`, placed before Taxi and Car and bike service so "cement dealer" does not fall to the car plan on the word "dealer", and before Real estate so "building material" and "construction material" pick it while "builder", "construction company" and "developer" still go to Aashiyana. Words are specific on purpose ("hardware" is ruled out with "computer", "laptop" and "mobile"; "tile", "tiles", "paint" and "paints" match whole words so "textile" and "painter" do not). The Home supplies category (`homesupply`) now falls back to this plan. The plan PDF is `hardware-store-website-plans.pdf` (copied to `packages/`, hosted by the freelancer repo, freelancer commit 716a57b). 29 plans now; test updated, and docs/whatsapp-messages.pdf is unchanged because no message text changed. No new WhatsApp category text: the Home supplies text already covers hardware shops. The planMessage still says "25 kinds of business" for the general plan; it is a count of kinds, not of sites, and was left as it was.
- Owner built more health demos in the freelancer repo (Jeevan Jyoti hospital, Gati physiotherapy, Rahat bone and joint, Muskaan dental, CareUHere clinic) and asked that a clinic or hospital gets all the samples in one message. planMessage in src/plans.js now sends, for any clinic, hospital, dental, physiotherapy or bone and joint lead, five numbered samples (*Sample 1* to *Sample 5*, the lead's own kind first, each with its live link) in English and Hindi, and ends with: message me which sample and which plan you like, for example Sample 2, Plan 3. Other kinds of business still get one sample. The group is SAMPLE_GROUPS in src/plans.js, so add a plan key there to give another kind the same treatment. Opticians and chemists are not in the group. The messages PDF has a new clinics and hospitals example and was made again. 65 tests pass. All five sample sites answer 200.

- 2026-12-31: owner asked for the medical and pharmacy demos to stop looking AI made, each with its own multi-colour theme, a loading logo, content at most 1450px with full-width dashboards, a laptop-fit home screen (1536 x 685 at 1.25 scale) and, later the same day, real stock photos. The ten sites were restyled and given Pexels photos credited in each repo's `PHOTOS.md`. The brief, the list of looks to avoid, the photo rules and the finish checklist are in `medical-redesign/README.md`. Nothing in the dashboard changed: no plan, price or page count moved, so the PDFs, share images and WhatsApp texts stay as they are.
- Owner asked to recheck all sample links and messages. Checked: all 28 sample sites, the 4 plan sheets and the 6 share images answer 200; prices, days, pages, hosting and support in the messages match the freelancer repo's packages.ts. One fix: the first message to clinics and hospitals said it had a ready sample, but they now get five, so it now says it has 5 ready sample websites and asks May I send them to you (Hindi too). pitch in src/messages.js takes an optional sample line for other kinds that get several samples later. Messages PDF made again. Nothing about the UP chemist rule was added (order still not seen).
- Owner asked to send English and Hindi separately, not mixed. New language choice, **Send in: English, Hindi, Both**, in the lead panel (above the WhatsApp message and in the plans section) and in call mode, remembered in the browser (`src/language.ts`, `LanguagePicker.tsx`). English is the default, so the owner sends English first and then Hindi as a second message. It applies to the WhatsApp message (Open in WhatsApp, Copy message), the plans message, the follow-up, the plan sheet PDF and the image: `inLanguage` in `src/messages.js` cuts a text at the divider (English gets the English signature, Hindi the Hindi one; a text the owner typed is left alone). In the plans message the English text links the English sheet and the Hindi text the Hindi sheet. Freelancer repo (commit 61e5968): each plan sheet is now made per language, `<tier>-plan.pdf` has an English page then a Hindi page, `-plan-en.pdf` and `-plan-hi.pdf` are single language, and the six share images exist once in English and once in Hindi (`-en.png`, `-hi.png`; the old mixed ones are gone). The long per-business PDFs and the general PDF are English only and are not sent. 66 tests pass. Checked in Chrome: English copy has no Hindi, Hindi copy has no English, Both has both, the WhatsApp link follows the choice, the image list follows it. Not tested on a real phone.

- 2026-12-31: owner asked that every plan text and sheet say the client buys their own domain, in their own name and with their own ID, picks how many years, and that the domain, its renewals and any legal matter about it are the client's, not ours. The welcome message (`src/messages.js`, step 4) and the plan message (`src/plans.js`, the bullet list) now say so in English and Hindi, replacing "Domain name cost is extra". `docs/whatsapp-messages.pdf` was made again. The same wording (`DOMAIN_NOTE` in the freelancer repo `src/content/packages.ts`) is on the Services page, the start page, every plan PDF and the four plan sheets, which the dashboard fetches from there. The Hindi was written by the assistant and needs a Hindi speaker's read, and the owner should have the legal wording checked.
- Owner asked that the opening paragraph says we build websites in the lead's area, and all over India, with many samples and happy customers. The first message now reads: We build websites for <kind> in {district}, {state}, and for businesses all over India. We have many ready samples and many happy customers (Hindi the same). The plans message opening says the same with the district and state. `{state}` is a new fill-in next to `{name}` and `{district}`; a lead with no state just shows the district. Messages PDF made again. 67 tests pass. The happy customers line is the owner's claim, so keep it true.
- Owner asked to choose which samples to send, all in one paragraph. The plans section of the lead panel has a new **Samples to send in the message** pop-up (tick one or many, with Select all and search). For a clinic, hospital, dental, physio or bone and joint lead all five health samples are ticked at first; for other kinds only their own sample is ticked, and any other can be ticked. Changing the sample website resets the ticks. **Copy message**, **Send link on WhatsApp**, **Send file**, **Send image** and **See the message** use the ticked samples (numbered, one paragraph, in the chosen language; one ticked sample reads as a single link). New **Copy N sample links only** button: a short message with just the chosen links and no prices, to send first and ask which one they like (`samplesMessage` in `src/plans.js`). 68 tests pass. Checked in Chrome: five ticked, two unticked, the copied text lists three.
- Owner asked for an update option, because browsers keep an old copy of the app and a hard refresh is needed. New **App** group at the bottom of the menu (`src/UpdateControls.tsx`, `src/update.ts`): **Update app now** removes the saved copy of the app (service worker, caches, the browser's copy of the page) and loads it fresh, keeping every lead, note and setting (they live in IndexedDB and localStorage, which it never touches); it checks the internet first, so offline it changes nothing. **Newest version on every open** (on by default, remembered in the browser): each time the live site opens it compares its script file with the server's, and if a newer build exists it loads it at once (off: the existing Refresh banner is shown instead). It runs once per visit so it cannot loop. The menu shows the build time as the version. Checked in Chrome on a production build (menu items, update button reloads and the address is clean again). The automatic check on open needs a real new deploy to see.