import test from "node:test";
import assert from "node:assert/strict";
import { PLANS, planFor, planMessage, planUrl, planWhatsappUrl } from "../src/plans.js";

const lead = (type, category = "clinics", name = "Some Place") => ({ type, category, name, mobile: "98765 43210" });

test("matches the specific plan from Google's business type", () => {
  assert.equal(planFor(lead("Dental clinic")).key, "dental-clinic");
  assert.equal(planFor(lead("Pizza restaurant", "hotels")).key, "pizza-shop");
  assert.equal(planFor(lead("Bakery", "hotels")).key, "bakery");
  assert.equal(planFor(lead("Optician", "pharmacy")).key, "opticians");
  assert.equal(planFor(lead("Gym", "fitness")).key, "gym");
  assert.equal(planFor(lead("Preschool", "coaching")).key, "preschool");
});

test("falls back to the category, and to nothing when it has no plan", () => {
  assert.equal(planFor(lead("", "clinics")).key, "clinic");
  assert.equal(planFor(lead("Something odd", "hotels")).key, "restaurant");
  assert.equal(planFor(lead("Something odd", "industry")), undefined);
});

test("the name is used when the type tells nothing", () => {
  assert.equal(planFor(lead("", "shops", "Nagina Jewellers")).key, "jewellery");
});

test("every plan has a unique key and a live-looking address", () => {
  assert.equal(new Set(PLANS.map((p) => p.key)).size, PLANS.length);
  assert.equal(PLANS.length, 25);
  assert.equal(planFor(lead("Something odd", "industry")), undefined, "general is never auto-picked");
  assert.match(planUrl(PLANS[0]), /^https:\/\/aman-0402\.github\.io\/freelancer\/pdf\/packages\/[a-z-]+-website-plans\.pdf$/);
});

test("the message names the business and carries both links", () => {
  const plan = planFor(lead("Dental clinic"));
  const text = planMessage(lead("Dental clinic", "clinics", "Smile Care"), plan);
  assert.match(text, /Smile Care/);
  assert.ok(text.includes(planUrl(plan)));
  assert.ok(text.includes("https://aman-0402.github.io/Muskaan/"));
  assert.match(planWhatsappUrl(lead("Dental clinic"), plan), /^https:\/\/wa\.me\/919876543210\?text=/);
});

test("the message uses WhatsApp bold and italic, and the general plan links the sample list", () => {
  const row = lead("Hardware store", "shops", "Shree Traders");
  const text = planMessage(row, PLANS.find((p) => p.key === "general"));
  assert.match(text, /\*Shree Traders\*/);
  assert.match(text, /_negotiable_/);
  assert.ok(text.includes("general-website-plans.pdf"));
  assert.ok(text.includes("https://aman-0402.github.io/freelancer/work/"));
});
