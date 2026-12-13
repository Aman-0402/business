// Browser-side data: merge scraped leads, keep call status and notes, export.

export const STATUSES = ["new", "contacted", "interested", "not interested", "won", "do not contact"];

export const EMPTY = { leads: {}, crm: {} };

/** Adds or refreshes leads by id. Status and notes live in `crm` and stay untouched. */
export function mergeLeads(store, incoming) {
  const leads = { ...store.leads };
  for (const lead of incoming) {
    if (lead && typeof lead.id === "string" && typeof lead.name === "string") leads[lead.id] = lead;
  }
  return { leads, crm: store.crm };
}

/** Accepts the scraper's leads.json (an array) or a dashboard backup. */
export function importInto(store, file) {
  if (Array.isArray(file)) return mergeLeads(store, file);
  if (!file || typeof file.leads !== "object" || !file.leads) throw new Error("unknown file");
  const merged = mergeLeads(store, Object.values(file.leads));
  return { leads: merged.leads, crm: { ...store.crm, ...file.crm } };
}

const COLUMNS = [
  "name", "category", "type", "area", "address", "phone", "mobile", "website",
  "websiteStatus", "rating", "status", "notes",
];

function cell(value) {
  let text = String(value ?? "");
  // Stop spreadsheet apps from running scraped text as a formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function toCsv(rows) {
  return [COLUMNS, ...rows.map((r) => COLUMNS.map((c) => r[c]))]
    .map((row) => row.map(cell).join(","))
    .join("\r\n");
}
