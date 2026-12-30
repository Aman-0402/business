// The website plan PDFs: one per kind of business, made and hosted by the freelancer site
// (https://aman-0402.github.io/freelancer/pdf/packages/). They carry the logo, a watermark and the prices.
// This file picks the right one for a lead and builds the WhatsApp text that goes with it.

import { DIVIDER, SIGN, inLanguage, upRuleFor } from "./messages.js";

export const PLAN_BASE = "https://aman-0402.github.io/freelancer/pdf/packages/";
const SITE = "https://aman-0402.github.io/";

// key is the start of the file name (<key>-website-plans.pdf). demo is the sample site's repository.
// words are matched (short ones as whole words) against the lead's Google business type, then its name. not rules a plan out. First plan to match wins, so the specific ones come first.
export const PLANS = [
  { key: "dental-clinic", label: "Dental clinic", demo: "Muskaan", words: ["dent", "orthodont"] },
  { key: "physiotherapy-clinic", label: "Physiotherapy clinic", demo: "Gati", words: ["physio", "rehab"] },
  { key: "bone-and-joint-clinic", label: "Bone and joint clinic", demo: "Rahat", words: ["ortho", "bone", "joint", "spine"] },
  { key: "opticians", label: "Opticians", demo: "Drishti", words: ["optic", "eyewear", "spectacle", "eye care", "eye clinic", "lens"] },
  { key: "medical-store", label: "Medical store", demo: "ArogyaMedico", words: ["pharmac", "chemist", "medical store", "medical shop", "medical hall", "medico", "drug store", "drugstore", "medicine shop", "medicine store", "jan aushadhi", "generic medicine"] },
  { key: "hospital", label: "Hospital", demo: "JeevanJyoti", words: ["hospital", "nursing home", "multispeciality", "multi speciality", "critical care", "trauma"] },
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
  { key: "hardware-store", label: "Hardware store", demo: "Buniyaad", not: ["computer", "laptop", "mobile"], words: ["hardware", "building material", "construction material", "builders material", "cement", " tmt ", "steel", "bricks", " brick ", "sanitary", "plumbing material", "plumbing shop", "plumbing store", " paint ", " paints ", " tiles ", " tile ", "electricals", "electrical shop", "electrical store", "electrical goods"] },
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
  pharmacy: "medical-store", property: "real-estate", homesupply: "hardware-store",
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

/** Kinds of business that get several samples in one message, so they can see them all and pick. */
const SAMPLE_GROUPS = [["clinic", "hospital", "dental-clinic", "physiotherapy-clinic", "bone-and-joint-clinic"]];
/** The samples to send with this plan: its whole group (its own first), or just itself. */
export function samplesFor(plan) {
  const group = SAMPLE_GROUPS.find((g) => g.includes(plan.key));
  if (!group) return [plan];
  return [plan.key, ...group.filter((k) => k !== plan.key)].map((k) => PLANS.find((p) => p.key === k));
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
/** The plan sheet file: both languages in one PDF (English page, then Hindi page), English only, or Hindi only. */
const FILE_SUFFIX = { both: "", en: "-en", hi: "-hi" };
export const tierUrl = (tier, lang = "both") => `${PLAN_BASE}${tier.key}-plan${FILE_SUFFIX[lang]}.pdf`;
/** WhatsApp share images (1080 x 1350) made in the freelancer repo: one card per plan, all plans at a glance, how it works. */
export const IMAGE_BASE = "https://aman-0402.github.io/freelancer/img/share/";
export const imageChoices = (tier, lang = "both") =>
  (lang === "both" ? ["en", "hi"] : [lang]).flatMap((l) => {
    const name = l === "hi" ? "Hindi" : "English";
    return [
      { key: `plan-${tier.key}-${l}`, label: `${tier.label} plan card (${name})` },
      { key: `all-plans-${l}`, label: `All four plans at a glance (${name})` },
      { key: `how-it-works-${l}`, label: `How it works, 4 steps (${name})` },
    ];
  });
export const imageUrl = (key) => `${IMAGE_BASE}${key}.png`;
export const tierFileName = (tier, lang = "both") => `${tier.label}-website-plan${FILE_SUFFIX[lang]}.pdf`;

/**
 * The WhatsApp text that goes with a plan, Hindi then English, ready to copy: *bold*, _italic_, links on their own lines.
 * It names all four plans and links the sheet of the plan the owner picked, plus the sample site for this business type.
 */
export const planMessage = (row, plan, tier = tierByKey("basic"), lang = "both", samples = samplesFor(plan)) => {
  return inLanguage(planMessageBoth(row, plan, tier, samples), lang);
};

const place = (row) => [row.district, row.state].filter(Boolean).join(", ") || "your area";
const planMessageBoth = (row, plan, tier, samples) => {
  const general = plan.key === "general";
  const many = samples.length > 1;
  const sample = demoUrl(samples[0] ?? plan);
  const list = samples.map((s, i) => `*Sample ${i + 1}: ${s.label}*\n${demoUrl(s)}`).join("\n\n");
  const listHi = samples.map((s, i) => `*सैंपल ${i + 1}: ${s.label}*\n${demoUrl(s)}`).join("\n\n");
  return (
    `Namaste *${row.name}* 🙏\n\n` +
    `I am *Aman Raj* from *ARX Infotech*. We build websites in ${place(row)} and all over India, with many samples and many happy customers. Here are our website plans for you.\n\n` +
    (many
      ? `🌐 *See ${samples.length} live samples, look at each one and pick the style you like*\n\n${list}\n\n`
      : `🌐 *${general ? "Sample websites for 25 kinds of business" : "See a live sample"}*\n${sample}\n\n`) +
    (plan.key === "medical-store" ? upRuleFor(row, "en") : "") +
    `*1. Starter: ₹5,000*\n5 pages, ready in about 4 days.\nGood for getting your business online with the basics.\n\n` +
    `*2. Basic: ₹12,000*\n10 to 12 pages, ready in about 8 days.\nGood if you have more services, products or photos to show, with search, delivery and order pages.\n\n` +
    `*3. Business: ₹22,000*\n15 or more pages and a working dashboard (charts, a phone view), ready in about 16 days.\nGood for a growing business that wants to run its stock, orders and enquiries from a dashboard.\n\n` +
    `*4. Premium: ₹35,000+*\nAs many pages as you need, with custom features and 3D, about 30 days.\nGood if you want a full system built for your brand, such as several branches or customer accounts.\n\n` +
    `• Hosting: free on Starter, first year free on other plans\n• Free support for 2 months (6 months on Premium)\n• Domain: you buy your own, in your own name and with your own ID, for the years you choose. The domain, its renewals and any legal matter about it are yours, not ours.\n• Payment: 50% to start, 50% on delivery\n\n` +
    `📄 *${tier.label} plan details (PDF)*\n${tierUrl(tier, "en")}\n\n` +
    `_Why a website? Customers search on Google before they visit. A website brings enquiries to your WhatsApp, even when your shop is closed._\n\n` +
    (many
      ? `After you see the samples, just message me: *which sample* and *which plan* you like (for example, "Sample 2, Plan 3"). Then we can talk on a call.`
      : `Which plan suits you? Reply 1, 2, 3 or 4, or we can talk on a call.`) +
    DIVIDER +
    `नमस्ते *${row.name}* 🙏\n\n` +
    `मैं *अमन राज* हूँ, *ARX Infotech* से। हम ${place(row)} और पूरे भारत में वेबसाइट बनाते हैं, हमारे पास कई सैंपल हैं और बहुत से खुश ग्राहक हैं। आपके लिए हमारे वेबसाइट प्लान:\n\n` +
    (many
      ? `🌐 *${samples.length} लाइव सैंपल देखिए, हर एक देखकर अपना पसंदीदा स्टाइल चुनिए*\n\n${listHi}\n\n`
      : `🌐 *${general ? "25 तरह के बिज़नेस की सैंपल वेबसाइट" : "लाइव सैंपल देखें"}*\n${sample}\n\n`) +
    (plan.key === "medical-store" ? upRuleFor(row, "hi") : "") +
    `*Starter: ₹5,000*\n5 पेज, लगभग 4 दिन में तैयार।\nबेसिक चीज़ों के साथ बिज़नेस को ऑनलाइन लाने के लिए अच्छा।\n\n` +
    `*Basic: ₹12,000*\n10 से 12 पेज, लगभग 8 दिन में तैयार।\nजब दिखाने को ज़्यादा सेवाएं, प्रोडक्ट या फ़ोटो हों, सर्च, डिलीवरी और ऑर्डर पेज के साथ।\n\n` +
    `*Business: ₹22,000*\n15 या ज़्यादा पेज और वर्किंग डैशबोर्ड (चार्ट, फ़ोन व्यू), लगभग 16 दिन में तैयार।\nबढ़ते बिज़नेस के लिए, जो स्टॉक, ऑर्डर और पूछताछ डैशबोर्ड से संभालना चाहता हो।\n\n` +
    `*Premium: ₹35,000+*\nजितने पेज चाहिए, कस्टम फ़ीचर और 3D के साथ, लगभग 30 दिन।\nआपके ब्रांड के लिए पूरा सिस्टम, जैसे कई ब्रांच या कस्टमर अकाउंट।\n\n` +
    `• होस्टिंग: Starter में फ्री, बाकी में पहला साल फ्री\n• 2 महीने मुफ़्त सपोर्ट (Premium में 6 महीने)\n• डोमेन: आप खुद अपने नाम और अपनी आईडी से, जितने साल चाहें उतने के लिए खरीदेंगे। डोमेन, उसका रिन्यूअल और उससे जुड़ा कोई भी कानूनी मामला आपकी ज़िम्मेदारी है, हमारी नहीं।\n• भुगतान: 50% शुरू में, 50% डिलीवरी पर\n\n` +
    `📄 *${tier.label} प्लान की पूरी जानकारी (PDF)*\n${tierUrl(tier, "hi")}\n\n` +
    `_वेबसाइट क्यों? ग्राहक आने से पहले Google पर खोजते हैं। वेबसाइट आपकी दुकान बंद होने पर भी पूछताछ आपके WhatsApp पर लाती है।_\n\n` +
    (many
      ? `सैंपल देखने के बाद मुझे बस मैसेज कर दीजिए: *कौन सा सैंपल* और *कौन सा प्लान* पसंद आया (जैसे "सैंपल 2, प्लान 3")। फिर हम कॉल पर बात कर लेंगे।`
      : `आपको कौन सा प्लान ठीक लगता है? 1, 2, 3 या 4 लिखकर भेजिए, या हम कॉल पर बात कर लें।`) +
    `\n\n${SIGN}`
  );
};

export const planWhatsappUrl = (row, plan, tier, lang = "both", samples = samplesFor(plan)) =>
  `https://wa.me/91${String(row.mobile).replace(/\D/g, "")}?text=${encodeURIComponent(planMessage(row, plan, tier, lang, samples))}`;

/** Just the chosen sample sites, numbered, in one short message with no prices: to send first, so they can look and pick. */
export const samplesMessage = (row, samples, lang = "both") => {
  const en = samples.map((s, i) => `*Sample ${i + 1}: ${s.label}*\n${demoUrl(s)}`).join("\n\n");
  const hi = samples.map((s, i) => `*सैंपल ${i + 1}: ${s.label}*\n${demoUrl(s)}`).join("\n\n");
  return inLanguage(
    `Namaste *${row.name}* 🙏\n\nI am *Aman Raj* from *ARX Infotech*. Here ${samples.length === 1 ? "is a live sample" : `are ${samples.length} live samples`} of websites we have built. Open each one and see which style you like.\n\n${en}\n\n_Tell me which sample you like and I will send the plans and prices._` +
      DIVIDER +
      `नमस्ते *${row.name}* 🙏\n\nमैं *अमन राज* हूँ, *ARX Infotech* से। हमारी बनाई ${samples.length === 1 ? "लाइव सैंपल वेबसाइट" : `${samples.length} लाइव सैंपल वेबसाइट`} यहाँ हैं। हर एक खोलकर देखिए कि कौन सा स्टाइल पसंद आया।\n\n${hi}\n\n_बताइए कौन सा सैंपल पसंद आया, मैं प्लान और दाम भेज दूँगा।_\n\n${SIGN}`,
    lang,
  );
};
