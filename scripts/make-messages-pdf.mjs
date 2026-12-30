// Writes docs/whatsapp-messages.pdf: every WhatsApp text in one file, to read or copy from.
// Reads the texts from src/messages.js and src/plans.js, so the file never drifts from the dashboard.
// Run: node scripts/make-messages-pdf.mjs
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { CATEGORY_MESSAGES, DEFAULT_MESSAGE } from "../src/messages.js";
import { PLANS, planMessage } from "../src/plans.js";

const LABELS = {
  coaching: "Coaching and schools", clinics: "Clinics and hospitals", hotels: "Hotels and events", shops: "Shops and showrooms",
  printing: "Printing and signage", events: "Event services", photo: "Photo and video", travel: "Travel and transport",
  salon: "Salon and spa", fitness: "Gym and fitness", vehicles: "Vehicles", pharmacy: "Pharmacy, optical and pets",
  property: "Property and interiors", homesupply: "Home supplies", professionals: "Professional services", industry: "Industry and suppliers",
};

const FOLLOW_UP = `Thank you for replying \u{1F64F}

Here is how it works, *{name}*:

*1. Choose a plan*
\u2022 *Starter* \u20B95,000: up to 3 pages, ready in about 4 days
\u2022 *Basic* \u20B912,000: up to 6 pages, about 6 days
\u2022 *Business* \u20B922,000: up to 10 pages, about 14 days
\u2022 *Premium* \u20B935,000+: full system with bookings and admin, about 25 days

_Price is negotiable. Tell me your budget._

*2. What I need from you*
\u2022 Your logo (if you have one)
\u2022 5 to 10 photos of your work or shop
\u2022 Your services or products, with prices
\u2022 Address, timings and WhatsApp number

*3. What you get*
\u2022 Works on phone, tablet and computer
\u2022 Buttons for call, WhatsApp and Google Map
\u2022 Hosting included (free on Starter, first year on the other plans)
\u2022 Free support after delivery (2 months, 6 on Premium)

\u{1F4C4} Full plans and prices (PDF):
{PDF link}

\u{1F310} Live sample website:
{demo link}

_When would be a good time for a quick call?_

- *Aman Raj*, ARX Infotech
arxinfotech.in`;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const box = (title, text, note = "") =>
  `<section class="msg"><h3>${esc(title)}</h3>${note ? `<p class="note">${esc(note)}</p>` : ""}<pre>${esc(text)}</pre></section>`;

const sample = { name: "{name}" };
const planText = planMessage(sample, PLANS.find((p) => p.key === "coaching")).replace("coaching-website-plans.pdf", "<plan>-website-plans.pdf");
const generalText = planMessage(sample, PLANS.find((p) => p.key === "general"));

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>WhatsApp messages</title><style>
@page { size: A4; margin: 14mm 14mm 16mm }
* { box-sizing: border-box }
body { font: 10.5pt/1.5 "Segoe UI", system-ui, sans-serif; color: #111827; margin: 0 }
h1 { font-size: 22pt; margin: 0 0 2mm } h2 { font-size: 14pt; margin: 8mm 0 2mm; color: #1d4ed8; break-after: avoid }
h3 { font-size: 11pt; margin: 0 0 1.5mm } .sub { color: #4b5563; margin: 0 0 4mm }
.note { color: #4b5563; font-size: 9.5pt; margin: 0 0 1.5mm }
.msg { border: 1px solid #d6dcec; border-radius: 6px; padding: 3.5mm 4mm; margin: 0 0 4mm; break-inside: avoid }
pre { font: 10pt/1.45 "Segoe UI", system-ui, sans-serif; white-space: pre-wrap; margin: 0; background: #f4f7ff; border-radius: 4px; padding: 3mm }
.steps { margin: 0; padding-left: 5mm } .steps li { margin: 0 0 1.5mm }
.key { background: #eef3ff; border-radius: 6px; padding: 3mm 4mm; margin: 3mm 0 0; font-size: 10pt }
.pb { break-before: page }
.cols { columns: 2; column-gap: 4mm } .cols pre { font-size: 8.8pt; padding: 2.5mm } .cols .msg { padding: 3mm }
</style></head><body>
<h1>WhatsApp messages</h1>
<p class="sub">Every text used to sell a website, in the order you send them. Copy a text as it is: WhatsApp turns *bold* and _italic_ by itself.</p>
<ol class="steps">
<li><b>First message:</b> the cold pitch for the business's category (section 1).</li>
<li><b>They reply or show interest:</b> send the plans message with the PDF and live sample (section 2).</li>
<li><b>They want to go ahead:</b> send the follow-up with plans, what you need and what they get (section 3).</li>
</ol>
<div class="key"><b>Fill in before sending:</b> {name} is the business name and {district} is its district. The dashboard's <b>Copy message</b> button does this for you and adds the real links. Never send in bulk, send each one by hand. Never message a lead marked do not contact.</div>

<h2>1. First message (cold pitch)</h2>
<p class="sub">One text for each of the 16 categories. Only the first line (who) and two bullets change.</p>
<div class="cols">${Object.keys(LABELS).map((k) => box(LABELS[k], CATEGORY_MESSAGES[k])).join("")}
${box("Any other business", DEFAULT_MESSAGE, "Used when a category has no text of its own.")}</div>

<h2 class="pb">2. Plans message (after they show interest)</h2>
${box("With a matching sample site", planText, "<plan> is the file for the business type, for example coaching. The live sample link is that type's demo site.")}
${box("No matching sample (general plans)", generalText, "Links the general PDF and the list of all sample sites.")}

<h2>3. Follow-up (they want to go ahead)</h2>
${box("Plans, needs and what they get", FOLLOW_UP, "Not yet a button in the dashboard. Copy from here and paste in the PDF and sample links.")}
<div class="key"><b>Not in any message:</b> payment terms (say them on the call) and the cost of a domain name, which the client pays.</div>
</body></html>`;

mkdirSync("docs", { recursive: true });
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage();
await p.setContent(html);
await p.pdf({ path: "docs/whatsapp-messages.pdf", format: "A4", printBackground: true, displayHeaderFooter: true,
  headerTemplate: "<span></span>",
  footerTemplate: '<div style="font:8px sans-serif;color:#6b7280;width:100%;text-align:center">WhatsApp messages, page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',
  margin: { top: "14mm", bottom: "16mm", left: "14mm", right: "14mm" } });
await b.close();
console.log("written docs/whatsapp-messages.pdf");
