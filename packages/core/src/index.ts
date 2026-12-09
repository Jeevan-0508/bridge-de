export type Jurisdiction = "federal" | "state" | "municipal" | "regional";

export type SourceRef = {
  url: string;
  publisher: string;
  reliability: "official" | "institutional";
  checkedAt: string;
};

export type KnowledgeEntry = {
  id: string;
  title: string;
  category: string;
  germanTerms: string[];
  explanation: string;
  jurisdiction: Jurisdiction;
  region?: string;
  authority: string;
  requiredDocuments: string[];
  process: string[];
  officialSources: SourceRef[];
  verifiedAt: string;
  freshnessDays: number;
  uncertainty: string[];
};

export type Obligation = { text: string; required: boolean; evidence: string; prohibited?: boolean };
export type Deadline = { text: string; evidence: string };
export type Amount = { value: string; evidence: string };

export type ExplanationResult = {
  originalText: string;
  literalTranslation: string;
  naturalTranslation: string;
  plainLanguageExplanation: string;
  whyItMatters: string;
  obligations: Obligation[];
  optionalActions: string[];
  deadlines: Deadline[];
  amounts: Amount[];
  uncertainty: string[];
  warning?: "legal" | "medical" | "tax" | "immigration";
  mode: "offline-rules";
};

export type CapabilityKind = "translation" | "ocr";
export type CapabilitySource = "local" | "provider";
export type CapabilityState = "available" | "not-configured" | "offline" | "error";
export type CapabilityStatus = { kind: CapabilityKind; source: CapabilitySource; state: CapabilityState; label: string; detail: string };
export type CapabilityFailure = { ok: false; status: CapabilityStatus; message: string };
export type CapabilityResult<T> = { ok: true; value: T } | CapabilityFailure;
export type TranslationRequest = { text: string; sourceLanguage: string; targetLanguage: string };
export type TranslationResult = { sourceText: string; translatedText: string; source: CapabilitySource };
export type OcrRequest = { image: Blob; fileName?: string; mimeType?: string };
export type OcrResult = { text: string; source: CapabilitySource; fileName?: string };
export type TranslationCapability = { kind: "translation"; status: CapabilityStatus; translate(request: TranslationRequest): Promise<CapabilityResult<TranslationResult>> };
export type OcrCapability = { kind: "ocr"; status: CapabilityStatus; extractText(request: OcrRequest): Promise<CapabilityResult<OcrResult>> };
export type CapabilityBoundary = { translation: TranslationCapability | null; ocr: OcrCapability | null };

export type ChecklistItem = {
  id: string;
  title: string;
  status: "todo" | "done";
  dueDate?: string;
  sourceEntryId?: string;
};

export const emergencyContacts = [
  { number: "112", label: "Emergency services", german: "Notruf", detail: "Fire, ambulance, or immediate danger." },
  { number: "110", label: "Police", german: "Polizei", detail: "Immediate police assistance." },
  { number: "116117", label: "Medical on-call service", german: "Ärztlicher Bereitschaftsdienst", detail: "Urgent medical help when it is not life-threatening." }
] as const;

export const phrases = [
  { de: "Ich brauche Hilfe.", en: "I need help." },
  { de: "Bitte sprechen Sie langsam.", en: "Please speak slowly." },
  { de: "Ich spreche nur ein wenig Deutsch.", en: "I speak only a little German." },
  { de: "Wo ist die nächste Notaufnahme?", en: "Where is the nearest emergency department?" }
] as const;

const glossary: Record<string, string> = {
  Anmeldung: "residence registration",
  Ummeldung: "change-of-address registration",
  Abmeldung: "deregistration",
  Bescheid: "official decision or notice",
  Frist: "deadline",
  muss: "must",
  müssen: "must",
  kann: "can / may",
  können: "can / may",
  darf: "is permitted to",
  soll: "should / is expected to",
  Wohnungsgeberbestätigung: "landlord's confirmation of move-in",
  Ausländerbehörde: "foreigners authority",
  Bürgeramt: "citizens' office",
  Warmmiete: "rent including common heating costs",
  Kaltmiete: "rent excluding additional costs",
  Nebenkosten: "additional housing costs",
  Kaution: "rental deposit",
  Krankenversicherung: "health insurance",
  Arbeitslosengeld: "unemployment benefit",
  Deutschlandticket: "Germany-wide local-transport pass"
};

function unique<T>(items: T[]): T[] { return [...new Set(items)]; }

export function translateKnownTerms(text: string): string {
  let result = text;
  for (const [de, en] of Object.entries(glossary)) {
    result = result.replace(new RegExp(`\\b${de}\\b`, "gi"), en);
  }
  return result;
}

export function getUnconfiguredCapabilityStatus(kind: CapabilityKind): CapabilityStatus {
  return { kind, source: "provider", state: "not-configured", label: kind === "translation" ? "Translation provider" : "Image OCR", detail: "No provider is configured. Nothing will be uploaded or processed remotely." };
}
export function getCapabilityStatus(boundary: CapabilityBoundary, kind: CapabilityKind): CapabilityStatus { return boundary[kind]?.status ?? getUnconfiguredCapabilityStatus(kind); }
export function createLocalGlossaryTranslationCapability(): TranslationCapability {
  const status: CapabilityStatus = { kind: "translation", source: "local", state: "available", label: "Local term glossary", detail: "Available offline for known German terms; it is not a full provider translation." };
  return { kind: "translation", status, async translate(request) { const sourceText = request.text.trim(); if (!sourceText) return { ok: false, status: { ...status, state: "error" }, message: "Enter text before requesting translation." }; return { ok: true, value: { sourceText, translatedText: translateKnownTerms(sourceText), source: "local" } }; } };
}

export function analyseGermanText(text: string): ExplanationResult {
  const originalText = text.trim();
  const lower = originalText.toLowerCase();
  const obligations: Obligation[] = [];
  const optionalActions: string[] = [];
  const deadlines: Deadline[] = [];
  const amounts: Amount[] = [];
  const uncertainty: string[] = [];

  const sentences = originalText.split(/(?<=[.!?])\s+/).filter(Boolean);
  for (const sentence of sentences) {
    const negatedRequirement = /\b(?:muss|müssen)\b[^.!?]*\bnicht\b|\bnicht\b[^.!?]*\berforderlich\b/i.test(sentence);
    const prohibition = /\b(?:darf|dürfen|kann|können)\b[^.!?]*\bnicht\b/i.test(sentence);
    if (/\bmuss\b|\bmüssen\b|\bverpflichtet\b|\berforderlich\b/i.test(sentence) && !negatedRequirement) {
      obligations.push({ text: sentence, required: true, evidence: sentence });
    } else if (prohibition) {
      obligations.push({ text: sentence, required: true, evidence: sentence, prohibited: true });
    } else if (negatedRequirement) {
      uncertainty.push(`Negative wording detected: “${sentence}” is not presented as a mandatory action by the offline rules.`);
    }
    if (/\bkann\b|\bkönnen\b|\bdarf\b|\bmöglich\b|\boptional\b/i.test(sentence) && !prohibition) {
      optionalActions.push(sentence);
    }
    if (/\bsoll(?:en)?\b/i.test(sentence)) uncertainty.push(`“soll” can express an expectation or recommendation: “${sentence}”`);
  }

  const timePattern = /innerhalb\s+von\s+\d+\s+(?:Tag(?:en|e)?|Woche(?:n)?|Monat(?:en)?)/gi;
  for (const match of originalText.match(timePattern) ?? []) deadlines.push({ text: match, evidence: match });
  const datePattern = /\b\d{1,2}\.\d{1,2}\.\d{2,4}\b/g;
  for (const match of originalText.match(datePattern) ?? []) deadlines.push({ text: match, evidence: match });
  const amountPattern = /(?:(?:€|EUR)\s*\d{1,3}(?:[. ]\d{3})*(?:,\d{2})?|\d{1,3}(?:[. ]\d{3})*(?:,\d{2})?\s*(?:€|EUR))/gi;
  for (const match of originalText.match(amountPattern) ?? []) amounts.push({ value: match.trim(), evidence: match });

  if (/ausländer|aufenthalt|visum|residenz|immigration/i.test(lower)) uncertainty.push("Immigration procedures vary by nationality, permit, and local authority. Confirm with the responsible authority.");
  if (/bescheid|frist|muss|verpflichtet|vertrag/i.test(lower)) uncertainty.push("This is an informational explanation, not legal advice. Keep the original document and confirm unclear obligations.");
  if (/arzt|medizin|krank|symptom|rezept|kranken/i.test(lower)) uncertainty.push("This is administrative information only and does not diagnose or replace a medical professional.");

  const warning = /ausländer|aufenthalt|visum|residenz/i.test(lower)
    ? "immigration"
    : /arzt|medizin|krank|symptom|rezept|kranken/i.test(lower)
      ? "medical"
      : /steuer|finanzamt|brutto|netto|elster/i.test(lower)
        ? "tax"
        : /bescheid|vertrag|frist|muss|verpflichtet/i.test(lower) ? "legal" : undefined;

  const literalTranslation = translateKnownTerms(originalText);
  const mandatorySummary = obligations.length > 0 ? `${obligations.length} instruction(s) look mandatory because of words such as “muss” or “verpflichtet”.` : "No mandatory instruction was detected by the offline rules.";
  const deadlineSummary = deadlines.length > 0 ? `Detected deadline signal: ${deadlines.map((d) => d.text).join(", ")}.` : "No explicit deadline was detected.";
  const plainLanguageExplanation = `${mandatorySummary} ${deadlineSummary} Review the highlighted evidence against the original text before acting.`;
  const naturalTranslation = literalTranslation
    .replace(/registration office/gi, "registration office")
    .replace(/official decision or notice/gi, "official notice");

  return {
    originalText,
    literalTranslation,
    naturalTranslation,
    plainLanguageExplanation,
    whyItMatters: obligations.length || deadlines.length || amounts.length ? "The document contains signals that may affect a deadline, payment, or required action." : "This looks like general information; context may change the meaning.",
    obligations: unique(obligations.map((item) => JSON.stringify(item))).map((item) => JSON.parse(item) as Obligation),
    optionalActions: unique(optionalActions),
    deadlines: unique(deadlines.map((item) => JSON.stringify(item))).map((item) => JSON.parse(item) as Deadline),
    amounts: unique(amounts.map((item) => JSON.stringify(item))).map((item) => JSON.parse(item) as Amount),
    uncertainty: unique(uncertainty),
    warning,
    mode: "offline-rules"
  };
}

export function isStale(entry: Pick<KnowledgeEntry, "verifiedAt" | "freshnessDays">, now = new Date()): boolean {
  const verifiedAt = new Date(entry.verifiedAt);
  const ageDays = (now.getTime() - verifiedAt.getTime()) / 86_400_000;
  return ageDays > entry.freshnessDays;
}

const official = (url: string, publisher: string): SourceRef => ({ url, publisher, reliability: "official", checkedAt: "2026-12-09" });

export const knowledgeEntries: KnowledgeEntry[] = [
  { id: "anmeldung", title: "Register a residence (Anmeldung)", category: "Government", germanTerms: ["Anmeldung", "Meldebehörde", "Wohnungsgeberbestätigung"], explanation: "Register a new home with the responsible municipality. The federal service describes a two-week deadline after moving in and the documents normally requested.", jurisdiction: "municipal", region: "Germany; example service for Bavaria", authority: "Responsible registration office / Bürgeramt", requiredDocuments: ["Valid ID or passport", "Landlord confirmation of move-in", "Registration form where required"], process: ["Find the authority for your new address", "Check whether online registration is available", "Prepare original documents and confirm local requirements"], officialSources: [official("https://verwaltung.bund.de/leistungsverzeichnis/en/leistung/99115005104001/herausgeber/BY-365/region/093620000000", "Bundesportal")], verifiedAt: "2026-12-09", freshnessDays: 30, uncertainty: ["Availability and document details vary by municipality."] },
  { id: "residence-permit", title: "Residence permit information", category: "Government", germanTerms: ["Aufenthaltstitel", "Ausländerbehörde", "eAT"], explanation: "Residence-permit steps depend on nationality, purpose of stay, and local foreigners authority. Use the official authority as the source of truth.", jurisdiction: "municipal", authority: "Local Ausländerbehörde", requiredDocuments: ["Permit-specific documents", "Identity document", "Proof requested by the authority"], process: ["Identify your permit category", "Check the responsible local authority", "Ask the authority which current documents and appointment route apply"], officialSources: [official("https://www.make-it-in-germany.com/en/visa-residence", "Make it in Germany")], verifiedAt: "2026-12-09", freshnessDays: 30, uncertainty: ["This card is orientation only and does not determine eligibility."] },
  { id: "integration-courses", title: "Integration and vocational language courses", category: "Integration", germanTerms: ["Integrationskurs", "Berufssprachkurs", "Berechtigungsschein"], explanation: "BAMF describes integration and vocational language courses and provides a course-finder for local providers.", jurisdiction: "federal", authority: "Federal Office for Migration and Refugees (BAMF)", requiredDocuments: ["Certificate of eligibility where applicable", "Personal documents requested by the provider"], process: ["Check eligibility or permission", "Find a provider in BAMF-NAvI", "Confirm start date, cost contribution, and attendance conditions"], officialSources: [official("https://bamf-navi.bamf.de/en/Themen/Integrationskurse/", "BAMF-NAvI"), official("https://www.bamf.de/EN/Themen/Integration/ZugewanderteTeilnehmende/zugewanderteteilnehmende-node.html", "BAMF")], verifiedAt: "2026-12-09", freshnessDays: 60, uncertainty: ["Eligibility and cost exemptions depend on individual circumstances."] },
  { id: "job-search", title: "Official employment support", category: "Employment", germanTerms: ["Agentur für Arbeit", "Jobcenter", "Arbeitslosengeld"], explanation: "Official employment support is provided through the Federal Employment Agency and local Jobcenter structures. BRIDGE DE links to the official service rather than promising benefit eligibility.", jurisdiction: "federal", authority: "Bundesagentur für Arbeit / local Jobcenter", requiredDocuments: ["Identity and residence documents as requested", "Employment history where relevant"], process: ["Use the official job portal", "Check which local office is responsible", "Ask the office to confirm eligibility and deadlines"], officialSources: [official("https://www.arbeitsagentur.de/en", "Bundesagentur für Arbeit")], verifiedAt: "2026-12-09", freshnessDays: 60, uncertainty: ["Benefits, funding, and eligibility must be confirmed by the responsible office."] },
  { id: "transport", title: "German rail and local transport", category: "Transport", germanTerms: ["ICE", "IC", "RE", "RB", "S-Bahn", "Deutschlandticket"], explanation: "Train types and ticket restrictions differ. Use official DB or local transport links for live departures, prices, platforms, and disruption information.", jurisdiction: "regional", region: "Germany; initial focus Bavaria", authority: "Deutsche Bahn and local transport associations", requiredDocuments: ["Valid ticket or travel authorization"], process: ["Check the official journey planner", "Read the ticket's train restrictions", "Use passenger-rights guidance when a journey is disrupted"], officialSources: [official("https://int.bahn.de/en", "Deutsche Bahn"), official("https://www.vgn.de/en/", "VGN")], verifiedAt: "2026-12-09", freshnessDays: 7, uncertainty: ["BRIDGE DE does not provide live departures or platform data in this release."] },
  { id: "passenger-rights", title: "Rail passenger rights", category: "Transport", germanTerms: ["Fahrgastrechte", "Verspätung", "Anschluss"], explanation: "DB publishes passenger-rights rules and claim routes. Keep tickets and evidence when a journey is disrupted.", jurisdiction: "federal", authority: "Deutsche Bahn / carrier responsible for the journey", requiredDocuments: ["Ticket", "Delay or journey evidence", "Claim details"], process: ["Check the official rules", "Keep original ticket evidence", "Use the carrier's claim route"], officialSources: [official("https://int.bahn.de/en/booking-information/passenger-rights/legal-regulations", "Deutsche Bahn")], verifiedAt: "2026-12-09", freshnessDays: 30, uncertainty: ["Entitlements can depend on ticket and journey details."] },
  { id: "housing", title: "Rental vocabulary", category: "Housing", germanTerms: ["Kaltmiete", "Warmmiete", "Nebenkosten", "Kaution", "SCHUFA"], explanation: "Kaltmiete is rent before additional costs; Warmmiete generally includes listed additional housing costs. Check the contract for what is included.", jurisdiction: "federal", authority: "Landlord, tenant advice service, or local authority", requiredDocuments: ["Rental application documents requested by the landlord"], process: ["Separate base rent from additional costs", "Read deposit terms", "Confirm utilities and heating in writing"], officialSources: [official("https://www.bmwsb.bund.de/SharedDocs/downloads/Webs/BMWSB/DE/publikationen/wohnen/auf-wohnungssuche-in-deutschland-en.pdf?__blob=publicationFile&v=3", "Federal Ministry for Housing")], verifiedAt: "2026-12-09", freshnessDays: 90, uncertainty: ["Contract terms and local advice vary."] },
  { id: "healthcare", title: "Finding medical help", category: "Healthcare", germanTerms: ["Hausarzt", "Facharzt", "Apotheke", "116117"], explanation: "For urgent but non-life-threatening medical help, 116117 is the German medical on-call service. Use 112 for emergencies.", jurisdiction: "federal", authority: "Emergency services and 116117", requiredDocuments: ["Health insurance card where requested"], process: ["Use 112 for immediate danger", "Use 116117 for urgent non-life-threatening help", "Ask a practice or insurer about appointment routes"], officialSources: [official("https://www.116117.de/en/", "116117")], verifiedAt: "2026-12-09", freshnessDays: 30, uncertainty: ["This is navigation information, not diagnosis or medical advice."] },
  { id: "tax", title: "Salary and tax orientation", category: "Finance", germanTerms: ["Brutto", "Netto", "Steuer-ID", "ELSTER"], explanation: "Gross and net salary are different concepts. Tax class, insurance, and individual circumstances affect the result; use official tax services for personal filings.", jurisdiction: "federal", authority: "Tax office / ELSTER", requiredDocuments: ["Tax identification information requested by the official service"], process: ["Keep payslips", "Use ELSTER for supported services", "Ask the tax office or adviser about individual cases"], officialSources: [official("https://www.elster.de/eportal/start", "ELSTER")], verifiedAt: "2026-12-09", freshnessDays: 90, uncertainty: ["BRIDGE DE does not calculate personal tax liability in this release."] },
  { id: "education", title: "Education and qualification recognition", category: "Education", germanTerms: ["Ausbildung", "Weiterbildung", "Anerkennung"], explanation: "Recognition depends on the profession and authority. The official recognition portal helps identify the responsible route.", jurisdiction: "federal", authority: "Recognition in Germany portal / responsible authority", requiredDocuments: ["Qualification documents", "Translations where required by the authority"], process: ["Identify the target profession", "Use the official recognition finder", "Confirm document and language requirements"], officialSources: [official("https://www.anerkennung-in-deutschland.de/en/interest/finder/profession", "Anerkennung in Deutschland")], verifiedAt: "2026-12-09", freshnessDays: 90, uncertainty: ["Requirements depend on the profession and federal state."] },
  { id: "everyday", title: "Everyday German essentials", category: "Everyday life", germanTerms: ["Pfand", "Restmüll", "Biomüll", "Feiertag"], explanation: "Everyday services such as deposits, waste separation, shop opening times, and public holidays are often local or state-specific.", jurisdiction: "municipal", authority: "Local municipality or service provider", requiredDocuments: [], process: ["Check local collection and holiday information", "Look for the deposit symbol on eligible packaging", "Expect many shops to close on Sundays and public holidays"], officialSources: [official("https://www.govdata.de/", "GovData")], verifiedAt: "2026-12-09", freshnessDays: 180, uncertainty: ["Rules and dates can vary by municipality."] },
  { id: "driving", title: "Driving and vehicle administration", category: "Driving", germanTerms: ["Führerschein", "TÜV", "Umweltzone"], explanation: "Licence conversion, registration, inspections, insurance, and environmental-zone rules are handled through the responsible authority and current official guidance.", jurisdiction: "state", authority: "Local vehicle registration and licensing authorities", requiredDocuments: ["Licence and vehicle documents as requested"], process: ["Check whether conversion is required", "Confirm appointment and document requirements", "Check current environmental-zone information"], officialSources: [official("https://verwaltung.bund.de/leistungsverzeichnis/en", "Bundesportal")], verifiedAt: "2026-12-09", freshnessDays: 90, uncertainty: ["Recognition rules vary by country of licence and local authority."] },
  { id: "family", title: "Family and childcare orientation", category: "Family", germanTerms: ["Kindergarten", "Kita", "Elterngeld"], explanation: "Family services and childcare availability are managed across federal, state, and municipal systems. Use the responsible local service for applications.", jurisdiction: "federal", authority: "Local youth welfare office and family services", requiredDocuments: ["Family documents requested by the service"], process: ["Identify the service and responsible local office", "Ask about waiting lists and deadlines", "Keep decisions and correspondence"], officialSources: [official("https://familienportal.de/familienportal/familienleistungen", "Familienportal")], verifiedAt: "2026-12-09", freshnessDays: 90, uncertainty: ["Eligibility and waiting times vary by service and location."] },
  { id: "emergency", title: "Emergency numbers", category: "Emergency", germanTerms: ["Notruf", "Polizei", "Notaufnahme"], explanation: "Emergency information is bundled locally so it remains accessible without login, internet, or AI.", jurisdiction: "federal", authority: "German emergency services", requiredDocuments: [], process: ["Call 112 for medical/fire emergencies", "Call 110 for police emergencies", "Call 116117 for urgent non-life-threatening medical help"], officialSources: [official("https://www.bundesregierung.de/breg-en/service/archive/emergency-numbers-1814172", "German Federal Government")], verifiedAt: "2026-12-09", freshnessDays: 365, uncertainty: ["If you are unsure in an immediate emergency, call 112."] }
];

export function getKnowledgeEntry(id: string): KnowledgeEntry | undefined { return knowledgeEntries.find((entry) => entry.id === id); }
