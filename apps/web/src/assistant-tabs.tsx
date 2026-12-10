import { useState, type KeyboardEvent } from "react";
import type { ChecklistItem } from "@bridge/core";
import { type AssistantCapabilityStatus, type AssistantPresentation, type AssistantSource, type AssistantTabId, type AssistantTabState } from "./assistant-presentation";

const tabs: readonly { id: AssistantTabId; label: string }[] = [
  { id: "translate", label: "TRANSLATE" },
  { id: "explain", label: "EXPLAIN" },
  { id: "action", label: "ACTION" },
  { id: "sources", label: "SOURCES" }
];

function stateLabel(state: AssistantCapabilityStatus["state"] | AssistantTabState): string {
  return state === "available" ? "Available" : state === "empty" ? "No signals" : state === "not-configured" ? "Not configured" : state === "offline" ? "Offline" : state === "error" ? "Error" : "Unavailable";
}

function StateBadge({ state, source }: { state: AssistantCapabilityStatus["state"] | AssistantTabState; source?: "local" | "provider" }) {
  return <span className={`assistant-badge ${state}`}>{source ? `${source === "local" ? "Local" : "Provider"} · ` : ""}{stateLabel(state)}</span>;
}

function ErrorNotice({ error }: { error?: { message: string; retryable?: boolean } }) {
  if (!error) return null;
  return <div className="assistant-error" role="alert"><strong>Unable to complete this view</strong><span>{error.message}</span>{error.retryable && <span className="assistant-error-meta">You can try again when the capability is available.</span>}</div>;
}

function OriginalGerman({ text, onCopy }: { text: string; onCopy?: (text: string) => void }) {
  return <div className="assistant-original"><div className="assistant-original-heading"><span className="result-label">Original German · preserved</span>{onCopy && <button className="text-button" type="button" onClick={() => onCopy(text)}>Copy original</button>}</div><p>{text}</p></div>;
}

function CapabilityCard({ status, text, label }: { status: AssistantCapabilityStatus; text?: string; label: string }) {
  return <div className={`assistant-capability-card ${status.state}`}><div className="assistant-capability-card-heading"><strong>{label}</strong><StateBadge state={status.state} source={status.source} /></div><p>{status.detail}</p>{status.errorMessage && <p className="assistant-error-meta">{status.errorMessage}</p>}{text && <p className="assistant-capability-result">{text}</p>}</div>;
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="assistant-empty"><strong>{title}</strong><span>{detail}</span></div>;
}

function TranslateTab({ presentation, onCopy }: { presentation: AssistantPresentation; onCopy?: (text: string) => void }) {
  const providerText = presentation.translate.providerText;
  return <div className="assistant-tab-content"><div className="assistant-tab-heading"><div><span className="result-label">Deterministic local boundary</span><h3>What can be translated here?</h3></div><StateBadge state={presentation.translate.localStatus.state} source={presentation.translate.localStatus.source} /></div><ErrorNotice error={presentation.translate.error} /><div className="assistant-capability-grid"><CapabilityCard status={presentation.translate.localStatus} label="Local term translation" text={presentation.translate.localTermText} /><CapabilityCard status={presentation.translate.providerStatus} label="Full provider translation" text={providerText} /></div><p className="assistant-tab-note">The local result is a term signal, not a full translation. A configured local provider adds a separate full translation when available.</p>{onCopy && <div className="assistant-copy-actions"><button className="text-button" type="button" onClick={() => onCopy(presentation.translate.localTermText)}>Copy local term signal</button>{providerText && <button className="text-button" type="button" onClick={() => onCopy(providerText)}>Copy translation</button>}</div>}</div>;
}

function ExplainTab({ presentation }: { presentation: AssistantPresentation }) {
  const { explain } = presentation;
  return <div className="assistant-tab-content"><div className="assistant-tab-heading"><div><span className="result-label">Offline rules</span><h3>What the text appears to mean</h3></div><StateBadge state={explain.state} source="local" /></div><ErrorNotice error={explain.error} /><div className="assistant-explanation"><p>{explain.summary}</p><div><span className="result-label">Why it matters</span><p>{explain.whyItMatters}</p></div></div>{explain.warning && <div className="caution"><strong>Use care</strong><span>This may affect {explain.warning} matters. Confirm important details with the responsible authority or a qualified professional.</span></div>}<div className="assistant-uncertainty"><span>?</span><div><strong>Uncertainty to keep in mind</strong>{(explain.uncertainty.length ? explain.uncertainty : ["No additional uncertainty signal was detected by the offline rules."]).map((item) => <p key={item}>{item}</p>)}</div></div></div>;
}

function ActionTab({ presentation, addChecklist }: { presentation: AssistantPresentation; addChecklist?: (item: ChecklistItem) => void }) {
  const { action } = presentation;
  return <div className="assistant-tab-content"><div className="assistant-tab-heading"><div><span className="result-label">Evidence-led next steps</span><h3>What you may need to do</h3></div><StateBadge state={action.state} source="local" /></div><ErrorNotice error={action.error} />{action.state === "empty" ? <EmptyState title="No action signals detected" detail="The offline rules found no required action, permission, deadline, or amount in this text." /> : <><div className="assistant-action-groups">{action.required.length > 0 && <div className="assistant-action-group required"><strong>Required or prohibited</strong>{action.required.map((item) => <div className="assistant-evidence" key={item.evidence}><p>{item.text}</p><small>Evidence: “{item.evidence}”</small></div>)}{addChecklist && <button className="mini-action" type="button" onClick={() => addChecklist({ id: crypto.randomUUID(), title: "Review: " + action.required[0].text, status: "todo" })}>+ Add first required item to my list</button>}</div>}{action.optional.length > 0 && <div className="assistant-action-group optional"><strong>Optional or permitted</strong>{action.optional.map((item) => <div className="assistant-evidence" key={item}><p>{item}</p><small>Evidence retained from the original German.</small></div>)}</div>}</div>{(action.deadlines.length > 0 || action.amounts.length > 0) && <div className="assistant-facts-grid">{action.deadlines.length > 0 && <div><span className="result-label">Deadlines</span>{action.deadlines.map((item) => <p key={item.text}><strong>{item.text}</strong><small>Evidence: “{item.evidence}”</small></p>)}</div>}{action.amounts.length > 0 && <div><span className="result-label">Amounts</span>{action.amounts.map((item) => <p key={item.value}><strong>{item.value}</strong><small>Evidence: “{item.evidence}”</small></p>)}</div>}</div>}</>}</div>;
}

function SourceCard({ source }: { source: AssistantSource }) {
  return <div className="assistant-source-card"><div><strong>{source.title}</strong>{source.publisher && <span>{source.publisher}</span>}</div>{source.state && <StateBadge state={source.state === "verified" ? "available" : source.state === "stale" ? "offline" : "unavailable"} />}{source.checkedAt && <small>Checked {source.checkedAt}</small>}{source.url && <a href={source.url} target="_blank" rel="noreferrer">Open source ↗</a>}</div>;
}

function SourcesTab({ presentation }: { presentation: AssistantPresentation }) {
  const { sources } = presentation;
  return <div className="assistant-tab-content"><div className="assistant-tab-heading"><div><span className="result-label">Source boundary</span><h3>What supports this result?</h3></div><StateBadge state={sources.state} /></div><ErrorNotice error={sources.error} />{sources.state === "available" && sources.items.length > 0 ? <div className="assistant-source-list">{sources.items.map((source) => <SourceCard key={`${source.title}-${source.url ?? "source"}`} source={source} />)}</div> : <EmptyState title={sources.state === "error" ? "Source lookup failed" : "No source attached"} detail={sources.detail} />}</div>;
}

export function AssistantTabs({ presentation, onCopy, addChecklist }: { presentation: AssistantPresentation; onCopy?: (text: string) => void; addChecklist?: (item: ChecklistItem) => void }) {
  const [activeTab, setActiveTab] = useState<AssistantTabId>("translate");
  const activeIndex = tabs.findIndex((tab) => tab.id === activeTab);
  const selectTab = (id: AssistantTabId) => setActiveTab(id);
  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const nextIndex = event.key === "ArrowRight" ? (activeIndex + 1) % tabs.length : event.key === "ArrowLeft" ? (activeIndex - 1 + tabs.length) % tabs.length : -1;
    if (nextIndex >= 0) {
      event.preventDefault();
      setActiveTab(tabs[nextIndex].id);
      document.getElementById(`assistant-tab-${tabs[nextIndex].id}`)?.focus();
    }
  };

  return <section className="assistant-result" aria-labelledby="assistant-result-title"><div className="assistant-result-heading"><div><span className="result-label">Assistant result · {presentation.translate.localStatus.source === "local" ? "local-first" : "provider"}</span><h2 id="assistant-result-title">Choose a view of this text</h2></div><span className="assistant-result-mode">Original preserved</span></div><div className="assistant-tabs" role="tablist" aria-label="Assistant result views">{tabs.map((tab) => <button id={`assistant-tab-${tab.id}`} className={activeTab === tab.id ? "active" : ""} key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id} aria-controls={`assistant-panel-${tab.id}`} tabIndex={activeTab === tab.id ? 0 : -1} onClick={() => selectTab(tab.id)} onKeyDown={onTabKeyDown}>{tab.label}</button>)}</div><OriginalGerman text={presentation.originalGerman} onCopy={onCopy} /><div id={`assistant-panel-${activeTab}`} role="tabpanel" aria-labelledby={`assistant-tab-${activeTab}`} tabIndex={0}>{activeTab === "translate" && <TranslateTab presentation={presentation} onCopy={onCopy} />}{activeTab === "explain" && <ExplainTab presentation={presentation} />}{activeTab === "action" && <ActionTab presentation={presentation} addChecklist={addChecklist} />}{activeTab === "sources" && <SourcesTab presentation={presentation} />}</div></section>;
}

