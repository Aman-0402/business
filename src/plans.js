// The website plan PDFs: one per kind of business, made and hosted by the freelancer site
// (https://aman-0402.github.io/freelancer/pdf/packages/). They carry the logo, a watermark and the prices.
// This file picks the right one for a lead and builds the WhatsApp text that goes with it.

export const PLAN_BASE = "https://aman-0402.github.io/freelancer/pdf/packages/";
const SITE = "https://aman-0402.github.io/";

// key is the start of the file name (<key>-website-plans.pdf). demo is the sample site's repository.
// words are matched (short ones as whole words) against the lead's Google business type, then its name. not rules a plan out. First plan to match wins, so the specific ones come first.
export const PLANS = [
  { key: "dental-clinic", label: "Dental clinic", demo: "Muskaan", words: ["dent", "orthodont"] },
  { key: "bone-and-joint-clinic", label: "Bone and joint clinic", demo: "Rahat", words: ["ortho", "bone", "joint", "physio", "spine"] },
  { key: "opticians", label: "Opticians", demo: "Drishti", words: ["optic", "eyewear", "spectacle", "eye care", "eye clinic", "lens"] },
  { key: "clinic", label: "Clinic", demo: "CareUHere", words: ["clinic", "hospital", "doctor", "medical", "nursing", "diagnostic", "pathology", "homeopath", "ayurved", "pharmac", "chemist", "health", "dermatolog", "pediatric", "gynaec", "physician", "surgeon"] },
  { key: "preschool", label: "Preschool", demo: "Kilkari", words: ["preschool", "pre school", "play school", "playschool", "nursery", "kindergarten", "day care", "daycare", "creche"] },
  { key: "coaching", label: "Coaching", demo: "PadhaiPoint", words: ["coaching", "tuition", "classes", "institute", "academy", "education", "training", "tutor", "study", "school", "computer centre", "computer center"] },
  { key: "gym", label: "Gym", demo: "FitAkhada", words: ["gym", "fitness", "yoga", "crossfit", "zumba", "pilates", "health club"] },
  { key: "salon", label: "Salon", demo: "Nikhaar", words: ["salon", "spa", "beauty", "barber", "parlour", "parlor", "makeup", "hair", "unisex", "mehndi"] },
  { key: "pizza-shop", label: "Pizza shop", demo: "YumPizza", words: ["pizza"] },
  { key: "bakery", label: "Bakery", demo: "Mithaas", words: ["bakery", "cake", "sweet", "confection", "mithai", "patisserie", "dessert", "ice cream"] },
  { key: "restaurant", label: "Restaurant", demo: "SwaadGhar", not: ["internet"], words: ["restaurant", "cafe", "dhaba", "biryani", "food", "kitchen", "caterer", "catering", "tiffin", "juice"] },
  { key: "homestay", label: "Homestay", demo: "Vishram", words: ["homestay", "guest house", "guesthouse", "lodge", "lodging", "resort", "hotel", "inn", "dharamshala", "bed and breakfast"] },
  { key: "interior-design", label: "Interior design", demo: "Naksha", words: ["interior", "furniture", "architect", "modular", "carpent"] },
  { key: "wedding-planner", label: "Wedding planner", demo: "SaatPhere", words: ["wedding", "marriage", "matrimon", "bridal"] },
  { key: "event-decoration", label: "Event decoration", demo: "AanganUtsav", words: ["event", "decor", "tent", "banquet", "party", "hall", "dj ", "sound", "flower"] },
  { key: "photo-studio", label: "Photo studio", demo: "Kshan", words: ["photo", "video", "studio", "album"] },
  { key: "vehicle-rental", label: "Vehicle rental", demo: "WheeloRide", words: ["rent a car", "car rental", "bike rental", "vehicle rental", "scooter rental", "self drive", "rental"] },
  { key: "taxi", label: "Taxi", demo: "SafarSathi", words: ["taxi", "cab", "tour", "travel", "transport", "ticket", "yatra", "bus"] },
  { key: "car-and-bike-service", label: "Car and bike service", demo: "Ustaad", words: ["car repair", "bike repair", "garage", "workshop", "service centre", "service center", "mechanic", "car wash", "tyre", "tire", "auto", "motor", "two wheeler", "showroom", "dealer"] },
  { key: "real-estate", label: "Real estate", demo: "Aashiyana", words: ["real estate", "property", "builder", "developer", "estate", "construction", "realty", "plot", "apartment"] },
  { key: "jewellery", label: "Jewellery", demo: "Nagina", words: ["jewel", "gold", "silver", "ornament", "diamond"] },
  { key: "watch-shop", label: "Watch shop", demo: "Lamha", words: ["watch", "clock"] },
  { key: "boutique", label: "Boutique", demo: "Rangrez", words: ["boutique", "tailor", "cloth", "garment", "saree", "fashion", "textile", "apparel", "readymade", "ethnic", "lehenga", "wear"] },
  { key: "print-shop", label: "Print shop", demo: "Chhapai", words: ["print", "xerox", "flex", "stationer", "photocopy", "banner", "offset"] },
  { key: "general", label: "General (any business)", demo: "freelancer/work", words: [] },
];

/** Plans for categories where nothing in the type matched. Categories not listed here have to be chosen by hand. */
const BY_CATEGORY = {
  coaching: "coaching", clinics: "clinic", hotels: "restaurant", printing: "print-shop", events: "event-decoration",
  photo: "photo-studio", travel: "taxi", salon: "salon", fitness: "gym", vehicles: "car-and-bike-service",
  pharmacy: "opticians", property: "real-estate",
};

const lower = (text) => ` ${String(text ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ")} `;

/** The plan that suits a lead, or undefined when nothing fits and it has to be chosen by hand. */
export function planFor(row) {
  for (const field of [row.type, row.name]) {
    const text = lower(field);
    if (!text.trim()) continue;
    const hit = PLANS.find((p) => !p.not?.some((n) => text.includes(n)) && p.words.some((w) => text.includes(w.length <= 3 ? ` ${w} ` : w)));
    if (hit) return hit;
  }
  const key = BY_CATEGORY[row.category];
  return key ? PLANS.find((p) => p.key === key) : undefined;
}

export const planByKey = (key) => PLANS.find((p) => p.key === key);
export const planUrl = (plan) => `${PLAN_BASE}${plan.key}-website-plans.pdf`;
export const demoUrl = (plan) => `${SITE}${plan.demo}/`;
export const planFileName = (plan) => `${plan.label.replace(/[^A-Za-z0-9]+/g, "-")}-website-plans.pdf`;

/**
 * The WhatsApp text that goes with a plan, ready to copy: *bold*, _italic_, links on their own lines.
 * The general plan links the list of sample sites; every other plan links its own live sample.
 */
export const planMessage = (row, plan) => {
  const general = plan.key === "general";
  return (
    `Namaste \u{1F64F}\n\n` +
    `I am *Aman Raj* from *ARX Infotech*. Here are the website plans for *${row.name}*:\n\n` +
    `\u{1F4C4} *Plans and prices (PDF)*\n${planUrl(plan)}\n\n` +
    `\u{1F310} *${general ? "Sample websites for 24 kinds of business" : "Live sample website"}*\n${demoUrl(plan)}\n\n` +
    `\u2022 Plans from *\u20B95,000*, ready in about 4 days\n` +
    `\u2022 Hosting included, free support after delivery\n` +
    `\u2022 Price is _negotiable_\n\n` +
    `_Happy to talk on a call or here on WhatsApp, whenever suits you._\n\n` +
    `- *Aman Raj*, ARX Infotech\narxinfotech.in`
  );
};

export const planWhatsappUrl = (row, plan) =>
  `https://wa.me/91${String(row.mobile).replace(/\D/g, "")}?text=${encodeURIComponent(planMessage(row, plan))}`;
