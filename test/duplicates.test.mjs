import test from "node:test";
import assert from "node:assert/strict";
import { findDuplicates } from "../src/duplicates.js";

const lead = (id, name, mobile, district = "Kanpur", area = "Kakadeo") => ({ id, name, mobile, phone: mobile, district, area });

test("same name and number is a duplicate", () => {
  const g = findDuplicates([lead("1", "Sharma Classes", "98765 43210"), lead("2", "SHARMA CLASSES", "9876543210"), lead("3", "Other", "9000000001")]);
  assert.equal(g.length, 1);
  assert.equal(g[0].kind, "same");
  assert.equal(g[0].rows.length, 2);
});

test("different names on one number are shared, listed after real duplicates", () => {
  const g = findDuplicates([
    lead("1", "Alpha Store", "9111111111"), lead("2", "Beta Store", "9111111111"),
    lead("3", "Gym One", "9222222222"), lead("4", "Gym One", "9222222222"),
  ]);
  assert.deepEqual(g.map((x) => x.kind), ["same", "shared"]);
});

test("same name and number in different districts is a chain, not a duplicate", () => {
  const g = findDuplicates([lead("1", "Muthoot Finance", "9333333333", "Alwar"), lead("2", "Muthoot Finance", "9333333333", "Kanpur")]);
  assert.equal(g[0].kind, "chain");
});

test("same name and number in two areas of one city is a chain too", () => {
  const g = findDuplicates([lead("1", "DYS Dance", "9444444444", "Kanpur", "Kakadeo"), lead("2", "DYS Dance", "9444444444", "Kanpur", "Govind Nagar")]);
  assert.equal(g[0].kind, "chain");
});

test("leads without a full number are ignored", () => {
  assert.deepEqual(findDuplicates([lead("1", "A", "12345"), lead("2", "A", "12345"), lead("3", "B", "")]), []);
});
