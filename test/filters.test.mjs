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

test("type filter matches one type or every food business", () => {
  const all = toRows(mergeLeads(EMPTY, [
    { id: "a", name: "A", type: "North Indian restaurant" },
    { id: "b", name: "B", type: "Sweet shop" },
    { id: "c", name: "C", type: "Internet cafe" },
    { id: "d", name: "D", type: "Dentist" },
  ]));
  assert.equal(selectRows(all, { type: "~food" }, "name").map((r) => r.name).join(""), "AB");
  assert.equal(selectRows(all, { type: "Dentist" }, "name").map((r) => r.name).join(""), "D");
});

test("clinics, hospitals, vets and chemists are one medical category, opticians are their own, and several can be chosen", async () => {
  const { EMPTY, mergeLeads, toRows, selectRows, groupOf } = await import("../src/data.js");
  const mk = (id, category, type, name = id) => ({ id, name, category, type, phone: "1", district: "Kanpur", state: "Uttar Pradesh" });
  const store = mergeLeads(EMPTY, [
    mk("a", "clinics", "Dental clinic"), mk("b", "clinics", "Hospital"), mk("c", "pharmacy", "Medical store"),
    mk("d", "pharmacy", "Veterinary clinic"), mk("e", "pharmacy", "Optician"), mk("f", "pharmacy", "Store", "Vision Opticals"),
    mk("g", "coaching", "Coaching center"),
  ]);
  const rows = toRows(store);
  const cat = (id) => rows.find((r) => r.id === id).category;
  assert.deepEqual(["a", "b", "c", "d"].map(cat), ["medical", "medical", "medical", "medical"]);
  assert.deepEqual(["e", "f"].map(cat), ["optical", "optical"]);
  assert.equal(cat("g"), "coaching");
  assert.equal(rows.find((r) => r.id === "c").kind, "pharmacy", "the scraper's category stays for messages and plans");
  assert.equal(selectRows(rows, { category: "medical" }).length, 4);
  assert.equal(selectRows(rows, { category: "medical|optical" }).length, 6);
  assert.equal(selectRows(rows, { category: "clinics" }).length, 4, "an old saved filter still works");
  assert.equal(groupOf({ category: "hotels", type: "Optician" }), "hotels");
});
