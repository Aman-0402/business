import assert from "node:assert/strict";
import { test } from "node:test";
import { addReviews, alwarAreaOf, areaOf, dhanbadAreaOf, inAlwar, inBhiwadi, inDhanbad, inBokaro, inKanpur, inLucknow, inRanchi, ranchiAreaOf, inPrayagraj, prayagrajAreaOf, inSurat, inVadodara, suratAreaOf, vadodaraAreaOf, placeId, toMobile, websiteStatus } from "../scraper/lib.mjs";
import { importInto, mergeLeads, removeLead, selectRows, toCsv, toRows, whatsappUrl } from "../src/data.js";

test("toMobile keeps mobiles and drops landlines", () => {
  assert.equal(toMobile("090000 12345"), "9000012345");
  assert.equal(toMobile("+91 90000 12345"), "9000012345");
  assert.equal(toMobile("06542 230 000"), "");
  assert.equal(toMobile(""), "");
});

test("websiteStatus separates own site from social pages", () => {
  assert.equal(websiteStatus(""), "none");
  assert.equal(websiteStatus("https://www.facebook.com/x"), "social");
  assert.equal(websiteStatus("https://abc.business.site/"), "social");
  assert.equal(websiteStatus("https://dpsbokaro.com"), "website");
});

test("area, city filter and place id", () => {
  assert.equal(areaOf("Plot 2, Sector-4, Bokaro"), "Sector 4");
  assert.equal(areaOf("Sec 12/A, Bokaro"), "Sector 12");
  assert.equal(areaOf("Main Road, Chas"), "Chas");
  assert.equal(inBokaro("Jharkhand 827004"), true);
  assert.equal(inBokaro("Bank More, Dhanbad 826001"), false);
  assert.equal(placeId("https://x/maps/place/A/data=!1s0x3f:0xab!8m2"), "0x3f:0xab");
});

test("mergeLeads refreshes leads and keeps notes", () => {
  const store = { leads: { a: { id: "a", name: "Old" } }, crm: { a: { notes: "call Monday" } } };
  const next = mergeLeads(store, [{ id: "a", name: "New" }, { bad: true }]);
  assert.equal(next.leads.a.name, "New");
  assert.equal(next.crm.a.notes, "call Monday");
  assert.equal(Object.keys(next.leads).length, 1);
});

test("toCsv quotes text and blocks formulas", () => {
  const csv = toCsv([{ name: '=HYPERLINK("x")', address: "a, b" }]);
  assert.ok(csv.includes(`"'=HYPERLINK(""x"")"`));
  assert.ok(csv.includes('"a, b"'));
});

test("importInto takes scraper output or a backup and rejects other files", () => {
  const empty = { leads: {}, crm: {} };
  const lead = { id: "a", name: "A" };
  assert.equal(importInto(empty, [lead]).leads.a.name, "A");
  const restored = importInto(empty, { leads: { a: lead }, crm: { a: { status: "won" } } });
  assert.equal(restored.crm.a.status, "won");
  assert.throws(() => importInto(empty, { hello: 1 }));
});

test("deleted leads stay deleted across imports", () => {
  const lead = { id: "a", name: "A" };
  const gone = removeLead(mergeLeads({ leads: {}, crm: {} }, [lead]), "a");
  assert.equal(mergeLeads(gone, [lead]).leads.a, undefined);
  assert.equal(importInto(gone, { leads: { a: lead }, crm: {} }).leads.a, undefined);
});

test("selectRows filters and puts leads without a website first", () => {
  const row = (name, websiteStatus, extra) =>
    ({ name, websiteStatus, address: "", phone: "", notes: "", status: "new", followUp: "", area: "Chas", ...extra });
  const rows = [row("Has", "website"), row("Lacks", "none"), row("Due", "social", { followUp: "2000-01-01" })];
  assert.deepEqual(selectRows(rows, {}).map((r) => r.name), ["Lacks", "Due", "Has"]);
  assert.deepEqual(selectRows(rows, { due: true }).map((r) => r.name), ["Due"]);
});

test("sorting by reviews puts uncounted leads last", () => {
  const row = (name, reviewCount) => ({ name, reviewCount, websiteStatus: "none", rating: 5 });
  const sorted = selectRows([row("blank", ""), row("few", "3"), row("zero", "0"), row("many", "120")], {}, "reviews");
  assert.deepEqual(sorted.map((r) => r.name), ["many", "few", "zero", "blank"]);
});

test("whatsappUrl fills the business name and encodes it", () => {
  assert.equal(whatsappUrl({ mobile: "9000012345", name: "A&B $&" }, "Hi {name}"),
    "https://wa.me/919000012345?text=Hi%20A%26B%20%24%26");
});

test("addReviews matches by place id and ignores missing counts", () => {
  const leads = [{ id: "0x1:0xa" }, { id: "0x2:0xb", reviews: 7 }];
  const link = (id) => `https://x/maps/place/A/data=!1s${id}!8m2`;
  const counted = addReviews(leads, [
    { link: link("0x1:0xa"), review_count: 12 },
    { link: link("0x2:0xb"), review_count: 0 },
  ]);
  assert.equal(counted, 2);
  assert.deepEqual(leads.map((l) => l.reviews), [12, 7]);
});

test("a typed review count wins over the scraped one", () => {
  const store = mergeLeads({ leads: {}, crm: { a: { reviewCount: "50" } } },
    [{ id: "a", name: "A", reviews: 12 }, { id: "b", name: "B", reviews: 9 }]);
  assert.deepEqual(toRows(store).map((r) => r.reviewCount), ["50", "9"]);
});

test("Dhanbad addresses are told apart by pincode", () => {
  assert.equal(inDhanbad("Bank More, Dhanbad 826001"), true);
  assert.equal(inDhanbad("Jharia, Jharkhand 828111"), true);
  assert.equal(inDhanbad("Dhanbad Road, Chas 827013"), false);
  assert.equal(dhanbadAreaOf("Main Road, Jharia"), "Jharia");
  assert.equal(dhanbadAreaOf("Somewhere"), "Other");
});

test("Rajasthan addresses: Bhiwadi is kept apart from Alwar", () => {
  assert.equal(inBhiwadi("Chopanki, Bhiwadi, Rajasthan 301019"), true);
  assert.equal(inAlwar("Chopanki, Bhiwadi, Rajasthan 301019"), false);
  assert.equal(inAlwar("Hope Circus, Alwar, Rajasthan 301001"), true);
  assert.equal(inAlwar("Near Station, Rajasthan 301001"), true);
  assert.equal(inAlwar("Jaipur, Rajasthan 302001"), false);
  assert.equal(alwarAreaOf("Hope Circus, Alwar"), "Hope Circus");
});

test("Gujarat cities match by pincode, then by name", () => {
  assert.equal(inVadodara("Alkapuri, Vadodara, Gujarat 390007"), true);
  assert.equal(inVadodara("Waghodia Road, Baroda"), true);
  assert.equal(inVadodara("Padra, Gujarat 391440"), false);
  assert.equal(inVadodara("Adajan, Surat 395009"), false);
  assert.equal(inSurat("Adajan, Surat, Gujarat 395009"), true);
  assert.equal(inSurat("Udhna, Surat 394210"), true);
  assert.equal(inSurat("Bardoli, Gujarat 394601"), false);
  assert.equal(inSurat("Katargam, Surat"), true);
  assert.equal(inSurat("Alkapuri, Vadodara 390007"), false);
  assert.equal(vadodaraAreaOf("12 Alkapuri Society, Vadodara"), "Alkapuri");
  assert.equal(suratAreaOf("Near Parle Point, Surat"), "Parle Point");
  assert.equal(suratAreaOf("Somewhere in Surat"), "Other");
});

test("Kanpur and Lucknow still match by pincode", () => {
  assert.equal(inKanpur("Swaroop Nagar, Kanpur 208002"), true);
  assert.equal(inKanpur("Unnao 209801"), false);
  assert.equal(inLucknow("Hazratganj, Lucknow 226001"), true);
  assert.equal(inLucknow("Kanpur 208002"), false);
});

test("Prayagraj matches by pincode 211, or by either city name", () => {
  assert.equal(inPrayagraj("Civil Lines, Prayagraj, Uttar Pradesh 211001"), true);
  assert.equal(inPrayagraj("Katra, Allahabad"), true);
  assert.equal(inPrayagraj("Kanpur 208002"), false);
  assert.equal(inPrayagraj("Jhunsi, Prayagraj 211019"), true);
  assert.equal(prayagrajAreaOf("12 Tagore Town, Prayagraj"), "Tagore Town");
});

test("Ranchi matches by pincode 834, or by name", () => {
  assert.equal(inRanchi("Lalpur, Ranchi, Jharkhand 834001"), true);
  assert.equal(inRanchi("Kanke Road, Ranchi"), true);
  assert.equal(inRanchi("Bokaro Steel City 827004"), false);
  assert.equal(inRanchi("Dhanbad 826001"), false);
  assert.equal(ranchiAreaOf("Near Booty More, Ranchi"), "Booty More");
});
