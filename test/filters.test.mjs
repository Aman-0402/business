import assert from "node:assert/strict";
import { test } from "node:test";
import { EMPTY, mergeLeads, selectRows, toRows } from "../src/data.js";

const rows = toRows(mergeLeads(EMPTY, [
  { id: "a", name: "A", phone: "06542 1", rating: 4.6 },
  { id: "b", name: "B", phone: "98", mobile: "9800000000", rating: 4.1, state: "Jharkhand", district: "Dhanbad" },
  { id: "c", name: "C" },
]));
const names = (filter) => selectRows(rows, filter, "name").map((r) => r.name).join("");

test("filters by place, phone and rating", () => {
  assert.equal(names({ state: "Jharkhand" }), "ABC");
  assert.equal(names({ district: "Bokaro" }), "AC");
  assert.equal(names({ district: "Dhanbad" }), "B");
  assert.equal(names({ phone: "mobile" }), "B");
  assert.equal(names({ phone: "phone" }), "AB");
  assert.equal(names({ phone: "none" }), "C");
  assert.equal(names({ rating: "4.5" }), "A");
});

test("starred filter and due list skip finished leads", () => {
  const store = mergeLeads(EMPTY, [{ id: "a", name: "A" }, { id: "b", name: "B" }, { id: "c", name: "C" }]);
  store.crm = { a: { starred: true }, b: { status: "paid", followUp: "2020-01-01" }, c: { status: "wrong number", followUp: "2020-01-01" } };
  const all = toRows(store);
  assert.equal(selectRows(all, { starred: true }, "name").map((r) => r.name).join(""), "A");
  assert.equal(selectRows(all, { due: true }, "name").length, 0);
});
