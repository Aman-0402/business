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
export function makeAssignment(store, ids, internName, title, now = new Date()) {
  const leads = {};
  const crm = {};
  for (const id of ids) {
    if (!store.leads[id]) continue;
    leads[id] = store.leads[id];
    if (store.crm[id]) crm[id] = store.crm[id];
  }
  return {
    type: "assignment", version: 1, id: `${slug(internName)}-${now.getTime().toString(36)}`,
    intern: String(internName).trim(), title, createdAt: now.toISOString(), leads, crm,
  };
}

/** The intern's side: the store and the remembered facts for a freshly opened assignment. */
export function startAssignment(file) {
  const store = { ...EMPTY, ...mergeLeads(EMPTY, Object.values(file.leads)), removed: {} };
  const crm = {};
  for (const id of Object.keys(store.leads)) if (file.crm?.[id]) crm[id] = cleanUpdate(file.crm[id]);
  return {
    store: { leads: store.leads, crm, removed: {} },
    meta: { id: String(file.id), intern: String(file.intern ?? ""), title: String(file.title ?? ""), createdAt: String(file.createdAt ?? ""), base: crm, sent: {} },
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
  let added = 0;
  for (const [id, lead] of Object.entries(incoming.leads)) {
    if (leads[id]) continue;
    leads[id] = lead;
    added++;
    if (incoming.crm[id]) {
      crm[id] = incoming.crm[id];
      base[id] = incoming.crm[id];
    }
  }
  return { store: { ...store, leads, crm }, meta: { ...meta, base, title: String(file.title ?? meta.title) }, added };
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
  return {
    type: "report", version: 1, assignmentId: meta.id, intern: meta.intern, title: meta.title,
    startedAt: meta.createdAt, createdAt: now.toISOString(), updates, base, previous, newLeads,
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
      id, isNew, known, same: alreadyThere && !isNew,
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
