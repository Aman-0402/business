import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, bulkChange } from "../src/data.js";

test("bulkChange sets one change on many leads and keeps their other notes", () => {
  const crm = { a: { notes: "call after 5" }, c: { status: "won" } };
  const next = bulkChange(crm, ["a", "b"], { status: "contacted" });
  assert.deepEqual(next.a, { notes: "call after 5", status: "contacted" });
  assert.deepEqual(next.b, { status: "contacted" });
  assert.deepEqual(next.c, { status: "won" });
  assert.deepEqual(crm.a, { notes: "call after 5" }); // the old object is not changed
});

test("addDays crosses a year end", () => {
  assert.equal(addDays(3, new Date(2026, 11, 30)), "2027-01-02");
});

test("each Did not pick up counts as one more try", () => {
  let crm = bulkChange({}, ["a"], { status: "no answer" });
  crm = bulkChange(crm, ["a"], { status: "no answer" });
  assert.equal(crm.a.attempts, 2);
  crm = bulkChange(crm, ["a"], { status: "call later" });
  assert.equal(crm.a.attempts, 2);
});
