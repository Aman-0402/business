# Saved ideas

## Demo sites to build next (2026-12-30)

Medical store is built (Arogya Medico, 2026-12-30), so it is struck out below. The others are not built yet. Wait for the owner to pick one.

Counts come from the saved leads (37,115 in total, 6,966 with no matching demo). "No site" is the share with no website of their own.

| # | Demo | Leads | No site | What the site shows |
|---|---|---|---|---|
| 1 | Hardware and building material (also paint, tile, plywood, marble, cement, bathroom) | 2,166 | 80% | Product categories and brands, "send your list on WhatsApp", delivery area |
| 2 | Electronics and mobile shop | 1,269 | 77% | Brands, offers, repair services, EMI |
| 3 | Lawyer and CA or tax consultant | 1,033 | 77% | Practice areas, trust section, book a consultation (a different tone from the shop demos) |
| 4 | ~~Medical store~~ built: Arogya Medico | 1,137 | 93% | Range and brands, send an order or prescription, with the UP pharmacy website rule |
| 5 | Furniture and mattress | 760 | 74% | Range, photos, offers |
| 6 | Hospital (bigger than a clinic) | 890 | 73% | Departments, doctors, facilities, emergency number, appointment |
| 7 | Driving school, dance, sports and music classes | 793 | 70% | Courses, fees, timings, trial class |
| 8 | Travel agency and tours | 591 | 66% | Tour packages, enquiry form (the taxi demo covers cabs only) |

Medical store for Uttar Pradesh is built as Arogya Medico with the UP FSDA website rule (licence number, pharmacist details, address, weekly stock, QR for the counter). The rule was read from news reports, not the order itself: check the real order before a client relies on it. Next in the owner's order: Gati (physiotherapy), Jeevan Jyoti (hospital), then hardware.

Lower priority:

- Manufacturer or wholesaler catalogue: 2,167 leads, 64% no site, slow to sell.
- Security services: 211 leads, 60% no site.
- Insurance agents: skip, most already have a website.

Best for the pitch: hardware, electronics and lawyer or CA. Shops say yes fast, professionals pay more.

## How to build one

Same as the earlier demos: its own repository and brand name, English, a plan PDF made in the freelancer generator, an entry in `PLANS` in `src/plans.js`, and a log entry in `Agent.md`.

Offered but not done: write the exact sales pitch for each demo.

## Plan sizes (2026-12-30)

Starter 5 pages, Basic 10 to 12, Business 15 or more with a working dashboard, Premium as many as needed with custom features and 3D. The plans message in `src/plans.js` and the PDFs and images in the freelancer repo follow these. If the numbers change again, change `packages.ts` in the freelancer repo first, remake its PDFs and images, then this message.

## UP pharmacy website rule (checked again 2026-12-31)

A Hindi newspaper, Amrit Vichar (Bareilly), reports that the FSDA Commissioner, Dr Roshan Jacob, issued an order on 1 October for all pharmacies in Uttar Pradesh. A public website must show the shop name, licence number, licence holder, premises address, the pharmacist's name, registration number and photo, and stock updated every week. Hospital pharmacies, where patients cannot buy outside, must also show purchase and selling prices. Vendor pages say it applies from 1 November 2026, with a QR code at the counter, 34 hospital stores in Amroha got notices for no QR code and 9 Lucknow hospital pharmacies were suspended. Still not seen: the order itself (number and text), and whether small independent shops are covered. The messages say only what FSDA has asked, never approved or certified. Get the order from the district drug inspector or the FSDA site before relying on it.
