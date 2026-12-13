export const CATEGORY_LABELS: Record<string, string> = {
  coaching: "Coaching and schools",
  clinics: "Clinics and hospitals",
  hotels: "Hotels and events",
  shops: "Shops and showrooms",
};

export const STATUS_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  interested: "Interested",
  "not interested": "Not interested",
  won: "Won",
  "do not contact": "Do not contact",
};

export type Filter = {
  search: string; category: string; area: string; website: string; status: string; due: boolean;
};

export const NO_FILTER: Filter = { search: "", category: "", area: "", website: "", status: "", due: false };
