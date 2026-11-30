// Edit this file to change business details. Anything in [BRACKETS] is a placeholder still needed from the owner.
export default {
  name: "Triidenx IT Solutions",
  domain: "[NEW DOMAIN]",        // e.g. "triidenx.ca" once bought,
  url: "https://[NEW DOMAIN]",     // full https address once the domain is bought,
  city: "Toronto",
  region: "Ontario",
  radiusKm: 60,                 // kept for schema only; public copy uses the service area lines below
  onsiteArea: "Ontario",        // where we do on-site visits
  remoteArea: "Canada",         // where we offer remote support ("" = no remote support)
  localSEO: false,              // true = add " in Toronto, Ontario" to page titles (better local ranking, less "universal")
  phone: "437-974-1444",          // e.g. "416-555-0123"  (digits and dashes)
  email: "rahat.bhargav19@outlook.com",
  hours: "[BUSINESS HOURS]",   // e.g. "Mon to Sat, 8am to 8pm",
  responseTime: "as soon as possible",
  warranty: "[WARRANTY TERMS]",
  checkup: "[TECH CHECKUP SCOPE/PRICE]",
  bookingLink: "",          // Cal.com / Google Calendar link. Empty = booking box hidden.
  ga4Id: "",                // e.g. "G-XXXXXXXXXX". Empty = analytics never loads, no cookie notice.
  assistant: "qa",          // "qa" = answers from qa.json in the browser (free, no API). "ai" = Claude API (needs ANTHROPIC_API_KEY, see DEPLOY.md). false = hidden.
  web3formsKey: "[FORM KEY]", // Free key from web3forms.com (sent to your email)
  reviews: [],              // Add real reviews: { quote: "...", name: "First L.", }
  aboutMe: "[ABOUT ME]"
};
