// The website plan PDFs: one per kind of business, made and hosted by the freelancer site
// (https://aman-0402.github.io/freelancer/pdf/packages/). They carry the logo, a watermark and the prices.
// This file picks the right one for a lead and builds the WhatsApp text that goes with it.

import { DIVIDER, SIGN } from "./messages.js";

export const PLAN_BASE = "https://aman-0402.github.io/freelancer/pdf/packages/";
const SITE = "https://aman-0402.github.io/";

// key is the start of the file name (<key>-website-plans.pdf). demo is the sample site's repository.
// words are matched (short ones as whole words) against the lead's Google business type, then its name. not rules a plan out. First plan to match wins, so the specific ones come first.
export const PLANS = [
  { key: "dental-clinic", label: "Dental clinic", demo: "Muskaan", words: ["dent", "orthodont"] },
  { key: "bone-and-joint-clinic", label: "Bone and joint clinic", demo: "Rahat", words: ["ortho", "bone", "joint", "physio", "spine"] },
  { key: "opticians", label: "Opticians", demo: "Drishti", words: ["optic", "eyewear", "spectacle", "eye care", "eye clinic", "lens"] },
  { key: "medical-store", label: "Medical store", demo: "ArogyaMedico", words: ["pharmac", "chemist", "medical store", "medical shop", "medical hall", "medico", "drug store", "drugstore", "medicine shop", "medicine store", "jan aushadhi", "generic medicine"] },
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
  pharmacy: "medical-store", property: "real-estate",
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
export const demoUrl = (plan) => `${SITE}${plan.demo}/`;

// The four one-page plan sheets (Hindi and English) that are sent to clients. The long per-business PDFs still exist online but are not sent.
export const TIERS = [
  { key: "starter", label: "Starter", price: "₹5,000" },
  { key: "basic", label: "Basic", price: "₹12,000" },
  { key: "business", label: "Business", price: "₹22,000" },
  { key: "premium", label: "Premium", price: "₹35,000+" },
];
export const tierByKey = (key) => TIERS.find((t) => t.key === key);
export const tierUrl = (tier) => `${PLAN_BASE}${tier.key}-plan.pdf`;
/** WhatsApp share images (1080 x 1350) made in the freelancer repo: one card per plan, all plans at a glance, how it works. */
export const IMAGE_BASE = "https://aman-0402.github.io/freelancer/img/share/";
export const imageChoices = (tier) => [
  { key: `plan-${tier.key}`, label: `${tier.label} plan card` },
  { key: "all-plans", label: "All four plans at a glance" },
  { key: "how-it-works", label: "How it works (4 steps)" },
];
export const imageUrl = (key) => `${IMAGE_BASE}${key}.png`;
export const tierFileName = (tier) => `${tier.label}-website-plan.pdf`;

/**
 * The WhatsApp text that goes with a plan, Hindi then English, ready to copy: *bold*, _italic_, links on their own lines.
 * It names all four plans and links the sheet of the plan the owner picked, plus the sample site for this business type.
 */
export const planMessage = (row, plan, tier = tierByKey("basic")) => {
  const general = plan.key === "general";
  const sample = demoUrl(plan);
  return (
    `Namaste *${row.name}* 🙏\n\n` +
    `I am *Aman Raj* from *ARX Infotech*. Here are our website plans for you.\n\n` +
    `🌐 *${general ? "Sample websites for 25 kinds of business" : "See a live sample"}*\n${sample}\n\n` +
    `*1. Starter: ₹5,000*\nUp to 3 pages, ready in about 4 days.\nGood for getting your business online with the basics.\n\n` +
    `*2. Basic: ₹12,000*\nUp to 6 pages, ready in about 6 days.\nGood if you have more services, products or photos to show.\n\n` +
    `*3. Business: ₹22,000*\nUp to 10 pages, ready in about 14 days.\nGood for a growing business that needs a detailed website.\n\n` +
    `*4. Premium: ₹35,000+*\nFull system with bookings and admin, about 25 days.\nGood if you want to take and manage bookings on your website.\n\n` +
    `• Hosting: free on Starter, first year free on other plans\n• Free support for 2 months (6 months on Premium)\n• Domain name cost is extra\n• Payment: 50% to start, 50% on delivery\n\n` +
    `📄 *${tier.label} plan details (PDF)*\n${tierUrl(tier)}\n\n` +
    `_Why a website? Customers search on Google before they visit. A website brings enquiries to your WhatsApp, even when your shop is closed._\n\n` +
    `Which plan suits you? Reply 1, 2, 3 or 4, or we can talk on a call.` +
    DIVIDER +
    `नमस्ते *${row.name}* 🙏\n\n` +
    `मैं *अमन राज* हूँ, *ARX Infotech* से। आपके लिए हमारे वेबसाइट प्लान:\n\n` +
    `🌐 *${general ? "25 तरह के बिज़नेस की सैंपल वेबसाइट" : "लाइव सैंपल देखें"}*\n${sample}\n\n` +
    `*Starter: ₹5,000*\n3 पेज तक, लगभग 4 दिन में तैयार।\nबेसिक चीज़ों के साथ बिज़नेस को ऑनलाइन लाने के लिए अच्छा।\n\n` +
    `*Basic: ₹12,000*\n6 पेज तक, लगभग 6 दिन में तैयार।\nजब दिखाने को ज़्यादा सेवाएं, प्रोडक्ट या फ़ोटो हों।\n\n` +
    `*Business: ₹22,000*\n10 पेज तक, लगभग 14 दिन में तैयार।\nबढ़ते बिज़नेस के लिए, पूरी डिटेल वाली वेबसाइट।\n\n` +
    `*Premium: ₹35,000+*\nबुकिंग और एडमिन वाला पूरा सिस्टम, लगभग 25 दिन।\nजब वेबसाइट पर बुकिंग लेनी और संभालनी हो।\n\n` +
    `• होस्टिंग: Starter में फ्री, बाकी में पहला साल फ्री\n• 2 महीने मुफ़्त सपोर्ट (Premium में 6 महीने)\n• डोमेन का खर्च अलग\n• भुगतान: 50% शुरू में, 50% डिलीवरी पर\n\n` +
    `📄 *${tier.label} प्लान की पूरी जानकारी (PDF)*\n${tierUrl(tier)}\n\n` +
    `_वेबसाइट क्यों? ग्राहक आने से पहले Google पर खोजते हैं। वेबसाइट आपकी दुकान बंद होने पर भी पूछताछ आपके WhatsApp पर लाती है।_\n\n` +
    `आपको कौन सा प्लान ठीक लगता है? 1, 2, 3 या 4 लिखकर भेजिए, या हम कॉल पर बात कर लें।` +
    `\n\n${SIGN}`
  );
};

export const planWhatsappUrl = (row, plan, tier) =>
  `https://wa.me/91${String(row.mobile).replace(/\D/g, "")}?text=${encodeURIComponent(planMessage(row, plan, tier))}`;
