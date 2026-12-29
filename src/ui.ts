export const CATEGORY_LABELS: Record<string, string> = {
  coaching: "Coaching and schools",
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
  ["Health and wellness", ["clinics", "pharmacy", "fitness", "salon"]],
  ["Hotels, food and events", ["hotels", "events", "photo", "travel"]],
  ["Retail and vehicles", ["shops", "vehicles", "homesupply"]],
  ["Business and property", ["printing", "property", "professionals", "industry"]],
];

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
  "wrong number": "Wrong number",
  closed: "Closed down",
  "do not contact": "Do not contact",
};

/** Sidebar groups of statuses. The last two start closed. */
export const STATUS_GROUPS: [title: string, keys: string[], collapsed: boolean][] = [
  ["Calling", ["new", "no answer", "call later", "contacted"], false],
  ["Selling", ["interested", "meeting set", "demo sent", "proposal sent"], false],
  ["After the sale", ["won", "building", "delivered", "paid"], true],
  ["Closed out", ["not interested", "wrong number", "closed", "do not contact"], true],
];

export const PHONE_LABELS: Record<string, string> = {
  mobile: "Has mobile (WhatsApp)", phone: "Has any phone", none: "No phone",
};
export const RATING_LABELS: Record<string, string> = { "4": "4.0 and up", "4.5": "4.5 and up" };

/** Places the scraper covers, so they show in lists before any lead is saved. */
export const PLANNED: { state: string; districts: string[] }[] = [
  { state: "Jharkhand", districts: ["Bokaro", "Dhanbad", "Ranchi"] },
  { state: "Rajasthan", districts: ["Bhiwadi", "Alwar"] },
  { state: "Uttar Pradesh", districts: ["Kanpur", "Lucknow", "Prayagraj"] },
  { state: "Gujarat", districts: ["Vadodara", "Surat"] },
];

export type Filter = {
  search: string; category: string; state: string; district: string; area: string; phone: string; rating: string; website: string; status: string; due: boolean; starred: boolean; type: string;
};

/** A file name part that says what the filters keep, like "kanpur-naubasta-clinics-no-website". */
export function exportName(f: Filter): string {
  const parts = [
    f.state, f.district, f.area, f.category && (CATEGORY_LABELS[f.category] ?? f.category),
    f.type === "~food" ? "food" : f.type,
    f.website && (f.website === "none" ? "no-website" : `website-${f.website}`),
    f.phone && `phone-${f.phone}`, f.rating && `rating-${f.rating}`,
    f.status && (STATUS_LABELS[f.status] ?? f.status), f.due && "due", f.starred && "starred",
    f.search && `search-${f.search}`,
  ];
  const slug = parts.filter(Boolean).join("-").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80).replace(/-$/, "");
  return slug || "filtered";
}

export const NO_FILTER: Filter = { search: "", category: "", state: "", district: "", area: "", phone: "", rating: "", website: "", status: "", due: false, starred: false, type: "" };
