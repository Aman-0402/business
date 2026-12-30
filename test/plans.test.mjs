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
  assert.equal(planFor(lead("Hospital", "clinics")).key, "clinic", "a hospital is not a chemist");
  assert.equal(planFor(lead("Gym", "fitness")).key, "gym");
  assert.equal(planFor(lead("Preschool", "coaching")).key, "preschool");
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
  assert.equal(PLANS.length, 26);
  assert.equal(planFor(lead("Something odd", "industry")), undefined, "general is never auto-picked");
});

test("the four plan sheets have a live-looking address", () => {
  assert.deepEqual(TIERS.map((t) => t.key), ["starter", "basic", "business", "premium"]);
  assert.match(tierUrl(TIERS[0]), /^https:\/\/aman-0402\.github\.io\/freelancer\/pdf\/packages\/starter-plan\.pdf$/);
});

test("the message is English then Hindi, names the business and links the sheet and the sample", () => {
  const plan = planFor(lead("Dental clinic"));
  const text = planMessage(lead("Dental clinic", "clinics", "Smile Care"), plan, tierByKey("business"));
  assert.match(text, /नमस्ते \*Smile Care\*/);
  assert.match(text, /Namaste \*Smile Care\*/);
  assert.ok(text.indexOf("Namaste") < text.indexOf("नमस्ते"), "English first, Hindi below");
  assert.ok(text.includes("business-plan.pdf"));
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
