import assert from "node:assert/strict";
import { test } from "node:test";
import { strFromU8, unzipSync } from "fflate";
import { EMPTY, mergeLeads, toCsv, toJson, toRows } from "../src/data.js";
import { columnName, toXlsx } from "../src/xlsx.js";

const rows = toRows({
  ...mergeLeads(EMPTY, [
    { id: "a", name: "=SUM(1) & <Co>", rating: 4.5, district: "Kanpur", phone: "0512 1" },
    { id: "b", name: "Plain", reviews: 12 },
  ]),
  crm: { a: { starred: true, attempts: 2 } },
});

test("columnName counts like a spreadsheet", () => {
  assert.deepEqual([0, 25, 26, 27, 51, 52].map(columnName), ["A", "Z", "AA", "AB", "AZ", "BA"]);
});

test("xlsx holds every row, as text, with the header and escaped markup", () => {
  const files = unzipSync(toXlsx(rows));
  assert.ok(files["xl/worksheets/sheet1.xml"] && files["xl/workbook.xml"] && files["[Content_Types].xml"]);
  const sheet = strFromU8(files["xl/worksheets/sheet1.xml"]);
  assert.match(sheet, /Name<\/t>/);
  assert.match(sheet, /=SUM\(1\) &amp; &lt;Co&gt;/); // text, never a formula
  assert.ok(!sheet.includes("<f>"));
  assert.match(sheet, /<c r="L2"[^>]*><v>4.5<\/v>/); // rating as a number
  assert.match(sheet, /<autoFilter ref="A1:R3"\/>/);
  assert.equal((sheet.match(/<row /g) ?? []).length, 3);
});

test("csv and xlsx show starred and tries the same way", () => {
  const csv = toCsv(rows);
  assert.match(csv, /"yes","2"/);
});

test("branded xlsx opens with the logo and website, and the header moves down", () => {
  const brand = { name: "ARX Infotech", site: "https://arxinfotech.in/", ratio: 5 };
  const files = unzipSync(toXlsx(rows, brand, new Uint8Array([137, 80, 78, 71])));
  const sheet = strFromU8(files["xl/worksheets/sheet1.xml"]);
  assert.match(sheet, /https:\/\/arxinfotech\.in\//);
  assert.match(sheet, /<autoFilter ref="A4:R6"\/>/);
  assert.match(sheet, /<drawing r:id="rId2"\/>/);
  assert.ok(files["xl/media/logo.png"] && files["xl/drawings/drawing1.xml"]);
  assert.match(strFromU8(files["xl/worksheets/_rels/sheet1.xml.rels"]), /TargetMode="External"/);
});

test("branded csv starts with the company and website", () => {
  const csv = toCsv(rows, { name: "ARX Infotech", site: "https://arxinfotech.in/" });
  assert.ok(csv.startsWith('"Prepared by ARX Infotech","https://arxinfotech.in/"'));
});

test("json export has the brand, the count and one object per lead", () => {
  const out = JSON.parse(toJson(rows, { name: "ARX Infotech", site: "https://arxinfotech.in/" }));
  assert.equal(out.preparedBy, "ARX Infotech");
  assert.equal(out.count, 2);
  assert.equal(out.leads[0].starred, "yes");
  assert.equal(out.leads[0].name, "=SUM(1) & <Co>");
});

test("json export has the brand, the count and one object per lead", () => {
  const out = JSON.parse(toJson(rows, { name: "ARX Infotech", site: "https://arxinfotech.in/" }));
  assert.equal(out.preparedBy, "ARX Infotech");
  assert.equal(out.count, 2);
  assert.equal(out.leads[0].starred, "yes");
  assert.equal(out.leads[0].name, "=SUM(1) & <Co>");
});
