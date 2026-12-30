import assert from "node:assert/strict";
import { test } from "node:test";
import { givenTo, givenToOthers, internNames, readAssigned, recordAssigned } from "../src/assigned.js";

const store = (initial = {}) => ({ data: initial, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } });

test("remembers which leads went to which intern, ignoring case in the name", () => {
  let a = recordAssigned({}, "Riya Sen", ["1", "2"], "Kanpur", new Date("2026-12-01"));
  a = recordAssigned(a, "riya sen", ["2", "3"], "Kanpur 2", new Date("2026-12-10"));
  a = recordAssigned(a, "Amit", ["9"], "Dhanbad", new Date("2026-12-05"));
  assert.deepEqual([...givenTo(a, "RIYA SEN")].sort(), ["1", "2", "3"]);
  assert.deepEqual([...givenToOthers(a, "Riya Sen")], ["9"]);
  assert.deepEqual(internNames(a), ["Riya Sen", "Amit"], "most recently used first");
  assert.equal(a["Riya Sen"].files.length, 2);
  assert.deepEqual([...givenTo(a, "Nobody")], []);
});

test("reading bad or empty storage gives an empty memory", () => {
  assert.deepEqual(readAssigned(store()), {});
  assert.deepEqual(readAssigned(store({ "business-leads-assigned": "{oops" })), {});
});
