// Edit this file to change business details. Anything in [BRACKETS] is a placeholder still needed from the owner.
export default {
  name: "Triidenx IT Solutions",
  domain: "triidenx.com",
  url: "https://triidenx.com",
  city: "Toronto",
  region: "Ontario",
  radiusKm: 300,                // schema only (not shown): on-site focus is about 300 km around the GTA
  // schema only (not shown on pages): areas served first, in order of priority
  priorityAreas: {
    counties: ["Grey County","Bruce County","Dufferin County","Huron County","Middlesex County"],
    cities: ["Owen Sound","Durham","Dundalk","Chatsworth","Wiarton","Hanover","Shelburne","Orangeville","Mulmur","Melancthon","Sauble Beach","Tara","Kincardine","Goderich","Wingham","London","Strathroy",
             "Toronto","Mississauga","Brampton","Vaughan","Markham","Richmond Hill","Oakville","Burlington","Hamilton","Milton","Caledon","Newmarket","Aurora","Barrie","Oshawa","Whitby","Ajax","Pickering","Guelph","Kitchener","Waterloo","Cambridge","Peterborough","St. Catharines","Niagara Falls"]
  },
  onsiteArea: "Ontario",        // where we do on-site visits
  remoteArea: "Canada",         // where we offer remote support ("" = no remote support)
  localSEO: false,              // true = add " in Toronto, Ontario" to page titles (better local ranking, less "universal")
  phone: "437-974-1444",          // e.g. "416-555-0123"  (digits and dashes)
  email: "info@triidenx.com",
  hours: "",   // not published; to show hours later, e.g. "Mon to Fri, 9am to 5pm"
  responseTime: "as soon as possible",
  bookingLink: "",          // Cal.com / Google Calendar link. Empty = booking box hidden.
  ga4Id: "",                // e.g. "G-XXXXXXXXXX". Empty = analytics never loads, no cookie notice.
  assistant: "qa",          // "qa" = answers from qa.json in the browser (free, no API). "ai" = Claude API (needs ANTHROPIC_API_KEY, see DEPLOY.md). false = hidden.
  web3formsKey: "e235c50d-1a0b-4c92-9fca-c6c153aa9e46", // Free key from web3forms.com (sent to your email)
  legalUpdated: "December 3, 2026", // Privacy and Terms approval date; empty = DRAFT banner
  privacyUpdated: "December 5, 2026", // Privacy Policy last change (overrides legalUpdated on that page)
  social: ["https://www.linkedin.com/company/triidenx"], // public business profiles (schema sameAs + footer)
  reviews: [],              // Add real reviews: { quote: "...", name: "First L.", }
};
