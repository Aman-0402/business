// Writes docs/whatsapp-messages.pdf: every WhatsApp text in one file, to read or copy from.
// Reads the texts from src/messages.js and src/plans.js, so the file never drifts from the dashboard.
// Run: node scripts/make-messages-pdf.mjs
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { CATEGORY_MESSAGES, DEFAULT_MESSAGE, FOLLOW_UP, UP_RULE } from "../src/messages.js";
import { PLANS, planMessage, tierByKey, upPharmacyPitch, upRulesList } from "../src/plans.js";

const LABELS = {
  coaching: "Coaching and schools", clinics: "Clinics and hospitals", hotels: "Hotels and events", shops: "Shops and showrooms",
  printing: "Printing and signage", events: "Event services", photo: "Photo and video", travel: "Travel and transport",
  salon: "Salon and spa", fitness: "Gym and fitness", vehicles: "Vehicles", pharmacy: "Pharmacy, optical and pets",
  property: "Property and interiors", homesupply: "Home supplies", professionals: "Professional services", industry: "Industry and suppliers",
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const box = (title, text, note = "") =>
  `<section class="msg"><h3>${esc(title)}</h3>${note ? `<p class="note">${esc(note)}</p>` : ""}<pre>${esc(text)}</pre></section>`;

const sample = { name: "{name}", district: "{district}", state: "{state}" };
const planText = planMessage(sample, PLANS.find((p) => p.key === "coaching"), tierByKey("basic")).replaceAll("basic-plan-en.pdf", "<plan>-plan-en.pdf").replaceAll("basic-plan-hi.pdf", "<plan>-plan-hi.pdf");
const clinicText = planMessage(sample, PLANS.find((p) => p.key === "clinic"), tierByKey("basic")).replaceAll("basic-plan-en.pdf", "<plan>-plan-en.pdf").replaceAll("basic-plan-hi.pdf", "<plan>-plan-hi.pdf");
const generalText = planMessage(sample, PLANS.find((p) => p.key === "general"), tierByKey("basic")).replaceAll("basic-plan-en.pdf", "<plan>-plan-en.pdf").replaceAll("basic-plan-hi.pdf", "<plan>-plan-hi.pdf");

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
<li><b>They reply or show interest:</b> send the plans message with the plan sheet and live sample (section 2).</li>
<li><b>They want to go ahead:</b> send the follow-up with plans, what you need and what they get (section 3).</li>
</ol>
<div class="key"><b>Fill in before sending:</b> {name} is the business name, {district} its district and {state} its state. The dashboard's <b>Copy message</b> button does this for you and adds the real links. Never send in bulk, send each one by hand. Never message a lead marked do not contact.</div>

<h2>1. First message (cold pitch)</h2>
<p class="sub">One text for each of the 16 categories, English first and Hindi below. Only the first line (who) and two bullets change.</p>
<div class="cols">${Object.keys(LABELS).map((k) => box(LABELS[k], CATEGORY_MESSAGES[k].replace("{up_en}", UP_RULE.en).replace("{up_hi}", UP_RULE.hi), k === "pharmacy" ? "The UP rule line shows only for leads in Uttar Pradesh. It comes from news reports of the FSDA order, so read the order before relying on it." : "")).join("")}
${box("Any other business", DEFAULT_MESSAGE, "Used when a category has no text of its own.")}</div>

<h2 class="pb">2. Plans message (after they show interest)</h2>
${box("With a matching sample site", planText, "The PDF link is the one-page sheet of the plan you pick (starter, basic, business or premium). The sample link is the demo site for the business type.")}
${box("Clinics and hospitals (all health samples together)", clinicText, "Sent to any clinic, hospital, dental, physio or bone and joint lead: every health sample in one message, their own kind first. They reply with the sample and plan they like.")}
${box("No matching sample (general plans)", generalText, "The sample link opens the list of all sample sites.")}

<h2>3. Follow-up (they want to go ahead)</h2>
${box("Plans, needs and what they get", FOLLOW_UP, "In the dashboard: Copy follow-up, in the plan section of a lead.")}
<h2 class="pb">4. Uttar Pradesh chemists (pharmacy rule)</h2>
${box("UP pharmacy pitch (recommends Business, Basic as budget)", upPharmacyPitch({ name: "{name}", district: "Unnao", state: "Uttar Pradesh" }), "In the dashboard: Copy UP pharmacy pitch, in the plan section of a UP lead with the Medical store plan.")}
${box("UP rules list (what the site covers)", upRulesList({ name: "{name}" }), "Send after they reply. The rules come from news reports of the FSDA order. Read the order or ask the district drug inspector before relying on it. Never say approved or certified.")}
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
