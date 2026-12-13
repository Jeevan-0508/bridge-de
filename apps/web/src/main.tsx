/// <reference types="vite/client" />
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { analyseGermanText, emergencyContacts, isStale, knowledgeEntries, phrases, type ChecklistItem, type ExplanationResult, type KnowledgeEntry } from "@bridge/core";
import { getAssistantCapabilityStatus, getWebAssistantCapabilityStatuses, type WebAssistantCapabilityStatus } from "./capabilities";
import { AssistantTabs } from "./assistant-tabs";
import { createAssistantPresentation } from "./assistant-presentation";
import { captureNativeRegion, isNativeWindowsShell } from "./nativeCapture";
import { recognizeGermanFile, recognizeGermanImage } from "./ocr";
import { translateGermanToEnglish } from "./translation";
import { listen } from "@tauri-apps/api/event";
import { CaptureOverlay } from "./capture-overlay";
import "./styles.css";
import "./accessibility.css";
import "./capabilities.css";
import "./assistant-tabs.css";

type Route = "home" | "understand" | "knowledge" | "checklist" | "emergency" | "settings" | "capture";
type Lang = "en" | "de";
const SAMPLE = "Sie müssen sich innerhalb von 2 Wochen bei der zuständigen Meldebehörde anmelden. Die Gebühr beträgt 12,50 €. Sie können den Termin online anfragen.";
const initialChecklist: ChecklistItem[] = [
  { id: "welcome", title: "Confirm which local office is responsible for your address", status: "todo", sourceEntryId: "anmeldung" },
  { id: "emergency", title: "Save the German emergency numbers", status: "todo", sourceEntryId: "emergency" }
];
function readChecklist(): ChecklistItem[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem("bridge.checklist") || "null");
    if (!Array.isArray(parsed)) return initialChecklist;
    return parsed.filter((item): item is ChecklistItem => typeof item === "object" && item !== null && typeof (item as ChecklistItem).id === "string" && typeof (item as ChecklistItem).title === "string" && ((item as ChecklistItem).status === "todo" || (item as ChecklistItem).status === "done")).slice(0, 100);
  } catch { return initialChecklist; }
}

function getRoute(): Route {
  const value = window.location.hash.replace("#", "") as Route;
  return ["home", "understand", "knowledge", "checklist", "emergency", "settings", "capture"].includes(value) ? value : "home";
}

function useRoute() {
  const [route, setRoute] = useState<Route>(getRoute());
  useEffect(() => { const onHash = () => setRoute(getRoute()); window.addEventListener("hashchange", onHash); return () => window.removeEventListener("hashchange", onHash); }, []);
  return route;
}

function App() {
  const route = useRoute();
  return route === "capture" ? <CaptureOverlay /> : <ShellApp route={route} />;
}

function ShellApp({ route }: { route: Route }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem("bridge.lang") === "de" ? "de" : "en"));
  const skipNextLangPersist = useRef(false);
  const [online, setOnline] = useState(navigator.onLine);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(readChecklist);
  useEffect(() => { document.documentElement.lang = lang; if (skipNextLangPersist.current) { skipNextLangPersist.current = false; return; } localStorage.setItem("bridge.lang", lang); }, [lang]);
  useEffect(() => { document.getElementById("main-content")?.focus(); }, [route]);
  useEffect(() => { localStorage.setItem("bridge.checklist", JSON.stringify(checklist)); }, [checklist]);
  useEffect(() => {
    if (!isNativeWindowsShell()) return;
    let unlisten: (() => void) | undefined;
    void listen("navigate-settings", () => { window.location.hash = "settings"; }).then((dispose) => { unlisten = dispose; });
    return () => { unlisten?.(); };
  }, []);
  useEffect(() => {
    if (!isNativeWindowsShell()) return;
    let unlisten: (() => void) | undefined;
    void listen("global-capture-request", () => {
      if (window.location.hash !== "#understand") window.location.hash = "understand";
      window.setTimeout(() => window.dispatchEvent(new Event("bridge-de-global-capture")), 250);
    }).then((dispose) => { unlisten = dispose; });
    return () => { unlisten?.(); };
  }, []);
  useEffect(() => { const up = () => setOnline(true); const down = () => setOnline(false); window.addEventListener("online", up); window.addEventListener("offline", down); const isWebDeployment = window.location.hostname !== "tauri.localhost" && (window.location.protocol === "http:" || window.location.protocol === "https:"); if ("serviceWorker" in navigator && isWebDeployment) navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined); return () => { window.removeEventListener("online", up); window.removeEventListener("offline", down); }; }, []);
  const copy = (text: string) => navigator.clipboard?.writeText(text).catch(() => undefined);
  const addChecklist = (item: ChecklistItem) => setChecklist((current) => current.some((existing) => existing.title === item.title) ? current : [...current, item]);
  const toggleChecklist = (id: string) => setChecklist((current) => current.map((item) => item.id === id ? { ...item, status: item.status === "done" ? "todo" : "done" } : item));
  const exportData = () => { const blob = new Blob([JSON.stringify({ checklist, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "bridge-de-data.json"; anchor.click(); URL.revokeObjectURL(url); };
  const deleteData = () => { localStorage.removeItem("bridge.checklist"); localStorage.removeItem("bridge.lang"); skipNextLangPersist.current = true; setLang("en"); setChecklist([]); };

  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="topbar">
      <a className="brand" href="#home" aria-label="BRIDGE DE home"><span className="brand-mark">BD</span><span><strong>BRIDGE DE</strong><small>Germany, decoded.</small></span></a>
      <nav aria-label="Primary navigation">
        <a className={route === "knowledge" ? "active" : ""} aria-current={route === "knowledge" ? "page" : undefined} href="#knowledge">{lang === "de" ? "Wissen" : "Knowledge"}</a>
        <a className={route === "checklist" ? "active" : ""} aria-current={route === "checklist" ? "page" : undefined} href="#checklist">{lang === "de" ? "Meine Liste" : "My list"}</a>
        <a className="emergency-link" href="#emergency">{lang === "de" ? "Notfall" : "Emergency"}</a>
      </nav>
      <div className="top-actions"><a className="mobile-emergency" href="#emergency">{lang === "de" ? "Notfall" : "Emergency"}</a><span className={online ? "status online" : "status"} role="status"><i />{online ? "Online" : "Offline"}</span><button className="icon-button" onClick={() => setLang(lang === "en" ? "de" : "en")} aria-label="Switch interface language">{lang.toUpperCase()}</button></div>
    </header>
    <main id="main-content" tabIndex={-1}>
      {route === "home" && <Home lang={lang} />}
      {route === "understand" && <Understand copy={copy} addChecklist={addChecklist} />}
      {route === "knowledge" && <Knowledge />}
      {route === "checklist" && <Checklist items={checklist} toggle={toggleChecklist} add={addChecklist} exportData={exportData} deleteData={deleteData} />}
      {route === "emergency" && <Emergency />}
      {route === "settings" && <Settings online={online} lang={lang} setLang={setLang} exportData={exportData} deleteData={deleteData} />}
    </main>
    <footer><span>Local-first by default · No account required · Information, not professional advice</span><a href="#settings">Privacy controls</a></footer>
  </div>;
}

function Home({ lang }: { lang: Lang }) {
  const t = lang === "de";
  return <>
    <section className="hero section-grid">
      <div className="hero-copy"><p className="eyebrow">A calm layer between you and German bureaucracy</p><h1>{t ? "Deutschland verstehen. Selbstständig handeln." : "Understand Germany. Move forward with confidence."}</h1><p className="lede">{t ? "Erklärt deutsche Informationen, zeigt die Quelle und hilft beim nächsten Schritt." : "Understand German information, see the source, and keep track of the next step — without sending your documents anywhere by default."}</p><div className="hero-actions"><a className="button primary" href="#understand">{t ? "Text verstehen" : "Understand German text"}<span>→</span></a><a className="button secondary" href="#knowledge">{t ? "Wissen entdecken" : "Explore Germany guidance"}</a></div><p className="trust-note"><span>✓</span> Offline essentials included <span>✓</span> No tracking by default</p></div>
      <div className="hero-card"><div className="card-kicker"><span className="pulse" /> OFFLINE RULES MODE</div><div className="sample-document"><div className="doc-top"><span>BEHÖRDLICHES SCHREIBEN</span><span>12.06.2026</span></div><h3>Wohnsitz anmelden</h3><p>Sie <mark>müssen</mark> sich innerhalb von <mark>2 Wochen</mark> anmelden.</p><div className="doc-callout"><span>↳</span><div><strong>Next step detected</strong><small>Find your responsible registration office</small></div></div></div><div className="card-foot"><span>Original text stays on your device</span><span className="arrow">↗</span></div></div>
    </section>
    <section className="section intro-grid"><div><p className="eyebrow">Built for the moments that slow you down</p><h2>Less guessing.<br /><em>More knowing.</em></h2></div><div className="intro-text"><p>BRIDGE DE turns German terms, letters, and everyday systems into a clear path forward — with official sources, honest uncertainty, and practical next steps.</p><a className="text-link" href="#understand">See how it works <span>→</span></a></div></section>
    <section className="section feature-grid"><Feature index="01" title="Understand the fine print" text="Paste German text and get a structured offline explanation: original, translation, required actions, deadlines, amounts, and uncertainty." href="#understand" /><Feature index="02" title="Know which source to trust" text="Browse Germany-specific guidance with jurisdiction, responsible authority, verification date, and an honest freshness signal." href="#knowledge" /><Feature index="03" title="Keep your next step close" text="Save a local checklist, add appointment notes, export your data, and delete it whenever you want." href="#checklist" /></section>
    <section className="section dark-band"><div><p className="eyebrow light">When seconds matter</p><h2>Emergency information<br /><em>that works offline.</em></h2></div><div className="emergency-mini"><div><strong>112</strong><span>Emergency services<br /><small>Notruf</small></span></div><div><strong>110</strong><span>Police<br /><small>Polizei</small></span></div><div><strong>116117</strong><span>Medical on-call<br /><small>Ärztlicher Bereitschaftsdienst</small></span></div><a href="#emergency">Open emergency screen →</a></div></section>
  </>;
}

function Feature({ index, title, text, href }: { index: string; title: string; text: string; href: string }) { return <a className="feature-card" href={href}><span className="feature-index">{index}</span><h3>{title}</h3><p>{text}</p><span className="card-link">Explore <span>↗</span></span></a>; }

function capabilityStateLabel(state: WebAssistantCapabilityStatus["state"]): string { return state === "available" ? "Available" : state === "not-configured" ? "Not configured" : state === "offline" ? "Offline" : "Unavailable"; }
function CapabilityRow({ status }: { status: WebAssistantCapabilityStatus }) { return <div className="capability-row"><div><strong>{status.label}</strong><span>{status.detail}</span></div><span className={`capability-state ${status.state}`}>{capabilityStateLabel(status.state)}</span></div>; }
function AssistantPanel() {
  const [activated, setActivated] = useState(false);
  const statuses = getWebAssistantCapabilityStatuses();
  return <section className={`assistant-panel ${activated ? "is-activated" : ""}`} aria-labelledby="assistant-panel-title">
    <div className="assistant-panel-heading"><div><span className="result-label">Assistant</span><h3 id="assistant-panel-title">Choose when to use assistance</h3><p>Activation is manual and limited to this page.</p></div><span className={`assistant-state ${activated ? "active" : ""}`} role="status">{activated ? "Text-only active" : "Off"}</span></div>
    <div className="assistant-panel-actions"><button className="button secondary small" type="button" onClick={() => setActivated(true)} disabled={activated}>{activated ? "Text assistant active" : "Activate assistant"}</button>{activated && <button className="text-button" type="button" onClick={() => setActivated(false)}>Deactivate</button>}</div>
    <div className="assistant-capabilities" aria-label="Assistant capability status">{statuses.map((status) => <CapabilityRow key={status.kind} status={status} />)}</div>
    <p className="assistant-disclaimer">{isNativeWindowsShell() ? "Activation never monitors in the background. Capture remains user-initiated, and OCR stays local." : "Activation does not start screen capture or image processing. Pasted text analysis remains local."}</p>
  </section>;
}

function Understand({ copy, addChecklist }: { copy: (text: string) => void; addChecklist: (item: ChecklistItem) => void }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<ExplanationResult | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [captureState, setCaptureState] = useState<"idle" | "capturing" | "ocr">("idle");
  const [captureMessage, setCaptureMessage] = useState<string | null>(null);
  const [providerTranslation, setProviderTranslation] = useState<{ status: WebAssistantCapabilityStatus; text?: string; error?: { message: string; retryable?: boolean } }>({
    status: {
      kind: "translation",
      source: "provider",
      state: "not-configured",
      label: "Local Argos translation",
      detail: "No local Argos provider is configured. The original German remains preserved."
    }
  });
  const ocrStatus = getAssistantCapabilityStatus("ocr");
  const captureStatus = getAssistantCapabilityStatus("capture");
  const analyse = () => {
    if (!text.trim()) return;
    setResult(analyseGermanText(text));
    setProviderTranslation({
      status: {
        kind: "translation",
        source: "provider",
        state: isNativeWindowsShell() ? "offline" : "not-configured",
        label: "Local Argos translation",
        detail: isNativeWindowsShell() ? "Contacting the local Argos provider…" : "No provider is configured for this web release."
      }
    });
    if (isNativeWindowsShell()) {
      void translateGermanToEnglish(text)
        .then(({ text: translated }) => setProviderTranslation({
          status: {
            kind: "translation",
            source: "provider",
            state: "available",
            label: "Local Argos translation",
            detail: "Translated on this device by the configured Argos provider."
          },
          text: translated
        }))
        .catch((error: unknown) => {
          const message = error instanceof Error ? error.message : "The local Argos provider could not translate this text.";
          setProviderTranslation({
            status: {
              kind: "translation",
              source: "provider",
              state: "error",
              label: "Local Argos translation",
              detail: "The local Argos provider did not return a translation."
            },
            error: { message, retryable: true }
          });
        });
    }
  };
  const errorText = (error: unknown) => {
    if (error instanceof Error && error.message.trim()) return error.message;
    if (typeof error === "string" && error.trim()) return error;
    if (error && typeof error === "object" && "message" in error) return String((error as { message?: unknown }).message);
    return "The local capture or OCR step failed.";
  };
  const runLocalOcr = async (label: string, image: ImageData | File) => {
    setCaptureMessage(null);
    setCaptureState("ocr");
    try {
      const ocr = image instanceof File ? await recognizeGermanFile(image) : await recognizeGermanImage(image);
      if (!ocr.text) {
        setCaptureMessage(`OCR returned no text · ${Math.round(ocr.confidence)}% confidence · try a tighter crop with larger text`);
        return;
      }
      setText(ocr.text);
      setImageName(label);
      setCaptureMessage(`Local OCR complete · ${Math.round(ocr.confidence)}% confidence · German + English data`);
    } catch (error) {
      setResult(null);
      setProviderTranslation({
        status: {
          kind: "translation",
          source: "provider",
          state: isNativeWindowsShell() ? "offline" : "not-configured",
          label: "Local Argos translation",
          detail: "No translation is shown until a new text analysis succeeds."
        }
      });
      setCaptureMessage(errorText(error));
    } finally {
      setCaptureState("idle");
    }
  };
  const capture = async () => {
    setCaptureMessage(null);
    setCaptureState("capturing");
    try {
      const image = await captureNativeRegion();
      const imageData = new ImageData(new Uint8ClampedArray(image.rgba), image.width, image.height);
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      canvas.getContext("2d")?.putImageData(imageData, 0, 0);
      setPreviewUrl(canvas.toDataURL("image/png"));
      await runLocalOcr("Windows region capture", imageData);
    } catch (error) {
      setCaptureState("idle");
      setCaptureMessage(errorText(error));
    }
  };
  useEffect(() => {
    if (!isNativeWindowsShell()) return;
    const onGlobalCapture = () => { void capture(); };
    window.addEventListener("bridge-de-global-capture", onGlobalCapture);
    return () => window.removeEventListener("bridge-de-global-capture", onGlobalCapture);
  }, []);
  const handleFile = (file: File | undefined) => {
    if (file) void runLocalOcr(file.name, file);
  };
  return <section className="page section"><div className="page-header"><div><p className="eyebrow">Local-first text assistance</p><h1>Understand German text.</h1><p>Paste a letter, notice, email, or form excerpt. The first pass stays on this device and uses deterministic terminology rules.</p></div><span className="mode-badge"><i /> Offline rules mode</span></div><div className="understand-grid"><div className="input-panel"><div className="panel-heading"><span>1</span><div><h2>Bring your text</h2><p>Paste mode stays on this device.</p></div></div><AssistantPanel /><textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="Paste German text here…" aria-label="German text to understand" /><div className="input-tools"><button className="button secondary small" type="button" onClick={() => setText(SAMPLE)}>Use a safe sample</button><button className="button secondary small" type="button" onClick={() => void capture()} disabled={!isNativeWindowsShell() || captureState !== "idle"} title={captureStatus.detail}>{captureState === "capturing" ? "Select a region…" : captureState === "ocr" ? "Running local OCR…" : "Capture region"}</button><label className="file-button" aria-label="Select image for OCR">{imageName ? `Selected locally: ${imageName}` : `${ocrStatus.label} — ${capabilityStateLabel(ocrStatus.state)}`}<input type="file" accept="image/*" onChange={(event) => handleFile(event.target.files?.[0])} /></label></div>{captureMessage && <p className="privacy-hint" role="status">{captureMessage}</p>}{previewUrl && <img className="capture-preview" src={previewUrl} alt="Preview of the user-selected screenshot region" />}{imageName && <p className="privacy-hint" role="status">Image selected on this device. {ocrStatus.detail}</p>}<button className="button primary full" onClick={analyse} disabled={!text.trim()}>Analyse text <span>→</span></button><p className="privacy-hint">Capture and OCR stay local. Translation remains explicitly labelled until a full provider is configured.</p></div><div className="result-panel">{!result ? <div className="empty-result"><div className="empty-icon">✦</div><h2>Your explanation will appear here</h2><p>We will preserve the source text and show local translation signals, actions, deadlines, and uncertainty separately.</p></div> : <Result result={result} copy={copy} addChecklist={addChecklist} providerTranslation={providerTranslation} />}</div></div></section>;
}

function Result({ result, copy, addChecklist, providerTranslation }: { result: ExplanationResult; copy: (text: string) => void; addChecklist: (item: ChecklistItem) => void; providerTranslation: { status: WebAssistantCapabilityStatus; text?: string; error?: { message: string; retryable?: boolean } } }) { return <AssistantTabs presentation={createAssistantPresentation(result, { providerTranslationStatus: providerTranslation.status, providerTranslationText: providerTranslation.text, translationError: providerTranslation.error })} onCopy={copy} addChecklist={addChecklist} />; }

function Knowledge() { const [query, setQuery] = useState(""); const filtered = knowledgeEntries.filter((entry) => `${entry.title} ${entry.category} ${entry.germanTerms.join(" ")}`.toLowerCase().includes(query.toLowerCase())); const [selected, setSelected] = useState<KnowledgeEntry | null>(null); return <section className="page section"><div className="page-header"><div><p className="eyebrow">Verified information, clearly bounded</p><h1>Germany, decoded.</h1><p>Start with practical guidance for life in Germany. Each card names its jurisdiction, authority, source, and uncertainty.</p></div><div className="coverage-note"><strong>{knowledgeEntries.length} curated cards</strong><span>Initial federal + Bavaria focus</span></div></div><div className="search-row"><label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Anmeldung, Warmmiete, 116117…" aria-label="Search knowledge" /></label><span className="freshness-key"><i className="fresh-dot" /> Freshness is checked against each source date</span></div>{selected ? <KnowledgeDetail entry={selected} close={() => setSelected(null)} /> : <div className="knowledge-grid">{filtered.map((entry) => <button className="knowledge-card" key={entry.id} onClick={() => setSelected(entry)}><div className="card-meta"><span className="category-pill">{entry.category}</span><span className={isStale(entry) ? "stale" : "fresh"}>{isStale(entry) ? "Needs review" : "Checked"}</span></div><h2>{entry.title}</h2><p>{entry.explanation}</p><div className="terms">{entry.germanTerms.slice(0, 3).map((term) => <span key={term}>{term}</span>)}</div><span className="card-link">Open guidance <span>↗</span></span></button>)}</div>}</section>; }
function KnowledgeDetail({ entry, close }: { entry: KnowledgeEntry; close: () => void }) { return <div className="detail-card"><button className="text-button" onClick={close}>← Back to guidance</button><div className="detail-heading"><div><span className="category-pill">{entry.category}</span><h2>{entry.title}</h2><p>{entry.explanation}</p></div><span className={isStale(entry) ? "stale" : "fresh"}>{isStale(entry) ? "Needs review" : "Verified · " + entry.verifiedAt}</span></div><div className="detail-columns"><div><h3>Prepare</h3><ul>{entry.requiredDocuments.map((item) => <li key={item}>{item}</li>)}</ul><h3>Typical path</h3><ol>{entry.process.map((item) => <li key={item}>{item}</li>)}</ol></div><div className="source-box"><span className="result-label">Responsible authority</span><strong>{entry.authority}</strong><span className="result-label">Jurisdiction</span><strong>{entry.jurisdiction}{entry.region ? ` · ${entry.region}` : ""}</strong><span className="result-label">Official source</span>{entry.officialSources.map((source) => <a href={source.url} target="_blank" rel="noreferrer" key={source.url}>{source.publisher} ↗</a>)}<span className="result-label">Uncertainty</span>{entry.uncertainty.map((item) => <p key={item}>{item}</p>)}</div></div></div>; }

function Checklist({ items, toggle, add, exportData, deleteData }: { items: ChecklistItem[]; toggle: (id: string) => void; add: (item: ChecklistItem) => void; exportData: () => void; deleteData: () => void }) { const [title, setTitle] = useState(""); return <section className="page section narrow"><div className="page-header"><div><p className="eyebrow">Your private copilot</p><h1>My next steps.</h1><p>Stored locally in this browser. No account, sync, or background upload.</p></div><div className="privacy-seal">⌁ Local only</div></div><div className="add-task"><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Add an appointment or document task…" aria-label="New checklist item" /><button className="button primary" onClick={() => { if (title.trim()) { add({ id: crypto.randomUUID(), title: title.trim(), status: "todo" }); setTitle(""); } }}>Add</button></div><div className="checklist">{items.length === 0 ? <div className="empty-result"><h2>Your list is empty</h2><p>Add a next step from the text assistant or write one above.</p></div> : items.map((item) => <label className={`check-item ${item.status === "done" ? "done" : ""}`} key={item.id}><input type="checkbox" checked={item.status === "done"} onChange={() => toggle(item.id)} /><span className="check-box" /><span>{item.title}</span></label>)}</div><div className="data-actions"><div><strong>Local data controls</strong><span>Export a copy or remove everything saved in this browser.</span></div><div><button className="button secondary small" onClick={exportData}>Export JSON</button><button className="button danger small" onClick={deleteData}>Delete local data</button></div></div></section>; }

function Emergency() { return <section className="page section emergency-page"><div className="page-header"><div><p className="eyebrow light">No login · No AI · No internet required</p><h1>Get help now.</h1><p>When you are unsure in an immediate emergency, call 112. If you can, give your location and describe what happened.</p></div><div className="emergency-symbol">!</div></div><div className="emergency-grid">{emergencyContacts.map((item) => <a className="emergency-card" href={`tel:${item.number}`} key={item.number}><strong>{item.number}</strong><div><h2>{item.label}</h2><span>{item.german}</span><p>{item.detail}</p></div><span className="call-arrow">↗</span></a>)}</div><div className="phrase-section"><div><p className="eyebrow">Useful phrases</p><h2>Say what you need.</h2></div><div className="phrase-grid">{phrases.map((phrase) => <div className="phrase" key={phrase.de}><strong>{phrase.de}</strong><span>{phrase.en}</span></div>)}</div></div></section>; }

function Settings({ online, lang, setLang, exportData, deleteData }: { online: boolean; lang: Lang; setLang: (lang: Lang) => void; exportData: () => void; deleteData: () => void }) { return <section className="page section narrow"><div className="page-header"><div><p className="eyebrow">Trust by design</p><h1>Settings & privacy.</h1><p>BRIDGE DE is intentionally useful before any AI provider or account is configured.</p></div></div><div className="settings-list"><div className="setting-row"><div><strong>Interface language</strong><span>English and German labels are available in this release.</span></div><button className="button secondary small" onClick={() => setLang(lang === "en" ? "de" : "en")}>{lang === "en" ? "Switch to Deutsch" : "Auf Englisch wechseln"}</button></div><div className="setting-row"><div><strong>Connection status</strong><span>{online ? "Online. Core features still stay local unless you explicitly add a provider." : "Offline. Emergency, glossary, guidance cards, and local checklist remain available."}</span></div><span className={online ? "status online" : "status"}><i />{online ? "Online" : "Offline"}</span></div><div className="setting-row"><div><strong>Remote AI</strong><span>Not configured. No provider keys are shipped in this web app.</span></div><span className="status">Disabled</span></div><div className="setting-row"><div><strong>Stored data</strong><span>Checklist and language preference are stored in this browser.</span></div><div><button className="button secondary small" onClick={exportData}>Export</button> <button className="button danger small" onClick={deleteData}>Delete</button></div></div></div><div className="limitations"><h2>What this release does not claim</h2><ul><li>It is not a legal, immigration, tax, or medical adviser.</li><li>It does not provide live train departures, platform changes, or prices.</li><li>It does not monitor the desktop or capture without an explicit user action.</li><li>The optional local Argos runtime is setup-driven and is not bundled in the installer yet.</li></ul></div></section>; }

createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
