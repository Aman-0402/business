// The website plan PDFs: one per kind of business, made and hosted by the freelancer site
// (https://aman-0402.github.io/freelancer/pdf/packages/). They carry the logo, a watermark and the prices.
// This file picks the right one for a lead and builds the WhatsApp text that goes with it.

import { ARX_EN, ARX_HI, DIVIDER, PORTFOLIO, SIGN, inLanguage, upRuleFor } from "./messages.js";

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
  { key: "online-marketplace", label: "Online marketplace", demo: "Marketlane", words: ["marketplace", "market place", "multi vendor", "multivendor", "multi seller", "online mall"] },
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
  const key = BY_CATEGORY[row.kind ?? row.category];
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
    `I am *Aman Raj*, a website developer from *ARX Infotech*. We build websites ${row.district ? `in ${row.district}, and ` : ""}all over India and in other countries too, with many samples and many happy customers.\n🔗 See my work: ${PORTFOLIO}\n${ARX_EN}\n\nHere are our website plans for you.\n\n` +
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
    `मैं *अमन राज* हूँ, *ARX Infotech* से, वेबसाइट डेवलपर। हम ${row.district ? `${row.district} में, ` : ""}पूरे भारत में और दूसरे देशों में भी वेबसाइट बनाते हैं, हमारे पास कई सैंपल हैं और बहुत से खुश ग्राहक हैं।\n🔗 मेरा काम देखें: ${PORTFOLIO}\n${ARX_HI}\n\nआपके लिए हमारे वेबसाइट प्लान:\n\n` +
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

/**
 * UP pharmacy messages. Only for a chemist in Uttar Pradesh. The rules are what has been reported of the FSDA order (not the order itself),
 * so the text says "asked" and "reported", never approved or certified, and tells the shop to confirm with the drug inspector.
 * Business is the plan that fits: the shop updates its stock list itself in the dashboard. Basic shows the same pages, we upload the list.
 */
export const isUpPharmacy = (row, plan) => row.state === "Uttar Pradesh" && plan?.key === "medical-store";

export const upPharmacyPitch = (row, lang = "both") => {
  const sample = demoUrl(planByKey("medical-store"));
  return inLanguage(
    `Namaste *${row.name}* 🙏\n\nI am *Aman Raj*, a website developer from *ARX Infotech*. We build websites for medical stores ${row.district ? `in ${row.district}, and ` : ""}all over India and in other countries too.\n🔗 See my work: ${PORTFOLIO}\n${ARX_EN}\n\n` +
      `📋 *UP rule for pharmacies:* the Uttar Pradesh FSDA has asked every retail pharmacy to run its own website with its licence, pharmacist details and a weekly stock list, and a QR code at the counter.\n\n` +
      `If you do not have a website yet, we can make it. We have a ready sample built around exactly these points:\n${sample}\n\n` +
      `✅ *Best plan for you: Business, ₹22,000*\n• Every point of the rule on your site, ready in about 16 days\n• A dashboard where *you* update the stock list each week, with the date shown on the site\n• QR code for your counter\n• Works on phone\n\n` +
      `Budget plan: *Basic, ₹12,000*. Same pages, you send me the stock list each week and I upload it.\n\n` +
      `• Hosting: first year free • Free support 2 months • Payment: 50% to start, 50% on delivery\n• Domain: you buy your own, in your own name and with your own ID. It and its renewals are yours.\n_Price is negotiable._\n\n` +
      `_I can send you the full list of what the site covers. May I send it?_` +
      DIVIDER +
      `नमस्ते *${row.name}* 🙏\n\nमैं *अमन राज* हूँ, *ARX Infotech* से, वेबसाइट डेवलपर। हम ${row.district ? `${row.district} में, ` : ""}पूरे भारत में और दूसरे देशों में भी मेडिकल स्टोर के लिए वेबसाइट बनाते हैं।\n🔗 मेरा काम देखें: ${PORTFOLIO}\n${ARX_HI}\n\n` +
      `📋 *यूपी फार्मेसी नियम:* उत्तर प्रदेश FSDA ने हर रिटेल फार्मेसी को अपनी वेबसाइट रखने को कहा है, जिसमें लाइसेंस, फार्मासिस्ट की जानकारी और हर हफ़्ते का स्टॉक हो, और काउंटर पर QR कोड लगे।\n\n` +
      `अगर अभी आपकी वेबसाइट नहीं है, तो हम बना देंगे। इन्हीं बातों पर बना सैंपल तैयार है:\n${sample}\n\n` +
      `✅ *आपके लिए सबसे अच्छा प्लान: Business, ₹22,000*\n• नियम की हर बात आपकी साइट पर, लगभग 16 दिन में तैयार\n• डैशबोर्ड, जहाँ *आप खुद* हर हफ़्ते स्टॉक लिस्ट अपडेट करें, तारीख साइट पर दिखे\n• काउंटर के लिए QR कोड\n• फ़ोन पर चलती है\n\n` +
      `कम बजट के लिए: *Basic, ₹12,000*। पेज वही, आप हर हफ़्ते मुझे स्टॉक लिस्ट भेजें, मैं अपलोड कर दूँगा।\n\n` +
      `• होस्टिंग: पहला साल फ्री • 2 महीने मुफ़्त सपोर्ट • भुगतान: 50% शुरू में, 50% डिलीवरी पर\n• डोमेन: आप खुद अपने नाम और अपनी आईडी से खरीदेंगे। वह और उसका रिन्यूअल आपका है।\n_दाम पर बात हो सकती है।_\n\n` +
      `_वेबसाइट में क्या-क्या शामिल है, उसकी पूरी लिस्ट मैं भेज सकता हूँ। भेज दूँ?_\n\n${SIGN}`,
    lang,
  );
};

export const upRulesList = (row, lang = "both") =>
  inLanguage(
    `📋 *UP pharmacy website: what it covers*\n\n_As reported of the Uttar Pradesh FSDA order for retail pharmacies. Our site shows each point:_\n\n` +
      `1. *Shop and premises:* shop name and the address of the premises\n2. *Licence:* drug licence number and the licence holder's name\n3. *Pharmacist:* name, registration number and photo\n` +
      `4. *Stock list:* updated every week, with the date shown\n5. *QR code:* for your billing counter, opens your website\n6. *Own website:* on your own domain, on phone and computer\n\n` +
      `*How we do it*\n• Business plan: you update the stock list yourself in your dashboard, any day\n• Basic plan: you send the list, we upload it\n• You give us: licence copy, pharmacist details and photo, stock list\n\n` +
      `⚠️ _Please note: these points come from reports of the order. The exact rules and whether your shop is covered are decided by the FSDA, so please confirm with your district drug inspector. A website does not give any approval or certificate. The licence and the stock list must be correct and kept up to date by you._` +
      DIVIDER +
      `📋 *यूपी फार्मेसी वेबसाइट: क्या-क्या शामिल है*\n\n_रिटेल फार्मेसी के लिए उत्तर प्रदेश FSDA के आदेश की रिपोर्ट के अनुसार। हमारी साइट हर बात दिखाती है:_\n\n` +
      `1. *दुकान और परिसर:* दुकान का नाम और परिसर का पता\n2. *लाइसेंस:* ड्रग लाइसेंस नंबर और लाइसेंस धारक का नाम\n3. *फार्मासिस्ट:* नाम, रजिस्ट्रेशन नंबर और फ़ोटो\n` +
      `4. *स्टॉक लिस्ट:* हर हफ़्ते अपडेट, तारीख के साथ\n5. *QR कोड:* आपके बिलिंग काउंटर के लिए, वेबसाइट खोलता है\n6. *अपनी वेबसाइट:* अपने डोमेन पर, फ़ोन और कंप्यूटर पर चलने वाली\n\n` +
      `*हम कैसे करते हैं*\n• Business प्लान: स्टॉक लिस्ट आप खुद डैशबोर्ड में, किसी भी दिन अपडेट करें\n• Basic प्लान: आप लिस्ट भेजें, हम अपलोड करें\n• आपसे चाहिए: लाइसेंस की कॉपी, फार्मासिस्ट की जानकारी और फ़ोटो, स्टॉक लिस्ट\n\n` +
      `⚠️ _ध्यान दें: ये बातें आदेश की रिपोर्ट से ली गई हैं। सही नियम और आपकी दुकान पर यह लागू होता है या नहीं, यह FSDA तय करता है, इसलिए अपने ज़िला ड्रग इंस्पेक्टर से पूछकर पक्का कर लें। वेबसाइट कोई मंज़ूरी या सर्टिफ़िकेट नहीं देती। लाइसेंस और स्टॉक लिस्ट सही और अपडेट रखना आपकी ज़िम्मेदारी है।_\n\n${SIGN}`,
    lang,
  );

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
