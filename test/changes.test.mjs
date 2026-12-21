import { test } from "node:test";
import assert from "node:assert/strict";
import { EMPTY, countChanges, importInto } from "../src/data.js";

test("counts new and changed leads on update", () => {
  const a = { id: "a", name: "A" };
  const before = importInto(EMPTY, [a, { id: "b", name: "B" }]);
  const after = importInto(before, [a, { id: "b", name: "B2" }, { id: "c", name: "C" }]);
  assert.deepEqual(countChanges(before, after), { added: 1, updated: 1 });
});
