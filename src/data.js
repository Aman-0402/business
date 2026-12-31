// Browser-side data: import leads, keep call status and notes, filter, export.

import { planFor } from "./plans.js";
import { betterArea } from "./areas.js";
import { inLanguage, messageFor, upRuleFor } from "./messages.js";

export const STATUSES = [
  "new", "no answer", "call later", "contacted",
  "interested", "meeting set", "demo sent", "proposal sent",
  "won", "building", "delivered", "paid",
  "not interested", "no need", "no number", "wrong number", "closed", "do not contact",
];
/** Leads to leave alone: no call, no message. */
export const UNREACHABLE = ["do not contact", "wrong number", "closed"];
/** Nothing left to follow up. */
const FINISHED = ["won", "paid", "not interested", "no need", "no number", ...UNREACHABLE];
export const WEBSITE = { none: "No website", social: "Social page only", website: "Has website" };
export { DEFAULT_MESSAGE } from "./messages.js";

export const EMPTY = { leads: {}, crm: {}, removed: {} };

const TEXT = [
  "id", "name", "category", "type", "state", "district", "area", "address", "phone", "mobile", "website",
  "websiteStatus", "sourceUrl", "collectedAt",
];

/** Forces imported values into the shapes the dashboard renders. */
function clean(lead) {
  const out = Object.fromEntries(TEXT.map((k) => [k, String(lead[k] ?? "")]));
  if (!(out.websiteStatus in WEBSITE)) out.websiteStatus = "none";
  out.state ||= "Jharkhand"; // saved before states and districts existed
  out.district ||= "Bokaro";
  out.area = betterArea(out.area, out.district, out.address);
  out.rating = Number(lead.rating) || null;
  out.reviews = Number(lead.reviews) || null;
  return out;
}

/** Adds or refreshes leads by id. Deleted leads stay deleted. */
export function mergeLeads(store, incoming) {
  const leads = { ...store.leads };
  const removed = store.removed ?? {};
  for (const lead of incoming) {
    if (lead && typeof lead.id === "string" && typeof lead.name === "string" && !removed[lead.id]) {
      leads[lead.id] = clean(lead);
    }
  }
  return { leads, crm: store.crm, removed };
}

/** Accepts the scraper's leads.json (an array) or a dashboard backup. */
export function importInto(store, file) {
  if (Array.isArray(file)) return mergeLeads(store, file);
  if (!file || typeof file.leads !== "object" || !file.leads) throw new Error("unknown file");
  const removed = { ...store.removed, ...file.removed };
  const merged = mergeLeads({ ...store, removed }, Object.values(file.leads));
  for (const id of Object.keys(removed)) delete merged.leads[id];
  return { leads: merged.leads, crm: { ...store.crm, ...file.crm }, removed };
}

/** How many leads an import added, and how many saved ones it changed. */
export function countChanges(before, after) {
  let added = 0;
  let updated = 0;
  for (const [id, lead] of Object.entries(after.leads)) {
    const old = before.leads[id];
    if (!old) added++;
    else if (Object.keys(lead).some((k) => lead[k] !== old[k])) updated++;
  }
  return { added, updated };
}

/** Applies one change (status, follow-up date) to the notes of many leads at once. */
export function bulkChange(crm, ids, change) {
  const next = { ...crm };
  for (const id of ids) {
    const old = next[id] ?? {};
    // Each Did not pick up is one more try.
    const tries = change.status === "no answer" ? { attempts: (old.attempts ?? 0) + 1 } : {};
    next[id] = { ...old, ...change, ...tries };
  }
  return next;
}

/** A date some days from now as YYYY-MM-DD in local time. */
export function addDays(days, from = new Date()) {
  const day = new Date(from);
  day.setDate(day.getDate() + days);
  return day.toLocaleDateString("en-CA");
}

/** Per district, how many leads an import added and how many saved ones it changed. */
export function countByDistrict(before, after) {
  const out = {};
  for (const [id, lead] of Object.entries(after.leads)) {
    const old = before.leads[id];
    const kind = !old ? "added" : Object.keys(lead).some((k) => lead[k] !== old[k]) ? "updated" : "";
    if (!kind) continue;
    out[lead.district] ??= { added: 0, updated: 0 };
    out[lead.district][kind]++;
  }
  return out;
}

/** The leads of one district in the scraper's file format, so Update data can load them again. */
export const districtFile = (store, district) =>
  Object.values(store.leads).filter((l) => l.district === district);

export function removeLead(store, id) {
  const leads = { ...store.leads };
  const crm = { ...store.crm };
  delete leads[id];
  delete crm[id];
  return { leads, crm, removed: { ...store.removed, [id]: true } };
}

/** Today as YYYY-MM-DD in local time. */
export const today = () => new Date().toLocaleDateString("en-CA");

export const isDue = (row, day = today()) =>
  Boolean(row.followUp) && row.followUp <= day && !FINISHED.includes(row.status);

/** Which kind of website an address is: none, a social page, or the business's own. */
export function siteStatus(url) {
  const text = String(url ?? "").trim();
  if (!text) return "none";
  return /facebook|instagram|justdial|youtube|linktr\.ee|wa\.me|twitter\.com|x\.com|sulekha|indiamart/i.test(text) ? "social" : "website";
}

/** A lead with the details someone corrected by hand (name, phone, website, address) laid over it. */
function applyEdit(lead, edit) {
  const out = { ...lead, ...edit };
  if ("website" in edit) out.websiteStatus = siteStatus(edit.website);
  return out;
}

/** The Category filter can hold several categories, joined with this. */
export const CAT_SEP = "|";
// Before the clinics and pharmacy categories were regrouped, saved views and filters held these keys.
const LEGACY_CATEGORY = { clinics: "medical", pharmacy: "medical" };
/** True when a lead's category is one of the chosen ones (several joined with CAT_SEP), or when none is chosen. */
export const inCategories = (chosen, key) => !chosen || chosen.split(CAT_SEP).some((c) => (LEGACY_CATEGORY[c] ?? c) === key);

const OPTICAL = /optic|eyewear|eye ?glass|spectacle|contact lens|sunglass/i;
/**
 * The category the dashboard filters by. Clinics, hospitals, vets and chemists are one group, medical. Opticians (specs, eyewear)
 * are their own. The scraper's own category stays on the row as kind, because the WhatsApp text and the sample plans follow it.
 */
export const groupOf = (l) => (l.category === "clinics" || l.category === "pharmacy" ? (OPTICAL.test(`${l.type ?? ""} ${l.name ?? ""}`) ? "optical" : "medical") : l.category);

export function toRows(store) {
  return Object.values(store.leads).map((base) => {
    const l = store.crm[base.id]?.edit ? applyEdit(base, store.crm[base.id].edit) : base;
    return {
    ...l,
    kind: l.category,
    category: groupOf(l),
    state: l.state || "Jharkhand",
    district: l.district || "Bokaro",
    area: betterArea(l.area, l.district || "Bokaro", l.address),
    status: store.crm[l.id]?.status ?? "new",
    notes: store.crm[l.id]?.notes ?? "",
    followUp: store.crm[l.id]?.followUp ?? "",
    starred: Boolean(store.crm[l.id]?.starred),
    attempts: store.crm[l.id]?.attempts ?? 0,
    // A number typed by hand wins over the scraped one.
    reviewCount: store.crm[l.id]?.reviewCount || String(l.reviews ?? ""),
    edit: store.crm[l.id]?.edit ?? {},
    at: store.crm[l.id]?.at ?? "",
    // The demo site that fits this business (a key from plans.js), or "" when none does yet.
    demo: planFor(l)?.key ?? "",
    };
  });
}

const RANK = { none: 0, social: 1, website: 2 };

// Typed in by hand, so a lead without a count sorts after one with zero.
const reviews = (row) => (/^\d+$/.test(row.reviewCount) ? Number(row.reviewCount) : -1);

const SORTS = {
  reviews: (a, b) => reviews(b) - reviews(a) || SORTS.best(a, b),
  best: (a, b) => RANK[a.websiteStatus] - RANK[b.websiteStatus] || (b.rating ?? 0) - (a.rating ?? 0),
  name: (a, b) => a.name.localeCompare(b.name),
  area: (a, b) => a.area.localeCompare(b.area, "en", { numeric: true }) || a.name.localeCompare(b.name),
  followUp: (a, b) => (a.followUp || "9999").localeCompare(b.followUp || "9999"),
};

/** Google's business type text for a restaurant, cafe, sweet shop and the like. Not an internet cafe. */
const FOOD = /restaurant|caf[eé]|dhaba|bakery|sweet|biryani|pizza|fast food|eatery|canteen|juice|ice cream|food|snack|tiffin|\btea\b|\bmess\b/i;
export const isFood = (type) => FOOD.test(type) && !/internet|cyber/i.test(type);
/** The Type filter value that means every food business. */
export const FOOD_TYPE = "~food";
/** The Area filter can hold several areas, joined with this. */
export const AREA_SEP = "|";

export function selectRows(rows, { search = "", category = "", state = "", district = "", area = "", phone = "", rating = "", website = "", status = "", due = false, starred = false, type = "", demo = "" }, sort = "best") {
  const q = search.trim().toLowerCase();
  return rows
    .filter((r) =>
      (!q || `${r.name} ${r.address} ${r.phone} ${r.notes}`.toLowerCase().includes(q)) &&
      inCategories(category, r.category) &&
      (!state || r.state === state) &&
      (!district || r.district === district) &&
      (!phone || (phone === "none" ? !r.phone : Boolean(r[phone]))) &&
      (!rating || (r.rating ?? 0) >= Number(rating)) &&
      (!area || area.split(AREA_SEP).includes(r.area)) &&
      (!website || (website === "gap" ? r.websiteStatus !== "website" : r.websiteStatus === website)) &&
      (!status || r.status === status) &&
      (!due || isDue(r)) &&
      (!starred || r.starred) &&
      (!demo || (demo === "none" ? !r.demo : r.demo === demo)) &&
      (!type || (type === FOOD_TYPE ? isFood(r.type) : r.type === type)))
    .sort(SORTS[sort] ?? SORTS.best);
}

/** The text for one lead with {name} and {district} filled in, ready to copy into WhatsApp. */
export const filledMessage = (row, template, lang = "both") =>
  inLanguage(messageFor(row, template), lang).replaceAll("{up_en}", () => upRuleFor(row, "en")).replaceAll("{up_hi}", () => upRuleFor(row, "hi")).replaceAll("{name}", () => row.name).replaceAll("{district}", () => row.district).replaceAll(", {state}", () => (row.state ? `, ${row.state}` : ""));

export const whatsappUrl = (row, template, lang = "both") =>
  `https://wa.me/91${row.mobile.replace(/\D/g, "")}?text=${encodeURIComponent(filledMessage(row, template, lang))}`;

export const directionsUrl = (row) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${row.name}, ${row.address}`)}`;

export const COLUMNS = [
  "name", "category", "type", "state", "district", "area", "address", "phone", "mobile", "website",
  "websiteStatus", "rating", "reviewCount", "status", "starred", "attempts", "followUp", "notes",
];

function cell(value) {
  let text = String(value ?? "");
  // Stop spreadsheet apps from running scraped text as a formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

/** One cell of an export. Yes and no and zero read better than true, false and 0. */
export function exportValue(row, column) {
  if (column === "starred") return row.starred ? "yes" : "";
  if (column === "attempts") return row.attempts || "";
  return row[column] ?? "";
}

/** The leads as plain objects with the same fields as the CSV, under the company's name and site. */
export function toJson(rows, brand) {
  const leads = rows.map((r) => Object.fromEntries(COLUMNS.map((c) => [c, exportValue(r, c)])));
  return JSON.stringify({ ...(brand ? { preparedBy: brand.name, website: brand.site } : {}), count: leads.length, leads }, null, 2);
}

/** @param brand a first line naming the company and its website, then a blank line. */
export function toCsv(rows, brand) {
  return [...(brand ? [[`Prepared by ${brand.name}`, brand.site], []] : []), COLUMNS, ...rows.map((r) => COLUMNS.map((c) => exportValue(r, c)))]
    .map((row) => row.map(cell).join(","))
    .join("\r\n");
}
