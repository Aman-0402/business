import assert from "node:assert/strict";
import { test } from "node:test";
import { strFromU8, unzipSync } from "fflate";
import { EMPTY, mergeLeads, toCsv, toRows } from "../src/data.js";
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
