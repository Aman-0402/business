import assert from "node:assert/strict";
import { test } from "node:test";
import { slug, splitByDistrict } from "../scraper/split.mjs";

test("splits by district and fills in old leads", () => {
  const groups = splitByDistrict([
    { id: "a", name: "A" },
    { id: "b", name: "B", district: "Kanpur", state: "Uttar Pradesh" },
    { id: "c", name: "C", district: "Kanpur" },
  ]);
  assert.deepEqual(Object.keys(groups).sort(), ["Bokaro", "Kanpur"]);
  assert.equal(groups.Bokaro[0].state, "Jharkhand");
  assert.equal(groups.Bokaro[0].district, "Bokaro");
  assert.equal(groups.Kanpur.length, 2);
  assert.equal(groups.Kanpur[1].state, "Uttar Pradesh"); // looked up from the district list
});

test("slug makes a safe file name", () => {
  assert.equal(slug("Navi Mumbai"), "navi-mumbai");
});
