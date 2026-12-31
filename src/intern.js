// Interns, with no server. The admin hands out an assignment file (a list of leads). The intern's
// browser opens as a locked list, and sends back a report file. The admin reviews it and adds it.
import { EMPTY, STATUSES, mergeLeads } from "./data.js";

/** The parts of a lead's notes an intern can change, and the value that means "untouched". */
const TRACKED = { status: "new", notes: "", followUp: "", starred: false, attempts: 0 };
const EDIT_FIELDS = ["name", "phone", "mobile", "website", "address"];

export const slug = (text) => String(text ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "intern";

export const isAssignment = (f) => Boolean(f) && f.type === "assignment" && typeof f.leads === "object" && f.leads !== null;
export const isReport = (f) => Boolean(f) && f.type === "report" && typeof f.updates === "object" && f.updates !== null;

/** A shape that compares equal when two notes mean the same thing. */
function shape(c = {}) {
  const out = Object.fromEntries(Object.entries(TRACKED).map(([k, empty]) => [k, c[k] ?? empty]));
  out.starred = Boolean(out.starred);
  out.edit = c.edit && Object.keys(c.edit).length ? c.edit : null;
  return JSON.stringify(out, Object.keys(out).sort());
}
const same = (a, b) => shape(a) === shape(b);

/** Only values that are safe to put into the admin's data. */
export function cleanUpdate(u = {}) {
  const out = {};
  if (STATUSES.includes(u.status)) out.status = u.status;
  if (typeof u.notes === "string") out.notes = u.notes.slice(0, 2000);
  if (typeof u.followUp === "string" && /^(\d{4}-\d{2}-\d{2})?$/.test(u.followUp)) out.followUp = u.followUp;
  if (typeof u.starred === "boolean") out.starred = u.starred;
  if (Number.isInteger(u.attempts) && u.attempts >= 0 && u.attempts < 100) out.attempts = u.attempts;
  if (typeof u.reviewCount === "string" && /^\d{0,9}$/.test(u.reviewCount)) out.reviewCount = u.reviewCount;
  if (u.edit && typeof u.edit === "object") {
    const edit = {};
    for (const f of EDIT_FIELDS) if (typeof u.edit[f] === "string") edit[f] = u.edit[f].slice(0, 300);
    if (Object.keys(edit).length) out.edit = edit;
  }
  if (typeof u.at === "string" && !Number.isNaN(Date.parse(u.at))) out.at = u.at;
  return out;
}

/** The admin's side: a file with exactly these leads, and the notes already on them. */
export function makeAssignment(store, ids, internName, title, now = new Date(), task = {}) {
  const leads = {};
  const crm = {};
  for (const id of ids) {
    if (!store.leads[id]) continue;
    leads[id] = store.leads[id];
    if (store.crm[id]) crm[id] = store.crm[id];
  }
  const id = `${slug(internName)}-${now.getTime().toString(36)}`;
  return {
    type: "assignment", version: 1, id,
    intern: String(internName).trim(), title, createdAt: now.toISOString(), leads, crm,
    task: { id, no: Number.isInteger(task.no) && task.no > 0 ? task.no : 1, name: String(task.name ?? "").trim().slice(0, 60) },
  };
}

/** The task a file carries, with safe values. Older files have none: they are Task 1. */
const taskOfFile = (file, fallbackNo) => ({
  id: String(file.id),
  no: Number.isInteger(file.task?.no) && file.task.no > 0 ? file.task.no : fallbackNo,
  name: typeof file.task?.name === "string" ? file.task.name.slice(0, 60) : "",
  createdAt: String(file.createdAt ?? ""),
});

/** Every task of an intern's list. A list from before tasks existed is one task holding all its leads. */
export function tasksOf(meta, store) {
  if (Array.isArray(meta.tasks) && meta.tasks.length) return meta.tasks;
  return [{ id: meta.id, no: 1, name: "", createdAt: meta.createdAt, ids: Object.keys(store.leads) }];
}

/** The words for a task tab: "Task 2" or "Task 2: Kanpur chemists". */
export const taskLabel = (t) => `Task ${t.no}${t.name ? `: ${t.name}` : ""}`;

/** Per task: how many leads, and how many the intern has updated. */
export function taskStats(store, meta) {
  return tasksOf(meta, store).map((t) => {
    const ids = t.ids.filter((id) => store.leads[id]);
    return { ...t, total: ids.length, updated: ids.filter((id) => !same(store.crm[id], meta.base[id])).length };
  });
}

/** Which task each lead belongs to. A lead the intern added themselves goes to the last task. */
export function taskIdOf(meta, store) {
  const tasks = tasksOf(meta, store);
  const map = {};
  for (const t of tasks) for (const id of t.ids) map[id] = t.id;
  for (const id of Object.keys(store.leads)) if (!map[id]) map[id] = tasks.at(-1).id;
  return map;
}

/** The intern's side: the store and the remembered facts for a freshly opened assignment. */
export function startAssignment(file) {
  const store = { ...EMPTY, ...mergeLeads(EMPTY, Object.values(file.leads)), removed: {} };
  const crm = {};
  for (const id of Object.keys(store.leads)) if (file.crm?.[id]) crm[id] = cleanUpdate(file.crm[id]);
  return {
    store: { leads: store.leads, crm, removed: {} },
    meta: {
      id: String(file.id), intern: String(file.intern ?? ""), title: String(file.title ?? ""), createdAt: String(file.createdAt ?? ""), base: crm, sent: {},
      tasks: [{ ...taskOfFile(file, 1), ids: Object.keys(store.leads) }],
    },
  };
}

/**
 * The intern's side, when a second file for the same intern arrives: its leads are added to the list they already have.
 * Leads they already hold are left alone, so their work is kept, and later reports still cover everything.
 */
export function mergeAssignment(store, meta, file) {
  const { store: incoming } = startAssignment(file);
  const leads = { ...store.leads };
  const crm = { ...store.crm };
  const base = { ...meta.base };
  const tasks = tasksOf(meta, store).map((t) => ({ ...t }));
  const fresh = [];
  let added = 0;
  for (const [id, lead] of Object.entries(incoming.leads)) {
    if (leads[id]) continue;
    leads[id] = lead;
    fresh.push(id);
    added++;
    if (incoming.crm[id]) {
      crm[id] = incoming.crm[id];
      base[id] = incoming.crm[id];
    }
  }
  if (fresh.length) tasks.push({ ...taskOfFile(file, Math.max(0, ...tasks.map((t) => t.no)) + 1), ids: fresh });
  return { store: { ...store, leads, crm }, meta: { ...meta, base, tasks, title: String(file.title ?? meta.title) }, added };
}

/** Leads whose notes differ from what was last sent (or what they were given). */
function changedIds(store, meta) {
  return Object.keys(store.leads).filter((id) => !same(store.crm[id], meta.sent[id] ?? meta.base[id]));
}
/** Leads whose notes differ from what they were given. */
export const updatedCount = (store, meta) =>
  Object.keys(store.leads).filter((id) => !same(store.crm[id], meta.base[id])).length;
/** Leads changed since the last time a report was sent. */
export const unsentCount = (store, meta) => changedIds(store, meta).length;

const tracked = (c = {}) => ({ ...Object.fromEntries(Object.keys(TRACKED).map((k) => [k, c[k] ?? TRACKED[k]])), ...(c.edit ? { edit: c.edit } : {}) });

/** The intern's side: everything done since the assignment, as one file. */
export function makeReport(store, meta, now = new Date()) {
  const updates = {};
  const base = {};
  const previous = {};
  for (const id of Object.keys(store.leads)) {
    if (same(store.crm[id], meta.base[id])) continue;
    updates[id] = { ...tracked(store.crm[id]), ...(store.crm[id]?.reviewCount ? { reviewCount: store.crm[id].reviewCount } : {}), at: store.crm[id]?.at ?? now.toISOString() };
    base[id] = tracked(meta.base[id]);
    if (meta.sent[id]) previous[id] = tracked(meta.sent[id]);
  }
  const newLeads = Object.values(store.leads).filter((l) => l.id.startsWith("new-"));
  const where = taskIdOf(meta, store);
  const taskOf = Object.fromEntries([...Object.keys(updates), ...newLeads.map((l) => l.id)].map((id) => [id, where[id]]));
  const tasks = tasksOf(meta, store).map(({ id, no, name }) => ({ id, no, name }));
  return {
    type: "report", version: 1, assignmentId: meta.id, intern: meta.intern, title: meta.title,
    startedAt: meta.createdAt, createdAt: now.toISOString(), updates, base, previous, newLeads, tasks, taskOf,
  };
}

/** What the intern's browser should remember after a report is sent. */
export const sentSnapshot = (store, meta) => ({ ...meta.sent, ...Object.fromEntries(changedIds(store, meta).map((id) => [id, tracked(store.crm[id])])) });

const view = (c = {}) => tracked(c);

/**
 * The admin's side: what a report would change, before anything is added.
 * Each row is one lead. conflict: the admin changed it since the assignment. same: already there.
 */
export function reviewReport(store, report) {
  const taskName = new Map((report.tasks ?? []).map((t) => [t.id, taskLabel({ no: Number.isInteger(t.no) ? t.no : 1, name: typeof t.name === "string" ? t.name.slice(0, 60) : "" })]));
  const newById = new Map((report.newLeads ?? []).filter((l) => l && typeof l.id === "string").map((l) => [l.id, l]));
  const ids = new Set([...Object.keys(report.updates), ...newById.keys()]);
  const rows = [];
  for (const id of ids) {
    const isNew = !store.leads[id] && newById.has(id) && id.startsWith("new-");
    const lead = store.leads[id] ?? (isNew ? newById.get(id) : null);
    const after = cleanUpdate(report.updates[id]);
    const now = store.crm[id] ?? {};
    const known = Boolean(lead);
    const alreadyThere = known && same(now, { ...now, ...after });
    const untouched = known && !isNew && (same(now, report.base?.[id]) || same(now, report.previous?.[id]));
    rows.push({
      id, isNew, known, same: alreadyThere && !isNew, task: taskName.get(report.taskOf?.[id]) ?? "",
      conflict: known && !isNew && !alreadyThere && !untouched,
      name: String(lead?.name ?? id), phone: String(lead?.phone ?? ""), area: String(lead?.area ?? ""),
      before: view(now), after: { ...view(now), ...after }, edit: after.edit ?? null, at: after.at ?? "",
    });
  }
  const live = rows.filter((r) => r.known && !r.same);
  const byStatus = {};
  let tries = 0;
  for (const r of live) {
    if (r.after.status !== r.before.status) byStatus[r.after.status] = (byStatus[r.after.status] ?? 0) + 1;
    tries += Math.max(0, r.after.attempts - r.before.attempts);
  }
  const stamps = rows.map((r) => r.at).filter(Boolean).sort();
  return {
    rows,
    stats: {
      changed: live.length, alreadyThere: rows.filter((r) => r.same).length, unknown: rows.filter((r) => !r.known).length,
      conflicts: live.filter((r) => r.conflict).length, newLeads: live.filter((r) => r.isNew).length,
      remarks: live.filter((r) => r.after.notes && r.after.notes !== r.before.notes).length,
      edits: live.filter((r) => r.edit).length, tries, byStatus, lastAt: stamps.at(-1) ?? "",
    },
  };
}

/** A dashboard backup (not an intern file): the whole store of someone who used the full dashboard. */
export const isBackup = (f) => Boolean(f) && !Array.isArray(f) && !f.type && typeof f.leads === "object" && f.leads !== null && typeof f.crm === "object" && f.crm !== null;

/**
 * The admin's side: a backup from a student who worked in the full dashboard, shaped like an intern report so the same
 * review applies. There is no starting point to compare with, so a lead the admin also changed shows as a conflict.
 * removedIds are the leads she deleted that the admin still has.
 */
export function reportFromBackup(store, backup, name = "", now = new Date()) {
  const updates = {};
  for (const [id, c] of Object.entries(backup.crm)) {
    if (!store.leads[id] && !(id.startsWith("new-") && backup.leads[id])) continue;
    updates[id] = cleanUpdate(c);
  }
  const newLeads = Object.values(backup.leads).filter((l) => l && typeof l.id === "string" && l.id.startsWith("new-") && !store.leads[l.id]);
  const removedIds = Object.keys(backup.removed ?? {}).filter((id) => store.leads[id] && !id.startsWith("new-"));
  const who = String(name).trim().slice(0, 40) || "Backup";
  return {
    type: "report", version: 1, assignmentId: `backup-${now.getTime().toString(36)}`, intern: who, title: `Full backup from ${who}`,
    startedAt: "", createdAt: now.toISOString(), updates, base: {}, previous: {}, newLeads, tasks: [], taskOf: {}, removedIds,
  };
}

/** The admin's side: deletes the leads a backup's owner deleted. */
export function applyRemovals(store, ids) {
  let next = store;
  for (const id of ids) {
    if (!next.leads[id]) continue;
    const leads = { ...next.leads };
    const crm = { ...next.crm };
    delete leads[id];
    delete crm[id];
    next = { ...next, leads, crm, removed: { ...next.removed, [id]: true } };
  }
  return next;
}

/** The admin's side: adds the ticked leads of a report to the data. */
export function applyReport(store, report, accepted) {
  let next = store;
  const fresh = (report.newLeads ?? []).filter((l) => l && accepted.has(l.id) && l.id.startsWith("new-") && !store.leads[l.id]);
  if (fresh.length) next = { ...next, ...mergeLeads(next, fresh) };
  const crm = { ...next.crm };
  for (const id of accepted) {
    if (!next.leads[id] || !report.updates[id]) continue;
    crm[id] = { ...(crm[id] ?? {}), ...cleanUpdate(report.updates[id]) };
  }
  return { ...next, crm };
}
