import { test } from "node:test";
import assert from "node:assert/strict";
import { EMPTY, countByDistrict, countChanges, districtFile, importInto } from "../src/data.js";

test("counts new and changed leads on update", () => {
  const a = { id: "a", name: "A" };
  const before = importInto(EMPTY, [a, { id: "b", name: "B" }]);
  const after = importInto(before, [a, { id: "b", name: "B2" }, { id: "c", name: "C" }]);
  assert.deepEqual(countChanges(before, after), { added: 1, updated: 1 });
});



test("countByDistrict reports each district on its own", () => {
  const before = importInto(EMPTY, [{ id: "a", name: "A", district: "Kanpur" }, { id: "b", name: "B", district: "Dhanbad" }]);
  const after = importInto(before, [
    { id: "a", name: "A new name", district: "Kanpur" },
    { id: "c", name: "C", district: "Kanpur" },
    { id: "d", name: "D", district: "Alwar" },
  ]);
  assert.deepEqual(countByDistrict(before, after), {
    Kanpur: { added: 1, updated: 1 },
    Alwar: { added: 1, updated: 0 },
  });
  assert.equal(districtFile(after, "Kanpur").length, 2);
});
