export const CATEGORY_LABELS: Record<string, string> = {
  coaching: "Coaching and schools",
  medical: "Clinics, hospitals, vets and pharmacies",
  optical: "Opticals and eye care",
  clinics: "Clinics and hospitals",
  hotels: "Hotels and events",
  shops: "Shops and showrooms",
  printing: "Printing and signage",
  events: "Event services",
  photo: "Photo and video",
  travel: "Travel and transport",
  salon: "Salon and spa",
  fitness: "Gym and fitness",
  vehicles: "Vehicles",
  pharmacy: "Pharmacy, optical and pets",
  property: "Property and interiors",
  homesupply: "Home supplies",
  professionals: "Professional services",
  industry: "Industry and suppliers",
};

/** Sidebar groups for the many categories. A category not listed lands in "Other". */
export const CATEGORY_GROUPS: [title: string, keys: string[]][] = [
  ["Education", ["coaching"]],
  ["Health and wellness", ["medical", "optical", "fitness", "salon"]],
  ["Hotels, food and events", ["hotels", "events", "photo", "travel"]],
  ["Retail and vehicles", ["shops", "vehicles", "homesupply"]],
  ["Business and property", ["printing", "property", "professionals", "industry"]],
];

/** One or several chosen categories as words, like "Clinics, hospitals, vets and pharmacies + Opticals and eye care". */
export const categoryText = (chosen: string) => chosen.split("|").map((c) => CATEGORY_LABELS[c] ?? c).join(" + ");

export const STATUS_LABELS: Record<string, string> = {
  new: "New",
  "no answer": "Did not pick up",
  "call later": "Call later",
  contacted: "Contacted",
  interested: "Interested",
  "meeting set": "Meeting set",
  "demo sent": "Demo sent",
  "proposal sent": "Proposal sent",
  won: "Won",
  building: "Building",
  delivered: "Delivered",
  paid: "Paid",
  "not interested": "Not interested",
  "no need": "They don't deserve the website",
  "no number": "Number not available",
  "wrong number": "Wrong number",
  closed: "Closed down",
  "do not contact": "Do not contact",
};

/** Sidebar groups of statuses. The last two start closed. */
export const STATUS_GROUPS: [title: string, keys: string[], collapsed: boolean][] = [
  ["Calling", ["new", "no answer", "call later", "contacted"], false],
  ["Selling", ["interested", "meeting set", "demo sent", "proposal sent"], false],
  ["After the sale", ["won", "building", "delivered", "paid"], true],
  ["Closed out", ["not interested", "no need", "no number", "wrong number", "closed", "do not contact"], true],
];

export const PHONE_LABELS: Record<string, string> = {
  mobile: "Has mobile (WhatsApp)", phone: "Has any phone", none: "No phone",
};
export const RATING_LABELS: Record<string, string> = { "4": "4.0 and up", "4.5": "4.5 and up" };

/** Places the scraper covers, so they show in lists before any lead is saved. */
export const PLANNED: { state: string; districts: string[] }[] = [
  { state: "Jharkhand", districts: ["Bokaro", "Dhanbad", "Ranchi"] },
  { state: "Rajasthan", districts: ["Bhiwadi", "Alwar"] },
  { state: "Uttar Pradesh", districts: ["Kanpur", "Lucknow", "Prayagraj", "Unnao", "Kanpur Dehat", "Barabanki", "Raebareli", "Sitapur", "Hardoi", "Fatehpur", "Kannauj", "Farrukhabad", "Etawah", "Auraiya", "Lakhimpur Kheri", "Sultanpur", "Amethi", "Varanasi", "Agra", "Meerut", "Ghaziabad", "Noida", "Gorakhpur", "Bareilly", "Aligarh", "Moradabad", "Jhansi", "Mathura", "Saharanpur", "Muzaffarnagar", "Firozabad", "Ayodhya", "Shahjahanpur", "Bahraich"] },
  { state: "Gujarat", districts: ["Vadodara", "Surat"] },
];

export type Filter = {
  search: string; category: string; state: string; district: string; area: string; phone: string; rating: string; website: string; status: string; due: boolean; starred: boolean; type: string; demo: string;
};

/** A file name part that says what the filters keep, like "kanpur-naubasta-clinics-no-website". */
const WEBSITE_WORDS: Record<string, string> = { none: "No website", social: "Social page only", website: "Has website" };

export function filterParts(f: Filter): string[] {
  return [
    f.state, f.district, f.area.split("|").join(" + "), f.category && categoryText(f.category),
    f.type === "~food" ? "food" : f.type,
    f.website && (WEBSITE_WORDS[f.website] ?? f.website),
    f.phone && (PHONE_LABELS[f.phone] ?? f.phone), f.rating && `Rating ${RATING_LABELS[f.rating] ?? f.rating}`,
    f.status && (STATUS_LABELS[f.status] ?? f.status), f.due && "Follow-ups due", f.starred && "Starred",
    f.search && `Search ${f.search}`,
  ].filter(Boolean) as string[];
}

/** The same filters in words, like "Kanpur, Naubasta, Clinics and hospitals". */
export const filterTitle = (f: Filter) => filterParts(f).join(", ") || "All leads";

export function exportName(f: Filter): string {
  const slug = filterParts(f).join("-").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80).replace(/-$/, "");
  return slug || "filtered";
}

export const NO_FILTER: Filter = { search: "", category: "", state: "", district: "", area: "", phone: "", rating: "", website: "", status: "", due: false, starred: false, type: "", demo: "" };

/** The main screens of the dashboard. */
export type Screen = "today" | "leads" | "data" | "reports" | "duplicates" | "interns" | "dashboard";
