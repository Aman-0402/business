import assert from "node:assert/strict";
import { test } from "node:test";
import { EMPTY, mergeLeads, toRows } from "../src/data.js";
import { applyReport, cleanUpdate, isAssignment, isReport, makeAssignment, makeReport, mergeAssignment, reviewReport, sentSnapshot, isBackup, reportFromBackup, applyRemovals, taskIdOf, taskStats, tasksOf, taskLabel, startAssignment, unsentCount, updatedCount } from "../src/intern.js";

const admin = {
  ...mergeLeads(EMPTY, [
    { id: "a", name: "Alpha Clinic", phone: "111", district: "Kanpur", state: "Uttar Pradesh", area: "Naubasta" },
    { id: "b", name: "Beta Clinic", phone: "222", district: "Kanpur", state: "Uttar Pradesh", area: "Naubasta" },
    { id: "c", name: "Other", phone: "333", district: "Dhanbad", state: "Jharkhand" },
  ]),
  crm: { a: { status: "contacted", notes: "old" } },
};

test("assignment holds only the chosen leads and their notes", () => {
  const file = makeAssignment(admin, ["a", "b", "zzz"], "Riya Sen", "Kanpur, Naubasta");
  assert.ok(isAssignment(file));
  assert.deepEqual(Object.keys(file.leads).sort(), ["a", "b"]);
  assert.deepEqual(Object.keys(file.crm), ["a"]);
  assert.equal(file.intern, "Riya Sen");
});

test("intern opens the list, works on it, and the report shows only what changed", () => {
  const { store, meta } = startAssignment(makeAssignment(admin, ["a", "b"], "Riya", "T"));
  assert.equal(Object.keys(store.leads).length, 2);
  assert.equal(updatedCount(store, meta), 0);
  store.crm = { ...store.crm, b: { status: "interested", notes: "Call Monday", attempts: 2, followUp: "2026-12-31", at: "2026-12-30T10:00:00.000Z" } };
  assert.equal(updatedCount(store, meta), 1);
  const report = makeReport(store, meta);
  assert.ok(isReport(report));
  assert.deepEqual(Object.keys(report.updates), ["b"]);
  assert.equal(report.updates.b.notes, "Call Monday");
});

test("admin review shows changes, flags conflicts, skips what is already there", () => {
  const { store, meta } = startAssignment(makeAssignment(admin, ["a", "b"], "Riya", "T"));
  store.crm = { ...store.crm, a: { status: "interested", notes: "old" }, b: { status: "no answer", attempts: 1 } };
  const report = makeReport(store, meta);
  // Meanwhile the admin changed lead a himself.
  const busy = { ...admin, crm: { a: { status: "won", notes: "old" } } };
  const review = reviewReport(busy, report);
  const a = review.rows.find((r) => r.id === "a");
  const b = review.rows.find((r) => r.id === "b");
  assert.equal(a.conflict, true);
  assert.equal(b.conflict, false);
  assert.equal(review.stats.changed, 2);
  assert.equal(review.stats.conflicts, 1);
  assert.equal(review.stats.tries, 1);
  // Adding it twice: the second time nothing is new.
  const applied = applyReport(busy, report, new Set(["b"]));
  assert.equal(applied.crm.b.status, "no answer");
  assert.equal(applied.crm.a.status, "won"); // not ticked, so not touched
  assert.equal(reviewReport(applied, report).rows.find((r) => r.id === "b").same, true);
});

test("a second report after the first was added is not a conflict", () => {
  const { store, meta } = startAssignment(makeAssignment(admin, ["b"], "Riya", "T"));
  store.crm = { b: { status: "no answer", attempts: 1 } };
  const first = makeReport(store, meta);
  const afterFirst = applyReport(admin, first, new Set(["b"]));
  const meta2 = { ...meta, sent: sentSnapshot(store, meta) };
  assert.equal(unsentCount(store, meta2), 0);
  store.crm = { b: { status: "interested", attempts: 1 } };
  assert.equal(unsentCount(store, meta2), 1);
  const second = makeReport(store, meta2);
  const row = reviewReport(afterFirst, second).rows[0];
  assert.equal(row.conflict, false);
  assert.equal(row.after.status, "interested");
});

test("new leads from an intern are reviewed and only added when ticked", () => {
  const { store, meta } = startAssignment(makeAssignment(admin, ["a"], "Riya", "T"));
  const added = mergeLeads(store, [{ id: "new-shop-1", name: "Fresh Shop", phone: "9", state: "Uttar Pradesh", district: "Kanpur" }]);
  const report = makeReport({ ...added, crm: store.crm }, meta);
  const review = reviewReport(admin, report);
  assert.equal(review.stats.newLeads, 1);
  assert.equal(applyReport(admin, report, new Set()).leads["new-shop-1"], undefined);
  const done = applyReport(admin, report, new Set(["new-shop-1"]));
  assert.equal(done.leads["new-shop-1"].name, "Fresh Shop");
  assert.equal(done.leads["new-shop-1"].district, "Kanpur");
});

test("untrusted report values are cleaned, and corrected details show on the row", () => {
  assert.deepEqual(cleanUpdate({ status: "hacked", notes: 5, followUp: "tomorrow", attempts: -1, edit: { phone: "123", evil: "x" } }), { edit: { phone: "123" } });
  const rows = toRows({ leads: admin.leads, crm: { a: { edit: { website: "https://www.facebook.com/alpha", phone: "999" } } }, removed: {} });
  const a = rows.find((r) => r.id === "a");
  assert.equal(a.phone, "999");
  assert.equal(a.websiteStatus, "social");
});

test("a second file for the same intern adds new leads and keeps their work", () => {
  const first = startAssignment(makeAssignment(admin, ["a", "b"], "Riya", "T1"));
  first.store.crm = { ...first.store.crm, b: { status: "interested", notes: "Call Monday" } };
  const more = makeAssignment(admin, ["b", "c"], "Riya", "T2");
  const merged = mergeAssignment(first.store, first.meta, more);
  assert.equal(merged.added, 1);
  assert.deepEqual(Object.keys(merged.store.leads).sort(), ["a", "b", "c"]);
  assert.equal(merged.store.crm.b.notes, "Call Monday", "work on a lead they already had is kept");
  assert.equal(merged.meta.id, first.meta.id, "same list, so later reports still cover everything");
  assert.equal(updatedCount(merged.store, merged.meta), 1, "the new lead counts as untouched");
  assert.deepEqual(Object.keys(makeReport(merged.store, merged.meta).updates), ["b"]);
  assert.equal(mergeAssignment(merged.store, merged.meta, more).added, 0);
});

test("a second file becomes Task 2, work stays with its task, and the report names the task", () => {
  const first = startAssignment(makeAssignment(admin, ["a"], "Riya", "First", new Date(1), { no: 1, name: "Chemists" }));
  assert.deepEqual(first.meta.tasks.map((t) => [t.no, t.name, t.ids]), [[1, "Chemists", ["a"]]]);
  first.store.crm = { ...first.store.crm, a: { status: "interested", notes: "yes" } };
  const second = makeAssignment(admin, ["a", "b"], "Riya", "Second", new Date(2), { no: 2, name: "Clinics" });
  const merged = mergeAssignment(first.store, first.meta, second);
  assert.equal(merged.added, 1);
  assert.deepEqual(merged.meta.tasks.map((t) => [t.no, t.name, t.ids]), [[1, "Chemists", ["a"]], [2, "Clinics", ["b"]]]);
  const stats = taskStats(merged.store, merged.meta);
  assert.deepEqual(stats.map((t) => [t.total, t.updated]), [[1, 1], [1, 0]]);
  assert.equal(taskLabel(stats[1]), "Task 2: Clinics");
  merged.store.crm = { ...merged.store.crm, b: { status: "contacted" } };
  const report = makeReport(merged.store, merged.meta);
  assert.deepEqual(report.taskOf, { a: first.meta.tasks[0].id, b: second.id });
  const review = reviewReport(admin, report);
  assert.deepEqual(review.rows.map((r) => r.task).sort(), ["Task 1: Chemists", "Task 2: Clinics"]);
});

test("a list from before tasks is Task 1, and an added business joins the last task", () => {
  const { store, meta } = startAssignment(makeAssignment(admin, ["a", "b"], "Riya", "Old"));
  delete meta.tasks;
  assert.deepEqual(tasksOf(meta, store).map((t) => [t.no, t.ids]), [[1, ["a", "b"]]]);
  store.leads["new-1"] = { id: "new-1", name: "Mine" };
  assert.equal(taskIdOf(meta, store)["new-1"], meta.id);
});

test("Number not available is a status an intern can report", () => {
  assert.equal(cleanUpdate({ status: "no number" }).status, "no number");
});

test("a student's full backup is reviewed like a report: untouched leads add, ones you also changed are conflicts, her deletions are optional", () => {
  const hers = {
    leads: { a: admin.leads.a, b: admin.leads.b, c: admin.leads.c, "new-9": { id: "new-9", name: "Hers", phone: "5" }, zzz: { id: "zzz", name: "Unknown" } },
    crm: { a: { status: "contacted", notes: "old" }, b: { status: "interested", notes: "hot", edit: { phone: "999" } }, c: { status: "no answer", attempts: 2 }, zzz: { status: "paid" } },
    removed: { c: true, gone: true },
  };
  assert.ok(isBackup(hers));
  assert.ok(!isBackup(makeAssignment(admin, ["a"], "R", "T")));
  const mine = { ...admin, crm: { a: { status: "contacted", notes: "old" }, c: { status: "interested" } } };
  const report = reportFromBackup(mine, hers, " Priya ");
  assert.ok(isReport(report));
  assert.equal(report.intern, "Priya");
  assert.deepEqual(report.removedIds, ["c"]);
  assert.deepEqual(report.newLeads.map((l) => l.id), ["new-9"]);
  assert.ok(!("zzz" in report.updates));
  const { rows } = reviewReport(mine, report);
  const by = Object.fromEntries(rows.map((r) => [r.id, r]));
  assert.ok(by.a.same);
  assert.ok(!by.b.conflict && by.b.edit.phone === "999");
  assert.ok(by.c.conflict);
  const next = applyReport(mine, report, new Set(["b", "new-9"]));
  assert.equal(next.crm.b.status, "interested");
  assert.ok(next.leads["new-9"]);
  assert.equal(next.crm.c.status, "interested");
  const cut = applyRemovals(next, report.removedIds);
  assert.ok(!cut.leads.c && cut.removed.c);
});
