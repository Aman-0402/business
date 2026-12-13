import assert from "node:assert/strict";
import { test } from "node:test";
import { areaOf, inBokaro, placeId, toMobile, websiteStatus } from "../scraper/lib.mjs";
import { importInto, mergeLeads, toCsv } from "../src/data.js";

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
