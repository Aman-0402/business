// WhatsApp texts for each category. {name} and {district} are filled in per lead.
// A text the owner types in the lead panel replaces these for every lead.

// WhatsApp formatting: *bold*, _italic_, and a bullet is a plain dot. Copy and send as it is.
const SIGN = "\n\n- *Aman Raj*, ARX Infotech\narxinfotech.in";

/** One pitch: who it is for, what a site does for them (three short lines), and a closing question. */
const pitch = (who, gives) =>
  `Namaste \u{1F64F}\n\nI am *Aman Raj* from *ARX Infotech*. I build websites for ${who} in {district}.\n\n` +
  `A website for *{name}* can:\n${gives.map((g) => `\u2022 ${g}`).join("\n")}\n\n` +
  `Websites start at *\u20B95,000*, ready in about 4 days. I have a ready sample for your kind of business.\n\n` +
  `_May I send it to you?_${SIGN}`;

export const DEFAULT_MESSAGE = pitch("local businesses", [
  "show your services, photos and prices",
  "bring in enquiries on _WhatsApp_",
  "make you easy to find on _Google_",
]);

export const CATEGORY_MESSAGES = {
  coaching: pitch("coaching centres", ["show your _courses, batches and results_", "take enquiries from parents on _WhatsApp_", "make you easy to find on _Google_"]),
  clinics: pitch("clinics and hospitals", ["show your _doctors, timings and services_", "let patients _book an appointment_", "make you easy to find on _Google_"]),
  hotels: pitch("hotels, restaurants and halls", ["show _photos, rooms or menu_", "take _booking enquiries_ on WhatsApp", "make you easy to find on _Google_"]),
  shops: pitch("shops and showrooms", ["show your _products and brands_", "let customers find you and _message you_", "make you easy to find on _Google_"]),
  printing: pitch("printing businesses", ["show your _work, services and rates_", "take _orders_ online", "make you easy to find on _Google_"]),
  events: pitch("event companies", ["show your _past events and packages_", "take _booking enquiries_", "make you easy to find on _Google_"]),
  photo: pitch("photographers and video studios", ["be a _portfolio_ of your best work", "bring in _wedding and event bookings_", "make you easy to find on _Google_"]),
  travel: pitch("travel and taxi businesses", ["show your _tours, cars and fares_", "take _bookings_ on WhatsApp", "make you easy to find on _Google_"]),
  salon: pitch("salons and spas", ["show your _services, rates and photos_", "let customers _book a visit_", "make you easy to find on _Google_"]),
  fitness: pitch("gyms and fitness studios", ["show your _plans, trainers and timings_", "bring in _new members_", "make you easy to find on _Google_"]),
  vehicles: pitch("vehicle dealers and workshops", ["show your _vehicles and services_", "bring in _enquiries_ on WhatsApp", "make you easy to find on _Google_"]),
  pharmacy: pitch("medical stores and opticals", ["show your _range and brands_", "let customers send an _order or prescription_", "make you easy to find on _Google_"]),
  property: pitch("builders, interior designers and property dealers", ["show your _projects and photos_", "bring in _serious enquiries_", "make you easy to find on _Google_"]),
  homesupply: pitch("hardware, electrical and home supply shops", ["show your _products and brands_", "take _enquiries_ on WhatsApp", "make you easy to find on _Google_"]),
  professionals: pitch("professionals", ["show your _services and experience_", "help new clients _trust and contact you_", "make you easy to find on _Google_"]),
  industry: pitch("industrial and supply businesses", ["show your _products, capacity and contacts_ to buyers", "take _enquiries_ by call and WhatsApp", "make you easy to find on _Google_"]),
};

/** The text for one lead: the category text, unless the owner typed their own. */
export const messageFor = (row, template) =>
  template === DEFAULT_MESSAGE ? CATEGORY_MESSAGES[row.category] ?? DEFAULT_MESSAGE : template;
