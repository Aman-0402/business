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

export const STATUS_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  interested: "Interested",
  "not interested": "Not interested",
  won: "Won",
  "do not contact": "Do not contact",
};

export type Filter = {
  search: string; category: string; district: string; area: string; website: string; status: string; due: boolean;
};

export const NO_FILTER: Filter = { search: "", category: "", district: "", area: "", website: "", status: "", due: false };
