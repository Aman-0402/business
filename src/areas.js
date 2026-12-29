// Locality names per district, read from the address. Used when the older rules only found "Other".
// Google writes addresses as "..., <locality>, <city>, <state> <pincode>", so the locality is the
// part just before the city. These lists are the localities that came up 15 times or more.

const LOCALITIES = {
  Bokaro: [
    "Chira Chas", "Cooperative Colony", "Police Line", "Siwandih", "Balidih", "Ramnagar Colony", "Ritudih",
    "Shivpuri Colony", "Marafari", "Railway Colony", "Adrash Colony", "Ansari Colony", "Lakda Khanda",
    "Bansidih Colony", "Bhawani Pur Site", "Gandhajore", "Kunwar Singh Colony", "Bharra",
  ],
  Dhanbad: [
    "Jharia", "Pandey Muhalla", "Saraidhella", "Sardar Patel Nagar", "Katras", "Katrasgarh", "Bhuli", "Dhaiya",
    "Jharudih", "Kasturba Nagar", "Wassepur", "Damodarpur", "Shastri Nagar", "CMPF Colony", "Nawadih", "Lohar Kulli",
    "Manbad Mohala", "Manaitand", "Forest Colony", "Barmasia", "Chanchani Colony", "Matkuria", "Gobindpur", "Hirapur",
    "Murli Nagar", "Sindri", "Nirsa", "Nai Duniya Mohlla", "Hetlibandh", "Poddar Para", "Purana Bazar", "Chanakya Nagar",
    "Binod Nagar", "Bhuda Colony", "Dhansar", "Barwadda", "Digwadih", "Gandhi Nagar", "CIMFR Colony", "Rajganj",
    "Koyla Nagar", "Bartand", "Chirkunda", "Anugrah Nagar", "Jamadoba", "Sahayogi Nagar", "Shamsher Nagar", "Rangatand",
    "Baliapur", "Karmatand", "Amala Para", "Bakar Hatta", "Pathardih", "Steel Gate", "Kusunda", "Kurmidih", "Chhatabad",
  ],
  Bhiwadi: [
    "U.I.T.", "RIICO Industrial Area", "Khushkhera", "Tapukara", "Kahrani", "Phool Bagh", "Gurjar", "Santhalka", "Thara",
    "Gadpur", "Milakpur Gurjar", "Maheshwari", "Saidpur", "Khijuriwas", "Harchandpur", "Khanpur Khola", "Rampura",
    "Chopanki", "Vikas Nagar", "Bhagat Singh Colony",
  ],
  Alwar: [
    "Jyoti Nagar", "Kabir Colony", "Aravali Vihar", "Lajpat Nagar", "Daudpur", "Arya Nagar", "Sakti Nagar", "Moti Doongri",
    "Shastri Nagar", "Kherado", "Bhagwanpura", "Malviya Nagar", "Alkapuri", "Munshi Bagh", "Indra Colony", "Shivaji Park",
    "Karamchari Colony", "Mohalla Ladiya", "Vijay Nagar", "Basant Vihar", "Ram Nagar", "Budhvihar", "Surya Nagar", "Samola",
    "Matsya Industrial Area", "Tejmandi", "Roopbas", "Transport Nagar", "Vikas Nagar", "Hasan Khan Mewati Nagar",
  ],
  Kanpur: [
    "Govind Nagar", "Swaroop Nagar", "Kidwai Nagar", "Barra", "Shastri Nagar", "Kakadeo", "Naubasta", "Darshan Purwa",
    "Harsh Nagar", "Saket Nagar", "Yashoda Nagar", "Panki", "Jawahar Nagar", "Daheli Sujanpur", "Shyam Nagar", "Colonelganj",
    "Ratan Lal Nagar", "General Ganj", "Khyora", "Arya Nagar", "Juhi", "Sharda Nagar", "J K Puri", "Gandhi Nagar",
    "Sarvodaya Nagar", "Tilak Nagar", "Cooperganj", "Krishna Nagar", "Pandu Nagar", "Narainpurwa", "Mirpur", "Gujaini",
    "Rawatpur Gaon", "Kanpur Cantonment", "Jajmau", "Nawabganj", "Damodar Nagar", "Permat", "Khalasi Line", "Parade",
    "Ram Bagh", "Vishnu Puri", "Maswanpur", "Rai Purwa", "Mulganj", "Patkapur", "Gandhigram", "Sanjay Nagar", "Jarauli",
    "Collectorganj", "Ravidas Puram", "Kasimganj", "Saraimita", "Azad Nagar", "Fazalganj", "Keshavpuram", "Swaraj Nagar",
  ],
  Lucknow: [
    "Aliganj", "Alambagh", "Indira Nagar", "LDA Colony", "Jankipuram", "Rajajipuram", "Hazratganj", "Ashiyana",
    "Vikas Nagar", "Chinhat", "Mahanagar", "Triveni Nagar", "Chandralok", "Vrindavan Colony", "Aminabad", "Fazullaganj",
    "Jankipuram Extension", "Sharda Nagar", "Arjunganj", "Kamta", "Telibagh", "Butler Colony", "Adil Nagar", "Charbagh",
    "Nirala Nagar", "Balaganj",
  ],
};

const ALIASES = { "co-operative colony": "Cooperative Colony", "co operative colony": "Cooperative Colony", chopanki: "Chopanki" };
const norm = (text) => text.toLowerCase().replace(/[.\-]/g, " ").replace(/\s+/g, " ").trim();

const LOOKUP = Object.fromEntries(
  Object.entries(LOCALITIES).map(([district, names]) => [district, new Map(names.map((n) => [norm(n), n]))]),
);
for (const [alias, name] of Object.entries(ALIASES)) for (const map of Object.values(LOOKUP)) if ([...map.values()].includes(name)) map.set(norm(alias), name);

/**
 * The locality named in an address, or "Other". Looks at the parts of the address from the city
 * backwards, so the nearest known locality wins.
 */
export function localityOf(district, address) {
  const map = LOOKUP[district];
  if (!map) return "Other";
  const parts = String(address ?? "").split(",").map(norm);
  for (let i = parts.length - 1; i >= 0; i--) {
    const hit = map.get(parts[i]);
    if (hit) return hit;
  }
  return "Other";
}

/** Keeps an area the older rules found; looks for a locality only when it was "Other". */
export const betterArea = (area, district, address) => (area && area !== "Other" ? area : localityOf(district, address));
