import type { RawAnalysis } from "./analysis";

/** Hand-written example analysis for the bundled sample request only. Not AI output. */
export const DEMO_ANALYSIS: RawAnalysis = {
  summary:
    "A bakery wants a website with a homepage, menu page and contact page, so customers can get in touch. Photos will be supplied by the client later. Style and timing are described only in general terms.",
  items: [
    { status: "confirmed", category: "deliverable", label: "Website for the bakery", detail: "The client asks for a website for their bakery.", quotes: ["Build a modern website for our bakery"] },
    { status: "confirmed", category: "deliverable", label: "Homepage", detail: "A homepage is explicitly requested.", quotes: ["We need a homepage"] },
    { status: "confirmed", category: "deliverable", label: "Menu page", detail: "A menu page is explicitly requested.", quotes: ["menu and contact page"] },
    { status: "confirmed", category: "deliverable", label: "Contact page", detail: "A contact page is explicitly requested.", quotes: ["menu and contact page"] },
    { status: "confirmed", category: "responsibility", label: "Client supplies photos", detail: "The client says they will provide photos.", quotes: ["We will share photos later"] },
    { status: "unclear", category: "feature", label: "How customers contact the bakery", detail: "Contact is required, but the method (form, email link, phone, map, WhatsApp) is not specified.", quotes: ["Customers should be able to contact us"] },
    { status: "unclear", category: "timeline", label: "Deadline", detail: "“Quickly” signals urgency but gives no date.", quotes: ["quickly"] },
    { status: "unclear", category: "constraint", label: "Visual style", detail: "“Modern” is subjective; no references, brand colours or examples given.", quotes: ["modern"] },
    { status: "unclear", category: "content", label: "When photos arrive", detail: "Photos are promised “later” with no date, which may block design and launch.", quotes: ["We will share photos later"] },
    { status: "missing", category: "content", label: "Text content and menu items", detail: "Who writes page copy and supplies menu items and prices is not addressed.", quotes: [] },
    { status: "missing", category: "budget", label: "Budget", detail: "No budget or pricing expectation is mentioned.", quotes: [] },
    { status: "missing", category: "technical", label: "Domain, hosting and platform", detail: "No mention of an existing domain, hosting or preferred platform/CMS.", quotes: [] },
    { status: "missing", category: "responsibility", label: "Ongoing updates", detail: "Not stated who will update the menu after launch.", quotes: [] },
    { status: "missing", category: "acceptance", label: "Acceptance criteria", detail: "No definition of when the site is considered finished or how many revision rounds are included.", quotes: [] },
  ],
  vagueTerms: [
    { term: "modern", quote: "Build a modern website", clarification: "Ask for 2–3 example sites they like, brand colours and logo." },
    { term: "quickly", quote: "for our bakery quickly", clarification: "Ask for a specific launch date and whether it is fixed." },
    { term: "later", quote: "We will share photos later", clarification: "Ask for a date photos will be delivered, and what happens if they are late." },
  ],
  questions: [
    { question: "What date do you need the website live, and is that date fixed?", priority: "high", reason: "“Quickly” has no date; timing drives the whole schedule." },
    { question: "How should customers contact you — a contact form, email, phone, WhatsApp, map/address, or a mix?", priority: "high", reason: "Determines the main feature on the contact page." },
    { question: "What budget do you have in mind for this project?", priority: "high", reason: "No budget is mentioned; it sets the size of the scope." },
    { question: "Who will write the page text and provide the menu items and prices?", priority: "medium", reason: "Content ownership affects effort and timeline." },
    { question: "When will the photos be ready, and should I use placeholders until then?", priority: "medium", reason: "Late photos can delay launch." },
    { question: "Can you share 2–3 websites whose look you like, plus your logo and colours?", priority: "medium", reason: "“Modern” needs concrete references." },
    { question: "Do you already have a domain and hosting, or should I set these up?", priority: "low", reason: "Affects setup tasks but not page scope." },
    { question: "Will you need to update the menu yourselves after launch?", priority: "low", reason: "May require an editable menu or CMS." },
  ],
};
