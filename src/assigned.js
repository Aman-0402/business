// The admin's memory of which leads went to which intern, kept in this browser (names and lead ids only, no lead data).
// It lets the next file for the same intern hold only new leads, and keeps two interns from getting the same lead.

const KEY = "business-leads-assigned";

/** { "Riya Sen": { ids: [...], files: [{ at, count, title }] } } */
export function readAssigned(storage = globalThis.localStorage) {
  try {
    const data = JSON.parse(storage.getItem(KEY) ?? "{}");
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
const find = (assigned, name) => Object.keys(assigned).find((n) => same(n, name));

/** The names used before, most recently used first. */
export const internNames = (assigned) =>
  Object.keys(assigned).sort((a, b) => (assigned[b].files.at(-1)?.at ?? "").localeCompare(assigned[a].files.at(-1)?.at ?? ""));

/** Lead ids already given to this intern. */
export const givenTo = (assigned, name) => new Set(assigned[find(assigned, name) ?? ""]?.ids ?? []);

/** Lead ids given to anyone except this intern. */
export function givenToOthers(assigned, name) {
  const mine = find(assigned, name);
  return new Set(Object.entries(assigned).filter(([n]) => n !== mine).flatMap(([, v]) => v.ids));
}

/** Notes that these leads went to this intern. Returns the new memory. */
export function recordAssigned(assigned, name, ids, title, now = new Date(), taskName = "") {
  const key = find(assigned, name) ?? name.trim();
  const old = assigned[key] ?? { ids: [], files: [] };
  return {
    ...assigned,
    [key]: { ids: [...new Set([...old.ids, ...ids])], files: [...old.files, { at: now.toISOString(), count: ids.length, title, ids, no: old.files.length + 1, taskName }] },
  };
}

export function writeAssigned(assigned, storage = globalThis.localStorage) {
  try { storage.setItem(KEY, JSON.stringify(assigned)); } catch { /* storage full or blocked: the file still works */ }
}

/** Forgets one intern (the files already sent stay with them). */
export function forgetIntern(assigned, name) {
  const key = find(assigned, name);
  const { [key]: _gone, ...rest } = assigned;
  return rest;
}

/** The number the next file for this intern will carry: Task 1, Task 2... */
export const nextTaskNo = (assigned, name) => (assigned[find(assigned, name) ?? ""]?.files.length ?? 0) + 1;
