// WhatsApp texts for each category. {name} and {district} are filled in per lead.
// A text the owner types in the lead panel replaces these for every lead.

export const DEFAULT_MESSAGE =
  "Namaste, I build websites for businesses in {district}. May I show you a sample website for {name}?";

export const CATEGORY_MESSAGES = {
  coaching: "Namaste, I build websites for coaching centres in {district}. A site for {name} can show your courses, batches and results, and take enquiries from parents. May I show you a sample?",
  clinics: "Namaste, I build websites for clinics and hospitals in {district}. A site for {name} can show your doctors and timings, and let patients book an appointment. May I show you a sample?",
  hotels: "Namaste, I build websites for hotels, restaurants and halls in {district}. A site for {name} can show photos, rooms or menu and take booking enquiries. May I show you a sample?",
  shops: "Namaste, I build websites for shops and showrooms in {district}. A site for {name} can show your products and let customers find you and message you. May I show you a sample?",
  printing: "Namaste, I build websites for printing businesses in {district}. A site for {name} can show your work, services and rates, and take orders online. May I show you a sample?",
  events: "Namaste, I build websites for event companies in {district}. A site for {name} can show your past events and packages and take booking enquiries. May I show you a sample?",
  photo: "Namaste, I build websites for photographers and video studios in {district}. A site for {name} can be a portfolio that brings you wedding and event bookings. May I show you a sample?",
  travel: "Namaste, I build websites for travel and taxi businesses in {district}. A site for {name} can show your tours, cars and fares and take bookings. May I show you a sample?",
  salon: "Namaste, I build websites for salons and spas in {district}. A site for {name} can show your services, rates and photos and let customers book a visit. May I show you a sample?",
  fitness: "Namaste, I build websites for gyms and fitness studios in {district}. A site for {name} can show your plans, trainers and timings and bring in new members. May I show you a sample?",
  vehicles: "Namaste, I build websites for vehicle dealers and workshops in {district}. A site for {name} can show your vehicles and services and bring in enquiries. May I show you a sample?",
  pharmacy: "Namaste, I build websites for medical stores and opticals in {district}. A site for {name} can show your range and let customers send an order or prescription. May I show you a sample?",
  property: "Namaste, I build websites for builders, interior designers and property dealers in {district}. A site for {name} can show your projects and bring in serious enquiries. May I show you a sample?",
  homesupply: "Namaste, I build websites for hardware, electrical and home supply shops in {district}. A site for {name} can show your products and brands and take enquiries. May I show you a sample?",
  professionals: "Namaste, I build websites for professionals in {district}. A site for {name} can show your services and experience and help new clients trust and contact you. May I show you a sample?",
  industry: "Namaste, I build websites for industrial and supply businesses in {district}. A site for {name} can show your products, capacity and contact details to buyers. May I show you a sample?",
};

/** The text for one lead: the category text, unless the owner typed their own. */
export const messageFor = (row, template) =>
  template === DEFAULT_MESSAGE ? CATEGORY_MESSAGES[row.category] ?? DEFAULT_MESSAGE : template;
