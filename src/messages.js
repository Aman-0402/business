// WhatsApp texts, Hindi first and English below. {name} and {district} are filled in per lead.
// A text the owner types in the lead panel replaces these for every lead.
// WhatsApp formatting: *bold*, _italic_. A bullet is a plain dot. Copy and send as it is.

export const DIVIDER = "\n\n────────\n\n";
/** The owner's portfolio site: shown in every opening. */
export const PORTFOLIO = "https://aman-0402.github.io/freelancer/";
/** The company site and the trust line, under the portfolio link in every opening. The legal and trust claims are the owner's. */
export const ARX_EN = "🌐 ARX Infotech: https://arxinfotech.in/\nWe do all our work legally, and many customers trust us.";
export const ARX_HI = "🌐 ARX Infotech: https://arxinfotech.in/\nहम सारा काम कानूनी तरीके से करते हैं, और बहुत से ग्राहक हम पर भरोसा करते हैं।";
export const SIGN = "- *Aman Raj*, ARX Infotech\narxinfotech.in";
export const SIGN_HI = "- *अमन राज*, ARX Infotech\narxinfotech.in";

/** One pitch: who it is for and what a site does for them (two lines per language), then the price and a closing question. */
const pitch = (who, whoHi, gives, sample = ["I have a ready sample for your kind of business.", "आपके बिज़नेस जैसा सैंपल मेरे पास है।"]) =>
  `Namaste 🙏\n\nI am *Aman Raj*, a website developer from *ARX Infotech*. We build websites for ${who} in {district}, and all over India and in other countries too. We have many ready samples and many happy customers.\n🔗 See my work: ${PORTFOLIO}\n${ARX_EN}\n\n` +
  `A website for *{name}* can:\n${gives.map((g) => `• ${g[0]}`).join("\n")}\n• make you easy to find on _Google_\n\n` +
  `Websites start at *₹5,000*, ready in about 4 days. ${sample[0]}\n\n` +
  `_May I send ${sample[2] ?? "it"} to you?_` +
  DIVIDER +
  `नमस्ते 🙏\n\nमैं *अमन राज* हूँ, *ARX Infotech* से, वेबसाइट डेवलपर। हम {district} में, पूरे भारत में और दूसरे देशों में भी ${whoHi} के लिए वेबसाइट बनाते हैं। हमारे पास कई सैंपल तैयार हैं और बहुत से खुश ग्राहक हैं।\n🔗 मेरा काम देखें: ${PORTFOLIO}\n${ARX_HI}\n\n` +
  `*{name}* की वेबसाइट:\n${gives.map((g) => `• ${g[1]}`).join("\n")}\n• _Google_ पर आसानी से मिलें\n\n` +
  `वेबसाइट *₹5,000* से शुरू, लगभग 4 दिन में तैयार। ${sample[1]}\n\n` +
  `_क्या मैं आपको ${sample[3] ?? "भेज दूँ"}?_\n\n${SIGN}`;

/**
 * An older built-in default that an earlier version saved in the browser as if the owner had typed it. It named one town
 * (Bokaro, Kanpur) for every lead, so it is dropped and the current texts are used.
 */
export const isOldDefault = (text) => /^Namaste, I build websites for businesses in [^.{}]*\{?[A-Za-z ]*\}?\. May I show you a sample website for /.test(text);

export const DEFAULT_MESSAGE = pitch("local businesses", "लोकल बिज़नेस", [
  ["show your services, photos and prices", "सेवाएं, फ़ोटो और रेट दिखाए"],
  ["bring in enquiries on _WhatsApp_", "WhatsApp पर पूछताछ लाए"],
]);

export const CATEGORY_MESSAGES = {
  coaching: pitch("coaching centres", "कोचिंग सेंटर", [["show your _courses, batches and results_", "आपके कोर्स, बैच और रिज़ल्ट दिखाए"], ["take enquiries from parents on _WhatsApp_", "अभिभावकों की पूछताछ WhatsApp पर लाए"]]),
  clinics: pitch("clinics and hospitals", "क्लिनिक और अस्पताल", [["show your _doctors, timings and services_", "डॉक्टर, समय और सेवाएं दिखाए"], ["let patients _book an appointment_", "मरीज़ अपॉइंटमेंट बुक कर सकें"]],
    ["I have 5 ready sample websites for clinics and hospitals, so you can see each one and pick the style you like.", "क्लिनिक और अस्पताल के लिए मेरे पास 5 तैयार सैंपल वेबसाइट हैं, आप हर एक देखकर अपना पसंदीदा स्टाइल चुन सकते हैं।", "them", "सब भेज दूँ"]),
  hotels: pitch("hotels, restaurants and halls", "होटल, रेस्टोरेंट और हॉल", [["show _photos, rooms or menu_", "फ़ोटो, कमरे या मेन्यू दिखाए"], ["take _booking enquiries_ on WhatsApp", "बुकिंग की पूछताछ WhatsApp पर लाए"]]),
  shops: pitch("shops and showrooms", "दुकानें और शोरूम", [["show your _products and brands_", "आपके प्रोडक्ट और ब्रांड दिखाए"], ["let customers find you and _message you_", "ग्राहक आपको मैसेज कर सकें"]]),
  printing: pitch("printing businesses", "प्रिंटिंग बिज़नेस", [["show your _work, services and rates_", "आपका काम, सेवाएं और रेट दिखाए"], ["take _orders_ online", "ऑनलाइन ऑर्डर ले"]]),
  events: pitch("event companies", "इवेंट कंपनियां", [["show your _past events and packages_", "पुराने इवेंट और पैकेज दिखाए"], ["take _booking enquiries_", "बुकिंग की पूछताछ ले"]]),
  photo: pitch("photographers and video studios", "फ़ोटोग्राफ़र और वीडियो स्टूडियो", [["be a _portfolio_ of your best work", "आपके बेहतरीन काम का पोर्टफ़ोलियो बने"], ["bring in _wedding and event bookings_", "शादी और इवेंट की बुकिंग लाए"]]),
  travel: pitch("travel and taxi businesses", "ट्रैवल और टैक्सी बिज़नेस", [["show your _tours, cars and fares_", "टूर, गाड़ियां और किराया दिखाए"], ["take _bookings_ on WhatsApp", "WhatsApp पर बुकिंग ले"]]),
  salon: pitch("salons and spas", "सैलून और स्पा", [["show your _services, rates and photos_", "सेवाएं, रेट और फ़ोटो दिखाए"], ["let customers _book a visit_", "ग्राहक विज़िट बुक कर सकें"]]),
  fitness: pitch("gyms and fitness studios", "जिम और फ़िटनेस स्टूडियो", [["show your _plans, trainers and timings_", "प्लान, ट्रेनर और समय दिखाए"], ["bring in _new members_", "नए मेंबर लाए"]]),
  vehicles: pitch("vehicle dealers and workshops", "वाहन डीलर और वर्कशॉप", [["show your _vehicles and services_", "गाड़ियां और सेवाएं दिखाए"], ["bring in _enquiries_ on WhatsApp", "WhatsApp पर पूछताछ लाए"]]),
  pharmacy: pitch("medical stores and opticals", "मेडिकल स्टोर और ऑप्टिकल", [["show your _range and brands_", "आपकी रेंज और ब्रांड दिखाए"], ["let customers send an _order or prescription_", "ग्राहक ऑर्डर या पर्चा भेज सकें"]]).replace("Websites start at", "{up_en}Websites start at").replace("वेबसाइट *₹5,000* से शुरू", "{up_hi}वेबसाइट *₹5,000* से शुरू"),
  property: pitch("builders, interior designers and property dealers", "बिल्डर, इंटीरियर डिज़ाइनर और प्रॉपर्टी डीलर", [["show your _projects and photos_", "आपके प्रोजेक्ट और फ़ोटो दिखाए"], ["bring in _serious enquiries_", "गंभीर पूछताछ लाए"]]),
  homesupply: pitch("hardware, electrical and home supply shops", "हार्डवेयर, इलेक्ट्रिकल और होम सप्लाई दुकानें", [["show your _products and brands_", "आपके प्रोडक्ट और ब्रांड दिखाए"], ["take _enquiries_ on WhatsApp", "WhatsApp पर पूछताछ ले"]]),
  professionals: pitch("professionals", "प्रोफेशनल", [["show your _services and experience_", "आपकी सेवाएं और अनुभव दिखाए"], ["help new clients _trust and contact you_", "नए क्लाइंट भरोसा करके संपर्क करें"]]),
  industry: pitch("industrial and supply businesses", "इंडस्ट्रियल और सप्लाई बिज़नेस", [["show your _products, capacity and contacts_ to buyers", "प्रोडक्ट, क्षमता और संपर्क खरीदारों को दिखाए"], ["take _enquiries_ by call and WhatsApp", "कॉल और WhatsApp पर पूछताछ ले"]]),
};

/**
 * The Uttar Pradesh pharmacy rule, as reported: the FSDA commissioner's order of 1 October 2026 asks every retail pharmacy to run a
 * website with its licence, pharmacist and weekly stock. Known from news reports, not from the order itself, so it is worded as what
 * FSDA "has asked" and never says approved or certified. Used only for leads in Uttar Pradesh.
 */
export const UP_RULE = {
  en: "📋 *UP rule:* the Uttar Pradesh FSDA has asked every retail pharmacy to run a website showing its licence, pharmacist and weekly stock, with a QR code at the counter. Our sample (Arogya Medico) is built to show exactly these.\n\n",
  hi: "📋 *यूपी नियम:* उत्तर प्रदेश FSDA ने हर रिटेल फार्मेसी को लाइसेंस, फार्मासिस्ट और हर हफ़्ते के स्टॉक वाली वेबसाइट रखने और काउंटर पर QR कोड लगाने को कहा है। हमारा सैंपल (Arogya Medico) यही सब दिखाने के लिए बना है।\n\n",
};
export const upRuleFor = (row, lang) => (row.state === "Uttar Pradesh" ? UP_RULE[lang] : "");

/** The message for a customer who wants to go ahead: what they need to give, what they get, payment. */
export const FOLLOW_UP =
  `Thank you 🙏\n\n*{name}*, here is how it works:\n\n` +
  `*1. Choose a plan*\nStarter ₹5,000 · Basic ₹12,000 · Business ₹22,000 · Premium ₹35,000+\n_Price is negotiable. Tell me your budget._\n\n` +
  `*2. What I need from you*\n• Your logo (if you have one)\n• 5 to 10 photos of your work or shop\n• Your services or products, with prices\n• Address, timings and WhatsApp number\n\n` +
  `*3. What you get*\n• Works on phone, tablet and computer\n• Buttons for call, WhatsApp and Google Map\n• Hosting included (free on Starter, first year on the other plans)\n• Free support after delivery (2 months, 6 on Premium)\n\n` +
  `*4. Payment*\n50% to start, 50% on delivery.\nDomain: you buy your own, in your own name and with your own ID, for the years you choose. The domain, its renewals and any legal matter about it are yours, not ours.\n\n` +
  `_When would be a good time for a quick call?_` +
  DIVIDER +
  `धन्यवाद 🙏\n\n*{name}*, आगे का तरीका:\n\n` +
  `*1. प्लान चुनें*\nStarter ₹5,000 · Basic ₹12,000 · Business ₹22,000 · Premium ₹35,000+\n_दाम पर बात हो सकती है। अपना बजट बताइए।_\n\n` +
  `*2. आपसे मुझे चाहिए*\n• आपका लोगो (अगर है)\n• अपने काम या दुकान की 5 से 10 फ़ोटो\n• आपकी सेवाएं या प्रोडक्ट, रेट के साथ\n• पता, समय और WhatsApp नंबर\n\n` +
  `*3. आपको मिलेगा*\n• फ़ोन, टैबलेट और कंप्यूटर पर चलने वाली वेबसाइट\n• कॉल, WhatsApp और Google Map बटन\n• होस्टिंग शामिल (Starter में फ्री, बाकी में पहला साल)\n• डिलीवरी के बाद मुफ़्त सपोर्ट (2 महीने, Premium में 6)\n\n` +
  `*4. भुगतान*\n50% शुरू में, 50% डिलीवरी पर।\nडोमेन: आप खुद अपने नाम और अपनी आईडी से, जितने साल चाहें उतने के लिए खरीदेंगे। डोमेन, उसका रिन्यूअल और उससे जुड़ा कोई भी कानूनी मामला आपकी ज़िम्मेदारी है, हमारी नहीं।\n\n` +
  `_बात करने के लिए कौन सा समय ठीक रहेगा?_` +
  `\n\n${SIGN}`;

/**
 * One language of a text that holds English, a divider and Hindi. "both" keeps it whole. A text without the divider
 * (one the owner typed) is returned as it is. The signature is in the Hindi half only, so English gets it added.
 */
let sender = "";
/**
 * The name an intern sends under. While it is set, only the name changes: "I am *Aman Raj*, ..." becomes "I am *Riya*, ..." in the
 * opening and in the signature. Nothing else in a text changes. Empty means the owner's own name.
 */
export const setSender = (name) => { sender = String(name ?? "").trim(); };
const asSender = (text) =>
  !sender ? text
    : text
      .replaceAll("*Aman Raj*", () => `*${sender}*`)
      .replaceAll("*अमन राज*", () => `*${sender}*`);

export const inLanguage = (text, lang = "both") => asSender(pickLanguage(text, lang));

function pickLanguage(text, lang = "both") {
  if (lang === "both") return text;
  const [en, hi] = text.split(DIVIDER);
  if (hi === undefined) return text;
  if (lang === "hi") return hi.replace(SIGN, SIGN_HI);
  return en.includes(SIGN) ? en : `${en}\n\n${SIGN}`;
}

/** The text for one lead: the category text, unless the owner typed their own. */
export const messageFor = (row, template) =>
  template === DEFAULT_MESSAGE ? CATEGORY_MESSAGES[row.kind ?? row.category] ?? DEFAULT_MESSAGE : template;
