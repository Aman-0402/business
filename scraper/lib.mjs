// Pure helpers for cleaning scraped listing data.

export const CATEGORIES = {
  coaching: ["coaching centre", "tuition classes", "private school", "computer training institute"],
  clinics: ["clinic", "hospital", "dentist", "diagnostic centre", "nursing home", "pathology lab", "physiotherapy clinic", "eye hospital", "ayurvedic clinic", "homeopathic clinic", "skin doctor"],
  hotels: ["hotel", "restaurant", "marriage hall", "caterers"],
  shops: ["furniture showroom", "electronics shop", "jewellery shop", "clothing store"],
  printing: ["digital printing", "printing press", "flex banner printing", "sign board maker"],
  events: ["event management company", "tent house", "DJ and sound service", "wedding decorator"],
  photo: ["photo studio", "wedding photographer", "videographer"],
  travel: ["travel agency", "tour operator", "car rental", "packers and movers"],
  salon: ["salon", "beauty parlour", "spa", "bridal makeup"],
  fitness: ["gym", "yoga classes", "dance classes", "sports academy"],
  vehicles: ["car dealer", "bike showroom", "vehicle service centre", "driving school"],
  pharmacy: ["medical store", "optician", "pet clinic", "pharmacy", "jan aushadhi kendra"],
  property: ["real estate agent", "builders and developers", "architect", "interior designer"],
  homesupply: ["hardware shop", "building material supplier", "paint shop", "tiles showroom", "electrical shop"],
  professionals: ["chartered accountant", "tax consultant", "lawyer", "insurance agent"],
  industry: ["manufacturer", "fabrication workshop", "wholesaler", "security agency"],
};

/** 10-digit Indian mobile number, or "" for landlines and anything else. */
export function toMobile(phone) {
  let digits = String(phone ?? "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  // 06542 is the Bokaro landline code; without the 0 it looks like a mobile.
  if (digits.startsWith("6542")) return "";
  return /^[6-9]\d{9}$/.test(digits) ? digits : "";
}

const LISTING_HOSTS = [
  "facebook.com", "instagram.com", "youtube.com", "wa.me", "whatsapp.com", "linktr.ee",
  "justdial.com", "indiamart.com", "sulekha.com", "practo.com", "business.site",
  "sites.google.com", "zomato.com", "swiggy.com",
];

/** "none" = no link, "social" = only a social or directory page, "website" = own site. */
export function websiteStatus(url) {
  if (!url) return "none";
  let host;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return "none";
  }
  const listed = LISTING_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  return listed ? "social" : "website";
}

export function areaOf(address) {
  const text = String(address ?? "");
  const sector = text.match(/\bsec(?:tor)?[\s.\-/]*(1[0-2]|[1-9])(?!\d)/i);
  if (sector) return `Sector ${sector[1]}`;
  if (/city cent(re|er)/i.test(text)) return "City Centre";
  if (/\bchas\b/i.test(text)) return "Chas";
  return "Other";
}

export function inBokaro(address) {
  return /bokaro|\bchas\b|\b827\d{3}\b/i.test(String(address ?? ""));
}

const DHANBAD_LOCALITIES = [
  "Bank More", "Hirapur", "Saraidhela", "Jharia", "Katras", "Sindri", "Govindpur", "Baghmara",
  "Nirsa", "Barwadda", "Bartand", "Steel Gate", "Kenduadih",
];

export function dhanbadAreaOf(address) {
  const text = String(address ?? "").toLowerCase();
  return DHANBAD_LOCALITIES.find((l) => text.includes(l.toLowerCase())) ?? "Other";
}

/** The pincode decides when there is one, since road names often mention the next town. */
export function inDhanbad(address) {
  const text = String(address ?? "");
  const pin = text.match(/\b8\d{5}\b/)?.[0];
  return pin ? /^82[68]/.test(pin) : /dhanbad/i.test(text);
}

/** First locality named in the address, or "Other". */
const localityIn = (list) => (address) => {
  const text = String(address ?? "").toLowerCase();
  return list.find((l) => text.includes(l.toLowerCase())) ?? "Other";
};

export const bhiwadiAreaOf = localityIn(["Chopanki", "Khushkhera", "Tapukara", "RIICO", "Alwar Bypass"]);
export const alwarAreaOf = localityIn([
  "Hope Circus", "Company Bagh", "Moti Doongri", "Shivaji Park", "Bhagat Singh Circle", "Manu Marg", "Scheme",
]);

export function inBhiwadi(address) {
  return /bhiwadi|\b301019\b/i.test(String(address ?? ""));
}

/** Alwar city and nearby. Bhiwadi is in the same old district but listed on its own. */
export function inAlwar(address) {
  const text = String(address ?? "");
  if (inBhiwadi(text)) return false;
  const pin = text.match(/\b3\d{5}\b/)?.[0];
  return pin ? /^3010[0-3]\d$/.test(pin) : /alwar/i.test(text);
}

export const kanpurAreaOf = localityIn([
  "Kakadeo", "Swaroop Nagar", "Civil Lines", "Kidwai Nagar", "Govind Nagar", "Arya Nagar", "Panki", "Barra",
  "Shyam Nagar", "Kalyanpur", "Jajmau", "Naubasta", "Mall Road", "Gumti", "Cantt",
]);
export const lucknowAreaOf = localityIn([
  "Hazratganj", "Gomti Nagar", "Aliganj", "Indira Nagar", "Alambagh", "Aminabad", "Charbagh", "Mahanagar",
  "Chowk", "Rajajipuram", "Jankipuram", "Aashiana", "Vikas Nagar", "Kapoorthala", "Faizabad Road", "Chinhat",
]);

export const ranchiAreaOf = localityIn([
  "Main Road", "Lalpur", "Kanke", "Doranda", "Harmu", "Morabadi", "Bariatu", "Ashok Nagar", "Hinoo", "Hatia",
  "Namkum", "Booty More", "Kokar", "Dhurwa", "Argora", "Kadru", "Piska More", "Ratu Road", "Upper Bazar",
  "Chutia", "Karamtoli", "Tupudana", "Pandra", "Itki Road", "Bahu Bazar",
]);
export const prayagrajAreaOf = localityIn([
  "Civil Lines", "Katra", "Colonelganj", "George Town", "Georgetown", "Lukerganj", "Alopibagh", "Naini", "Jhunsi",
  "Teliyarganj", "Mumfordganj", "Sulem Sarai", "Rajrooppur", "Chowk", "Allenganj", "Bamrauli", "Phaphamau",
  "Daraganj", "Kydganj", "Baluaghat", "Tagore Town", "Muirabad", "Bairahna", "Dhoomanganj", "Khuldabad",
]);
export const vadodaraAreaOf = localityIn([
  "Alkapuri", "Fatehgunj", "Sayajigunj", "Karelibaug", "Manjalpur", "Makarpura", "Gotri", "Akota", "Vasna",
  "Waghodia Road", "Productivity Road", "Race Course", "Harni", "Nizampura", "Subhanpura", "Gorwa", "Tarsali",
  "Ajwa Road", "Raopura", "Pratap Nagar", "Tandalja", "Atladara",
]);
export const suratAreaOf = localityIn([
  "Adajan", "Vesu", "Piplod", "Athwa", "Varachha", "Katargam", "Udhna", "Althan", "Citylight", "Rander",
  "Pandesara", "Sachin", "Dumas Road", "Ghod Dod Road", "Parle Point", "Nanpura", "Sarthana", "Bhatar",
  "Majura Gate", "Ved Road", "Mota Varachha", "Singanpore",
]);

/**
 * The pincode decides when there is one, else the city name does.
 * Kanpur Nagar is 208, Lucknow 226, Prayagraj city 211, Ranchi 834, Vadodara city 390, Surat city 395 and its suburbs 3942.
 */
const inCity = (pinStarts, name) => (address) => {
  const text = String(address ?? "");
  const pin = text.match(new RegExp(`\\b${pinStarts[0][0]}\\d{5}\\b`))?.[0];
  return pin ? pinStarts.some((start) => pin.startsWith(start)) : name.test(text);
};
export const inKanpur = inCity(["208"], /kanpur/i);
export const inLucknow = inCity(["226"], /lucknow/i);
export const inRanchi = inCity(["834"], /ranchi/i);
export const inPrayagraj = inCity(["211"], /prayagraj|allahabad/i);
export const inVadodara = inCity(["390"], /vadodara|baroda/i);
export const inSurat = inCity(["395", "3942"], /surat/i);

export const DISTRICTS = {
  bokaro: {
    name: "Bokaro", state: "Jharkhand", city: "Bokaro Steel City", areas: ["Bokaro Steel City", "Chas Bokaro"],
    has: inBokaro, areaOf,
  },
  dhanbad: {
    name: "Dhanbad", state: "Jharkhand", city: "Dhanbad", areas: ["Dhanbad", "Jharia Dhanbad", "Katras Dhanbad", "Sindri Dhanbad"],
    has: inDhanbad, areaOf: dhanbadAreaOf,
  },
  bhiwadi: {
    name: "Bhiwadi", state: "Rajasthan", city: "Bhiwadi", areas: ["Bhiwadi", "Chopanki Bhiwadi", "Khushkhera Bhiwadi"],
    has: inBhiwadi, areaOf: bhiwadiAreaOf,
  },
  alwar: {
    name: "Alwar", state: "Rajasthan", city: "Alwar", areas: ["Alwar", "Alwar city"],
    has: inAlwar, areaOf: alwarAreaOf,
  },
  kanpur: {
    name: "Kanpur", state: "Uttar Pradesh", city: "Kanpur", areas: ["Kanpur", "Kalyanpur Kanpur", "Govind Nagar Kanpur", "Swaroop Nagar Kanpur"],
    has: inKanpur, areaOf: kanpurAreaOf,
  },
  lucknow: {
    name: "Lucknow", state: "Uttar Pradesh", city: "Lucknow", areas: ["Lucknow", "Gomti Nagar Lucknow", "Aliganj Lucknow", "Alambagh Lucknow"],
    has: inLucknow, areaOf: lucknowAreaOf,
  },
  ranchi: {
    name: "Ranchi", state: "Jharkhand", city: "Ranchi", areas: ["Ranchi", "Lalpur Ranchi", "Kanke Ranchi", "Doranda Ranchi"],
    has: inRanchi, areaOf: ranchiAreaOf,
  },
  prayagraj: {
    name: "Prayagraj", state: "Uttar Pradesh", city: "Prayagraj", areas: ["Prayagraj", "Civil Lines Prayagraj", "Naini Prayagraj", "Jhunsi Prayagraj"],
    has: inPrayagraj, areaOf: prayagrajAreaOf,
  },
  vadodara: {
    name: "Vadodara", state: "Gujarat", city: "Vadodara", areas: ["Vadodara", "Alkapuri Vadodara", "Manjalpur Vadodara", "Waghodia Road Vadodara"],
    has: inVadodara, areaOf: vadodaraAreaOf,
  },
  surat: {
    name: "Surat", state: "Gujarat", city: "Surat", areas: ["Surat", "Adajan Surat", "Varachha Surat", "Udhna Surat"],
    has: inSurat, areaOf: suratAreaOf,
  },
};

/**
 * Other Uttar Pradesh districts, near Kanpur and Lucknow first. Matched by pincode prefix (the pincode decides when the
 * address has one), else by the city name. Pincode prefixes are a best guess where districts share a postal circle, so
 * a few listings may land in a neighbour. Area names are filled later from the saved addresses (src/areas.js).
 */
const upDistrict = (name, pins, nameRe, extra = []) => ({
  name, state: "Uttar Pradesh", city: name, areas: [name, `${name} city`, ...extra],
  has: inCity(pins, nameRe), areaOf: localityIn([]),
});
Object.assign(DISTRICTS, {
  // Near Kanpur and Lucknow
  unnao: upDistrict("Unnao", ["2098"], /unnao/i),
  "kanpur-dehat": upDistrict("Kanpur Dehat", ["2091", "2092", "2093"], /kanpur dehat|akbarpur|bilhaur|ghatampur|rura/i, ["Akbarpur Kanpur Dehat", "Bilhaur"]),
  barabanki: upDistrict("Barabanki", ["225"], /barabanki/i),
  raebareli: upDistrict("Raebareli", ["229"], /rae ?bareli/i),
  sitapur: upDistrict("Sitapur", ["261"], /sitapur/i),
  hardoi: upDistrict("Hardoi", ["241"], /hardoi/i),
  fatehpur: upDistrict("Fatehpur", ["2126"], /fatehpur/i),
  kannauj: upDistrict("Kannauj", ["2097"], /kannauj/i),
  farrukhabad: upDistrict("Farrukhabad", ["2096"], /farrukhabad|fatehgarh/i, ["Fatehgarh Farrukhabad"]),
  etawah: upDistrict("Etawah", ["2060", "2061"], /etawah/i),
  auraiya: upDistrict("Auraiya", ["2062", "206122"], /auraiya|dibiyapur|bidhuna/i),
  "lakhimpur-kheri": upDistrict("Lakhimpur Kheri", ["262"], /lakhimpur|kheri/i),
  sultanpur: upDistrict("Sultanpur", ["228"], /sultanpur/i),
  amethi: upDistrict("Amethi", ["227"], /amethi|gauriganj/i),
  // The rest of the larger cities
  varanasi: upDistrict("Varanasi", ["221"], /varanasi|benares|banaras/i),
  agra: upDistrict("Agra", ["282"], /agra/i),
  meerut: upDistrict("Meerut", ["250"], /meerut/i),
  ghaziabad: upDistrict("Ghaziabad", ["2010", "2011", "2012"], /ghaziabad/i),
  noida: upDistrict("Noida", ["2013"], /noida|greater noida/i, ["Greater Noida"]),
  gorakhpur: upDistrict("Gorakhpur", ["273"], /gorakhpur/i),
  bareilly: upDistrict("Bareilly", ["243"], /bareilly/i),
  aligarh: upDistrict("Aligarh", ["202"], /aligarh/i),
  moradabad: upDistrict("Moradabad", ["244"], /moradabad/i),
  jhansi: upDistrict("Jhansi", ["284"], /jhansi/i),
  mathura: upDistrict("Mathura", ["281"], /mathura|vrindavan/i, ["Vrindavan"]),
  saharanpur: upDistrict("Saharanpur", ["247"], /saharanpur/i),
  muzaffarnagar: upDistrict("Muzaffarnagar", ["251"], /muzaffarnagar/i),
  firozabad: upDistrict("Firozabad", ["283"], /firozabad/i),
  ayodhya: upDistrict("Ayodhya", ["224"], /ayodhya|faizabad/i, ["Faizabad"]),
  shahjahanpur: upDistrict("Shahjahanpur", ["242"], /shahjahanpur/i),
  bahraich: upDistrict("Bahraich", ["2718", "2719"], /bahraich/i),
});

/** Stable id from a Google Maps place URL. */
export function placeId(url) {
  return url.match(/!1s(0x[0-9a-f]+:0x[0-9a-f]+)/i)?.[1] ?? url.split("?")[0];
}

/**
 * Sets `reviews` on leads matched by place id, and returns how many leads have one.
 * gosom reports 0 when it could not read the count, so only positive numbers are kept.
 */
export function addReviews(leads, results) {
  const counts = new Map();
  for (const r of results) {
    const count = Number(r?.review_count);
    if (count > 0) counts.set(placeId(String(r.link ?? "")), count);
  }
  for (const lead of leads) {
    if (counts.has(lead.id)) lead.reviews = counts.get(lead.id);
  }
  return leads.filter((l) => l.reviews > 0).length;
}
