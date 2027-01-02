import test from "node:test";
import assert from "node:assert/strict";
import { syncChunks } from "../scraper/chunks.mjs";

const mk = (from, to) => Array.from({ length: to - from }, (_, i) => ({ id: `p${from + i}`, v: 1 }));

test("fills files of the chosen size and starts a new one", () => {
  const { chunks } = syncChunks([], mk(0, 12), 5);
  assert.deepEqual(chunks.map((c) => c.length), [5, 5, 2]);
});

test("new leads fill the last file, then start another; old leads stay put and update", () => {
  const first = syncChunks([], mk(0, 12), 5).chunks;
  const more = [...mk(0, 12).map((l) => (l.id === "p1" ? { ...l, v: 2 } : l)), ...mk(12, 18)];
  const { chunks, changed } = syncChunks(first, more, 5);
  assert.deepEqual(chunks.map((c) => c.length), [5, 5, 5, 3]);
  assert.equal(chunks[0][1].v, 2);
  assert.deepEqual(changed, [0, 2, 3]);
  assert.equal(chunks[1].length, 5);
});

test("a lead gone from leads.json is dropped, nothing moves", () => {
  const first = syncChunks([], mk(0, 6), 5).chunks;
  const { chunks } = syncChunks(first, mk(0, 6).filter((l) => l.id !== "p2"), 5);
  assert.deepEqual(chunks.map((c) => c.length), [4, 1]);
});
