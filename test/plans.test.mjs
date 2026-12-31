import test from "node:test";
import assert from "node:assert/strict";
import { PLANS, TIERS, planFor, planMessage, planWhatsappUrl, tierByKey, tierUrl } from "../src/plans.js";

const lead = (type, category = "clinics", name = "Some Place") => ({ type, category, name, mobile: "98765 43210" });

test("matches the specific plan from Google's business type", () => {
  assert.equal(planFor(lead("Dental clinic")).key, "dental-clinic");
  assert.equal(planFor(lead("Pizza restaurant", "hotels")).key, "pizza-shop");
  assert.equal(planFor(lead("Bakery", "hotels")).key, "bakery");
  assert.equal(planFor(lead("Optician", "pharmacy")).key, "opticians");
  assert.equal(planFor(lead("Medical store", "pharmacy")).key, "medical-store");
  assert.equal(planFor(lead("Pharmacy", "clinics")).key, "medical-store");
  assert.equal(planFor(lead("", "shops", "Shree Medicos")).key, "medical-store");
  assert.equal(planFor(lead("Hospital", "clinics")).key, "hospital", "a hospital is not a chemist");
  assert.equal(planFor(lead("Nursing home", "clinics")).key, "hospital");
  assert.equal(planFor(lead("", "clinics", "City Multispeciality Hospital")).key, "hospital");
  assert.equal(planFor(lead("Dental hospital", "clinics")).key, "dental-clinic", "the specific plan wins");
  assert.equal(planFor(lead("Doctor", "clinics")).key, "clinic");
  assert.equal(planFor(lead("Physiotherapist", "clinics")).key, "physiotherapy-clinic");
  assert.equal(planFor(lead("Orthopedic clinic", "clinics")).key, "bone-and-joint-clinic");
  assert.equal(planFor(lead("", "clinics", "Active Physio and Rehab Centre")).key, "physiotherapy-clinic");
  assert.equal(planFor(lead("Gym", "fitness")).key, "gym");
  assert.equal(planFor(lead("Preschool", "coaching")).key, "preschool");
});

test("a marketplace gets the marketplace plan, a vegetable market does not", () => {
  assert.equal(planFor(lead("Online marketplace", "shops")).key, "online-marketplace");
  assert.equal(planFor(lead("", "shops", "Seller Hub Multi Vendor Marketplace")).key, "online-marketplace");
  assert.notEqual(planFor(lead("Vegetable market", "shops"))?.key, "online-marketplace");
  assert.notEqual(planFor(lead("Supermarket", "shops"))?.key, "online-marketplace");
  const plan = PLANS.find((p) => p.key === "online-marketplace");
  assert.equal(plan.demo, "Marketlane");
});

test("hardware and building material shops get the hardware plan without stealing builders or computer shops", () => {
  assert.equal(planFor(lead("Hardware store", "homesupply")).key, "hardware-store");
  assert.equal(planFor(lead("Building material supplier", "industry")).key, "hardware-store");
  assert.equal(planFor(lead("Cement dealer", "shops")).key, "hardware-store");
  assert.equal(planFor(lead("", "shops", "Shree Sanitary and Tiles")).key, "hardware-store");
  assert.equal(planFor(lead("Something odd", "homesupply")).key, "hardware-store", "the category is the fallback");
  assert.equal(planFor(lead("Real estate agency", "property")).key, "real-estate");
  assert.equal(planFor(lead("Construction company", "property")).key, "real-estate");
  assert.equal(planFor(lead("Builder", "property")).key, "real-estate");
  assert.notEqual(planFor(lead("Computer hardware store", "shops"))?.key, "hardware-store");
  assert.equal(planFor(lead("Textile shop", "shops")).key, "boutique", "textile is not tile");
  assert.equal(planFor(lead("Auto electrical", "vehicles")).key, "car-and-bike-service");
});

test("falls back to the category, and to nothing when it has no plan", () => {
  assert.equal(planFor(lead("", "clinics")).key, "clinic");
  assert.equal(planFor(lead("", "pharmacy")).key, "medical-store");
  assert.equal(planFor(lead("Something odd", "hotels")).key, "restaurant");
  assert.equal(planFor(lead("Something odd", "industry")), undefined);
});

test("the name is used when the type tells nothing", () => {
  assert.equal(planFor(lead("", "shops", "Nagina Jewellers")).key, "jewellery");
});

test("every plan has a unique key", () => {
  assert.equal(new Set(PLANS.map((p) => p.key)).size, PLANS.length);
  assert.equal(PLANS.length, 30);
  assert.equal(planFor(lead("Something odd", "industry")), undefined, "general is never auto-picked");
});

test("the four plan sheets have a live-looking address", () => {
  assert.deepEqual(TIERS.map((t) => t.key), ["starter", "basic", "business", "premium"]);
  assert.match(tierUrl(TIERS[0]), /^https:\/\/aman-0402\.github\.io\/freelancer\/pdf\/packages\/starter-plan\.pdf$/);
  assert.match(tierUrl(TIERS[0], "hi"), /starter-plan-hi\.pdf$/);
  assert.match(tierUrl(TIERS[0], "en"), /starter-plan-en\.pdf$/);
});

test("the message is English then Hindi, names the business and links the sheet and the sample", () => {
  const plan = planFor(lead("Dental clinic"));
  const text = planMessage(lead("Dental clinic", "clinics", "Smile Care"), plan, tierByKey("business"));
  assert.match(text, /नमस्ते \*Smile Care\*/);
  assert.match(text, /Namaste \*Smile Care\*/);
  assert.ok(text.indexOf("Namaste") < text.indexOf("नमस्ते"), "English first, Hindi below");
  assert.ok(text.includes("business-plan-en.pdf") && text.includes("business-plan-hi.pdf"), "each language links its own sheet");
  assert.ok(text.includes("https://aman-0402.github.io/Muskaan/"));
  assert.match(text, /\*Premium: ₹35,000\+\*/);
  assert.match(text, /50% to start, 50% on delivery/);
  assert.match(planWhatsappUrl(lead("Dental clinic"), plan), /^https:\/\/wa\.me\/919876543210\?text=/);
});

test("the general plan links the list of sample sites", () => {
  const text = planMessage(lead("Hardware store", "shops", "Shree Traders"), PLANS.find((p) => p.key === "general"));
  assert.match(text, /\*Shree Traders\*/);
  assert.ok(text.includes("https://aman-0402.github.io/freelancer/work/"));
});

test("the message gives the page counts and days the plans now sell, in both languages", () => {
  const text = planMessage(lead("Medical store", "pharmacy", "Shree Medicos"), planFor(lead("Medical store", "pharmacy")));
  const [en, hi] = text.split("────────");
  assert.match(en, /\*1\. Starter: ₹5,000\*\n5 pages, ready in about 4 days/);
  assert.match(en, /\*2\. Basic: ₹12,000\*\n10 to 12 pages, ready in about 8 days/);
  assert.match(en, /\*3\. Business: ₹22,000\*\n15 or more pages and a working dashboard.*about 16 days/);
  assert.match(en, /\*4\. Premium: ₹35,000\+\*\nAs many pages as you need.*about 30 days/);
  assert.match(hi, /\*Starter: ₹5,000\*\n5 पेज, लगभग 4 दिन/);
  assert.match(hi, /\*Basic: ₹12,000\*\n10 से 12 पेज, लगभग 8 दिन/);
  assert.match(hi, /\*Business: ₹22,000\*\n15 या ज़्यादा पेज और वर्किंग डैशबोर्ड.*लगभग 16 दिन/);
  assert.match(hi, /\*Premium: ₹35,000\+\*\nजितने पेज चाहिए.*लगभग 30 दिन/);
  assert.ok(!/Up to \d+ pages|\d+ पेज तक/.test(text), "the old up-to counts are gone");
  assert.ok(planFor(lead("Medical store", "pharmacy")).demo === "ArogyaMedico");
});

test("a clinic or hospital gets every health sample in one message, its own first, and is asked to pick one", () => {
  const text = planMessage(lead("Dental clinic", "clinics", "Smile Care"), planFor(lead("Dental clinic")));
  const [en, hi] = text.split("────────");
  assert.match(en, /\*Sample 1: Dental clinic\*\nhttps:\/\/aman-0402\.github\.io\/Muskaan\//);
  for (const demo of ["CareUHere", "JeevanJyoti", "Gati", "Rahat"]) assert.ok(en.includes(`https://aman-0402.github.io/${demo}/`), demo);
  assert.match(en, /Sample 5/);
  assert.match(en, /which sample\* and \*which plan/);
  assert.match(hi, /सैंपल 5/);
  assert.match(hi, /कौन सा सैंपल/);
  // a coaching centre still gets one sample
  const one = planMessage(lead("Coaching centre", "coaching"), planFor(lead("Coaching centre", "coaching")));
  assert.ok(!one.includes("Sample 2"));
});

test("a message can go out in English only, Hindi only, or both, never mixed", async () => {
  const { inLanguage, FOLLOW_UP, CATEGORY_MESSAGES, SIGN, SIGN_HI } = await import("../src/messages.js");
  const row = lead("Dental clinic", "clinics", "Smile Care");
  const plan = planFor(row);
  const both = planMessage(row, plan, tierByKey("basic"));
  const en = planMessage(row, plan, tierByKey("basic"), "en");
  const hi = planMessage(row, plan, tierByKey("basic"), "hi");
  assert.equal(both, planMessage(row, plan, tierByKey("basic"), "both"));
  assert.ok(!/[\u0900-\u097F]/.test(en), "no Devanagari in the English message");
  assert.ok(en.includes("Namaste") && en.endsWith(SIGN) && en.includes("basic-plan-en.pdf") && !en.includes("-hi.pdf"));
  assert.ok(hi.includes("नमस्ते") && !hi.includes("Namaste") && hi.endsWith(SIGN_HI) && hi.includes("basic-plan-hi.pdf"));
  for (const text of [FOLLOW_UP, CATEGORY_MESSAGES.clinics]) {
    assert.ok(!/[\u0900-\u097F]/.test(inLanguage(text, "en")));
    assert.ok(/[\u0900-\u097F]/.test(inLanguage(text, "hi")));
  }
  assert.equal(inLanguage("my own text", "hi"), "my own text", "a text the owner typed is left alone");
});

test("the opening names the lead's own district and says all over India and other countries", async () => {
  const { filledMessage } = await import("../src/data.js");
  const { CATEGORY_MESSAGES, isOldDefault } = await import("../src/messages.js");
  const row = (district) => ({ name: "Smile Care", district, state: "Uttar Pradesh", category: "clinics", mobile: "9876543210" });
  for (const d of ["Kanpur", "Lucknow", "Bokaro"]) {
    const en = filledMessage(row(d), CATEGORY_MESSAGES.clinics, "en");
    assert.match(en, new RegExp(`websites for clinics and hospitals in ${d}, and all over India and in other countries too`));
    assert.match(filledMessage(row(d), CATEGORY_MESSAGES.clinics, "hi"), new RegExp(`हम ${d} में, पूरे भारत में और दूसरे देशों में भी`));
    assert.match(planMessage(row(d), planFor({ ...row(d), type: "Dental clinic" }), tierByKey("basic"), "en"), new RegExp(`websites in ${d}, and all over India`));
  }
  const en = filledMessage(row("Kanpur"), CATEGORY_MESSAGES.clinics, "en");
  const hi = filledMessage(row("Kanpur"), CATEGORY_MESSAGES.clinics, "hi");
  const plan = planMessage(row("Kanpur"), planFor({ ...row("Kanpur"), type: "Dental clinic" }), tierByKey("basic"), "en");
  for (const t of [en, hi, plan]) assert.ok(t.includes("https://aman-0402.github.io/freelancer/") && t.includes("https://arxinfotech.in/"));
  assert.match(en, /all our work legally, and many customers trust us/);
  assert.match(hi, /कानूनी तरीके से/);
  assert.ok(isOldDefault("Namaste, I build websites for businesses in Kanpur. May I show you a sample website for MADHAV CLINIC?"));
  assert.ok(isOldDefault("Namaste, I build websites for businesses in {district}. May I show you a sample website for {name}?"));
  assert.ok(!isOldDefault("Namaste, my own text for {name}"));
});

test("the owner can choose which samples go in the message, and send the links alone", async () => {
  const { samplesMessage, samplesFor, planByKey } = await import("../src/plans.js");
  const row = lead("Dental clinic", "clinics", "Smile Care");
  const plan = planFor(row);
  const two = [planByKey("hospital"), planByKey("clinic")];
  const text = planMessage(row, plan, tierByKey("basic"), "en", two);
  assert.match(text, /See 2 live samples/);
  assert.ok(text.includes("JeevanJyoti") && text.includes("CareUHere") && !text.includes("Muskaan"));
  const one = planMessage(row, plan, tierByKey("basic"), "en", [planByKey("gym")]);
  assert.ok(one.includes("/FitAkhada/") && !one.includes("Sample 1"), "one sample reads as a single link");
  const only = samplesMessage(row, samplesFor(plan), "en");
  assert.match(only, /Here are 5 live samples/);
  assert.ok(!only.includes("₹") && !/[\u0900-\u097F]/.test(only));
  assert.match(samplesMessage(row, two, "hi"), /2 लाइव सैंपल वेबसाइट/);
});

test("the UP pharmacy rule line shows only for Uttar Pradesh pharmacies, as what FSDA has asked", async () => {
  const { filledMessage } = await import("../src/data.js");
  const { CATEGORY_MESSAGES } = await import("../src/messages.js");
  const up = { name: "Shree Medicos", district: "Unnao", state: "Uttar Pradesh", category: "pharmacy", type: "Medical store", mobile: "9876543210" };
  assert.match(filledMessage(up, CATEGORY_MESSAGES.pharmacy, "en"), /UP rule:\* the Uttar Pradesh FSDA has asked every retail pharmacy/);
  assert.match(filledMessage(up, CATEGORY_MESSAGES.pharmacy, "hi"), /यूपी नियम/);
  const jh = { ...up, state: "Jharkhand", district: "Bokaro" };
  const other = filledMessage(jh, CATEGORY_MESSAGES.pharmacy, "en");
  assert.ok(!other.includes("FSDA") && !other.includes("{up_"));
  assert.match(planMessage(up, planFor(up), tierByKey("basic"), "en"), /FSDA/);
  assert.ok(!/FSDA/.test(planMessage(jh, planFor(jh), tierByKey("basic"), "en")));
  assert.ok(!/approved|certified/i.test(filledMessage(up, CATEGORY_MESSAGES.pharmacy, "en")));
});

test("UP pharmacy pitch and rules list: only for UP chemists, one language each, never approved or certified", async () => {
  const { isUpPharmacy, upPharmacyPitch, upRulesList, planByKey } = await import("../src/plans.js");
  const up = { name: "Shree Medicos", district: "Unnao", state: "Uttar Pradesh", category: "pharmacy", type: "Medical store", mobile: "9876543210" };
  assert.ok(isUpPharmacy(up, planFor(up)));
  assert.ok(!isUpPharmacy({ ...up, state: "Jharkhand" }, planFor(up)));
  assert.ok(!isUpPharmacy(up, planByKey("clinic")));
  const en = upPharmacyPitch(up, "en");
  assert.match(en, /medical stores in Unnao, and all over India and in other countries too/);
  assert.match(en, /Business, ₹22,000/);
  assert.match(en, /ArogyaMedico/);
  assert.ok(!/[\u0900-\u097F]/.test(en) && !/approved|certified by/i.test(en));
  assert.match(upPharmacyPitch(up, "hi"), /यूपी फार्मेसी नियम/);
  const rules = upRulesList(up, "en");
  assert.match(rules, /drug inspector/);
  assert.match(rules, /Stock list/);
  assert.ok(!/[\u0900-\u097F]/.test(rules));
  assert.match(upRulesList(up, "hi"), /ड्रग इंस्पेक्टर/);
  assert.ok(upRulesList(up, "both").includes("────────"));
});

test("an intern can sign messages with their own name and only the name changes", async () => {
  const { setSender, CATEGORY_MESSAGES, inLanguage } = await import("../src/messages.js");
  const { filledMessage } = await import("../src/data.js");
  const row = { name: "Smile Care", district: "Kanpur", state: "Uttar Pradesh", category: "clinics", mobile: "9876543210" };
  const base = filledMessage(row, CATEGORY_MESSAGES.clinics, "en");
  const baseHi = filledMessage(row, CATEGORY_MESSAGES.clinics, "hi");
  setSender("Riya Sen");
  try {
    const en = filledMessage(row, CATEGORY_MESSAGES.clinics, "en");
    assert.equal(en, base.replaceAll("*Aman Raj*", "*Riya Sen*"));
    assert.equal(filledMessage(row, CATEGORY_MESSAGES.clinics, "hi"), baseHi.replaceAll("*अमन राज*", "*Riya Sen*"));
    assert.match(en, /I am \*Riya Sen\*, a website developer from \*ARX Infotech\*/);
    assert.match(en, /- \*Riya Sen\*, ARX Infotech/);
    assert.ok(!en.includes("Aman Raj"));
    assert.equal(inLanguage("my own text", "en"), "my own text");
  } finally {
    setSender("");
  }
  assert.equal(filledMessage(row, CATEGORY_MESSAGES.clinics, "en"), base, "empty means Aman Raj again");
});
